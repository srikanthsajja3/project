// src/components/ResetPassword.js
import React, { useState } from 'react';

function ResetPassword({ onNavigateLogin }) {
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setLoading(true);

        // --- SIMULATED RESET LOGIC ---
        setTimeout(() => {
            setMessage(`If ${email} is registered, a password reset link has been sent.`);
            setLoading(false);
            setEmail('');
        }, 2000);
    };

    return (
        <div className="reset-container">
            <h2>Reset Password</h2>
            <p>Enter your email address to receive a password reset link.</p>
            <form onSubmit={handleSubmit}>
                <input
                    type="email"
                    placeholder="Registered Email Address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />
                <button type="submit" disabled={loading}>
                    {loading ? 'Sending Request...' : 'Send Reset Link'}
                </button>
                {message && <p className="message" style={{ color: 'green' }}>{message}</p>}
            </form>
            
            <p className="login-link">
                {/* FIX APPLIED: Used href="" and prevented default action */}
                <a 
                    href="" 
                    onClick={(e) => {
                        e.preventDefault();
                        onNavigateLogin();
                    }}
                >
                    Back to Login
                </a>
            </p>
        </div>
    );
}

export default ResetPassword;