import React, { memo } from 'react';

const DESK_PHONE_DISPLAY = '+254 111 866 991';
const DESK_PHONE_TEL = '+254111866991';
const DESK_WHATSAPP_URL =
  'https://wa.me/254111866991?text=Hello%20Purple%20Haze%20Maintenance%20Desk%2C%20I%20need%20assistance%20with%20an%20issue.';

const Footer = memo(function Footer() {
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
                Reach the caretaker or maintenance desk directly on WhatsApp or by emergency telephone ({DESK_PHONE_DISPLAY}).
              </div>
            </div>
          </div>

          <div className="ph-footer-actions">
            <a
              href={`tel:${DESK_PHONE_TEL}`}
              className="btn-ghost"
              style={{ padding: '0.6rem 1.05rem', fontSize: '0.84rem' }}
            >
              Call {DESK_PHONE_DISPLAY}
            </a>
            <a
              href={DESK_WHATSAPP_URL}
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
});

export default Footer;