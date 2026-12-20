import { useEffect, useState } from 'react';

function MyBookings() {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Fetch logged-in user's bookings
    useEffect(() => {
        const fetchBookings = async () => {
            const token = localStorage.getItem('token');

            if (!token) {
                setError('Please log in to view your bookings.');
                setLoading(false);
                return;
            }

            try {
                const response = await fetch(
                    'http://localhost:5000/api/my-bookings',
                    {
                        headers: {
                            'Authorization': `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (response.ok) {
                    setBookings(data);
                } else {
                    setError(data.message || 'Unable to fetch bookings.');
                }
            } catch (error) {
                setError('Unable to connect to server.');
            } finally {
                setLoading(false);
            }
        };

        fetchBookings();
    }, []);

    // Cancel booking
    const handleCancel = async (bookingId) => {
        const confirmCancel = window.confirm(
            'Are you sure you want to cancel this booking?'
        );

        if (!confirmCancel) return;

        const token = localStorage.getItem('token');

        try {
            const response = await fetch(
                `http://localhost:5000/api/my-bookings/${bookingId}`,
                {
                    method: 'DELETE',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (response.ok) {
                setBookings((previousBookings) =>
                    previousBookings.map((booking) =>
                        booking._id === bookingId
                            ? { ...booking, status: 'Cancelled' }
                            : booking
                    )
                );

                alert('Booking cancelled successfully!');
            } else {
                alert(data.message || 'Unable to cancel booking.');
            }
        } catch (error) {
            console.error('Cancellation error:', error);
            alert('Unable to connect to server.');
        }
    };

    if (loading) {
        return <p>Loading your bookings...</p>;
    }

    if (error) {
        return <p>{error}</p>;
    }

    return (
        <section className="experiences">
            <h2>My Bookings</h2>

            <p className="section-description">
                Your upcoming experiences and reservations.
            </p>

            {bookings.length === 0 ? (
                <p>You haven't booked any experiences yet.</p>
            ) : (
                <div className="experience-grid">
                    {bookings.map((booking) => (
                        <div className="experience-card" key={booking._id}>

                            <img
                                src={booking.experienceId?.image}
                                alt={booking.experienceId?.name}
                            />

                            <div className="card-content">
                                <h3>{booking.experienceId?.name}</h3>

                                <p>
                                    📍 {booking.experienceId?.location}
                                </p>

                                <p>
                                    📅 {new Date(booking.date).toLocaleDateString()}
                                </p>

                                <p>Guests: {booking.guests}</p>

                                <h3>Total: £{booking.totalPrice}</h3>

                                <p>Status: {booking.status}</p>

                                {booking.status !== 'Cancelled' && (
                                    <button
                                        className="login-btn"
                                        onClick={() => handleCancel(booking._id)}
                                    >
                                        Cancel Booking
                                    </button>
                                )}

                            </div>
                        </div>
                    ))}
                </div>
            )}
        </section>
    );
}

export default MyBookings;
