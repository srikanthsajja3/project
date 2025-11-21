// src/App.js

import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import GlobalStyles from './components/GlobalStyles';
import StandaloneVideoPlayer from './components/StandaloneVideoPlayer';
import DashboardContainer from './DashboardContainer';
import Admin from './components/Admin'; 
import Login from './components/Login';

// Helper component for protecting routes
const ProtectedRoute = ({ children, isAuthenticated }) => {
    // If not authenticated, redirect to the login page
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }
    // Otherwise, render the intended component
    return children;
};


export default function App() {
    // 1. State to hold the authentication token
    const [authToken, setAuthToken] = useState(null);

    // 2. Check for token in localStorage on mount
    useEffect(() => {
        const storedToken = localStorage.getItem('authToken');
        if (storedToken) {
            setAuthToken(storedToken);
        }
    }, []);

    // 3. Handlers for login/logout
    const handleLoginSuccess = (token) => {
        localStorage.setItem('authToken', token);
        setAuthToken(token);
    };

    const handleLogout = () => {
        localStorage.removeItem('authToken');
        setAuthToken(null);
    };
    
    // Simple boolean flag for clarity in the ProtectedRoute component
    const isAuthenticated = !!authToken; 

    return (
        <>
            <GlobalStyles />
            <BrowserRouter>
                <Routes>
                    {/* Public Routes */}
                    
                    {/* Route for the Login component */}
                    <Route 
                        path="/login" 
                        element={
                            <Login 
                                onLoginSuccess={handleLoginSuccess} 
                                // You might need to implement onNavigateReset or remove it if not used
                                onNavigateReset={() => console.log("Navigate to Reset Password")}
                            />
                        } 
                    />

                    {/* Standalone player is usually public */}
                    <Route path="/player" element={<StandaloneVideoPlayer />} />

                    {/* Protected Routes */}

                    {/* DashboardContainer requires authentication */}
                    <Route 
                        path="/" 
                        element={
                            <ProtectedRoute isAuthenticated={isAuthenticated}>
                                <DashboardContainer onLogout={handleLogout} token={authToken} />
                            </ProtectedRoute>
                        } 
                    />

                    {/* Admin requires authentication (and potentially role checking) */}
                    <Route 
                        path="/admin" 
                        element={
                            <ProtectedRoute isAuthenticated={isAuthenticated}>
                                <Admin onLogout={handleLogout} token={authToken} />
                            </ProtectedRoute>
                        } 
                    />
                </Routes>
            </BrowserRouter>
        </>
    );
}