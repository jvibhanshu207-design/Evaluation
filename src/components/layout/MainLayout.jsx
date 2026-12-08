import React, { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import CommandPalette from './CommandPalette';
import CartDrawer from '../cart/CartDrawer';
import CosmicBackground from '../common/CosmicBackground';
import Footer from './Footer';
import { useLms } from '../../context/LmsContext';
import './MainLayout.css';

export default function MainLayout({ onReplayIntro }) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const { platformSettings } = useLms();
  const location = useLocation();

  // Global Ctrl + K listener
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const showLayoutFooter = location.pathname !== '/showcase';

  return (
    <div className="app-shell">
      {/* Animated Cosmic Workspace Background */}
      <CosmicBackground />

      {/* Background ambient lighting blobs */}
      <div className="ambient-blob-top" />
      <div className="ambient-blob-bottom" />

      {/* Sidebar */}
      <Sidebar
        isCollapsed={isCollapsed}
        onToggleCollapse={() => setIsCollapsed(!isCollapsed)}
        isMobileOpen={isMobileOpen}
        onCloseMobile={() => setIsMobileOpen(false)}
        onReplayIntro={onReplayIntro}
      />

      {/* Main Content Area */}
      <div className="main-content-wrapper">
        <Navbar
          onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
          onToggleMobileSidebar={() => setIsMobileOpen(!isMobileOpen)}
          onReplayIntro={onReplayIntro}
          isMobileSidebarOpen={isMobileOpen}
        />

        {platformSettings?.maintenanceMode && (
          <div
            style={{
              margin: '12px 20px 0',
              padding: '10px 16px',
              borderRadius: '12px',
              background: 'rgba(251, 191, 36, 0.14)',
              border: '1px solid rgba(251, 191, 36, 0.4)',
              color: '#FBBF24',
              fontSize: '0.84rem',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <AlertTriangle size={16} />
            <span>Scheduled System Maintenance Notice: Some background services may refresh periodically.</span>
          </div>
        )}

        <main className="main-container">
          <Outlet />
        </main>

        {showLayoutFooter && (
          <div style={{ maxWidth: '1440px', width: '100%', margin: '0 auto', padding: '0 20px 24px' }}>
            <Footer />
          </div>
        )}
      </div>

      {/* Command Palette Modal */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
      />

      {/* Slide-out Shopping Cart Drawer */}
      <CartDrawer />
    </div>
  );
}
