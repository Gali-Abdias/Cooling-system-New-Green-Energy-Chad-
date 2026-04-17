import React, { useState } from 'react';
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
        title: 'Professional AC Installation',
        desc: 'Upgrade your space with expert installation services. We handle everything from site assessment to electrical setup, ensuring peak efficiency from day one.',
        bestFor: 'New constructions, office upgrades, and replacing outdated units.',
        full: 'Our installation team performs a full site assessment to determine the best unit type and placement. We handle all mounting, refrigerant piping, electrical connections, and initial commissioning — leaving you with a fully tested, perfectly calibrated system.'
    },
    {
        img: serviceRepair, icon: '⚡', accent: '#ef4444',
        title: 'Emergency & General AC Repair',
        desc: 'Warm air, strange noises, or leaks? Our certified technicians are dispatched with the right tools to diagnose and fix any issue fast.',
        bestFor: 'Sudden breakdowns, gas leaks (R22/R410a), and compressor failures.',
        full: 'We operate a rapid-response dispatch system so a qualified technician reaches you as quickly as possible. Our vans are stocked with common spare parts covering compressors, capacitors, fan motors, and refrigerant top-ups — so most repairs are completed in a single visit.'
    },
    {
        img: serviceContract, icon: '📋', accent: '#8b5cf6',
        title: 'Annual Maintenance Contracts (AMC)',
        desc: 'Protect your investment with scheduled, proactive servicing that keeps your units running smoothly all year round.',
        bestFor: 'Corporate offices, server rooms, and homeowners seeking peace of mind.',
        full: 'An AMC gives you priority scheduling, discounted labour rates, and two to four planned maintenance visits per year. Our engineers clean coils, check electrical connections, verify refrigerant charge, and complete a full-system health report after every visit.'
    },
    {
        img: serviceMaintenance, icon: '🌿', accent: '#10b981',
        title: 'Routine Servicing & Filter Replacement',
        desc: 'Improve indoor air quality and lower energy bills with regular cleaning of filters, coils, and refrigerant checks.',
        bestFor: 'Seasonal check-ups and maintaining healthy air quality.',
        full: 'Dirty filters and clogged condenser coils can increase energy consumption by up to 30%. Our routine servicing removes contaminants, sanitises the indoor unit, and verifies that every component is operating within manufacturer tolerances — extending the life of your system.'
    },
];

/* ─── Component ─── */
const LandingPage = () => {
    const navigate = useNavigate();
    const { language, toggleLanguage, t } = useLanguage();
    const { theme, toggleTheme } = useTheme();
    const [page, setPage] = useState('home');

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
                display: 'grid', gridTemplateColumns: '1fr auto 1fr',
                alignItems: 'center', padding: '1rem 2rem',
                backgroundColor: 'var(--color-surface)',
                boxShadow: '0 2px 10px rgba(0,0,0,0.07)',
                position: 'sticky', top: 0, zIndex: 50
            }}>
                {/* Brand */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }} onClick={() => setPage('home')}>
                    <img src={logo} alt="Logo" style={{ height: '38px' }} />
                    <span style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--color-primary)', whiteSpace: 'nowrap' }}>
                        New Green Energy Chad
                    </span>
                </div>

                {/* Center links */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    {navLinks.map(link => (
                        <button key={link.key} onClick={() => setPage(link.key)} style={{
                            background: 'none', border: 'none', cursor: 'pointer',
                            padding: '0.5rem 1rem', borderRadius: '8px',
                            fontWeight: page === link.key ? '700' : '500',
                            fontSize: '0.95rem',
                            color: page === link.key ? 'var(--color-primary)' : 'var(--color-text-muted)',
                            borderBottom: page === link.key ? '2px solid var(--color-primary)' : '2px solid transparent',
                            transition: 'all 0.15s'
                        }}>
                            {link.label}
                        </button>
                    ))}
                </div>

                {/* Right actions */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', justifyContent: 'flex-end' }}>
                    <button onClick={toggleTheme} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-main)', display: 'flex' }}>
                        {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
                    </button>
                    <button onClick={() => navigate('/login')} className="btn btn-primary"
                        style={{ borderRadius: '8px', padding: '0.5rem 1.2rem', fontWeight: '600', fontSize: '0.9rem', cursor: 'pointer' }}>
                        {t('landing_page.login_portal')}
                    </button>
                    <button onClick={toggleLanguage} style={{
                        background: 'none', border: '1px solid var(--color-border)', borderRadius: '8px',
                        padding: '0.45rem 0.9rem', color: 'var(--color-text-main)', fontWeight: '500',
                        cursor: 'pointer', fontSize: '0.85rem'
                    }}>
                        {language.toUpperCase()} <span style={{ fontSize: '0.65rem' }}>▼</span>
                    </button>
                </div>
            </nav>

            {/* ── PAGE: HOME ── */}
            {page === 'home' && (
                <header style={{ flex: 1, background: heroBg, padding: '6rem 2rem 5rem', position: 'relative', overflow: 'hidden', minHeight: '80vh', display: 'flex', alignItems: 'center' }}>
                    <div style={{ maxWidth: '1250px', margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: '6rem', alignItems: 'center', width: '100%' }}>

                        {/* Left: Logo + Company name stacked */}
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '1rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                                <img src={logo} alt="Logo" style={{ width: '100px', height: '100px', objectFit: 'contain' }} />
                                <span style={{ fontSize: '1.8rem', fontWeight: '800', color: 'var(--color-text-main)', lineHeight: 1.2 }}>
                                    New Green Energy Chad
                                </span>
                            </div>
                        </div>

                        {/* Right: Headline, subtitle, description, buttons */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', minWidth: '600px', paddingLeft: '2rem' }}>
                            <h1 style={{
                                fontSize: '2.55rem', fontWeight: '800', lineHeight: 1.15, margin: 0,
                                color: theme === 'dark' ? '#6ee7b7' : '#065f46'
                            }}>
                                {t('landing_page.headline_pt1')}<br />{t('landing_page.headline_pt2')}
                            </h1>
                            <h2 style={{ fontSize: '1.15rem', fontWeight: '700', color: 'var(--color-text-main)', margin: 0 }}>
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
                            }}>What We Offer</span>
                            <h1 style={{ fontSize: '2.4rem', fontWeight: '800', color: 'var(--color-text-main)', margin: '0 0 1rem', letterSpacing: '-0.02em' }}>
                                Our Cooling &amp; Air-Conditioning Services
                            </h1>
                            <p style={{ fontSize: '1.05rem', color: 'var(--color-text-muted)', maxWidth: '600px', margin: '0 auto', lineHeight: 1.7 }}>
                                Expert climate control solutions for your home and business. At New Green Energy Chad, we provide
                                comprehensive HVAC services to keep your environment comfortable, efficient, and safe.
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
                                        <img src={service.img} alt={service.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '4px', background: service.accent }} />
                                    </div>
                                    <div style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                        <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: 'var(--color-text-main)', margin: 0 }}>{service.title}</h3>
                                        <p style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)', lineHeight: 1.65, margin: 0, flex: 1 }}>{service.full}</p>
                                        <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '0.75rem', fontSize: '0.8rem' }}>
                                            <span style={{ fontWeight: '700', color: service.accent }}>Best for: </span>
                                            <span style={{ color: 'var(--color-text-muted)' }}>{service.bestFor}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* CTA */}
                        <div style={{ textAlign: 'center', marginTop: '3.5rem' }}>
                            <p style={{ color: 'var(--color-text-muted)', marginBottom: '1.25rem' }}>
                                Ready to get started? Log in to your client portal and request an intervention today.
                            </p>
                            <button onClick={() => navigate('/login')} style={{
                                padding: '0.9rem 2.5rem', background: 'linear-gradient(135deg,#10b981,#059669)',
                                color: 'white', border: 'none', borderRadius: '50px', fontSize: '1rem',
                                fontWeight: '700', cursor: 'pointer', boxShadow: '0 4px 15px rgba(16,185,129,0.4)'
                            }}>Book a Service →</button>
                        </div>
                    </div>
                </div>
            )}

            {/* ── PAGE: ABOUT ── */}
            {page === 'about' && (
                <div style={{ flex: 1 }}>

                    {/* Hero banner */}
                    <div style={{ background: heroBg, padding: '4rem 2rem 3rem', textAlign: 'center' }}>
                        <span style={{
                            display: 'inline-block', backgroundColor: 'rgba(59,130,246,0.12)', color: '#3b82f6',
                            fontSize: '0.78rem', fontWeight: '700', letterSpacing: '0.1em', textTransform: 'uppercase',
                            padding: '0.35rem 1rem', borderRadius: '99px', marginBottom: '1rem'
                        }}>About Us</span>
                        <h1 style={{ fontSize: '2.4rem', fontWeight: '800', color: 'var(--color-text-main)', margin: '0 0 0.75rem', lineHeight: 1.15 }}>
                            New Green Energy Chad
                        </h1>
                        <p style={{ color: 'var(--color-text-muted)', fontSize: '1.05rem', maxWidth: '550px', margin: '0 auto', lineHeight: 1.7 }}>
                            Premier HVAC solutions for homes and businesses across Chad.
                        </p>
                    </div>

                    {/* Main content */}
                    <div style={{ backgroundColor: 'var(--color-bg-app)', padding: '3rem 2rem 5rem' }}>
                        <div style={{ maxWidth: '100%', margin: '0 auto' }}>

                            {/* ── Who We Are + Mission + Vision (side by side) ── */}
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '2rem', marginBottom: '3rem' }}>
                                {/* Who We Are */}
                                <div style={{
                                    backgroundColor: 'var(--color-surface)', borderRadius: '20px', padding: '2rem',
                                    border: '1px solid var(--color-border)', borderTop: '4px solid #3b82f6'
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                                        <span style={{ fontSize: '1.5rem' }}>🏢</span>
                                        <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: '800', color: 'var(--color-text-main)' }}>Who We Are</h2>
                                    </div>
                                    <p style={{ color: 'var(--color-text-muted)', lineHeight: 1.8, fontSize: '0.92rem', margin: 0 }}>
                                        Founded in 2023 and based in N'Djamena, New Green Energy Chad is a premier provider of Heating, Ventilation, and Air-Conditioning (HVAC) services. In a climate where temperatures routinely exceed 45°C, we understand that reliable air conditioning is not a luxury—it is a critical necessity for health, productivity, and comfort. We specialize in everything from residential split-unit installations to complex corporate climate control systems.
                                    </p>
                                </div>

                                {/* Our Mission */}
                                <div style={{
                                    backgroundColor: 'var(--color-surface)', borderRadius: '20px', padding: '2rem',
                                    border: '1px solid var(--color-border)', borderTop: '4px solid #10b981'
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                                        <span style={{ fontSize: '1.5rem' }}>🎯</span>
                                        <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: '800', color: 'var(--color-text-main)' }}>Our Mission</h2>
                                    </div>
                                    <p style={{ color: 'var(--color-text-muted)', lineHeight: 1.8, fontSize: '0.92rem', margin: 0 }}>
                                        To deliver high-quality, reliable, and eco-friendly air-conditioning maintenance and installation solutions. We empower our skilled technicians with streamlined digital tools to serve our community with excellence, ensuring that every home and office remains a comfortable oasis.
                                    </p>
                                </div>

                                {/* Our Vision */}
                                <div style={{
                                    backgroundColor: 'var(--color-surface)', borderRadius: '20px', padding: '2rem',
                                    border: '1px solid var(--color-border)', borderTop: '4px solid #f59e0b'
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                                        <span style={{ fontSize: '1.5rem' }}>👁️</span>
                                        <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: '800', color: 'var(--color-text-main)' }}>Our Vision</h2>
                                    </div>
                                    <p style={{
                                        color: 'var(--color-text-muted)', lineHeight: 1.8, fontSize: '0.92rem', margin: 0,
                                        fontStyle: 'italic'
                                    }}>
                                        "To transform the climate control landscape in the Sahel region by bridging technical expertise with digital innovation. We envision a future where every home and business in Chad enjoys seamless, eco-friendly, and perfectly managed cooling solutions, backed by a fully transparent and efficient service ecosystem."
                                    </p>
                                </div>
                            </div>

                            {/* ── The Digital Edge ── */}
                            <div style={{
                                backgroundColor: 'var(--color-surface)', borderRadius: '20px', padding: '2.5rem',
                                border: '1px solid var(--color-border)', marginBottom: '3rem',
                                borderLeft: '5px solid #8b5cf6'
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                                    <span style={{ fontSize: '1.5rem' }}>🚀</span>
                                    <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: '800', color: 'var(--color-text-main)' }}>The Digital Edge: Why Choose Us?</h2>
                                </div>
                                <p style={{ color: 'var(--color-text-muted)', lineHeight: 1.75, fontSize: '0.92rem', marginBottom: '1.75rem' }}>
                                    We don't just fix air conditioners; we are revolutionizing how cooling services are delivered in Chad. We have recently upgraded our operations with a state-of-the-art Intelligent Field Service Management System. What does this mean for you as a client?
                                </p>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.25rem' }}>
                                    {[
                                        { icon: '⚡', accent: '#ef4444', title: 'Faster Response Times', text: 'Our digital dispatch system ensures the closest available technician reaches you in record time.' },
                                        { icon: '💰', accent: '#f59e0b', title: 'Transparent Billing', text: 'Automated invoicing and real-time spare part tracking mean you only ever pay for exactly what was used—no surprises.' },
                                        { icon: '📊', accent: '#3b82f6', title: 'Complete Service History', text: 'We maintain a secure digital logbook of your equipment, allowing us to diagnose recurring issues instantly and extend the lifespan of your AC units.' },
                                    ].map((item, i) => (
                                        <div key={i} style={{
                                            backgroundColor: 'var(--color-bg-app)', borderRadius: '14px', padding: '1.25rem',
                                            border: '1px solid var(--color-border)',
                                            borderTop: `3px solid ${item.accent}`
                                        }}>
                                            <div style={{ fontSize: '1.6rem', marginBottom: '0.6rem' }}>{item.icon}</div>
                                            <div style={{ fontWeight: '700', color: 'var(--color-text-main)', marginBottom: '0.4rem', fontSize: '0.95rem' }}>{item.title}</div>
                                            <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', lineHeight: 1.65 }}>{item.text}</div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* ── Core Values ── */}
                            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
                                <span style={{
                                    display: 'inline-block', backgroundColor: 'rgba(16,185,129,0.12)', color: '#10b981',
                                    fontSize: '0.78rem', fontWeight: '700', letterSpacing: '0.1em', textTransform: 'uppercase',
                                    padding: '0.35rem 1rem', borderRadius: '99px', marginBottom: '0.75rem'
                                }}>What Drives Us</span>
                                <h2 style={{ fontSize: '1.6rem', fontWeight: '800', color: 'var(--color-text-main)', margin: 0 }}>Our Core Values</h2>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem' }}>
                                {[
                                    { icon: '🛡️', accent: '#3b82f6', title: 'Reliability', text: 'When the heat is on, you can count on us to show up and get the job done right the first time.' },
                                    { icon: '🔍', accent: '#10b981', title: 'Transparency', text: 'Clear communication, honest pricing, and digital receipts for every intervention.' },
                                    { icon: '💡', accent: '#8b5cf6', title: 'Innovation', text: 'Continuously adopting modern technology to improve our service speed and environmental footprint.' },
                                ].map((item, i) => (
                                    <div key={i} style={{
                                        backgroundColor: 'var(--color-surface)', borderRadius: '16px', padding: '1.75rem',
                                        border: '1px solid var(--color-border)', textAlign: 'center',
                                        transition: 'transform 0.2s'
                                    }}
                                        onMouseOver={e => e.currentTarget.style.transform = 'translateY(-4px)'}
                                        onMouseOut={e => e.currentTarget.style.transform = 'translateY(0)'}
                                    >
                                        <div style={{
                                            width: '50px', height: '50px', borderRadius: '14px',
                                            backgroundColor: `${item.accent}18`, display: 'flex', alignItems: 'center',
                                            justifyContent: 'center', fontSize: '1.5rem', margin: '0 auto 1rem'
                                        }}>{item.icon}</div>
                                        <div style={{ fontWeight: '800', color: 'var(--color-text-main)', marginBottom: '0.5rem', fontSize: '1.05rem' }}>{item.title}</div>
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
                        }}>Get In Touch</span>
                        <h1 style={{ fontSize: '2.5rem', fontWeight: '800', color: 'var(--color-text-main)', marginBottom: '0.75rem' }}>Contact Us</h1>
                        <p style={{ color: 'var(--color-text-muted)', fontSize: '1.05rem', lineHeight: 1.7, marginBottom: '3rem' }}>
                            Have a question, want a quote, or need emergency support? Reach out to our team and we will get back to you quickly.
                        </p>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2.5rem', alignItems: 'start' }}>
                            {/* Contact Info */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                                {[
                                    { icon: '📍', label: 'Address',   value: "N'Djamena, Chad" },
                                    { icon: '📞', label: 'Phone',     value: '(+235) 60 95 07 26 / 68 28 24 02' },
                                    { icon: '✉️', label: 'Email',     value: 'newgreenenergy@gmail.com' },
                                    { icon: '🕐', label: 'Hours',     value: 'Mon – Sat: 8:00 AM – 6:00 PM\nEmergency: 24/7' },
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
                                <h3 style={{ margin: '0 0 1.5rem', fontWeight: '700', color: 'var(--color-text-main)', fontSize: '1.15rem' }}>Send a Message</h3>
                                {[
                                    { id: 'cf-name',    label: 'Full Name',     type: 'text',  placeholder: 'Your name' },
                                    { id: 'cf-email',   label: 'Email Address', type: 'email', placeholder: 'you@example.com' },
                                    { id: 'cf-phone',   label: 'Phone Number',  type: 'tel',   placeholder: '+235 ...' },
                                ].map(field => (
                                    <div key={field.id} style={{ marginBottom: '1rem' }}>
                                        <label htmlFor={field.id} style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: 'var(--color-text-muted)', marginBottom: '0.35rem' }}>{field.label}</label>
                                        <input id={field.id} type={field.type} placeholder={field.placeholder} style={{
                                            width: '100%', padding: '0.7rem 1rem', borderRadius: '8px',
                                            border: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg-app)',
                                            color: 'var(--color-text-main)', fontSize: '0.92rem', boxSizing: 'border-box',
                                            outline: 'none'
                                        }} />
                                    </div>
                                ))}
                                <div style={{ marginBottom: '1.25rem' }}>
                                    <label htmlFor="cf-msg" style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: 'var(--color-text-muted)', marginBottom: '0.35rem' }}>Message</label>
                                    <textarea id="cf-msg" rows={4} placeholder="How can we help you?" style={{
                                        width: '100%', padding: '0.7rem 1rem', borderRadius: '8px',
                                        border: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg-app)',
                                        color: 'var(--color-text-main)', fontSize: '0.92rem', resize: 'vertical',
                                        boxSizing: 'border-box', outline: 'none', fontFamily: 'inherit'
                                    }} />
                                </div>
                                <button style={{
                                    width: '100%', padding: '0.85rem', background: 'linear-gradient(135deg,#10b981,#059669)',
                                    color: 'white', border: 'none', borderRadius: '10px', fontWeight: '700',
                                    fontSize: '1rem', cursor: 'pointer', boxShadow: '0 4px 14px rgba(16,185,129,0.35)'
                                }}>Send Message ✉️</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ── Footer (all pages) ── */}
            <footer style={{
                backgroundColor: 'var(--color-surface)', borderTop: '1px solid var(--color-border)',
                padding: '1.5rem 2rem', textAlign: 'center'
            }}>
                <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--color-text-muted)', fontWeight: '500' }}>
                    Copyright © {new Date().getFullYear()} New Green Energy Chad. All Rights Reserved.
                </p>
            </footer>

        </div>
    );
};

export default LandingPage;
