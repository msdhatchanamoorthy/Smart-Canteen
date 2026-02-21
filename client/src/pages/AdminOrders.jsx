import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ClipboardList, CheckCircle, Clock, Truck, RefreshCw,
    AlertCircle, Filter, Search, X, ChevronDown, User, Calendar, CreditCard, ShoppingBag
} from 'lucide-react';
import { OrderItemSkeleton } from '../components/Skeleton';
import { fixImageUrl } from '../utils/imageUtils';
import { useSocket } from '../context/SocketContext';
import { sounds } from '../utils/sounds';
import { ThumbsUp, ThumbsDown } from 'lucide-react';

// ─── Status configuration ─────────────────────────────────────────────────────
const STATUS_OPTIONS = ['Pending', 'Approved', 'Preparing', 'Ready', 'Completed', 'Cancelled', 'Rejected'];

const STATUS_STYLING = {
    Pending: 'bg-indigo-100 text-indigo-700 border-indigo-200',
    Approved: 'bg-blue-100 text-blue-700 border-blue-200',
    Preparing: 'bg-amber-100 text-amber-700 border-amber-200',
    Ready: 'bg-green-100 text-green-700 border-green-200',
    Completed: 'bg-gray-100 text-gray-500 border-gray-200',
    Cancelled: 'bg-red-100 text-red-600 border-red-200',
    Rejected: 'bg-rose-100 text-rose-700 border-rose-200',
};

const AdminOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(null);
    const [error, setError] = useState('');
    const [filter, setFilter] = useState('All');
    const [search, setSearch] = useState('');
    const [toast, setToast] = useState(null);
    const [newOrderIds, setNewOrderIds] = useState(new Set());
    const socket = useSocket();

    const showToast = (msg, type = 'success') => {
        setToast({ msg, type });
        setTimeout(() => setToast(null), 3000);
    };

    const fetchOrders = useCallback(async () => {
        try {
            // Using the specific admin all-orders path
            const { data } = await axios.get('/api/admin/all-orders');
            setOrders(data);
            setError('');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to fetch orders');
        } finally { setLoading(false); }
    }, []);

    useEffect(() => {
        fetchOrders();
    }, [fetchOrders]);

    // Feature 2: Socket.io Real-time notifications
    useEffect(() => {
        if (!socket) return;

        const handleNewOrder = (order) => {
            setOrders(prev => [order, ...prev.filter(o => o._id !== order._id)]);
            showToast(`New Order Received from ${order.userName || 'Customer'}!`, 'info');
            sounds.notification();

            // Mark as new for highlighting
            setNewOrderIds(prev => new Set(prev).add(order._id));
            setTimeout(() => {
                setNewOrderIds(prev => {
                    const updated = new Set(prev);
                    updated.delete(order._id);
                    return updated;
                });
            }, 10000); // Highlight for 10 seconds
        };

        socket.on('newOrder', handleNewOrder);
        return () => socket.off('newOrder', handleNewOrder);
    }, [socket]);

    const handleStatusUpdate = async (id, newStatus) => {
        setUpdating(id);
        try {
            await axios.put(`/api/orders/${id}/status`, { status: newStatus });
            setOrders(prev => prev.map(o => o._id === id ? { ...o, status: newStatus } : o));
            showToast(`Order status updated to ${newStatus}`);
        } catch (err) {
            showToast(err.response?.data?.message || 'Failed to update status', 'error');
        } finally { setUpdating(null); }
    };

    const filtered = orders.filter(o => {
        const matchStatus = filter === 'All' || o.status === filter;
        const matchSearch = !search ||
            o.tokenNumber?.toLowerCase().includes(search.toLowerCase()) ||
            o.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
            o.user?.email?.toLowerCase().includes(search.toLowerCase());
        return matchStatus && matchSearch;
    });

    return (
        <div className="space-y-6">
            {/* Toast Notification */}
            <AnimatePresence>
                {toast && (
                    <motion.div
                        initial={{ opacity: 0, y: -20, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -20, scale: 0.9 }}
                        className={`fixed top-6 right-6 z-[100] px-6 py-3.5 rounded-2xl shadow-2xl border text-sm font-bold flex items-center gap-3 ${toast.type === 'error' ? 'bg-red-50 border-red-200 text-red-800' : 'bg-green-50 border-green-200 text-green-800'
                            }`}
                    >
                        {toast.type === 'error' ? <AlertCircle className="h-5 w-5" /> : <CheckCircle className="h-5 w-5" />}
                        {toast.msg}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Header */}
            <div className="flex flex-wrap justify-between items-center gap-4 bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm">
                <div>
                    <h1 className="text-3xl font-black text-gray-900 tracking-tight">Order Lifecycle</h1>
                    <p className="text-gray-500 font-medium">Manage and monitor all customer orders</p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={fetchOrders}
                        className="p-3 bg-gray-50 text-gray-400 hover:text-indigo-600 rounded-2xl transition-all border border-gray-100 shadow-inner"
                        title="Refresh Data"
                    >
                        <RefreshCw className={`h-5 w-5 ${loading ? 'animate-spin' : ''}`} />
                    </button>
                    <div className="h-8 w-[1px] bg-gray-100 mx-2" />
                    <div className="flex bg-gray-50 p-1.5 rounded-2xl border border-gray-100">
                        {['All', 'Pending', 'Preparing', 'Ready'].map(f => (
                            <button
                                key={f}
                                onClick={() => setFilter(f)}
                                className={`px-4 py-2 rounded-[1.25rem] text-xs font-black transition-all ${filter === f ? 'bg-white text-indigo-600 shadow-md' : 'text-gray-400 hover:text-gray-600'
                                    }`}
                            >
                                {f}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Search & Bulk Analytics */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                <div className="lg:col-span-3 relative">
                    <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        placeholder="Search by token, customer name or email..."
                        className="w-full pl-14 pr-6 py-5 bg-white border border-gray-100 rounded-[2rem] font-bold text-gray-700 focus:ring-4 focus:ring-indigo-50 shadow-sm placeholder:text-gray-300 transition-all"
                    />
                </div>
                <div className="bg-indigo-600 rounded-[2rem] p-5 flex items-center justify-between text-white shadow-xl shadow-indigo-100">
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Filtered Total</p>
                        <p className="text-2xl font-black">₹{filtered.reduce((acc, o) => acc + o.totalPrice, 0).toLocaleString()}</p>
                    </div>
                    <div className="bg-white/20 p-3 rounded-2xl">
                        <ShoppingBag className="h-6 w-6" />
                    </div>
                </div>
            </div>

            {/* Orders List / Table */}
            <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50/50">
                                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Order ID / Token</th>
                                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Customer</th>
                                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Items</th>
                                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Total</th>
                                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">Status</th>
                                <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {loading ? (
                                [...Array(5)].map((_, i) => (
                                    <tr key={i} className="animate-pulse">
                                        <td colSpan="6" className="px-8 py-10"><div className="h-8 bg-gray-100 rounded-2xl w-full" /></td>
                                    </tr>
                                ))
                            ) : filtered.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="px-8 py-20 text-center">
                                        <ClipboardList className="h-16 w-16 text-gray-100 mx-auto mb-4" />
                                        <p className="text-gray-400 font-bold">No orders matched your criteria.</p>
                                    </td>
                                </tr>
                            ) : (
                                filtered.map(order => (
                                    <tr
                                        key={order._id}
                                        className={`hover:bg-gray-50/50 transition-all group ${newOrderIds.has(order._id) ? 'bg-indigo-50/50 animate-pulse border-l-4 border-l-indigo-500' : ''}`}
                                    >
                                        <td className="px-8 py-6">
                                            <div className="flex flex-col">
                                                <span className="text-sm font-black text-gray-900">#{order.tokenNumber?.split('-').pop()}</span>
                                                <span className="text-[10px] font-mono text-gray-400 truncate w-24">ID: {order._id.slice(-8)}</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center font-black text-sm border border-indigo-100 shadow-sm">
                                                    {order.user?.name?.charAt(0).toUpperCase()}
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="text-sm font-black text-gray-900">{order.user?.name || 'Guest'}</span>
                                                    <span className="text-[10px] text-gray-400 font-bold">{order.user?.email}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex flex-col gap-1">
                                                <p className="text-xs font-bold text-gray-700">
                                                    {order.orderItems.length} {order.orderItems.length === 1 ? 'Item' : 'Items'}
                                                </p>
                                                <p className="text-[10px] text-gray-400 font-medium truncate w-48">
                                                    {order.orderItems.map(i => `${i.qty}× ${i.name}`).join(', ')}
                                                </p>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex flex-col">
                                                <span className="text-sm font-black text-indigo-600 tracking-tight">₹{order.totalPrice}</span>
                                                <span className={`text-[9px] font-black uppercase tracking-wider ${order.isPaid ? 'text-green-500' : 'text-amber-500'}`}>
                                                    {order.isPaid ? 'Paid' : order.paymentMethod}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 text-center">
                                            <span className={`inline-flex px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${STATUS_STYLING[order.status]}`}>
                                                {order.status}
                                            </span>
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            {order.status === 'Pending' ? (
                                                <div className="flex justify-end gap-2">
                                                    <button
                                                        onClick={() => handleStatusUpdate(order._id, 'Approved')}
                                                        disabled={updating === order._id}
                                                        className="p-2 bg-green-500 text-white rounded-xl hover:bg-green-600 transition shadow-sm"
                                                        title="Approve"
                                                    >
                                                        <ThumbsUp className="h-4 w-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleStatusUpdate(order._id, 'Rejected')}
                                                        disabled={updating === order._id}
                                                        className="p-2 bg-red-500 text-white rounded-xl hover:bg-red-600 transition shadow-sm"
                                                        title="Reject"
                                                    >
                                                        <ThumbsDown className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            ) : (
                                                <select
                                                    disabled={updating === order._id}
                                                    value={order.status}
                                                    onChange={(e) => handleStatusUpdate(order._id, e.target.value)}
                                                    className="bg-gray-50 border border-gray-200 text-xs font-black rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-400 cursor-pointer disabled:opacity-50 appearance-none text-gray-700 pr-8 relative"
                                                    style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 24 24\' stroke=\'%23a1a1aa\'%3E%3Cpath stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'2\' d=\'M19 9l-7 7-7-7\'%3E%3C/path%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 0.5rem center', backgroundSize: '1rem' }}
                                                >
                                                    {STATUS_OPTIONS.map(opt => (
                                                        <option key={opt} value={opt}>{opt}</option>
                                                    ))}
                                                </select>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Footer / Mobile Hint */}
            <div className="flex items-center justify-between text-[10px] font-bold text-gray-400 uppercase tracking-widest px-8">
                <div className="flex items-center gap-2">
                    <Calendar className="h-3 w-3" />
                    Today's Overview
                </div>
                <div className="flex items-center gap-2">
                    <Clock className="h-3 w-3" />
                    Last Updated: {new Date().toLocaleTimeString()}
                </div>
            </div>
        </div>
    );
};

export default AdminOrders;
