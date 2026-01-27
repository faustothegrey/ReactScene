import React from 'react';

export const FireDragon: React.FC = () => {
  return (
    <svg width="200" height="180" viewBox="0 0 200 180">
      {/* Dragon body */}
      <ellipse cx="100" cy="120" rx="50" ry="35" fill="#2d5a27" />
      
      {/* Dragon head */}
      <ellipse cx="160" cy="90" rx="30" ry="25" fill="#3d7a37" />
      
      {/* Dragon snout */}
      <ellipse cx="185" cy="95" rx="15" ry="10" fill="#3d7a37" />
      
      {/* Eye */}
      <circle cx="165" cy="82" r="6" fill="#ffff00" />
      <circle cx="167" cy="82" r="3" fill="#000000" />
      
      {/* Nostril */}
      <circle cx="195" cy="93" r="2" fill="#1a3d15" />
      
      {/* Dragon horns */}
      <polygon points="150,65 145,45 155,70" fill="#8b4513" />
      <polygon points="165,60 165,38 172,65" fill="#8b4513" />
      
      {/* Dragon spikes on back */}
      <polygon points="70,85 75,60 80,85" fill="#1a5a14" />
      <polygon points="85,82 90,55 95,82" fill="#1a5a14" />
      <polygon points="100,80 105,52 110,80" fill="#1a5a14" />
      <polygon points="115,82 120,55 125,82" fill="#1a5a14" />
      
      {/* Dragon tail */}
      <path d="M 50 120 Q 20 130 10 110 Q 5 95 15 90" stroke="#2d5a27" strokeWidth="12" fill="none" strokeLinecap="round" />
      <polygon points="15,90 0,80 10,100" fill="#1a5a14" />
      
      {/* Dragon legs */}
      <rect x="70" y="145" width="15" height="25" rx="5" fill="#2d5a27" />
      <rect x="115" y="145" width="15" height="25" rx="5" fill="#2d5a27" />
      
      {/* Dragon wing */}
      <path d="M 80 100 Q 60 50 90 70 Q 100 45 110 70 Q 130 40 120 85" fill="#4a9a44" stroke="#2d5a27" strokeWidth="2" />
      
      {/* Fire breath */}
      <ellipse cx="230" cy="95" rx="25" ry="12" fill="#ff4500" opacity="0.9" />
      <ellipse cx="250" cy="95" rx="20" ry="10" fill="#ff6600" opacity="0.85" />
      <ellipse cx="265" cy="95" rx="15" ry="8" fill="#ff8c00" opacity="0.8" />
      <ellipse cx="278" cy="95" rx="10" ry="6" fill="#ffa500" opacity="0.75" />
      <ellipse cx="288" cy="95" rx="6" ry="4" fill="#ffd700" opacity="0.7" />
      
      {/* Fire stream from mouth */}
      <polygon points="200,93 215,88 215,102 200,97" fill="#ff4500" />
    </svg>
  );
};