import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

const PublicRoute = () => {
    const userStr = localStorage.getItem('user');
    
    if (userStr) {
        try {
            const user = JSON.parse(userStr);
            if (user.role === 'CLIENT' || user.role === 'client') return <Navigate to="/client" replace />;
            if (user.role === 'TECHNICIAN' || user.role === 'technician') return <Navigate to="/technician" replace />;
            if (user.role === 'MANAGER' || user.role === 'manager') return <Navigate to="/manager" replace />;
            return <Navigate to="/admin" replace />;
        } catch (e) {
            localStorage.removeItem('user');
        }
    }
    
    return <Outlet />;
};

export default PublicRoute;
