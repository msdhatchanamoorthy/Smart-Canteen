import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ShoppingCart, Trash2, Plus, Minus, CreditCard,
    Banknote, Loader2, CheckCircle, AlertTriangle, X, Info, Users, Star
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { sounds } from '../utils/sounds';
import OrderSuccessModal from '../components/OrderSuccessModal';

// ─── Inline Toast System ──────────────────────────────────────────────────────
const TOAST_DURATION = 4000;

const ToastIcon = ({ type }) => {
    if (type === 'success') return <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />;
    if (type === 'error') return <AlertTriangle className="h-5 w-5 text-red-500   flex-shrink-0" />;
    return <Info className="h-5 w-5 text-blue-500  flex-shrink-0" />;
};

const ToastContainer = ({ toasts, dismiss }) => (
    <div className="fixed top-4 right-4 z-[100] space-y-2 w-80">
        <AnimatePresence>
            {toasts.map(t => (
                <motion.div
                    key={t.id}
                    initial={{ opacity: 0, x: 60, scale: 0.9 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: 60, scale: 0.9 }}
                    className={`flex items-start gap-3 px-4 py-3 rounded-2xl shadow-xl border text-sm font-medium
                        ${t.type === 'success' ? 'bg-green-50 border-green-200 text-green-800' :
                            t.type === 'error' ? 'bg-red-50   border-red-200   text-red-800' :
                                'bg-blue-50  border-blue-200  text-blue-800'}`}
                >
                    <ToastIcon type={t.type} />
                    <span className="flex-1">{t.message}</span>
                    <button onClick={() => dismiss(t.id)} className="opacity-50 hover:opacity-100 transition">
                        <X className="h-4 w-4" />
                    </button>
                </motion.div>
            ))}
        </AnimatePresence>
    </div>
);

const useToast = () => {
    const [toasts, setToasts] = useState([]);
    const timers = useRef({});
    const dismiss = useCallback((id) => {
        setToasts(prev => prev.filter(t => t.id !== id));
        if (timers.current[id]) clearTimeout(timers.current[id]);
    }, []);
    const toast = useCallback((message, type = 'info') => {
        const id = Date.now();
        setToasts(prev => [...prev, { id, message, type }]);
        timers.current[id] = setTimeout(() => dismiss(id), TOAST_DURATION);
    }, [dismiss]);
    return { toasts, toast, dismiss };
};

let razorpayScriptLoaded = false;
const loadRazorpayScript = () => new Promise((resolve) => {
    if (razorpayScriptLoaded || window.Razorpay) {
        razorpayScriptLoaded = true;
        return resolve(true);
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => { razorpayScriptLoaded = true; resolve(true); };
    script.onerror = () => resolve(false);
    document.head.appendChild(script);
});

const Cart = () => {
    const { cartItems, addToCart, removeFromCart, clearCart, getCartTotal } = useCart();
    const { user } = useAuth();
    const navigate = useNavigate();
    const { toasts, toast, dismiss } = useToast();

    const [paymentMethod, setPaymentMethod] = useState('COD');
    const [isSplit, setIsSplit] = useState(false);
    const [loading, setLoading] = useState(false);
    const [razorpayReady, setRazorpayReady] = useState(false);
    const [pointsRedeemed, setPointsRedeemed] = useState(0);
    const [successOrder, setSuccessOrder] = useState(null);
    const [showSuccessModal, setShowSuccessModal] = useState(false);

    const subtotal = getCartTotal();
    const pointsDiscount = Math.floor(pointsRedeemed / 10);
    const finalTotal = Math.max(0, subtotal - pointsDiscount);

    const togglePoints = () => {
        if (pointsRedeemed > 0) {
            setPointsRedeemed(0);
        } else {
            // Redeem all available points (capped by what's needed to make total 0)
            const maxPointsNeeded = Math.ceil(subtotal * 10);
            const toRedeem = Math.min(user.loyaltyPoints || 0, maxPointsNeeded);
            setPointsRedeemed(toRedeem);
        }
    };

    useEffect(() => {
        if (paymentMethod === 'Razorpay' && !razorpayReady) {
            loadRazorpayScript().then(ok => {
                if (ok) setRazorpayReady(true);
                else {
                    toast('Failed to load Razorpay', 'error');
                    setPaymentMethod('COD');
                }
            });
        }
    }, [paymentMethod, razorpayReady, toast]);

    const triggerSuccess = (order) => {
        confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 } });
        sounds.orderSuccess();
        setSuccessOrder(order);
        setShowSuccessModal(true);
        clearCart();
    };

    const placeOrder = async () => {
        if (!user) { navigate('/login'); return; }
        if (cartItems.length === 0) { toast('Your cart is empty', 'error'); return; }

        setLoading(true);

        try {
            const orderItems = cartItems.map(item => ({
                name: item.name,
                qty: item.qty,
                image: item.image || '',
                price: item.price,
                product: item._id,
            }));

            const { data: order } = await axios.post('/api/orders/place', {
                items: orderItems,
                total: finalTotal,
                paymentMethod,
                pointsRedeemed,
                isSplit
            }, {
                headers: {
                    Authorization: `Bearer ${user.token}`
                }
            });

            if (isSplit) {
                toast('Group Order created! Invite your friends to join.', 'success');
                triggerSuccess(order);
                return;
            }

            if (paymentMethod === 'COD') {
                toast('Order placed successfully! 🎉', 'success');
                triggerSuccess(order);
                return;
            }

            const scriptOk = await loadRazorpayScript();
            if (!scriptOk || !window.Razorpay) {
                toast('Payment failed to initialize', 'error');
                setLoading(false);
                return;
            }

            const { data: rpData } = await axios.post('/api/payment/create-order', {
                amount: finalTotal,
                orderId: order._id,
            });

            const rzpOptions = {
                key: rpData.keyId,
                amount: rpData.amount,
                currency: rpData.currency,
                name: 'Smart Canteen',
                description: `Token: ${order.tokenNumber}`,
                order_id: rpData.razorpayOrderId,
                handler: async (response) => {
                    try {
                        await axios.post('/api/payment/verify', {
                            ...response,
                            orderId: order._id,
                        });
                        toast('Payment successful!', 'success');
                        sounds.paymentSuccess();
                        triggerSuccess(order);
                    } catch (err) {
                        toast('Payment verification failed', 'error');
                    }
                },
                'modal.ondismiss': () => {
                    toast('Payment cancelled', 'info');
                    setLoading(false);
                },
                prefill: { name: user.name, email: user.email },
                theme: { color: '#6366f1' },
            };

            const rzp = new window.Razorpay(rzpOptions);
            rzp.on('payment.failed', () => {
                toast('Payment failed', 'error');
                setLoading(false);
            });
            rzp.open();

        } catch (err) {
            toast(err.response?.data?.message || 'Something went wrong', 'error');
            setLoading(false);
        }
    };

    if (cartItems.length === 0) {
        return (
            <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
                <ShoppingCart className="h-20 w-20 text-indigo-100 mb-4" />
                <h2 className="text-2xl font-black text-gray-800 mb-2">Empty Cart</h2>
                <button
                    onClick={() => navigate('/menu')}
                    className="bg-indigo-600 text-white px-8 py-3 rounded-2xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition"
                >
                    Start Ordering
                </button>
            </div>
        );
    }

    return (
        <>
            <ToastContainer toasts={toasts} dismiss={dismiss} />

            <OrderSuccessModal
                isOpen={showSuccessModal}
                onClose={() => {
                    setShowSuccessModal(false);
                    navigate(`/orders/${successOrder?._id}`);
                }}
                order={successOrder}
            />

            <div className="min-h-screen bg-gray-50 py-10 px-4">
                <div className="max-w-4xl mx-auto">
                    <h1 className="text-3xl font-black text-gray-900 mb-8 flex items-center gap-3">
                        <ShoppingCart className="h-8 w-8 text-indigo-600" />
                        Checkout
                    </h1>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-32">
                        <div className="lg:col-span-2 space-y-4">
                            <AnimatePresence>
                                {cartItems.map(item => (
                                    <motion.div
                                        key={item._id}
                                        layout
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, scale: 0.95 }}
                                        className="bg-white rounded-3xl shadow-sm p-4 flex items-center gap-4 border border-gray-100"
                                    >
                                        <img
                                            src={item.image?.startsWith('http') ? item.image : `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${item.image}`}
                                            alt={item.name}
                                            className="w-20 h-20 rounded-2xl object-cover bg-gray-50 border border-gray-100"
                                            onError={(e) => { e.target.src = 'https://placehold.co/100x100?text=Food'; }}
                                        />
                                        <div className="flex-1 min-w-0">
                                            <h3 className="font-bold text-gray-900 truncate">{item.name}</h3>
                                            <p className="text-indigo-600 font-extrabold">₹{item.price}</p>
                                        </div>
                                        <div className="flex items-center gap-2 bg-gray-50 p-1.5 rounded-2xl">
                                            <button onClick={() => removeFromCart(item._id)} className="p-1.5 rounded-xl bg-white text-gray-600 hover:text-red-500 shadow-sm transition">
                                                <Minus className="h-4 w-4" />
                                            </button>
                                            <span className="text-sm font-black w-6 text-center">{item.qty}</span>
                                            <button onClick={() => addToCart(item, 1)} className="p-1.5 rounded-xl bg-white text-gray-600 hover:text-green-600 shadow-sm transition">
                                                <Plus className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </div>

                        <div className="space-y-4">
                            <div className="bg-white rounded-[2.5rem] shadow-xl shadow-indigo-100/20 p-8 border border-gray-100 sticky top-10">
                                <h2 className="text-xl font-black text-gray-900 mb-6">Order Info</h2>

                                <div className="space-y-3 mb-6">
                                    <div className="flex justify-between text-gray-500 font-semibold text-sm">
                                        <span>Items ({cartItems.length})</span>
                                        <span>₹{subtotal.toFixed(0)}</span>
                                    </div>
                                    {pointsRedeemed > 0 && (
                                        <div className="flex justify-between text-indigo-600 font-bold text-sm">
                                            <span>Points Redeemed</span>
                                            <span>-₹{pointsDiscount.toFixed(0)}</span>
                                        </div>
                                    )}
                                    <div className="flex justify-between items-center text-gray-900 pt-3 border-t border-dashed border-gray-200">
                                        <span className="font-bold">Total Bill</span>
                                        <span className="text-2xl font-black text-indigo-600">₹{finalTotal.toFixed(0)}</span>
                                    </div>
                                </div>

                                {/* Loyalty Points Redemption */}
                                {user?.loyaltyPoints > 0 && (
                                    <div
                                        onClick={togglePoints}
                                        className={`flex items-center gap-4 p-4 rounded-2xl cursor-pointer border-2 transition-all mb-4 ${pointsRedeemed > 0 ? 'border-orange-500 bg-orange-50' : 'border-gray-100 hover:border-orange-200'}`}
                                    >
                                        <div className={`p-2 rounded-xl ${pointsRedeemed > 0 ? 'bg-orange-500 text-white' : 'bg-orange-100 text-orange-600'}`}>
                                            <Star className="h-5 w-5" />
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-bold text-sm text-gray-900">Loyalty Points</p>
                                            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">
                                                {pointsRedeemed > 0 ? `Redeeming ${pointsRedeemed} points` : `You have ${user.loyaltyPoints} points`}
                                            </p>
                                        </div>
                                        <div className={`w-10 h-6 rounded-full relative transition-all ${pointsRedeemed > 0 ? 'bg-orange-500' : 'bg-gray-200'}`}>
                                            <motion.div
                                                animate={{ x: pointsRedeemed > 0 ? 18 : 2 }}
                                                className="absolute top-1 left-0 w-4 h-4 bg-white rounded-full shadow-sm"
                                            />
                                        </div>
                                    </div>
                                )}

                                {/* Split Order Toggle */}
                                <div
                                    onClick={() => setIsSplit(!isSplit)}
                                    className={`flex items-center gap-4 p-4 rounded-2xl cursor-pointer border-2 transition-all mb-6 ${isSplit ? 'border-indigo-500 bg-indigo-50' : 'border-gray-100 hover:border-indigo-200'}`}
                                >
                                    <div className={`p-2 rounded-xl ${isSplit ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-400'}`}>
                                        <Users className="h-5 w-5" />
                                    </div>
                                    <div className="flex-1">
                                        <p className="font-bold text-sm text-gray-900">Group Split</p>
                                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Invite friends to pay</p>
                                    </div>
                                    <div className={`w-10 h-6 rounded-full relative transition-all ${isSplit ? 'bg-indigo-600' : 'bg-gray-200'}`}>
                                        <motion.div
                                            animate={{ x: isSplit ? 18 : 2 }}
                                            className="absolute top-1 left-0 w-4 h-4 bg-white rounded-full shadow-sm"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-3 mb-8">
                                    {['COD', 'Razorpay'].map(m => (
                                        <label
                                            key={m}
                                            className={`flex items-center gap-4 p-4 rounded-2xl cursor-pointer border-2 transition-all ${paymentMethod === m ? 'border-indigo-500 bg-indigo-50' : 'border-gray-50 hover:border-gray-200'}`}
                                        >
                                            <input type="radio" checked={paymentMethod === m} onChange={() => setPaymentMethod(m)} className="hidden" />
                                            <div className={`${m === 'COD' ? 'text-green-600' : 'text-indigo-600'}`}>
                                                {m === 'COD' ? <Banknote className="h-5 w-5" /> : <CreditCard className="h-5 w-5" />}
                                            </div>
                                            <div className="flex-1">
                                                <p className="font-bold text-sm text-gray-900">{m === 'COD' ? 'Canteen Cash' : 'Online Pay'}</p>
                                                <p className="text-[10px] text-gray-400 font-bold">{m === 'COD' ? 'Pay at counter' : 'UPI/Card/Net'}</p>
                                            </div>
                                            {paymentMethod === m && <CheckCircle className="h-5 w-5 text-indigo-500" />}
                                        </label>
                                    ))}
                                </div>

                                <button
                                    onClick={placeOrder}
                                    disabled={loading || (paymentMethod === 'Razorpay' && !razorpayReady)}
                                    className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black text-lg hover:bg-indigo-700 transition shadow-xl shadow-indigo-100 disabled:opacity-50"
                                >
                                    {loading ? <Loader2 className="h-6 w-6 animate-spin mx-auto" /> : `Place Order · ₹${finalTotal.toFixed(0)}`}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Cart;
