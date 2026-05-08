import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

const ProtectedRoute = ({ allowedRoles }) => {
    const userStr = localStorage.getItem('user');
    
    if (!userStr) {
        return <Navigate to="/login" replace />;
    }

    try {
        const user = JSON.parse(userStr);
        if (!user || !user.role) {
            localStorage.removeItem('user');
            return <Navigate to="/login" replace />;
        }

        const userRole = user.role.toUpperCase();
        const roles = allowedRoles.map(r => r.toUpperCase());

        if (roles.length > 0 && !roles.includes(userRole)) {
             // Redirect to their own dashboard if they try to access an unauthorized route
             if (userRole === 'CLIENT') return <Navigate to="/client" replace />;
             if (userRole === 'TECHNICIAN') return <Navigate to="/technician" replace />;
             if (userRole === 'MANAGER') return <Navigate to="/manager" replace />;
             if (userRole === 'ADMIN') return <Navigate to="/admin" replace />;
             
             // If role is unknown, clear and go to login
             localStorage.removeItem('user');
             return <Navigate to="/login" replace />;
        }
        return <Outlet />;
    } catch (e) {
        localStorage.removeItem('user');
        return <Navigate to="/login" replace />;
    }
};

export default ProtectedRoute;
