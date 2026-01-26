import React from 'react';

export const BlueCircle: React.FC = () => {
    return (
        <div
            style={{
                width: 300,
                height: 300,
                borderRadius: '50%',
                backgroundColor: 'blue',
                boxShadow: '0 0 20px rgba(0,0,255,0.5)',
            }}
        />
    );
};
