import React from 'react';

function BrandMark({ size = 32 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <polygon
        points="18,2 32,10 32,26 18,34 4,26 4,10"
        fill="rgba(109, 40, 217, 0.22)"
        stroke="#D4AF37"
        strokeWidth="2"
      />
      <polygon
        points="18,9 26,13.5 26,22.5 18,27 10,22.5 10,13.5"
        fill="rgba(212, 175, 55, 0.16)"
        stroke="#E5C158"
        strokeWidth="1.5"
      />
      <circle cx="18" cy="18" r="3" fill="#D4AF37" />
    </svg>
  );
}

export default BrandMark;