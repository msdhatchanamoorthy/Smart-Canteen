import { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

// ─── Storage key ─────────────────────────────────────────────────────────────
// sessionStorage: tab-specific, cleared when tab closes.
// Each tab has its own independent auth session.
const SESSION_KEY = 'userInfo';

const storage = {
    get: () => sessionStorage.getItem(SESSION_KEY),
    set: (value) => sessionStorage.setItem(SESSION_KEY, value),
    remove: () => sessionStorage.removeItem(SESSION_KEY),
};

// ─── Axios interceptor: attach JWT to every request ──────────────────────────
const setupAxiosInterceptor = (token) => {
    if (token) {
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
        delete axios.defaults.headers.common['Authorization'];
    }
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    // true until sessionStorage is read — prevents flash-redirect on refresh
    const [loading, setLoading] = useState(true);

    // On mount: restore session from sessionStorage (same tab only)
    useEffect(() => {
        const stored = storage.get();
        if (stored) {
            try {
                const parsed = JSON.parse(stored);
                setUser(parsed);
                setupAxiosInterceptor(parsed.token);
            } catch {
                // Corrupted data → clear it
                storage.remove();
            }
        }
        setLoading(false);
    }, []);

    const login = async (email, password) => {
        try {
            const { data } = await axios.post('/api/auth/login', { email, password });
            storage.set(JSON.stringify(data));   // tab-specific session
            setUser(data);
            setupAxiosInterceptor(data.token);
            return { success: true, isAdmin: data.isAdmin };
        } catch (error) {
            const msg =
                error.response?.data?.message ||
                (typeof error.response?.data === 'string' ? error.response.data : null) ||
                (error.code === 'ERR_NETWORK' ? 'Cannot reach server. Is it running?' : null) ||
                error.message ||
                'Login failed. Please try again.';
            return { success: false, message: msg };
        }
    };

    const register = async (name, email, password, role = 'student', adminSecret = '') => {
        try {
            const { data } = await axios.post('/api/auth/register', {
                name, email, password, role, adminSecret,
            });
            storage.set(JSON.stringify(data));   // tab-specific session
            setUser(data);
            setupAxiosInterceptor(data.token);
            return { success: true, isAdmin: data.isAdmin };
        } catch (error) {
            const msg =
                error.response?.data?.message ||
                (typeof error.response?.data === 'string' ? error.response.data : null) ||
                (error.code === 'ERR_NETWORK' ? 'Cannot reach server. Is it running?' : null) ||
                error.message ||
                'Registration failed. Please try again.';
            return { success: false, message: msg };
        }
    };

    const logout = () => {
        storage.remove();           // removes only from this tab's sessionStorage
        setUser(null);
        setupAxiosInterceptor(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, register, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};
