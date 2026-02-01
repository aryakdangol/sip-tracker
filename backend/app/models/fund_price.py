from sqlalchemy import Column, String, Numeric, DateTime, ForeignKey, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from datetime import datetime
import uuid

from ..database import Base


class FundPrice(Base):
    """Stores current NAV for mutual funds per user"""
    __tablename__ = "fund_prices"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    fund_name = Column(String, nullable=False, index=True)
    current_nav = Column(Numeric(10, 4), nullable=False)
    last_updated = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    user = relationship("User", back_populates="fund_prices")
    
    __table_args__ = (
        UniqueConstraint('user_id', 'fund_name', name='_user_fund_price_uc'),
    )

    def __repr__(self):
        return f"<FundPrice {self.fund_name}: {self.current_nav}>"
