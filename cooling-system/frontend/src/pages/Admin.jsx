import React, { useState, useEffect } from 'react';
import api from '../services/api';

const UsersIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>;
const BriefcaseIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>;

const Admin = () => {
    const [users, setUsers] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [activeTab, setActiveTab] = useState('staff'); // 'staff' or 'clients'
    const [newUser, setNewUser] = useState({
        fullName: '',
        email: '',
        username: '',
        role: 'TECHNICIAN', // Default
        password: '', // Will be auto-generated if empty
    });
    const [generatedCreds, setGeneratedCreds] = useState(null);

    const [editingUser, setEditingUser] = useState(null);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const response = await api.get('/users');
            setUsers(response.data);
        } catch (error) {
            console.error('Error fetching users:', error);
        }
    };

    const handleCreateUser = async (e) => {
        e.preventDefault();
        const tempPassword = newUser.password || Math.random().toString(36).slice(-8);

        try {
            const payload = { ...newUser, password: tempPassword, active: true };
            await api.post('/auth/signup', payload); // Reusing signup endpoint for simplicity

            setGeneratedCreds({ username: newUser.username, password: tempPassword, role: newUser.role });
            setNewUser({ fullName: '', email: '', username: '', role: 'TECHNICIAN', password: '' });
            fetchUsers();
            // Don't close modal immediately, show creds first
        } catch (error) {
            console.error('Error creating user:', error);
            alert('Failed to create user');
        }
    };

    const handleEditClick = (user) => {
        if (user.role === 'CLIENT') {
            alert('Cannot edit client accounts.');
            return;
        }
        setEditingUser(user);
    };

    const handleUpdateUser = async (e) => {
        e.preventDefault();
        if (editingUser.role === 'CLIENT') {
            alert('Cannot update client accounts.');
            return;
        }
        // Safety check: Prevent blocking admins
        if (editingUser.role === 'ADMIN' && !editingUser.active) {
            alert('Safeguard: You cannot block an Administrator account.');
            return;
        }
        try {
            // Strip out the hashed password so the backend doesn't double-hash it!
            const updatePayload = { ...editingUser };
            delete updatePayload.password;

            await api.put(`/users/${editingUser.id}`, updatePayload);
            alert('User updated successfully');
            setEditingUser(null);
            fetchUsers();
        } catch (error) {
            console.error('Error updating user:', error);
            alert('Failed to update user');
        }
    };

    const handleDeleteUser = async () => {
        if (editingUser.role === 'CLIENT') {
            alert('Cannot delete client accounts.');
            return;
        }
        if (editingUser.role === 'ADMIN') {
            alert('Safeguard: You cannot delete an Administrator account.');
            return;
        }

        if (window.confirm(`Are you sure you want to delete ${editingUser.fullName || editingUser.username}? This action cannot be undone.`)) {
            try {
                await api.delete(`/users/${editingUser.id}`);
                alert('User deleted successfully');
                setEditingUser(null);
                fetchUsers();
            } catch (error) {
                console.error('Error deleting user:', error);
                alert('Failed to delete user');
            }
        }
    };

    // Filter users
    const staffMembers = users.filter(u => u.role !== 'CLIENT');
    const clients = users.filter(u => u.role === 'CLIENT');

    return (
        <div style={{ padding: '2rem', fontFamily: "'Segoe UI', sans-serif" }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h2 style={{ fontSize: '1.8rem', fontWeight: 'bold', color: 'var(--color-text-main)', margin: 0 }}>System Administration</h2>
                    <p style={{ color: 'var(--color-text-muted)' }}>Manage internal staff and view client base.</p>
                </div>
                {activeTab === 'staff' && (
                    <button
                        onClick={() => { setShowModal(true); setGeneratedCreds(null); }}
                        className="btn btn-primary"
                        style={{ padding: '0.75rem 1.5rem', borderRadius: '8px', cursor: 'pointer' }}
                    >
                        + Add New Staff
                    </button>
                )}
            </div>

            {/* KPI Cards */}
            <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '2rem' }}>
                <KpiCard title="Total Clients" value={clients.length} color="#20c997" icon={UsersIcon} />
                <KpiCard title="Internal Staff" value={staffMembers.length} color="#3b82f6" icon={BriefcaseIcon} />
            </div>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: '1rem', borderBottom: '1px solid var(--color-border)', marginBottom: '1.5rem' }}>
                <TabButton label="Staff Management" active={activeTab === 'staff'} onClick={() => setActiveTab('staff')} />
                <TabButton label="Client Overview" active={activeTab === 'clients'} onClick={() => setActiveTab('clients')} />
            </div>

            {/* Tables */}
            <div className="card" style={{ backgroundColor: 'var(--color-surface)', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead style={{ backgroundColor: 'var(--color-bg-app)' }}>
                        <tr style={{ textAlign: 'left', color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
                            <th style={{ padding: '1rem' }}>User / Company</th>
                            <th style={{ padding: '1rem' }}>Role</th>
                            <th style={{ padding: '1rem' }}>Email / Contact</th>
                            <th style={{ padding: '1rem' }}>Status</th>
                            {activeTab === 'staff' && <th style={{ padding: '1rem' }}>Actions</th>}
                        </tr>
                    </thead>
                    <tbody>
                        {(activeTab === 'staff' ? staffMembers : clients).map(user => (
                            <tr key={user.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                                <td style={{ padding: '1rem' }}>
                                    <div style={{ fontWeight: '600', color: 'var(--color-text-main)' }}>{user.fullName || user.username}</div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>@{user.username}</div>
                                </td>
                                <td style={{ padding: '1rem' }}>
                                    <span style={{
                                        padding: '0.25rem 0.75rem',
                                        borderRadius: '20px',
                                        fontSize: '0.75rem',
                                        fontWeight: '600',
                                        backgroundColor: getRoleColor(user.role),
                                        color: 'white'
                                    }}>
                                        {user.role}
                                    </span>
                                </td>
                                <td style={{ padding: '1rem', color: 'var(--color-text-muted)' }}>{user.email}</td>
                                <td style={{ padding: '1rem' }}>
                                    <span style={{ color: user.active ? '#10b981' : '#ef4444', fontWeight: '500', fontSize: '0.9rem' }}>
                                        {user.active ? '● Active' : '● Inactive'}
                                    </span>
                                </td>
                                {activeTab === 'staff' && (
                                    <td style={{ padding: '1rem' }}>
                                        <button
                                            onClick={() => handleEditClick(user)}
                                            style={{
                                                border: '1px solid var(--color-border)',
                                                background: 'var(--color-surface)',
                                                color: 'var(--color-text-main)',
                                                cursor: 'pointer',
                                                padding: '0.4rem 0.8rem',
                                                borderRadius: '6px',
                                                fontSize: '0.85rem'
                                            }}
                                        >
                                            Edit
                                        </button>
                                    </td>
                                )}
                            </tr>
                        ))}
                        {(activeTab === 'staff' ? staffMembers : clients).length === 0 && (
                            <tr><td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>No users found.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Add User Modal */}
            {showModal && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 100 }}>
                    <div style={{ backgroundColor: 'var(--color-surface)', padding: '2rem', borderRadius: '12px', width: '450px', maxWidth: '90%' }}>
                        {!generatedCreds ? (
                            <form onSubmit={handleCreateUser}>
                                <h3 style={{ marginTop: 0, marginBottom: '1.5rem', color: 'var(--color-text-main)' }}>Create New Staff Member</h3>

                                <div style={{ marginBottom: '1rem' }}>
                                    <label style={labelStyle}>Full Name</label>
                                    <input
                                        type="text" required style={inputStyle} placeholder="John Manager"
                                        value={newUser.fullName} onChange={e => setNewUser({ ...newUser, fullName: e.target.value })}
                                    />
                                </div>
                                <div style={{ marginBottom: '1rem' }}>
                                    <label style={labelStyle}>Email</label>
                                    <input
                                        type="email" required style={inputStyle} placeholder="john@company.com"
                                        value={newUser.email} onChange={e => setNewUser({ ...newUser, email: e.target.value })}
                                    />
                                </div>
                                <div style={{ marginBottom: '1rem' }}>
                                    <label style={labelStyle}>Username</label>
                                    <input
                                        type="text" required style={inputStyle} placeholder="jmanager"
                                        value={newUser.username} onChange={e => setNewUser({ ...newUser, username: e.target.value })}
                                    />
                                </div>
                                <div style={{ marginBottom: '1.5rem' }}>
                                    <label style={labelStyle}>Role</label>
                                    <select
                                        style={inputStyle}
                                        value={newUser.role}
                                        onChange={e => setNewUser({ ...newUser, role: e.target.value })}
                                    >
                                        <option value="MANAGER">Manager</option>
                                        <option value="TECHNICIAN">Technician</option>
                                        <option value="ADMIN">Admin</option>
                                    </select>
                                </div>

                                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                                    <button type="button" onClick={() => setShowModal(false)} style={{ ...btnStyle, backgroundColor: 'var(--color-border)', color: 'var(--color-text-main)' }}>Cancel</button>
                                    <button type="submit" style={{ ...btnStyle, backgroundColor: '#10b981', color: 'white' }}>Create User</button>
                                </div>
                            </form>
                        ) : (
                            <div style={{ textAlign: 'center' }}>
                                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>✅</div>
                                <h3 style={{ color: '#10b981', margin: 0 }}>User Created!</h3>
                                <p style={{ color: 'var(--color-text-muted)' }}>Please share these temporary credentials:</p>

                                <div style={{ backgroundColor: 'var(--color-border)', padding: '1.5rem', borderRadius: '8px', textAlign: 'left', marginBottom: '1.5rem' }}>
                                    <div style={{ marginBottom: '0.5rem' }}><strong>Role:</strong> {generatedCreds.role}</div>
                                    <div style={{ marginBottom: '0.5rem' }}><strong>Username:</strong> {generatedCreds.username}</div>
                                    <div><strong>Password:</strong> <span style={{ fontFamily: 'monospace', backgroundColor: 'var(--color-border)', padding: '2px 4px', borderRadius: '4px' }}>{generatedCreds.password}</span></div>
                                </div>

                                <button
                                    onClick={() => { setShowModal(false); setGeneratedCreds(null); }}
                                    style={{ ...btnStyle, backgroundColor: '#10b981', color: 'white', width: '100%' }}
                                >
                                    Done
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Edit User Modal */}
            {editingUser && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 100 }}>
                    <div style={{ backgroundColor: 'var(--color-surface)', padding: '2rem', borderRadius: '12px', width: '450px', maxWidth: '90%' }}>
                        <form onSubmit={handleUpdateUser}>
                            <h3 style={{ marginTop: 0, marginBottom: '1.5rem', color: 'var(--color-text-main)' }}>Edit Staff Member</h3>

                            <div style={{ marginBottom: '1rem' }}>
                                <label style={labelStyle}>Full Name</label>
                                <input
                                    type="text"
                                    style={inputStyle}
                                    value={editingUser.fullName || ''}
                                    onChange={e => setEditingUser({ ...editingUser, fullName: e.target.value })}
                                />
                            </div>

                            <div style={{ marginBottom: '1rem' }}>
                                <label style={labelStyle}>Role</label>
                                <input
                                    type="text"
                                    style={{ ...inputStyle, backgroundColor: 'var(--color-border)', color: 'var(--color-text-muted)' }}
                                    value={editingUser.role}
                                    readOnly
                                />
                            </div>

                            <div style={{
                                marginBottom: '1.5rem',
                                padding: '1.25rem',
                                border: !editingUser.active ? '2px solid #ef4444' : '1px solid var(--color-border)',
                                borderRadius: '8px',
                                backgroundColor: !editingUser.active ? '#fef2f2' : 'var(--color-bg-app)',
                                transition: 'all 0.2s ease-in-out'
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', opacity: editingUser.role === 'ADMIN' ? 0.6 : 1 }}>
                                    <label className="switch" style={{ margin: 0, cursor: editingUser.role === 'ADMIN' ? 'not-allowed' : 'pointer' }}>
                                        <input
                                            type="checkbox"
                                            checked={!editingUser.active}
                                            onChange={e => setEditingUser({ ...editingUser, active: !e.target.checked })}
                                            disabled={editingUser.role === 'ADMIN'}
                                        />
                                        <span className="slider" style={!editingUser.active ? { backgroundColor: '#ef4444' } : {}}></span>
                                    </label>
                                    <span style={{ fontWeight: '600', fontSize: '1.05rem', color: !editingUser.active ? '#ef4444' : 'var(--color-text-main)' }}>
                                        Block Account
                                    </span>
                                </div>
                                <p style={{ margin: '0.75rem 0 0', fontSize: '0.9rem', color: !editingUser.active ? '#b91c1c' : 'var(--color-text-muted)', transition: 'color 0.2s ease-in-out', marginLeft: '4.1rem' }}>
                                    {editingUser.role === 'ADMIN'
                                        ? "Administrators cannot be blocked."
                                        : !editingUser.active
                                            ? "⚠ This account is currently blocked and cannot log in."
                                            : "Blocked users will not be able to log in to the system."}
                                </p>
                            </div>

                            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'space-between', alignItems: 'center' }}>
                                <button
                                    type="button"
                                    onClick={handleDeleteUser}
                                    style={{ ...btnStyle, backgroundColor: '#fee2e2', color: '#dc2626', border: '1px solid #f87171', opacity: editingUser.role === 'ADMIN' ? 0.5 : 1, cursor: editingUser.role === 'ADMIN' ? 'not-allowed' : 'pointer' }}
                                    disabled={editingUser.role === 'ADMIN'}
                                >
                                    Delete Account
                                </button>
                                <div style={{ display: 'flex', gap: '1rem' }}>
                                    <button type="button" onClick={() => setEditingUser(null)} style={{ ...btnStyle, backgroundColor: 'var(--color-border)', color: 'var(--color-text-main)' }}>Cancel</button>
                                    <button type="submit" style={{ ...btnStyle, backgroundColor: '#10b981', color: 'white' }}>Save Changes</button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

// Sub-components & Styles
const KpiCard = ({ title, value, color, icon: Icon }) => (
    <div style={{ 
        flex: 1, 
        backgroundColor: color, 
        padding: '1.5rem', 
        borderRadius: '8px', 
        boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        color: 'white'
    }}>
        <div>
            <div style={{ fontSize: '0.9rem', fontWeight: '600', marginBottom: '0.5rem', opacity: 0.9 }}>{title}</div>
            <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{value}</div>
        </div>
        <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '50%',
            backgroundColor: 'rgba(255, 255, 255, 0.2)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center'
        }}>
            {Icon && <Icon />}
        </div>
    </div>
);

const TabButton = ({ label, active, onClick }) => (
    <div
        onClick={onClick}
        style={{
            padding: '1rem 1.5rem',
            cursor: 'pointer',
            borderBottom: active ? '2px solid #10b981' : '2px solid transparent',
            color: active ? '#10b981' : 'var(--color-text-muted)',
            fontWeight: active ? '600' : '400'
        }}
    >
        {label}
    </div>
);

const getRoleColor = (role) => {
    switch (role) {
        case 'ADMIN': return '#ef4444';
        case 'MANAGER': return '#8b5cf6';
        case 'TECHNICIAN': return '#f59e0b';

        case 'CLIENT': return '#3b82f6';
        default: return 'var(--color-text-muted)';
    }
};

const labelStyle = { display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: 'var(--color-text-muted)' };
const inputStyle = { width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--color-border)', outline: 'none', boxSizing: 'border-box' };
const btnStyle = { padding: '0.75rem 1.5rem', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: '600' };

export default Admin;
