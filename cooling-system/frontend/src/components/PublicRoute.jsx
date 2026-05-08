import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

const PublicRoute = () => {
    const userStr = localStorage.getItem('user');
    
    if (userStr) {
        try {
            const user = JSON.parse(userStr);
            if (user && user.role) {
                const role = user.role.toUpperCase();
                if (role === 'CLIENT') return <Navigate to="/client" replace />;
                if (role === 'TECHNICIAN') return <Navigate to="/technician" replace />;
                if (role === 'MANAGER') return <Navigate to="/manager" replace />;
                if (role === 'ADMIN') return <Navigate to="/admin" replace />;
            }
        } catch (e) {
            localStorage.removeItem('user');
        }
    }
    
    return <Outlet />;
};

export default PublicRoute;
