import { useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Smile, Coffee, Activity, ArrowRight, Utensils } from 'lucide-react';
import { useCart } from '../context/CartContext';

const MoodSelector = () => {
    const [recommendations, setRecommendations] = useState([]);
    const [loading, setLoading] = useState(false);
    const { addToCart } = useCart();

    const handleMoodSelect = async (moodName) => {
        setLoading(true);
        try {
            const { data } = await axios.post('/api/smart/mood', { mood: moodName });
            setRecommendations(data);
        } catch (error) {
            console.error('Error fetching mood recommendations', error);
        } finally {
            setLoading(false);
        }
    };

    const moods = [
        { name: 'Hungry', icon: <Utensils className="h-6 w-6 text-orange-500" />, color: 'bg-orange-100', text: 'text-orange-800' },
        { name: 'Light', icon: <Coffee className="h-6 w-6 text-emerald-500" />, color: 'bg-emerald-100', text: 'text-emerald-800' },
        { name: 'Healthy', icon: <Activity className="h-6 w-6 text-blue-500" />, color: 'bg-blue-100', text: 'text-blue-800' },
    ];

    return (
        <div className="py-8 bg-white rounded-xl shadow-lg mb-8 max-w-4xl mx-auto border border-gray-100">
            <div className="text-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900 flex justify-center items-center">
                    <Smile className="h-8 w-8 text-yellow-500 mr-2" />
                    How are you feeling today?
                </h2>
                <p className="mt-2 text-gray-500">Select your mood to get personalized recommendations.</p>
            </div>

            <div className="flex justify-center flex-wrap gap-4 px-4 pb-4">
                {moods.map((mood) => (
                    <motion.button
                        key={mood.name}
                        onClick={() => handleMoodSelect(mood.name)}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className={`flex items-center space-x-2 px-6 py-3 rounded-full shadow-sm hover:shadow-md transition-shadow ${mood.color}`}
                    >
                        {mood.icon}
                        <span className={`font-medium text-lg ${mood.text}`}>{mood.name}</span>
                    </motion.button>
                ))}
            </div>

            {loading && (
                <div className="text-center py-4">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
                </div>
            )}

            {recommendations.length > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="mt-8 px-8"
                >
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2">Top Recommendations</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-6">
                        {recommendations.map((item) => (
                            <motion.div
                                key={item._id}
                                whileHover={{ y: -2 }}
                                className="bg-white border border-gray-100 rounded-lg p-4 shadow-sm hover:shadow-md transition-all flex flex-col justify-between h-full"
                            >
                                <div>
                                    <div className="flex justify-between items-start">
                                        <h4 className="font-bold text-gray-900 text-lg leading-tight">{item.name}</h4>
                                        <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">{item.category}</span>
                                    </div>
                                    <p className="text-sm text-gray-500 mt-2 line-clamp-2">{item.description}</p>
                                </div>
                                <div className="mt-4 flex items-center justify-between">
                                    <p className="font-bold text-indigo-600 text-xl">₹{item.price}</p>
                                    <button
                                        onClick={() => addToCart(item, 1)}
                                        className="p-2 bg-indigo-50 text-indigo-600 rounded-full hover:bg-indigo-100 transition-colors"
                                        title="Add to Cart"
                                    >
                                        <ArrowRight className="h-5 w-5" />
                                    </button>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>
            )}
        </div>
    );
};

export default MoodSelector;
