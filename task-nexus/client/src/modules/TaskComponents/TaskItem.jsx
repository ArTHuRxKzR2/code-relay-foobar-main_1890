import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { Trash2, Check, Clock } from 'lucide-react';
import Button from '../UI/Button';
import { useNotifications } from '../context/NotificationsContext';

const TaskItem = ({ task, onDelete, onToggle }) => {
    const { addNotification } = useNotifications();
    const [deadlineNotified, setDeadlineNotified] = useState(false);

    useEffect(() => {
        const due = task.due_date || task.dueAt || task.due;
        if (!due) return;
        const dueDate = new Date(due);
        const now = new Date();
        const diffMs = dueDate - now;
        const hours = diffMs / (1000 * 60 * 60);
        if (hours > 0 && hours <= 24 && !deadlineNotified) {
            addNotification({ type: 'warning', title: 'Deadline approaching', body: `${task.title} is due within 24 hours`, toast: true, meta: { taskId: task.id } });
            setDeadlineNotified(true);
        }
    }, [task, addNotification, deadlineNotified]);
    return (
        <div className="task-item fade-in">
            <div className="task-content">
                <div
                    className={`checkbox ${task.completed ? 'checked' : ''}`}
                    onClick={() => onToggle(task.id)}
                >
                    {task.completed && <Check size={14} color="white" />}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span className={task.completed ? 'strikethrough' : ''} style={{ fontWeight: '500', fontSize: '1.1rem' }}>
                        {task.title}
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.2rem' }}>
                        <Clock size={12} color="#666" />
                        <span style={{ fontSize: '0.75rem', color: '#666' }}>
                            {new Date(task.created_at).toLocaleDateString()}
                        </span>
                    </div>
                </div>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <Button
                    onClick={() => { addNotification({ type: 'assignment', title: 'New assignment', body: `You were assigned: ${task.title}`, toast: true, meta: { taskId: task.id } }); }}
                    className="btn-ghost"
                    style={{ padding: '0.45rem 0.6rem' }}
                >
                    Assign
                </Button>

                <Button
                    onClick={() => { addNotification({ type: 'mention', title: 'You were mentioned', body: `Mention in task: ${task.title}`, toast: true, meta: { taskId: task.id } }); }}
                    className="btn-ghost"
                    style={{ padding: '0.45rem 0.6rem' }}
                >
                    Mention
                </Button>

                <Button
                    onClick={() => { addNotification({ type: 'invite', title: 'Collaboration invite', body: `You've been invited to collaborate on ${task.title}`, toast: true, meta: { taskId: task.id } }); }}
                    className="btn-ghost"
                    style={{ padding: '0.45rem 0.6rem' }}
                >
                    Invite
                </Button>

                <Button
                    onClick={() => onDelete(task.id)}
                    variant="danger"
                    className="danger"
                    style={{ padding: '0.6rem' }}
                >
                    <Trash2 size={18} />
                </Button>
            </div>
        </div>
    );
};

TaskItem.propTypes = {
    task: PropTypes.shape({
        id: PropTypes.string.isRequired,
        title: PropTypes.string.isRequired,
        completed: PropTypes.oneOfType([PropTypes.bool, PropTypes.number]).isRequired,
        created_at: PropTypes.string
    }).isRequired,
    onDelete: PropTypes.func.isRequired,
    onToggle: PropTypes.func.isRequired
};

export default TaskItem;
