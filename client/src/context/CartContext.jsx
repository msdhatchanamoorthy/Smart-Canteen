import { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
    // ── Cart Persistence ───────────────────────────────────────────────────
    const [cartItems, setCartItems] = useState(() => {
        try {
            const savedCart = localStorage.getItem('cartItems');
            return savedCart ? JSON.parse(savedCart) : [];
        } catch (e) {
            console.error('Error loading cart from localStorage', e);
            return [];
        }
    });

    useEffect(() => {
        try {
            localStorage.setItem('cartItems', JSON.stringify(cartItems));
        } catch (e) {
            console.error('Error saving cart to localStorage', e);
        }
    }, [cartItems]);

    const addToCart = (product, qty = 1) => {
        setCartItems(prev => {
            const exist = prev.find(x => x._id === product._id);
            if (exist) {
                return prev.map(x => x._id === product._id ? { ...x, qty: x.qty + qty } : x);
            }
            return [...prev, { ...product, qty }];
        });
    };

    const removeFromCart = (id, removeAll = false) => {
        setCartItems(prev => {
            if (removeAll) return prev.filter(x => x._id !== id);
            return prev
                .map(x => x._id === id ? { ...x, qty: x.qty - 1 } : x)
                .filter(x => x.qty > 0);
        });
    };

    const clearCart = () => {
        setCartItems([]);
        localStorage.removeItem('cartItems');
    };

    const getCartTotal = () =>
        cartItems.reduce((acc, item) => acc + item.price * item.qty, 0);

    const getCartCount = () =>
        cartItems.reduce((acc, item) => acc + item.qty, 0);

    return (
        <CartContext.Provider value={{ cartItems, addToCart, removeFromCart, clearCart, getCartTotal, getCartCount }}>
            {children}
        </CartContext.Provider>
    );
};
