from pydantic import BaseModel, Field
from datetime import date, datetime
from decimal import Decimal
from uuid import UUID
from typing import Optional


class TransactionBase(BaseModel):
    """Base transaction schema"""
    fund_name: str = Field(..., min_length=1)
    date: date
    amount: Decimal = Field(..., gt=0)
    nav: Decimal = Field(..., gt=0)
    units: Optional[Decimal] = None
    status: str = "completed"


class TransactionCreate(TransactionBase):
    """Schema for creating transaction"""
    pass


class TransactionResponse(TransactionBase):
    """Schema for transaction response"""
    id: UUID
    user_id: UUID
    source: str
    created_at: datetime
    
    class Config:
        from_attributes = True


class ExcelUploadResponse(BaseModel):
    """Schema for Excel upload response"""
    message: str
    transactions_created: int
    transactions: list[TransactionResponse]
