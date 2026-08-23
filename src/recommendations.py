import pandas as pd

def get_risk_level(probability: float) -> dict:
    """
    Categorizes the churn probability into interpretive risk levels
    designed for ChurnSense's decision-support interface.
    """
    if probability < 0.30:
        return {
            'level': 'Low',
            'color': '#22c55e',  # Success Green
            'badge': 'bg-green-500',
            'description': 'Customer shows healthy retention behaviors. Maintain standard relationship engagement.'
        }
    elif probability < 0.60:
        return {
            'level': 'Medium',
            'color': '#f59e0b',  # Warning Yellow
            'badge': 'bg-yellow-500',
            'description': 'Customer exhibits moderate risk indicators. Proactive outreach is recommended.'
        }
    elif probability < 0.80:
        return {
            'level': 'High',
            'color': '#f97316',  # High Risk Orange
            'badge': 'bg-orange-500',
            'description': 'Customer shows strong risk indicators. Priority retention actions recommended.'
        }
    else:
        return {
            'level': 'Critical',
            'color': '#ef4444',  # Critical Red
            'badge': 'bg-red-500',
            'description': 'Customer is at critical risk of churning. Direct retention intervention is required immediately.'
        }

def generate_recommendations(customer_data: dict, probability: float) -> list:
    """
    Generates tailored, data-backed retention recommendations based on 
    observed customer risk factors.
    
    Parameters:
        customer_data (dict): The raw customer attributes.
        probability (float): Predicted churn probability.
        
    Returns:
        list of dicts: Tailored retention recommendations.
    """
    recommendations = []
    
    # Only generate active recommendations if risk is Medium or High
    if probability < 0.30:
        return [
            {
                'strategy': 'Relationship Maintenance',
                'impact': 'Low',
                'rationale': 'Customer is currently stable with low churn probability.',
                'action_plan': 'Continue standard service delivery. Send quarterly satisfaction surveys and keep them informed of new features.'
            }
        ]
        
    # 1. Month-to-month Contract Risk
    if customer_data.get('Contract') == 'Month-to-month':
        recommendations.append({
            'strategy': 'Offer Contract Upgrade (Annual)',
            'impact': 'High',
            'rationale': 'Month-to-month contracts are historically the strongest driver of churn. Customers on 1-year or 2-year terms have an 80%+ lower churn rate.',
            'action_plan': 'Propose transitioning to a 1-Year or 2-Year Contract. Offer a 10% loyalty discount on monthly rates or 1 month free as an incentive.'
        })
        
    # 2. Fiber Optic Price Pressure
    if customer_data.get('InternetService') == 'Fiber optic':
        recommendations.append({
            'strategy': 'Proactive Fiber Service Audit & Discount',
            'impact': 'High',
            'rationale': 'Fiber Optic customers have high churn risk in our data, often correlated with high bills ($80+) and service complaints.',
            'action_plan': 'Schedule a call to review their connection quality. Offer a bundle adjustment or a $10/month billing credit for 6 months to reduce pricing friction.'
        })
        
    # 3. Electronic Check Payment Risk
    if customer_data.get('PaymentMethod') == 'Electronic check':
        recommendations.append({
            'strategy': 'Incentivize Autopay Setup',
            'impact': 'Medium',
            'rationale': 'Electronic checks require manual monthly payments which increase transaction friction. Autopay (credit card or bank transfer) stabilizes billing.',
            'action_plan': 'Promote Autopay enrollment by offering a one-time $5.00 statement credit. Emphasize convenience and ease of billing.'
        })
        
    # 4. Missing Online Security or Tech Support (Value-Add Services)
    has_internet = customer_data.get('InternetService') in ['DSL', 'Fiber optic']
    if has_internet:
        missing_services = []
        if customer_data.get('OnlineSecurity') != 'Yes':
            missing_services.append('Online Security')
        if customer_data.get('TechSupport') != 'Yes':
            missing_services.append('Tech Support')
            
        if missing_services:
            services_str = " & ".join(missing_services)
            recommendations.append({
                'strategy': f'Value-Add Trial ({services_str})',
                'impact': 'Medium',
                'rationale': 'Customers with technical and security add-ons show significantly higher retention rates, as these services increase utility and dependency.',
                'action_plan': f'Offer a free 3-month trial of {services_str}. Follow up at day 75 to check satisfaction and offer a discounted bundle price.'
            })
            
    # 5. Price Sensitivity for Low Tenure
    try:
        tenure = float(customer_data.get('tenure', 0))
        monthly_charges = float(customer_data.get('MonthlyCharges', 0))
    except (ValueError, TypeError):
        tenure = 0
        monthly_charges = 0
        
    if tenure <= 12 and monthly_charges >= 75:
        recommendations.append({
            'strategy': 'Early-Tenure Value Plan Review',
            'impact': 'Medium',
            'rationale': 'New customers (tenure <= 1 Year) with high monthly bills ($75+) are at high risk of early-stage attrition due to price-to-value assessment.',
            'action_plan': 'Perform a value plan review. Suggest moving them to a lower tier package or bundling services to lower their monthly costs while maintaining their loyalty.'
        })
        
    # Fallback if no specific rule matched but probability is high
    if not recommendations:
        recommendations.append({
            'strategy': 'Customer Care Priority Callback',
            'impact': 'High',
            'rationale': 'The customer profile has triggered high risk indicators across multiple overlapping factors.',
            'action_plan': 'Assign this customer to a senior retention specialist for a personalized check-in call to address any pain points.'
        })
        
    return recommendations
