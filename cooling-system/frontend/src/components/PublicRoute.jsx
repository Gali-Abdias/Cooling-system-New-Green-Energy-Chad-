import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

const PublicRoute = () => {
    const userStr = localStorage.getItem('user');
    
    if (userStr) {
        try {
            const user = JSON.parse(userStr);
            if (user.role === 'CLIENT') return <Navigate to="/client" replace />;
            if (user.role === 'TECHNICIAN') return <Navigate to="/technician" replace />;
            if (user.role === 'MANAGER') return <Navigate to="/manager" replace />;
            if (user.role === 'ADMIN') return <Navigate to="/admin" replace />;
        } catch (e) {
            localStorage.removeItem('user');
        }
    }
    
    return <Outlet />;
};

export default PublicRoute;
