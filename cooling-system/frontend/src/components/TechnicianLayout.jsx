import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Wrench, User, LogOut, Moon, Sun, Globe, FileText } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';

const TechnicianLayout = () => {
    const location = useLocation();
    const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
    const { theme, toggleTheme } = useTheme();
    const { language, toggleLanguage, t } = useLanguage();

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 768);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const navItems = [
        { path: '/technician', label: t('nav.dashboard'), icon: <LayoutDashboard size={20} /> },
        { path: '/technician/job', label: t('nav.interventions'), icon: <Wrench size={20} /> },
        { path: '/technician/report', label: 'Reports', icon: <FileText size={20} /> },
        { path: '/technician/profile', label: t('nav.settings'), icon: <User size={20} /> },
    ];

    const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')) || { fullName: 'Technician', username: 'Tech' });

    useEffect(() => {
        const handleUserUpdate = () => {
            setUser(JSON.parse(localStorage.getItem('user')) || { fullName: 'Technician', username: 'Tech' });
        };
        window.addEventListener('user-updated', handleUserUpdate);
        return () => window.removeEventListener('user-updated', handleUserUpdate);
    }, []);

    const getInitials = (name) => name ? name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2) : 'T';

    return (
        <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', minHeight: '100vh', backgroundColor: 'var(--color-bg-app)' }}>

            {/* Desktop Sidebar */}
            {!isMobile && (
                <aside style={{
                    width: '250px',
                    background: 'linear-gradient(to bottom, #11b19a, #1a5ac3)',
                    color: 'white',
                    padding: '1.5rem',
                    display: 'flex',
                    flexDirection: 'column',
                    position: 'sticky',
                    top: 0,
                    height: '100vh',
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
                                border: '2px solid #f59e0b'
                            }}>
                                <img src={user.avatar} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            </div>
                        ) : (
                            <div style={{
                                width: '42px',
                                height: '42px',
                                borderRadius: '50%',
                                background: 'linear-gradient(135deg, #f59e0b, #d97706)', // Amber for Tech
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
                            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Technician</div>
                        </div>
                    </div>

                    <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
                        {navItems.map(item => {
                            const isActive = item.path === '/technician'
                                ? location.pathname === '/technician'
                                : location.pathname.startsWith(item.path);
                            return (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    style={{
                                        padding: '0.75rem 1rem',
                                        borderRadius: '0.5rem',
                                        backgroundColor: isActive ? 'rgba(255, 255, 255, 0.2)' : 'transparent',
                                        color: 'white',
                                        textDecoration: 'none',
                                        fontWeight: isActive ? 600 : 400,
                                        borderLeft: isActive ? '4px solid #ffffff' : '4px solid transparent',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '0.75rem',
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
                                    <span>{item.label}</span>
                                </Link>
                            );
                        })}
                    </nav>

                    <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.2)' }}>
                        <button
                            onClick={() => { localStorage.removeItem('user'); window.location.href = '/login'; }}
                            style={{
                                background: 'rgba(255, 255, 255, 0.2)',
                                border: '1px solid rgba(255,255,255,0.3)',
                                color: 'white',
                                padding: '0.6rem 1rem',
                                borderRadius: '0.35rem',
                                fontSize: '0.85rem',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '0.5rem',
                                width: '100%',
                                fontWeight: '600',
                                transition: 'all 0.2s'
                            }}
                            onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.3)' }}
                            onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)' }}
                        >
                            <LogOut size={16} /> Sign Out
                        </button>
                    </div>
                </aside>
            )}

            {/* Mobile Top Bar */}
            {isMobile && (
                <header style={{
                    backgroundColor: 'var(--color-surface)',
                    color: 'var(--color-text-main)',
                    padding: '1rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    borderBottom: '1px solid var(--color-border)',
                    position: 'sticky',
                    top: 0,
                    zIndex: 50
                }}>
                    <div style={{ fontWeight: 'bold', fontSize: '1.2rem' }}>TechPortal</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <button onClick={toggleLanguage} style={{ background: 'transparent', border: 'none', color: 'var(--color-text-main)', display: 'flex', alignItems: 'center' }}><Globe size={20} /></button>
                        <button onClick={toggleTheme} style={{ background: 'transparent', border: 'none', color: 'var(--color-text-main)', display: 'flex', alignItems: 'center' }}>{theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}</button>
                        <button
                            onClick={() => { localStorage.removeItem('user'); window.location.href = '/login'; }}
                            style={{
                                background: 'transparent',
                                border: '1px solid var(--color-border)',
                                color: 'var(--color-text-main)',
                                padding: '0.25rem 0.5rem',
                                borderRadius: '4px',
                                fontSize: '0.8rem',
                                cursor: 'pointer'
                            }}
                        >
                            Logout
                        </button>
                    </div>
                </header>
            )}

            {/* Main Content */}
            <main style={{ flex: 1, padding: isMobile ? '1rem' : '2rem', paddingBottom: isMobile ? '80px' : '2rem', display: 'flex', flexDirection: 'column' }}>
                {!isMobile && (
                    <div className="no-print" style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginBottom: '1.5rem' }}>
                        <button onClick={toggleLanguage} className="btn" style={{
                            backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: '6px',
                            padding: '0.3rem 0.8rem', color: 'var(--color-text-main)', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer'
                        }}>
                            <Globe size={18} /> {language.toUpperCase()}
                        </button>
                        <button onClick={toggleTheme} className="btn" style={{
                            backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: '6px',
                            padding: '0.3rem 0.8rem', color: 'var(--color-text-main)', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer'
                        }}>
                            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
                        </button>
                    </div>
                )}
                <div style={{ flex: 1 }}>
                    <Outlet />
                </div>
            </main>

            {/* Mobile Bottom Nav */}
            {isMobile && (
                <nav style={{
                    position: 'fixed',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    backgroundColor: 'var(--color-surface)',
                    borderTop: '1px solid var(--color-border)',
                    display: 'flex',
                    justifyContent: 'space-around',
                    padding: '0.75rem 0',
                    boxShadow: 'var(--shadow-sm)',
                    zIndex: 50
                }}>
                    {navItems.map(item => {
                        const isActive = item.path === '/technician'
                            ? location.pathname === '/technician'
                            : location.pathname.startsWith(item.path);

                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                style={{
                                    textDecoration: 'none',
                                    color: isActive ? '#10b981' : 'var(--color-text-muted)',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    gap: '0.25rem',
                                    fontSize: '0.8rem',
                                    fontWeight: isActive ? '600' : '400'
                                }}
                            >
                                <span style={{ fontSize: '1.5rem', lineHeight: 1 }}>{item.icon}</span>
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>
            )}
        </div>
    );
};

export default TechnicianLayout;
