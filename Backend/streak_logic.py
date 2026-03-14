from datetime import date, datetime
from database import get_database

async def update_streak_on_solve(db, user: dict) -> dict:
    """
    Update streak when user solves a problem.
    - Resets streak to 0 if user missed a day
    - Increments streak if consecutive day
    - Sets streak to 1 if first time solving
    
    Also handles Monday penalty reset for locked_in mode.
    """
    today = date.today()
    today_str = today.isoformat()
    
    last_coding_date_str = user.get("last_coding_date")
    current_streak = user.get("streak", 0)
    is_monday = (today.weekday() == 0)
    weekly_reset_date_str = user.get("weekly_reset_date")
    
    updates = {}
    
    # Handle Monday penalty reset for locked_in mode
    if user.get("mode") == "locked_in" and is_monday:
        if weekly_reset_date_str != today_str:
            updates["missed_days"] = 0
            updates["penalty_remaining"] = 0
            updates["weekly_reset_date"] = today_str
            # Update local vars
            user["missed_days"] = 0
            user["penalty_remaining"] = 0
    
    # First time solving
    if last_coding_date_str is None:
        updates["last_coding_date"] = today_str
        updates["streak"] = 1
    else:
        last_coding_date = date.fromisoformat(last_coding_date_str)
        delta = (today - last_coding_date).days
        
        if delta == 0:
            # Already solved today - don't change streak
            pass
        elif delta == 1:
            # Consecutive day - increment streak
            updates["last_coding_date"] = today_str
            updates["streak"] = current_streak + 1
        else:
            # Missed one or more days - reset streak to 0
            updates["last_coding_date"] = today_str
            updates["streak"] = 0
            
            # For locked_in mode, calculate penalties (if not Monday)
            if user.get("mode") == "locked_in" and not is_monday:
                missed_count = delta - 1
                new_missed = user.get("missed_days", 0) + missed_count
                new_penalty = 2 ** new_missed
                updates["missed_days"] = new_missed
                updates["penalty_remaining"] = new_penalty
    
    # Execute updates
    if updates:
        await db.users.update_one(
            {"_id": user["_id"]},
            {"$set": updates}
        )
        # Return updated user
        updated_user = await db.users.find_one({"_id": user["_id"]})
        return updated_user
    
    return user
