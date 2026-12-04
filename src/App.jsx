import React, { useState } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import LandingPage from './pages/LandingPage';
import SignInPage from './pages/SignInPage';
import ResidentPortalPage from './pages/ResidentPortalPage';
import MaintenanceAdminPage from './pages/MaintenanceAdminPage';
import SuperAdminLogsPage from './pages/SuperAdminLogsPage';
import { MOCK_TICKETS } from './data/mockTickets';
import './styles/theme.css';

export function App() {
  const [currentView, setCurrentView] = useState('landing');
  const [tickets, setTickets] = useState(MOCK_TICKETS);
  const [accounts, setAccounts] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);

  const routeByRole = (user) => {
    setCurrentUser(user);
    if (user.role === 'super_admin') {
      setCurrentView('super_logs');
    } else if (user.role === 'admin') {
      setCurrentView('admin');
    } else {
      setCurrentView('resident');
    }
  };