import React from 'react';

export const Bee: React.FC = () => {
  return (
    <svg width="60" height="50" viewBox="0 0 60 50">
      {/* Body */}
      <ellipse cx="30" cy="25" rx="18" ry="14" fill="#F4C430" />
      
      {/* Stripes */}
      <rect x="18" y="18" width="6" height="14" fill="#1a1a1a" rx="2" />
      <rect x="27" y="16" width="6" height="18" fill="#1a1a1a" rx="2" />
      <rect x="36" y="18" width="6" height="14" fill="#1a1a1a" rx="2" />
      
      {/* Head */}
      <circle cx="12" cy="25" r="8" fill="#1a1a1a" />
      
      {/* Eyes */}
      <circle cx="9" cy="23" r="2.5" fill="white" />
      <circle cx="9" cy="23" r="1.2" fill="#1a1a1a" />
      
      {/* Antennae */}
      <line x1="8" y1="17" x2="4" y2="10" stroke="#1a1a1a" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="12" y1="17" x2="10" y2="9" stroke="#1a1a1a" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="4" cy="9" r="2" fill="#1a1a1a" />
      <circle cx="10" cy="8" r="2" fill="#1a1a1a" />
      
      {/* Wings */}
      <ellipse cx="28" cy="10" rx="10" ry="6" fill="rgba(200, 220, 255, 0.6)" stroke="rgba(150, 180, 220, 0.8)" strokeWidth="0.5" />
      <ellipse cx="35" cy="12" rx="8" ry="5" fill="rgba(200, 220, 255, 0.5)" stroke="rgba(150, 180, 220, 0.8)" strokeWidth="0.5" />
      
      {/* Stinger */}
      <polygon points="48,25 54,25 51,22" fill="#1a1a1a" />
    </svg>
  );
};