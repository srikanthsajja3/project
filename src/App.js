// src/App.js

import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom'; // 👈 IMPORT ROUTER

import GlobalStyles from './components/GlobalStyles';
import StandaloneVideoPlayer from './components/StandaloneVideoPlayer';
import DashboardContainer from './DashboardContainer';

export default function App() {
    return (
        <>
            <GlobalStyles />
            <BrowserRouter>
                <Routes>
                    {/* The Player route is distinct */}
                    <Route path="/player" element={<StandaloneVideoPlayer />} />
                    {/* The Dashboard route handles the class selection and video list logic */}
                    <Route path="/" element={<DashboardContainer />} />
                </Routes>
            </BrowserRouter>
        </>
    );
}

// Ensure you use the createRoot for modern React
const container = document.getElementById('root');
if (container) {
    const root = createRoot(container);
    root.render(<App />);
}