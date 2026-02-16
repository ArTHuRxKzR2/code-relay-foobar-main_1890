import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BarChart3, CheckCircle2, Clock, AlertTriangle, FolderKanban, Building2 } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip as ReTooltip, Legend, ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid } from 'recharts';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function Dashboard() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('nexus_token');
        axios.get(`${API_BASE}/analytics/dashboard`, {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(response => setStats(response.data))
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    if (loading) {
        return <div className="page-loading"><div className="spinner"></div><p>Loading dashboard...</p></div>;
    }

    const statCards = [
        { label: 'Total Tasks', value: stats?.totalTasks || 0, icon: BarChart3, color: '#3B82F6' },
        { label: 'Completed', value: stats?.completedTasks || 0, icon: CheckCircle2, color: '#10B981' },
        { label: 'In Progress', value: stats?.inProgressTasks || 0, icon: Clock, color: '#F59E0B' },
        { label: 'Overdue', value: stats?.overdueTasks || 0, icon: AlertTriangle, color: '#EF4444' },
        { label: 'Projects', value: stats?.totalProjects || 0, icon: FolderKanban, color: '#8B5CF6' },
        { label: 'Workspaces', value: stats?.totalWorkspaces || 0, icon: Building2, color: '#06B6D4' },
    ];

    return (
        <div className="dashboard-page fade-in">
            <div className="page-header">
                <h2>Dashboard</h2>
                <p className="text-muted">Overview of your task management</p>
            </div>

            <div className="stats-grid">
                {statCards.map((card) => (
                    <div key={card.label} className="stat-card glass">
                        <div className="stat-icon" style={{ backgroundColor: `${card.color}20`, color: card.color }}>
                            <card.icon size={22} />
                        </div>
                        <div className="stat-info">
                            <span className="stat-value">{card.value}</span>
                            <span className="stat-label">{card.label}</span>
                        </div>
                    </div>
                ))}
            </div>

            <div className="dashboard-charts">
                <div className="chart-card glass" style={{ minHeight: 320 }}>
                    <h3>Task Distribution by Status</h3>
                    <div style={{ width: '100%', height: 260 }}>
                        {stats?.tasksByStatus && stats.tasksByStatus.length > 0 ? (
                            <ResponsiveContainer>
                                <PieChart>
                                    <Pie data={stats.tasksByStatus.map(s => ({ name: s.status, value: s.count }))} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} innerRadius={40} label>
                                        {stats.tasksByStatus.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={["#3B82F6", "#10B981", "#F59E0B", "#EF4444"][index % 4]} />
                                        ))}
                                    </Pie>
                                    <ReTooltip />
                                    <Legend verticalAlign="bottom" />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                            <p className="text-muted" style={{ textAlign: 'center', padding: '2rem' }}>No tasks yet</p>
                        )}
                    </div>
                </div>

                <div className="chart-card glass" style={{ minHeight: 320 }}>
                    <h3>Weekly Task Completion</h3>
                    <div style={{ width: '100%', height: 300 }}>
                        {stats?.weeklyCompletions ? (
                            <ResponsiveContainer>
                                <LineChart data={stats.weeklyCompletions} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="date" />
                                    <YAxis allowDecimals={false} />
                                    <ReTooltip />
                                    <Legend />
                                    <Line type="monotone" dataKey="completed" stroke="#10B981" strokeWidth={2} dot />
                                </LineChart>
                            </ResponsiveContainer>
                        ) : (
                            <p className="text-muted" style={{ textAlign: 'center', padding: '2rem' }}>No completion data</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
