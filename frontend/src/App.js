import React, { useState } from 'react';
import TicketForm from './components/TicketForm';
import TicketList from './components/TicketList';
import StatsDashboard from './components/StatsDashboard';

const App = () => {
    const [refreshKey, setRefreshKey] = useState(0);

    const refreshData = () => {
        setRefreshKey(prev => prev + 1);
    };

    return (
        <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif', maxWidth: '1200px', margin: '0 auto' }}>
            <h1 style={{ textAlign: 'center', color: '#333' }}>Support Ticket System</h1>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '20px' }}>
                <div>
                    <TicketForm onTicketCreated={refreshData} />
                    <div style={{ marginTop: '20px' }}>
                        <StatsDashboard refreshKey={refreshKey} />
                    </div>
                </div>
                <div>
                    <TicketList refreshKey={refreshKey} />
                </div>
            </div>
        </div>
    );
};

export default App;
