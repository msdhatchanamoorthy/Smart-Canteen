import { useCart } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import { motion, AnimatePresence, useAnimation } from 'framer-motion';
import { useEffect, useRef } from 'react';

const FloatingCart = () => {
    const { cartItems } = useCart();
    const navigate = useNavigate();
    const controls = useAnimation();
    const prevCount = useRef(0);

    const totalItems = cartItems.reduce((acc, item) => acc + item.qty, 0);

    // Bounce animation whenever item count increases (item added)
    useEffect(() => {
        if (totalItems > prevCount.current) {
            controls.start({
                scale: [1, 1.35, 0.9, 1.15, 1],
                rotate: [0, -8, 6, -4, 0],
                transition: { duration: 0.5, ease: 'easeInOut' },
            });
        }
        prevCount.current = totalItems;
    }, [totalItems]);

    if (totalItems === 0) return null;

    return (
        <AnimatePresence>
            <motion.button
                initial={{ scale: 0, opacity: 0, y: 20 }}
                animate={controls}
                exit={{ scale: 0, opacity: 0, y: 20 }}
                whileHover={{ scale: 1.1, boxShadow: '0 12px 40px rgba(99,102,241,0.6)' }}
                whileTap={{ scale: 0.9 }}
                onClick={() => navigate('/cart')}
                className="fixed bottom-24 right-6 z-50 bg-indigo-600 text-white w-16 h-16 rounded-full shadow-2xl flex items-center justify-center md:bottom-8"
                style={{ boxShadow: '0 8px 32px rgba(99,102,241,0.5)' }}
            >
                <ShoppingCart className="h-7 w-7" />

                {/* Count badge — bounces in when new item added */}
                <AnimatePresence mode="popLayout">
                    <motion.span
                        key={totalItems}
                        initial={{ scale: 0, rotate: -30 }}
                        animate={{ scale: 1, rotate: 0, transition: { type: 'spring', stiffness: 500, damping: 18 } }}
                        exit={{ scale: 0 }}
                        className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center"
                    >
                        {totalItems}
                    </motion.span>
                </AnimatePresence>

                {/* Pulse ring */}
                <span className="absolute inset-0 rounded-full bg-indigo-400 animate-ping opacity-20 pointer-events-none" />
            </motion.button>
        </AnimatePresence>
    );
};

export default FloatingCart;
