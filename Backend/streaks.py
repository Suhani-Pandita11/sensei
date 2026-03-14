from fastapi import APIRouter, Depends, HTTPException, status
from auth import get_current_user

router= APIRouter(prefix="/streaks", tags=["Streak Tracking"])

@router.post("/checkin")
async def checkin(user: dict = Depends(get_current_user)):
    """Block manual check-ins when EXTREME mode is enabled."""

    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail="Prove Me Wrong (EXTREME) mode is active. Submit via the CodeSensei extension to earn streaks or XP."
    )
           
