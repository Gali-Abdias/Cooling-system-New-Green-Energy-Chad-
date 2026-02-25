import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Wrench, Users, HardHat, FileText, CircleDollarSign, ShieldCheck, User } from 'lucide-react';

const AdminLayout = () => {
    const location = useLocation();

    const navItems = [
        { path: '/admin', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
        { path: '/admin/services', label: 'Services', icon: <Wrench size={20} /> },
        { path: '/admin/clients', label: 'Clients', icon: <Users size={20} /> },
        { path: '/admin/technicians', label: 'Technicians', icon: <HardHat size={20} /> },
        { path: '/admin/contracts', label: 'Contracts', icon: <FileText size={20} /> },
        { path: '/admin/finance', label: 'Finance', icon: <CircleDollarSign size={20} /> },
        { path: '/admin/management', label: 'System Admin', icon: <ShieldCheck size={20} /> },
        { path: '/admin/profile', label: 'Profile', icon: <User size={20} /> },
    ];


    const [user, setUser] = React.useState(JSON.parse(localStorage.getItem('user')) || { fullName: 'Admin', username: 'Admin' });

    React.useEffect(() => {
        const handleUserUpdate = () => {
            setUser(JSON.parse(localStorage.getItem('user')) || { fullName: 'Admin', username: 'Admin' });
        };
        window.addEventListener('user-updated', handleUserUpdate);
        return () => window.removeEventListener('user-updated', handleUserUpdate);
    }, []);

    const getInitials = (name) => name ? name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2) : 'A';

    return (
        <div style={{ display: 'flex', minHeight: '100vh' }}>
            {/* Sidebar */}
            <aside style={{
                width: '250px',
                background: 'linear-gradient(to bottom, #11b19a, #1a5ac3)', // Teal to blue gradient match
                color: 'white',
                padding: '1.5rem',
                display: 'flex',
                flexDirection: 'column',
                boxShadow: '4px 0 24px rgba(0,0,0,0.1)'
            }}>
                {/* Profile Section */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem', paddingBottom: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.2)' }}>
                    {user.avatar ? (
                        <div style={{
                            width: '46px',
                            height: '46px',
                            borderRadius: '50%',
                            overflow: 'hidden',
                            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                            border: '2px solid #ef4444'
                        }}>
                            <img src={user.avatar} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        </div>
                    ) : (
                        <div style={{
                            width: '42px',
                            height: '42px',
                            borderRadius: '50%',
                            background: 'linear-gradient(135deg, #ef4444, #b91c1c)', // Red for Admin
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
                        <div style={{ fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.85)' }}>Administrator</div>
                    </div>
                </div>

                <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {navItems.map(item => {
                        const isActive = location.pathname === item.path || (item.path !== '/admin' && location.pathname.startsWith(item.path));
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.75rem',
                                    padding: '0.75rem 1rem',
                                    borderRadius: '0.5rem',
                                    backgroundColor: isActive ? 'rgba(255, 255, 255, 0.2)' : 'transparent',
                                    color: 'white',
                                    textDecoration: 'none',
                                    fontWeight: isActive ? 600 : 400,
                                    borderLeft: isActive ? '4px solid #ffffff' : '4px solid transparent',
                                    transition: 'all 0.2s',
                                    boxSizing: 'border-box'
                                }}
                                onMouseEnter={(e) => {
                                    if (!isActive) e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
                                }}
                                onMouseLeave={(e) => {
                                    if (!isActive) e.currentTarget.style.backgroundColor = 'transparent';
                                }}
                            >
                                {item.icon}
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.2)' }}>
                    <div style={{ fontSize: '0.9rem', marginBottom: '0.5rem', color: '#e2e8f0' }}>Role: Super Admin</div>
                    <button style={{
                        background: 'rgba(255, 255, 255, 0.2)',
                        border: '1px solid rgba(255,255,255,0.3)',
                        color: 'white',
                        padding: '0.6rem 1rem',
                        borderRadius: '0.35rem',
                        fontSize: '0.85rem',
                        cursor: 'pointer',
                        width: '100%',
                        fontWeight: '600',
                        transition: 'all 0.2s'
                    }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.3)' }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)' }}
                        onClick={() => window.location.href = '/login'}>Logout</button>
                </div>
            </aside>

            {/* Main Content */}
            <main style={{ flex: 1, padding: '2rem', backgroundColor: '#f1f5f9' }}>
                <header style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '2rem'
                }}>
                    <h1 style={{ margin: 0, color: '#1e293b' }}>
                        {navItems.find(i => i.path === location.pathname)?.label || 'Administration'}
                    </h1>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <Link to="/admin/logs" className="btn" style={{
                            backgroundColor: 'white',
                            border: '1px solid #e2e8f0',
                            borderRadius: '6px',
                            padding: '0.4rem 1rem',
                            textDecoration: 'none',
                            color: '#2563eb', // Blue text for Logs
                            fontWeight: '600',
                            transition: 'all 0.2s',
                            boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                        }}
                            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#f8fafc' }}
                            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'white' }}>
                            Logs
                        </Link>
                        <Link to="/admin/settings" className="btn" style={{
                            backgroundColor: 'white',
                            border: '1px solid #e2e8f0',
                            borderRadius: '6px',
                            padding: '0.4rem 1rem',
                            textDecoration: 'none',
                            color: '#2563eb', // Blue text for Settings
                            fontWeight: '600',
                            transition: 'all 0.2s',
                            boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                        }}
                            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#f8fafc' }}
                            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'white' }}>
                            Settings
                        </Link>
                    </div>
                </header>
                <div>
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default AdminLayout;
