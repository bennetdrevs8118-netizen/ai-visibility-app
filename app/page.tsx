'use client';

import { useState } from 'react';
import { useAuth } from '../lib/auth-context';
import Navigation from '../components/Navigation';
import HomePage from '../components/HomePage';
import CopilotChat from '../components/CopilotChat';
import HistoryPage from '../components/HistoryPage';
import CustomersPage from '../components/CustomersPage';
import MonitoringDashboard from '../components/MonitoringDashboard';
import AdvancedFeatures from '../components/AdvancedFeatures';
import PerformanceDashboard from '../components/PerformanceDashboard';

export default function Home() {
  const { user } = useAuth();
  const [currentPage, setCurrentPage] = useState<'home' | 'copilot' | 'history' | 'customers' | 'monitoring' | 'advanced' | 'performance'>('home');

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage />;
      case 'copilot':
        return <CopilotChat />;
      case 'history':
        return <HistoryPage />;
      case 'customers':
        return <CustomersPage />;
      case 'monitoring':
        return <MonitoringDashboard />;
      case 'advanced':
        return <AdvancedFeatures />;
      case 'performance':
        return <PerformanceDashboard />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation currentPage={currentPage} onPageChange={setCurrentPage} />
      {renderPage()}
    </div>
  );
}
