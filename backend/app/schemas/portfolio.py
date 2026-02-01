from pydantic import BaseModel
from decimal import Decimal
from datetime import date
from typing import List


class PortfolioMetrics(BaseModel):
    """Schema for portfolio summary metrics"""
    total_invested: Decimal
    current_value: Decimal
    total_gain: Decimal
    return_percentage: Decimal


class FundSummary(BaseModel):
    """Schema for fund-wise summary"""
    fund_name: str
    total_units: Decimal
    total_invested: Decimal
    current_value: Decimal
    gain: Decimal
    return_percentage: Decimal


class HistoricalDataPoint(BaseModel):
    """Schema for historical portfolio value"""
    date: date
    portfolio_value: Decimal


class PortfolioAnalytics(BaseModel):
    """Schema for complete portfolio analytics"""
    metrics: PortfolioMetrics
    fund_summaries: List[FundSummary]
    historical_data: List[HistoricalDataPoint]
