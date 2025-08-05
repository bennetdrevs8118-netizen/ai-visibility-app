'use client';

import { useAuth } from '../lib/auth-context';

interface NavigationProps {
  currentPage: string;
  onPageChange: (page: 'home' | 'copilot' | 'history' | 'customers' | 'monitoring' | 'advanced' | 'performance') => void;
}

export default function Navigation({ currentPage, onPageChange }: NavigationProps) {
  const { user, logout } = useAuth();

  const menuItems = [
    { id: 'home', label: 'Home' },
    { id: 'copilot', label: 'KI Copilot' },
    { id: 'history', label: 'Historie' },
    { id: 'customers', label: 'Kunden' },
    { id: 'monitoring', label: 'Monitoring' },
    { id: 'advanced', label: 'Erweiterte Features' },
    { id: 'performance', label: 'Performance' },
  ];

  return (
    <nav className="nav-modern sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo and Brand */}
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-sm">AI</span>
            </div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
              Visibility Pro
            </h1>
          </div>

          {/* Navigation Menu */}
          <div className="hidden md:flex space-x-8">
            <a href="#home" className="text-gray-700 hover:text-blue-600 transition-colors">Home</a>
            <a href="#customers" className="text-gray-700 hover:text-blue-600 transition-colors">Kunden</a>
            <a href="#history" className="text-gray-700 hover:text-blue-600 transition-colors">Historie</a>
            <a href="#monitoring" className="text-gray-700 hover:text-blue-600 transition-colors">Monitoring</a>
            <a href="#performance" className="text-gray-700 hover:text-blue-600 transition-colors">Performance</a>
            <a href="#advanced" className="text-gray-700 hover:text-blue-600 transition-colors">Erweiterte Features</a>
            <a href="#copilot" className="text-gray-700 hover:text-blue-600 transition-colors">Copilot</a>
            <a href="/pricing" className="text-gray-700 hover:text-blue-600 transition-colors">Preise</a>
          </div>

          {/* User Menu */}
          <div className="flex items-center space-x-3">
            {user ? (
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-2 px-3 py-2 bg-gray-50 rounded-xl">
                  <div className="w-6 h-6 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-xs font-semibold">
                      {user.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <span className="text-sm font-medium text-gray-700">Willkommen, {user.name}!</span>
                </div>
                <button
                  onClick={logout}
                  className="btn-ghost"
                >
                  Abmelden
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <a href="/auth/login" className="btn-ghost">Login</a>
                <a href="/auth/register" className="btn-primary">Register</a>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Menu */}
        <div className="md:hidden pb-4">
          <div className="flex space-x-2 overflow-x-auto scrollbar-hide">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => onPageChange(item.id as any)}
                className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-200 ${
                  currentPage === item.id
                    ? 'bg-blue-50 text-blue-700 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
} 