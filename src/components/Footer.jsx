import React from 'react';

export function Footer() {
  return (
    <footer className="footer-wrap">
      <div className="container">
        <div className="emergency-strip">
          <div>
            <strong>Need urgent help?</strong>{' '}
            <span
              style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}
            >
              Reach the caretaker or maintenance desk directly on WhatsApp or by
              phone.
            </span>
          </div>
          <div style={{ display: 'flex', gap: '0.6rem' }}>
            <a href="tel:+254700000000" className="btn btn-ghost">
              Call Desk
            </a>
            <a
              href="https://wa.me/254700000000"
              target="_blank"
              rel="noreferrer"
              className="btn btn-gold"
            >
              WhatsApp
            </a>
          </div>
        </div>

        <div className="footer-base">
          <span>PURPLE HAZE RESIDENCE • KILELESHWA, NAIROBI</span>
          <span>© 2026 Purple Haze Nairobi</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;