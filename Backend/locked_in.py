from datetime import date, timedelta

async def update_locked_in_status(db, user: dict, did_solve: bool = False) -> dict:
    """
    Update missed days, penalties, and streaks.
    
    Args:
        did_solve (bool): If True, implies the user successfully solved a problem today.
                          This triggers streak increments and date updates.
                          If False (default), it acts as a 'check-in' that handles 
                          Monday resets but DOES NOT increase streak or update the 
                          last_coding_date.
    """
    
    # 1. Only apply logic if locked_in_mode
    if user.get("mode") != "locked_in":
        return user

    today = date.today()
    today_str = today.isoformat()
    
    last_date_str = user.get("last_coding_date")
    weekly_reset_date_str = user.get("weekly_reset_date")
    current_streak = user.get("current_streak", 0)
    
    updates = {}

    # ---------------------------------------------------------
    # 2. Handle Weekly Reset (Mondays)
    # ---------------------------------------------------------
    # On Monday, we reset the penalty counter. 
    # We do NOT calculate new penalties for missing Sunday here, 
    # effectively giving a clean slate for the week.
    is_monday = (today.weekday() == 0)
    
    if is_monday:
        if weekly_reset_date_str != today_str:
            updates["missed_days"] = 0
            updates["penalty_remaining"] = 0
            updates["weekly_reset_date"] = today_str
            
            # Update local var so calculations below use 0
            user["missed_days"] = 0
            user["penalty_remaining"] = 0

    # ---------------------------------------------------------
    # 3. Handle First-Time Users
    # ---------------------------------------------------------
    if last_date_str is None:
        if did_solve:
            updates["last_coding_date"] = today_str
            updates["current_streak"] = 1
            await db.users.update_one({"_id": user["_id"]}, {"$set": updates})
            user.update(updates)
        return user

    # ---------------------------------------------------------
    # 4. Check for Gaps (The Streak Logic)
    # ---------------------------------------------------------
    last_date = date.fromisoformat(last_date_str)
    delta = (today - last_date).days

    if delta == 0:
        # Already solved something today. 
        pass

    elif delta == 1:
        # Consecutive day
        if did_solve:
            updates["last_coding_date"] = today_str
            updates["current_streak"] = current_streak + 1
        else:
            # User visited but hasn't solved yet. 
            # Streak is safe (pending), but we don't increment it.
            pass

    elif delta > 1:
        # 💔 STREAK BROKEN: Missed one or more days
        
        # We only commit the "broken streak" and "penalties" to DB 
        # when the user actually solves a problem (did_solve=True).
        # Why? Because if we update penalties on a read-only check without updating
        # the 'last_coding_date', we risk double-counting penalties on every refresh.
        
        if did_solve:
            updates["last_coding_date"] = today_str
            updates["current_streak"] = 1  # Reset to 1 (Today is Day 1)
            
            # Penalties only apply if it is NOT Monday 
            # (Monday is a reset/grace day as per requirements)
            if not is_monday:
                missed_count = delta - 1
                new_missed = user.get("missed_days", 0) + missed_count
                new_penalty = 2 ** new_missed

                updates["missed_days"] = new_missed
                updates["penalty_remaining"] = new_penalty

    # ---------------------------------------------------------
    # 5. Execute Updates
    # ---------------------------------------------------------
    if updates:
        await db.users.update_one(
            {"_id": user["_id"]}, 
            {"$set": updates}
        )
        # Refresh user object to return latest state
        updated_user = await db.users.find_one({"_id": user["_id"]})
        return updated_user
    
    return user