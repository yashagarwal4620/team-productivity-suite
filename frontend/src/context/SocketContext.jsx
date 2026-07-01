import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const { userInfo } = useAuth();
  const [socket,        setSocket]        = useState(null);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (!userInfo) return;

    // Connect to backend socket
    const newSocket = io('http://localhost:5000', {
      transports: ['websocket'],
    });

    newSocket.on('connect', () => {
      console.log('Socket connected:', newSocket.id);
      // Join personal notification room
      newSocket.emit('join', userInfo._id);
    });

    // Listen for new task assignments
    newSocket.on('newTask', (data) => {
      toast.success(data.message, { duration: 5000 });
      setNotifications(prev => [{
        id:      Date.now(),
        type:    'task',
        message: data.message,
        time:    new Date().toLocaleTimeString(),
        read:    false,
      }, ...prev].slice(0, 20)); // Keep last 20
    });

    // Listen for deadline reminders
    newSocket.on('deadlineReminder', (data) => {
      toast(data.message, {
        duration: 6000,
        icon: 'reminder',
      });
      setNotifications(prev => [{
        id:      Date.now(),
        type:    'reminder',
        message: data.message,
        time:    new Date().toLocaleTimeString(),
        read:    false,
      }, ...prev].slice(0, 20));
    });

    newSocket.on('disconnect', () => {
      console.log('Socket disconnected');
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, [userInfo]);

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <SocketContext.Provider value={{ socket, notifications, unreadCount, markAllRead }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);