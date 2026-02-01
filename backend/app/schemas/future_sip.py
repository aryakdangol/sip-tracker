from pydantic import BaseModel, Field
from datetime import date
from decimal import Decimal
from uuid import UUID


class FutureSipBase(BaseModel):
    """Base future SIP schema"""
    fund_name: str = Field(..., min_length=1)
    planned_date: date
    planned_amount: Decimal = Field(..., gt=0)


class FutureSipCreate(FutureSipBase):
    """Schema for creating future SIP"""
    pass


class FutureSipResponse(FutureSipBase):
    """Schema for future SIP response"""
    id: UUID
    user_id: UUID
    
    class Config:
        from_attributes = True
