import asyncio
import datetime 
from unittest.mock import MagicMock, patch

# ==========================================
# 1. YOUR CORRECTED LOGIC
# ==========================================
async def update_locked_in_status(db, user: dict) -> dict:
    # 1. Only apply logic if locked_in_mode
    if user.get("mode") != "locked_in":
        return user

    # Use datetime.date explicitly so we can patch it easily
    today = datetime.date.today()
    today_str = today.isoformat()
    
    last_date_str = user.get("last_coding_date")
    weekly_reset_date_str = user.get("weekly_reset_date")
    current_streak = user.get("current_streak", 0)
    
    updates = {}

    # 2. Handle Weekly Reset (Mondays)
    if today.weekday() == 0:  # Monday
        if weekly_reset_date_str != today_str:
            updates["missed_days"] = 0
            updates["penalty_remaining"] = 0
            updates["weekly_reset_date"] = today_str
            # Update local var so calculations below start fresh
            user["missed_days"] = 0 

    # 3. Handle First-Time Users
    if last_date_str is None:
        updates["last_coding_date"] = today_str
        updates["current_streak"] = 1
        await db.users.update_one({"_id": user["_id"]}, {"$set": updates})
        user.update(updates)
        return user

    # 4. Check for Gaps
    last_date = datetime.date.fromisoformat(last_date_str)
    delta = (today - last_date).days

    if delta == 0:
        pass # Already done for today
    elif delta == 1:
        # Streak continues
        updates["last_coding_date"] = today_str
        updates["current_streak"] = current_streak + 1
    elif delta > 1:
        # Streak broken
        updates["last_coding_date"] = today_str
        updates["current_streak"] = 1 
        
        missed_count = delta - 1
        new_missed = user.get("missed_days", 0) + missed_count
        new_penalty = 2 ** new_missed

        updates["missed_days"] = new_missed
        updates["penalty_remaining"] = new_penalty

    # 5. Execute Updates
    if updates:
        await db.users.update_one({"_id": user["_id"]}, {"$set": updates})
        user.update(updates)
        return user
    
    return user

# ==========================================
# 2. THE TEST SIMULATION
# ==========================================
async def run_simulation():
    print("--- 🧪 Starting Locked-In Mode Simulation ---\n")

    # Mock the Database
    mock_db = MagicMock()
    f = asyncio.Future()
    f.set_result(None)
    mock_db.users.update_one.return_value = f
    mock_db.users.find_one = MagicMock() 

    # Initial User State
    user = {
        "_id": "user123",
        "mode": "locked_in",
        "last_coding_date": None,
        "missed_days": 0,
        "penalty_remaining": 0,
        "current_streak": 0,
        "weekly_reset_date": "2023-01-01" 
    }

    # Store real date class to use inside mock
    RealDate = datetime.date

    async def simulate_day(simulated_date_str, description):
        simulated_date = RealDate.fromisoformat(simulated_date_str)
        
        # Monkey-patch datetime.date to be our simulated date
        with patch('datetime.date') as mock_date:
            mock_date.today.return_value = simulated_date
            mock_date.fromisoformat.side_effect = RealDate.fromisoformat
            mock_date.side_effect = lambda *args, **kw: RealDate(*args, **kw) 

            print(f"📅 {description} ({simulated_date_str}) [Weekday: {simulated_date.weekday()}]")
            print(f"   Before: Streak={user.get('current_streak')}, Missed={user.get('missed_days')}, Penalty={user.get('penalty_remaining')}")
            
            updated_user = await update_locked_in_status(mock_db, user)
            
            print(f"   After:  Streak={updated_user.get('current_streak')}, Missed={updated_user.get('missed_days')}, Penalty={updated_user.get('penalty_remaining')}")
            print("-" * 50)

    # --- RUN SCENARIOS ---
    
    # 1. Start on Wednesday
    await simulate_day("2023-10-04", "Day 1: First Login")

    # 2. Next Day (Thursday) - Should Streak++
    await simulate_day("2023-10-05", "Day 2: Consecutive Login")

    # 3. Skip Friday, Login Saturday - Should Break Streak & Penalize
    await simulate_day("2023-10-07", "Day 4: Login after missing Friday")

    # 4. Skip Sunday, Login Monday - Should Reset Penalty history, but catch Sunday miss
    await simulate_day("2023-10-09", "Day 6: Login on Monday (Weekly Reset)")

    # 5. Consecutive Tuesday - Should Streak++
    await simulate_day("2023-10-10", "Day 7: Tuesday Login")

if __name__ == "__main__":
    asyncio.run(run_simulation())