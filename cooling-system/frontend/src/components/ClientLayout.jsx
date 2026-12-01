import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Wrench, CalendarCheck, FileText, CircleDollarSign, User, LogOut, Moon, Sun, Globe, Menu, X } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';

const ClientLayout = () => {
    const navigate = useNavigate();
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

    // Close mobile drawer when route changes
    useEffect(() => {
        setMobileMenuOpen(false);
    }, [location.pathname]);

    // Retrieve user from localStorage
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
            : 'CL';
    };

    const navItems = [
        { path: '/client', label: t('nav.dashboard') || 'Dashboard', icon: <LayoutDashboard size={20} /> },
        { path: '/client/services', label: t('nav.services') || 'Services', icon: <Wrench size={20} /> },
        { path: '/client/bookings', label: t('nav.interventions') || 'Bookings', icon: <CalendarCheck size={20} /> },
        { path: '/client/contracts', label: t('nav.contracts') || 'Contracts', icon: <FileText size={20} /> },
        { path: '/client/billing', label: t('nav.billing') || 'Billing', icon: <CircleDollarSign size={20} /> },
        { path: '/client/profile', label: t('nav.settings') || 'Profile', icon: <User size={20} /> },
    ];

    const sidebarContent = (
        <>
            {/* Profile Section */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem', paddingBottom: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.2)' }}>
                <div style={{
                    width: '46px',
                    height: '46px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #10b981, #8b5cf6)',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    color: 'white',
                    fontWeight: 'bold',
                    fontSize: '1.1rem',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                    flexShrink: 0
                }}>
                    {getInitials(user.fullName || user.username)}
                </div>
                <div style={{ overflow: 'hidden' }}>
                    <div style={{ fontWeight: '600', color: 'white', fontSize: '0.95rem', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                        {user.fullName || user.username}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.85)' }}>Client Portal</div>
                </div>
            </div>

            {/* Menu Items */}
            <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem', overflowY: 'auto' }}>
                {navItems.map(item => {
                    const isActive = location.pathname === item.path || (item.path !== '/client' && location.pathname.startsWith(item.path));
                    return (
                        <Link
                            key={item.path}
                            to={item.path}
                            style={{ textDecoration: 'none' }}
                            onClick={() => setMobileMenuOpen(false)}
                        >
                            <MenuItem
                                icon={item.icon}
                                label={item.label}
                                active={isActive}
                            />
                        </Link>
                    );
                })}
            </nav>

            {/* Logout */}
            <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.2)' }}>
                <button style={{
                    background: 'rgba(255, 255, 255, 0.2)',
                    border: '1px solid rgba(255,255,255,0.3)',
                    color: 'white',
                    padding: '0.65rem 1rem',
                    borderRadius: '0.5rem',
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
        </>
    );

    return (
        <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', minHeight: '100vh', height: isMobile ? 'auto' : '100vh', fontFamily: "'Inter', 'Segoe UI', sans-serif", backgroundColor: 'var(--color-bg-app)' }}>

            {/* Desktop Sidebar */}
            {!isMobile && (
                <aside style={{
                    width: '250px',
                    background: 'linear-gradient(to bottom, #11b19a, #1a5ac3)',
                    color: 'white',
                    display: 'flex',
                    flexDirection: 'column',
                    padding: '1.5rem',
                    boxShadow: '4px 0 24px rgba(0,0,0,0.1)',
                    zIndex: 10,
                    height: '100vh',
                    position: 'sticky',
                    top: 0
                }}>
                    {sidebarContent}
                </aside>
            )}

            {/* Mobile Top Header */}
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
                    zIndex: 40,
                    boxShadow: 'var(--shadow-xs)'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <button
                            onClick={() => setMobileMenuOpen(true)}
                            style={{
                                background: 'transparent',
                                border: 'none',
                                color: 'var(--color-text-main)',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                padding: '0.25rem'
                            }}
                            aria-label="Open menu"
                        >
                            <Menu size={24} />
                        </button>
                        <span style={{ fontWeight: '700', fontSize: '1.1rem', color: 'var(--color-primary)' }}>Client Portal</span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <button onClick={toggleLanguage} style={{
                            background: 'transparent',
                            border: '1px solid var(--color-border)',
                            borderRadius: '6px',
                            color: 'var(--color-text-main)',
                            padding: '0.3rem 0.6rem',
                            fontSize: '0.8rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.25rem',
                            cursor: 'pointer'
                        }}>
                            <Globe size={16} /> {language.toUpperCase()}
                        </button>
                        <button onClick={toggleTheme} style={{
                            background: 'transparent',
                            border: '1px solid var(--color-border)',
                            borderRadius: '6px',
                            color: 'var(--color-text-main)',
                            padding: '0.3rem 0.5rem',
                            display: 'flex',
                            alignItems: 'center',
                            cursor: 'pointer'
                        }}>
                            {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
                        </button>
                    </div>
                </header>
            )}

            {/* Mobile Slide-out Drawer */}
            {isMobile && mobileMenuOpen && (
                <div style={{
                    position: 'fixed',
                    inset: 0,
                    backgroundColor: 'rgba(0, 0, 0, 0.5)',
                    zIndex: 100,
                    display: 'flex'
                }} onClick={() => setMobileMenuOpen(false)}>
                    <div
                        style={{
                            width: '270px',
                            maxWidth: '85vw',
                            height: '100%',
                            background: 'linear-gradient(to bottom, #11b19a, #1a5ac3)',
                            color: 'white',
                            padding: '1.5rem',
                            display: 'flex',
                            flexDirection: 'column',
                            boxShadow: '4px 0 24px rgba(0,0,0,0.25)',
                            position: 'relative'
                        }}
                        onClick={e => e.stopPropagation()}
                    >
                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '0.5rem' }}>
                            <button
                                onClick={() => setMobileMenuOpen(false)}
                                style={{
                                    background: 'rgba(255,255,255,0.2)',
                                    border: 'none',
                                    borderRadius: '50%',
                                    width: '32px',
                                    height: '32px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: 'white',
                                    cursor: 'pointer'
                                }}
                            >
                                <X size={18} />
                            </button>
                        </div>
                        {sidebarContent}
                    </div>
                </div>
            )}

            {/* Main Content */}
            <div style={{
                flex: 1,
                padding: isMobile ? '1rem' : '2.5rem',
                paddingBottom: isMobile ? '85px' : '2.5rem',
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                minWidth: 0
            }}>
                {!isMobile && (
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
                )}
                <div style={{ flex: 1, minWidth: 0 }}>
                    <Outlet context={{ user }} />
                </div>
            </div>

            {/* Mobile Bottom Navigation */}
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
                    padding: '0.5rem 0',
                    paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))',
                    boxShadow: 'var(--shadow-md)',
                    zIndex: 50
                }}>
                    {navItems.map(item => {
                        const isActive = location.pathname === item.path || (item.path !== '/client' && location.pathname.startsWith(item.path));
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
                                    gap: '0.2rem',
                                    fontSize: '0.7rem',
                                    fontWeight: isActive ? '600' : '400',
                                    flex: 1
                                }}
                            >
                                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    {React.cloneElement(item.icon, { size: 19 })}
                                </span>
                                <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '56px' }}>
                                    {item.label}
                                </span>
                            </Link>
                        );
                    })}
                </nav>
            )}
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
