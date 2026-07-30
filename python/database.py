# BankLens Database Core Module
import sqlite3
import logging
from typing import List, Tuple, Any, Optional
from python.helpers import resolve_path

# Setup logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

DB_PATH_REL = 'database/banklens.db'

def get_connection() -> sqlite3.Connection:
    """Establishes and returns a connection to the SQLite database.
    
    Returns:
        sqlite3.Connection object.
    """
    db_abs_path = resolve_path(DB_PATH_REL)
    try:
        conn = sqlite3.connect(db_abs_path)
        # Enable foreign key support and dictionary/row access format
        conn.row_factory = sqlite3.Row
        return conn
    except sqlite3.Error as e:
        logger.error(f"Error connecting to SQLite database at {db_abs_path}: {e}")
        raise

def execute_query(query: str, params: Optional[Tuple[Any, ...]] = None) -> List[sqlite3.Row]:
    """Executes a SQL SELECT query and returns the matching results.
    
    Args:
        query: SQL string query to execute.
        params: Tuple of parameters for parameterized queries.
        
    Returns:
        List of sqlite3.Row records.
    """
    conn = get_connection()
    cursor = conn.cursor()
    try:
        if params:
            cursor.execute(query, params)
        else:
            cursor.execute(query)
        results = cursor.fetchall()
        return results
    except sqlite3.Error as e:
        logger.error(f"Database query execution failed:\nQuery: {query}\nError: {e}")
        raise
    finally:
        cursor.close()
        conn.close()

def execute_non_query(query: str, params: Optional[Tuple[Any, ...]] = None) -> int:
    """Executes a SQL statement that updates/inserts rows (no rows returned).
    
    Args:
        query: SQL statement.
        params: Parameter tuple.
        
    Returns:
        Integer number of affected rows.
    """
    conn = get_connection()
    cursor = conn.cursor()
    try:
        if params:
            cursor.execute(query, params)
        else:
            cursor.execute(query)
        conn.commit()
        return cursor.rowcount
    except sqlite3.Error as e:
        conn.rollback()
        logger.error(f"Database non-query statement execution failed:\nStatement: {query}\nError: {e}")
        raise
    finally:
        cursor.close()
        conn.close()

def execute_many(query: str, params_list: List[Tuple[Any, ...]]) -> int:
    """Executes a batch of SQL inserts/updates.
    
    Args:
        query: SQL insert statement.
        params_list: List of parameters tuples.
        
    Returns:
        Integer count of inserted/modified rows.
    """
    conn = get_connection()
    cursor = conn.cursor()
    try:
        cursor.executemany(query, params_list)
        conn.commit()
        return cursor.rowcount
    except sqlite3.Error as e:
        conn.rollback()
        logger.error(f"Database batch execution failed:\nError: {e}")
        raise
    finally:
        cursor.close()
        conn.close()
