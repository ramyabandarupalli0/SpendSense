from pydantic import BaseModel, Field, field_validator
from datetime import date
from decimal import Decimal
from typing import Literal

class Transaction(BaseModel):
    amount: Decimal = Field(gt=0,max_digits=12,decimal_places=2)
    category: str = Field(min_length=1,max_length=100)
    type: Literal["income","expense"]
    date: date

    @field_validator("category")
    @classmethod
    def validate_category(cls,value):
        value= value.strip()
        if not value:
            raise ValueError("Category cannot contain only spaces")
        return value