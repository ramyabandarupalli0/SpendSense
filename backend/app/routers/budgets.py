from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import extract, func
from sqlalchemy.exc import IntegrityError
from decimal import Decimal

from app.database.database import get_db
from app.schemas.budgets import BudgetCreate
from app.models.budget import Budget
from app.models.transaction import Transaction
from app.models.user import User
from app.core.dependencies import get_current_user

router = APIRouter(prefix="/budgets", tags=["Budgets"])

@router.post("", status_code=status.HTTP_201_CREATED)
def create_budget(
    budget: BudgetCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    category = budget.category.strip()

    if not category:
        raise HTTPException(
            status_code=400,
            detail="Category cannot be empty"
        )

    existing_budget = db.query(Budget).filter(
        Budget.user_id == current_user.id,
        func.lower(Budget.category) == category.lower(),
        Budget.month == budget.month,
        Budget.year == budget.year
    ).first()

    if existing_budget:
        raise HTTPException(
            status_code=409,
            detail="A budget already exists for this category and month"
        )

    new_budget = Budget(
        category=category,
        amount=budget.amount,
        month=budget.month,
        year=budget.year,
        user_id=current_user.id
    )

    db.add(new_budget)

    try:
        db.commit()
        db.refresh(new_budget)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="A budget already exists for this category and month"
        )

    return {
        "message": "Budget created successfully",
        "id": new_budget.id
    }

@router.get("")
def get_budgets(
    month: int = Query(ge=1,le=12),
    year: int = Query(ge=2000,le=2100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    budgets = db.query(Budget).filter(
        Budget.user_id == current_user.id,
        Budget.month == month,
        Budget.year == year
    ).order_by(Budget.category).all()

    transactions = db.query(Transaction).filter(
        Transaction.user_id == current_user.id,
        Transaction.type == "expense",
        extract("month", Transaction.date) == month,
        extract("year", Transaction.date) == year
    ).all()

    spending_by_category = {}

    for transaction in transactions:
        category_key = transaction.category.strip().casefold()

        spending_by_category[category_key] = (
            spending_by_category.get(category_key, Decimal("0.00"))
            + transaction.amount
        )

    result = []

    for budget in budgets:
        limit = budget.amount

        spent = spending_by_category.get(
                budget.category.strip().casefold(),
                Decimal("0.00"))

        remaining = limit - spent

        percentage = round(
            float((spent / limit) * Decimal("100")),
            1
        )

        if percentage > 100:
            budget_status = "exceeded"
        elif percentage >= 80:
            budget_status = "warning"
        else:
            budget_status = "on_track"

        result.append({
            "id": budget.id,
            "category": budget.category,
            "amount": float(limit),
            "spent": float(spent),
            "remaining": float(remaining),
            "percentage": percentage,
            "status": budget_status,
            "month": budget.month,
            "year": budget.year
        })

    return result

@router.put("/{budget_id}")
def update_budget(
    budget_id: int,
    updated_data: BudgetCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    budget = db.query(Budget).filter(
        Budget.id == budget_id,
        Budget.user_id == current_user.id
    ).first()

    if budget is None:
        raise HTTPException(
            status_code=404,
            detail="Budget not found"
        )

    category = updated_data.category.strip()

    if not category:
        raise HTTPException(
            status_code=400,
            detail="Category cannot be empty"
        )

    duplicate = db.query(Budget).filter(
        Budget.user_id == current_user.id,
        func.lower(Budget.category) == category.lower(),
        Budget.month == updated_data.month,
        Budget.year == updated_data.year,
        Budget.id != budget_id
    ).first()

    if duplicate:
        raise HTTPException(
            status_code=409,
            detail="A budget already exists for this category and month"
        )

    budget.category = category
    budget.amount = updated_data.amount
    budget.month = updated_data.month
    budget.year = updated_data.year

    try:
        db.commit()
        db.refresh(budget)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="A budget already exists for this category and month"
        )

    return {"message": "Budget updated successfully"}

@router.delete("/{budget_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_budget(
    budget_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    budget = db.query(Budget).filter(
        Budget.id == budget_id,
        Budget.user_id == current_user.id
    ).first()

    if budget is None:
        raise HTTPException(
            status_code=404,
            detail="Budget not found"
        )

    db.delete(budget)
    db.commit()

    return None
