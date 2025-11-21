import React, { useState } from 'react';
import './login.css'; 

// Define the specific API URL
// NOTE: This URL is used for the student login endpoint provided in the previous turn.
const LOGIN_API_URL = 'https://lms.childinfo.in/web_php/login/student_login.php';

function Login({ onLoginSuccess, onNavigateReset }) {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        // --- 1. Prepare Form Data (URL-Encoded) ---
        // PHP backends typically expect data in this format, not JSON.
        const formData = new URLSearchParams();
        // NOTE: The field names 'username' and 'password' are assumed. 
        // If the API uses different names (e.g., 'user_id', 'user_pass'), they must be changed here.
        formData.append('username', username);
        formData.append('password', password);
        
        try {
            const response = await fetch(LOGIN_API_URL, {
                method: 'POST',
                // Content-Type: 'application/x-www-form-urlencoded' is automatically set 
                // when the body is a URLSearchParams object, so the header is omitted.
                body: formData, 
            });

            // --- 2. Handle API Response ---
            let data = {};
            const contentType = response.headers.get('content-type');
            
            // Check if the server returned JSON
            if (contentType && contentType.includes('application/json')) {
                 data = await response.json();
            } else {
                 // If not JSON (e.g., plain text error or success message)
                 const text = await response.text();
                 // Attempt to find an error message or use the text as a message
                 data = { message: text || 'Server responded with unexpected format.' };
            }

            if (response.ok) {
                // Assuming success is indicated by response.ok (HTTP 2xx status)
                
                // Try to find a token or session indicator
                const token = data.auth_token || data.token || 'success'; 
                
                if (token !== 'success' || data.success) {
                    // Pass the token or a success indicator to the parent component
                    onLoginSuccess(token);
                } else {
                    // Login successful but expected data missing or ambiguous
                    setError(data.message || 'Login successful, but session data is missing.');
                }
            } else {
                // Server responded with an error status (e.g., 401 Unauthorized)
                setError(data.message || 'Invalid username or password. Please check your credentials.');
            }
        } catch (err) {
            // Handle network errors (e.g., server down, DNS issues)
            setError('Could not connect to the server or a network error occurred.');
            console.error('Login API error:', err);
        } finally {
            setLoading(false); // Stop loading regardless of outcome
        }
    };

    return (
        <div className={`login-container ${loading ? 'loading' : ''}`}>
            <h2>Admin Login</h2>
            <p className="login-subtitle">
                Welcome back! Please enter your credentials to access the admin panel.
            </p>
            
            <form onSubmit={handleSubmit}>
                <div className="form-field">
                    <label htmlFor="username">Username</label>
                    <input
                        id="username"
                        type="text"
                        placeholder="Enter your username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        disabled={loading}
                        required
                    />
                </div>
                
                <div className="form-field">
                    <label htmlFor="password">Password</label>
                    <input
                        id="password"
                        type="password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        disabled={loading}
                        required
                    />
                </div>
                
                <button type="submit" disabled={loading}>
                    {loading ? 'Signing In...' : 'Sign In'}
                </button>
                
                {error && <p className="error-message">{error}</p>}
            </form>
            
            <div className="reset-link">
                {/* FIX 2: Replaced <a> with <button> for accessibility and cleaner handling */}
                <button 
                    type="button" 
                    className="link-style-button" // Add this class to style it like a link in login.css
                    onClick={onNavigateReset}
                    disabled={loading}
                >
                    Forgot your password?
                </button>
            </div>
        </div>
    );
}

export default Login;