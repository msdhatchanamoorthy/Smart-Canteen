import { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ClipboardList, CheckCircle, PackageCheck, Users,
    ArrowRight, Search, Plus, Loader2, X
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { TableRowSkeleton, OrderItemSkeleton } from '../components/Skeleton';

const statusConfig = {
    Placed: { color: 'bg-blue-100 text-blue-700', dot: 'bg-blue-500' },
    Preparing: { color: 'bg-yellow-100 text-yellow-700', dot: 'bg-yellow-500' },
    Ready: { color: 'bg-green-100 text-green-700', dot: 'bg-green-500' },
    Completed: { color: 'bg-gray-100 text-gray-600', dot: 'bg-gray-400' },
    Cancelled: { color: 'bg-red-100 text-red-700', dot: 'bg-red-500' },
};

const OrderHistory = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [splitCode, setSplitCode] = useState('');
    const [isJoining, setIsJoining] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const fetchOrders = async () => {
        setLoading(true);
        try {
            const params = filter !== 'all' ? `?filter=${filter}` : '';
            const { data } = await axios.get(`/api/orders/myorders${params}`);
            setOrders(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, [filter]);

    useEffect(() => {
        const handleConfirmEvent = (e) => {
            setOrders(current => current.map(order =>
                order._id === e.detail.orderId
                    ? { ...order, status: 'Preparing' }
                    : order
            ));
        };
        window.addEventListener('ORDER_CONFIRMED_SOC', handleConfirmEvent);
        return () => window.removeEventListener('ORDER_CONFIRMED_SOC', handleConfirmEvent);
    }, []);

    const handleJoinSplit = async (e) => {
        e.preventDefault();
        if (!splitCode) return;
        setIsJoining(true);
        setError('');
        try {
            const { data } = await axios.post('/api/orders/join-split', { splitCode: splitCode.toUpperCase() });
            navigate(`/orders/${data._id}`);
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid Split Code');
        } finally {
            setIsJoining(false);
        }
    };

    const filters = [
        { key: 'all', label: 'All' },
        { key: 'month', label: 'Month' },
        { key: 'completed', label: 'Done' },
    ];

    return (
        <div className="min-h-screen bg-gray-50 py-10 px-4">
            <div className="max-w-3xl mx-auto pb-24">
                <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-3">
                        <div className="bg-indigo-600 p-2.5 rounded-2xl shadow-indigo-100 shadow-xl">
                            <ClipboardList className="h-6 w-6 text-white" />
                        </div>
                        <h1 className="text-3xl font-black text-gray-900">My Orders</h1>
                    </div>
                </div>

                {/* Join Split Section */}
                <div className="bg-white rounded-[2rem] p-6 mb-8 border border-gray-100 shadow-xl shadow-indigo-100/10">
                    <h3 className="text-lg font-black text-gray-900 mb-4 flex items-center gap-2">
                        <Users className="h-5 w-5 text-indigo-600" />
                        Join Group Order
                    </h3>
                    <form onSubmit={handleJoinSplit} className="relative">
                        <input
                            type="text"
                            placeholder="Enter 6-digit Split Code (e.g. A1B2C3)"
                            value={splitCode}
                            onChange={(e) => setSplitCode(e.target.value.toUpperCase())}
                            className="w-full bg-gray-50 border-2 border-transparent focus:border-indigo-500 focus:bg-white rounded-2xl px-5 py-4 font-bold text-gray-700 outline-none transition-all pr-16"
                        />
                        <button
                            type="submit"
                            disabled={isJoining || !splitCode}
                            className="absolute right-2 top-2 bottom-2 bg-indigo-600 text-white w-12 rounded-xl flex items-center justify-center hover:bg-indigo-700 transition disabled:opacity-50"
                        >
                            {isJoining ? <Loader2 className="h-5 w-5 animate-spin" /> : <ArrowRight className="h-5 w-5" />}
                        </button>
                    </form>
                    <AnimatePresence>
                        {error && (
                            <motion.p
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="text-red-500 text-xs font-bold mt-3 ml-1 flex items-center gap-1"
                            >
                                <X className="h-3 w-3" /> {error}
                            </motion.p>
                        )}
                    </AnimatePresence>
                </div>

                {/* Filters */}
                <div className="flex gap-2 mb-6 bg-white w-fit p-1.5 rounded-2xl border border-gray-100 shadow-sm">
                    {filters.map(f => (
                        <button
                            key={f.key}
                            onClick={() => setFilter(f.key)}
                            className={`px-5 py-2 rounded-xl text-sm font-black transition-all ${filter === f.key
                                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100'
                                : 'text-gray-400 hover:text-gray-600'
                                }`}
                        >
                            {f.label}
                        </button>
                    ))}
                </div>

                {/* Orders Content */}
                {loading ? (
                    <div className="space-y-4">
                        {[...Array(3)].map((_, i) => <OrderItemSkeleton key={i} />)}
                    </div>
                ) : orders.length === 0 ? (
                    <div className="text-center py-24 bg-white rounded-[3rem] border border-dashed border-gray-200">
                        <ClipboardList className="h-16 w-16 text-gray-100 mx-auto mb-4" />
                        <p className="text-gray-400 font-bold">No orders to show yet.</p>
                        <Link to="/menu" className="mt-4 inline-block text-indigo-600 font-black underline">Order Something!</Link>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {orders.map((order, i) => {
                            const cfg = statusConfig[order.status] || statusConfig['Placed'];
                            return (
                                <motion.div
                                    key={order._id}
                                    initial={{ opacity: 0, y: 15 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.05 }}
                                >
                                    <Link to={`/orders/${order._id}`}>
                                        <div className="bg-white rounded-[2rem] p-6 border border-gray-100 hover:shadow-2xl hover:shadow-indigo-100/30 transition-all group">
                                            <div className="flex justify-between items-start">
                                                <div className="space-y-1">
                                                    <div className="flex items-center gap-2">
                                                        <span className="font-mono text-[10px] font-black bg-gray-50 text-indigo-600 px-3 py-1 rounded-full border border-gray-100">
                                                            {order.tokenNumber}
                                                        </span>
                                                        {order.isSplit && (
                                                            <span className="bg-amber-50 text-amber-600 text-[10px] font-black px-3 py-1 rounded-full flex items-center gap-1 border border-amber-100">
                                                                <Users className="h-2.5 w-2.5" /> GROUP
                                                            </span>
                                                        )}
                                                        <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest ${cfg.color}`}>
                                                            {order.status}
                                                        </span>
                                                    </div>
                                                    <p className="text-gray-900 font-black text-lg pt-1 group-hover:text-indigo-600 transition">
                                                        {order.orderItems.map(i => `${i.qty}× ${i.name}`).join(', ')}
                                                    </p>
                                                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                                                        {new Date(order.createdAt).toLocaleDateString('en-IN', { dateStyle: 'long' })}
                                                    </p>
                                                </div>
                                                <div className="text-right flex-shrink-0">
                                                    <p className="text-2xl font-black text-indigo-600 tracking-tighter">₹{order.totalPrice}</p>
                                                    <p className={`text-[10px] mt-1 font-black uppercase tracking-widest ${order.isPaid ? 'text-green-500' : 'text-amber-500'}`}>
                                                        {order.isPaid ? 'Payment Done ✓' : 'Payment Overdue ⚠️'}
                                                    </p>
                                                </div>
                                            </div>

                                            {order.status === 'Ready' && (
                                                <motion.div
                                                    animate={{ x: [0, 5, 0] }}
                                                    transition={{ repeat: Infinity, duration: 2 }}
                                                    className="mt-4 bg-green-50 text-green-700 text-xs font-black px-5 py-3 rounded-2xl flex items-center gap-3 border border-green-100 shadow-sm"
                                                >
                                                    <PackageCheck className="h-5 w-5" />
                                                    FOOD IS READY! CLICK TO CLAIM.
                                                </motion.div>
                                            )}
                                        </div>
                                    </Link>
                                </motion.div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default OrderHistory;
