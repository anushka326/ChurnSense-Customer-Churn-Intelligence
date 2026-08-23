import os
import sys
import numpy as np
import pandas as pd
import joblib

from sklearn.pipeline import Pipeline
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import StratifiedKFold, cross_validate
from sklearn.metrics import classification_report, confusion_matrix, roc_auc_score

# Add project root to path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from src.data_processing import load_data, split_data, FeatureEngineer

def train_and_evaluate():
    # 1. Load and split data
    data_path = os.path.join('data', 'telco_churn.csv')
    if not os.path.exists(data_path):
        data_path = os.path.join('..', 'data', 'telco_churn.csv')
        
    print(f"Loading cleaned dataset from {data_path}...")
    df = load_data(data_path)
    X_train, X_test, y_train, y_test = split_data(df)
    
    print(f"Train set size: {X_train.shape[0]} samples")
    print(f"Test set size: {X_test.shape[0]} samples")

    # Define columns before they are engineered
    # FeatureEngineer will output the same columns plus 'total_services' and 'tenure_group'
    # Here we define the columns that will be processed by ColumnTransformer
    categorical_cols = [
        'gender', 'Partner', 'Dependents', 'PhoneService', 'MultipleLines',
        'InternetService', 'OnlineSecurity', 'OnlineBackup', 'DeviceProtection',
        'TechSupport', 'StreamingTV', 'StreamingMovies', 'Contract',
        'PaperlessBilling', 'PaymentMethod', 'tenure_group'
    ]
    
    numerical_cols = [
        'SeniorCitizen', 'tenure', 'MonthlyCharges', 'TotalCharges', 'total_services'
    ]

    # 2. Define Model-Aware Preprocessing
    # Logistic Regression requires scaling for numerical columns
    lr_preprocessor = ColumnTransformer(
        transformers=[
            ('num', StandardScaler(), numerical_cols),
            ('cat', OneHotEncoder(handle_unknown='ignore', sparse_output=False), categorical_cols)
        ]
    )

    # Tree models do not require scaling
    tree_preprocessor = ColumnTransformer(
        transformers=[
            ('num', 'passthrough', numerical_cols),
            ('cat', OneHotEncoder(handle_unknown='ignore', sparse_output=False), categorical_cols)
        ]
    )

    # 3. Create Pipelines
    pipelines = {
        'LogisticRegression': Pipeline(steps=[
            ('fe', FeatureEngineer()),
            ('preprocessor', lr_preprocessor),
            ('classifier', LogisticRegression(max_iter=1000, random_state=42))
        ]),
        'DecisionTree': Pipeline(steps=[
            ('fe', FeatureEngineer()),
            ('preprocessor', tree_preprocessor),
            ('classifier', DecisionTreeClassifier(max_depth=5, random_state=42))
        ]),
        'RandomForest': Pipeline(steps=[
            ('fe', FeatureEngineer()),
            ('preprocessor', tree_preprocessor),
            ('classifier', RandomForestClassifier(n_estimators=100, max_depth=10, random_state=42))
        ])
    }

    # 4. Stratified Cross-Validation on Training Data
    print("\n--- Running 5-Fold Stratified Cross-Validation ---")
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    cv_metrics = ['accuracy', 'precision', 'recall', 'f1', 'roc_auc']
    
    results = {}
    for name, pipeline in pipelines.items():
        print(f"Evaluating {name}...")
        scores = cross_validate(
            pipeline, X_train, y_train, 
            cv=cv, scoring=cv_metrics, 
            return_train_score=False
        )
        results[name] = {
            'Accuracy': np.mean(scores['test_accuracy']),
            'Precision': np.mean(scores['test_precision']),
            'Recall': np.mean(scores['test_recall']),
            'F1': np.mean(scores['test_f1']),
            'ROC_AUC': np.mean(scores['test_roc_auc'])
        }

    # Print Comparison Table
    results_df = pd.DataFrame(results).T
    print("\n=== Validation Results (5-Fold CV Means) ===")
    print(results_df.to_string(formatters={
        'Accuracy': '{:,.4f}'.format,
        'Precision': '{:,.4f}'.format,
        'Recall': '{:,.4f}'.format,
        'F1': '{:,.4f}'.format,
        'ROC_AUC': '{:,.4f}'.format
    }))

    # 5. Select Champion Model based on Validation ROC_AUC (or F1)
    champion_name = results_df['ROC_AUC'].idxmax()
    print(f"\nSelected Champion Model: {champion_name} (ROC_AUC = {results_df.loc[champion_name, 'ROC_AUC']:.4f})")
    
    champion_pipeline = pipelines[champion_name]

    # 6. Train Champion Model on Full Train Set
    print(f"\nTraining champion {champion_name} pipeline on full train set...")
    champion_pipeline.fit(X_train, y_train)

    # 7. Evaluate Champion on Pristine Test Set
    print("\n=== Final Test Evaluation on Pristine Test Set ===")
    y_pred = champion_pipeline.predict(X_test)
    y_pred_proba = champion_pipeline.predict_proba(X_test)[:, 1]

    test_accuracy = (y_pred == y_test).mean()
    test_roc_auc = roc_auc_score(y_test, y_pred_proba)
    print(f"Test Accuracy: {test_accuracy:.4f}")
    print(f"Test ROC-AUC: {test_roc_auc:.4f}")
    
    print("\nClassification Report:")
    print(classification_report(y_test, y_pred, target_names=['Retained', 'Churned']))
    
    print("Confusion Matrix:")
    print(confusion_matrix(y_test, y_pred))

    # 8. Save Complete Pipeline
    models_dir = 'models'
    os.makedirs(models_dir, exist_ok=True)
    model_save_path = os.path.join(models_dir, 'churn_pipeline.pkl')
    
    print(f"\nSaving complete inference pipeline to {model_save_path}...")
    # Store the champion name in the pipeline metadata or joblib dict
    pipeline_payload = {
        'model_name': champion_name,
        'pipeline': champion_pipeline,
        'features': {
            'categorical': categorical_cols,
            'numerical': numerical_cols
        },
        'cv_results': results
    }
    joblib.dump(pipeline_payload, model_save_path)
    print("Inference pipeline saved successfully.")

if __name__ == '__main__':
    train_and_evaluate()
