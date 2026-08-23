import os
import sys
import unittest
import time
import pandas as pd
import numpy as np

# Add project root to path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from src.predict import predict_churn, PIPELINE_PATH
from src.data_processing import FeatureEngineer
from src.recommendations import generate_recommendations

class TestChurnSensePipeline(unittest.TestCase):
    
    def setUp(self):
        # Sample base customer profile matching schema
        self.sample_customer = {
            'gender': 'Female',
            'SeniorCitizen': 0,
            'Partner': 'Yes',
            'Dependents': 'No',
            'tenure': 12,
            'PhoneService': 'Yes',
            'MultipleLines': 'No',
            'InternetService': 'Fiber optic',
            'OnlineSecurity': 'No',
            'OnlineBackup': 'Yes',
            'DeviceProtection': 'No',
            'TechSupport': 'No',
            'StreamingTV': 'Yes',
            'StreamingMovies': 'No',
            'Contract': 'Month-to-month',
            'PaperlessBilling': 'Yes',
            'PaymentMethod': 'Electronic check',
            'MonthlyCharges': 75.50,
            'TotalCharges': 906.00
        }

    def test_feature_engineering_logic(self):
        """
        Verify the FeatureEngineer creates total_services and tenure_group columns accurately.
        """
        fe = FeatureEngineer()
        df = pd.DataFrame([self.sample_customer])
        df_engineered = fe.transform(df)
        
        # Check column creation
        self.assertIn('total_services', df_engineered.columns)
        self.assertIn('tenure_group', df_engineered.columns)
        
        # Verify total services count:
        # Services: PhoneService('Yes'=1), MultipleLines('No'=0), OnlineSecurity('No'=0), 
        # OnlineBackup('Yes'=1), DeviceProtection('No'=0), TechSupport('No'=0), 
        # StreamingTV('Yes'=1), StreamingMovies('No'=0), InternetService('Fiber optic'=1)
        # Expected total = 1 + 0 + 0 + 1 + 0 + 0 + 1 + 0 + 1 = 4
        self.assertEqual(df_engineered.loc[0, 'total_services'], 4.0)
        
        # Verify tenure grouping:
        # tenure = 12 months -> Should fall in '0-1 Year' (since bin is -1 to 12)
        self.assertEqual(df_engineered.loc[0, 'tenure_group'], '0-1 Year')

    def test_prediction_output_structure(self):
        """
        Test prediction returns the required structure, keys, types, and value bounds.
        """
        result = predict_churn(self.sample_customer)
        
        self.assertEqual(result['status'], 'success')
        self.assertIn('churn_prediction', result)
        self.assertIn('churn_probability', result)
        self.assertIn('model_name', result)
        
        # Check prediction is binary
        self.assertIn(result['churn_prediction'], [0, 1])
        # Check probability bounds
        self.assertTrue(0.0 <= result['churn_probability'] <= 1.0)
        # Verify model name is populated
        self.assertTrue(len(result['model_name']) > 0)

    def test_edge_case_zero_tenure(self):
        """
        Verify that a zero-tenure customer with blank TotalCharges is handled correctly.
        """
        zero_tenure_customer = self.sample_customer.copy()
        zero_tenure_customer['tenure'] = 0
        zero_tenure_customer['TotalCharges'] = ' ' # Empty space representation in raw IBM CSV
        
        result = predict_churn(zero_tenure_customer)
        self.assertEqual(result['status'], 'success')
        self.assertTrue(0.0 <= result['churn_probability'] <= 1.0)

    def test_edge_case_missing_charges(self):
        """
        Verify robustness against missing numeric charge columns.
        """
        bad_customer = self.sample_customer.copy()
        bad_customer['TotalCharges'] = ''
        
        result = predict_churn(bad_customer)
        self.assertEqual(result['status'], 'success')
        self.assertTrue(0.0 <= result['churn_probability'] <= 1.0)

    def test_recommendation_generation(self):
        """
        Verify recommendation engine generates tailored and business-justified suggestions.
        """
        # Test low-risk baseline
        recs_low = generate_recommendations(self.sample_customer, 0.15)
        self.assertEqual(len(recs_low), 1)
        self.assertEqual(recs_low[0]['strategy'], 'Relationship Maintenance')
        
        # Test high-risk scenario
        recs_high = generate_recommendations(self.sample_customer, 0.85)
        self.assertTrue(len(recs_high) >= 1)
        
        # Verify specific triggers (Month-to-month, Fiber optic, Electronic check)
        strategies = [r['strategy'] for r in recs_high]
        self.assertIn('Offer Contract Upgrade (Annual)', strategies)
        self.assertIn('Proactive Fiber Service Audit & Discount', strategies)
        self.assertIn('Incentivize Autopay Setup', strategies)
        
        for r in recs_high:
            self.assertIn('strategy', r)
            self.assertIn('impact', r)
            self.assertIn('rationale', r)
            self.assertIn('action_plan', r)

    def test_no_retraining_on_inference(self):
        """
        Verify that running inference does not retrain or rewrite the model file.
        """
        # Get original file modification time
        original_mtime = os.path.getmtime(PIPELINE_PATH)
        
        # Run prediction
        _ = predict_churn(self.sample_customer)
        
        # Get new modification time
        new_mtime = os.path.getmtime(PIPELINE_PATH)
        
        # Check they are identical, proving the file was not written to during inference
        self.assertEqual(original_mtime, new_mtime)

if __name__ == '__main__':
    unittest.main()
