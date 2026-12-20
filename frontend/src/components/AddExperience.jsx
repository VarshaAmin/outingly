import { useState } from 'react';

function AddExperience({ onExperienceAdded }) {
    const initialFormData = {
        name: '',
        location: '',
        price: '',
        rating: '',
        image: '',
        description: ''
    };

    const [formData, setFormData] = useState(initialFormData);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        setMessage('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const price = Number(formData.price);
        const rating = Number(formData.rating);

        if (price <= 0) {
            setMessage('Price must be greater than zero.');
            setMessageType('error');
            return;
        }

        if (rating < 0 || rating > 5) {
            setMessage('Rating must be between 0 and 5.');
            setMessageType('error');
            return;
        }

        setLoading(true);
        setMessage('');

        try {
            const token = localStorage.getItem('token');

            const response = await fetch(
                'http://localhost:5000/api/admin/experiences',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        ...formData,
                        price,
                        rating
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Unable to add experience.');
            }

            setMessage('Experience added successfully!');
            setMessageType('success');
            setFormData(initialFormData);

            if (onExperienceAdded) {
                onExperienceAdded();
            }

        } catch (error) {
            setMessage(error.message || 'Unable to connect to server.');
            setMessageType('error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="admin-add-experience-page">

            <div className="admin-add-experience-header">
                <div>
                    <span className="admin-add-eyebrow">
                        OUTINGLY ADMIN
                    </span>

                    <h1>Add New Experience</h1>

                    <p>
                        Create a new experience and make it available
                        for customers to discover and book.
                    </p>
                </div>

                <div className="add-experience-icon">
                    🌍
                </div>
            </div>

            <form
                className="add-experience-form"
                onSubmit={handleSubmit}
            >

                <div className="add-experience-section-title">
                    <h2>Experience Details</h2>
                    <p>Enter the basic information about your experience.</p>
                </div>

                <div className="add-experience-fields">

                    <div className="add-experience-field">
                        <label htmlFor="experience-name">
                            Experience Name
                        </label>

                        <input
                            id="experience-name"
                            type="text"
                            name="name"
                            placeholder="e.g. London Thames Cruise"
                            value={formData.name}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="add-experience-field">
                        <label htmlFor="experience-location">
                            Location
                        </label>

                        <input
                            id="experience-location"
                            type="text"
                            name="location"
                            placeholder="e.g. London, UK"
                            value={formData.location}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="add-experience-field">
                        <label htmlFor="experience-price">
                            Price (£)
                        </label>

                        <input
                            id="experience-price"
                            type="number"
                            name="price"
                            placeholder="Enter price"
                            value={formData.price}
                            onChange={handleChange}
                            min="1"
                            step="0.01"
                            required
                        />
                    </div>

                    <div className="add-experience-field">
                        <label htmlFor="experience-rating">
                            Rating
                        </label>

                        <input
                            id="experience-rating"
                            type="number"
                            name="rating"
                            placeholder="Enter rating (0–5)"
                            value={formData.rating}
                            onChange={handleChange}
                            min="0"
                            max="5"
                            step="0.1"
                            required
                        />
                    </div>

                    <div className="add-experience-field full-width">
                        <label htmlFor="experience-image">
                            Image URL
                        </label>

                        <input
                            id="experience-image"
                            type="url"
                            name="image"
                            placeholder="https://example.com/image.jpg"
                            value={formData.image}
                            onChange={handleChange}
                            required
                        />

                        <small>
                            Add a publicly accessible image URL.
                        </small>
                    </div>

                    <div className="add-experience-field full-width">
                        <label htmlFor="experience-description">
                            Description
                        </label>

                        <textarea
                            id="experience-description"
                            name="description"
                            placeholder="Describe what makes this experience special..."
                            value={formData.description}
                            onChange={handleChange}
                            rows="5"
                            required
                        />
                    </div>

                </div>

                {message && (
                    <div className={`add-experience-message ${messageType}`}>
                        {message}
                    </div>
                )}

                <div className="add-experience-actions">
                    <button
                        type="submit"
                        className="add-experience-submit"
                        disabled={loading}
                    >
                        {loading ? 'Adding Experience...' : '+ Add Experience'}
                    </button>
                </div>

            </form>
        </section>
    );
}

export default AddExperience;