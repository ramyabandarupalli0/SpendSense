# SpendSense — Personal Finance Tracker

SpendSense is a full-stack personal finance management application that helps users track their income and expenses, manage monthly budgets, and understand their spending patterns through analytics.

## Features

- **User Authentication:** Register and log in securely using JWT-based authentication.
- **Dashboard:** View monthly income, expenses, and balance.
- **Transaction Management:** Add, view, edit, and delete income and expense transactions.
- **Budget Management:** Set monthly category-wise budgets and monitor spending.
- **Spending Analytics:** Explore financial activity through visual summaries.
- **Profile Management:** Update personal information and change passwords.
- **Data Isolation:** Each user can access only their own financial records.

## Tech Stack

**Frontend**
- React
- JavaScript
- CSS

**Backend**
- Python
- FastAPI
- SQLAlchemy
- Pydantic
- REST API
- JWT Authentication
- Argon2 Password Hashing

**Database**
- MySQL

## Project Structure

```text
personal-finance-tracker/
├── backend/
│   ├── app/
│   │   ├── core/
│   │   ├── database/
│   │   ├── models/
│   │   ├── routers/
│   │   └── schemas/
│   ├── requirements.txt
│   └── README.md
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   └── pages/
│   └── package.json
│
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Python
- Node.js and npm
- MySQL

### 1. Clone the repository

```bash
git clone <your-repository-url>
cd personal-finance-tracker
```

### 2. Set up the database

Create a MySQL database:

```sql
CREATE DATABASE personal_finance_tracker;
```

### 3. Start the backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

Create a `.env` file using `.env.example` as a reference and configure your database credentials and JWT secret.

Start the API:

```bash
uvicorn app.main:app --reload
```

Backend API: `http://127.0.0.1:8000`

API documentation: `http://127.0.0.1:8000/docs`

### 4. Start the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite in your terminal.

## Security

- Passwords are hashed using Argon2.
- JWT authentication protects private API endpoints.
- Database credentials and secret keys are stored in environment variables.
- User-specific queries prevent access to other users' financial records.

## Project Status

Core application features are implemented and locally tested. Deployment and live demo details will be added once available.
## Application Screenshots

### Overview
![SpendSense Overview](frontend/public/screenshots/overview.png)

### Transactions
![SpendSense Transactions](frontend/public/screenshots/transactions.png)

### Budgets
![SpendSense Budgets](frontend/public/screenshots/budgets.png)

### Analytics
![SpendSense Analytics](frontend/public/screenshots/analytics.png)