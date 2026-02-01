from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from uuid import UUID

from ..database import get_db
from ..models.user import User
from ..models.future_sip import FutureSip
from ..schemas.future_sip import FutureSipCreate, FutureSipResponse
from ..services.auth_service import get_current_user

router = APIRouter(prefix="/future-sips", tags=["Future SIPs"])


@router.post("/", response_model=FutureSipResponse, status_code=status.HTTP_201_CREATED)
async def create_future_sip(
    sip_data: FutureSipCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new future SIP plan"""
    
    new_sip = FutureSip(
        user_id=current_user.id,
        fund_name=sip_data.fund_name,
        planned_date=sip_data.planned_date,
        planned_amount=sip_data.planned_amount
    )
    
    db.add(new_sip)
    db.commit()
    db.refresh(new_sip)
    
    return new_sip


@router.get("/", response_model=List[FutureSipResponse])
async def get_future_sips(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get all future SIPs for current user"""
    
    future_sips = db.query(FutureSip).filter(
        FutureSip.user_id == current_user.id
    ).order_by(FutureSip.planned_date).all()
    
    return future_sips


@router.get("/{sip_id}", response_model=FutureSipResponse)
async def get_future_sip(
    sip_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get a specific future SIP"""
    
    future_sip = db.query(FutureSip).filter(
        FutureSip.id == sip_id,
        FutureSip.user_id == current_user.id
    ).first()
    
    if not future_sip:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Future SIP not found"
        )
    
    return future_sip


@router.delete("/{sip_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_future_sip(
    sip_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Delete a future SIP"""
    
    future_sip = db.query(FutureSip).filter(
        FutureSip.id == sip_id,
        FutureSip.user_id == current_user.id
    ).first()
    
    if not future_sip:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Future SIP not found"
        )
    
    db.delete(future_sip)
    db.commit()
    
    return None
