import React from 'react';
import { useNotifications } from '../context/NotificationsContext';
import { X, Check } from 'lucide-react';

function timeAgo(iso) {
    const diff = Math.floor((Date.now() - new Date(iso)) / 1000);
    if (diff < 60) return `${diff}s`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
    return `${Math.floor(diff / 86400)}d`;
}

export default function NotificationList({ onClose }) {
    const { notifications, markAsRead, markAllRead, removeNotification } = useNotifications();

    return (
        <div className="glass" style={{ width: 320, boxShadow: '0 8px 30px rgba(0,0,0,0.45)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 1rem', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <strong>Notifications</strong>
                <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn-icon-sm" onClick={() => { markAllRead(); if (onClose) onClose(); }} title="Mark all as read"><Check size={14} /></button>
                    <button className="btn-icon-sm" onClick={() => onClose && onClose()} title="Close"><X size={14} /></button>
                </div>
            </div>

            <div style={{ maxHeight: 320, overflow: 'auto' }}>
                {notifications.length === 0 && <div style={{ padding: '1rem', color: 'rgba(255,255,255,0.8)' }}>No notifications</div>}

                {notifications.map(n => (
                    <div key={n.id} className="notif-item" style={{ display: 'flex', gap: 12, padding: '0.75rem 1rem', alignItems: 'flex-start', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                        <div style={{ width: 10, height: 10, borderRadius: 4, marginTop: 6, background: n.read ? 'transparent' : 'hsl(220 100% 50%)' }} />
                        <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                                <div style={{ fontWeight: 600 }}>{n.title}</div>
                                <div className="text-xs text-muted">{timeAgo(n.createdAt)}</div>
                            </div>
                            <div className="text-sm text-muted" style={{ marginTop: 6 }}>{n.body}</div>
                            <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
                                {!n.read && <button className="btn-ghost" onClick={() => markAsRead(n.id)}>Mark as read</button>}
                                <button className="btn-ghost" onClick={() => removeNotification(n.id)}>Dismiss</button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
