import React, { useEffect, useState } from 'react';
import BrandMark from './BrandMark';

function Sidebar({
  currentView,
  onNavigate,
  onBrandClick,
  navItems = [],
  portalTag = 'KILELESHWA • NAIROBI',
  currentUser = null,
  onOpenAccountSettings = null,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const sectionTitle =
    currentUser?.role === 'super_admin'
      ? 'SUPER ADMIN WORKSPACE'
      : currentUser?.role === 'admin'
        ? 'CARETAKER DESK'
        : 'RESIDENT PORTAL';

  const activeItem = navItems.find((item) => item.id === currentView);

  const handleItemClick = (id) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <>
      <div className="ph-mobile-topbar">
        <button
          type="button"
          className="ph-brand"
          onClick={() => {
            setMobileOpen(false);
            onBrandClick();
          }}
        >
          <BrandMark size={30} />
          <span className="ph-brand-text">
            <span className="ph-brand-title">PURPLE HAZE</span>
            <span className="ph-brand-sub">{portalTag}</span>
          </span>
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span className="ph-role-pill">
            {activeItem?.label || 'Workspace'}
          </span>
          <button
            type="button"
            className="btn-ghost"
            style={{ padding: '0.45rem 0.75rem', fontSize: '0.8rem' }}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? '✕' : '☰ Menu'}
          </button>
        </div>
      </div>

      <div
        className={`ph-sidebar-backdrop ${mobileOpen ? 'is-open' : ''}`}
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
      />

      <aside
        className={`ph-sidebar ${mobileOpen ? 'is-open' : ''}`}
        aria-label="Portal navigation"
      >
        <div>
          <div
            className="ph-sidebar-brand"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.5rem',
            }}
          >
            <button
              type="button"
              className="ph-brand"
              onClick={() => {
                setMobileOpen(false);
                onBrandClick();
              }}
            >
              <BrandMark size={34} />
              <span className="ph-brand-text">
                <span className="ph-brand-title">PURPLE HAZE</span>
                <span className="ph-brand-sub">{portalTag}</span>
              </span>
            </button>

            <button
              type="button"
              className="ph-sidebar-close-btn"
              aria-label="Close navigation menu"
              onClick={() => setMobileOpen(false)}
            >
              ✕
            </button>
          </div>

          <div className="ph-sidebar-section-label">{sectionTitle}</div>

          <nav className="ph-sidebar-nav">
            {navItems.map((item) => {
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleItemClick(item.id)}
                  className={`ph-sidebar-item ${isActive ? 'active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <span>{item.label}</span>
                  {item.badge ? (
                    <span className="ph-sidebar-badge">{item.badge}</span>
                  ) : null}
                </button>
              );
            })}
          </nav>
        </div>

        {onOpenAccountSettings && (
          <div className="ph-sidebar-footer">
            <button
              type="button"
              className="btn-ghost"
              onClick={() => {
                setMobileOpen(false);
                onOpenAccountSettings();
              }}
              style={{
                width: '100%',
                justifyContent: 'space-between',
                padding: '0.58rem 0.8rem',
                fontSize: '0.82rem',
              }}
            >
              <span>Change Password</span>
              <span style={{ color: 'var(--accent-gold)' }}>→</span>
            </button>
          </div>
        )}
      </aside>
    </>
  );
}

export default Sidebar;