import React from 'react';

export const RedTriangle: React.FC = () => {
  return (
    <div
      style={{
        width: 0,
        height: 0,
        borderLeft: '50px solid transparent',
        borderRight: '50px solid transparent',
        borderBottom: '86px solid #e53935',
      }}
    />
  );
};