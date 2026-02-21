import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ChevronRight, Clock, Star, TrendingUp } from 'lucide-react';

const homeVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
};

const featureVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
};

const Home = () => {
    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            {/* Hero Section */}
            <section className="relative bg-gradient-to-br from-indigo-900 via-purple-800 to-indigo-900 text-white py-32 px-4 overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1550989460-0adf9ea622e2?q=80&w=2787&auto=format&fit=crop')] bg-cover bg-center opacity-10 mix-blend-overlay"></div>
                <div className="max-w-7xl mx-auto relative z-10 text-center">
                    <motion.div
                        initial="hidden"
                        animate="visible"
                        variants={homeVariants}
                    >
                        <span className="bg-indigo-500 bg-opacity-30 text-indigo-100 px-4 py-1 rounded-full text-sm font-semibold tracking-wide uppercase mb-6 inline-block backdrop-blur-sm border border-indigo-400">
                            Smart Canteen v2.0
                        </span>
                        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 leading-tight">
                            Future of <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500">Campus Dining</span>
                        </h1>
                        <p className="mt-4 text-xl md:text-2xl text-indigo-100 mb-10 max-w-3xl mx-auto font-light">
                            Skip the queue with our AI-powered ordering system. Real-time tracking, smart combos, and instant payments.
                        </p>
                        <div className="flex flex-col sm:flex-row justify-center gap-4">
                            <Link to="/menu" className="inline-flex items-center justify-center px-8 py-4 border border-transparent text-lg font-bold rounded-full shadow-lg text-indigo-900 bg-white hover:bg-gray-100 transition-all transform hover:scale-105">
                                Order Now
                                <ChevronRight className="ml-2 h-5 w-5" />
                            </Link>
                            <Link to="/leaderboard" className="inline-flex items-center justify-center px-8 py-4 border border-indigo-400 text-lg font-bold rounded-full text-white hover:bg-indigo-800 hover:bg-opacity-40 transition-all backdrop-blur-sm">
                                View Leaderboard
                            </Link>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Features Section */}
            <section className="py-24 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-bold text-gray-900">Why choose Smart Canteen?</h2>
                        <p className="mt-4 text-gray-500">Experience the difference with our advanced features.</p>
                    </div>

                    <motion.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true }}
                        className="grid grid-cols-1 md:grid-cols-3 gap-10"
                    >
                        <motion.div variants={featureVariants} className="bg-gray-50 p-8 rounded-2xl hover:shadow-xl transition-shadow text-center group">
                            <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-blue-600 transition-colors">
                                <Clock className="h-8 w-8 text-blue-600 group-hover:text-white transition-colors" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-3">Smart Queue</h3>
                            <p className="text-gray-600">Know exactly when your food will be ready with our AI-weighted wait time prediction.</p>
                        </motion.div>

                        <motion.div variants={featureVariants} className="bg-gray-50 p-8 rounded-2xl hover:shadow-xl transition-shadow text-center group">
                            <div className="bg-orange-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-orange-600 transition-colors">
                                <TrendingUp className="h-8 w-8 text-orange-600 group-hover:text-white transition-colors" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-3">Live Tracking</h3>
                            <p className="text-gray-600">Monitor your order status in real-time from preparation to ready-for-pickup.</p>
                        </motion.div>

                        <motion.div variants={featureVariants} className="bg-gray-50 p-8 rounded-2xl hover:shadow-xl transition-shadow text-center group">
                            <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-purple-600 transition-colors">
                                <Star className="h-8 w-8 text-purple-600 group-hover:text-white transition-colors" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-3">Loyalty Rewards</h3>
                            <p className="text-gray-600">Earn points on every order and redeem them for exclusive discounts and free meals.</p>
                        </motion.div>
                    </motion.div>
                </div>
            </section>
        </div>
    );
};

export default Home;
