import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';

const Layout = () => {
    const location = useLocation();

    const navItems = [
        { path: '/app', label: 'Dashboard' },
        { path: '/app/clients', label: 'Clients' },
        { path: '/app/interventions', label: 'Interventions' },
        { path: '/app/inventory', label: 'Inventory' },
        { path: '/app/contracts', label: 'Contracts' },
        { path: '/app/technicians', label: 'Technicians' },
        { path: '/app/billing', label: 'Billing' },
        { path: '/app/admin', label: 'Admin' },
    ];

    return (
        <div style={{ display: 'flex', minHeight: '100vh' }}>
            {/* Sidebar */}
            <aside style={{
                width: '250px',
                backgroundColor: 'var(--primary-dark)',
                color: 'white',
                padding: '1.5rem',
                display: 'flex',
                flexDirection: 'column'
            }}>
                <div style={{ marginBottom: '2rem' }}>
                    <h2 style={{ color: 'white', margin: 0 }}>CoolingSys</h2>
                    <span style={{ fontSize: '0.8rem', opacity: 0.8 }}>Manager Portal</span>
                </div>

                <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {navItems.map(item => {
                        const isActive = location.pathname === item.path;
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                style={{
                                    padding: '0.75rem 1rem',
                                    borderRadius: 'var(--radius-md)',
                                    backgroundColor: isActive ? 'rgba(255,255,255,0.1)' : 'transparent',
                                    color: 'white',
                                    textDecoration: 'none',
                                    fontWeight: isActive ? 600 : 400
                                }}
                            >
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                    <div style={{ fontSize: '0.9rem' }}>User: Admin</div>
                    <button style={{
                        background: 'transparent',
                        border: 'none',
                        color: 'rgba(255,255,255,0.7)',
                        padding: 0,
                        marginTop: '0.5rem',
                        fontSize: '0.8rem',
                        cursor: 'pointer'
                    }} onClick={() => { localStorage.removeItem('user'); window.location.href = '/login'; }}>Logout</button>
                </div>
            </aside>

            {/* Main Content */}
            <main style={{ flex: 1, padding: '2rem', backgroundColor: 'var(--background)' }}>
                <Header title={navItems.find(i => i.path === location.pathname)?.label || 'Dashboard'} />
                <div style={{ marginTop: '2rem' }}>
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

const Header = ({ title }) => (
    <header style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '1rem'
    }}>
        <h1 style={{ margin: 0, color: 'var(--text)' }}>{title}</h1>
        <div style={{ display: 'flex', gap: '1rem' }}>
            <button className="btn btn-outline">Notifications</button>
            <button className="btn btn-primary">+ New Action</button>
        </div>
    </header>
);

export default Layout;
