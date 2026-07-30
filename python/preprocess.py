# BankLens Dataset Preprocessing Pipeline
import os
import sys
import urllib.request
import pandas as pd
import numpy as np

# Append project root to sys.path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from python.helpers import resolve_path
from python.database import logger

DATASET_URL = 'https://raw.githubusercontent.com/selva86/datasets/master/Churn_Modelling.csv'
RAW_CSV_REL = 'datasets/bank_churn.csv'
CLEANED_CSV_REL = 'datasets/cleaned_bank_churn.csv'

# Column name mapping: CamelCase to lower_snake_case
HEADER_MAPPING = {
    'RowNumber': 'row_number',
    'CustomerId': 'customer_id',
    'Surname': 'surname',
    'CreditScore': 'credit_score',
    'Geography': 'geography',
    'Gender': 'gender',
    'Age': 'age',
    'Tenure': 'tenure',
    'Balance': 'balance',
    'NumOfProducts': 'num_of_products',
    'HasCrCard': 'has_cr_card',
    'IsActiveMember': 'is_active_member',
    'EstimatedSalary': 'estimated_salary',
    'Exited': 'exited'
}

def download_dataset(target_abs_path: str) -> bool:
    """Downloads the bank churn dataset from a public raw URL.
    
    Args:
        target_abs_path: Path to save the downloaded raw CSV.
        
    Returns:
        Boolean indicating success.
    """
    logger.info(f"Downloading raw dataset from {DATASET_URL}...")
    try:
        urllib.request.urlretrieve(DATASET_URL, target_abs_path)
        logger.info(f"Dataset downloaded successfully to {target_abs_path}")
        return True
    except Exception as e:
        logger.warning(f"Failed to download dataset: {e}. Attempting fallback mock generator...")
        return False

def generate_fallback_dataset(target_abs_path: str):
    """Generates a realistic, structured fallback dataset if download fails."""
    logger.info("Generating realistic fallback dataset...")
    np.random.seed(42)
    size = 10000
    
    # Generate mock fields matching columns
    surnames = ['Smith', 'Brown', 'Davis', 'Wilson', 'Martin', 'Taylor', 'Connor', 'Wright', 'Prince', 'Curry']
    geographies = ['France', 'Germany', 'Spain']
    genders = ['Male', 'Female']
    
    df = pd.DataFrame({
        'RowNumber': np.arange(1, size + 1),
        'CustomerId': np.random.choice(np.arange(15600000, 15800000), size, replace=False),
        'Surname': np.random.choice(surnames, size),
        'CreditScore': np.random.randint(400, 851, size),
        'Geography': np.random.choice(geographies, size, p=[0.5, 0.25, 0.25]),
        'Gender': np.random.choice(genders, size, p=[0.54, 0.46]),
        'Age': np.random.randint(18, 85, size),
        'Tenure': np.random.randint(0, 11, size),
        'Balance': np.where(np.random.rand(size) > 0.3, np.random.uniform(5000, 250000, size).round(2), 0.0),
        'NumOfProducts': np.random.choice([1, 2, 3, 4], size, p=[0.51, 0.45, 0.03, 0.01]),
        'HasCrCard': np.random.choice([0, 1], size, p=[0.3, 0.7]),
        'IsActiveMember': np.random.choice([0, 1], size, p=[0.48, 0.52]),
        'EstimatedSalary': np.random.uniform(10000, 200000, size).round(2),
        'Exited': np.random.choice([0, 1], size, p=[0.8, 0.2])
    })
    
    df.to_csv(target_abs_path, index=False)
    logger.info(f"Fallback dataset generated and saved to {target_abs_path}")

def run_preprocessing() -> pd.DataFrame:
    """Orchestrates CSV loading, cleaning, validation, normalization, and export.
    
    Returns:
        Cleaned pandas DataFrame.
    """
    raw_abs_path = resolve_path(RAW_CSV_REL)
    cleaned_abs_path = resolve_path(CLEANED_CSV_REL)
    
    # Step 1: Ensure raw dataset exists
    if not os.path.exists(raw_abs_path):
        success = download_dataset(raw_abs_path)
        if not success:
            generate_fallback_dataset(raw_abs_path)
            
    # Step 2: Load CSV
    logger.info(f"Loading raw dataset from {raw_abs_path}...")
    df = pd.read_csv(raw_abs_path)
    
    # Step 3: Header Normalization
    logger.info("Normalizing headers to lower_snake_case...")
    df.rename(columns=HEADER_MAPPING, inplace=True)
    
    # Step 4: Duplicate removal based on primary key 'customer_id'
    initial_len = len(df)
    df.drop_duplicates(subset=['customer_id'], keep='first', inplace=True)
    dup_diff = initial_len - len(df)
    if dup_diff > 0:
        logger.info(f"Removed {dup_diff} duplicate customer records.")
        
    # Step 5: Missing value handling
    # Fill numeric null inputs with median, categoricals with 'Unknown'
    logger.info("Handling missing value anomalies...")
    for col in df.columns:
        if df[col].isnull().sum() > 0:
            if df[col].dtype in [np.float64, np.int64]:
                median = df[col].median()
                df[col].fillna(median, inplace=True)
                logger.info(f"Filled missing numeric values in {col} with median ({median})")
            else:
                df[col].fillna('Unknown', inplace=True)
                logger.info(f"Filled missing categorical values in {col} with 'Unknown'")
                
    # Step 6: Column validation constraints
    logger.info("Validating datatypes and constraints...")
    # Validate credit_score range [300, 850]
    df['credit_score'] = df['credit_score'].clip(300, 850)
    # Ensure ages and salaries are positive
    df['age'] = df['age'].apply(lambda x: max(18, x))
    df['estimated_salary'] = df['estimated_salary'].apply(lambda x: max(0.0, x))
    df['balance'] = df['balance'].apply(lambda x: max(0.0, x))
    
    # Cast binary indicators to integers explicitly
    df['has_cr_card'] = df['has_cr_card'].astype(int)
    df['is_active_member'] = df['is_active_member'].astype(int)
    df['exited'] = df['exited'].astype(int)
    
    # Step 7: Export Cleaned Dataset
    logger.info(f"Exporting cleaned dataset to {cleaned_abs_path}...")
    df.to_csv(cleaned_abs_path, index=False)
    logger.info(f"Cleaned dataset successfully generated. Total records: {len(df)}")
    
    return df

if __name__ == '__main__':
    run_preprocessing()
