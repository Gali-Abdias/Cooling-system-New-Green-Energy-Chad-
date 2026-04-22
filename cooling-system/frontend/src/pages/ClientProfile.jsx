import React, { useState } from 'react';
import { useOutletContext, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useBilling } from '../context/BillingContext';

const ClientProfile = () => {
    const { user } = useOutletContext();
    const navigate = useNavigate();
    const { invoices } = useBilling();
    const [profileImage, setProfileImage] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);

    // Get paid invoices for history
    const paidInvoices = invoices.filter(inv => inv.status === 'PAID');

    // Personal Info state
    const [personalInfo, setPersonalInfo] = useState({
        fullName: user.fullName || user.username || '',
        phone: user.client?.phone || user.phone || '',
        address: user.client?.address || user.address || ''
    });

    // Password state
    const [passwords, setPasswords] = useState({
        current: '',
        new: '',
        confirm: ''
    });

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setProfileImage(file);
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    const handlePersonalInfoChange = (e) => {
        setPersonalInfo({ ...personalInfo, [e.target.name]: e.target.value });
    };

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        try {
            const updatedData = {
                ...user,
                fullName: personalInfo.fullName,
                phone: personalInfo.phone,
                address: personalInfo.address
            };

            // Use user.id if available, otherwise fallback might be needed but ID is standard
            await api.put(`/users/${user.id}`, updatedData);
            alert("Profile details updated successfully! Please re-login to see changes.");
        } catch (error) {
            console.error('Error updating profile:', error);
            alert("Failed to update profile.");
        }
    };

    const handlePasswordChange = (e) => {
        setPasswords({ ...passwords, [e.target.name]: e.target.value });
    };

    const handleUpdatePassword = (e) => {
        e.preventDefault();
        if (passwords.new !== passwords.confirm) {
            alert("New passwords don't match!");
            return;
        }
        // Mock API call
        alert("Password updated successfully!");
        setPasswords({ current: '', new: '', confirm: '' });
    };

    const handleDeleteAccount = async () => {
        const confirmDelete = window.confirm("WARNING: Are you sure you want to delete your account? This action is permanent and cannot be undone.");
        if (!confirmDelete) return;

        try {
            await api.delete(`/users/${user.id}`);
            alert("Your account has been successfully deleted.");
            
            // Clear auth data and redirect
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            navigate('/'); // Redirect to landing page
        } catch (error) {
            console.error('Error deleting account:', error);
            alert("Failed to delete account. Please contact support.");
        }
    };

    const getInitials = (name) => {
        return name
            ? name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2)
            : 'JD';
    };

    return (
        <div>
            <header style={{ marginBottom: '2.5rem' }}>
                <h1 style={{ fontSize: '1.8rem', fontWeight: '800', color: 'var(--color-text-main)', marginBottom: '0.5rem' }}>Profile Settings</h1>
                <p style={{ color: 'var(--color-text-muted)' }}>Manage your account details and security.</p>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>

                {/* Left Column */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    {/* Profile Picture Card */}
                    <div className="card" style={{
                        backgroundColor: 'var(--color-surface)',
                        borderRadius: '16px',
                        padding: '2rem',
                        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)',
                        border: '1px solid var(--color-border)',
                        textAlign: 'center',
                        height: 'fit-content'
                    }}>
                        <div style={{
                            width: '120px',
                            height: '120px',
                            borderRadius: '50%',
                            background: previewUrl ? `url(${previewUrl})` : 'linear-gradient(135deg, #10b981, #8b5cf6)',
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                            margin: '0 auto 1.5rem',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            color: 'white',
                            fontWeight: 'bold',
                            fontSize: '3rem',
                            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                            border: '4px solid white'
                        }}>
                            {!previewUrl && getInitials(user.fullName || user.username)}
                        </div>

                        <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--color-text-main)', marginBottom: '0.25rem' }}>{user.fullName || user.username}</h3>
                        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>Premium Client</p>

                        <label className="btn-shine" style={{
                            display: 'inline-block',
                            padding: '0.75rem 1.5rem',
                            backgroundColor: 'var(--color-border)',
                            color: 'var(--color-text-muted)',
                            borderRadius: '8px',
                            fontWeight: '600',
                            cursor: 'pointer',
                            fontSize: '0.9rem',
                            transition: 'all 0.2s'
                        }}>
                            Change Photo
                            <input type="file" accept="image/*" onChange={handleImageChange} style={{ display: 'none' }} />
                        </label>
                    </div>
                </div>

                {/* Right Column */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

                    {/* Personal Information Card */}
                    <div className="card" style={{
                        backgroundColor: 'var(--color-surface)',
                        borderRadius: '16px',
                        padding: '2rem',
                        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)',
                        border: '1px solid var(--color-border)'
                    }}>
                        <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--color-text-main)', marginBottom: '1.5rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '1rem' }}>
                            Personal Information
                        </h3>

                        <form onSubmit={handleUpdateProfile}>
                            <div style={{ marginBottom: '1rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: 'var(--color-text-muted)' }}>Full Name</label>
                                <input
                                    type="text"
                                    name="fullName"
                                    value={personalInfo.fullName}
                                    onChange={handlePersonalInfoChange}
                                    style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg-app)' }}
                                />
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: 'var(--color-text-muted)' }}>Phone Number</label>
                                    <input
                                        type="tel"
                                        name="phone"
                                        value={personalInfo.phone}
                                        onChange={handlePersonalInfoChange}
                                        style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg-app)' }}
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: 'var(--color-text-muted)' }}>Address</label>
                                    <input
                                        type="text"
                                        name="address"
                                        value={personalInfo.address}
                                        onChange={handlePersonalInfoChange}
                                        placeholder="e.g. 123 Main St"
                                        style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg-app)' }}
                                    />
                                </div>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                                <button
                                    type="submit"
                                    className="btn-shine"
                                    style={{
                                        padding: '0.75rem 2rem', backgroundColor: '#059669', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '600', cursor: 'pointer'
                                    }}
                                >
                                    Save Changes
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* Payment History Card */}
                    <div className="card" style={{
                        backgroundColor: 'var(--color-surface)',
                        borderRadius: '16px',
                        padding: '2rem',
                        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)',
                        border: '1px solid var(--color-border)'
                    }}>
                        <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--color-text-main)', marginBottom: '1.5rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '1rem' }}>
                            Payment History
                        </h3>
                        {paidInvoices.length > 0 ? (
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ textAlign: 'left', color: 'var(--color-text-muted)', fontSize: '0.9rem', borderBottom: '1px solid var(--color-border)' }}>
                                        <th style={{ padding: '0.75rem 0' }}>Invoice/Service</th>
                                        <th style={{ padding: '0.75rem 0' }}>Date Paid</th>
                                        <th style={{ padding: '0.75rem 0' }}>Amount</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {paidInvoices.map(invoice => (
                                        <tr key={invoice.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                                            <td style={{ padding: '1rem 0', color: 'var(--color-text-main)', fontWeight: '500' }}>
                                                {invoice.serviceName || invoice.details || `Invoice #${invoice.id}`}
                                            </td>
                                            <td style={{ padding: '1rem 0', color: 'var(--color-text-muted)' }}>
                                                {invoice.date || 'N/A'}
                                            </td>
                                            <td style={{ padding: '1rem 0', color: '#059669', fontWeight: '600' }}>
                                                XAF {parseFloat(invoice.amount).toFixed(2)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        ) : (
                            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem' }}>No past payments found.</p>
                        )}
                    </div>

                    {/* Security Settings Card */}
                    <div className="card" style={{
                        backgroundColor: 'var(--color-surface)',
                        borderRadius: '16px',
                        padding: '2rem',
                        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)',
                        border: '1px solid var(--color-border)'
                    }}>
                        <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--color-text-main)', marginBottom: '1.5rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '1rem' }}>
                            Security Settings
                        </h3>

                        <form onSubmit={handleUpdatePassword}>
                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: 'var(--color-text-muted)' }}>Current Password</label>
                                <input
                                    type="password"
                                    name="current"
                                    value={passwords.current}
                                    onChange={handlePasswordChange}
                                    style={{
                                        width: '100%',
                                        padding: '0.75rem',
                                        borderRadius: '8px',
                                        border: '1px solid var(--color-border)',
                                        backgroundColor: 'var(--color-bg-app)',
                                        outline: 'none'
                                    }}
                                />
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: 'var(--color-text-muted)' }}>New Password</label>
                                    <input
                                        type="password"
                                        name="new"
                                        value={passwords.new}
                                        onChange={handlePasswordChange}
                                        style={{
                                            width: '100%',
                                            padding: '0.75rem',
                                            borderRadius: '8px',
                                            border: '1px solid var(--color-border)',
                                            backgroundColor: 'var(--color-bg-app)',
                                            outline: 'none'
                                        }}
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: 'var(--color-text-muted)' }}>Confirm Password</label>
                                    <input
                                        type="password"
                                        name="confirm"
                                        value={passwords.confirm}
                                        onChange={handlePasswordChange}
                                        style={{
                                            width: '100%',
                                            padding: '0.75rem',
                                            borderRadius: '8px',
                                            border: '1px solid var(--color-border)',
                                            backgroundColor: 'var(--color-bg-app)',
                                            outline: 'none'
                                        }}
                                    />
                                </div>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                                <button
                                    type="submit"
                                    className="btn-shine"
                                    style={{
                                        padding: '0.75rem 2rem',
                                        backgroundColor: '#059669',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '8px',
                                        fontWeight: '600',
                                        cursor: 'pointer',
                                        boxShadow: '0 4px 6px -1px rgba(37, 99, 235, 0.3)'
                                    }}
                                >
                                    Update Password
                                </button>
                            </div>
                        </form>
                    </div>
                    
                    {/* Danger Zone Card */}
                    <div className="card" style={{
                        backgroundColor: 'var(--color-surface)',
                        borderRadius: '16px',
                        padding: '2rem',
                        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)',
                        border: '1px solid #fee2e2',
                        marginTop: '1rem'
                    }}>
                        <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#b91c1c', marginBottom: '1.5rem', borderBottom: '1px solid #fee2e2', paddingBottom: '1rem' }}>
                            Danger Zone
                        </h3>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <h4 style={{ margin: '0 0 0.25rem 0', color: 'var(--color-text-main)' }}>Delete Account</h4>
                                <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                                    Permanently remove your account and all associated data.
                                </p>
                            </div>
                            <button
                                onClick={handleDeleteAccount}
                                style={{
                                    padding: '0.6rem 1.2rem',
                                    backgroundColor: 'transparent',
                                    color: '#b91c1c',
                                    border: '1px solid #b91c1c',
                                    borderRadius: '8px',
                                    fontWeight: '600',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s'
                                }}
                                onMouseOver={e => { e.currentTarget.style.backgroundColor = '#b91c1c'; e.currentTarget.style.color = 'white'; }}
                                onMouseOut={e => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = '#b91c1c'; }}
                            >
                                Delete Account
                            </button>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default ClientProfile;
