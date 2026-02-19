import React, { useState, useEffect } from 'react';

const StatsDashboard = ({ refreshKey }) => {
    const [stats, setStats] = useState(null);

    useEffect(() => {
        fetchStats();
    }, [refreshKey]);

    const fetchStats = async () => {
        try {
            const response = await fetch(`http://localhost:8000/api/tickets/stats/?_refresh=${refreshKey}`);
            const data = await response.json();
            setStats(data);
        } catch (err) {
            console.error("Fetch stats failed", err);
        }
    };

    if (!stats) return <p>Loading stats...</p>;

    const statCardStyle = {
        background: '#fff',
        padding: '10px',
        borderRadius: '5px',
        border: '1px solid #eee',
        marginBottom: '10px'
    };

    return (
        <div style={{ background: '#f0f2f5', padding: '15px', borderRadius: '8px' }}>
            <h3>Stats Dashboard</h3>
            <div style={statCardStyle}>
                <strong>Total Tickets:</strong> {stats.total_tickets}
            </div>
            <div style={statCardStyle}>
                <strong>Open Tickets:</strong> {stats.open_tickets}
            </div>
            <div style={statCardStyle}>
                <strong>Avg/Day:</strong> {stats.avg_tickets_per_day}
            </div>

            <div style={{ marginTop: '10px' }}>
                <strong>Priority Breakdown:</strong>
                <ul style={{ fontSize: '0.9em', paddingLeft: '20px' }}>
                    {Object.entries(stats.priority_breakdown).map(([k, v]) => <li key={k}>{k}: {v}</li>)}
                </ul>
            </div>
            <div style={{ marginTop: '10px' }}>
                <strong>Category Breakdown:</strong>
                <ul style={{ fontSize: '0.9em', paddingLeft: '20px' }}>
                    {Object.entries(stats.category_breakdown).map(([k, v]) => <li key={k}>{k}: {v}</li>)}
                </ul>
            </div>
        </div>
    );
};

export default StatsDashboard;
