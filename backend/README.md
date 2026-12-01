
# Personal Finance Tracker — Backend

A REST API built with FastAPI and MySQL for managing personal finances. Supports user authentication, transaction management, budgeting, and profile management.

## Tech Stack

- Python
- FastAPI
- SQLAlchemy
- MySQL
- PyMySQL
- Pydantic
- JWT Authentication
- Argon2 Password Hashing

## Project Structure

```text
backend/
├── app/
│   ├── core/
│   ├── database/
│   ├── models/
│   ├── routers/
│   ├── schemas/
│   └── main.py
├── .env
├── .env.example
└── requirements.txt
```

## Setup Instructions

### 1. Clone the repository

```bash
git clone <your-repository-url>
cd personal-finance-tracker/backend
```

### 2. Create a virtual environment

```bash
python -m venv venv
```

Activate it:

**Windows**
```bash
venv\Scripts\activate
```

**macOS/Linux**
```bash
source venv/bin/activate
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure environment variables

Create a `.env` file in the backend directory using `.env.example` as a reference.

Set your MySQL credentials and a secure JWT secret key.

### 5. Create the database

Create a MySQL database named:

```sql
CREATE DATABASE personal_finance_tracker;
```

### 6. Run the application

From the backend directory:

```bash
uvicorn app.main:app --reload
```

The API will be available at:

```text
http://127.0.0.1:8000
```

Interactive API documentation:

```text
http://127.0.0.1:8000/docs
```

## API Features

- User registration and login
- JWT-based authentication
- Create, retrieve, update, and delete transactions
- Monthly income and expense summaries
- Create, update, retrieve, and delete budgets
- Budget spending and remaining balance calculations
- User profile management
- Password changes
- User-specific data access

## Security

- Passwords are hashed using Argon2.
- Protected endpoints require JWT authentication.
- Database credentials and secret keys are stored in environment variables.
- User data is restricted to the authenticated account.
