import React, { useState } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import LandingPage from './pages/LandingPage';
import './styles/theme.css';

export function App() {
  const [visitorReports, setVisitorReports] = useState([]);

  const handleNavClick = (id) => {
    if (id === 'visitor-section') {
      document
        .getElementById('visitor-report')
        ?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitVisitorReport = (reportData) => {
    setVisitorReports((prev) => [
      { id: `VIS-${Date.now()}`, ...reportData },
      ...prev,
    ]);
  };

  return (
    <ThemeProvider>
      <div
        style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}
      >
        <Navbar
          currentView="landing"
          onNavigate={handleNavClick}
          portalTag="KILELESHWA • NAIROBI"
          navItems={[
            { id: 'landing', label: 'Overview' },
            { id: 'visitor-section', label: 'Report as Visitor' },
          ]}
        />

        <main style={{ flex: 1 }}>
          <LandingPage
            onNavigateToPortal={() =>
              alert('Resident Sign In portal coming in the next milestone.')
            }
            onSubmitVisitorReport={handleSubmitVisitorReport}
          />
        </main>

        <Footer />
      </div>
    </ThemeProvider>
  );
}

export default App;