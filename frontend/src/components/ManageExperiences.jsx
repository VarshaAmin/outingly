import { useEffect, useState } from 'react';

function ManageExperiences() {
    const [experiences, setExperiences] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingId, setEditingId] = useState(null);
    const [saving, setSaving] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');

    const initialFormData = {
        name: '',
        location: '',
        price: '',
        rating: '',
        image: '',
        description: ''
    };

    const [formData, setFormData] = useState(initialFormData);

    // FETCH EXPERIENCES
    const fetchExperiences = async () => {
        setLoading(true);

        try {
            const response = await fetch(
                'http://localhost:5000/api/experiences'
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Unable to load experiences.');
            }

            setExperiences(data);

        } catch (error) {
            setMessage(error.message || 'Unable to load experiences.');
            setMessageType('error');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchExperiences();
    }, []);

    // EDIT EXPERIENCE
    const handleEdit = (experience) => {
        setEditingId(experience._id);

        setFormData({
            name: experience.name || '',
            location: experience.location || '',
            price: experience.price ?? '',
            rating: experience.rating ?? '',
            image: experience.image || '',
            description: experience.description || ''
        });

        setMessage('');
        setMessageType('');

        document.getElementById('edit-experience-form')
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    // HANDLE INPUT CHANGES
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData(previous => ({
            ...previous,
            [name]: value
        }));
    };

    // CANCEL EDITING
    const handleCancelEdit = () => {
        setEditingId(null);
        setFormData(initialFormData);
        setMessage('');
        setMessageType('');
    };

    // UPDATE EXPERIENCE
    const handleUpdate = async (e) => {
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

        setSaving(true);
        setMessage('');

        try {
            const token = localStorage.getItem('token');

            const response = await fetch(
                `http://localhost:5000/api/admin/experiences/${editingId}`,
                {
                    method: 'PUT',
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
                throw new Error(
                    data.message || 'Unable to update experience.'
                );
            }

            setMessage('Experience updated successfully!');
            setMessageType('success');

            setEditingId(null);
            setFormData(initialFormData);

            await fetchExperiences();

        } catch (error) {
            setMessage(error.message || 'Unable to connect to server.');
            setMessageType('error');
        } finally {
            setSaving(false);
        }
    };

    // DELETE EXPERIENCE
    const handleDelete = async (id) => {
        const confirmDelete = window.confirm(
            'Are you sure you want to delete this experience?'
        );

        if (!confirmDelete) return;

        setMessage('');

        try {
            const token = localStorage.getItem('token');

            const response = await fetch(
                `http://localhost:5000/api/admin/experiences/${id}`,
                {
                    method: 'DELETE',
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || 'Unable to delete experience.'
                );
            }

            setExperiences(previous =>
                previous.filter(item => item._id !== id)
            );

            if (editingId === id) {
                setEditingId(null);
                setFormData(initialFormData);
            }

            setMessage('Experience deleted successfully!');
            setMessageType('success');

        } catch (error) {
            setMessage(error.message || 'Unable to connect to server.');
            setMessageType('error');
        }
    };

    // SEARCH
    const filteredExperiences = experiences.filter(experience => {
        const search = searchTerm.toLowerCase();

        return (
            experience.name?.toLowerCase().includes(search) ||
            experience.location?.toLowerCase().includes(search)
        );
    });

    if (loading) {
        return (
            <div className="manage-experiences-message">
                Loading experiences...
            </div>
        );
    }

    return (
        <section className="manage-experiences-page">

            {/* HEADER */}
            <div className="manage-experiences-header">

                <div>
                    <span className="manage-eyebrow">
                        OUTINGLY ADMIN
                    </span>

                    <h1>Manage Experiences</h1>

                    <p>
                        View, update and manage all experiences
                        available on your platform.
                    </p>
                </div>

                <div className="manage-experience-icon">
                    🌍
                </div>

            </div>

            {/* NOTIFICATION */}
            {message && (
                <div className={`manage-message ${messageType}`}>
                    {message}
                </div>
            )}

            {/* EDIT FORM */}
            {editingId && (
                <div
                    className="manage-edit-container"
                    id="edit-experience-form"
                >

                    <div className="manage-edit-header">
                        <div>
                            <h2>Edit Experience</h2>
                            <p>Update the experience information below.</p>
                        </div>

                        <button
                            type="button"
                            className="manage-close-btn"
                            onClick={handleCancelEdit}
                        >
                            ✕
                        </button>
                    </div>

                    <form
                        className="manage-edit-form"
                        onSubmit={handleUpdate}
                    >

                        <div className="manage-edit-fields">

                            <div className="manage-field">
                                <label htmlFor="edit-name">
                                    Experience Name
                                </label>

                                <input
                                    id="edit-name"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="manage-field">
                                <label htmlFor="edit-location">
                                    Location
                                </label>

                                <input
                                    id="edit-location"
                                    name="location"
                                    value={formData.location}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="manage-field">
                                <label htmlFor="edit-price">
                                    Price (£)
                                </label>

                                <input
                                    id="edit-price"
                                    type="number"
                                    name="price"
                                    value={formData.price}
                                    onChange={handleChange}
                                    min="0.01"
                                    step="0.01"
                                    required
                                />
                            </div>

                            <div className="manage-field">
                                <label htmlFor="edit-rating">
                                    Rating (0–5)
                                </label>

                                <input
                                    id="edit-rating"
                                    type="number"
                                    name="rating"
                                    value={formData.rating}
                                    onChange={handleChange}
                                    min="0"
                                    max="5"
                                    step="0.1"
                                    required
                                />
                            </div>

                            <div className="manage-field full-width">
                                <label htmlFor="edit-image">
                                    Image URL
                                </label>

                                <input
                                    id="edit-image"
                                    type="url"
                                    name="image"
                                    value={formData.image}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="manage-field full-width">
                                <label htmlFor="edit-description">
                                    Description
                                </label>

                                <textarea
                                    id="edit-description"
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    rows="4"
                                    required
                                />
                            </div>

                        </div>

                        <div className="manage-edit-actions">

                            <button
                                type="button"
                                className="manage-cancel-btn"
                                onClick={handleCancelEdit}
                                disabled={saving}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="manage-save-btn"
                                disabled={saving}
                            >
                                {saving ? 'Saving...' : 'Save Changes'}
                            </button>

                        </div>

                    </form>
                </div>
            )}

            {/* SEARCH AND COUNT */}
            <div className="manage-experiences-toolbar">

                <input
                    type="search"
                    placeholder="Search by experience name or location..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    aria-label="Search experiences"
                />

                <div className="manage-experience-count">
                    {filteredExperiences.length} Experiences
                </div>

            </div>

            {/* EXPERIENCE CARDS */}
            {filteredExperiences.length === 0 ? (

                <div className="manage-empty-state">
                    <span>✦</span>
                    <h3>No experiences found</h3>
                    <p>
                        Try searching with another experience name or location.
                    </p>
                </div>

            ) : (

                <div className="manage-experience-grid">

                    {filteredExperiences.map(experience => (

                        <div
                            className="manage-experience-card"
                            key={experience._id}
                        >

                            <div className="manage-experience-image">

                                <img
                                    src={experience.image}
                                    alt={experience.name}
                                    onError={e => {
                                        e.currentTarget.style.display = 'none';
                                    }}
                                />

                                <span className="manage-rating">
                                    ★ {experience.rating ?? 0}
                                </span>

                            </div>

                            <div className="manage-experience-content">

                                <h3>{experience.name}</h3>

                                <p className="manage-location">
                                    📍 {experience.location}
                                </p>

                                <p className="manage-description">
                                    {experience.description ||
                                        'Discover this exciting experience.'}
                                </p>

                                <div className="manage-card-footer">

                                    <div className="manage-price">
                                        <span>Starting from</span>
                                        <strong>£{experience.price}</strong>
                                    </div>

                                    <div className="manage-card-actions">

                                        <button
                                            type="button"
                                            className="manage-edit-btn"
                                            onClick={() => handleEdit(experience)}
                                        >
                                            Edit
                                        </button>

                                        <button
                                            type="button"
                                            className="manage-delete-btn"
                                            onClick={() => handleDelete(experience._id)}
                                        >
                                            Delete
                                        </button>

                                    </div>

                                </div>

                            </div>

                        </div>

                    ))}

                </div>
            )}

        </section>
    );
}

export default ManageExperiences;