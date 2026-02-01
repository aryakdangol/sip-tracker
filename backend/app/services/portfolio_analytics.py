from sqlalchemy.orm import Session
from datetime import date, timedelta
from decimal import Decimal
from typing import List, Dict
from uuid import UUID
from collections import defaultdict

from ..models.transaction import Transaction


class PortfolioAnalytics:
    """Service for historical portfolio tracking and analytics"""
    
    @staticmethod
    def get_historical_portfolio_value(
        db: Session,
        user_id: UUID,
        start_date: date = None,
        end_date: date = None
    ) -> List[Dict]:
        """
        Calculate historical portfolio value over time
        
        Args:
            db: Database session
            user_id: User ID
            start_date: Start date for historical data (default: first transaction date)
            end_date: End date for historical data (default: today)
            
        Returns:
            List of {date, portfolio_value} dictionaries
        """
        transactions = db.query(Transaction).filter(
            Transaction.user_id == user_id
        ).order_by(Transaction.date).all()
        
        if not transactions:
            return []
        
        # Set date range
        if start_date is None:
            start_date = transactions[0].date
        if end_date is None:
            end_date = date.today()
        
        # Group transactions by fund
        fund_transactions = defaultdict(list)
        for t in transactions:
            fund_transactions[t.fund_name].append(t)
        
        # Calculate portfolio value for each month
        historical_data = []
        current_date = start_date
        
        while current_date <= end_date:
            portfolio_value = PortfolioAnalytics._calculate_value_at_date(
                fund_transactions, current_date
            )
            
            historical_data.append({
                'date': current_date,
                'portfolio_value': portfolio_value
            })
            
            # Move to next month (first day)
            if current_date.month == 12:
                current_date = date(current_date.year + 1, 1, 1)
            else:
                current_date = date(current_date.year, current_date.month + 1, 1)
        
        return historical_data
    
    @staticmethod
    def _calculate_value_at_date(
        fund_transactions: Dict[str, List[Transaction]],
        target_date: date
    ) -> Decimal:
        """
        Calculate portfolio value at a specific date
        
        For each fund:
            (Units purchased before target_date) × (NAV on or before target_date)
        """
        total_value = Decimal('0')
        
        for fund_name, transactions in fund_transactions.items():
            # Get transactions before or on target date
            relevant_transactions = [
                t for t in transactions if t.date <= target_date
            ]
            
            if not relevant_transactions:
                continue
            
            # Calculate total units
            total_units = sum(t.units for t in relevant_transactions)
            
            # Get NAV at or before target date (use latest available)
            nav = relevant_transactions[-1].nav
            
            # Calculate fund value
            fund_value = total_units * nav
            total_value += fund_value
        
        return total_value
