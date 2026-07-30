# BankLens Analytics Engine
import os
import sys
import pandas as pd
import numpy as np
from typing import Dict, Any, List

# Append project root to sys.path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from python.helpers import resolve_path
from python.database import logger

CLEANED_CSV_REL = 'datasets/cleaned_bank_churn.csv'

def load_data() -> pd.DataFrame:
    """Loads the cleaned bank churn dataset as a pandas DataFrame."""
    abs_path = resolve_path(CLEANED_CSV_REL)
    if not os.path.exists(abs_path):
        logger.error(f"Cleaned dataset CSV not found at: {abs_path}")
        raise FileNotFoundError(f"Cleaned dataset missing at {abs_path}")
    return pd.read_csv(abs_path)

# === KPI Engine ===

def calculate_kpis() -> Dict[str, Any]:
    """Computes all general bank KPI aggregates required by the system dashboard."""
    df = load_data()
    total = len(df)
    
    if total == 0:
        return {}
        
    active = int(df['is_active_member'].sum())
    inactive = total - active
    churned = int(df['exited'].sum())
    churn_rate = float(churned / total * 100)
    
    avg_balance = float(df['balance'].mean())
    avg_salary = float(df['estimated_salary'].mean())
    avg_credit = float(df['credit_score'].mean())
    avg_age = float(df['age'].mean())
    avg_tenure = float(df['tenure'].mean())
    
    card_holders = int(df['has_cr_card'].sum())
    active_percent = float(active / total * 100)
    
    prod_counts = df['num_of_products'].value_counts().to_dict()
    prod_dist = {f"product_{k}": int(v) for k, v in prod_counts.items()}
    
    return {
        "total_customers": total,
        "active_customers": active,
        "inactive_customers": inactive,
        "churned_customers": churned,
        "churn_rate_percent": round(churn_rate, 2),
        "average_balance": round(avg_balance, 2),
        "average_salary": round(avg_salary, 2),
        "average_credit_score": round(avg_credit, 1),
        "average_age": round(avg_age, 1),
        "average_tenure": round(avg_tenure, 1),
        "card_holders": card_holders,
        "active_members_percent": round(active_percent, 2),
        "product_distribution": prod_dist
    }

# === Exploratory Data Analysis ===

def perform_eda() -> Dict[str, Any]:
    """Generates complete Exploratory Data Analysis metrics."""
    df = load_data()
    shape = list(df.shape)
    
    # Data Types
    dtypes = {col: str(df[col].dtype) for col in df.columns}
    
    # Missing value audit
    missing_counts = df.isnull().sum().to_dict()
    missing_pct = (df.isnull().sum() / len(df) * 100).to_dict()
    
    # Duplicates count
    duplicates = int(df.duplicated(subset=['customer_id']).sum())
    
    # Numerical summaries
    num_cols = df.select_dtypes(include=[np.number]).columns
    num_summary = {}
    for col in num_cols:
        desc = df[col].describe().to_dict()
        num_summary[col] = {k: float(v) for k, v in desc.items()}
        
    # Categorical summaries
    cat_cols = df.select_dtypes(exclude=[np.number]).columns
    cat_summary = {}
    for col in cat_cols:
        desc = df[col].describe().to_dict()
        cat_summary[col] = {
            "count": int(desc.get("count", 0)),
            "unique": int(desc.get("unique", 0)),
            "top": str(desc.get("top", "")),
            "freq": int(desc.get("freq", 0))
        }
        
    # Outlier Detection via IQR
    outlier_summary = {}
    for col in ['credit_score', 'age', 'balance', 'estimated_salary']:
        q1 = df[col].quantile(0.25)
        q3 = df[col].quantile(0.75)
        iqr = q3 - q1
        lower_bound = q1 - 1.5 * iqr
        upper_bound = q3 + 1.5 * iqr
        
        outliers = df[(df[col] < lower_bound) | (df[col] > upper_bound)]
        outlier_summary[col] = {
            "lower_bound": float(round(lower_bound, 2)),
            "upper_bound": float(round(upper_bound, 2)),
            "outliers_count": len(outliers),
            "outliers_percentage": float(round(len(outliers) / len(df) * 100, 2))
        }
        
    # Value Counts for key fields
    value_counts_summary = {
        "geography": {k: int(v) for k, v in df['geography'].value_counts().to_dict().items()},
        "gender": {k: int(v) for k, v in df['gender'].value_counts().to_dict().items()},
        "products": {str(k): int(v) for k, v in df['num_of_products'].value_counts().to_dict().items()}
    }
    
    return {
        "dataset_shape": { "rows": shape[0], "columns": shape[1] },
        "data_types": dtypes,
        "missing_values": missing_counts,
        "null_percentage": {k: float(round(v, 2)) for k, v in missing_pct.items()},
        "duplicates_count": duplicates,
        "numerical_summary": num_summary,
        "categorical_summary": cat_summary,
        "outliers_iqr": outlier_summary,
        "value_counts": value_counts_summary,
        "metadata": {
            "processed_at": datetime_str(),
            "source_file": "cleaned_bank_churn.csv"
        }
    }

# === Customer Segmentation ===

def segment_dataset() -> Dict[str, Any]:
    """Segments customers across multi-axis segments and calculates statistical facts."""
    df = load_data()
    
    # 1. Define Segmentation Bins
    df['age_segment'] = pd.cut(df['age'], bins=[18, 25, 35, 45, 60, 100], labels=['18-25', '26-35', '36-45', '46-60', '60+'], include_lowest=True)
    df['credit_segment'] = pd.cut(df['credit_score'], bins=[300, 579, 669, 739, 850], labels=['Poor', 'Fair', 'Good', 'Excellent'], include_lowest=True)
    df['balance_segment'] = pd.cut(df['balance'], bins=[-1, 49999, 119999, 300000], labels=['Low', 'Medium', 'High'], include_lowest=True)
    df['salary_segment'] = pd.cut(df['estimated_salary'], bins=[-1, 49999, 119999, 300000], labels=['Low', 'Medium', 'High'], include_lowest=True)
    
    segment_keys = {
        "age": "age_segment",
        "credit_score": "credit_segment",
        "balance": "balance_segment",
        "estimated_salary": "salary_segment",
        "geography": "geography",
        "gender": "gender",
        "products_owned": "num_of_products",
        "tenure": "tenure",
        "activity_status": "is_active_member",
        "card_holder_status": "has_cr_card"
    }
    
    segmentation_output = {}
    
    for label, col in segment_keys.items():
        grouped = df.groupby(col, observed=False)
        segmentation_output[label] = {}
        
        for name, group in grouped:
            count = len(group)
            if count == 0:
                continue
            
            avg_balance = group['balance'].mean()
            avg_salary = group['estimated_salary'].mean()
            avg_credit = group['credit_score'].mean()
            churn_pct = group['exited'].sum() / count * 100
            
            # Format segment identifier keys
            seg_key = str(name)
            if label == 'activity_status':
                seg_key = 'Active' if name == 1 else 'Inactive'
            elif label == 'card_holder_status':
                seg_key = 'Card Holder' if name == 1 else 'Non-Holder'
                
            segmentation_output[label][seg_key] = {
                "customer_count": int(count),
                "average_balance": float(round(avg_balance, 2)),
                "average_salary": float(round(avg_salary, 2)),
                "average_credit_score": float(round(avg_credit, 1)),
                "churn_percentage": float(round(churn_pct, 2))
            }
            
    return segmentation_output

# === Statistical Analysis ===

def perform_statistical_analysis() -> Dict[str, Any]:
    """Performs statistical measures and correlation operations."""
    df = load_data()
    num_cols = ['credit_score', 'age', 'tenure', 'balance', 'num_of_products', 'has_cr_card', 'is_active_member', 'estimated_salary', 'exited']
    
    # Aggregate statistics
    stats = {}
    for col in num_cols:
        col_series = df[col]
        
        # Mode extraction
        mode_val = col_series.mode()
        mode_result = float(mode_val.iloc[0]) if not mode_val.empty else 0.0
        
        stats[col] = {
            "mean": float(round(col_series.mean(), 2)),
            "median": float(round(col_series.median(), 2)),
            "mode": mode_result,
            "minimum": float(col_series.min()),
            "maximum": float(col_series.max()),
            "variance": float(round(col_series.var(), 2)),
            "standard_deviation": float(round(col_series.std(), 2)),
            "quartile_25": float(round(col_series.quantile(0.25), 2)),
            "quartile_50": float(round(col_series.quantile(0.50), 2)),
            "quartile_75": float(round(col_series.quantile(0.75), 2)),
            "percentile_90": float(round(col_series.quantile(0.90), 2)),
            "percentile_95": float(round(col_series.quantile(0.95), 2))
        }
        
    # Correlation Matrix
    corr_df = df[num_cols].corr()
    corr_matrix = {}
    for col in num_cols:
        corr_matrix[col] = corr_df[col].to_dict()
        
    # Feature correlations specifically with 'exited' column
    feature_corrs = corr_df['exited'].drop('exited').to_dict()
    
    return {
        "univariate_statistics": stats,
        "correlation_matrix": corr_matrix,
        "feature_correlations_with_churn": {k: float(round(v, 4)) for k, v in feature_corrs.items()}
    }

# === Churn Analytics ===

def analyze_churn() -> Dict[str, Any]:
    """Identifies high-churn demographics and outputs analytical facts."""
    df = load_data()
    total = len(df)
    
    if total == 0:
        return {}
        
    # Helpers to find max churn segments
    def get_highest_churn_group(col_name) -> Dict[str, Any]:
        gp = df.groupby(col_name)
        rates = (gp['exited'].sum() / gp['exited'].count()).to_dict()
        max_col = max(rates, key=rates.get)
        return { "segment": str(max_col), "churn_rate_percent": float(round(rates[max_col] * 100, 2)) }

    # Custom bins for numerical groups
    df['age_seg'] = pd.cut(df['age'], bins=[18, 25, 35, 45, 60, 100], labels=['18-25', '26-35', '36-45', '46-60', '60+'], include_lowest=True)
    df['credit_seg'] = pd.cut(df['credit_score'], bins=[300, 579, 669, 739, 850], labels=['Poor', 'Fair', 'Good', 'Excellent'], include_lowest=True)
    df['balance_seg'] = pd.cut(df['balance'], bins=[-1, 49999, 119999, 300000], labels=['Low', 'Medium', 'High'], include_lowest=True)
    df['salary_seg'] = pd.cut(df['estimated_salary'], bins=[-1, 49999, 119999, 300000], labels=['Low', 'Medium', 'High'], include_lowest=True)
    
    highest_churn_geography = get_highest_churn_group('geography')
    highest_churn_gender = get_highest_churn_group('gender')
    highest_churn_age = get_highest_churn_group('age_seg')
    highest_churn_salary = get_highest_churn_group('salary_seg')
    highest_churn_balance = get_highest_churn_group('balance_seg')
    highest_churn_credit = get_highest_churn_group('credit_seg')
    highest_churn_product = get_highest_churn_group('num_of_products')
    highest_churn_tenure = get_highest_churn_group('tenure')
    highest_churn_activity = get_highest_churn_group('is_active_member')
    
    # Translate activity labels
    highest_churn_activity['segment'] = 'Inactive' if highest_churn_activity['segment'] == '0' else 'Active'
    
    # Identify Top 5 High-Churn Segments by combining groupings
    # E.g. group by country + active_status, or age + product counts
    gp_comb = df.groupby(['geography', 'is_active_member', 'num_of_products'], observed=False)
    comb_rates = []
    for name, group in gp_comb:
        g_len = len(group)
        if g_len >= 50: # Ensure minimum statistical support
            rate = group['exited'].sum() / g_len * 100
            comb_rates.append({
                "geography": name[0],
                "active_status": "Active" if name[1] == 1 else "Inactive",
                "products_owned": int(name[2]),
                "customer_count": int(g_len),
                "churn_rate_percent": float(round(rate, 2))
            })
            
    comb_rates = sorted(comb_rates, key=lambda x: x['churn_rate_percent'], reverse=True)[:5]
    
    churn_count = int(df['exited'].sum())
    non_churn_count = total - churn_count
    
    return {
        "highest_churn_indicators": {
            "geography": highest_churn_geography,
            "gender": highest_churn_gender,
            "age_group": highest_churn_age,
            "salary_group": highest_churn_salary,
            "balance_group": highest_churn_balance,
            "credit_score_group": highest_churn_credit,
            "products_group": highest_churn_product,
            "tenure_group": highest_churn_tenure,
            "activity_group": highest_churn_activity
        },
        "top_high_churn_segments": comb_rates,
        "overall_churn_distribution": {
            "churned": churn_count,
            "retained": non_churn_count,
            "churn_rate_percent": round(churn_count / total * 100, 2)
        }
    }

def datetime_str() -> str:
    """Utility returning UTC timestamp string."""
    from datetime import datetime
    return datetime.utcnow().strftime('%Y-%m-%dT%H:%M:%SZ')
