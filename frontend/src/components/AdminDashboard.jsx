import { useEffect, useState } from 'react';

import AdminBookings from './AdminBookings.jsx';
import AdminUsers from './AdminUsers.jsx';
import AddExperience from './AddExperience.jsx';
import ManageExperiences from './ManageExperiences.jsx';

function AdminDashboard() {
    const [stats, setStats] = useState(null);
    const [error, setError] = useState('');

    const [showBookings, setShowBookings] = useState(false);
    const [showUsers, setShowUsers] = useState(false);
    const [showAddExperience, setShowAddExperience] = useState(false);
    const [showManageExperiences, setShowManageExperiences] = useState(false);

    useEffect(() => {
        const fetchDashboard = async () => {
            const token = localStorage.getItem('token');

            try {
                const response = await fetch(
                    'http://localhost:5000/api/admin/dashboard',
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (response.ok) {
                    setStats(data);
                } else {
                    setError(data.message || 'Unable to load dashboard.');
                }

            } catch (error) {
                setError('Unable to connect to server.');
            }
        };

        fetchDashboard();
    }, []);

    const handleView = (page) => {
        setShowBookings(page === 'bookings');
        setShowUsers(page === 'users');
        setShowAddExperience(page === 'add');
        setShowManageExperiences(page === 'manage');
    };

    if (error) return <p>{error}</p>;
    if (!stats) return <p>Loading admin dashboard...</p>;

    return (
        <section className="experiences">

            <h1>Admin Dashboard</h1>

            <p className="section-description">
                Welcome to Outingly administration.
            </p>

            <div className="admin-buttons">

                <button className="book-btn" onClick={() => handleView('bookings')}>
                    View All Bookings
                </button>

                <button className="book-btn" onClick={() => handleView('users')}>
                    View All Users
                </button>

                <button className="book-btn" onClick={() => handleView('add')}>
                    Add Experience
                </button>

                <button className="book-btn" onClick={() => handleView('manage')}>
                    Manage Experiences
                </button>

            </div>

            {showBookings && <AdminBookings />}

            {showUsers && <AdminUsers />}

            {showAddExperience && (
                <AddExperience
                    onExperienceAdded={() => handleView('manage')}
                />
            )}

            {showManageExperiences && <ManageExperiences />}

            {!showBookings &&
                !showUsers &&
                !showAddExperience &&
                !showManageExperiences && (

                    <div className="experience-grid">

                        <div className="experience-card">
                            <div className="card-content">
                                <h3>Total Users</h3>
                                <h1>{stats.totalUsers}</h1>
                            </div>
                        </div>

                        <div className="experience-card">
                            <div className="card-content">
                                <h3>Total Bookings</h3>
                                <h1>{stats.totalBookings}</h1>
                            </div>
                        </div>

                        <div className="experience-card">
                            <div className="card-content">
                                <h3>Confirmed Bookings</h3>
                                <h1>{stats.confirmedBookings}</h1>
                            </div>
                        </div>

                        <div className="experience-card">
                            <div className="card-content">
                                <h3>Cancelled Bookings</h3>
                                <h1>{stats.cancelledBookings}</h1>
                            </div>
                        </div>

                        <div className="experience-card">
                            <div className="card-content">
                                <h3>Total Revenue</h3>
                                <h1>£{stats.totalRevenue}</h1>
                            </div>
                        </div>

                    </div>
                )}

        </section>
    );
}

export default AdminDashboard;