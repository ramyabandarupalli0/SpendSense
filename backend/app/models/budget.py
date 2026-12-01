from sqlalchemy import Column, Integer, String, Numeric,ForeignKey, UniqueConstraint, CheckConstraint
from app.database.database import Base

class Budget(Base):
    __tablename__ = "budgets"

    id = Column(Integer, primary_key=True, index=True)
    category = Column(String(100), nullable=False)
    amount = Column(Numeric(12, 2), nullable=False)
    month = Column(Integer, nullable=False)
    year = Column(Integer, nullable=False)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    __table_args__ = (
        UniqueConstraint(
            "user_id",
            "category",
            "month",
            "year",
            name="unique_user_category_month_year"
        ),
        CheckConstraint(
            "month BETWEEN 1 AND 12",
            name="check_budget_month"
        ),
        CheckConstraint(
            "year BETWEEN 2000 AND 2100",
            name="check_budget_year"
        ),
        CheckConstraint(
            "amount > 0",
            name="check_budget_amount"
        ),
    )
