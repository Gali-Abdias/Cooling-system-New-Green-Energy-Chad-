import React from 'react';
import { useNavigate } from 'react-router-dom';
import logo from '../assets/logo.png';
import { Globe, Moon, Sun } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';

const LandingPage = () => {
    const navigate = useNavigate();
    const { language, toggleLanguage, t } = useLanguage();
    const { theme, toggleTheme } = useTheme();

    return (
        <div style={{ fontFamily: 'var(--font-sans)', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            {/* Navigation Bar */}
            <nav style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '1.5rem 2rem',
                backgroundColor: 'var(--color-surface)',
                boxShadow: '0 2px 10px rgba(0,0,0,0.05)'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <img src={logo} alt="New Green Energy Chad Logo" style={{ height: '50px' }} />
                    <span style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--primary-dark)' }}>
                        New Green Energy Chad
                    </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                    <a href="#" style={{ color: 'var(--color-text-main)', fontWeight: '500' }}>{t('landing_page.home')}</a>
                    <a href="#features" style={{ color: 'var(--color-text-main)', fontWeight: '500' }}>{t('landing_page.services')}</a>
                    <a href="#about" style={{ color: 'var(--color-text-main)', fontWeight: '500' }}>{t('landing_page.about_us')}</a>
                    <a href="#contact" style={{ color: 'var(--color-text-main)', fontWeight: '500' }}>{t('landing_page.contact')}</a>
                    
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginLeft: '1rem' }}>
                        <button onClick={toggleLanguage} style={{
                            background: 'transparent', border: '1px solid var(--color-border)', borderRadius: '6px',
                            padding: '0.4rem 0.8rem', color: 'var(--color-text-main)', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer'
                        }}>
                            <Globe size={18} /> {language.toUpperCase()}
                        </button>
                        <button onClick={toggleTheme} style={{
                            background: 'transparent', border: '1px solid var(--color-border)', borderRadius: '6px',
                            padding: '0.4rem 0.8rem', color: 'var(--color-text-main)', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer'
                        }}>
                            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
                        </button>
                    </div>
                    <button
                        onClick={() => navigate('/login')}
                        className="btn btn-primary"
                        style={{ borderRadius: '2rem', padding: '0.6rem 1.5rem' }}
                    >
                        {t('landing_page.login_portal')}
                    </button>
                </div>
            </nav>

            {/* Hero Section */}
            <header style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '4rem 2rem',
                background: 'linear-gradient(180deg, #d1fae5 0%, #ffffff 100%)',
                position: 'relative',
                overflow: 'hidden'
            }}>
                <div className="container" style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '8rem',
                    alignItems: 'center',
                    zIndex: 1,
                    width: '100%',
                    maxWidth: '95%',
                    margin: '0 auto',
                    padding: '2rem 4rem'
                }}>

                    {/* Left Side: Brand Identity (Logo + Name) */}
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '1.5rem',
                        padding: '2rem',
                    }}>
                        <img src={logo} alt="New Green Energy Chad Logo" style={{
                            width: '120px',
                            height: 'auto',
                            filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.1))',
                            mixBlendMode: 'multiply'
                        }} />
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span style={{
                                fontSize: '2.5rem',
                                fontWeight: '800',
                                color: 'var(--slate-800)',
                                lineHeight: '1.1'
                            }}>
                                New Green Energy Chad
                            </span>
                        </div>
                    </div>

                    {/* Right Side: Hero Content (Headline + Actions) */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', paddingLeft: '2rem' }}>
                        <div>
                            <h1 style={{
                                fontSize: '3rem',
                                lineHeight: '1.1',
                                fontWeight: '700',
                                marginBottom: '1rem',
                                color: 'var(--color-primary)', /* Dark mode compatible replacement for primary-600 */
                            }}>
                                {t('landing_page.headline_pt1')} <br /> {t('landing_page.headline_pt2')}
                            </h1>
                            <h2 style={{
                                fontSize: '2rem',
                                fontWeight: '800',
                                color: 'var(--color-text-main)', /* Make sure subtitle relies on theme */
                                margin: 0,
                                marginBottom: '1rem'
                            }}>
                                {t('landing_page.subheadline')}
                            </h2>
                        </div>

                        <p style={{ fontSize: '1.125rem', color: 'var(--color-text-muted)', marginBottom: '1rem', lineHeight: '1.6' }}>
                            {t('landing_page.description')}
                        </p>

                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <button
                                onClick={() => navigate('/login')}
                                className="btn btn-primary"
                                style={{
                                    padding: '0.875rem 2.5rem',
                                    fontSize: '1rem',
                                    borderRadius: '50px',
                                    fontWeight: '600'
                                }}
                            >
                                {t('landing_page.get_started')}
                            </button>
                            <button
                                className="btn"
                                style={{
                                    padding: '0.875rem 2.5rem',
                                    fontSize: '1rem',
                                    borderRadius: '50px',
                                    fontWeight: '600',
                                    backgroundColor: '#4b5563',
                                    color: 'white',
                                    borderColor: '#4b5563',
                                    border: 'none',
                                    cursor: 'pointer'
                                }}
                            >
                                {t('landing_page.see_demo')}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Decorative Wave at the bottom */}
                <div style={{ position: 'absolute', bottom: 0, left: 0, width: '100%', lineHeight: 0 }}>
                    <svg viewBox="0 0 1440 320" xmlns="http://www.w3.org/2000/svg">
                        <path fill="var(--primary-light)" fillOpacity="0.2" d="M0,192L48,197.3C96,203,192,213,288,229.3C384,245,480,267,576,250.7C672,235,768,181,864,181.3C960,181,1056,235,1152,234.7C1248,235,1344,181,1392,154.7L1440,128L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"></path>
                    </svg>
                </div>
            </header >
        </div >
    );
};

export default LandingPage;
