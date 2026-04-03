import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { auth } from '../services/api';
import loginBg from '../assets/login-bg-v2.jpg';
import logo from '../assets/logo.png';

const ClientSignupPage = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        userName: '',
        email: '',
        password: '',
        confirmPassword: '',
        phone: '',
        address: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (formData.password !== formData.confirmPassword) {
            alert("Passwords do not match!");
            return;
        }

        try {
            const payload = {
                username: formData.userName,
                email: formData.email,
                password: formData.password,
                fullName: formData.userName,
                phone: formData.phone,
                address: formData.address,
                role: 'CLIENT',
                active: true
            };

            await auth.signup(payload);
            alert("Account created successfully! Please login.");
            navigate('/login');
        } catch (error) {
            console.error('Signup error:', error);
            alert("Signup failed: " + (error.response?.data || "Unknown error"));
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

            <div style={{
                width: '100%',
                maxWidth: '450px',
                backgroundColor: 'var(--color-surface)', /* Use surface color */
                padding: '2rem',
                borderRadius: '1rem',
                boxShadow: 'var(--shadow-lg)',
                zIndex: 2,
                margin: '1rem',
                height: '90vh',
                overflowY: 'auto' // Scroll if content is too long
            }}>
                <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
                    <img src={logo} alt="Logo" style={{ height: '60px', marginBottom: '1rem' }} />
                    <h2 style={{ fontSize: '1.75rem', fontWeight: '700', color: 'var(--color-text-main)', marginBottom: '0.25rem' }}>
                        Create Account
                    </h2>
                    <p style={{ color: 'var(--color-text-muted)' }}>Join us today</p>
                </div>

                <form onSubmit={handleSubmit} autoComplete="off">
                    <div style={{ marginBottom: '1rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: 'var(--color-text-main)' }}>Full Name</label>
                        <input type="text" name="userName" placeholder="Enter your full name" value={formData.userName} onChange={handleChange} required
                            style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg-app)', color: 'var(--color-text-main)', outline: 'none' }} />
                    </div>

                    <div style={{ marginBottom: '1rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: 'var(--color-text-main)' }}>Email Address</label>
                        <input type="email" name="email" placeholder="name@company.com" value={formData.email} onChange={handleChange} required autoComplete="off"
                            style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg-app)', color: 'var(--color-text-main)', outline: 'none' }} />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: 'var(--color-text-main)' }}>Phone</label>
                            <input type="tel" name="phone" placeholder="+1 (555)..." value={formData.phone} onChange={handleChange}
                                style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg-app)', color: 'var(--color-text-main)', outline: 'none' }} />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: 'var(--color-text-main)' }}>Address</label>
                            <input type="text" name="address" placeholder="City, St" value={formData.address} onChange={handleChange} required
                                style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg-app)', color: 'var(--color-text-main)', outline: 'none' }} />
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: 'var(--color-text-main)' }}>Password</label>
                            <div style={{ position: 'relative' }}>
                                <input type={showPassword ? "text" : "password"} name="password" placeholder="******" value={formData.password} onChange={handleChange} required autoComplete="new-password"
                                    style={{ width: '100%', padding: '0.75rem', paddingRight: '2.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg-app)', color: 'var(--color-text-main)', outline: 'none' }} />
                                <span onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </span>
                            </div>
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: 'var(--color-text-main)' }}>Confirm</label>
                            <div style={{ position: 'relative' }}>
                                <input type={showConfirmPassword ? "text" : "password"} name="confirmPassword" placeholder="******" value={formData.confirmPassword} onChange={handleChange} required
                                    style={{ width: '100%', padding: '0.75rem', paddingRight: '2.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg-app)', color: 'var(--color-text-main)', outline: 'none' }} />
                                <span onClick={() => setShowConfirmPassword(!showConfirmPassword)} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </span>
                            </div>
                        </div>
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.8rem', fontSize: '1.1rem', borderRadius: 'var(--radius-md)' }}>
                        Sign Up
                    </button>
                </form>

                <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
                    Already have an account? <Link to="/login" style={{ color: 'var(--color-primary)', fontWeight: '600', textDecoration: 'none' }}>Sign in</Link>
                </div>
            </div>
        </div>
    );
};

const InputGroup = ({ label, type, name, placeholder, value, onChange }) => (
    <div>
        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: 'var(--color-border)', fontSize: '0.9rem' }}>{label}</label>
        <input
            type={type}
            name={name}
            placeholder={placeholder}
            value={value}
            onChange={onChange}
            style={{
                width: '100%',
                padding: '0.75rem 1rem',
                borderRadius: '8px',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                backgroundColor: 'rgba(15, 23, 42, 0.5)',
                color: 'white',
                outline: 'none',
                fontSize: '0.95rem',
                transition: 'border-color 0.2s',
                boxSizing: 'border-box'
            }}
            required
        />
    </div>
);

export default ClientSignupPage;
