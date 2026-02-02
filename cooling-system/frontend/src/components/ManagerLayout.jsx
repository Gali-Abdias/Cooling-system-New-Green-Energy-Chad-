import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';

const ManagerLayout = () => {
    const location = useLocation();

    const navItems = [
        { path: '/manager', label: 'Overview' }, // Dashboard
        { path: '/manager/clients', label: 'Clients' },
        { path: '/manager/technicians', label: 'Technicians' },
        { path: '/manager/contracts', label: 'Contracts' },
        { path: '/manager/billing', label: 'Billing' },
        { path: '/manager/profile', label: 'Profile' },
    ];

    const [user, setUser] = React.useState(JSON.parse(localStorage.getItem('user')) || { fullName: 'Manager', username: 'Manager' });

    React.useEffect(() => {
        const handleUserUpdate = () => {
            setUser(JSON.parse(localStorage.getItem('user')) || { fullName: 'Manager', username: 'Manager' });
        };
        window.addEventListener('user-updated', handleUserUpdate);
        return () => window.removeEventListener('user-updated', handleUserUpdate);
    }, []);

    const getInitials = (name) => name ? name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2) : 'M';

    return (
        <div style={{ display: 'flex', minHeight: '100vh' }}>
            {/* Sidebar */}
            <aside style={{
                width: '240px',
                backgroundColor: '#1e3a8a', // Blue
                color: 'white',
                padding: '1.5rem',
                display: 'flex',
                flexDirection: 'column',
                boxShadow: '4px 0 24px rgba(0,0,0,0.1)'
            }}>
                {/* Profile Section */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem', paddingBottom: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                    {user.avatar ? (
                        <div style={{
                            width: '46px',
                            height: '46px',
                            borderRadius: '50%',
                            overflow: 'hidden',
                            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                            border: '2px solid #3b82f6'
                        }}>
                            <img src={user.avatar} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        </div>
                    ) : (
                        <div style={{
                            width: '42px',
                            height: '42px',
                            borderRadius: '50%',
                            background: 'linear-gradient(135deg, #60a5fa, #3b82f6)',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            color: 'white',
                            fontWeight: 'bold',
                            fontSize: '1rem',
                            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                        }}>
                            {getInitials(user.fullName || user.username)}
                        </div>
                    )}
                    <div>
                        <div style={{ fontWeight: '600', color: 'white', fontSize: '0.95rem' }}>{user.fullName || user.username}</div>
                        <div style={{ fontSize: '0.75rem', color: '#bfdbfe' }}>Manager</div>
                    </div>
                </div>

                <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    {navItems.map(item => {
                        const isActive = location.pathname === item.path || (item.path !== '/manager' && location.pathname.startsWith(item.path));

                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                style={{
                                    padding: '0.75rem 1rem',
                                    borderRadius: '0.5rem',
                                    backgroundColor: isActive ? 'rgba(255,255,255,0.2)' : 'transparent',
                                    color: 'white',
                                    textDecoration: 'none',
                                    fontWeight: isActive ? 600 : 400,
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.75rem'
                                }}
                            >
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.2)' }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem" }}>
                        <div style={{ width: "32px", height: "32px", borderRadius: "50%", backgroundColor: "#bfdbfe", color: "#1e3a8a", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "bold" }}>M</div>
                        <div>
                            <div style={{ fontSize: '0.85rem', fontWeight: "bold" }}>Manager</div>
                            <div style={{ fontSize: '0.7rem', opacity: 0.8 }}>Online</div>
                        </div>
                    </div>

                    <button style={{
                        background: 'rgba(0,0,0,0.2)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        color: 'white',
                        padding: '0.5rem',
                        borderRadius: '0.25rem',
                        fontSize: '0.8rem',
                        cursor: 'pointer',
                        width: '100%'
                    }} onClick={() => window.location.href = '/login'}>Sign Out</button>
                </div>
            </aside>

            {/* Main Content */}
            <main style={{ flex: 1, padding: '2rem', backgroundColor: '#f8fafc' }}>
                <header style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '2rem'
                }}>
                    <h1 style={{ margin: 0, color: '#0f172a' }}>
                        {navItems.find(i => i.path === location.pathname)?.label || 'Overview'}
                    </h1>
                </header>
                <div style={{ marginTop: '1rem' }}>
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default ManagerLayout;
