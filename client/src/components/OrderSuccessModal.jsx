import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, Download, X, ShoppingBag } from 'lucide-react';
import { generateOrderBill } from '../utils/billGenerator';

const OrderSuccessModal = ({ isOpen, onClose, order }) => {
    if (!isOpen || !order) return null;

    const handleDownload = () => {
        generateOrderBill({
            ...order,
            userName: order.user?.name || 'Customer'
        });
    };

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 20 }}
                    className="bg-white rounded-[2.5rem] w-full max-w-lg shadow-2xl overflow-hidden relative"
                >
                    {/* Header */}
                    <div className="bg-indigo-600 p-8 text-white text-center relative">
                        <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                            className="bg-white/20 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4"
                        >
                            <CheckCircle className="h-10 w-10 text-white" />
                        </motion.div>
                        <h2 className="text-2xl font-black mb-1">Order Placed!</h2>
                        <p className="text-indigo-100 font-medium">Your order has been sent for approval.</p>

                        <button
                            onClick={onClose}
                            className="absolute top-6 right-6 p-2 rounded-full hover:bg-white/10 transition"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>

                    {/* Content */}
                    <div className="p-8">
                        <div className="space-y-4 mb-8">
                            <div className="flex justify-between items-center pb-4 border-b border-gray-100">
                                <span className="text-gray-500 font-bold">Order ID</span>
                                <span className="font-black text-gray-900">#{order._id.substring(0, 8).toUpperCase()}</span>
                            </div>
                            <div className="space-y-3">
                                {order.orderItems.map((item, i) => (
                                    <div key={i} className="flex justify-between text-sm font-medium">
                                        <span className="text-gray-600">{item.name} x {item.qty}</span>
                                        <span className="text-gray-900 font-bold">₹{item.price * item.qty}</span>
                                    </div>
                                ))}
                            </div>
                            <div className="flex justify-between items-center pt-4 border-t border-gray-100">
                                <span className="text-gray-900 font-bold">Total Amount</span>
                                <span className="text-2xl font-black text-indigo-600">₹{order.totalPrice}</span>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <button
                                onClick={handleDownload}
                                className="flex items-center justify-center gap-2 bg-gray-100 text-gray-900 py-4 rounded-2xl font-black hover:bg-gray-200 transition"
                            >
                                <Download className="h-5 w-5" />
                                Bill (PDF)
                            </button>
                            <button
                                onClick={onClose}
                                className="flex items-center justify-center gap-2 bg-indigo-600 text-white py-4 rounded-2xl font-black hover:bg-indigo-700 transition shadow-lg shadow-indigo-100"
                            >
                                <ShoppingBag className="h-5 w-5" />
                                Done
                            </button>
                        </div>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default OrderSuccessModal;
