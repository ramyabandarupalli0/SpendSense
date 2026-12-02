
import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database.database import engine, Base

from app.models.transaction import Transaction as TransactionModel
from app.models.user import User
from app.models.budget import Budget as BudgetModel

from app.routers.transaction import router as transaction_router
from app.routers.auth import router as auth_router
from app.routers.budgets import router as budget_router
from app.routers.profile import router as profile_router

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Personal Finance Tracker",
    description="Backend API for managing personal finances",
    version="1.0.0"
)
FRONTEND_ORIGIN = os.getenv(
    "FRONTEND_ORIGIN",
    "http://localhost:5173"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_ORIGIN],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(transaction_router)
app.include_router(auth_router)
app.include_router(budget_router)
app.include_router(profile_router)

@app.get("/")
def home():
    return {
        "message": "Welcome to Personal Finance Tracker API"
    }
