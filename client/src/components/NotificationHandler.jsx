import { useEffect } from 'react';
import { useSocket } from '../context/SocketContext';
import { toast } from 'react-toastify';
import { useNavigate, useLocation } from 'react-router-dom';
import 'react-toastify/dist/ReactToastify.css';

const NotificationHandler = () => {
    const socket = useSocket();
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        if (!socket) return;

        const handleOrderConfirmed = (data) => {
            // 1. Play notification sound
            const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
            audio.play().catch(e => console.log("Sound play error:", e));

            // 2. Show toast
            toast.success(
                <div onClick={() => navigate(`/orders/${data.orderId}`)} className="cursor-pointer">
                    <p className="font-bold">Order Confirmed! 🎉</p>
                    <p className="text-sm">Your order #{data.token.split('-').pop()} is being prepared.</p>
                </div>,
                {
                    position: "top-right",
                    autoClose: 5000,
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: true,
                    draggable: true,
                }
            );

            // 3. Dispatch a global event so specific pages can react
            window.dispatchEvent(new CustomEvent('ORDER_CONFIRMED_SOC', { detail: data }));
        };

        const handleOrderApproved = (data) => {
            const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
            audio.play().catch(() => { });
            toast.success(
                <div onClick={() => navigate(`/orders/${data.orderId}`)} className="cursor-pointer">
                    <p className="font-bold">Order Approved! ✅</p>
                    <p className="text-sm">Your order has been approved by the canteen.</p>
                </div>
            );
        };

        const handleOrderRejected = (data) => {
            toast.error(
                <div onClick={() => navigate(`/orders/${data.orderId}`)} className="cursor-pointer">
                    <p className="font-bold">Order Rejected ❌</p>
                    <p className="text-sm">{data.message || 'Your order was rejected.'}</p>
                </div>
            );
        };

        socket.on('orderConfirmed', handleOrderConfirmed);
        socket.on('orderApproved', handleOrderApproved);
        socket.on('orderRejected', handleOrderRejected);

        return () => {
            socket.off('orderConfirmed', handleOrderConfirmed);
            socket.off('orderApproved', handleOrderApproved);
            socket.off('orderRejected', handleOrderRejected);
        };
    }, [socket, navigate]);

    return null; // This component doesn't render anything sibling to the UI
};

export default NotificationHandler;
