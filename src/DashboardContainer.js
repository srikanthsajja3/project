// src/components/Login.js
import React, { useState } from 'react';

// Assuming you are using 'axios' for easier HTTP requests.
// You might need to install it: npm install axios
import axios from 'axios'; 

// Define the API endpoint for login
const LOGIN_API_URL = 'http://your-backend-api.com/api/login'; 

function Login({ onLoginSuccess, onNavigateReset }) {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            // --- REAL API AUTH LOGIC ---
            const response = await axios.post(LOGIN_API_URL, {
                username: username, // Send username and password in the request body
                password: password,
            });

            // Assuming the API returns a response like:
            // { token: 'jwt-token-string', user: { id: 1, name: 'Admin' } }
            
            const token = response.data.token;
            
            if (token) {
                // Success: Pass the token to the parent component
                onLoginSuccess(token); 
            } else {
                // Handle cases where the API call is successful but the response data is missing the token
                setError('Login successful, but no token received. Please try again.');
            }
        } catch (err) {
            // Error handling for non-2xx status codes (e.g., 401 Unauthorized) or network errors
            let errorMessage = 'Login failed. Please check your credentials and try again.';
            
            // Try to extract a specific error message from the API response
            if (err.response && err.response.data && err.response.data.message) {
                errorMessage = err.response.data.message; // E.g., "Invalid Credentials"
            } else if (err.message) {
                // Network or other error
                errorMessage = 'An error occurred: ' + err.message;
            }
            
            setError(errorMessage);
        } finally {
            setLoading(false); // Stop loading regardless of success or failure
        }
    };

    return (
        <div className="login-container">
            <h2>Admin Login</h2>
            <form onSubmit={handleSubmit}>
                <input
                    type="text"
                    placeholder="Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                />
                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />
                <button type="submit" disabled={loading}>
                    {loading ? 'Logging in...' : 'Login'}
                </button>
                {error && <p className="error-message" style={{ color: 'red' }}>{error}</p>}
            </form>
            
            <p className="reset-link">
                <a 
                    href="" 
                    onClick={(e) => {
                        e.preventDefault();
                        onNavigateReset();
                    }}
                >
                    Forgot Password?
                </a>
            </p>
        </div>
    );
}

export default Login;