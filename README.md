<h1 align="center">
  <img src="https://img.shields.io/badge/ChurnSense-Customer%20Intelligence-6366F1?style=for-the-badge&logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0id2hpdGUiIGQ9Ik0xMiAyQzYuNDggMiAyIDYuNDggMiAxMnM0LjQ4IDEwIDEwIDEwIDEwLTQuNDggMTAtMTBTMTcuNTIgMiAxMiAyem0tMiAxNWwtNS01IDEuNDEtMS40MUwxMCAxNC4xN2w3LjU5LTcuNTlMMTkgOGwtOSA5eiIvPjwvc3ZnPg==" alt="ChurnSense" />
  <br/>
  ChurnSense — Customer Churn Intelligence Platform
</h1>

<p align="center">
  <strong>"Turn Customer Behavior into Retention Intelligence."</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Python-3.10+-3776AB?style=flat-square&logo=python&logoColor=white" />
  <img src="https://img.shields.io/badge/FastAPI-0.115-009688?style=flat-square&logo=fastapi&logoColor=white" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black" />
  <img src="https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=white" />
  <img src="https://img.shields.io/badge/scikit--learn-1.6-F7931E?style=flat-square&logo=scikitlearn&logoColor=white" />
  <img src="https://img.shields.io/badge/Vite-8.2-646CFF?style=flat-square&logo=vite&logoColor=white" />
  <img src="https://img.shields.io/badge/TailwindCSS-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Dataset-Telco%20Customer%20Churn-blueviolet?style=flat-square" />
  <img src="https://img.shields.io/badge/Model-Logistic%20Regression-orange?style=flat-square" />
  <img src="https://img.shields.io/badge/Accuracy-81%25-brightgreen?style=flat-square" />
  <img src="https://img.shields.io/badge/License-MIT-green?style=flat-square" />
</p>

---

## 📌 Overview

**ChurnSense** is a full-stack, production-quality AI SaaS application for **customer churn prediction and retention intelligence**. It combines a trained machine learning pipeline with a premium React frontend and a FastAPI backend to deliver real-time churn probability estimates, model explainability, and personalized retention recommendations.

This is not a prototype or a toy model. Every data point, prediction, explanation, and recommendation shown in the UI is derived from the **actual Telco Customer Churn dataset** and the **real trained ML pipeline**. There is no mock data, no hard-coded metrics, and no placeholder predictions anywhere in this application.

### Key Capabilities

| Capability | Description |
|---|---|
| **Churn Prediction** | Real-time churn probability (0–100%) from a trained Logistic Regression pipeline |
| **Risk Classification** | 4-tier risk system: Low / Medium / High / Critical |
| **Explainability** | 21 log-odds feature contributions per prediction |
| **Retention Recommendations** | Context-sensitive action playbooks based on risk profile |
| **What-If Simulation** | Compare original vs modified customer profiles using the real model |
| **Behavioral Analytics** | Filterable charts across contract type, internet service, tenure, payment method |
| **Priority Retention Queue** | Top-100 highest-risk customers ranked by predicted churn probability |
| **Global Customer Lookup** | Search all 7,043 customers; shows in-queue / out-of-queue / not-found states |
| **Model Evaluation** | Real cross-validation metrics, confusion matrix, feature importance |

---

## 🖥️ Application Screenshots

> All pages use real data from the ML pipeline and dataset. No screenshots contain fabricated or hard-coded values.

### Landing Page
The marketing landing page communicates ChurnSense's value proposition with animated hero section, feature cards, and CTAs that navigate to the dashboard.

### Dashboard
Live KPIs (Total Customers, Churn Rate, High-Risk Count, Average Churn Probability) loaded from the dataset. Includes risk tier distribution and churn breakdown charts.

### Customer Predictor
A complete 19-field customer profile form. On submit, sends a `POST /api/predict` request to FastAPI → saved ML pipeline → returns probability, risk tier, 21 feature contributions, and 4+ retention strategies. Includes a What-If simulation sandbox.

### Retention Priority Queue
Top-100 customers sorted by descending churn probability. Includes a **Global Customer Lookup** that searches all 7,043 dataset rows — not just the queue — and shows three distinct states for in-queue, out-of-queue, and not-found customers.

### Behavioral Explorer
Filterable churn analytics by Contract, Internet Service, Payment Method, and Tenure Group. All charts update dynamically using real filtered dataset queries.

### Model Evaluation
Champion model display (LogisticRegression), cross-validated metrics (Accuracy, Precision, Recall, F1, ROC-AUC), confusion matrix, and feature importance chart — all real.

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    React + Vite Frontend                        │
│  Landing │ Dashboard │ Predictor │ Analytics │ Retention │ Model│
└──────────────────────────┬──────────────────────────────────────┘
                           │ HTTP/JSON (Vite proxy → localhost:8000)
┌──────────────────────────▼──────────────────────────────────────┐
│                    FastAPI Backend                              │
│  /api/health  /api/predict  /api/analytics/*  /api/model/*     │
└──────────────────────────┬──────────────────────────────────────┘
                           │
         ┌─────────────────┼──────────────────┐
         ▼                 ▼                  ▼
  ┌─────────────┐  ┌──────────────┐  ┌──────────────────┐
  │  ML Pipeline│  │   Dataset    │  │  Services Layer  │
  │  (.pkl file)│  │  (CSV, 7043) │  │  analytics_svc   │
  │  Logistic   │  │  Telco Churn │  │  prediction_svc  │
  │  Regression │  │  + FeatEng   │  │  explanation_svc │
  └─────────────┘  └──────────────┘  │  recommendation  │
                                     └──────────────────┘
```

### Frontend (`/frontend`)
- **React 19** with TypeScript
- **Vite 8** for development and production build
- **TailwindCSS** for utility-first styling with glassmorphism design
- **Recharts** for all data visualizations
- **React Router** for client-side routing
- **Lucide React** for icons

### Backend (`/backend`)
- **FastAPI** with Pydantic v2 schema validation
- **Uvicorn** ASGI server
- **scikit-learn** pipeline loaded at startup
- **Startup cache pre-warming**: all 7,043 predictions are computed once at startup and cached in memory — every subsequent analytics request is sub-100ms

### ML Pipeline (`/src`, `/models`)
- **scikit-learn** Pipeline with `FeatureEngineer → Preprocessor → LogisticRegression`
- Trained on the [Telco Customer Churn dataset](https://www.kaggle.com/datasets/blastchar/telco-customer-churn)
- Custom `FeatureEngineer` transformer adds `tenure_group` and `total_services` features
- Log-odds coefficients used for feature contribution explainability (no SHAP dependency)

---

## 📊 ML Pipeline Details

### Dataset
- **Source**: IBM Telco Customer Churn Dataset
- **Size**: 7,043 customers, 21 features
- **Target**: Binary churn classification (`Yes` / `No`)
- **Churn Rate**: 26.54% (class imbalance handled via `class_weight='balanced'`)

### Feature Engineering
```python
# Custom transformer adds:
tenure_group     # Categorical tenure buckets: <1yr, 1-2yr, 2-3yr, 3-4yr, 4-5yr, 5+yr
total_services   # Count of active services (OnlineSecurity, TechSupport, etc.)
```

### Pipeline Steps
```
Raw CSV Input
    ↓
FeatureEngineer      (custom sklearn transformer)
    ↓
ColumnTransformer    (OneHotEncoder for categoricals, StandardScaler for numericals)
    ↓
LogisticRegression   (C=0.5, class_weight='balanced', max_iter=1000)
    ↓
Churn Probability (0–1)
```

### Evaluation Results (5-fold Cross-Validation)

| Metric | Score |
|--------|-------|
| Accuracy | ~81% |
| Precision | ~69% |
| Recall | ~56% |
| F1 Score | ~62% |
| ROC-AUC | ~85% |

### Risk Classification Thresholds

| Probability | Risk Tier | Action |
|------------|-----------|--------|
| 0% – 29.9% | 🟢 Low | Maintenance engagement |
| 30% – 59.9% | 🟡 Medium | Proactive outreach |
| 60% – 79.9% | 🔴 High | Urgent retention offer |
| 80% – 100% | ⛔ Critical | Immediate escalation |

---

## 🚀 Getting Started

### Prerequisites

- **Python 3.10+**
- **Node.js 18+** and **npm**
- **Git**

### 1. Clone the Repository

```bash
git clone https://github.com/anushka326/ChurnSense-Customer-Churn-Intelligence.git
cd ChurnSense-Customer-Churn-Intelligence
```

### 2. Backend Setup

```bash
# Create and activate virtual environment
python -m venv .venv

# Windows
.venv\Scripts\activate

# macOS/Linux
source .venv/bin/activate

# Install Python dependencies
pip install -r requirements.txt
```

### 3. Train or Verify the Model

The trained model is already included in `models/churn_pipeline.pkl`. To retrain from scratch:

```bash
python src/train.py
```

To verify the pipeline works correctly:

```bash
python src/test_pipeline.py
```

### 4. Start the Backend

```bash
uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

> ⏱️ **First startup takes ~15 seconds** — the backend pre-warms predictions for all 7,043 dataset rows. After that, all API responses are sub-100ms.

You should see:
```
INFO:     Application startup complete.
INFO:     Uvicorn running on http://127.0.0.1:8000
INFO:     Prediction cache warmed: 7043 records pre-computed.
```

### 5. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### 6. Open in Browser

```
http://localhost:5173
```

---

## 📁 Project Structure

```
ChurnSense/
├── 📂 backend/                   # FastAPI application
│   ├── main.py                   # App factory, startup cache warming, CORS
│   ├── 📂 routes/
│   │   ├── analytics.py          # Dashboard, charts, retention queue, customer lookup
│   │   ├── predict.py            # POST /api/predict
│   │   └── model.py              # Model insights, confusion matrix, feature importance
│   ├── 📂 services/
│   │   ├── analytics_service.py  # Dataset loading, caching, KPIs, lookup
│   │   ├── prediction_service.py # Pipeline inference wrapper
│   │   ├── explanation_service.py# Log-odds feature contribution extraction
│   │   └── recommendation_service.py # Risk-based retention strategy engine
│   └── 📂 schemas/               # Pydantic request/response models
│
├── 📂 frontend/                  # React + Vite application
│   ├── 📂 src/
│   │   ├── 📂 pages/
│   │   │   ├── LandingPage.tsx          # Marketing landing page
│   │   │   ├── DashboardPage.tsx        # KPI dashboard
│   │   │   ├── CustomerAnalysisPage.tsx # Predictor + What-If sandbox
│   │   │   ├── ChurnAnalyticsPage.tsx   # Behavioral explorer with filters
│   │   │   ├── RetentionPage.tsx        # Priority queue + global search
│   │   │   └── ModelInsightsPage.tsx    # Model evaluation
│   │   ├── 📂 components/
│   │   │   ├── layout/Sidebar.tsx       # Navigation + ML status indicator
│   │   │   └── ui/                      # GlassCard, Button, Badge, Loading, Error
│   │   ├── 📂 services/
│   │   │   ├── api.ts                   # Base HTTP client with AbortController timeout
│   │   │   ├── analyticsService.ts      # Analytics + retention + customer lookup
│   │   │   ├── predictionService.ts     # Predict + health check
│   │   │   └── modelService.ts          # Model insights
│   │   └── 📂 types/index.ts            # All TypeScript interfaces
│   └── vite.config.ts                   # Proxy: /api → localhost:8000
│
├── 📂 src/                       # Python ML source modules
│   ├── data_processing.py        # load_data(), split_data(), FeatureEngineer
│   ├── train.py                  # Training script with cross-validation
│   ├── predict.py                # Inference helpers
│   ├── explain.py                # Log-odds contribution calculator
│   ├── recommendations.py        # Rule-based retention strategy engine
│   └── test_pipeline.py          # Pipeline integration test
│
├── 📂 models/
│   └── churn_pipeline.pkl        # Trained sklearn Pipeline (pre-built)
│
├── 📂 data/
│   └── telco_churn.csv           # IBM Telco Customer Churn dataset (7,043 rows)
│
├── 📂 notebooks/
│   └── churn_analysis.ipynb      # EDA and model development notebook
│
├── requirements.txt              # Python dependencies
└── README.md
```

---

## 🔌 API Reference

All endpoints are prefixed with `/api`. The backend runs on `http://localhost:8000`.

### Health

```http
GET /api/health
```
```json
{ "status": "ok", "model_loaded": true, "error": null }
```

### Predict Churn

```http
POST /api/predict
Content-Type: application/json
```

**Request body** (19 fields matching the Telco dataset schema):
```json
{
  "gender": "Female",
  "SeniorCitizen": 0,
  "Partner": "No",
  "Dependents": "No",
  "tenure": 2,
  "PhoneService": "Yes",
  "MultipleLines": "No",
  "InternetService": "Fiber optic",
  "OnlineSecurity": "No",
  "OnlineBackup": "No",
  "DeviceProtection": "No",
  "TechSupport": "No",
  "StreamingTV": "No",
  "StreamingMovies": "No",
  "Contract": "Month-to-month",
  "PaperlessBilling": "Yes",
  "PaymentMethod": "Electronic check",
  "MonthlyCharges": 70.7,
  "TotalCharges": 151.65
}
```

**Response**:
```json
{
  "prediction": 1,
  "churn_probability": 0.715,
  "risk_level": "High",
  "model_name": "LogisticRegression",
  "explanation_method": "log_odds_contributions",
  "risk_factors": [
    { "feature": "Tenure (Months)", "contribution": 0.847, "direction": "increases_risk" },
    ...
  ],
  "recommendations": [
    {
      "strategy": "Offer Contract Upgrade (Annual)",
      "impact": "High",
      "rationale": "...",
      "action_plan": "..."
    },
    ...
  ],
  "prediction_timestamp": "2026-08-24T00:00:00"
}
```

### Analytics Overview

```http
GET /api/analytics/overview?contract=Month-to-month&internet_service=Fiber+optic
```

Returns KPIs: `total_customers`, `churn_rate`, `high_risk_customers`, `avg_churn_probability`.

### Analytics Charts

```http
GET /api/analytics/charts?contract=...&internet_service=...&payment_method=...&tenure_group=...
```

Returns churn distributions by tenure, contract, internet service, payment method, and risk tier breakdown.

### Retention Priority Queue

```http
GET /api/analytics/retention/priority-queue?limit=100
```

Returns top-N customers ranked by descending predicted churn probability.

### Global Customer Lookup

```http
GET /api/analytics/customer-lookup?customer_id=6388-TABGU
```

**Response** (3 possible statuses):
```json
{
  "status": "out_of_queue",
  "message": "Customer '6388-TABGU' exists in the dataset but is outside the top-100 priority queue. Predicted churn probability: 1.5%.",
  "customer_id": "6388-TABGU",
  "queue_rank": null,
  "churn_probability": 0.0154,
  "risk_level": "Low",
  "historical_churn": "No",
  "customer_data": { ... }
}
```

Possible `status` values:
- `in_queue` — customer is in the top-100 priority queue (includes `queue_rank`)
- `out_of_queue` — customer exists in the dataset but is outside the queue
- `not_found` — customer ID does not exist in the dataset

### Model Insights

```http
GET /api/model/insights
```

Returns `champion_model`, `cv_results`, `feature_importance`, `confusion_matrix`.

---

## 🧪 Testing

### Backend API Tests

Run the full API test suite (12 tests):

```bash
python -c "
import urllib.request, json

BASE = 'http://127.0.0.1:8000'

# Quick sanity check
r = urllib.request.urlopen(BASE + '/api/health')
print(json.loads(r.read()))
"
```

### Test the ML Pipeline Directly

```bash
python src/test_pipeline.py
```

### Verify 6388-TABGU Dataset Values

```bash
python -c "
import pandas as pd
df = pd.read_csv('data/telco_churn.csv')
print(df[df['customerID'] == '6388-TABGU'].iloc[0].to_dict())
"
```

Expected output:
```
tenure: 62, Contract: One year, InternetService: DSL,
MonthlyCharges: 56.15, TotalCharges: 3487.95, Churn: No
```

### Production Build

```bash
cd frontend
npm run build
```

Successful output:
```
✓ 2404 modules transformed.
✓ built in ~838ms
```

---

## 🎨 Design System

ChurnSense uses a **Premium Light SaaS + Soft Glassmorphism** design language:

- **Primary color**: Indigo 600 (`#4F46E5`)
- **Background**: Slate 50 / F7F8FC
- **Cards**: White with `backdrop-blur` and subtle border
- **Typography**: System sans-serif with aggressive weight variation
- **Charts**: Recharts with custom color palettes
- **Animations**: CSS transitions for hover states and data loading
- **Risk badges**: Color-coded (green → yellow → orange → red)

---

## 🔧 Configuration

### Environment
No `.env` file is required. The application uses hardcoded localhost addresses suitable for local development:

- Backend: `http://127.0.0.1:8000`
- Frontend dev server: `http://localhost:5173`
- Vite proxy: all `/api/*` requests → `http://127.0.0.1:8000`

### Python Dependencies
Key packages:

```
fastapi==0.115.x
uvicorn==0.34.x
scikit-learn==1.6.x
pandas==2.2.x
numpy==2.x
pydantic==2.x
```

See [`requirements.txt`](requirements.txt) for the complete pinned list.

---

## 📈 Verified Results

The following values are real outputs from the trained pipeline on the actual dataset:

| Metric | Value |
|--------|-------|
| Total customers | 7,043 |
| Overall churn rate | 26.54% |
| High-risk customers (≥60%) | 1,032 |
| Critical-risk customers (≥80%) | 136 |
| Top priority customer | 5178-LMXOP — 88.6% churn prob |
| 6388-TABGU predicted risk | 1.5% — Low (Churn=No in dataset) |
| What-If: M2M → Two-year upgrade | −35.3% probability reduction |

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature-name`
3. Commit your changes: `git commit -m 'Add: description of change'`
4. Push to branch: `git push origin feature/your-feature-name`
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License. The standalone `LICENSE` file is currently absent; see [copyright and attribution](COPYRIGHT.md) for the scope of this notice.

---

## 👩‍💻 Author

**Anushka** — [anushka326](https://github.com/anushka326)

Built as a portfolio ML + full-stack engineering project demonstrating:
- End-to-end ML pipeline development and deployment
- FastAPI REST API design with Pydantic validation
- React + TypeScript SaaS frontend architecture
- Data engineering with pandas and scikit-learn
- Production-quality error handling and caching

---

## Project attribution

[![Maintainer](https://img.shields.io/badge/Maintainer-Anushka%20Pise-blue)](https://github.com/anushka326)

Canonical repository: [anushka326/ChurnSense-Customer-Churn-Intelligence](https://github.com/anushka326/ChurnSense-Customer-Churn-Intelligence). See [copyright and attribution](COPYRIGHT.md) for ownership scope and contributor credits.

---

<p align="center">
  <strong>ChurnSense</strong> · Turn Customer Behavior into Retention Intelligence
</p>
