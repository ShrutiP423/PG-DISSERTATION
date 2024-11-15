import React, { useEffect } from 'react';
import io from 'socket.io-client';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const socket = io('http://localhost:5000', { withCredentials: true }); 

function NotificationComponent({ userId }) {
    useEffect(() => {
        socket.emit('userConnected', { userId });

        socket.on('deadlineReminder', (notification) => {
            toast.info(`${notification.message} - Due: ${new Date(notification.deadline).toLocaleString()}`);
        });

        return () => {
            socket.disconnect();
        };
    }, [userId]);

    return (
        <div>
            <ToastContainer position="top-right" autoClose={5000} />
        </div>
    );
}

export default NotificationComponent;
