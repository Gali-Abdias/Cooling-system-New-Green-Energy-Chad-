import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import logo from '../assets/logo.png';
import serviceInstallation from '../assets/service_installation.png';
import serviceRepair from '../assets/service_repair.png';
import serviceContract from '../assets/service_contract.png';
import serviceMaintenance from '../assets/service_maintenance.png';
import { Moon, Sun } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';

/* ─── Data ─── */
const SERVICES = [
    {
        img: serviceInstallation, icon: '🔧', accent: '#3b82f6',
        titleKey: 'services_section.installation.title',
        descKey: 'services_section.installation.desc',
        bestForKey: 'services_section.installation.best_for',
        fullKey: 'services_section.installation.full'
    },
    {
        img: serviceRepair, icon: '⚡', accent: '#ef4444',
        titleKey: 'services_section.repair.title',
        descKey: 'services_section.repair.desc',
        bestForKey: 'services_section.repair.best_for',
        fullKey: 'services_section.repair.full'
    },
    {
        img: serviceContract, icon: '📋', accent: '#8b5cf6',
        titleKey: 'services_section.contract.title',
        descKey: 'services_section.contract.desc',
        bestForKey: 'services_section.contract.best_for',
        fullKey: 'services_section.contract.full'
    },
    {
        img: serviceMaintenance, icon: '🌿', accent: '#10b981',
        titleKey: 'services_section.routine.title',
        descKey: 'services_section.routine.desc',
        bestForKey: 'services_section.routine.best_for',
        fullKey: 'services_section.routine.full'
    },
];

/* ─── Inject CSS Animations Once ─── */
const ABOUT_ANIM_STYLE = `
@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(30px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes fadeInLeft {
  from { opacity: 0; transform: translateX(-30px); }
  to   { opacity: 1; transform: translateX(0); }
}
@keyframes fadeIn {
  from { opacity: 0; }
  to   { opacity: 1; }
}
.anim-fade-up   { animation: fadeInUp   0.6s ease both; }
.anim-fade-left { animation: fadeInLeft 0.6s ease both; }
.anim-fade-in   { animation: fadeIn     0.6s ease both; }
.anim-d1 { animation-delay: 0.05s; }
.anim-d2 { animation-delay: 0.15s; }
.anim-d3 { animation-delay: 0.25s; }
.anim-d4 { animation-delay: 0.35s; }
.anim-d5 { animation-delay: 0.45s; }
`;

/* ─── Component ─── */
const LandingPage = () => {
    const navigate = useNavigate();
    const { language, toggleLanguage, t } = useLanguage();
    const { theme, toggleTheme } = useTheme();
    const [page, setPage] = useState('home');
    const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 768);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // Contact form state
    const [formData, setFormData] = useState({ name: '', email: '', phone: '', message: '' });
    const [isSending, setIsSending] = useState(false);
    const [sentStatus, setSentStatus] = useState(null);

    const handleFormChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSendMessage = (e) => {
        if (e) e.preventDefault();
        
        // Simple validation
        if (!formData.name || !formData.email || !formData.message) {
            alert(t('contact_section.form.validation_error'));
            return;
        }

        setIsSending(true);
        
        // Simulate API call
        setTimeout(() => {
            setIsSending(false);
            setSentStatus('success');
            setFormData({ name: '', email: '', phone: '', message: '' });
            
            // Clear success message after 5 seconds
            setTimeout(() => setSentStatus(null), 5000);
        }, 1500);
    };

    /* inject animation styles once */
    useEffect(() => {
        if (!document.getElementById('about-anim-style')) {
            const el = document.createElement('style');
            el.id = 'about-anim-style';
            el.textContent = ABOUT_ANIM_STYLE;
            document.head.appendChild(el);
        }
    }, []);

    const navLinks = [
        { key: 'home',    label: t('landing_page.home')     },
        { key: 'services',label: t('landing_page.services') },
        { key: 'about',   label: t('landing_page.about_us') },
        { key: 'contact', label: t('landing_page.contact')  },
    ];

    /* shared gradient for hero-style backgrounds */
    const heroBg = theme === 'dark'
        ? 'linear-gradient(180deg, #052e16 0%, var(--color-bg-app) 100%)'
        : 'linear-gradient(180deg, #d1fae5 0%, #ffffff 100%)';

    return (
        <div style={{ fontFamily: 'var(--font-sans)', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>

            {/* ── Nav ── */}
            <nav style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: isMobile ? '0.75rem 1rem' : '1rem 2rem',
                backgroundColor: 'var(--color-surface)',
                boxShadow: '0 2px 10px rgba(0,0,0,0.07)',
                position: 'sticky', top: 0, zIndex: 50,
                gap: '0.75rem'
            }}>
                {/* Brand */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }} onClick={() => setPage('home')}>
                    <img src={logo} alt="Logo" style={{ height: isMobile ? '32px' : '38px' }} />
                    <span style={{ fontSize: isMobile ? '0.95rem' : '1.1rem', fontWeight: '700', color: 'var(--color-primary)', whiteSpace: 'nowrap' }}>
                        New Green Energy Chad
                    </span>
                </div>

                {/* Center links */}
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.25rem',
                    order: isMobile ? 3 : 2,
                    width: isMobile ? '100%' : 'auto',
                    overflowX: isMobile ? 'auto' : 'visible',
                    paddingBottom: isMobile ? '0.25rem' : '0'
                }}>
                    {navLinks.map(link => (
                        <button key={link.key} onClick={() => setPage(link.key)} style={{
                            background: 'none', border: 'none', cursor: 'pointer',
                            padding: isMobile ? '0.4rem 0.65rem' : '0.5rem 1rem', borderRadius: '8px',
                            fontWeight: page === link.key ? '700' : '500',
                            fontSize: isMobile ? '0.85rem' : '0.95rem',
                            color: page === link.key ? 'var(--color-primary)' : 'var(--color-text-muted)',
                            borderBottom: page === link.key ? '2px solid var(--color-primary)' : '2px solid transparent',
                            whiteSpace: 'nowrap',
                            transition: 'all 0.15s'
                        }}>
                            {link.label}
                        </button>
                    ))}
                </div>

                {/* Right actions */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'flex-end', order: isMobile ? 2 : 3 }}>
                    <button onClick={toggleTheme} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-main)', display: 'flex', padding: '0.25rem' }}>
                        {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
                    </button>
                    <button onClick={() => navigate('/login')} className="btn btn-primary"
                        style={{ borderRadius: '8px', padding: isMobile ? '0.4rem 0.75rem' : '0.5rem 1.2rem', fontWeight: '600', fontSize: isMobile ? '0.8rem' : '0.9rem', cursor: 'pointer' }}>
                        {t('landing_page.login_portal')}
                    </button>
                    <button onClick={toggleLanguage} style={{
                        background: 'none', border: '1px solid var(--color-border)', borderRadius: '8px',
                        padding: isMobile ? '0.35rem 0.6rem' : '0.45rem 0.9rem', color: 'var(--color-text-main)', fontWeight: '500',
                        cursor: 'pointer', fontSize: isMobile ? '0.75rem' : '0.85rem'
                    }}>
                        {language.toUpperCase()}
                    </button>
                </div>
            </nav>

            {/* ── PAGE: HOME ── */}
            {page === 'home' && (
                <header style={{ flex: 1, background: heroBg, padding: isMobile ? '2.5rem 1.25rem' : '6rem 2rem 5rem', position: 'relative', overflow: 'hidden', minHeight: isMobile ? 'auto' : '80vh', display: 'flex', alignItems: 'center' }}>
                    <div style={{ maxWidth: '1250px', margin: '0 auto', display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1.4fr', gap: isMobile ? '2rem' : '6rem', alignItems: 'center', width: '100%' }}>

                        {/* Left: Logo + Company name stacked */}
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '1rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                                <img src={logo} alt="Logo" style={{ width: isMobile ? '70px' : '100px', height: isMobile ? '70px' : '100px', objectFit: 'contain' }} />
                                <span style={{ fontSize: isMobile ? '1.4rem' : '1.8rem', fontWeight: '800', color: 'var(--color-text-main)', lineHeight: 1.2 }}>
                                    New Green Energy Chad
                                </span>
                            </div>
                        </div>

                        {/* Right: Headline, subtitle, description, buttons */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', minWidth: 0, paddingLeft: isMobile ? 0 : '2rem' }}>
                            <h1 style={{
                                fontSize: isMobile ? '1.85rem' : '2.55rem', fontWeight: '800', lineHeight: 1.15, margin: 0,
                                color: theme === 'dark' ? '#6ee7b7' : '#065f46'
                            }}>
                                {t('landing_page.headline_pt1')}<br />{t('landing_page.headline_pt2')}
                            </h1>
                            <h2 style={{ fontSize: isMobile ? '1.05rem' : '1.15rem', fontWeight: '700', color: 'var(--color-text-main)', margin: 0 }}>
                                {t('landing_page.subheadline')}
                            </h2>
                            <p style={{
                                color: 'var(--color-text-muted)', fontSize: '0.95rem', lineHeight: 1.7, margin: 0,
                                maxWidth: '540px'
                            }}>
                                {t('landing_page.description')}
                            </p>
                            <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
                                <button onClick={() => navigate('/login')} className="btn btn-primary"
                                    style={{ padding: '0.75rem 2rem', fontSize: '0.95rem', borderRadius: '50px', fontWeight: '700', cursor: 'pointer' }}>
                                    {t('landing_page.get_started')}
                                </button>
                                <button onClick={() => setPage('services')}
                                    style={{ padding: '0.75rem 2rem', fontSize: '0.95rem', borderRadius: '50px', fontWeight: '700',
                                        backgroundColor: '#4b5563', color: 'white', border: 'none', cursor: 'pointer' }}>
                                    {t('landing_page.see_demo')}
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Wave */}
                    <div style={{ position: 'absolute', bottom: 0, left: 0, width: '100%', lineHeight: 0 }}>
                        <svg viewBox="0 0 1440 80" xmlns="http://www.w3.org/2000/svg">
                            <path fill="var(--color-bg-app)" d="M0,40 C360,80 1080,0 1440,40 L1440,80 L0,80 Z" />
                        </svg>
                    </div>
                </header>
            )}


            {/* ── PAGE: SERVICES ── */}
            {page === 'services' && (
                <div style={{ flex: 1, backgroundColor: 'var(--color-bg-app)', padding: '4rem 2rem' }}>
                    <div style={{ maxWidth: '100%', margin: '0 auto' }}>
                        {/* Header */}
                        <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
                            <span style={{
                                display: 'inline-block', backgroundColor: 'rgba(16,185,129,0.12)', color: '#10b981',
                                fontSize: '0.78rem', fontWeight: '700', letterSpacing: '0.1em', textTransform: 'uppercase',
                                padding: '0.35rem 1rem', borderRadius: '99px', marginBottom: '1rem'
                            }}>{t('services_section.badge')}</span>
                            <h1 style={{ fontSize: '2.4rem', fontWeight: '800', color: 'var(--color-text-main)', margin: '0 0 1rem', letterSpacing: '-0.02em' }}>
                                {t('services_section.title')}
                            </h1>
                            <p style={{ fontSize: '1.05rem', color: 'var(--color-text-muted)', maxWidth: '600px', margin: '0 auto', lineHeight: 1.7 }}>
                                {t('services_section.subtitle')}
                            </p>
                        </div>

                        {/* Cards */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(265px,1fr))', gap: '2rem' }}>
                            {SERVICES.map((service, i) => (
                                <div key={i} style={{
                                    backgroundColor: 'var(--color-surface)', borderRadius: '20px', overflow: 'hidden',
                                    border: '1px solid var(--color-border)', boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
                                    transition: 'transform 0.25s, box-shadow 0.25s', display: 'flex', flexDirection: 'column'
                                }}
                                    onMouseOver={e => { e.currentTarget.style.transform = 'translateY(-6px)'; e.currentTarget.style.boxShadow = '0 14px 36px rgba(0,0,0,0.13)'; }}
                                    onMouseOut={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.06)'; }}
                                >
                                    <div style={{ position: 'relative', height: '200px', overflow: 'hidden' }}>
                                        <img src={service.img} alt={t(service.titleKey)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '4px', background: service.accent }} />
                                    </div>
                                    <div style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                        <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: 'var(--color-text-main)', margin: 0 }}>{t(service.titleKey)}</h3>
                                        <p style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)', lineHeight: 1.65, margin: 0, flex: 1 }}>{t(service.fullKey)}</p>
                                        <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '0.75rem', fontSize: '0.8rem' }}>
                                            <span style={{ fontWeight: '700', color: service.accent }}>{t('services_section.best_for')} </span>
                                            <span style={{ color: 'var(--color-text-muted)' }}>{t(service.bestForKey)}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* CTA */}
                        <div style={{ textAlign: 'center', marginTop: '3.5rem' }}>
                            <p style={{ color: 'var(--color-text-muted)', marginBottom: '1.25rem' }}>
                                {t('services_section.cta_text')}
                            </p>
                            <button onClick={() => navigate('/login')} style={{
                                padding: '0.9rem 2.5rem', background: 'linear-gradient(135deg,#10b981,#059669)',
                                color: 'white', border: 'none', borderRadius: '50px', fontSize: '1rem',
                                fontWeight: '700', cursor: 'pointer', boxShadow: '0 4px 15px rgba(16,185,129,0.4)'
                            }}>{t('services_section.cta_btn')}</button>
                        </div>
                    </div>
                </div>
            )}

            {/* ── PAGE: ABOUT ── */}
            {page === 'about' && (
                <div style={{ flex: 1 }}>

                    {/* Hero banner */}
                    <div className="anim-fade-in" style={{ background: heroBg, padding: '4rem 2rem 3rem', textAlign: 'center' }}>
                        <span className="anim-fade-up anim-d1" style={{
                            display: 'inline-block', backgroundColor: 'rgba(59,130,246,0.12)', color: '#3b82f6',
                            fontSize: '0.78rem', fontWeight: '700', letterSpacing: '0.1em', textTransform: 'uppercase',
                            padding: '0.35rem 1rem', borderRadius: '99px', marginBottom: '1rem'
                        }}>{t('about_section.badge')}</span>
                        <h1 className="anim-fade-up anim-d2" style={{ fontSize: '2.4rem', fontWeight: '800', color: 'var(--color-text-main)', margin: '0 0 0.75rem', lineHeight: 1.15 }}>
                            New Green Energy Chad
                        </h1>
                        <p className="anim-fade-up anim-d3" style={{ color: 'var(--color-text-muted)', fontSize: '1.05rem', maxWidth: '550px', margin: '0 auto', lineHeight: 1.7 }}>
                            {t('about_section.subtitle')}
                        </p>
                    </div>

                    {/* Main content */}
                    <div style={{ backgroundColor: 'var(--color-bg-app)', padding: '3rem 2rem 5rem' }}>
                        <div style={{ maxWidth: '100%', margin: '0 auto' }}>

                            {/* ── Who We Are + Mission + Vision (side by side) ── */}
                            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)', gap: '1.5rem', marginBottom: '3rem' }}>
                                {/* Who We Are */}
                                <div className="anim-fade-up anim-d1" style={{
                                    backgroundColor: 'var(--color-surface)', borderRadius: '20px', padding: '2rem',
                                    border: '1px solid var(--color-border)', borderTop: '4px solid #3b82f6'
                                }}>
                                    <h2 style={{ margin: '0 0 1rem', fontSize: '1.3rem', fontWeight: '800', color: '#3b82f6' }}>{t('about_section.who_we_are.title')}</h2>
                                    <p style={{ color: 'var(--color-text-muted)', lineHeight: 1.8, fontSize: '0.92rem', margin: 0 }}>
                                        {t('about_section.who_we_are.text')}
                                    </p>
                                </div>

                                {/* Our Mission */}
                                <div className="anim-fade-up anim-d2" style={{
                                    backgroundColor: 'var(--color-surface)', borderRadius: '20px', padding: '2rem',
                                    border: '1px solid var(--color-border)', borderTop: '4px solid #10b981'
                                }}>
                                    <h2 style={{ margin: '0 0 1rem', fontSize: '1.3rem', fontWeight: '800', color: '#10b981' }}>{t('about_section.mission.title')}</h2>
                                    <p style={{ color: 'var(--color-text-muted)', lineHeight: 1.8, fontSize: '0.92rem', margin: 0 }}>
                                        {t('about_section.mission.text')}
                                    </p>
                                </div>

                                {/* Our Vision */}
                                <div className="anim-fade-up anim-d3" style={{
                                    backgroundColor: 'var(--color-surface)', borderRadius: '20px', padding: '2rem',
                                    border: '1px solid var(--color-border)', borderTop: '4px solid #f59e0b'
                                }}>
                                    <h2 style={{ margin: '0 0 1rem', fontSize: '1.3rem', fontWeight: '800', color: '#f59e0b' }}>{t('about_section.vision.title')}</h2>
                                    <p style={{
                                        color: 'var(--color-text-muted)', lineHeight: 1.8, fontSize: '0.92rem', margin: 0,
                                        fontStyle: 'italic'
                                    }}>
                                        {t('about_section.vision.text')}
                                    </p>
                                </div>
                            </div>

                            {/* ── The Digital Edge ── */}
                            <div style={{
                                backgroundColor: 'var(--color-surface)', borderRadius: '20px', padding: '2.5rem',
                                border: '1px solid var(--color-border)', marginBottom: '3rem',
                                borderLeft: '5px solid #8b5cf6'
                            }} className="anim-fade-left anim-d1">
                                <h2 style={{ margin: '0 0 0.75rem', fontSize: '1.3rem', fontWeight: '800', color: 'var(--color-text-main)' }}>{t('about_section.digital_edge.title')}</h2>
                                <p style={{ color: 'var(--color-text-muted)', lineHeight: 1.75, fontSize: '0.92rem', marginBottom: '1.75rem' }}>
                                    {t('about_section.digital_edge.text')}
                                </p>
                                <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)', gap: '1.25rem' }}>
                                    {[
                                        { accent: '#ef4444', title: t('about_section.digital_edge.response_time.title'), text: t('about_section.digital_edge.response_time.text') },
                                        { accent: '#f59e0b', title: t('about_section.digital_edge.billing.title'), text: t('about_section.digital_edge.billing.text') },
                                        { accent: '#3b82f6', title: t('about_section.digital_edge.history.title'), text: t('about_section.digital_edge.history.text') },
                                    ].map((item, i) => (
                                        <div key={i} style={{
                                            backgroundColor: 'var(--color-surface)', borderRadius: '14px', padding: '1.25rem',
                                            border: '1px solid var(--color-border)',
                                            borderTop: `3px solid ${item.accent}`
                                        }}>
                                            <div style={{ fontWeight: '700', color: item.accent, marginBottom: '0.5rem', fontSize: '0.95rem' }}>{item.title}</div>
                                            <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', lineHeight: 1.65 }}>{item.text}</div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* ── Core Values ── */}
                            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
                                <h2 style={{ fontSize: '1.6rem', fontWeight: '800', color: 'var(--color-text-main)', margin: 0 }}>{t('about_section.core_values.title')}</h2>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)', gap: '1.5rem' }}>
                                {[
                                    { accent: '#3b82f6', title: t('about_section.core_values.reliability.title'), text: t('about_section.core_values.reliability.text') },
                                    { accent: '#10b981', title: t('about_section.core_values.transparency.title'), text: t('about_section.core_values.transparency.text') },
                                    { accent: '#8b5cf6', title: t('about_section.core_values.innovation.title'), text: t('about_section.core_values.innovation.text') },
                                ].map((item, i) => (
                                    <div key={i}
                                        className={`anim-fade-up anim-d${i + 1}`}
                                        style={{
                                        backgroundColor: 'var(--color-surface)', borderRadius: '16px', padding: '1.75rem',
                                        border: '1px solid var(--color-border)', textAlign: 'center',
                                        borderTop: `4px solid ${item.accent}`,
                                        transition: 'transform 0.2s'
                                    }}
                                        onMouseOver={e => e.currentTarget.style.transform = 'translateY(-4px)'}
                                        onMouseOut={e => e.currentTarget.style.transform = 'translateY(0)'}
                                    >
                                        <div style={{ fontWeight: '800', color: item.accent, marginBottom: '0.5rem', fontSize: '1.05rem' }}>{item.title}</div>
                                        <div style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)', lineHeight: 1.65 }}>{item.text}</div>
                                    </div>
                                ))}
                            </div>

                        </div>
                    </div>
                </div>
            )}

            {/* ── PAGE: CONTACT ── */}
            {page === 'contact' && (
                <div style={{ flex: 1, backgroundColor: 'var(--color-bg-app)', padding: '5rem 2rem' }}>
                    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
                        <span style={{
                            display: 'inline-block', backgroundColor: 'rgba(239,68,68,0.1)', color: '#ef4444',
                            fontSize: '0.78rem', fontWeight: '700', letterSpacing: '0.1em', textTransform: 'uppercase',
                            padding: '0.35rem 1rem', borderRadius: '99px', marginBottom: '1.25rem'
                        }}>{t('contact_section.badge')}</span>
                        <h1 style={{ fontSize: '2.5rem', fontWeight: '800', color: 'var(--color-text-main)', marginBottom: '0.75rem' }}>{t('contact_section.title')}</h1>
                        <p style={{ color: 'var(--color-text-muted)', fontSize: '1.05rem', lineHeight: 1.7, marginBottom: '3rem' }}>
                            {t('contact_section.subtitle')}
                        </p>

                        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: isMobile ? '1.5rem' : '2.5rem', alignItems: 'start' }}>
                            {/* Contact Info */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                                {[
                                    { icon: '📍', label: t('contact_section.info.address_label'),   value: t('contact_section.info.address_value') },
                                    { icon: '📞', label: t('contact_section.info.phone_label'),     value: '(+235) 60 95 07 26 / 68 28 24 02' },
                                    { icon: '✉️', label: t('contact_section.info.email_label'),     value: 'newgreenenergy@gmail.com' },
                                    { icon: '🕐', label: t('contact_section.info.hours_label'),     value: t('contact_section.info.hours_value') },
                                ].map((item, i) => (
                                    <div key={i} style={{ backgroundColor: 'var(--color-surface)', borderRadius: '14px', padding: '1.25rem 1.5rem', border: '1px solid var(--color-border)', display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                                        <span style={{ fontSize: '1.4rem', flexShrink: 0 }}>{item.icon}</span>
                                        <div>
                                            <div style={{ fontWeight: '700', fontSize: '0.8rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.25rem' }}>{item.label}</div>
                                            <div style={{ color: 'var(--color-text-main)', fontWeight: '600', whiteSpace: 'pre-line' }}>{item.value}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Simple form */}
                            <div style={{ backgroundColor: 'var(--color-surface)', borderRadius: '20px', padding: '2rem', border: '1px solid var(--color-border)' }}>
                                <h3 style={{ margin: '0 0 1.5rem', fontWeight: '700', color: 'var(--color-text-main)', fontSize: '1.15rem' }}>{t('contact_section.form.title')}</h3>
                                
                                {sentStatus === 'success' && (
                                    <div style={{ 
                                        backgroundColor: 'rgba(16,185,129,0.1)', 
                                        color: '#10b981', 
                                        padding: '1rem', 
                                        borderRadius: '10px', 
                                        marginBottom: '1.5rem',
                                        fontSize: '0.9rem',
                                        fontWeight: '600',
                                        textAlign: 'center',
                                        border: '1px solid rgba(16,185,129,0.2)'
                                    }}>
                                        {t('contact_section.form.success_msg')}
                                    </div>
                                )}

                                <div style={{ marginBottom: '1rem' }}>
                                    <label htmlFor="cf-name" style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: 'var(--color-text-muted)', marginBottom: '0.35rem' }}>{t('contact_section.form.name_label')}</label>
                                    <input 
                                        id="cf-name" 
                                        name="name"
                                        type="text" 
                                        value={formData.name}
                                        onChange={handleFormChange}
                                        placeholder={t('contact_section.form.name_placeholder')} 
                                        style={{
                                            width: '100%', padding: '0.7rem 1rem', borderRadius: '8px',
                                            border: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg-app)',
                                            color: 'var(--color-text-main)', fontSize: '0.92rem', boxSizing: 'border-box',
                                            outline: 'none'
                                        }} 
                                    />
                                </div>

                                <div style={{ marginBottom: '1rem' }}>
                                    <label htmlFor="cf-email" style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: 'var(--color-text-muted)', marginBottom: '0.35rem' }}>{t('contact_section.form.email_label')}</label>
                                    <input 
                                        id="cf-email" 
                                        name="email"
                                        type="email" 
                                        value={formData.email}
                                        onChange={handleFormChange}
                                        placeholder={t('contact_section.form.email_placeholder')} 
                                        style={{
                                            width: '100%', padding: '0.7rem 1rem', borderRadius: '8px',
                                            border: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg-app)',
                                            color: 'var(--color-text-main)', fontSize: '0.92rem', boxSizing: 'border-box',
                                            outline: 'none'
                                        }} 
                                    />
                                </div>

                                <div style={{ marginBottom: '1rem' }}>
                                    <label htmlFor="cf-phone" style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: 'var(--color-text-muted)', marginBottom: '0.35rem' }}>{t('contact_section.form.phone_label')}</label>
                                    <input 
                                        id="cf-phone" 
                                        name="phone"
                                        type="tel" 
                                        value={formData.phone}
                                        onChange={handleFormChange}
                                        placeholder={t('contact_section.form.phone_placeholder')} 
                                        style={{
                                            width: '100%', padding: '0.7rem 1rem', borderRadius: '8px',
                                            border: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg-app)',
                                            color: 'var(--color-text-main)', fontSize: '0.92rem', boxSizing: 'border-box',
                                            outline: 'none'
                                        }} 
                                    />
                                </div>

                                <div style={{ marginBottom: '1.25rem' }}>
                                    <label htmlFor="cf-msg" style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: 'var(--color-text-muted)', marginBottom: '0.35rem' }}>{t('contact_section.form.message_label')}</label>
                                    <textarea 
                                        id="cf-msg" 
                                        name="message"
                                        rows={4} 
                                        value={formData.message}
                                        onChange={handleFormChange}
                                        placeholder={t('contact_section.form.message_placeholder')} 
                                        style={{
                                            width: '100%', padding: '0.7rem 1rem', borderRadius: '8px',
                                            border: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg-app)',
                                            color: 'var(--color-text-main)', fontSize: '0.92rem', resize: 'vertical',
                                            boxSizing: 'border-box', outline: 'none', fontFamily: 'inherit'
                                        }} 
                                    />
                                </div>

                                <button 
                                    onClick={handleSendMessage}
                                    disabled={isSending}
                                    style={{
                                        width: '100%', padding: '0.85rem', background: isSending ? '#9ca3af' : 'linear-gradient(135deg,#10b981,#059669)',
                                        color: 'white', border: 'none', borderRadius: '10px', fontWeight: '700',
                                        fontSize: '1rem', cursor: isSending ? 'not-allowed' : 'pointer', boxShadow: '0 4px 14px rgba(16,185,129,0.35)',
                                        transition: 'all 0.2s'
                                    }}
                                >
                                    {isSending ? t('contact_section.form.sending') : t('contact_section.form.btn_send')}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ── Footer (all pages) ── */}
            <footer style={{
                backgroundColor: 'var(--color-surface)', borderTop: '1px solid var(--color-border)',
                padding: '1.5rem 2rem', textAlign: 'left'
            }}>
                <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--color-text-muted)', fontWeight: '500' }}>
                    Copyright © {new Date().getFullYear()} New Green Energy Chad. {t('footer.rights')}
                </p>
            </footer>

        </div>
    );
};

export default LandingPage;
