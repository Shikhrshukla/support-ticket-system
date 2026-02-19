import React, { useState, useEffect, useCallback } from 'react';

const TicketList = ({ refreshKey }) => {
    const [tickets, setTickets] = useState([]);
    const [filters, setFilters] = useState({ category: '', priority: '', status: '', search: '' });

    const fetchTickets = useCallback(async () => {
        const params = new URLSearchParams();
        Object.entries(filters).forEach(([key, value]) => {
            if (value) params.append(key, value);
        });
        params.append('_refresh', refreshKey); // Cache buster

        try {
            const response = await fetch(`http://localhost:8000/api/tickets/?${params.toString()}`);
            const data = await response.json();
            setTickets(data);
        } catch (err) {
            console.error("Fetch tickets failed", err);
        }
    }, [filters, refreshKey]);

    useEffect(() => {
        // Reset filters when a new ticket is created elsewhere to ensure it shows up
        if (refreshKey > 0) {
            setFilters({ category: '', priority: '', status: '', search: '' });
        }
    }, [refreshKey]);

    useEffect(() => {
        fetchTickets();
    }, [refreshKey, fetchTickets]);

    const handleFilterChange = (e) => {
        setFilters({ ...filters, [e.target.name]: e.target.value });
    };

    const handleStatusUpdate = async (id, newStatus) => {
        try {
            await fetch(`http://localhost:8000/api/tickets/${id}/`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus })
            });
            fetchTickets();
        } catch (err) {
            console.error(err);
        }
    };

    const badgeStyle = (type, val) => {
        const colors = {
            critical: '#dc3545', high: '#fd7e14', medium: '#ffc107', low: '#28a745',
            open: '#007bff', in_progress: '#17a2b8', resolved: '#28a745', closed: '#6c757d'
        };
        return {
            padding: '2px 8px',
            borderRadius: '12px',
            fontSize: '0.8em',
            color: 'white',
            backgroundColor: colors[val] || '#6c757d',
            marginRight: '5px'
        };
    };

    return (
        <div style={{ padding: '0 15px' }}>
            <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
                <input
                    name="search"
                    placeholder="Search..."
                    value={filters.search}
                    onChange={handleFilterChange}
                    style={{ padding: '5px' }}
                />
                <select name="category" value={filters.category} onChange={handleFilterChange} style={{ padding: '5px' }}>
                    <option value="">All Categories</option>
                    <option value="billing">Billing</option>
                    <option value="technical">Technical</option>
                    <option value="account">Account</option>
                    <option value="general">General</option>
                </select>
                <select name="priority" value={filters.priority} onChange={handleFilterChange} style={{ padding: '5px' }}>
                    <option value="">All Priorities</option>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                </select>
                <select name="status" value={filters.status} onChange={handleFilterChange} style={{ padding: '5px' }}>
                    <option value="">All Statuses</option>
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                    <option value="closed">Closed</option>
                </select>
            </div>

            {tickets.map(ticket => (
                <div key={ticket.id} style={{ border: '1px solid #eee', padding: '15px', marginBottom: '10px', borderRadius: '5px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <h4 style={{ margin: '0' }}>{ticket.title}</h4>
                        <div>
                            <span style={badgeStyle('priority', ticket.priority)}>{ticket.priority}</span>
                            <span style={badgeStyle('category', ticket.category)}>{ticket.category}</span>
                        </div>
                    </div>
                    <p style={{ color: '#555', fontSize: '0.9em' }}>{ticket.description.substring(0, 100)}...</p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={badgeStyle('status', ticket.status)}>{ticket.status}</span>
                        <div>
                            <select
                                value={ticket.status}
                                onChange={(e) => handleStatusUpdate(ticket.id, e.target.value)}
                                style={{ padding: '2px' }}
                            >
                                <option value="open">Open</option>
                                <option value="in_progress">In Progress</option>
                                <option value="resolved">Resolved</option>
                                <option value="closed">Closed</option>
                            </select>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default TicketList;
