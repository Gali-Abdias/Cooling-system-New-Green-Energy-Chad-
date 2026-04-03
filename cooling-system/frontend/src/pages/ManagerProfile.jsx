import React, { useState } from 'react';
import { users } from '../services/api';

// Icons
const CameraIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><circle cx="12" cy="13" r="4"></circle></svg>;
const LockIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>;
const SaveIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>;

const ManagerProfile = () => {
    // Get user from localStorage
    const savedUser = JSON.parse(localStorage.getItem('user')) || {};

    // User state
    const [user, setUser] = useState({
        name: savedUser.fullName || 'Manager',
        email: savedUser.email || savedUser.username || 'manager@coolingsys.com',
        role: savedUser.role || 'Manager',
        avatar: savedUser.avatar || null // URL or base64 string
    });

    const [passwords, setPasswords] = useState({
        current: '',
        new: '',
        confirm: ''
    });

    const [message, setMessage] = useState({ type: '', text: '' });

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Validate file type/size if needed
            const reader = new FileReader();
            reader.onloadend = () => {
                const updatedUser = { ...savedUser, avatar: reader.result }; // update base user obj
                setUser({ ...user, avatar: reader.result });

                // Persist to localStorage
                localStorage.setItem('user', JSON.stringify(updatedUser));

                // Dispatch event for Sidebar update
                window.dispatchEvent(new Event('user-updated'));

                setMessage({ type: 'success', text: 'Profile picture updated successfully!' });
                setTimeout(() => setMessage({ type: '', text: '' }), 3000);
            };
            reader.readAsDataURL(file);
        }
    };

    const handlePasswordChange = (e) => {
        const { name, value } = e.target;
        setPasswords({ ...passwords, [name]: value });
    };

    const handleSavePassword = (e) => {
        e.preventDefault();
        if (passwords.new !== passwords.confirm) {
            setMessage({ type: 'error', text: 'New passwords do not match.' });
            return;
        }
        if (passwords.new.length < 6) {
            setMessage({ type: 'error', text: 'Password must be at least 6 characters.' });
            return;
        }

        // Call API
        users.update(user.id, { password: passwords.new })
            .then(response => {
                setMessage({ type: 'success', text: 'Password changed successfully!' });
                setPasswords({ current: '', new: '', confirm: '' });
                setTimeout(() => setMessage({ type: '', text: '' }), 3000);
            })
            .catch(error => {
                console.error('Update failed:', error);
                setMessage({ type: 'error', text: 'Failed to update password. Please try again.' });
            });
    };

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto', fontFamily: "'Inter', sans-serif" }}>

            <header style={{ marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '1.8rem', fontWeight: '800', color: 'var(--color-text-main)', marginBottom: '0.5rem' }}>Manager Settings</h1>
                <p style={{ color: 'var(--color-text-muted)' }}>Manage your profile and system access security.</p>
            </header>

            {/* Notification/Message Alert */}
            {message.text && (
                <div style={{
                    padding: '1rem', marginBottom: '1.5rem', borderRadius: '8px',
                    backgroundColor: message.type === 'success' ? '#dcfce7' : '#fee2e2',
                    color: message.type === 'success' ? '#166534' : '#991b1b',
                    border: message.type === 'success' ? '1px solid #bbf7d0' : '1px solid #fecaca'
                }}>
                    {message.text}
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>

                {/* Profile Picture Section */}
                <div style={{ backgroundColor: 'var(--color-surface)', padding: '2rem', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', border: '1px solid var(--color-border)', textAlign: 'center' }}>
                    <h2 style={{ fontSize: '1.2rem', fontWeight: '700', color: 'var(--color-text-main)', marginBottom: '1.5rem' }}>Profile Picture</h2>

                    <div style={{ position: 'relative', width: '150px', height: '150px', margin: '0 auto 1.5rem auto' }}>
                        <div style={{
                            width: '100%', height: '100%', borderRadius: '50%', overflow: 'hidden',
                            border: '4px solid var(--color-bg-app)', boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                            backgroundColor: 'var(--color-border)', display: 'flex', alignItems: 'center', justifyContent: 'center'
                        }}>
                            {user.avatar ? (
                                <img src={user.avatar} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            ) : (
                                <span style={{ fontSize: '3rem', color: 'var(--color-border)' }}>{user.name.charAt(0)}</span>
                            )}
                        </div>
                        <label
                            htmlFor="avatar-upload"
                            style={{
                                position: 'absolute', bottom: '5px', right: '5px',
                                backgroundColor: '#10b981', color: 'white', borderRadius: '50%', // Blue for Manager
                                width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                cursor: 'pointer', boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                            }}
                        >
                            <CameraIcon />
                        </label>
                        <input
                            id="avatar-upload"
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            style={{ display: 'none' }}
                        />
                    </div>

                    <h3 style={{ margin: '0 0 0.5rem 0', color: 'var(--color-text-main)' }}>{user.name}</h3>
                    <p style={{ margin: 0, color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>{user.role}</p>
                </div>

                {/* Password Change Section */}
                <div style={{ backgroundColor: 'var(--color-surface)', padding: '2rem', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', border: '1px solid var(--color-border)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                        <div style={{ padding: '0.5rem', backgroundColor: '#e0f2fe', color: '#0369a1', borderRadius: '8px' }}><LockIcon /></div>
                        <h2 style={{ fontSize: '1.2rem', fontWeight: '700', color: 'var(--color-text-main)', margin: 0 }}>Security</h2>
                    </div>

                    <form onSubmit={handleSavePassword}>
                        <div style={{ marginBottom: '1rem' }}>
                            <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: '600', color: 'var(--color-text-muted)', marginBottom: '0.5rem' }}>Current Password</label>
                            <input
                                type="password"
                                name="current"
                                value={passwords.current}
                                onChange={handlePasswordChange}
                                style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--color-border)' }}
                                placeholder="Enter current password"
                            />
                        </div>

                        <div style={{ marginBottom: '1rem' }}>
                            <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: '600', color: 'var(--color-text-muted)', marginBottom: '0.5rem' }}>New Password</label>
                            <input
                                type="password"
                                name="new"
                                value={passwords.new}
                                onChange={handlePasswordChange}
                                style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--color-border)' }}
                                placeholder="Enter new password"
                            />
                        </div>

                        <div style={{ marginBottom: '2rem' }}>
                            <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: '600', color: 'var(--color-text-muted)', marginBottom: '0.5rem' }}>Confirm New Password</label>
                            <input
                                type="password"
                                name="confirm"
                                value={passwords.confirm}
                                onChange={handlePasswordChange}
                                style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--color-border)' }}
                                placeholder="Confirm new password"
                            />
                        </div>

                        <button
                            type="submit"
                            style={{
                                width: '100%', padding: '1rem', borderRadius: '8px',
                                backgroundColor: 'var(--color-text-main)', color: 'white', border: 'none',
                                fontWeight: '600', fontSize: '1rem', cursor: 'pointer',
                                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem'
                            }}
                        >
                            <SaveIcon /> Update Password
                        </button>
                    </form>
                </div>

            </div>
        </div>
    );
};

export default ManagerProfile;
