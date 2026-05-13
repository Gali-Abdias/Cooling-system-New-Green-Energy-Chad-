import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import AdminLayout from './components/AdminLayout';
import ManagerLayout from './components/ManagerLayout';
import ClientLayout from './components/ClientLayout'; // Import ClientLayout
import Services from './pages/Services';
import ClientServices from './pages/ClientServices'; // Import ClientServices
import ClientBookings from './pages/ClientBookings';
import ClientBilling from './pages/ClientBilling';
import ClientProfile from './pages/ClientProfile';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import ClientSignupPage from './pages/ClientSignupPage';
import ClientContracts from './pages/ClientContracts';
import ClientDashboard from './pages/ClientDashboard';
import Dashboard from './pages/Dashboard';
import Clients from './pages/Clients';
import Interventions from './pages/Interventions';
import Inventory from './pages/Inventory';
import Contracts from './pages/Contracts';
import Technicians from './pages/Technicians';
import Billing from './pages/Billing';
import Admin from './pages/Admin';
import ManagerDashboard from './pages/ManagerDashboard';
import ManagerProfile from './pages/ManagerProfile';
import ManagerRequests from './pages/ManagerRequests';
import TechnicianLayout from './components/TechnicianLayout';
import TechnicianNotifications from './pages/TechnicianNotifications';
import TechnicianJob from './pages/TechnicianJob';
import TechnicianProfile from './pages/TechnicianProfile';
import TechnicianReport from './pages/TechnicianReport';

import AdminSettings from './pages/AdminSettings';

import AdminLogs from './pages/AdminLogs';
import AdminProfile from './pages/AdminProfile';
import Finance from './pages/Finance'; // Import Finance Page

import { BillingProvider } from './context/BillingContext';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';

import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import MaintenancePage from './pages/MaintenancePage';

import ProtectedRoute from './components/ProtectedRoute';
import PublicRoute from './components/PublicRoute';
const MaintenanceGuard = ({ children }) => {
  const settings = JSON.parse(localStorage.getItem('systemSettings') || '{}');
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  
  // If maintenance mode is active AND user is not an ADMIN, show maintenance page
  if (settings.maintenanceMode && user.role !== 'ADMIN') {
    return <MaintenancePage />;
  }
  
  return children;
};

function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <BillingProvider>
      <Router>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route element={<PublicRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/landing" element={<LandingPage />} />
            <Route path="/client-signup" element={<ClientSignupPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
          </Route>

          {/* Client Portal Routes */}
          <Route element={<ProtectedRoute allowedRoles={['CLIENT']} />}>
            <Route path="/client" element={<MaintenanceGuard><ClientLayout /></MaintenanceGuard>}>
              <Route index element={<ClientDashboard />} />
              <Route path="services" element={<ClientServices />} />
              <Route path="booking" element={<ClientBookings />} />
              <Route path="bookings" element={<ClientBookings />} />
              <Route path="billing" element={<ClientBilling />} />
              <Route path="contracts" element={<ClientContracts />} />
              <Route path="profile" element={<ClientProfile />} />
            </Route>
          </Route>

          {/* Admin Portal Routes */}
          <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="services" element={<Services />} />
              <Route path="clients" element={<Clients />} />
              <Route path="technicians" element={<Technicians />} />
              <Route path="contracts" element={<Contracts />} />
              <Route path="finance" element={<Finance />} /> {/* Add Finance Route */}
              <Route path="management" element={<Admin />} />
              <Route path="settings" element={<AdminSettings />} />
              <Route path="logs" element={<AdminLogs />} />
              <Route path="profile" element={<AdminProfile />} />
            </Route>
          </Route>

          {/* Manager Portal Routes */}
          <Route element={<ProtectedRoute allowedRoles={['MANAGER']} />}>
            <Route path="/manager" element={<MaintenanceGuard><ManagerLayout /></MaintenanceGuard>}>
              <Route index element={<ManagerDashboard />} />
              <Route path="requests" element={<ManagerRequests />} />
              <Route path="clients" element={<Clients />} />
              <Route path="interventions" element={<Interventions />} />
              <Route path="inventory" element={<Inventory />} />
              <Route path="contracts" element={<Contracts />} />
              <Route path="technicians" element={<Technicians />} />
              <Route path="billing" element={<Billing />} />
              <Route path="profile" element={<ManagerProfile />} />
            </Route>
          </Route>

          {/* Technician Portal Routes */}
          <Route element={<ProtectedRoute allowedRoles={['TECHNICIAN']} />}>
            <Route path="/technician" element={<MaintenanceGuard><TechnicianLayout /></MaintenanceGuard>}>
              <Route index element={<TechnicianNotifications />} />
              <Route path="job" element={<TechnicianJob />} />
              <Route path="report" element={<TechnicianReport />} />
              <Route path="profile" element={<TechnicianProfile />} />
            </Route>
          </Route>
        </Routes>
      </Router>
    </BillingProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
