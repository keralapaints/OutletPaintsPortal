import { Navigate, Route, Routes } from 'react-router-dom';
import AppShell from './components/layout/AppShell.jsx';
import ProtectedRoute from './components/layout/ProtectedRoute.jsx';
import LoginPage from './features/auth/LoginPage.jsx';
import DashboardPage from './features/dashboard/DashboardPage.jsx';
import DailyEntryPage from './features/entries/DailyEntryPage.jsx';
import OutletsPage from './features/outlets/OutletsPage.jsx';
import ProductsPage from './features/products/ProductsPage.jsx';
import DailyReportPage from './features/reports/DailyReportPage.jsx';
import MonthlyReportPage from './features/reports/MonthlyReportPage.jsx';
import SettingsPage from './features/settings/SettingsPage.jsx';
import TargetsPage from './features/targets/TargetsPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        element={
          <ProtectedRoute>
            <AppShell />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="entry" element={<DailyEntryPage />} />
        <Route path="reports/daily" element={<DailyReportPage />} />
        <Route path="reports/monthly" element={<MonthlyReportPage />} />
        <Route path="outlets" element={<OutletsPage />} />
        <Route path="products" element={<ProductsPage />} />
        <Route path="targets" element={<TargetsPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
