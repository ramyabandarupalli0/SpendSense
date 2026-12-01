
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import extract
from decimal import Decimal
from fastapi import Query

from app.database.database import get_db
from app.schemas.transactions import Transaction
from app.models.transaction import Transaction as TransactionModel
from app.models.user import User
from app.core.dependencies import get_current_user

router = APIRouter()

@router.post("/transactions", status_code=status.HTTP_201_CREATED)
def add_transactions(
    transaction: Transaction,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    new_transaction = TransactionModel(
        amount=transaction.amount,
        category=transaction.category,
        type=transaction.type,
        date=transaction.date,
        user_id=current_user.id
    )

    db.add(new_transaction)
    db.commit()
    db.refresh(new_transaction)

    return new_transaction

@router.get("/transactions")
def get_transactions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(TransactionModel).filter(
        TransactionModel.user_id == current_user.id
    ).all()

@router.get("/transactions/summary")
def monthly_summary(
    month: int = Query(ge=1,le=12),
    year: int = Query(ge=2000,le=2100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    transactions = db.query(TransactionModel).filter(
        TransactionModel.user_id == current_user.id,
        extract("month", TransactionModel.date) == month,
        extract("year", TransactionModel.date) == year
    ).all()

    monthly_income = sum(
        (t.amount for t in transactions if t.type == "income"),
        Decimal("0.00")
    )

    monthly_expenses = sum(
        (t.amount for t in transactions if t.type == "expense"),
        Decimal("0.00")
    )

    return {
        "month": month,
        "year": year,
        "monthly_income": monthly_income,
        "monthly_expenses": monthly_expenses,
        "monthly_balance": monthly_income - monthly_expenses
    }

@router.get("/transactions/{transaction_id}")
def get_transaction(
    transaction_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    transaction = db.query(TransactionModel).filter(
        TransactionModel.id == transaction_id,
        TransactionModel.user_id == current_user.id
    ).first()

    if transaction is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Transaction not found"
        )

    return transaction

@router.put("/transactions/{transaction_id}")
def update_transaction(
    transaction_id: int,
    updated_data: Transaction,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    transaction = db.query(TransactionModel).filter(
        TransactionModel.id == transaction_id,
        TransactionModel.user_id == current_user.id
    ).first()

    if transaction is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Transaction not found"
        )

    transaction.amount = updated_data.amount
    transaction.category = updated_data.category
    transaction.type = updated_data.type
    transaction.date = updated_data.date

    db.commit()
    db.refresh(transaction)

    return transaction

@router.delete(
    "/transactions/{transaction_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_transaction(
    transaction_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    transaction = db.query(TransactionModel).filter(
        TransactionModel.id == transaction_id,
        TransactionModel.user_id == current_user.id
    ).first()

    if transaction is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Transaction not found"
        )

    db.delete(transaction)
    db.commit()

    return None
