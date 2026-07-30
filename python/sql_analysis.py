# BankLens SQL Analysis Modules
from typing import List, Dict, Any
from python.database import execute_query

# === KPI Queries ===

def get_customer_count() -> int:
    """Returns the total number of customer records in the database."""
    query = "SELECT COUNT(*) as count FROM customer"
    result = execute_query(query)
    return result[0]['count'] if result else 0

def get_active_customer_count() -> int:
    """Returns the count of active members in the bank database."""
    query = "SELECT COUNT(*) as count FROM customer WHERE is_active_member = 1"
    result = execute_query(query)
    return result[0]['count'] if result else 0

def get_exited_customer_count() -> int:
    """Returns the total count of exited (churned) members."""
    query = "SELECT COUNT(*) as count FROM customer WHERE exited = 1"
    result = execute_query(query)
    return result[0]['count'] if result else 0

def get_average_balance() -> float:
    """Calculates the average balance of customers holding assets."""
    query = "SELECT AVG(balance) as avg_val FROM customer"
    result = execute_query(query)
    return float(result[0]['avg_val']) if result and result[0]['avg_val'] is not None else 0.0

def get_average_salary() -> float:
    """Calculates the average estimated salary across depositors."""
    query = "SELECT AVG(estimated_salary) as avg_val FROM customer"
    result = execute_query(query)
    return float(result[0]['avg_val']) if result and result[0]['avg_val'] is not None else 0.0

def get_average_credit_score() -> float:
    """Calculates the average credit score of customers."""
    query = "SELECT AVG(credit_score) as avg_val FROM customer"
    result = execute_query(query)
    return float(result[0]['avg_val']) if result and result[0]['avg_val'] is not None else 0.0

def get_average_age() -> float:
    """Calculates the average age of depositors."""
    query = "SELECT AVG(age) as avg_val FROM customer"
    result = execute_query(query)
    return float(result[0]['avg_val']) if result and result[0]['avg_val'] is not None else 0.0

def get_average_tenure() -> float:
    """Calculates the average account tenure in years."""
    query = "SELECT AVG(tenure) as avg_val FROM customer"
    result = execute_query(query)
    return float(result[0]['avg_val']) if result and result[0]['avg_val'] is not None else 0.0

# === Demographic & Product Distribution Queries ===

def get_customers_by_geography() -> List[Dict[str, Any]]:
    """Returns customer count and average balance grouped by country."""
    query = """
        SELECT 
            geography, 
            COUNT(*) as count,
            AVG(balance) as avg_balance
        FROM customer 
        GROUP BY geography
        ORDER BY count DESC
    """
    results = execute_query(query)
    return [dict(row) for row in results]

def get_customers_by_gender() -> List[Dict[str, Any]]:
    """Returns customer counts split by gender."""
    query = """
        SELECT 
            gender, 
            COUNT(*) as count 
        FROM customer 
        GROUP BY gender
    """
    results = execute_query(query)
    return [dict(row) for row in results]

def get_product_distribution() -> List[Dict[str, Any]]:
    """Returns counts of customers by products owned."""
    query = """
        SELECT 
            num_of_products, 
            COUNT(*) as count 
        FROM customer 
        GROUP BY num_of_products
        ORDER BY num_of_products ASC
    """
    results = execute_query(query)
    return [dict(row) for row in results]

def get_card_holders_count() -> int:
    """Returns the total number of credit card holders."""
    query = "SELECT COUNT(*) as count FROM customer WHERE has_cr_card = 1"
    result = execute_query(query)
    return result[0]['count'] if result else 0

# === Phase 3 Extensions ===

def get_avg_balance_by_geography() -> List[Dict[str, Any]]:
    """Returns average account balance grouped by geography."""
    query = "SELECT geography, AVG(balance) as avg_balance FROM customer GROUP BY geography"
    results = execute_query(query)
    return [dict(row) for row in results]

def get_avg_salary_by_geography() -> List[Dict[str, Any]]:
    """Returns average estimated salary grouped by geography."""
    query = "SELECT geography, AVG(estimated_salary) as avg_salary FROM customer GROUP BY geography"
    results = execute_query(query)
    return [dict(row) for row in results]

def get_top_20_balances() -> List[Dict[str, Any]]:
    """Returns top 20 customers with the highest account balances."""
    query = """
        SELECT customer_id, surname, geography, gender, balance 
        FROM customer 
        ORDER BY balance DESC 
        LIMIT 20
    """
    results = execute_query(query)
    return [dict(row) for row in results]

def get_top_20_salaries() -> List[Dict[str, Any]]:
    """Returns top 20 customers with the highest estimated salaries."""
    query = """
        SELECT customer_id, surname, geography, gender, estimated_salary 
        FROM customer 
        ORDER BY estimated_salary DESC 
        LIMIT 20
    """
    results = execute_query(query)
    return [dict(row) for row in results]

def get_top_20_credit_scores() -> List[Dict[str, Any]]:
    """Returns top 20 customers with the highest credit scores."""
    query = """
        SELECT customer_id, surname, geography, gender, credit_score 
        FROM customer 
        ORDER BY credit_score DESC 
        LIMIT 20
    """
    results = execute_query(query)
    return [dict(row) for row in results]

def get_age_distribution() -> List[Dict[str, Any]]:
    """Returns customer counts grouped by age ranges."""
    query = """
        SELECT 
            CASE 
                WHEN age BETWEEN 18 AND 25 THEN '18-25'
                WHEN age BETWEEN 26 AND 35 THEN '26-35'
                WHEN age BETWEEN 36 AND 45 THEN '36-45'
                WHEN age BETWEEN 46 AND 60 THEN '46-60'
                ELSE '60+'
            END as age_group,
            COUNT(*) as count
        FROM customer
        GROUP BY age_group
        ORDER BY age_group ASC
    """
    results = execute_query(query)
    return [dict(row) for row in results]

def get_active_vs_inactive() -> List[Dict[str, Any]]:
    """Returns customer counts by active status."""
    query = """
        SELECT 
            is_active_member, 
            COUNT(*) as count 
        FROM customer 
        GROUP BY is_active_member
    """
    results = execute_query(query)
    return [dict(row) for row in results]

def get_churn_by_geography() -> List[Dict[str, Any]]:
    """Returns exited totals and churn percentages per country."""
    query = """
        SELECT 
            geography, 
            COUNT(*) as total,
            SUM(exited) as churned,
            ROUND(SUM(exited) * 100.0 / COUNT(*), 2) as churn_rate
        FROM customer 
        GROUP BY geography
    """
    results = execute_query(query)
    return [dict(row) for row in results]

def get_churn_by_gender() -> List[Dict[str, Any]]:
    """Returns exited totals and churn percentages split by gender."""
    query = """
        SELECT 
            gender, 
            COUNT(*) as total,
            SUM(exited) as churned,
            ROUND(SUM(exited) * 100.0 / COUNT(*), 2) as churn_rate
        FROM customer 
        GROUP BY gender
    """
    results = execute_query(query)
    return [dict(row) for row in results]

def get_churn_by_products() -> List[Dict[str, Any]]:
    """Returns exited totals and churn percentages grouped by products count."""
    query = """
        SELECT 
            num_of_products, 
            COUNT(*) as total,
            SUM(exited) as churned,
            ROUND(SUM(exited) * 100.0 / COUNT(*), 2) as churn_rate
        FROM customer 
        GROUP BY num_of_products
        ORDER BY num_of_products ASC
    """
    results = execute_query(query)
    return [dict(row) for row in results]

def get_churn_by_activity() -> List[Dict[str, Any]]:
    """Returns exited totals and churn percentages split by activity status."""
    query = """
        SELECT 
            is_active_member, 
            COUNT(*) as total,
            SUM(exited) as churned,
            ROUND(SUM(exited) * 100.0 / COUNT(*), 2) as churn_rate
        FROM customer 
        GROUP BY is_active_member
    """
    results = execute_query(query)
    return [dict(row) for row in results]
