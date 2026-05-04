import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

const ProtectedRoute = ({ allowedRoles }) => {
    const userStr = localStorage.getItem('user');
    
    if (!userStr) {
        return <Navigate to="/login" replace />;
    }

    try {
        const user = JSON.parse(userStr);
        if (allowedRoles && !allowedRoles.includes(user.role)) {
             if (user.role === 'CLIENT') return <Navigate to="/client" replace />;
             if (user.role === 'TECHNICIAN') return <Navigate to="/technician" replace />;
             if (user.role === 'MANAGER') return <Navigate to="/manager" replace />;
             return <Navigate to="/admin" replace />;
        }
        return <Outlet />;
    } catch (e) {
        localStorage.removeItem('user');
        return <Navigate to="/login" replace />;
    }
};

export default ProtectedRoute;
