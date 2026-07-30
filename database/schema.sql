-- Schema definition for BankLens customer dataset

DROP TABLE IF EXISTS customer;

CREATE TABLE customer (
  row_number INTEGER,
  customer_id INTEGER PRIMARY KEY,
  surname TEXT,
  credit_score INTEGER,
  geography TEXT,
  gender TEXT,
  age INTEGER,
  tenure INTEGER,
  balance REAL,
  num_of_products INTEGER,
  has_cr_card INTEGER,
  is_active_member INTEGER,
  estimated_salary REAL,
  exited INTEGER
);
