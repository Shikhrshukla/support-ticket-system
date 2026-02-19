import React, { useState } from 'react';

const TicketForm = ({ onTicketCreated }) => {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category: 'general',
        priority: 'medium'
    });
    const [classifying, setClassifying] = useState(false);
    const [message, setMessage] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleBlur = async () => {
        if (!formData.description) return;

        setClassifying(true);
        try {
            const response = await fetch('http://localhost:8000/api/tickets/classify/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ description: formData.description })
            });
            const data = await response.json();
            if (data.suggested_category && data.suggested_priority) {
                setFormData(prev => ({
                    ...prev,
                    category: data.suggested_category,
                    priority: data.suggested_priority
                }));
            }
        } catch (error) {
            console.error("AI Classification failed", error);
        } finally {
            setClassifying(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch('http://localhost:8000/api/tickets/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            if (response.ok) {
                setMessage('Ticket created successfully!');
                setFormData({ title: '', description: '', category: 'general', priority: 'medium' });
                onTicketCreated();
                setTimeout(() => setMessage(''), 3000);
            }
        } catch (error) {
            console.error("Submission failed", error);
        }
    };

    const inputStyle = { width: '100%', padding: '8px', marginBottom: '10px', boxSizing: 'border-box' };

    return (
        <div style={{ background: '#f9f9f9', padding: '15px', borderRadius: '8px', border: '1px solid #ddd' }}>
            <h3>Create a New Ticket</h3>
            <form onSubmit={handleSubmit}>
                <label>Title</label>
                <input name="title" value={formData.title} onChange={handleChange} required style={inputStyle} />

                <label>Description</label>
                <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    required
                    style={{ ...inputStyle, height: '100px' }}
                />

                {classifying && <p style={{ fontSize: '0.8em', color: '#666' }}>AI Classifying...</p>}

                <label>Category</label>
                <select name="category" value={formData.category} onChange={handleChange} style={inputStyle}>
                    <option value="billing">Billing</option>
                    <option value="technical">Technical</option>
                    <option value="account">Account</option>
                    <option value="general">General</option>
                </select>

                <label>Priority</label>
                <select name="priority" value={formData.priority} onChange={handleChange} style={inputStyle}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                </select>

                <button type="submit" style={{ width: '100%', padding: '10px', background: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                    Submit Ticket
                </button>
            </form>
            {message && <p style={{ color: 'green', marginTop: '10px' }}>{message}</p>}
        </div>
    );
};

export default TicketForm;
