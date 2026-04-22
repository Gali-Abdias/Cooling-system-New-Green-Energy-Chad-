import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { auth } from '../services/api';
import loginBg from '../assets/login-bg-v2.jpg';
import logo from '../assets/logo.png';

const ForgotPasswordPage = () => {
    const [email, setEmail] = useState('');
    const [status, setStatus] = useState({ type: '', message: '' });
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus({ type: '', message: '' });
        setIsLoading(true);

        try {
            const response = await auth.forgotPassword(email);
            setStatus({ type: 'success', message: response.data.message || 'If an account exists, a reset link has been sent.' });
            setEmail('');
        } catch (err) {
            console.error('Forgot password error:', err);
            setStatus({ type: 'error', message: err.response?.data?.message || 'An error occurred. Please try again later.' });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div style={{
            display: 'flex',
            height: '100vh',
            width: '100vw',
            fontFamily: 'var(--font-sans)',
            backgroundImage: `url(${loginBg})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            alignItems: 'center',
            justifyContent: 'flex-end',
            paddingRight: '10vw',
            position: 'relative'
        }}>
            {/* Back to Home Link */}
            <Link to="/" style={{
                position: 'absolute',
                top: '2rem',
                left: '2rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                color: 'white',
                textDecoration: 'none',
                fontWeight: '600',
                backgroundColor: 'rgba(13, 148, 136, 0.8)', /* Teal color with opacity */
                padding: '0.6rem 1.2rem',
                borderRadius: '2rem',
                backdropFilter: 'blur(8px)',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
                zIndex: 10,
                transition: 'transform 0.2s, background-color 0.2s'
            }}
            onMouseOver={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.backgroundColor = 'rgba(13, 148, 136, 1)';
            }}
            onMouseOut={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.backgroundColor = 'rgba(13, 148, 136, 0.8)';
            }}>
                <span style={{ fontSize: '1.2rem' }}>←</span> Back to Home
            </Link>
            <div style={{
                width: '100%',
                maxWidth: '450px',
                backgroundColor: 'var(--color-surface)',
                padding: '3rem 2rem',
                borderRadius: '1rem',
                boxShadow: 'var(--shadow-lg)',
                zIndex: 2,
                margin: '1rem'
            }}>
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <img src={logo} alt="Logo" style={{ height: '70px', marginBottom: '1rem' }} />
                    <h2 style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--color-text-main)', marginBottom: '0.5rem' }}>
                        Reset Password
                    </h2>
                    <p style={{ color: 'var(--color-text-muted)' }}>Enter your email to receive a password reset link.</p>
                </div>

                {status.message && (
                    <div style={{
                        color: 'white',
                        backgroundColor: status.type === 'error' ? '#ef4444' : '#10b981',
                        padding: '0.75rem',
                        borderRadius: '0.5rem',
                        marginBottom: '1.5rem',
                        textAlign: 'center'
                    }}>
                        {status.message}
                    </div>
                )}

                <form onSubmit={handleSubmit} autoComplete="off">
                    <div style={{ marginBottom: '2rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: 'var(--color-text-main)' }}>Email Address</label>
                        <div style={{ position: 'relative' }}>
                            <input
                                type="email"
                                name="email"
                                placeholder="Enter your registered email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                style={{
                                    width: '100%',
                                    padding: '0.75rem 1rem 0.75rem 2.5rem',
                                    borderRadius: 'var(--radius-md)',
                                    border: '1px solid var(--color-border)',
                                    backgroundColor: 'var(--color-bg-app)',
                                    color: 'var(--color-text-main)',
                                    outline: 'none',
                                    fontSize: '1rem',
                                    transition: 'border-color 0.2s'
                                }}
                                required
                            />
                            <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }}>
                                ✉️
                            </span>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={isLoading}
                        style={{
                            width: '100%',
                            padding: '0.8rem',
                            fontSize: '1.1rem',
                            borderRadius: 'var(--radius-md)',
                            opacity: isLoading ? 0.7 : 1,
                            cursor: isLoading ? 'not-allowed' : 'pointer'
                        }}
                    >
                        {isLoading ? 'Sending...' : 'Send Reset Link'}
                    </button>
                </form>

                <div style={{ marginTop: '2rem', textAlign: 'center', fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
                    Remember your password? <Link to="/login" style={{ color: 'var(--color-primary)', fontWeight: '600', textDecoration: 'none' }}>Sign in here</Link>
                </div>
            </div>
        </div>
    );
};

export default ForgotPasswordPage;
