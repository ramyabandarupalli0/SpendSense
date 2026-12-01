from sqlalchemy import Column, Integer, Numeric, String,Date, ForeignKey, CheckConstraint

from sqlalchemy.orm import relationship
from app.database.database import Base

class Transaction(Base):
    __tablename__ = "transactions"

    __table_args__ = (
        CheckConstraint(
            "type IN ('income', 'expense')",
            name="check_transaction_type"
        ),
    )

    id = Column(Integer, primary_key=True, index=True)
    amount = Column(Numeric(12, 2), nullable=False)
    category = Column(String(100), nullable=False)
    type = Column(String(20), nullable=False)
    date = Column(Date, nullable=False)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    user = relationship("User", backref="transactions")
