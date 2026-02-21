import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { ShoppingCart, User, LogOut, LayoutDashboard, Coffee, ClipboardList } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';

const Navbar = () => {
    const { user, logout } = useAuth();
    const { getCartCount } = useCart();
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);
    const cartCount = getCartCount ? getCartCount() : 0;

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const navLinks = [
        { to: '/menu', label: 'Menu' },
        { to: '/leaderboard', label: 'Leaderboard' },
    ];

    return (
        <nav className="bg-white/80 backdrop-blur-xl border-b border-gray-200/60 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-2.5 group">
                        <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                            <Coffee className="h-4 w-4 text-white" />
                        </div>
                        <span className="text-lg font-bold text-gray-900 tracking-tight">Smart Canteen</span>
                    </Link>

                    {/* Desktop Links */}
                    <div className="hidden md:flex items-center gap-1">
                        {navLinks.map(({ to, label }) => (
                            <NavLink
                                key={to}
                                to={to}
                                className={({ isActive }) =>
                                    `px-3.5 py-2 rounded-xl text-sm font-medium transition-all ${isActive
                                        ? 'text-indigo-600 bg-indigo-50'
                                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                                    }`
                                }
                            >
                                {label}
                            </NavLink>
                        ))}
                    </div>

                    {/* Right side actions */}
                    <div className="flex items-center gap-2">
                        {/* Cart */}
                        <Link to="/cart" className="relative p-2 text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all">
                            <ShoppingCart className="h-5 w-5" />
                            <AnimatePresence>
                                {cartCount > 0 && (
                                    <motion.span
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        exit={{ scale: 0 }}
                                        className="absolute -top-0.5 -right-0.5 bg-indigo-600 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center"
                                    >
                                        {cartCount}
                                    </motion.span>
                                )}
                            </AnimatePresence>
                        </Link>

                        {user ? (
                            <>
                                {/* Orders */}
                                <Link to="/orders" className="hidden md:flex p-2 text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all" title="My Orders">
                                    <ClipboardList className="h-5 w-5" />
                                </Link>

                                {/* Admin Dashboard shortcut */}
                                {user.isAdmin && (
                                    <Link to="/admin" className="hidden md:flex p-2 text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all" title="Admin Panel">
                                        <LayoutDashboard className="h-5 w-5" />
                                    </Link>
                                )}

                                {/* User avatar dropdown */}
                                <div className="relative">
                                    <button
                                        onClick={() => setMenuOpen(!menuOpen)}
                                        className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 transition text-sm font-medium text-gray-700"
                                    >
                                        <div className="w-6 h-6 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs font-bold">
                                            {user.name?.charAt(0).toUpperCase()}
                                        </div>
                                        <span className="hidden md:inline max-w-[100px] truncate">{user.name}</span>
                                    </button>

                                    <AnimatePresence>
                                        {menuOpen && (
                                            <>
                                                {/* Backdrop */}
                                                <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                                                <motion.div
                                                    initial={{ opacity: 0, scale: 0.95, y: -8 }}
                                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                                    exit={{ opacity: 0, scale: 0.95, y: -8 }}
                                                    transition={{ duration: 0.15 }}
                                                    className="absolute right-0 top-full mt-2 w-52 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-20"
                                                >
                                                    <div className="px-4 py-3 border-b border-gray-50">
                                                        <p className="text-sm font-semibold text-gray-900 truncate">{user.name}</p>
                                                        <p className="text-xs text-gray-400 truncate">{user.email}</p>
                                                    </div>
                                                    <div className="py-1">
                                                        <Link to="/profile" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition">
                                                            <User className="h-4 w-4 text-gray-400" /> Profile
                                                        </Link>
                                                        <Link to="/orders" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition">
                                                            <ClipboardList className="h-4 w-4 text-gray-400" /> My Orders
                                                        </Link>
                                                        {user.isAdmin && (
                                                            <Link to="/admin" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-indigo-600 hover:bg-indigo-50 transition font-semibold">
                                                                <LayoutDashboard className="h-4 w-4" /> Admin Panel
                                                            </Link>
                                                        )}
                                                        <button
                                                            onClick={() => { setMenuOpen(false); handleLogout(); }}
                                                            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition"
                                                        >
                                                            <LogOut className="h-4 w-4" /> Sign Out
                                                        </button>
                                                    </div>
                                                </motion.div>
                                            </>
                                        )}
                                    </AnimatePresence>
                                </div>
                            </>
                        ) : (
                            <div className="flex items-center gap-2">
                                <Link to="/login" className="text-sm font-medium text-gray-600 hover:text-gray-900 px-3 py-2 rounded-xl hover:bg-gray-100 transition">
                                    Sign In
                                </Link>
                                <Link to="/register" className="text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-xl transition shadow-sm">
                                    Get Started
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
