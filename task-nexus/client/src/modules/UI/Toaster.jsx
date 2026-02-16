import React, { useEffect, useState } from 'react';
import { useNotifications } from '../context/NotificationsContext';

export default function Toaster() {
    const { notifications, markAsRead } = useNotifications();
    const [visible, setVisible] = useState([]);

    useEffect(() => {
        // Show new toasts (notifications with toast true and not read)
        const toShow = notifications.filter(n => n.toast && !n.read).map(n => n.id);
        setVisible(prev => {
            const merged = Array.from(new Set([...toShow, ...prev]));
            return merged;
        });
    }, [notifications]);

    useEffect(() => {
        // Auto-dismiss visible toasts after 4s
        visible.forEach(id => {
            const t = setTimeout(() => {
                markAsRead(id);
                setVisible(prev => prev.filter(x => x !== id));
            }, 4000);
            return () => clearTimeout(t);
        });
    }, [visible, markAsRead]);

    const toasts = visible.map(id => notifications.find(n => n.id === id)).filter(Boolean);

    if (toasts.length === 0) return null;

    return (
        <div style={{ position: 'fixed', right: 16, bottom: 16, zIndex: 400, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {toasts.map(t => (
                <div key={t.id} className="glass" style={{ minWidth: 260, padding: '0.75rem 1rem', boxShadow: '0 10px 30px rgba(0,0,0,0.45)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                        <strong>{t.title}</strong>
                        <div className="text-xs text-muted">{new Date(t.createdAt).toLocaleTimeString()}</div>
                    </div>
                    <div className="text-sm text-muted" style={{ marginTop: 6 }}>{t.body}</div>
                </div>
            ))}
        </div>
    );
}
