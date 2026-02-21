import { useState, useEffect } from 'react';
import axios from 'axios';
import { useCart } from '../context/CartContext';
import { motion } from 'framer-motion';
import { Sparkles, Utensils } from 'lucide-react';

const ComboDisplay = () => {
    const [combos, setCombos] = useState([]);
    const { addToCart } = useCart();

    useEffect(() => {
        const fetchCombos = async () => {
            try {
                const { data } = await axios.get('/api/smart/combos');
                setCombos(data);
            } catch (error) {
                console.error('Error fetching combos', error);
            }
        };

        fetchCombos();
    }, []);

    if (combos.length === 0) return null;

    return (
        <section className="bg-gradient-to-r from-purple-100 to-indigo-100 py-12 rounded-xl mb-12 shadow-inner">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold text-gray-900 flex justify-center items-center">
                        <Sparkles className="h-8 w-8 text-yellow-500 mr-2" />
                        Today's Smart Combos
                    </h2>
                    <p className="mt-2 text-gray-600">Hand-picked combinations for specific moods.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {combos.map((combo) => (
                        <motion.div
                            key={combo._id}
                            whileHover={{ y: -5 }}
                            className="bg-white rounded-lg shadow-lg overflow-hidden border border-purple-200"
                        >
                            <div className="p-6">
                                <h3 className="text-xl font-bold text-gray-900 mb-2">{combo.name}</h3>
                                <p className="text-gray-500 text-sm mb-4">{combo.description}</p>
                                <div className="flex justify-between items-end mb-4">
                                    <div className="space-y-1">
                                        <p className="text-xs text-gray-400 line-through">₹{combo.originalPrice}</p>
                                        <p className="text-2xl font-bold text-indigo-600">₹{combo.discountedPrice}</p>
                                    </div>
                                    <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full font-semibold">
                                        Save {Math.round(((combo.originalPrice - combo.discountedPrice) / combo.originalPrice) * 100)}%
                                    </span>
                                </div>
                                <button
                                    onClick={() => addToCart(combo, 1)}
                                    className="w-full flex justify-center items-center bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700 transition duration-300"
                                >
                                    <Utensils className="h-5 w-5 mr-2" />
                                    Order Combo
                                </button>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default ComboDisplay;
