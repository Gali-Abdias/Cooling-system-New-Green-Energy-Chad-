import React from 'react';

const DashboardCard = ({ title, value, variant = 'blue', icon: Icon, subtitle, children, onClick }) => {
    const colors = {
        teal:   '#2ec28e',
        blue:   '#3b82f6',
        orange: '#f59e0b',
        red:    '#ef4444',
        purple: '#8b5cf6',
    };

    const bg = colors[variant] || colors.blue;

    return (
        <div
            onClick={onClick}
            style={{
                flex: 1,
                backgroundColor: bg,
                padding: '1.4rem 1.6rem',
                borderRadius: '14px',
                color: 'white',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                minWidth: '220px',
                cursor: onClick ? 'pointer' : 'default',
                transition: 'filter 0.2s ease, transform 0.2s ease',
                position: 'relative',
                overflow: 'hidden',
            }}
            onMouseEnter={e => { e.currentTarget.style.filter = 'brightness(1.08)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
            onMouseLeave={e => { e.currentTarget.style.filter = 'brightness(1)'; e.currentTarget.style.transform = 'translateY(0)'; }}
        >
            {/* Top row: title + icon */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.6rem' }}>
                <span style={{ fontSize: '0.9rem', fontWeight: '600', opacity: 0.92, letterSpacing: '0.01em' }}>
                    {title}
                </span>
                {Icon && (
                    <div style={{
                        backgroundColor: 'rgba(255,255,255,0.22)',
                        borderRadius: '50%',
                        width: '42px',
                        height: '42px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                    }}>
                        <Icon size={22} color="white" />
                    </div>
                )}
            </div>

            {/* Value */}
            <span style={{ fontSize: '2.4rem', fontWeight: '800', lineHeight: 1.1, display: 'block' }}>
                {value}
            </span>

            {/* Subtitle */}
            {subtitle && (
                <span style={{ fontSize: '0.82rem', opacity: 0.8, marginTop: '0.35rem', display: 'block' }}>
                    {subtitle}
                </span>
            )}

            {/* Children (e.g. notification list) */}
            {children && (
                <div style={{ marginTop: '0.75rem' }}>
                    {children}
                </div>
            )}
        </div>
    );
};

export default DashboardCard;
