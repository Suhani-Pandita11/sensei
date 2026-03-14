from fastapi import APIRouter, Depends, HTTPException, Body
from pydantic import BaseModel
from datetime import datetime, timedelta
import os
from auth import get_current_user
from database import get_database
from locked_in import update_locked_in_status

# Import your rule engine components
from rule_engine.nlp_preprocessing import NLPPreprocessor
from rule_engine.dsa_recommender import DSARecommender
from rule_engine.response_generator import ResponseGenerator

router = APIRouter()

# Initialize rule engine (only once)
preprocessor = NLPPreprocessor()
recommender = DSARecommender()
generator = ResponseGenerator()

EXTREME_MODE_MESSAGE = (
    "\n\n🔥 Prove Me Wrong (EXTREME) mode is active — only verified submissions "
    "synced from the CodeSensei browser extension can increase your streak or XP."
)


class ChatRequest(BaseModel):
    user_input: str


@router.post("/chat")
async def chat_with_sensei(request: ChatRequest,
                           db=Depends(get_database),
                           current_user=Depends(get_current_user)):
    """
    Unified AI chat endpoint for CodeSensei
    """
    user_id = current_user["_id"]
    user_input = request.user_input
    #Save user's message
    await save_chat_message(db, user_id, "user", user_input)

    # STEP 1: Parse input using your rule engine
    parsed = preprocessor.process_user_input(user_input)

    if not parsed:
        return {"message": "Hmm, I couldn't understand that clearly. Could you try rephrasing?"}

    intent = parsed.get("intent")

    difficulty = None

    # STEP 2 — Handle intents using your existing rule logic

    if intent == "learned_concept":
        data = recommender.recommend_from_concepts(parsed["concepts"])
        response = generator.generate_concept_learned_response(data)
        response = generator.add_motivational_footer(response)
        # Check user's prove_me_wrong_mode setting
        prove_me_wrong_mode = current_user.get("prove_me_wrong_mode", True)
        if prove_me_wrong_mode:
            response += EXTREME_MODE_MESSAGE

        

   # USER SOLVED A PROBLEM
    elif intent == "solved_problem":
        problem = parsed["problems"][0]
        data = recommender.recommend_from_problem(problem)

        # Problem not found
        if "error" in data:
            return {"message": data.get("error", "Problem not found")}

        # 💬 Generate normal response
        print("🔥🔥🔥 Chat-based solve detected — entering streak update flow")

        difficulty = data.get("difficulty", "medium")
        response = generator.generate_problem_solved_response(data, problem)
        response = generator.add_motivational_footer(response)

        # ============================================================
        # 🚨 PROVE ME WRONG MODE (Extreme Mode)
        # If ON → NO chat-based streak update allowed
        # ============================================================
        prove_me_wrong_mode = current_user.get("prove_me_wrong_mode", False)

        if prove_me_wrong_mode:
            print("⚠️ Prove Me Wrong mode active — skipping chat streak update")
            response += (
                "\n\n⚠️ Prove Me Wrong (EXTREME) mode is active — "
                "streaks update only via real problem solves synced from the CodeSensei extension."
            )
            return {"message": response}

        # ============================================================
        # ⭐ NORMAL MODE — UPDATE STREAK + XP (Unified Logic)
        # Uses same fields as extension:
        # streak, xp, last_checkin
        # ============================================================

        print("🔥 Normal mode: Updating streak and XP.")

        today = datetime.now().date()
        last_checkin =None
        streak = current_user.get("streak", 0)
        xp = current_user.get("xp", 0)
        yesterday= today - timedelta(days=1)
        last_checkin_str = current_user.get("last_checkin")


        if last_checkin_str:
            last_checkin = datetime.strptime(last_checkin_str, "%Y-%m-%d").date()

        streak_increased = False

        if last_checkin is None:
            streak = 1
            streak_increased = True

        elif last_checkin == today:
            pass  # Already solved today → streak unchanged

        elif last_checkin == yesterday:
            streak += 1
            streak_increased = True

        elif last_checkin < yesterday:
            streak = 1  # reset after missed days
            streak_increased = True

        # 🟡 XP increases always
        xp += 20

        # 📝 Save updated streak and XP back to DB
        await db.users.update_one(
            {"_id": current_user["_id"]},
            {
                "$set": {
                    "streak": streak,
                    "xp": xp,
                    "last_checkin": str(today),
                }
            }
        )

        # 🔄 Reload user after update
        current_user = await db.users.find_one({"_id": current_user["_id"]})

        print("🔥 Updated (Normal Mode):", current_user)

        # Attach streak update info to message
        if streak_increased:
            response += f"\n\n🔥 Your streak is now **{streak} days**! Keep going!"
        else:
            response += f"\n\n⚡ You earned XP (+20). Keep grinding!"

        return {"message": response}

        
    else:
        response = "I'm not quite sure how to help with that. Could you provide more details?"
    # 2 Save AI assistant message ONCE (outside the if/elif)
    await save_chat_message(db, user_id, "assistant", response)

    # 3 Return final unified response
    # Check user's prove_me_wrong_mode setting
    prove_me_wrong_mode = current_user.get("prove_me_wrong_mode", True)
    result = {
        "message": response,
        "extreme_mode": prove_me_wrong_mode
    }
    if difficulty:
        result["difficulty"] = difficulty

    

    return result
  

async def save_chat_message(db, user_id, role, message):
    await db.chat_logs.insert_one({
        "user_id": user_id,
        "role": role,  # "user" or "assistant"
        "message": message,
        "timestamp": datetime.utcnow()
    })
