import { useState, useEffect } from 'react';
import axios from 'axios';
import { AlertTriangle } from 'lucide-react';

const SystemStatusBanner = () => {
    const [status, setStatus] = useState({ isOrderingEnabled: true, emergencyMessage: '' });

    useEffect(() => {
        const fetchStatus = async () => {
            try {
                // We can reuse the queue endpoint or make a specific one. 
                // Let's assume we can get it from settings/status or handle 503 errors globally.
                // For now, let's just use a simple check if we had a public endpoint for settings.
                // Since we don't have a public settings endpoint, we might need one.
                // Or we can rely on the fact that if we try to order, it fails.

                // Let's quick-add a public status endpoint to smartController
                const { data } = await axios.get('/api/smart/status');
                setStatus(data);
            } catch (error) {
                // If endpoint doesn't exist yet, ignore
            }
        };

        fetchStatus();
        const interval = setInterval(fetchStatus, 60000);
        return () => clearInterval(interval);
    }, []);

    if (status.isOrderingEnabled) return null;

    return (
        <div className="bg-red-600 text-white px-4 py-3 shadow-lg z-50 sticky top-16">
            <div className="container mx-auto flex items-center justify-center">
                <AlertTriangle className="h-6 w-6 mr-2 animate-pulse" />
                <span className="font-bold text-lg">{status.emergencyMessage || 'Kitchen is currently busy. Orders are paused.'}</span>
            </div>
        </div>
    );
};

export default SystemStatusBanner;
