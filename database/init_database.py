# BankLens SQLite Database Initialization & Data Loading Script
import os
import sys
import pandas as pd

# Append project root to sys.path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from python.helpers import resolve_path
from python.database import get_connection, logger
import python.preprocess as preprocess

SCHEMA_PATH_REL = 'database/schema.sql'
CLEANED_CSV_REL = 'datasets/cleaned_bank_churn.csv'

def init_database():
    """Reads schema.sql and creates empty tables."""
    schema_abs_path = resolve_path(SCHEMA_PATH_REL)
    
    if not os.path.exists(schema_abs_path):
        logger.error(f"Schema file not found at: {schema_abs_path}")
        sys.exit(1)
        
    logger.info("Initializing SQLite database tables...")
    with open(schema_abs_path, 'r', encoding='utf-8') as f:
        schema_sql = f.read()
        
    conn = get_connection()
    cursor = conn.cursor()
    try:
        cursor.executescript(schema_sql)
        conn.commit()
        logger.info("Database tables initialized successfully.")
    except Exception as e:
        logger.error(f"Failed to initialize database tables: {e}")
        sys.exit(1)
    finally:
        cursor.close()
        conn.close()

def load_data_to_db():
    """Reads cleaned_bank_churn.csv and loads rows into SQLite customer table."""
    cleaned_abs_path = resolve_path(CLEANED_CSV_REL)
    
    # Run preprocessing if cleaned file is missing
    if not os.path.exists(cleaned_abs_path):
        logger.info("Cleaned CSV not found. Executing preprocessing pipeline first...")
        preprocess.run_preprocessing()
        
    logger.info(f"Loading cleaned data from {cleaned_abs_path} into database...")
    try:
        df = pd.read_csv(cleaned_abs_path)
    except Exception as e:
        logger.error(f"Failed to read cleaned CSV: {e}")
        sys.exit(1)
        
    conn = get_connection()
    cursor = conn.cursor()
    
    insert_sql = """
        INSERT INTO customer (
            row_number, customer_id, surname, credit_score, geography, gender, 
            age, tenure, balance, num_of_products, has_cr_card, is_active_member, 
            estimated_salary, exited
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """
    
    # Convert dataframe rows to tuples list
    records = [tuple(row) for row in df.itertuples(index=False)]
    
    try:
        cursor.executemany(insert_sql, records)
        conn.commit()
        logger.info(f"Successfully loaded {len(records)} records into customer table.")
    except Exception as e:
        conn.rollback()
        logger.error(f"Failed to load records into customer database: {e}")
        sys.exit(1)
    finally:
        cursor.close()
        conn.close()

def main():
    init_database()
    load_data_to_db()

if __name__ == '__main__':
    main()
