from pydantic import BaseModel, Field,field_validator
from decimal import Decimal

class BudgetCreate(BaseModel):
    category: str = Field(min_length=1, max_length=100)
    amount: Decimal = Field(
        gt=0,
        max_digits = 12,
        decimal_places=2)
    month: int = Field(ge=1, le=12)
    year: int = Field(ge=2000, le=2100)

    @field_validator("category")
    @classmethod
    def validate_category(cls, value):
        value = value.strip()
        if not value:
            raise ValueError("Category cannot contain only spaces")
        return value