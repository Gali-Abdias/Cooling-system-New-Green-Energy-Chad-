import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { auth } from '../services/api';
import loginBg from '../assets/login-bg-v2.jpg';
import logo from '../assets/logo.png';

const LoginPage = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [showPassword, setShowPassword] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        try {
            const response = await auth.login({ username: formData.email, password: formData.password });
            const user = response.data;

            // Check Maintenance Mode
            const settings = JSON.parse(localStorage.getItem('systemSettings') || '{}');
            if (settings.maintenanceMode && user.role !== 'ADMIN') {
                setError('We are currently performing scheduled system upgrades to improve our service. Access is temporarily restricted. Please try again shortly.');
                return;
            }

            // Check if account is active
            if (user.active === false) {
                setError('Your account is blocked. Please contact the administrator.');
                return;
            }

            // Save user to localStorage for persistence
            localStorage.setItem('user', JSON.stringify(user));

            // Show success message
            setSuccess('Login successful! Redirecting...');

            // Delay redirection to show success message
            setTimeout(() => {
                if (user.role === 'CLIENT') {
                    window.location.href = '/client';
                } else if (user.role === 'TECHNICIAN') {
                    window.location.href = '/technician';
                } else if (user.role === 'MANAGER') {
                    window.location.href = '/manager';
                } else {
                    window.location.href = '/admin'; // Default/Admin
                }
            }, 1000);

        } catch (err) {
            console.error('Login failed:', err);
            setError('Invalid username or password');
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
            <Link to="/landing" style={{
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


            {/* Centered Form Card */}
            <div style={{
                width: '100%',
                maxWidth: '450px',
                backgroundColor: 'var(--color-surface)', /* Use surface color for card background */
                padding: '3rem 2rem',
                borderRadius: '1rem',
                boxShadow: 'var(--shadow-lg)', /* Make it look like a card */
                zIndex: 2,
                margin: '1rem'
            }}>
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <img src={logo} alt="Logo" style={{ height: '70px', marginBottom: '1rem' }} />
                    <h2 style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--color-text-main)', marginBottom: '0.5rem' }}>
                        Welcome Back
                    </h2>
                    <p style={{ color: 'var(--color-text-muted)' }}>Please sign in to continue</p>
                </div>

                {error && <div style={{ color: 'white', backgroundColor: '#ef4444', padding: '0.75rem', borderRadius: '0.5rem', marginBottom: '1.5rem', textAlign: 'center' }}>{error}</div>}
                {success && <div style={{ color: 'white', backgroundColor: '#10b981', padding: '0.75rem', borderRadius: '0.5rem', marginBottom: '1.5rem', textAlign: 'center' }}>{success}</div>}

                <form onSubmit={handleSubmit} autoComplete="off">
                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: 'var(--color-text-main)' }}>Email or Username</label>
                        <div style={{ position: 'relative' }}>
                            <input
                                type="text"
                                name="email"
                                placeholder="Enter your email or username"
                                value={formData.email}
                                onChange={handleChange}
                                autoComplete="off"
                                style={{
                                    width: '100%',
                                    padding: '0.75rem 1rem 0.75rem 2.5rem',
                                    borderRadius: 'var(--radius-md)',
                                    border: '1px solid var(--color-border)',
                                    backgroundColor: 'var(--color-bg-app)', // Adapts to theme
                                    color: 'var(--color-text-main)', // Ensure typed text is visible
                                    outline: 'none',
                                    fontSize: '1rem',
                                    transition: 'border-color 0.2s'
                                }}
                                required
                            />
                            <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }}>
                                👤
                            </span>
                        </div>
                    </div>

                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: 'var(--color-text-main)' }}>Password</label>
                        <div style={{ position: 'relative' }}>
                            <input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                placeholder="Enter your password"
                                value={formData.password}
                                onChange={handleChange}
                                autoComplete="new-password"
                                style={{
                                    width: '100%',
                                    padding: '0.75rem 1rem 0.75rem 2.5rem',
                                    borderRadius: 'var(--radius-md)',
                                    border: '1px solid var(--color-border)',
                                    backgroundColor: 'var(--color-border)', // Light blue-grey background
                                    outline: 'none',
                                    fontSize: '1rem',
                                    transition: 'border-color 0.2s'
                                }}
                                required
                            />
                            <span 
                                onClick={() => setShowPassword(!showPassword)}
                                style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)', cursor: 'pointer' }}
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </span>
                        </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
                            <input type="checkbox" name="remember" style={{ width: 'auto' }} />
                            Remember me
                        </label>
                        <Link to="/forgot-password" style={{ color: 'var(--primary)', fontSize: '0.9rem', fontWeight: '600', textDecoration: 'none' }}>Forgot password?</Link>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        style={{ width: '100%', padding: '0.8rem', fontSize: '1.1rem', borderRadius: 'var(--radius-md)' }}
                    >
                        Sign In
                    </button>
                </form>

                <div style={{ marginTop: '2rem', textAlign: 'center', fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
                    Don't have an account? <Link to="/client-signup" style={{ color: 'var(--color-primary)', fontWeight: '600', textDecoration: 'none' }}>sign up</Link>
                </div>
            </div>
        </div >
    );
};

export default LoginPage;
