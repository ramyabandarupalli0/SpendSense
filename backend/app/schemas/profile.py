from pydantic import BaseModel, EmailStr, Field,field_validator
from datetime import datetime

class ProfileUpdate(BaseModel):
    full_name: str = Field(min_length=2, max_length=100)
    email: EmailStr

    @field_validator("full_name")
    @classmethod
    def validate_full_name(cls, value):
        value = value.strip()
        if len(value) < 2:
            raise ValueError("Full name must contain at least 2 characters")
        return value

class PasswordChange(BaseModel):
    current_password: str = Field(min_length=1,max_length=120)
    new_password: str = Field(min_length=8, max_length=120)

class ProfileResponse(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    created_at: datetime

    class Config:
        from_attributes = True
