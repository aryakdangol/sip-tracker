from sqlalchemy.orm import Session
from sqlalchemy import func
from decimal import Decimal
from typing import Dict, List
from uuid import UUID

from ..models.transaction import Transaction
from ..models.fund_price import FundPrice


class CalculationEngine:
    """Service for portfolio calculations"""
    
    @staticmethod
    def calculate_portfolio_metrics(db: Session, user_id: UUID) -> Dict[str, Decimal]:
        """
        Calculate overall portfolio metrics
        
        Returns:
            Dictionary with total_invested, current_value, total_gain, return_percentage
        """
        transactions = db.query(Transaction).filter(
            Transaction.user_id == user_id
        ).all()
        
        if not transactions:
            return {
                'total_invested': Decimal('0'),
                'current_value': Decimal('0'),
                'total_gain': Decimal('0'),
                'return_percentage': Decimal('0')
            }
        
        # Calculate total invested
        total_invested = sum(t.amount for t in transactions)
        
        # Calculate current value (units × latest/custom NAV per fund)
        fund_data = CalculationEngine._get_fund_data(db, user_id, transactions)
        current_value = sum(data['current_value'] for data in fund_data.values())
        
        # Calculate gain and return percentage
        total_gain = current_value - total_invested
        return_percentage = (total_gain / total_invested * 100) if total_invested > 0 else Decimal('0')
        
        return {
            'total_invested': total_invested,
            'current_value': current_value,
            'total_gain': total_gain,
            'return_percentage': return_percentage
        }
    
    @staticmethod
    def calculate_fund_summaries(db: Session, user_id: UUID) -> List[Dict]:
        """
        Calculate fund-wise summaries
        
        Returns:
            List of fund summaries with units, invested, current value, gain, return %
        """
        transactions = db.query(Transaction).filter(
            Transaction.user_id == user_id
        ).all()
        
        if not transactions:
            return []
        
        fund_data = CalculationEngine._get_fund_data(db, user_id, transactions)
        
        summaries = []
        for fund_name, data in fund_data.items():
            gain = data['current_value'] - data['total_invested']
            return_pct = (gain / data['total_invested'] * 100) if data['total_invested'] > 0 else Decimal('0')
            
            summaries.append({
                'fund_name': fund_name,
                'total_units': data['total_units'],
                'total_invested': data['total_invested'],
                'current_value': data['current_value'],
                'gain': gain,
                'return_percentage': return_pct
            })
        
        return summaries
    
    @staticmethod
    def _get_fund_data(db: Session, user_id: UUID, transactions: List[Transaction]) -> Dict[str, Dict]:
        """
        Group transactions by fund and calculate metrics
        """
        fund_data = {}
        
        # Fetch custom fund prices if any
        custom_prices = {
            fp.fund_name: fp.current_nav 
            for fp in db.query(FundPrice).filter(FundPrice.user_id == user_id).all()
        }
        
        for transaction in transactions:
            if transaction.fund_name not in fund_data:
                fund_data[transaction.fund_name] = {
                    'total_units': Decimal('0'),
                    'total_invested': Decimal('0'),
                    'latest_nav': transaction.nav,
                    'latest_date': transaction.date
                }
            
            fund = fund_data[transaction.fund_name]
            fund['total_units'] += transaction.units
            fund['total_invested'] += transaction.amount
            
            # Update latest NAV from transactions (fallback)
            if transaction.date > fund['latest_date']:
                fund['latest_nav'] = transaction.nav
                fund['latest_date'] = transaction.date
        
        # Calculate current value for each fund
        for fund_name, data in fund_data.items():
            # Use custom NAV if provided, otherwise latest transaction NAV
            current_nav = custom_prices.get(fund_name, data['latest_nav'])
            data['current_nav'] = current_nav
            data['current_value'] = data['total_units'] * current_nav
        
        return fund_data
