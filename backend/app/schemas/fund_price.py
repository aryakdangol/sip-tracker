from pydantic import BaseModel, Field
from decimal import Decimal
from datetime import datetime
from uuid import UUID
from typing import Optional


class FundPriceBase(BaseModel):
    fund_name: str = Field(..., description="Name of the mutual fund")
    current_nav: Decimal = Field(..., description="Current Net Asset Value")


class FundPriceCreate(FundPriceBase):
    pass


class FundPriceResponse(FundPriceBase):
    id: UUID
    user_id: UUID
    last_updated: datetime

    class Config:
        from_attributes = True


class FundPriceUpdate(BaseModel):
    current_nav: Decimal
