import React, { useState } from 'react';
import { Bell } from 'lucide-react';
import { useNotifications } from '../context/NotificationsContext';
import NotificationList from './NotificationList';

export default function NotificationBell() {
    const { unreadCount } = useNotifications();
    const [open, setOpen] = useState(false);

    return (
        <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
            <button className="btn-ghost" onClick={() => setOpen(o => !o)} aria-label="Notifications">
                <Bell size={18} />
                {unreadCount > 0 && <span className="notif-badge">{unreadCount}</span>}
            </button>

            {open && (
                <div style={{ position: 'absolute', right: 0, marginTop: 8, zIndex: 300 }}>
                    <NotificationList onClose={() => setOpen(false)} />
                </div>
            )}
        </div>
    );
}
