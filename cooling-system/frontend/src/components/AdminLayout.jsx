import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Wrench, Users, HardHat, FileText, CircleDollarSign, ShieldCheck, User, Moon, Sun, Globe, Menu, X } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';

const AdminLayout = () => {
    const location = useLocation();
    const { theme, toggleTheme } = useTheme();
    const { language, toggleLanguage, t } = useLanguage();
    const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 768);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    useEffect(() => {
        setMobileMenuOpen(false);
    }, [location.pathname]);

    const navItems = [
        { path: '/admin', label: t('nav.dashboard') || 'Dashboard', icon: <LayoutDashboard size={20} /> },
        { path: '/admin/services', label: t('nav.services') || 'Services', icon: <Wrench size={20} /> },
        { path: '/admin/clients', label: t('nav.clients') || 'Clients', icon: <Users size={20} /> },
        { path: '/admin/technicians', label: t('nav.technicians') || 'Technicians', icon: <HardHat size={20} /> },
        { path: '/admin/contracts', label: t('nav.contracts') || 'Contracts', icon: <FileText size={20} /> },
        { path: '/admin/finance', label: t('nav.finance') || 'Finance', icon: <CircleDollarSign size={20} /> },
        { path: '/admin/management', label: 'System Admin', icon: <ShieldCheck size={20} /> },
        { path: '/admin/profile', label: 'Profile', icon: <User size={20} /> },
    ];

    const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')) || { fullName: 'Admin', username: 'Admin' });

    useEffect(() => {
        const handleUserUpdate = () => {
            setUser(JSON.parse(localStorage.getItem('user')) || { fullName: 'Admin', username: 'Admin' });
        };
        window.addEventListener('user-updated', handleUserUpdate);
        return () => window.removeEventListener('user-updated', handleUserUpdate);
    }, []);

    const getInitials = (name) => name ? name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2) : 'A';

    const sidebarBody = (
        <>
            {/* Profile Section */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem', paddingBottom: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.2)' }}>
                {user.avatar ? (
                    <div style={{
                        width: '46px',
                        height: '46px',
                        borderRadius: '50%',
                        overflow: 'hidden',
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                        border: '2px solid #ef4444',
                        flexShrink: 0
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
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                        flexShrink: 0
                    }}>
                        {getInitials(user.fullName || user.username)}
                    </div>
                )}
                <div style={{ overflow: 'hidden' }}>
                    <div style={{ fontWeight: '600', color: 'white', fontSize: '0.95rem', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>{user.fullName || user.username}</div>
                    <div style={{ fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.85)' }}>Administrator</div>
                </div>
            </div>

            <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1, overflowY: 'auto' }}>
                {navItems.map(item => {
                    const isActive = location.pathname === item.path || (item.path !== '/admin' && location.pathname.startsWith(item.path));
                    return (
                        <Link
                            key={item.path}
                            to={item.path}
                            onClick={() => setMobileMenuOpen(false)}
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
                        >
                            {item.icon}
                            {item.label}
                        </Link>
                    );
                })}
            </nav>

            <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.2)' }}>
                <div style={{ fontSize: '0.9rem', marginBottom: '0.5rem', color: 'var(--color-border)' }}>Role: Super Admin</div>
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
                    onClick={() => { localStorage.removeItem('user'); window.location.href = '/login'; }}>Logout</button>
            </div>
        </>
    );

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
                    boxShadow: '4px 0 24px rgba(0,0,0,0.1)',
                    height: '100vh',
                    position: 'sticky',
                    top: 0
                }}>
                    {sidebarBody}
                </aside>
            )}

            {/* Mobile Header */}
            {isMobile && (
                <header style={{
                    backgroundColor: 'var(--color-surface)',
                    color: 'var(--color-text-main)',
                    padding: '0.875rem 1.25rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    borderBottom: '1px solid var(--color-border)',
                    position: 'sticky',
                    top: 0,
                    zIndex: 40
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <button
                            onClick={() => setMobileMenuOpen(true)}
                            style={{ background: 'transparent', border: 'none', color: 'var(--color-text-main)', cursor: 'pointer', padding: '0.25rem' }}
                        >
                            <Menu size={24} />
                        </button>
                        <span style={{ fontWeight: '700', fontSize: '1.1rem', color: 'var(--color-primary)' }}>AdminPortal</span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <button onClick={toggleLanguage} style={{
                            background: 'transparent', border: '1px solid var(--color-border)', borderRadius: '6px',
                            color: 'var(--color-text-main)', padding: '0.3rem 0.6rem', fontSize: '0.8rem', cursor: 'pointer'
                        }}>
                            <Globe size={16} /> {language.toUpperCase()}
                        </button>
                        <button onClick={toggleTheme} style={{
                            background: 'transparent', border: '1px solid var(--color-border)', borderRadius: '6px',
                            color: 'var(--color-text-main)', padding: '0.3rem 0.5rem', cursor: 'pointer'
                        }}>
                            {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
                        </button>
                    </div>
                </header>
            )}

            {/* Mobile Drawer */}
            {isMobile && mobileMenuOpen && (
                <div style={{
                    position: 'fixed', inset: 0, backgroundColor: 'rgba(0, 0, 0, 0.5)', zIndex: 100, display: 'flex'
                }} onClick={() => setMobileMenuOpen(false)}>
                    <div style={{
                        width: '270px', maxWidth: '85vw', height: '100%', background: 'linear-gradient(to bottom, #11b19a, #1a5ac3)',
                        color: 'white', padding: '1.5rem', display: 'flex', flexDirection: 'column', boxShadow: '4px 0 24px rgba(0,0,0,0.25)'
                    }} onClick={e => e.stopPropagation()}>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '0.5rem' }}>
                            <button onClick={() => setMobileMenuOpen(false)} style={{
                                background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: '50%',
                                width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', cursor: 'pointer'
                            }}>
                                <X size={18} />
                            </button>
                        </div>
                        {sidebarBody}
                    </div>
                </div>
            )}

            {/* Main Content */}
            <main style={{ flex: 1, padding: isMobile ? '1rem' : '2rem', backgroundColor: 'var(--color-bg-app)', minWidth: 0 }}>
                {!isMobile && (
                    <header style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '2rem'
                    }}>
                        <h1 style={{ margin: 0, color: 'var(--color-text-main)' }}>
                            {navItems.find(i => i.path === location.pathname)?.label || 'Administration'}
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
                            
                            <Link to="/admin/logs" className="btn" style={{
                                backgroundColor: 'var(--color-surface)',
                                border: '1px solid var(--color-border)',
                                borderRadius: '6px',
                                padding: '0.4rem 1rem',
                                textDecoration: 'none',
                                color: 'var(--color-primary)',
                                fontWeight: '600',
                                transition: 'all 0.2s',
                                boxShadow: 'var(--shadow-xs)'
                            }}>
                                {t('nav.logs')}
                            </Link>
                            <Link to="/admin/settings" className="btn" style={{
                                backgroundColor: 'var(--color-surface)',
                                border: '1px solid var(--color-border)',
                                borderRadius: '6px',
                                padding: '0.4rem 1rem',
                                textDecoration: 'none',
                                color: 'var(--color-primary)',
                                fontWeight: '600',
                                transition: 'all 0.2s',
                                boxShadow: 'var(--shadow-xs)'
                            }}>
                                {t('nav.settings')}
                            </Link>
                        </div>
                    </header>
                )}
                <div style={{ minWidth: 0 }}>
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default AdminLayout;
