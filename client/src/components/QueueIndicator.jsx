import { useState, useEffect } from 'react';
import axios from 'axios';
import { Clock, Users } from 'lucide-react';
import { motion } from 'framer-motion';

const QueueIndicator = () => {
    const [queue, setQueue] = useState({
        activeOrders: 0,
        estimatedWaitTime: 5,
        status: 'Low',
    });

    useEffect(() => {
        const fetchQueue = async () => {
            try {
                const { data } = await axios.get('/api/smart/queue');
                setQueue(data);
            } catch (error) {
                console.error('Error fetching queue status', error);
            }
        };

        fetchQueue();
        const interval = setInterval(fetchQueue, 30000); // Update every 30s
        return () => clearInterval(interval);
    }, []);

    let color = 'bg-green-100 text-green-800';
    if (queue.status === 'Medium') color = 'bg-yellow-100 text-yellow-800';
    if (queue.status === 'High') color = 'bg-red-100 text-red-800';

    return (
        <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex items-center justify-between p-4 rounded-lg shadow-sm mb-6 ${color}`}
        >
            <div className="flex items-center space-x-3">
                <Users className="h-6 w-6" />
                <div>
                    <p className="font-semibold text-sm uppercase tracking-wider">Queue Status: {queue.status}</p>
                    <p className="text-xs opacity-90">{queue.activeOrders} orders ahead</p>
                </div>
            </div>
            <div className="flex items-center space-x-2">
                <Clock className="h-5 w-5" />
                <span className="font-bold text-lg">~{queue.estimatedWaitTime} min</span>
            </div>
        </motion.div>
    );
};

export default QueueIndicator;
