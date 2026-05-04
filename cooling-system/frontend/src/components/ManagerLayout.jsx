import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, HardHat, FileText, CircleDollarSign, User, Moon, Sun, Globe, ClipboardList } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';

const ManagerLayout = () => {
    const location = useLocation();
    const { theme, toggleTheme } = useTheme();
    const { language, toggleLanguage, t } = useLanguage();

    const navItems = [
        { path: '/manager', label: t('nav.dashboard'), icon: <LayoutDashboard size={20} /> },
        { path: '/manager/requests', label: t('nav.requests') || 'Service Requests', icon: <ClipboardList size={20} /> },
        { path: '/manager/clients', label: t('nav.clients'), icon: <Users size={20} /> },
        { path: '/manager/technicians', label: t('nav.technicians'), icon: <HardHat size={20} /> },
        { path: '/manager/contracts', label: t('nav.contracts'), icon: <FileText size={20} /> },
        { path: '/manager/billing', label: t('nav.billing'), icon: <CircleDollarSign size={20} /> },
        { path: '/manager/profile', label: t('nav.settings'), icon: <User size={20} /> },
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
                            border: '2px solid #10b981'
                        }}>
                            <img src={user.avatar} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        </div>
                    ) : (
                        <div style={{
                            width: '42px',
                            height: '42px',
                            borderRadius: '50%',
                            background: 'linear-gradient(135deg, #60a5fa, #10b981)',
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

                <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {navItems.map(item => {
                        const isActive = location.pathname === item.path || (item.path !== '/manager' && location.pathname.startsWith(item.path));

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

                {/* Reverted bottom section to just Role and Logout */}
                <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.2)' }}>
                    <div style={{ fontSize: '0.9rem', marginBottom: '0.5rem', color: 'var(--color-border)' }}>Role: Manager</div>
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
                        onClick={() => { localStorage.removeItem('user'); window.location.href = '/login'; }}>Sign Out</button>
                </div>
            </aside>

            {/* Main Content */}
            <main style={{ flex: 1, padding: '2rem', backgroundColor: 'var(--color-bg-app)' }}>
                <header style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '2rem'
                }}>
                    <h1 style={{ margin: 0, color: 'var(--color-text-main)' }}>
                        {navItems.find(i => i.path === location.pathname)?.label || 'Overview'}
                    </h1>
                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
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
                </header>
                <div style={{ marginTop: '1rem' }}>
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default ManagerLayout;
