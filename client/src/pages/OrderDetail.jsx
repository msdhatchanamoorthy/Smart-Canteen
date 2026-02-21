import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
    CheckCircle, Clock, ChefHat, PackageCheck, QrCode,
    Download, AlertCircle, Loader2, ChevronLeft, Receipt,
    Users, Copy, Check, CreditCard
} from 'lucide-react';
import confetti from 'canvas-confetti';
import QRCode from 'qrcode';
import jsPDF from 'jspdf';
import { useAuth } from '../context/AuthContext';

const statusSteps = ['Placed', 'Preparing', 'Ready', 'Completed'];

const statusConfig = {
    Placed: { color: 'bg-blue-500', text: 'text-blue-700', bg: 'bg-blue-50', icon: <Clock className="h-5 w-5" />, label: 'Order Placed' },
    Preparing: { color: 'bg-yellow-500', text: 'text-yellow-700', bg: 'bg-yellow-50', icon: <ChefHat className="h-5 w-5" />, label: 'Preparing' },
    Ready: { color: 'bg-green-500', text: 'text-green-700', bg: 'bg-green-50', icon: <PackageCheck className="h-5 w-5" />, label: 'Ready for Pickup!' },
    Completed: { color: 'bg-gray-500', text: 'text-gray-700', bg: 'bg-gray-50', icon: <CheckCircle className="h-5 w-5" />, label: 'Completed' },
    Cancelled: { color: 'bg-red-500', text: 'text-red-700', bg: 'bg-red-50', icon: <AlertCircle className="h-5 w-5" />, label: 'Cancelled' },
};

const OrderDetail = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [markingReceived, setMarkingReceived] = useState(false);
    const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
    const [isPayingShare, setIsPayingShare] = useState(false);
    const [qrDataUrl, setQrDataUrl] = useState(null);
    const [showQr, setShowQr] = useState(false);
    const [copied, setCopied] = useState(false);

    const fetchOrder = useCallback(async () => {
        try {
            const { data } = await axios.get(`/api/orders/${id}`);
            if (order && order.status !== 'Ready' && data.status === 'Ready') {
                triggerPickupNotification(data);
            }
            setOrder(data);
            if (!qrDataUrl) {
                const url = await QRCode.toDataURL(`Order ID: ${data._id}\nToken: ${data.tokenNumber}`);
                setQrDataUrl(url);
            }
        } catch (error) {
            console.error('Fetch order error:', error);
        } finally {
            setLoading(false);
        }
    }, [id, order, qrDataUrl]);

    useEffect(() => {
        const handleConfirmEvent = (e) => {
            if (e.detail.orderId === id) {
                setOrder(prev => prev ? { ...prev, status: 'Preparing' } : prev);
            }
        };
        window.addEventListener('ORDER_CONFIRMED_SOC', handleConfirmEvent);
        return () => window.removeEventListener('ORDER_CONFIRMED_SOC', handleConfirmEvent);
    }, [id]);

    useEffect(() => {
        fetchOrder();
        // Polling for status updates every 10 seconds
        const interval = setInterval(fetchOrder, 10000);
        return () => clearInterval(interval);
    }, [fetchOrder]);

    const triggerPickupNotification = (orderData) => {
        new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3').play().catch(() => { });
        if ("Notification" in window && Notification.permission === "granted") {
            new Notification("Order Ready! 🍔", { body: `Token #${orderData.tokenNumber} is ready.` });
        }
    };

    const handleCopyCode = () => {
        navigator.clipboard.writeText(order.splitCode);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handlePayShare = async () => {
        setIsPayingShare(true);
        try {
            // In a real app, trigger Razorpay here.
            // For now, simulating share payment
            await axios.post('/api/orders/pay-share', { orderId: order._id, paymentId: 'SIM_PAY_' + Date.now() });
            fetchOrder();
            confetti({ particleCount: 50, spread: 50 });
        } catch (err) {
            alert('Payment failed');
        } finally {
            setIsPayingShare(false);
        }
    };

    const handleMarkReceived = async () => {
        setMarkingReceived(true);
        try {
            const { data } = await axios.put(`/api/orders/${id}/complete`);
            setOrder(data);
            confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
        } catch (err) {
            alert(err.response?.data?.message || 'Failed');
        } finally {
            setMarkingReceived(false);
        }
    };

    const handleDownloadInvoice = async () => {
        if (!order) return;
        setIsGeneratingPDF(true);
        try {
            const formattedDate = new Date(order.createdAt).toLocaleString();
            const qrContent = `Order: ${order._id}\nUser: ${order.user?.name}\nTotal: ₹${order.totalPrice}`;
            const receiptQR = await QRCode.toDataURL(qrContent, { margin: 1 });
            const doc = new jsPDF();
            doc.setFillColor(99, 102, 241); doc.rect(0, 0, 210, 40, 'F');
            doc.setTextColor(255, 255, 255); doc.setFontSize(24); doc.text('SMART CANTEEN', 20, 25);
            doc.setTextColor(0, 0, 0); doc.setFontSize(10); doc.text(`Order ID: ${order._id}`, 20, 50);
            doc.text(`Token: ${order.tokenNumber}`, 20, 58);
            doc.text(`Date: ${formattedDate}`, 20, 66);
            let y = 90;
            order.orderItems.forEach(i => { doc.text(`${i.qty}x ${i.name}`, 20, y); doc.text(`₹${i.price * i.qty}`, 180, y); y += 8; });
            doc.setFontSize(16); doc.text(`Total: ₹${order.totalPrice}`, 140, y + 10);
            doc.addImage(receiptQR, 'PNG', 20, y + 20, 40, 40);
            doc.save(`Receipt_${order.tokenNumber}.pdf`);
        } finally { setIsGeneratingPDF(false); }
    };

    if (loading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-indigo-600 h-10 w-10" /></div>;
    if (!order) return <div className="text-center py-20">Order not found</div>;

    const cfg = statusConfig[order.status] || statusConfig['Placed'];
    const currentStep = statusSteps.indexOf(order.status);
    const myShare = order.splits?.find(s => s.user?._id === user?._id || s.user === user?._id);

    return (
        <div className="min-h-screen bg-gray-50 pb-20 pt-6 px-4">
            <div className="max-w-2xl mx-auto">
                <button onClick={() => navigate('/orders')} className="flex items-center gap-1 text-gray-500 hover:text-gray-900 mb-6 font-bold text-sm">
                    <ChevronLeft className="h-4 w-4" /> Back to List
                </button>

                {/* Status Hero */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className={`${cfg.bg} border rounded-3xl p-6 mb-6 relative overflow-hidden`}
                >
                    <div className="flex items-center gap-4 relative z-10">
                        <div className={`${cfg.color} text-white p-3 rounded-2xl shadow-lg`}>{cfg.icon}</div>
                        <div className="flex-1">
                            <h2 className={`text-xl font-black ${cfg.text}`}>{cfg.label}</h2>
                            <p className="text-gray-500 font-bold text-sm">Token #{order.tokenNumber}</p>
                        </div>
                    </div>
                </motion.div>

                {/* Split Order Card */}
                {order.isSplit && (
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-white rounded-[2rem] p-6 mb-6 border-2 border-amber-100 shadow-xl shadow-amber-100/20"
                    >
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-2">
                                <Users className="h-5 w-5 text-amber-500" />
                                <h3 className="text-lg font-black text-gray-900">Group Split</h3>
                            </div>
                            <div className="flex items-center gap-2 bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-100">
                                <span className="font-mono font-black text-amber-700">{order.splitCode}</span>
                                <button onClick={handleCopyCode} className="text-amber-500 hover:text-amber-700">
                                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                                </button>
                            </div>
                        </div>

                        <div className="space-y-3 mb-6">
                            {order.splits.map((s, idx) => (
                                <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-2xl">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${s.isPaid ? 'bg-green-100 text-green-600' : 'bg-gray-200 text-gray-400'}`}>
                                            {s.userName?.charAt(0)}
                                        </div>
                                        <div>
                                            <p className="text-sm font-black text-gray-800">{s.userName}</p>
                                            <p className="text-[10px] text-gray-400 font-bold">SHARE: ₹{s.amount}</p>
                                        </div>
                                    </div>
                                    <span className={`text-[10px] font-black px-3 py-1 rounded-full ${s.isPaid ? 'bg-green-100 text-green-600' : 'bg-amber-100 text-amber-600'}`}>
                                        {s.isPaid ? 'PAID' : 'PENDING'}
                                    </span>
                                </div>
                            ))}
                        </div>

                        {myShare && !myShare.isPaid && (
                            <button
                                onClick={handlePayShare}
                                disabled={isPayingShare}
                                className="w-full bg-amber-500 text-white py-3 rounded-2xl font-black text-sm hover:bg-amber-600 shadow-lg shadow-amber-100 transition flex items-center justify-center gap-2"
                            >
                                {isPayingShare ? <Loader2 className="animate-spin h-4 w-4" /> : <CreditCard className="h-4 w-4" />}
                                Pay My Share (₹{myShare.amount})
                            </button>
                        )}
                    </motion.div>
                )}

                {/* Timeline */}
                {order.status !== 'Cancelled' && (
                    <div className="bg-white rounded-3xl p-6 mb-6 border border-gray-100 shadow-sm flex justify-between px-8">
                        {statusSteps.map((step, i) => (
                            <div key={step} className="flex flex-col items-center">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black transition-all ${i <= currentStep ? 'bg-indigo-600 text-white' : 'bg-gray-50 text-gray-300 border border-gray-100'}`}>
                                    {i < currentStep ? <CheckCircle className="h-4 w-4" /> : i + 1}
                                </div>
                                <span className={`text-[8px] mt-2 font-bold uppercase tracking-widest ${i <= currentStep ? 'text-indigo-600' : 'text-gray-300'}`}>{step}</span>
                            </div>
                        ))}
                    </div>
                )}

                {/* Items */}
                <div className="bg-white rounded-3xl p-6 mb-6 border border-gray-100 shadow-sm">
                    <h3 className="font-black text-gray-900 mb-4 flex items-center gap-2"><Receipt className="h-5 w-5 text-gray-400" /> Summary</h3>
                    <div className="space-y-4">
                        {order.orderItems.map((item, i) => (
                            <div key={i} className="flex justify-between items-center">
                                <div>
                                    <p className="font-black text-gray-800 text-sm">{item.name}</p>
                                    <p className="text-xs text-gray-400">{item.qty} units × ₹{item.price}</p>
                                </div>
                                <p className="font-black text-gray-900">₹{item.price * item.qty}</p>
                            </div>
                        ))}
                    </div>
                    <div className="mt-6 pt-6 border-t border-dashed space-y-2">
                        {order.pointsRedeemed > 0 && (
                            <div className="flex justify-between text-indigo-600 font-bold text-sm">
                                <span>Points Redeemed ({order.pointsRedeemed})</span>
                                <span>-₹{(order.pointsRedeemed / 10).toFixed(0)}</span>
                            </div>
                        )}
                        <div className="flex justify-between items-center">
                            <span className="font-bold text-gray-400 uppercase text-xs tracking-widest">Grand Total</span>
                            <span className="text-2xl font-black text-indigo-600">₹{order.totalPrice}</span>
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="grid grid-cols-2 gap-4">
                    <button onClick={() => setShowQr(true)} className="flex flex-col items-center gap-2 bg-white border border-gray-100 p-4 rounded-3xl hover:bg-indigo-50 transition group">
                        <QrCode className="h-5 w-5 text-gray-400 group-hover:text-indigo-600" />
                        <span className="text-xs font-black">Scan Proof</span>
                    </button>
                    <button onClick={handleDownloadInvoice} disabled={isGeneratingPDF} className="flex flex-col items-center gap-2 bg-white border border-gray-100 p-4 rounded-3xl hover:bg-indigo-50 transition group">
                        {isGeneratingPDF ? <Loader2 className="animate-spin h-5 w-5" /> : <Download className="h-5 w-5 text-gray-400 group-hover:text-indigo-600" />}
                        <span className="text-xs font-black">Get Receipt</span>
                    </button>
                </div>

                {/* Mark Received */}
                {order.status === 'Ready' && (
                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        onClick={handleMarkReceived}
                        className="w-full bg-indigo-600 text-white py-4 rounded-3xl font-black text-lg mt-6 shadow-xl shadow-indigo-100"
                    >
                        CONFIRM RECEIPT
                    </motion.button>
                )}
            </div>

            {/* Verification QR Modal */}
            <AnimatePresence>
                {showQr && (
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-6" onClick={() => setShowQr(false)}>
                        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white rounded-[2.5rem] p-10 max-w-xs w-full text-center shadow-2xl relative" onClick={e => e.stopPropagation()}>
                            <h3 className="text-2xl font-black text-gray-900 mb-6">Verification</h3>
                            <div className="bg-white p-4 border border-gray-50 rounded-3xl shadow-inner mb-6">
                                <img src={qrDataUrl} alt="QR" className="mx-auto rounded-xl" />
                            </div>
                            <div className="bg-gray-50 p-4 rounded-2xl">
                                <p className="text-[10px] text-gray-400 font-black mb-1">YOUR TOKEN</p>
                                <p className="text-3xl font-black text-indigo-700 font-mono">{order.tokenNumber}</p>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default OrderDetail;
