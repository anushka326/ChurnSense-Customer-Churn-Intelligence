import sys
import os
from typing import List, Dict, Any

PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
sys.path.append(PROJECT_ROOT)

from src.recommendations import generate_recommendations

def get_recommendations(customer_data: dict, probability: float) -> List[Dict[str, Any]]:
    """
    Wraps the existing rule-based engine to get action strategies.
    """
    raw_recs = generate_recommendations(customer_data, probability)
    
    formatted_recs = []
    for rec in raw_recs:
        formatted_recs.append({
            "strategy": rec.get("strategy", "Standard Callback"),
            "impact": rec.get("impact", "Medium"),
            "rationale": rec.get("rationale", "Standard retention engagement model rules applied."),
            "action_plan": rec.get("action_plan", "Conduct regular satisfaction surveys and loyalty audits.")
        })
    return formatted_recs
