import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const WS_URL = (import.meta.env.VITE_WS_URL || API_BASE.replace(/\/api\/?$/, '') ).replace(/^http/, 'ws');

const NotificationsContext = createContext(null);

export function NotificationsProvider({ children }) {
    const [notifications, setNotifications] = useState([]);
    const wsRef = useRef(null);
    const reconnectRef = useRef(null);

    const addNotification = useCallback(({ type = 'info', title = '', body = '', toast = true, meta = {} }) => {
        const id = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
        const n = {
            id,
            type,
            title,
            body,
            meta,
            createdAt: new Date().toISOString(),
            read: false,
            toast: !!toast,
        };
        setNotifications(prev => [n, ...prev]);
        return n;
    }, []);

    const markAsRead = useCallback((id) => {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    }, []);

    const markAllRead = useCallback(() => {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
        // TODO: persist read state to server
    }, []);

    const removeNotification = useCallback((id) => {
        setNotifications(prev => prev.filter(n => n.id !== id));
    }, []);

    const unreadCount = notifications.filter(n => !n.read).length;

    useEffect(() => {
        let mounted = true;

        async function fetchInitial() {
            const token = localStorage.getItem('nexus_token');
            if (!token) return;
            try {
                const resp = await fetch(`${API_BASE}/notifications`, { headers: { Authorization: `Bearer ${token}` } });
                if (resp.ok) {
                    const data = await resp.json();
                    // prepend to state
                    setNotifications(prev => [...data, ...prev]);
                }
            } catch (e) { console.warn('failed fetch notifs', e); }
        }

        function connect() {
            try {
                const socket = new WebSocket(WS_URL);
                wsRef.current = socket;

                socket.addEventListener('open', () => {
                    const token = localStorage.getItem('nexus_token');
                    if (token) {
                        socket.send(JSON.stringify({ type: 'auth', token }));
                    }
                });

                socket.addEventListener('message', (ev) => {
                    try {
                        const data = JSON.parse(ev.data);
                        if (data?.type === 'notification' && data.payload) {
                            addNotification({ ...data.payload, toast: true });
                        }
                    } catch (e) {
                        console.warn('Invalid WS message', e);
                    }
                });

                socket.addEventListener('close', () => {
                    if (!mounted) return;
                    reconnectRef.current = setTimeout(connect, 2000);
                });

                socket.addEventListener('error', () => {
                    socket.close();
                });
            } catch (e) {
                console.warn('WS connect failed', e);
                reconnectRef.current = setTimeout(connect, 3000);
            }
        }

        fetchInitial();
        connect();

        return () => {
            mounted = false;
            if (wsRef.current) wsRef.current.close();
            if (reconnectRef.current) clearTimeout(reconnectRef.current);
        };
    }, [addNotification]);

    return (
        <NotificationsContext.Provider value={{ notifications, addNotification, markAsRead, markAllRead, removeNotification, unreadCount }}>
            {children}
        </NotificationsContext.Provider>
    );
}

export function useNotifications() {
    return useContext(NotificationsContext);
}

export default NotificationsContext;
