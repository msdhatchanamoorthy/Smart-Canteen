import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useCart } from '../context/CartContext';
import { Plus, Star, Search, SlidersHorizontal, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import QueueIndicator from '../components/QueueIndicator';
import ComboDisplay from '../components/ComboDisplay';
import MoodSelector from '../components/MoodSelector';
import { MenuCardSkeleton } from '../components/Skeleton';
import VoiceOrder from '../components/VoiceOrder';
import { fixImageUrl } from '../utils/imageUtils';
import { sounds } from '../utils/sounds';
import { useRipple } from '../hooks/useRipple';

// ─── Animated Add Button ──────────────────────────────────────────────────────
const AddButton = ({ item, onAdd }) => {
    const [added, setAdded] = useState(false);
    const ripple = useRipple();

    const isOutOfStock = item.stock <= 0 || !item.isAvailable;
    const isLowStock = item.stock > 0 && item.stock <= (item.lowStockThreshold || 5);

    const handleClick = (e) => {
        if (isOutOfStock) return;
        ripple(e);
        onAdd();
        setAdded(true);
        sounds.addToCart();
        setTimeout(() => setAdded(false), 1200);
    };

    return (
        <motion.button
            onClick={handleClick}
            disabled={isOutOfStock}
            whileTap={!isOutOfStock ? { scale: 0.93 } : {}}
            className={`relative flex items-center gap-1.5 px-4 py-2 rounded-xl font-semibold text-sm transition-all overflow-hidden select-none ${!isOutOfStock
                ? added
                    ? 'bg-green-500 text-white'
                    : 'bg-indigo-600 text-white hover:bg-indigo-700'
                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                }`}
        >
            <AnimatePresence mode="wait">
                {added ? (
                    <motion.span
                        key="check"
                        initial={{ scale: 0, rotate: -90 }}
                        animate={{ scale: 1, rotate: 0 }}
                        exit={{ scale: 0 }}
                        className="flex items-center gap-1"
                    >
                        <Check className="h-4 w-4" /> Added!
                    </motion.span>
                ) : (
                    <motion.span
                        key="plus"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                        className="flex items-center gap-1"
                    >
                        {isOutOfStock ? 'Out of Stock' : isLowStock ? `Only ${item.stock} left!` : <><Plus className="h-4 w-4" /> Add</>}
                    </motion.span>
                )}
            </AnimatePresence>
        </motion.button>
    );
};

// ─── Menu Item Card ───────────────────────────────────────────────────────────
const MenuCard = ({ item, index, onAdd }) => (
    <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: index * 0.04 }}
        whileHover={{ y: -4, boxShadow: '0 16px 40px rgba(99,102,241,0.12)' }}
        className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100 group flex flex-col"
    >
        {/* Image */}
        <div className="relative overflow-hidden h-48 bg-gray-100">
            <img
                src={fixImageUrl(item.image)}
                alt={item.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                onError={(e) => { e.target.src = 'https://placehold.co/400x300?text=Food'; }}
            />
            {(item.stock <= 0 || !item.isAvailable) && (
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <span className="bg-white/90 text-gray-700 text-xs font-bold px-3 py-1 rounded-full">Out of Stock</span>
                </div>
            )}
            <div className="absolute top-3 right-3">
                <span className="bg-white/90 backdrop-blur-sm text-indigo-700 text-xs font-bold px-2.5 py-1 rounded-full shadow-sm">
                    {item.category}
                </span>
            </div>
        </div>

        {/* Info */}
        <div className="p-5 flex flex-col flex-1">
            <div className="flex justify-between items-start mb-1.5">
                <h3 className="font-bold text-gray-900 text-base leading-tight">{item.name}</h3>
            </div>

            {/* Stars */}
            <div className="flex items-center gap-1 mb-2">
                {[...Array(5)].map((_, i) => (
                    <Star key={i} className={`h-3.5 w-3.5 ${i < Math.round(item.rating || 0) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200 fill-gray-200'}`} />
                ))}
                <span className="text-xs text-gray-400 ml-1">({item.numReviews || 0})</span>
            </div>

            <p className="text-gray-500 text-sm line-clamp-2 flex-1 mb-4">{item.description}</p>

            <div className="flex justify-between items-center">
                <span className="text-2xl font-extrabold text-gray-900">₹{item.price}</span>
                <AddButton item={item} onAdd={() => onAdd(item)} />
            </div>
        </div>
    </motion.div>
);

// ─── Ripple keyframe (injected once) ─────────────────────────────────────────
if (typeof document !== 'undefined' && !document.getElementById('ripple-style')) {
    const style = document.createElement('style');
    style.id = 'ripple-style';
    style.textContent = `@keyframes ripple-expand { to { transform: scale(4); opacity: 0; } }`;
    document.head.appendChild(style);
}

// ─── Menu Page ────────────────────────────────────────────────────────────────
const CATEGORIES = ['All', 'Breakfast', 'Lunch', 'Snacks', 'Drinks', 'Dinner'];

const Menu = () => {
    const [menuItems, setMenuItems] = useState([]);
    const [filtered, setFiltered] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('All');
    const { addToCart } = useCart();

    useEffect(() => {
        axios.get('/api/menu')
            .then(({ data }) => { setMenuItems(data); setFiltered(data); })
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    // Filter whenever search or category changes
    useEffect(() => {
        let result = [...menuItems];
        if (category !== 'All') result = result.filter(i => i.category === category);
        if (search.trim()) {
            const q = search.toLowerCase();
            result = result.filter(i => i.name.toLowerCase().includes(q) || i.description?.toLowerCase().includes(q));
        }
        setFiltered(result);
    }, [search, category, menuItems]);

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <QueueIndicator />
            <ComboDisplay />
            <MoodSelector />

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-extrabold text-gray-900">Today's Menu</h1>
                    {!loading && <p className="text-sm text-gray-500 mt-1">{filtered.length} items available</p>}
                </div>

                {/* Search bar */}
                <div className="relative w-full sm:w-72">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        placeholder="Search menu..."
                        className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 transition"
                    />
                </div>
            </div>

            {/* Category Tabs */}
            <div className="flex gap-2 overflow-x-auto pb-2 mb-8 scrollbar-hide">
                {CATEGORIES.map(cat => (
                    <motion.button
                        key={cat}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setCategory(cat)}
                        className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-semibold transition-all ${category === cat
                            ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200'
                            : 'bg-white text-gray-600 border border-gray-200 hover:border-indigo-300'
                            }`}
                    >
                        {cat}
                    </motion.button>
                ))}
            </div>

            {/* Grid */}
            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[...Array(6)].map((_, i) => <MenuCardSkeleton key={i} />)}
                </div>
            ) : filtered.length === 0 ? (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col items-center justify-center py-24 text-center"
                >
                    <p className="text-5xl mb-4">🍽️</p>
                    <h3 className="text-xl font-bold text-gray-700 mb-1">No items found</h3>
                    <p className="text-gray-400 text-sm">Try a different category or search term</p>
                    <button onClick={() => { setSearch(''); setCategory('All'); }} className="mt-4 text-indigo-600 text-sm font-semibold hover:underline">
                        Clear filters
                    </button>
                </motion.div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filtered.map((item, i) => (
                        <MenuCard key={item._id} item={item} index={i} onAdd={(it) => addToCart(it, 1)} />
                    ))}
                </div>
            )}

            {/* AI Voice Order FAB */}
            {!loading && <VoiceOrder menuItems={menuItems} />}
        </div>
    );
};

export default Menu;
