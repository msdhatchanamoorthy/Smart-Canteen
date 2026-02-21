import { useState, useEffect } from 'react';
import axios from 'axios';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
    ResponsiveContainer, PieChart, Pie, Cell,
    LineChart, Line, ReferenceLine, Area, AreaChart,
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import CountUp from 'react-countup';
import {
    DollarSign, ShoppingBag, Package, Trash2,
    TrendingUp, AlertCircle, RefreshCw, Activity,
    Shield, User, Clock, QrCode
} from 'lucide-react';
import { StatCardSkeleton } from '../components/Skeleton';
import QRMenuSystem from '../components/QRMenuSystem';

const COLORS = ['#6366f1', '#f59e0b', '#22c55e', '#ef4444'];

// ─── Custom Tooltip for charts ────────────────────────────────────────────────
const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="bg-white border border-gray-100 rounded-2xl shadow-xl px-4 py-3 text-sm">
            <p className="font-bold text-gray-700 mb-1">{label}</p>
            {payload.map(p => (
                <p key={p.name} style={{ color: p.color }} className="font-semibold">
                    {p.name}: ₹{p.value?.toLocaleString()}
                </p>
            ))}
        </div>
    );
};

// ─── Tabs ─────────────────────────────────────────────────────────────────────
const TABS = [
    { id: 'overview', label: '📊 Overview', icon: Activity },
    { id: 'forecast', label: '📈 Forecast', icon: TrendingUp },
    { id: 'audit', label: '🛡 Audit Log', icon: Shield },
];

// ─── AdminDashboard ───────────────────────────────────────────────────────────
const AdminDashboard = () => {
    const [analytics, setAnalytics] = useState(null);
    const [totalUsers, setTotalUsers] = useState(0);
    const [auditLogs, setAuditLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [usersLoading, setUsersLoading] = useState(false);
    const [auditLoading, setAuditLoading] = useState(false);
    const [error, setError] = useState('');
    const [tab, setTab] = useState('overview');
    const [refreshKey, setRefreshKey] = useState(0);

    const fetchAnalytics = async () => {
        setLoading(true); setError('');
        try {
            const { data } = await axios.get('/api/admin/analytics');
            setAnalytics(data);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load analytics. Are you logged in as admin?');
        } finally { setLoading(false); }
    };

    const fetchTotalUsers = async () => {
        setUsersLoading(true);
        try {
            const { data } = await axios.get('/api/admin/total-users');
            setTotalUsers(data.totalUsers || 0);
        } catch (err) {
            console.error("Total users fetch error:", err);
        } finally { setUsersLoading(false); }
    };

    const fetchAuditLogs = async () => {
        setAuditLoading(true);
        try {
            const { data } = await axios.get('/api/admin/audit-logs?limit=50');
            setAuditLogs(data.logs || []);
        } catch { /* non-critical */ } finally { setAuditLoading(false); }
    };

    useEffect(() => {
        fetchAnalytics();
        fetchTotalUsers();
    }, [refreshKey]);

    useEffect(() => {
        if (tab === 'audit') fetchAuditLogs();
    }, [tab]);

    // Build forecast chart data (last 14 days + tomorrow prediction)
    const forecastChartData = analytics ? [
        ...analytics.dailyRevenue.map(d => ({ ...d, type: 'actual' })),
        {
            date: 'Tomorrow',
            label: 'Tomorrow (est.)',
            revenue: analytics.forecastedRevenue,
            forecast: analytics.forecastedRevenue,
            type: 'forecast',
        },
    ] : [];

    const stats = analytics ? [
        { title: 'Total Revenue', value: analytics.revenue ?? 0, prefix: '₹', icon: <DollarSign className="h-6 w-6" />, iconBg: 'bg-green-100 text-green-600', change: `Today: ${analytics.todayOrders || 0} orders` },
        { title: 'Registered Users', value: totalUsers, icon: <User className="h-6 w-6" />, iconBg: 'bg-orange-100 text-orange-600', loading: usersLoading },
        { title: 'Total Orders', value: analytics.totalOrders ?? 0, icon: <ShoppingBag className="h-6 w-6" />, iconBg: 'bg-blue-100 text-blue-600', change: `${analytics.pendingOrders ?? 0} pending` },
        { title: 'Products', value: analytics.productCount ?? 0, icon: <Package className="h-6 w-6" />, iconBg: 'bg-indigo-100 text-indigo-600' },
    ] : [];

    // ── Loading skeleton ─────────────────────────────────────────────────
    if (loading) return (
        <div>
            <div className="flex justify-between items-center mb-8">
                <div className="space-y-2">
                    <div className="h-7 w-52 bg-gray-200 rounded-lg animate-pulse" />
                    <div className="h-4 w-36 bg-gray-100 rounded animate-pulse" />
                </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
                {[...Array(4)].map((_, i) => <StatCardSkeleton key={i} />)}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white rounded-2xl h-72 animate-pulse border border-gray-100" />
                <div className="bg-white rounded-2xl h-72 animate-pulse border border-gray-100" />
            </div>
        </div>
    );

    // ── Error state ──────────────────────────────────────────────────────
    if (error) return (
        <div className="flex flex-col items-center justify-center py-20">
            <AlertCircle className="h-12 w-12 text-red-400 mb-4" />
            <p className="text-red-600 font-semibold mb-2">Dashboard Error</p>
            <p className="text-gray-500 text-sm mb-6 text-center max-w-sm">{error}</p>
            <button onClick={() => setRefreshKey(k => k + 1)} className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-semibold hover:bg-indigo-700 transition">
                <RefreshCw className="h-4 w-4" /> Retry
            </button>
        </div>
    );

    const chartData = [
        { name: 'Revenue', amount: analytics.revenue, fill: '#6366f1' },
        { name: 'Expenses', amount: analytics.expenses || 0, fill: '#f59e0b' },
        { name: 'Profit', amount: analytics.profit || 0, fill: '#22c55e' },
        { name: 'Waste', amount: analytics.wasteValue || 0, fill: '#ef4444' },
    ];

    return (
        <div>
            {/* Header */}
            <div className="flex flex-wrap justify-between items-start gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
                    <p className="text-gray-500 text-sm mt-0.5">Live canteen analytics</p>
                </div>
                <div className="flex items-center gap-3">
                    <QRMenuSystem />
                    <button
                        onClick={() => setRefreshKey(k => k + 1)}
                        className="flex items-center gap-2 text-sm text-gray-600 hover:text-indigo-600 bg-white border border-gray-200 px-3 py-2 rounded-xl transition"
                    >
                        <RefreshCw className="h-4 w-4" /> Refresh
                    </button>
                </div>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
                {stats.map((stat, i) => (
                    <motion.div
                        key={stat.title}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.08 }}
                        whileHover={{ y: -4, boxShadow: '0 12px 40px rgba(0,0,0,0.08)' }}
                        className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex items-center gap-4"
                    >
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${stat.iconBg}`}>
                            {stat.icon}
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-0.5">{stat.title}</p>
                            <p className="text-2xl font-bold text-gray-900">
                                {stat.prefix}
                                <CountUp end={stat.value} duration={1.4} separator="," />
                            </p>
                            {stat.change && (
                                <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1">
                                    <TrendingUp className="h-3 w-3 text-green-500" /> {stat.change}
                                </p>
                            )}
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Low Stock Alerts */}
            {analytics.lowStockItems?.length > 0 && (
                <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="mb-8"
                >
                    <div className="bg-amber-50 border-2 border-amber-200 rounded-[2rem] p-6 shadow-sm">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-amber-500 rounded-xl">
                                    <AlertCircle className="h-5 w-5 text-white" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-black text-amber-900">Low Stock Warnings</h3>
                                    <p className="text-amber-700/70 text-sm font-medium">Items that need replenishment soon</p>
                                </div>
                            </div>
                            <Link to="/admin/products" className="text-sm font-black text-amber-700 hover:bg-amber-100 px-4 py-2 rounded-xl transition">
                                View Products →
                            </Link>
                        </div>
                        <div className="flex flex-wrap gap-3">
                            {analytics.lowStockItems.map(item => (
                                <div
                                    key={item._id}
                                    className={`px-4 py-3 rounded-2xl border-2 flex items-center gap-3 transition-transform hover:scale-105 ${item.stock === 0
                                            ? 'bg-red-100 border-red-200 text-red-900'
                                            : 'bg-white border-amber-200 text-amber-900'
                                        }`}
                                >
                                    <span className="font-black text-sm">{item.name}</span>
                                    <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black uppercase ${item.stock === 0 ? 'bg-red-500 text-white' : 'bg-amber-200 text-amber-700'
                                        }`}>
                                        {item.stock === 0 ? 'Out of Stock' : `${item.stock} LEFT`}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </motion.div>
            )}

            {/* Tabs */}
            <div className="flex gap-1 bg-gray-100 p-1 rounded-2xl mb-6 w-fit">
                {TABS.map(t => (
                    <button
                        key={t.id}
                        onClick={() => setTab(t.id)}
                        className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${tab === t.id ? 'bg-white shadow text-indigo-700' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        {t.label}
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            <AnimatePresence mode="wait">
                {/* ── OVERVIEW ─────────────────────────────────────────── */}
                {tab === 'overview' && (
                    <motion.div
                        key="overview"
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -12 }}
                        className="grid grid-cols-1 lg:grid-cols-3 gap-6"
                    >
                        {/* Bar Chart */}
                        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                            <h3 className="text-base font-bold text-gray-800 mb-5">Revenue vs Expenses vs Profit</h3>
                            <ResponsiveContainer width="100%" height={240}>
                                <BarChart data={chartData} barSize={40}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#6b7280' }} />
                                    <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Bar dataKey="amount" radius={[8, 8, 0, 0]}>
                                        {chartData.map((entry, i) => (
                                            <Cell key={i} fill={entry.fill} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>

                        {/* Pie Chart */}
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                            <h3 className="text-base font-bold text-gray-800 mb-5">Distribution</h3>
                            <ResponsiveContainer width="100%" height={180}>
                                <PieChart>
                                    <Pie data={chartData} cx="50%" cy="50%" outerRadius={72} dataKey="amount" labelLine={false}>
                                        {chartData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                                    </Pie>
                                    <Tooltip formatter={v => `₹${v}`} />
                                </PieChart>
                            </ResponsiveContainer>
                            <div className="space-y-2 mt-3">
                                {chartData.map((entry, i) => (
                                    <div key={entry.name} className="flex items-center justify-between text-sm">
                                        <div className="flex items-center gap-2">
                                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                                            <span className="text-gray-600">{entry.name}</span>
                                        </div>
                                        <span className="font-semibold text-gray-800">₹{entry.amount?.toLocaleString()}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                )}

                {/* ── FORECAST ─────────────────────────────────────────── */}
                {tab === 'forecast' && (
                    <motion.div
                        key="forecast"
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -12 }}
                        className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6"
                    >
                        <div className="flex justify-between items-center mb-6">
                            <div>
                                <h3 className="text-base font-bold text-gray-800">14-Day Revenue Trend + Forecast</h3>
                                <p className="text-xs text-gray-500 mt-0.5">Shaded area = actual · Triangle = predicted tomorrow</p>
                            </div>
                            <div className="text-right">
                                <p className="text-xs text-gray-400">Tomorrow's forecast</p>
                                <p className="text-xl font-bold text-indigo-600">₹{analytics.forecastedRevenue?.toLocaleString()}</p>
                            </div>
                        </div>
                        <ResponsiveContainer width="100%" height={300}>
                            <AreaChart data={forecastChartData}>
                                <defs>
                                    <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.18} />
                                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="forecastGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.25} />
                                        <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#9ca3af' }} interval={1} />
                                <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} />
                                <Tooltip content={<CustomTooltip />} />
                                <Area type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2.5}
                                    fill="url(#revenueGrad)" name="Revenue" connectNulls />
                                <Area type="monotone" dataKey="forecast" stroke="#f59e0b" strokeWidth={2.5}
                                    strokeDasharray="6 3" fill="url(#forecastGrad)" name="Forecast" dot={{ r: 6, fill: '#f59e0b' }} />
                            </AreaChart>
                        </ResponsiveContainer>

                        {/* Daily revenue table */}
                        <div className="mt-6 overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="text-left text-xs text-gray-400 uppercase tracking-wide border-b border-gray-100">
                                        <th className="pb-2 pr-4">Date</th>
                                        <th className="pb-2 pr-4">Revenue</th>
                                        <th className="pb-2">vs. avg</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {(() => {
                                        const avg = analytics.dailyRevenue.reduce((s, d) => s + d.revenue, 0) / (analytics.dailyRevenue.length || 1);
                                        return analytics.dailyRevenue.slice(-7).reverse().map(d => (
                                            <tr key={d.date} className="border-b border-gray-50 hover:bg-gray-50 transition">
                                                <td className="py-2 pr-4 text-gray-600 font-medium">{d.label}</td>
                                                <td className="py-2 pr-4 font-bold text-gray-900">₹{d.revenue.toLocaleString()}</td>
                                                <td className="py-2">
                                                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${d.revenue >= avg ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                        {d.revenue >= avg ? '↑' : '↓'} {Math.abs(((d.revenue - avg) / (avg || 1)) * 100).toFixed(0)}%
                                                    </span>
                                                </td>
                                            </tr>
                                        ));
                                    })()}
                                    <tr className="border-t-2 border-indigo-100">
                                        <td className="py-2 pr-4 text-indigo-600 font-bold">Tomorrow (est.)</td>
                                        <td className="py-2 pr-4 font-bold text-indigo-700">₹{analytics.forecastedRevenue?.toLocaleString()}</td>
                                        <td className="py-2"><span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700">AI Forecast</span></td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </motion.div>
                )}

                {/* ── AUDIT LOG ─────────────────────────────────────────── */}
                {tab === 'audit' && (
                    <motion.div
                        key="audit"
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -12 }}
                        className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
                    >
                        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                            <h3 className="font-bold text-gray-800">Admin Activity Audit Trail</h3>
                            <button onClick={fetchAuditLogs} className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-indigo-600 transition">
                                <RefreshCw className="h-3.5 w-3.5" /> Refresh
                            </button>
                        </div>

                        {auditLoading ? (
                            <div className="p-8 text-center text-gray-400 text-sm">Loading audit logs...</div>
                        ) : auditLogs.length === 0 ? (
                            <div className="p-12 text-center">
                                <Shield className="h-10 w-10 text-gray-200 mx-auto mb-3" />
                                <p className="text-gray-400 text-sm">No admin actions recorded yet.<br />Actions appear here as admins interact with the system.</p>
                            </div>
                        ) : (
                            <div className="divide-y divide-gray-50">
                                {auditLogs.map((log, i) => (
                                    <motion.div
                                        key={log._id}
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: i * 0.02 }}
                                        className="px-6 py-3.5 flex items-start gap-3 hover:bg-gray-50 transition"
                                    >
                                        <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center flex-shrink-0 text-indigo-600 font-bold text-sm">
                                            {log.adminName?.charAt(0).toUpperCase()}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <span className="text-sm font-bold text-gray-800">{log.adminName}</span>
                                                <span className="bg-indigo-50 text-indigo-700 text-xs font-mono font-semibold px-2 py-0.5 rounded-md">
                                                    {log.action}
                                                </span>
                                                {log.target && (
                                                    <span className="text-xs text-gray-400 truncate max-w-[120px]">{log.target}</span>
                                                )}
                                            </div>
                                            {log.details && Object.keys(log.details).length > 0 && (
                                                <p className="text-xs text-gray-500 mt-0.5 font-mono">
                                                    {JSON.stringify(log.details)}
                                                </p>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-1 text-xs text-gray-400 flex-shrink-0">
                                            <Clock className="h-3 w-3" />
                                            {new Date(log.createdAt).toLocaleString('en-IN', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' })}
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default AdminDashboard;
