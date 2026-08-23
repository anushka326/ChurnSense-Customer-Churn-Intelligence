import os
import sys
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns

# Add project root to path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from src.data_processing import load_data

def generate_eda_charts():
    # Set styling
    sns.set_theme(style="darkgrid")
    plt.rcParams.update({
        'figure.facecolor': '#111217',
        'axes.facecolor': '#181a20',
        'text.color': '#e2e8f0',
        'axes.labelcolor': '#e2e8f0',
        'xtick.color': '#94a3b8',
        'ytick.color': '#94a3b8',
        'axes.titlecolor': '#e2e8f0'
    })
    
    # Load raw data
    data_path = os.path.join('..', 'data', 'telco_churn.csv')
    if not os.path.exists(data_path):
        data_path = os.path.join('data', 'telco_churn.csv')
    df = load_data(data_path)
    
    # Ensure notebooks dir exists
    os.makedirs('notebooks', exist_ok=True)
    
    # 1. Churn Distribution Pie Chart
    plt.figure(figsize=(6, 5))
    churn_counts = df['Churn'].value_counts()
    labels = ['Retained (No)', 'Churned (Yes)']
    colors = ['#3b82f6', '#ef4444'] # Blue vs Red
    plt.pie(churn_counts, labels=labels, autopct='%1.1f%%', startangle=90, 
            colors=colors, textprops={'color': 'white', 'fontsize': 12},
            wedgeprops={'edgecolor': '#111217', 'linewidth': 2})
    plt.title('Customer Churn Distribution', fontsize=14, pad=20)
    plt.tight_layout()
    plt.savefig('notebooks/churn_distribution.png', dpi=150, facecolor='#111217')
    plt.close()
    
    # 2. Tenure vs Churn Boxplot & KDE
    plt.figure(figsize=(8, 5))
    df_plot = df.copy()
    df_plot['Churn Label'] = df_plot['Churn'].map({1: 'Yes', 0: 'No'})
    sns.kdeplot(data=df_plot, x='tenure', hue='Churn Label', fill=True, palette={'Yes': '#ef4444', 'No': '#3b82f6'}, alpha=0.5, common_norm=False)
    plt.title('Tenure Distribution by Churn Status', fontsize=14, pad=15)
    plt.xlabel('Tenure (Months)', fontsize=12)
    plt.ylabel('Density', fontsize=12)
    plt.tight_layout()
    plt.savefig('notebooks/tenure_vs_churn.png', dpi=150, facecolor='#111217')
    plt.close()

    # 3. Contract Type vs Churn Stacked Bar
    plt.figure(figsize=(8, 5))
    contract_churn = pd.crosstab(df_plot['Contract'], df_plot['Churn Label'], normalize='index') * 100
    contract_churn.plot(kind='bar', stacked=True, color=['#3b82f6', '#ef4444'], ax=plt.gca(), width=0.6)
    plt.title('Churn Rate by Contract Type', fontsize=14, pad=15)
    plt.xlabel('Contract Type', fontsize=12)
    plt.ylabel('Percentage (%)', fontsize=12)
    plt.xticks(rotation=0)
    plt.legend(title='Churn')
    plt.tight_layout()
    plt.savefig('notebooks/contract_vs_churn.png', dpi=150, facecolor='#111217')
    plt.close()

    # 4. Internet Service vs Churn Stacked Bar
    plt.figure(figsize=(8, 5))
    internet_churn = pd.crosstab(df_plot['InternetService'], df_plot['Churn Label'], normalize='index') * 100
    internet_churn.plot(kind='bar', stacked=True, color=['#3b82f6', '#ef4444'], ax=plt.gca(), width=0.6)
    plt.title('Churn Rate by Internet Service Type', fontsize=14, pad=15)
    plt.xlabel('Internet Service Type', fontsize=12)
    plt.ylabel('Percentage (%)', fontsize=12)
    plt.xticks(rotation=0)
    plt.legend(title='Churn')
    plt.tight_layout()
    plt.savefig('notebooks/internet_service_vs_churn.png', dpi=150, facecolor='#111217')
    plt.close()

    print("Successfully generated and saved EDA charts in notebooks/ directory.")

if __name__ == '__main__':
    generate_eda_charts()
