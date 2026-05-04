import React from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Wrench, CalendarCheck, FileText, CircleDollarSign, User, LogOut, Moon, Sun, Globe } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';

const ClientLayout = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { theme, toggleTheme } = useTheme();
    const { language, toggleLanguage, t } = useLanguage();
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
        { path: '/client', label: t('nav.dashboard'), icon: <LayoutDashboard size={20} /> },
        { path: '/client/services', label: t('nav.services'), icon: <Wrench size={20} /> },
        { path: '/client/bookings', label: t('nav.interventions'), icon: <CalendarCheck size={20} /> },
        { path: '/client/contracts', label: t('nav.contracts'), icon: <FileText size={20} /> },
        { path: '/client/billing', label: t('nav.billing'), icon: <CircleDollarSign size={20} /> },
        { path: '/client/profile', label: t('nav.settings'), icon: <User size={20} /> },
    ];

    return (
        <div style={{ display: 'flex', height: '100vh', fontFamily: "'Inter', 'Segoe UI', sans-serif", backgroundColor: 'var(--color-bg-app)' }}>

            {/* Sidebar */}
            <div style={{
                width: '250px',
                background: 'linear-gradient(to bottom, #11b19a, #1a5ac3)',
                color: 'white',
                display: 'flex',
                flexDirection: 'column',
                padding: '1.5rem',
                boxShadow: '4px 0 24px rgba(0,0,0,0.1)',
                zIndex: 10
            }}>
                {/* Profile Section */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '3rem', paddingBottom: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.2)' }}>
                    <div style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #10b981, #8b5cf6)',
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
                        <div style={{ fontWeight: '600', color: 'white', fontSize: '0.95rem' }}>{user.fullName || user.username}</div>
                        <div style={{ fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.85)' }}>Premium Client</div>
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
                <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.2)' }}>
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
                        transition: 'all 0.2s',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.5rem'
                    }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.3)' }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)' }}
                        onClick={() => { localStorage.removeItem('user'); navigate('/login'); }}>
                        <LogOut size={16} /> Sign Out
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <div style={{ flex: 1, padding: '2.5rem', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginBottom: '1.5rem' }}>
                    <button onClick={toggleLanguage} className="btn" style={{
                        backgroundColor: 'var(--color-surface)',
                        border: '1px solid var(--color-border)',
                        borderRadius: '6px',
                        padding: '0.4rem 1rem',
                        color: 'var(--color-text-main)',
                        fontWeight: '600',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        cursor: 'pointer'
                    }}>
                        <Globe size={18} /> {language.toUpperCase()}
                    </button>
                    <button onClick={toggleTheme} className="btn" style={{
                        backgroundColor: 'var(--color-surface)',
                        border: '1px solid var(--color-border)',
                        borderRadius: '6px',
                        padding: '0.4rem 1rem',
                        color: 'var(--color-text-main)',
                        fontWeight: '600',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        cursor: 'pointer'
                    }}>
                        {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
                    </button>
                </div>
                <div style={{ flex: 1 }}>
                    <Outlet context={{ user }} />
                </div>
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
        backgroundColor: active ? 'rgba(255, 255, 255, 0.2)' : 'transparent',
        color: 'white',
        borderRadius: '8px',
        transition: 'all 0.2s',
        borderLeft: active ? '4px solid #ffffff' : '4px solid transparent',
        boxSizing: 'border-box'
    }}
        onMouseEnter={(e) => {
            if (!active) e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
        }}
        onMouseLeave={(e) => {
            if (!active) e.currentTarget.style.backgroundColor = 'transparent';
        }}>
        <div style={{ opacity: active ? 1 : 0.8 }}>{icon}</div>
        <span style={{ fontSize: '0.95rem', fontWeight: active ? '600' : '400' }}>{label}</span>
    </div>
);

export default ClientLayout;
