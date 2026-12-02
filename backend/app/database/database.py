import os
from pathlib import Path
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from sqlalchemy import URL

load_dotenv()

CA_PATH = Path(__file__).resolve().parents[2] / "ca.pem"

DATABASE_URL = URL.create(
    drivername="mysql+pymysql",
    username=os.getenv("DB_USER"),
    password=os.getenv("DB_PASSWORD"),
    host=os.getenv("DB_HOST"),
    database=os.getenv("DB_NAME"),
    port=int(os.getenv("DB_PORT"))
)

engine= create_engine(
    DATABASE_URL,
    connect_args={
        "ssl_verify_cert":True,
        "ssl_verify_identity":True,
        "ssl_ca":str(CA_PATH)
    },
    pool_pre_ping=True,
    pool_recycle=3600
    )

SessionLocal = sessionmaker(
    autocommit = False,
    autoflush = False,
    bind=engine
)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()