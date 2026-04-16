# connecting Database with FASTAPI
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# Database URL to connect
DATABASE_URL= "postgresql://postgres:asif12345@localhost:5432/smarthomes"
engine=create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()