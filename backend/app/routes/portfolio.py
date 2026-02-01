from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from datetime import date

from ..database import get_db
from ..models.user import User
from ..schemas.portfolio import PortfolioMetrics, FundSummary, PortfolioAnalytics, HistoricalDataPoint
from ..services.auth_service import get_current_user
from ..services.calculation_engine import CalculationEngine
from ..services.portfolio_analytics import PortfolioAnalytics as PortfolioAnalyticsService

router = APIRouter(prefix="/portfolio", tags=["Portfolio"])


@router.get("/metrics", response_model=PortfolioMetrics)
async def get_portfolio_metrics(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get overall portfolio metrics"""
    
    metrics = CalculationEngine.calculate_portfolio_metrics(db, current_user.id)
    return metrics


@router.get("/fund-summaries", response_model=list[FundSummary])
async def get_fund_summaries(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get fund-wise portfolio summaries"""
    
    summaries = CalculationEngine.calculate_fund_summaries(db, current_user.id)
    return summaries


@router.get("/historical", response_model=list[HistoricalDataPoint])
async def get_historical_data(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get historical portfolio value over time"""
    
    historical_data = PortfolioAnalyticsService.get_historical_portfolio_value(
        db, current_user.id
    )
    return historical_data


@router.get("/analytics", response_model=PortfolioAnalytics)
async def get_portfolio_analytics(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get complete portfolio analytics"""
    
    metrics = CalculationEngine.calculate_portfolio_metrics(db, current_user.id)
    fund_summaries = CalculationEngine.calculate_fund_summaries(db, current_user.id)
    historical_data = PortfolioAnalyticsService.get_historical_portfolio_value(
        db, current_user.id
    )
    
    return {
        "metrics": metrics,
        "fund_summaries": fund_summaries,
        "historical_data": historical_data
    }
