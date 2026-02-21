import { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Trophy, Award, Medal } from 'lucide-react';

const Leaderboard = () => {
    const [users, setUsers] = useState([]);

    useEffect(() => {
        const fetchLeaderboard = async () => {
            try {
                const { data } = await axios.get('/api/smart/leaderboard');
                setUsers(data);
            } catch (error) {
                console.error('Error fetching leaderboard', error);
            }
        };

        fetchLeaderboard();
    }, []);

    const getRankIcon = (index) => {
        if (index === 0) return <Trophy className="h-8 w-8 text-yellow-500" />;
        if (index === 1) return <Medal className="h-8 w-8 text-gray-400" />;
        if (index === 2) return <Award className="h-8 w-8 text-orange-400" />;
        return <span className="text-xl font-bold text-gray-500">#{index + 1}</span>;
    };

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto">
                <div className="text-center mb-10">
                    <h1 className="text-4xl font-extrabold text-gray-900 flex justify-center items-center">
                        <Trophy className="h-10 w-10 text-yellow-500 mr-3 animate-bounce" />
                        Top Foodies of the Month
                    </h1>
                    <p className="mt-4 text-lg text-gray-600"> Celebrating our most loyal customers!</p>
                </div>

                <div className="bg-white shadow-xl rounded-2xl overflow-hidden">
                    <ul className="divide-y divide-gray-200">
                        {users.map((user, index) => (
                            <motion.li
                                key={user._id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: index * 0.1 }}
                                className={`p-6 flex items-center justify-between hover:bg-indigo-50 transition-colors ${index < 3 ? 'bg-gradient-to-r from-yellow-50 to-white' : ''}`}
                            >
                                <div className="flex items-center space-x-6">
                                    <div className="flex-shrink-0 w-12 text-center">
                                        {getRankIcon(index)}
                                    </div>
                                    <div>
                                        <p className="text-xl font-bold text-gray-900">{user.name}</p>
                                        <div className="flex space-x-2 mt-1">
                                            {user.badges && user.badges.map((badge, idx) => (
                                                <span key={idx} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                                                    {badge}
                                                </span>
                                            ))}
                                            {index === 0 && (
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                                                    Top Foodie
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-2xl font-bold text-indigo-600">{user.loyaltyPoints}</p>
                                    <p className="text-sm text-gray-500">Points</p>
                                </div>
                            </motion.li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default Leaderboard;
