import { NavLink, useLocation } from 'react-router-dom';
import { Home, UtensilsCrossed, ShoppingCart, ClipboardList, User } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const MobileBottomNav = () => {
    const { cartItems } = useCart();
    const { user } = useAuth();
    const totalItems = cartItems.reduce((acc, item) => acc + item.qty, 0);

    const navItems = [
        { to: '/', icon: Home, label: 'Home' },
        { to: '/menu', icon: UtensilsCrossed, label: 'Menu' },
        { to: '/cart', icon: ShoppingCart, label: 'Cart', badge: totalItems },
        { to: '/orders', icon: ClipboardList, label: 'Orders' },
        { to: user ? '/profile' : '/login', icon: User, label: user ? 'Profile' : 'Login' },
    ];

    return (
        <nav className="fixed bottom-0 left-0 right-0 z-40 md:hidden">
            {/* Blur glass background */}
            <div className="bg-white/90 backdrop-blur-xl border-t border-gray-200 shadow-2xl rounded-t-3xl">
                <div className="flex items-center justify-around px-2 py-3">
                    {navItems.map(({ to, icon: Icon, label, badge }) => (
                        <NavLink
                            key={to}
                            to={to}
                            className={({ isActive }) =>
                                `flex flex-col items-center gap-1 px-3 py-1 relative transition-all ${isActive ? 'text-indigo-600' : 'text-gray-400 hover:text-gray-600'
                                }`
                            }
                        >
                            {({ isActive }) => (
                                <>
                                    <div className={`relative ${isActive ? 'bg-indigo-50 p-2 rounded-xl' : 'p-2'}`}>
                                        <Icon className={`h-5 w-5 transition-transform ${isActive ? 'scale-110' : ''}`} />
                                        {badge > 0 && (
                                            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center font-bold">
                                                {badge}
                                            </span>
                                        )}
                                    </div>
                                    <span className="text-xs font-medium">{label}</span>
                                </>
                            )}
                        </NavLink>
                    ))}
                </div>
            </div>
        </nav>
    );
};

export default MobileBottomNav;
