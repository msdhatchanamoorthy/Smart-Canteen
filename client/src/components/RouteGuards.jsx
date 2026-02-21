import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * PrivateRoute – requires a logged-in user.
 * Shows a spinner while the auth state is still loading from sessionStorage.
 */
export const PrivateRoute = ({ children }) => {
    const { user, loading } = useAuth();
    const location = useLocation();

    if (loading) return <AuthSpinner />;
    if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
    return children;
};

/**
 * AdminRoute – requires user AND isAdmin === true.
 * Redirects non-admins to home, not-logged-in to /login.
 */
export const AdminRoute = ({ children }) => {
    const { user, loading } = useAuth();
    const location = useLocation();

    if (loading) return <AuthSpinner />;
    if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
    if (!user.isAdmin) return <Navigate to="/" replace />;
    return children;
};

/**
 * PublicOnlyRoute – redirects already-logged-in users away from /login & /register.
 * Admins → /admin, Users → /
 */
export const PublicOnlyRoute = ({ children }) => {
    const { user, loading } = useAuth();

    if (loading) return <AuthSpinner />;
    if (user) return <Navigate to={user.isAdmin ? '/admin' : '/'} replace />;
    return children;
};

const AuthSpinner = () => (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="relative">
            <div className="w-16 h-16 border-4 border-indigo-200 rounded-full animate-spin border-t-indigo-600" />
            <div className="mt-4 text-sm text-gray-500 text-center">Loading...</div>
        </div>
    </div>
);
