import { useLocation, Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useEffect, useState } from 'react';
import axios from 'axios';
import {
    LayoutDashboard, ShoppingBag, Coffee, LogOut,
    ClipboardList, Package, ChevronRight, User
} from 'lucide-react';

const AdminLayout = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [totalUsers, setTotalUsers] = useState(0);

    const fetchTotalUsers = async () => {
        try {
            const { data } = await axios.get('/api/admin/total-users');
            setTotalUsers(data.totalUsers || 0);
        } catch (err) {
            console.error('Failed to fetch total users for sidebar badge');
        }
    };

    useEffect(() => {
        if (user?.isAdmin) {
            fetchTotalUsers();
            const interval = setInterval(fetchTotalUsers, 30000); // 30s auto-refresh
            return () => clearInterval(interval);
        }
    }, [user]);

    // Auth is already guaranteed by AdminRoute in App.jsx — no redirect logic needed here
    if (!user?.isAdmin) return null;

    const navItems = [
        { name: 'Dashboard', path: '/admin', icon: <LayoutDashboard className="h-5 w-5" />, exact: true },
        { name: 'Products', path: '/admin/products', icon: <Coffee className="h-5 w-5" /> },
        { name: 'Orders', path: '/admin/orders', icon: <ClipboardList className="h-5 w-5" /> },
        { name: 'Users', path: '/admin/users', icon: <User className="h-5 w-5" />, badge: totalUsers },
    ];

    const isActive = (path, exact) =>
        exact ? location.pathname === path : location.pathname.startsWith(path);

    return (
        <div className="flex h-screen bg-gray-100 overflow-hidden">
            {/* Sidebar */}
            <aside className="w-64 bg-gray-900 text-white flex flex-col flex-shrink-0">
                {/* Brand */}
                <div className="px-6 py-5 border-b border-gray-800">
                    <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                            <ShoppingBag className="h-4 w-4 text-white" />
                        </div>
                        <div>
                            <p className="text-sm font-bold text-white">Smart Canteen</p>
                            <p className="text-xs text-gray-400">Admin Panel</p>
                        </div>
                    </div>
                </div>

                {/* Nav */}
                <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
                    {navItems.map((item) => {
                        const active = isActive(item.path, item.exact);
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-sm font-medium group ${active
                                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/40'
                                    : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                                    }`}
                            >
                                <span className={active ? 'text-white' : 'text-gray-500 group-hover:text-white'}>{item.icon}</span>
                                <span className="flex-1">{item.name}</span>
                                {item.badge > 0 && (
                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${active ? 'bg-white text-indigo-600' : 'bg-gray-800 text-gray-400 group-hover:bg-indigo-500 group-hover:text-white'
                                        }`}>
                                        {item.badge}
                                    </span>
                                )}
                                {active && <ChevronRight className="h-4 w-4 ml-auto opacity-60" />}
                            </Link>
                        );
                    })}
                </nav>

                {/* User info + logout */}
                <div className="px-3 py-4 border-t border-gray-800">
                    <div className="flex items-center gap-3 px-3 py-2 mb-2">
                        <div className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                            {user.name?.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                            <p className="text-sm font-semibold text-white truncate">{user.name}</p>
                            <p className="text-xs text-gray-500 truncate">{user.email}</p>
                        </div>
                    </div>
                    <button
                        onClick={() => { logout(); navigate('/login', { replace: true }); }}
                        className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-gray-400 hover:text-red-400 hover:bg-gray-800 rounded-xl transition-all"
                    >
                        <LogOut className="h-4 w-4" />
                        Sign Out
                    </button>
                </div>
            </aside>

            {/* Page content */}
            <div className="flex-1 overflow-auto">
                <div className="p-8">
                    <Outlet />
                </div>
            </div>
        </div>
    );
};

export default AdminLayout;
