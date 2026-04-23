import React, { useState, useEffect } from 'react';
import api from '../services/api';

const Interventions = () => {
    const [interventions, setInterventions] = useState([]);
    const [clients, setClients] = useState([]);
    const [technicians, setTechnicians] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        client: { id: '' },
        technician: { id: '' },
        title: '',
        description: '',
        scheduledStart: '',
        scheduledEnd: '',
        status: 'PENDING',
        priority: 'MEDIUM',
        location: ''
    });

    useEffect(() => {
        fetchInterventions();
        fetchClients();
        fetchTechnicians();
    }, []);

    const fetchInterventions = async () => {
        try {
            const response = await api.get('/interventions');
            setInterventions(response.data);
        } catch (error) {
            console.error('Error fetching interventions:', error);
        }
    };

    const fetchClients = async () => {
        try {
            const response = await api.get('/clients');
            setClients(response.data);
        } catch (error) {
            console.error('Error fetching clients:', error);
        }
    };

    const fetchTechnicians = async () => {
        try {
            const response = await api.get('/users');
            const techUsers = response.data.filter(u => u.role === 'TECHNICIAN');
            setTechnicians(techUsers);
        } catch (error) {
            console.error('Error fetching technicians:', error);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        if (name === 'clientId') {
            setFormData({ ...formData, client: { id: value } });
        } else if (name === 'technicianId') {
            setFormData({ ...formData, technician: { id: value } });
        } else {
            setFormData({ ...formData, [name]: value });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/interventions', formData);
            fetchInterventions();
            setShowForm(false);
            setFormData({
                client: { id: '' },
                technician: { id: '' },
                title: '',
                description: '',
                scheduledStart: '',
                scheduledEnd: '',
                status: 'PENDING',
                priority: 'MEDIUM',
                location: ''
            });
        } catch (error) {
            console.error('Error creating intervention:', error);
        }
    };

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <h2>Interventions</h2>
                <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
                    {showForm ? 'Cancel' : '+ New Intervention'}
                </button>
            </div>

            {showForm && (
                <div className="card" style={{ marginBottom: '2rem' }}>
                    <h3>New Intervention</h3>
                    <form onSubmit={handleSubmit} className="grid grid-cols-2">
                        <div>
                            <label>Client</label>
                            <select name="clientId" value={formData.client.id} onChange={handleChange} required>
                                <option value="">Select Client</option>
                                {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label>Title</label>
                            <input name="title" value={formData.title} onChange={handleChange} required />
                        </div>
                        <div style={{ gridColumn: 'span 2' }}>
                            <label>Description</label>
                            <textarea name="description" value={formData.description} onChange={handleChange} rows="2"></textarea>
                        </div>
                        <div>
                            <label>Scheduled Start</label>
                            <input name="scheduledStart" type="datetime-local" value={formData.scheduledStart} onChange={handleChange} required />
                        </div>
                        <div>
                            <label>Scheduled End</label>
                            <input name="scheduledEnd" type="datetime-local" value={formData.scheduledEnd} onChange={handleChange} />
                        </div>
                        <div>
                            <label>Technician</label>
                            <select name="technicianId" value={formData.technician.id} onChange={handleChange}>
                                <option value="">Select Technician</option>
                                {technicians.map(t => (
                                    <option key={t.id} value={t.id}>
                                        {t.fullName || t.username}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label>Priority</label>
                            <select name="priority" value={formData.priority} onChange={handleChange}>
                                <option value="LOW">Low</option>
                                <option value="MEDIUM">Medium</option>
                                <option value="HIGH">High</option>
                                <option value="EMERGENCY">Emergency</option>
                            </select>
                        </div>
                        <div style={{ gridColumn: 'span 2' }}>
                            <label>Location</label>
                            <input name="location" value={formData.location} onChange={handleChange} />
                        </div>
                        <div style={{ gridColumn: 'span 2' }}>
                            <button type="submit" className="btn btn-primary">Save Intervention</button>
                        </div>
                    </form>
                </div>
            )}

            <div className="card">
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border)' }}>
                            <th style={{ padding: '1rem' }}>Title</th>
                            <th style={{ padding: '1rem' }}>Client</th>
                            <th style={{ padding: '1rem' }}>Date</th>
                            <th style={{ padding: '1rem' }}>Status</th>
                            <th style={{ padding: '1rem' }}>Technician</th>
                        </tr>
                    </thead>
                    <tbody>
                        {interventions.map(item => (
                            <tr key={item.id} style={{ borderBottom: '1px solid var(--border)' }}>
                                <td style={{ padding: '1rem' }}>
                                    <strong>{item.title}</strong>
                                    {item.priority === 'EMERGENCY' && <span style={{ color: 'red', marginLeft: '0.5rem' }}>⚠</span>}
                                </td>
                                <td style={{ padding: '1rem' }}>{item.client?.name}</td>
                                <td style={{ padding: '1rem' }}>{new Date(item.scheduledStart).toLocaleString()}</td>
                                <td style={{ padding: '1rem' }}>
                                    <span style={{
                                        padding: '0.25rem 0.5rem',
                                        borderRadius: 'var(--radius-sm)',
                                        fontSize: '0.8rem',
                                        backgroundColor: item.status === 'COMPLETED' ? '#d1e7dd' : '#fff3cd',
                                        color: item.status === 'COMPLETED' ? '#0f5132' : '#856404'
                                    }}>
                                        {item.status}
                                    </span>
                                </td>
                                <td style={{ padding: '1rem' }}>
                                    {item.technician ? (item.technician.fullName || item.technician.username) : 'Unassigned'}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Interventions;
