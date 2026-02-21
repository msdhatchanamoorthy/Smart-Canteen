import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LogOut, User, Mail, Shield, ClipboardList, Star } from 'lucide-react';

const Profile = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login', { replace: true });
    };

    if (!user) return null;

    const initial = user.name?.charAt(0).toUpperCase();
    const stats = [
        { label: 'Loyalty Points', value: user.loyaltyPoints ?? 0, icon: <Star className="h-5 w-5 text-yellow-500" />, color: 'bg-yellow-50' },
        { label: 'Role', value: user.isAdmin ? 'Admin' : 'Student', icon: <Shield className="h-5 w-5 text-indigo-500" />, color: 'bg-indigo-50' },
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-start justify-center pt-16 px-4">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-md"
            >
                {/* Profile Card */}
                <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
                    {/* Hero */}
                    <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-8 py-10 text-center relative">
                        <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg text-3xl font-bold text-indigo-600">
                            {initial}
                        </div>
                        <h2 className="text-xl font-bold text-white">{user.name}</h2>
                        <p className="text-indigo-200 text-sm">{user.email}</p>
                        {user.isAdmin && (
                            <span className="inline-flex items-center gap-1 mt-2 bg-white/20 text-white text-xs font-semibold px-3 py-1 rounded-full">
                                <Shield className="h-3 w-3" /> Admin
                            </span>
                        )}
                    </div>

                    <div className="p-6 space-y-4">
                        {/* Stats */}
                        <div className="grid grid-cols-2 gap-3">
                            {stats.map((s) => (
                                <div key={s.label} className={`${s.color} rounded-2xl p-4 flex items-center gap-3`}>
                                    {s.icon}
                                    <div>
                                        <p className="text-xs text-gray-500 font-medium">{s.label}</p>
                                        <p className="text-base font-bold text-gray-900">{s.value}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Info rows */}
                        <div className="bg-gray-50 rounded-2xl overflow-hidden divide-y divide-gray-100">
                            <div className="flex items-center gap-3 px-4 py-3.5">
                                <User className="h-4 w-4 text-gray-400" />
                                <div>
                                    <p className="text-xs text-gray-400">Full Name</p>
                                    <p className="text-sm font-semibold text-gray-800">{user.name}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 px-4 py-3.5">
                                <Mail className="h-4 w-4 text-gray-400" />
                                <div>
                                    <p className="text-xs text-gray-400">Email</p>
                                    <p className="text-sm font-semibold text-gray-800">{user.email}</p>
                                </div>
                            </div>
                        </div>

                        {/* Actions */}
                        <button
                            onClick={() => navigate('/orders')}
                            className="w-full flex items-center justify-center gap-2 bg-indigo-50 text-indigo-700 py-3 rounded-2xl font-semibold text-sm hover:bg-indigo-100 transition"
                        >
                            <ClipboardList className="h-4 w-4" /> View My Orders
                        </button>

                        {user.isAdmin && (
                            <button
                                onClick={() => navigate('/admin')}
                                className="w-full flex items-center justify-center gap-2 bg-purple-50 text-purple-700 py-3 rounded-2xl font-semibold text-sm hover:bg-purple-100 transition"
                            >
                                <Shield className="h-4 w-4" /> Go to Admin Panel
                            </button>
                        )}

                        <button
                            onClick={handleLogout}
                            className="w-full flex items-center justify-center gap-2 bg-red-50 text-red-600 py-3 rounded-2xl font-semibold text-sm hover:bg-red-100 transition"
                        >
                            <LogOut className="h-4 w-4" /> Sign Out
                        </button>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default Profile;
