import React, { useState, useEffect } from 'react';
import api from '../services/api';

const Inventory = () => {
    const [parts, setParts] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        sku: '',
        quantityInStock: 0,
        minStockLevel: 5,
        price: 0,
        supplier: '',
        category: ''
    });

    useEffect(() => {
        fetchParts();
    }, []);

    const fetchParts = async () => {
        try {
            const response = await api.get('/spare-parts');
            setParts(response.data);
        } catch (error) {
            console.error('Error fetching parts:', error);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/spare-parts', formData);
            fetchParts();
            setShowForm(false);
            setFormData({
                name: '',
                description: '',
                sku: '',
                quantityInStock: 0,
                minStockLevel: 5,
                price: 0,
                supplier: '',
                category: ''
            });
        } catch (error) {
            console.error('Error creating part:', error);
        }
    };

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <h2>Spare Parts Inventory</h2>
                <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
                    {showForm ? 'Cancel' : '+ New Part'}
                </button>
            </div>

            {showForm && (
                <div className="card" style={{ marginBottom: '2rem' }}>
                    <h3>New Spare Part</h3>
                    <form onSubmit={handleSubmit} className="grid grid-cols-2">
                        <div>
                            <label>Part Name</label>
                            <input name="name" value={formData.name} onChange={handleChange} required />
                        </div>
                        <div>
                            <label>SKU</label>
                            <input name="sku" value={formData.sku} onChange={handleChange} />
                        </div>
                        <div style={{ gridColumn: 'span 2' }}>
                            <label>Description</label>
                            <textarea name="description" value={formData.description} onChange={handleChange} rows="2"></textarea>
                        </div>
                        <div>
                            <label>Quantity</label>
                            <input name="quantityInStock" type="number" value={formData.quantityInStock} onChange={handleChange} required />
                        </div>
                        <div>
                            <label>Min Stock Level</label>
                            <input name="minStockLevel" type="number" value={formData.minStockLevel} onChange={handleChange} />
                        </div>
                        <div>
                            <label>Price</label>
                            <input name="price" type="number" step="0.01" value={formData.price} onChange={handleChange} />
                        </div>
                        <div>
                            <label>Category</label>
                            <input name="category" value={formData.category} onChange={handleChange} />
                        </div>
                        <div style={{ gridColumn: 'span 2' }}>
                            <button type="submit" className="btn btn-primary">Save Part</button>
                        </div>
                    </form>
                </div>
            )}

            <div className="grid grid-cols-4">
                {parts.map(part => (
                    <div key={part.id} className="card">
                        <div style={{ height: '100px', background: '#eee', borderRadius: 'var(--radius-sm)', marginBottom: '1rem', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                            <span style={{ color: 'gray' }}>Image Placeholder</span>
                        </div>
                        <h4 style={{ marginBottom: '0.5rem' }}>{part.name}</h4>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                            <span>Stock: <strong>{part.quantityInStock}</strong></span>
                            <span style={{ color: part.quantityInStock < part.minStockLevel ? 'red' : 'green' }}>
                                {part.quantityInStock < part.minStockLevel ? 'Low Stock' : 'In Stock'}
                            </span>
                        </div>
                        <div style={{ fontWeight: 'bold', marginBottom: '1rem' }}>XAF {part.price}</div>
                        <button className="btn btn-outline" style={{ width: '100%' }}>View Details</button>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Inventory;
