import React from 'react';

function Footer() {
  return (
    <footer className="ph-footer">
      <div className="ph-container">
        <div className="ph-footer-urgent">
          <div className="ph-footer-urgent-left">
            <div className="ph-footer-icon" aria-hidden="true">
              ☎
            </div>
            <div>
              <div className="ph-footer-urgent-title">Need urgent help?</div>
              <div className="ph-footer-urgent-sub">
                Reach the caretaker or maintenance desk directly on WhatsApp or by emergency telephone.
              </div>
            </div>
          </div>

          <div className="ph-footer-actions">
            <a
              href="tel:+254700000000"
              className="btn-ghost"
              style={{ padding: '0.6rem 1.05rem', fontSize: '0.84rem' }}
            >
              Call Desk
            </a>
            <a
              href="https://wa.me/254700000000"
              target="_blank"
              rel="noreferrer"
              className="btn-gold"
              style={{ padding: '0.6rem 1.05rem', fontSize: '0.84rem' }}
            >
              WhatsApp
            </a>
          </div>
        </div>

        <div className="ph-footer-bottom">
          <span>PURPLE HAZE RESIDENCE • KILELESHWA, NAIROBI</span>
          <span>© 2026 PURPLE HAZE NAIROBI • ALL RIGHTS RESERVED.</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;