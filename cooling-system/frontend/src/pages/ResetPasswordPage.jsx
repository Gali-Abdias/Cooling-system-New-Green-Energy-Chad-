import React, { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { auth } from '../services/api';
import loginBg from '../assets/login-bg-v2.jpg';
import logo from '../assets/logo.png';

const ResetPasswordPage = () => {
    const { token } = useParams();
    const navigate = useNavigate();
    
    const [formData, setFormData] = useState({
        password: '',
        confirmPassword: ''
    });
    
    const [showPassword, setShowPassword] = useState(false);
    const [status, setStatus] = useState({ type: '', message: '' });
    const [isLoading, setIsLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (formData.password !== formData.confirmPassword) {
            setStatus({ type: 'error', message: 'Passwords do not match.' });
            return;
        }

        if (formData.password.length < 6) {
            setStatus({ type: 'error', message: 'Password must be at least 6 characters long.' });
            return;
        }

        setStatus({ type: '', message: '' });
        setIsLoading(true);

        try {
            const response = await auth.resetPassword(token, formData.password);
            setStatus({ type: 'success', message: response.data.message || 'Password has been successfully reset.' });
            
            // Redirect to login after 2 seconds
            setTimeout(() => {
                navigate('/login');
            }, 2000);
            
        } catch (err) {
            console.error('Reset password error:', err);
            setStatus({ type: 'error', message: err.response?.data?.message || 'Invalid or expired token. Please try again.' });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="auth-wrapper" style={{ backgroundImage: `url(${loginBg})` }}>
            <div className="auth-overlay" />

            <Link to="/login" className="auth-back-btn">
                <span>←</span> Back to Login
            </Link>

            <div className="auth-card">
                <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
                    <div style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: 'white',
                        padding: '0.4rem 0.8rem',
                        borderRadius: '0.75rem',
                        marginBottom: '1rem',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
                    }}>
                        <img src={logo} alt="Logo" style={{ height: '56px', objectFit: 'contain' }} />
                    </div>
                    <h2 style={{ fontSize: '1.85rem', fontWeight: '700', color: 'var(--color-text-main)', marginBottom: '0.35rem' }}>
                        Set New Password
                    </h2>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem' }}>Please enter your new password below.</p>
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
                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: 'var(--color-text-main)' }}>New Password</label>
                        <div style={{ position: 'relative' }}>
                            <input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                placeholder="Enter new password"
                                value={formData.password}
                                onChange={handleChange}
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
                                🔒
                            </span>
                            <span 
                                onClick={() => setShowPassword(!showPassword)}
                                style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)', cursor: 'pointer' }}
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </span>
                        </div>
                    </div>

                    <div style={{ marginBottom: '2rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: 'var(--color-text-main)' }}>Confirm Password</label>
                        <div style={{ position: 'relative' }}>
                            <input
                                type={showPassword ? "text" : "password"}
                                name="confirmPassword"
                                placeholder="Confirm new password"
                                value={formData.confirmPassword}
                                onChange={handleChange}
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
                                🔒
                            </span>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={isLoading || status.type === 'success'}
                        style={{
                            width: '100%',
                            padding: '0.8rem',
                            fontSize: '1.1rem',
                            borderRadius: 'var(--radius-md)',
                            opacity: (isLoading || status.type === 'success') ? 0.7 : 1,
                            cursor: (isLoading || status.type === 'success') ? 'not-allowed' : 'pointer'
                        }}
                    >
                        {isLoading ? 'Updating...' : 'Reset Password'}
                    </button>
                </form>

                <div style={{ marginTop: '2rem', textAlign: 'center', fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
                    <Link to="/login" style={{ color: 'var(--color-primary)', fontWeight: '600', textDecoration: 'none' }}>Return to Login</Link>
                </div>
            </div>
        </div>
    );
};

export default ResetPasswordPage;
