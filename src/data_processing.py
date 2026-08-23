import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.base import BaseEstimator, TransformerMixin

class FeatureEngineer(BaseEstimator, TransformerMixin):
    """
    Custom Scikit-learn Transformer for stateless feature engineering.
    Calculates:
      - total_services: Count of active services (Phone, MultipleLines, OnlineSecurity, etc.)
      - tenure_group: Bucketized tenure categories
    """
    def __init__(self):
        pass

    def fit(self, X, y=None):
        return self

    def transform(self, X):
        # Prevent modification of original DataFrame
        X = X.copy()
        
        # 1. Total Services
        services = [
            'PhoneService', 'MultipleLines', 'OnlineSecurity', 
            'OnlineBackup', 'DeviceProtection', 'TechSupport', 
            'StreamingTV', 'StreamingMovies'
        ]
        
        total_services = np.zeros(len(X))
        for service in services:
            if service in X.columns:
                # Count 'Yes' values as 1, any other value (like 'No' or 'No phone service') as 0
                total_services += (X[service] == 'Yes').astype(int)
        
        # For InternetService, add 1 if the customer has internet (DSL or Fiber optic)
        if 'InternetService' in X.columns:
            total_services += (X['InternetService'].isin(['DSL', 'Fiber optic'])).astype(int)
            
        X['total_services'] = total_services
        
        # 2. Tenure Grouping
        if 'tenure' in X.columns:
            # Bucketize tenure into bins: 0-12 months, 12-24, 24-48, 48-60, 60+
            # We use bins starting at -1 to capture tenure=0 in the first bucket
            bins = [-1, 12, 24, 48, 60, np.inf]
            labels = ['0-1 Year', '1-2 Years', '2-4 Years', '4-5 Years', '5+ Years']
            X['tenure_group'] = pd.cut(X['tenure'], bins=bins, labels=labels).astype(str)
        else:
            X['tenure_group'] = '0-1 Year'
            
        return X

def load_data(filepath: str) -> pd.DataFrame:
    """
    Loads raw CSV dataset from file path, cleans it, and returns a DataFrame.
    - Converts TotalCharges to numeric, replacing blanks/nans with 0.0
    - Maps target Churn column to 1 (Yes) / 0 (No)
    - Drops customerID
    """
    # Load dataset
    df = pd.read_csv(filepath)
    
    # 1. Clean TotalCharges: convert to numeric, coerce empty strings to NaN, fill NaN with 0.0
    if 'TotalCharges' in df.columns:
        df['TotalCharges'] = pd.to_numeric(df['TotalCharges'].astype(str).str.strip(), errors='coerce')
        df['TotalCharges'] = df['TotalCharges'].fillna(0.0)
        
    # 2. Process Target Churn column
    if 'Churn' in df.columns:
        df['Churn'] = df['Churn'].map({'Yes': 1, 'No': 0})
        
    # 3. Drop customerID to prevent leakage/non-predictive noise
    if 'customerID' in df.columns:
        df = df.drop(columns=['customerID'])
        
    return df

def split_data(df: pd.DataFrame, target_col: str = 'Churn', test_size: float = 0.2, random_state: int = 42):
    """
    Splits the cleaned dataset into training and test sets using stratification.
    """
    if target_col not in df.columns:
        raise ValueError(f"Target column '{target_col}' not found in DataFrame.")
        
    X = df.drop(columns=[target_col])
    y = df[target_col]
    
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, 
        test_size=test_size, 
        random_state=random_state, 
        stratify=y
    )
    
    return X_train, X_test, y_train, y_test
