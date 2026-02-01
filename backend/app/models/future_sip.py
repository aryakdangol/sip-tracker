from sqlalchemy import Column, String, Numeric, Date, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
import uuid

from ..database import Base


class FutureSip(Base):
    """Future SIP model for planned investments"""
    __tablename__ = "future_sips"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    fund_name = Column(String, nullable=False)
    planned_date = Column(Date, nullable=False, index=True)
    planned_amount = Column(Numeric(10, 2), nullable=False)
    
    # Relationships
    user = relationship("User", back_populates="future_sips")
    
    def __repr__(self):
        return f"<FutureSip {self.fund_name} - {self.planned_amount} on {self.planned_date}>"
