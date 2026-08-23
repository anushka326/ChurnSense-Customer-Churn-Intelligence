import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { CustomerAnalysisPage } from './pages/CustomerAnalysisPage';
import { ChurnAnalyticsPage } from './pages/ChurnAnalyticsPage';
import { RetentionPage } from './pages/RetentionPage';
import { ModelInsightsPage } from './pages/ModelInsightsPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Marketing Landing Route */}
        <Route path="/" element={<LandingPage />} />

        {/* Dashboard Shell Routes */}
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/customer-analysis" element={<CustomerAnalysisPage />} />
        <Route path="/analytics" element={<ChurnAnalyticsPage />} />
        <Route path="/retention" element={<RetentionPage />} />
        <Route path="/model-insights" element={<ModelInsightsPage />} />

        {/* Fallback to Landing */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
