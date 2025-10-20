import React, { useEffect, useRef } from 'react';

const CLASS_OPTIONS = [
    { year: '1', label: '', imageUrl: 'https://placehold.co/300x180/1a1a1a/cccccc?text=Class+1' },
    { year: '2', label: '', imageUrl: 'https://placehold.co/300x180/1a1a1a/cccccc?text=Class+2' },
    { year: '3', label: '', imageUrl: 'https://placehold.co/300x180/1a1a1a/cccccc?text=Class+3' },
    { year: '4', label: '', imageUrl: 'https://placehold.co/300x180/1a1a1a/cccccc?text=Class+4' },
    { year: '5', label: '', imageUrl: 'https://placehold.co/300x180/1a1a1a/cccccc?text=Class+5' },
    { year: '6', label: '', imageUrl: 'https://placehold.co/300x180/1a1a1a/cccccc?text=Class+6' },
    { year: '7', label: '', imageUrl: 'https://placehold.co/300x180/1a1a1a/cccccc?text=Class+7' },
    { year: '8', label: '', imageUrl: 'https://placehold.co/300x180/1a1a1a/cccccc?text=Class+8' },
    { year: '9', label: '', imageUrl: 'https://placehold.co/300x180/1a1a1a/cccccc?text=Class+9' },
    { year: '10', label: '', imageUrl: 'https://placehold.co/300x180/1a1a1a/cccccc?text=Class+10' },
    { year: '11', label: '', imageUrl: 'https://placehold.co/300x180/1a1a1a/cccccc?text=Class+11' },
    { year: '12', label: '', imageUrl: 'https://placehold.co/300x180/1a1a1a/cccccc?text=Class+12' },
];

const ClassFilterScreen = ({ onSelectClass }) => {
    const firstItemRef = useRef(null);
    
    // Focus the first item for TV remote initial navigation
    useEffect(() => {
        if (firstItemRef.current) {
            firstItemRef.current.focus();
        }
    }, []);

    return (
        <div className="center-container" style={{padding: '20px', height: '100vh', alignItems: 'center'}}>
            <h1 className="header" style={{textAlign: 'center', width: '100%'}}>Select Your Class/Grade</h1>
            <div className="class-selection-grid">
                {CLASS_OPTIONS.map((option, index) => (
                    <button
                        key={option.year}
                        ref={index === 0 ? firstItemRef : null}
                        className="class-card-button"
                        onClick={() => onSelectClass(option.year)}
                        tabIndex={0}
                        style={{ backgroundImage: `url(${option.imageUrl})` }} 
                    >
                        <div className="class-label-overlay">Class {option.year}</div>
                    </button>
                ))}
            </div>
        </div>
    );
};

export default ClassFilterScreen;