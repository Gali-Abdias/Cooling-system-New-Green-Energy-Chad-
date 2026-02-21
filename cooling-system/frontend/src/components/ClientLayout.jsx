import React from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';

// Icons (Using SVGs) - Reused from ClientDashboard for consistency
const DashboardIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>;
const EquipmentIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"></path></svg>;
const RequestIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="12" y1="18" x2="12" y2="12"></line><line x1="9" y1="15" x2="15" y2="15"></line></svg>;
const ContractIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>;
const BillingIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect><line x1="1" y1="10" x2="23" y2="10"></line></svg>;
const ProfileIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>;
const LogoutIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>;

const ClientLayout = () => {
    const navigate = useNavigate();
    const location = useLocation();
    // In a real app, user might be in context, but here we can try to get it from location state or default
    // Retrieve user from localStorage since location.state is erased on hard reload
    let parsedUser = { fullName: 'Client User', username: 'Guest' };
    try {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            parsedUser = JSON.parse(storedUser);
        }
    } catch (e) {
        console.error("Failed to parse user from localStorage", e);
    }
    const user = parsedUser;

    const getInitials = (name) => {
        return name
            ? name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2)
            : 'JD';
    };

    const navItems = [
        { path: '/client', label: 'Dashboard', icon: <DashboardIcon /> },
        { path: '/client/services', label: 'Services Catalogue', icon: <RequestIcon /> },
        { path: '/client/bookings', label: 'My Services', icon: <EquipmentIcon /> }, // Renamed from Equipment
        { path: '/client/contracts', label: 'Maintenance Contracts', icon: <ContractIcon /> },
        { path: '/client/billing', label: 'Billing & Invoices', icon: <BillingIcon /> },
        { path: '/client/profile', label: 'Profile Settings', icon: <ProfileIcon /> },
    ];

    return (
        <div style={{ display: 'flex', height: '100vh', fontFamily: "'Inter', 'Segoe UI', sans-serif", backgroundColor: '#f3f4f6' }}>

            {/* Sidebar */}
            <div style={{
                width: '260px',
                backgroundColor: '#0f172a', // Slate 900
                color: '#e2e8f0', // Slate 200
                display: 'flex',
                flexDirection: 'column',
                padding: '1.5rem',
                boxShadow: '4px 0 24px rgba(0,0,0,0.1)',
                zIndex: 10
            }}>
                {/* Profile Section */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '3rem', paddingBottom: '1.5rem', borderBottom: '1px solid #1e293b' }}>
                    <div style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        color: 'white',
                        fontWeight: 'bold',
                        fontSize: '1.2rem',
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                    }}>
                        {getInitials(user.fullName || user.username)}
                    </div>
                    <div>
                        <div style={{ fontWeight: '600', color: 'white' }}>{user.fullName || user.username}</div>
                        <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Premium Client</div>
                    </div>
                </div>

                {/* Menu Items */}
                <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {navItems.map(item => {
                        const isActive = location.pathname === item.path || (item.path !== '/client' && location.pathname.startsWith(item.path));
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                style={{ textDecoration: 'none' }}
                            >
                                <MenuItem
                                    icon={item.icon}
                                    label={item.label}
                                    active={isActive}
                                />
                            </Link>
                        )
                    })}
                </nav>

                {/* Logout */}
                <div
                    onClick={() => navigate('/login')}
                    className="sidebar-link"
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                        padding: '0.75rem 1rem',
                        cursor: 'pointer',
                        color: '#cbd5e1',
                        marginTop: 'auto',
                        borderRadius: '8px',
                        transition: 'all 0.2s'
                    }}
                >
                    <LogoutIcon />
                    <span style={{ fontSize: '0.95rem' }}>Sign Out</span>
                </div>
            </div>

            {/* Main Content */}
            <div style={{ flex: 1, padding: '2.5rem', overflowY: 'auto' }}>
                <Outlet context={{ user }} />
            </div>
        </div>
    );
};

const MenuItem = ({ icon, label, active }) => (
    <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        padding: '0.75rem 1rem',
        cursor: 'pointer',
        backgroundColor: active ? '#1e293b' : 'transparent',
        color: active ? '#38bdf8' : '#cbd5e1',
        borderRadius: '8px',
        transition: 'all 0.2s ease',
        borderLeft: active ? '3px solid #38bdf8' : '3px solid transparent'
    }}>
        <div style={{ opacity: active ? 1 : 0.7 }}>{icon}</div>
        <span style={{ fontSize: '0.95rem', fontWeight: active ? '600' : '400' }}>{label}</span>
    </div>
);

export default ClientLayout;
