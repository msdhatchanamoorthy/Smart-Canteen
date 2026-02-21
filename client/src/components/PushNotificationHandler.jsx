import { useEffect } from 'react';
import { requestForToken, onMessageListener } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const PushNotificationHandler = () => {
    const { user } = useAuth();

    useEffect(() => {
        if (user) {
            requestForToken();
        }
    }, [user]);

    useEffect(() => {
        onMessageListener()
            .then((payload) => {
                console.log('Received foreground message:', payload);
                toast.info(`${payload.notification.title}: ${payload.notification.body}`, {
                    position: "top-right",
                    autoClose: 5000,
                });
            })
            .catch((err) => console.log('failed: ', err));
    }, []);

    return null;
};

export default PushNotificationHandler;
