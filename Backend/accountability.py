from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from datetime import datetime, timedelta
from database import get_database

router = APIRouter()

class Submission(BaseModel):
    userId: str
    platform: str
    problemId: str
    problemTitle: str
    problemUrl: str
    submissionId: str
    timestamp: float


@router.post("/accountability")
async def track_submission(data: Submission, db = Depends(get_database)):
    users_collection = db["users"]
    problems_collection = db["problems"]

    # get user (async)
    user = await users_collection.find_one({"_id": data.userId})

    if not user:
        raise HTTPException(404, "User not found")

    today = datetime.now().date()
    yesterday = today - timedelta(days=1)


    # Check if already solved today
    already_solved = await problems_collection.find_one({
        "user_id": data.userId,
        "problem_name": data.problemTitle,
        "date": str(today)
    })

    if already_solved:
        return {
            "status": "duplicate",
            "message": "Problem already counted for today."
        }

    # Store problem in DB
    await problems_collection.insert_one({
        "user_id": data.userId,
        "platform": data.platform,
        "problem_name": data.problemTitle,
        "problem_id": data.problemId,
        "date": str(today),
        "timestamp": datetime.now().isoformat()
    })

    # Streak logic
    last_checkin_str = user.get("last_checkin")
    last_checkin = None
    xp = user.get("xp", 0)
    streak = user.get("streak", 0)

    if last_checkin_str:
        last_checkin = datetime.strptime(last_checkin_str, "%Y-%m-%d").date()

    # Compute new streak
    if last_checkin is None:
        streak = 1

    elif last_checkin == today:
        # solved again today → no change
        pass

    elif last_checkin == yesterday:
        streak += 1

    elif last_checkin < yesterday:
        streak = 1  # reset after missing days

    # Save
    await users_collection.update_one(
        {"_id": data.userId},
        {"$set": {"streak": streak, "last_checkin": str(today)}}
    )

    # XP update
    xp += 20
    await users_collection.update_one(
        {"_id": data.userId},
        {"$set": {"xp": xp}}
    )

    return {
        "status": "success",
        "message": "Submission tracked!",
        "streak": streak,
        "xp": xp
    }
