import React, { useState } from 'react';

const AdminSettings = () => {
    const [settings, setSettings] = useState(() => {
        const saved = localStorage.getItem('systemSettings');
        return saved ? JSON.parse(saved) : {
            systemName: 'New Green Energy Chad',
            maintenanceMode: false,
            emailNotifications: true,
            autoBackup: true,
            sessionTimeout: 30
        };
    });

    const handleChange = (e) => {
        const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
        setSettings({ ...settings, [e.target.name]: value });
    };

    const handleSave = () => {
        localStorage.setItem('systemSettings', JSON.stringify(settings));
        alert("Settings saved successfully!");
    };

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>System Settings</h2>
                <button
                    onClick={handleSave}
                    className="btn btn-primary"
                >
                    Save Changes
                </button>
            </div>

            <div style={{ display: 'grid', gap: '2rem' }}>

                {/* General Settings */}
                <div className="card">
                    <h3 style={{ borderBottom: '1px solid var(--color-border)', paddingBottom: '1rem', marginBottom: '1.5rem' }}>General Configuration</h3>

                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>System Name</label>
                        <input
                            type="text"
                            name="systemName"
                            value={settings.systemName}
                            onChange={handleChange}
                        />
                        <small style={{ color: 'var(--color-text-muted)', display: 'block', marginTop: '0.25rem' }}>The name displayed in the header and emails.</small>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div>
                            <label style={{ display: 'block', fontWeight: '500' }}>Maintenance Mode</label>
                            <small style={{ color: 'var(--color-text-muted)' }}>Prevents non-admin users from logging in.</small>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                            <span style={{ marginRight: '0.75rem', fontSize: '0.9rem', color: settings.maintenanceMode ? 'var(--primary-600)' : 'var(--slate-500)', fontWeight: '600' }}>
                                {settings.maintenanceMode ? 'Active' : 'Inactive'}
                            </span>
                            <label className="switch">
                                <input
                                    type="checkbox"
                                    name="maintenanceMode"
                                    checked={settings.maintenanceMode}
                                    onChange={handleChange}
                                />
                                <span className="slider"></span>
                            </label>
                        </div>
                    </div>
                </div>

                {/* Notifications & Automation */}
                <div className="card">
                    <h3 style={{ borderBottom: '1px solid var(--color-border)', paddingBottom: '1rem', marginBottom: '1.5rem' }}>Automation & Notifications</h3>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                        <div>
                            <label style={{ display: 'block', fontWeight: '500' }}>Email Notifications</label>
                            <small style={{ color: 'var(--color-text-muted)' }}>Send system alerts to admins.</small>
                        </div>
                        <label className="switch">
                            <input
                                type="checkbox"
                                name="emailNotifications"
                                checked={settings.emailNotifications}
                                onChange={handleChange}
                            />
                            <span className="slider"></span>
                        </label>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                        <div>
                            <label style={{ display: 'block', fontWeight: '500' }}>Daily Auto-Backup</label>
                            <small style={{ color: 'var(--color-text-muted)' }}>Backup database every night at 00:00.</small>
                        </div>
                        <label className="switch">
                            <input
                                type="checkbox"
                                name="autoBackup"
                                checked={settings.autoBackup}
                                onChange={handleChange}
                            />
                            <span className="slider"></span>
                        </label>
                    </div>

                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Session Timeout (minutes)</label>
                        <input
                            type="number"
                            name="sessionTimeout"
                            value={settings.sessionTimeout}
                            onChange={handleChange}
                            style={{ maxWidth: '150px' }}
                        />
                    </div>
                </div>

            </div>
        </div>
    );
};

export default AdminSettings;
