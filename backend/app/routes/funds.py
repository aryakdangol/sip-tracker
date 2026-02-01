from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from uuid import UUID

from ..database import get_db
from ..models.user import User
from ..models.fund_price import FundPrice
from ..schemas.fund_price import FundPriceCreate, FundPriceResponse, FundPriceUpdate
from ..services.auth_service import get_current_user

router = APIRouter(prefix="/funds", tags=["Funds"])


@router.get("/prices", response_model=List[FundPriceResponse])
async def get_fund_prices(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get all current fund prices for the user"""
    return db.query(FundPrice).filter(FundPrice.user_id == current_user.id).all()


@router.post("/prices", response_model=FundPriceResponse)
async def update_or_create_fund_price(
    price_data: FundPriceCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update or create a fund price"""
    db_price = db.query(FundPrice).filter(
        FundPrice.user_id == current_user.id,
        FundPrice.fund_name == price_data.fund_name
    ).first()
    
    if db_price:
        db_price.current_nav = price_data.current_nav
    else:
        db_price = FundPrice(
            user_id=current_user.id,
            fund_name=price_data.fund_name,
            current_nav=price_data.current_nav
        )
        db.add(db_price)
    
    db.commit()
    db.refresh(db_price)
    return db_price


@router.patch("/prices/{fund_name}", response_model=FundPriceResponse)
async def update_fund_price(
    fund_name: str,
    price_update: FundPriceUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update a specific fund price by name"""
    db_price = db.query(FundPrice).filter(
        FundPrice.user_id == current_user.id,
        FundPrice.fund_name == fund_name
    ).first()
    
    if not db_price:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Fund price not found"
        )
    
    db_price.current_nav = price_update.current_nav
    db.commit()
    db.refresh(db_price)
    return db_price
