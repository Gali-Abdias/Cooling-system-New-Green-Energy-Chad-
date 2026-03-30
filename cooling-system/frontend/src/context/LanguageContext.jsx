import React, { createContext, useState, useEffect, useContext } from 'react';
import en from '../locales/en.json';
import fr from '../locales/fr.json';

const LanguageContext = createContext();

const dictionaries = { en, fr };

export const LanguageProvider = ({ children }) => {
    const [language, setLanguage] = useState(() => {
        return localStorage.getItem('language') || 'en';
    });

    useEffect(() => {
        localStorage.setItem('language', language);
    }, [language]);

    const toggleLanguage = () => {
        setLanguage(prev => (prev === 'en' ? 'fr' : 'en'));
    };

    // Helper translation function (simple dot notation parser)
    const t = (key) => {
        const keys = key.split('.');
        let value = dictionaries[language];
        for (let k of keys) {
            value = value?.[k];
            if (value === undefined) return key;
        }
        return value || key;
    };

    return (
        <LanguageContext.Provider value={{ language, toggleLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    );
};

export const useLanguage = () => useContext(LanguageContext);
