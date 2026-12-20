import { useEffect, useState } from 'react';

function AdminBookings() {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [currentPage, setCurrentPage] = useState(1);
    const bookingsPerPage = 6;

    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [sortBy, setSortBy] = useState('newest');

    // Fetch bookings
    const fetchBookings = async () => {
        const token = localStorage.getItem('token');

        try {
            const response = await fetch(
                'http://localhost:5000/api/admin/bookings',
                {
                    headers: {
                        Authorization: `Bearer ${token}`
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

    useEffect(() => {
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
                `http://localhost:5000/api/admin/bookings/${bookingId}`,
                {
                    method: 'DELETE',
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (response.ok) {
                setBookings(previousBookings =>
                    previousBookings.map(booking =>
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
            alert('Unable to connect to server.');
        }
    };

    // Update booking status
    const handleStatusChange = async (bookingId, newStatus) => {
        const token = localStorage.getItem('token');

        try {
            const response = await fetch(
                `http://localhost:5000/api/admin/bookings/${bookingId}/status`,
                {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({ status: newStatus })
                }
            );

            const data = await response.json();

            if (response.ok) {
                setBookings(previousBookings =>
                    previousBookings.map(booking =>
                        booking._id === bookingId
                            ? { ...booking, status: newStatus }
                            : booking
                    )
                );

                alert('Booking status updated successfully!');
            } else {
                alert(data.message || 'Unable to update booking status.');
            }
        } catch (error) {
            console.error('Status update error:', error);
            alert('Unable to connect to server.');
        }
    };

    // Search, filter and sort
    const filteredBookings = bookings
        .filter(booking => {
            const customerName =
                booking.userId?.name || booking.name || '';

            const customerEmail =
                booking.userId?.email || booking.email || '';

            const search = searchTerm.toLowerCase();

            const matchesSearch =
                customerName.toLowerCase().includes(search) ||
                customerEmail.toLowerCase().includes(search);

            const matchesStatus =
                statusFilter === 'All' ||
                booking.status === statusFilter;

            return matchesSearch && matchesStatus;
        })
        .sort((a, b) => {
            const dateA = new Date(a.createdAt || a.date);
            const dateB = new Date(b.createdAt || b.date);

            return sortBy === 'newest'
                ? dateB - dateA
                : dateA - dateB;
        });

    // Pagination
    const totalPages = Math.ceil(
        filteredBookings.length / bookingsPerPage
    );

    const currentBookings = filteredBookings.slice(
        (currentPage - 1) * bookingsPerPage,
        currentPage * bookingsPerPage
    );

    // Export CSV
    const exportToCSV = () => {
        if (filteredBookings.length === 0) {
            alert('No bookings available to export.');
            return;
        }

        const headers = [
            'Customer Name',
            'Email',
            'Experience',
            'Booking Date',
            'Guests',
            'Total Price',
            'Status'
        ];

        const rows = filteredBookings.map(booking => [
            booking.userId?.name || booking.name || '',
            booking.userId?.email || booking.email || '',
            booking.experienceId?.name || '',
            new Date(booking.date).toLocaleDateString(),
            booking.guests,
            booking.totalPrice,
            booking.status
        ]);

        const csvContent = [
            headers,
            ...rows
        ].map(row =>
            row.map(value =>
                `"${String(value ?? '').replace(/"/g, '""')}"`
            ).join(',')
        ).join('\n');

        const blob = new Blob([csvContent], {
            type: 'text/csv;charset=utf-8;'
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');

        link.href = url;
        link.download = 'outingly-bookings.csv';
        link.click();

        URL.revokeObjectURL(url);
    };

    if (loading) return <p>Loading bookings...</p>;
    if (error) return <p>{error}</p>;

    return (
        <section className="experiences admin-bookings-page">

            <div className="admin-bookings-header">
                <h1>Manage All Bookings</h1>

                <p className="section-description">
                    View and manage customer reservations.
                </p>
            </div>

            {/* Search and Filters */}
            <div className="booking-controls">

                <input
                    type="text"
                    placeholder="Search customer name or email..."
                    value={searchTerm}
                    onChange={(e) => {
                        setSearchTerm(e.target.value);
                        setCurrentPage(1);
                    }}
                />

                <select
                    value={statusFilter}
                    onChange={(e) => {
                        setStatusFilter(e.target.value);
                        setCurrentPage(1);
                    }}
                >
                    <option value="All">All Statuses</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Cancelled">Cancelled</option>
                    <option value="Completed">Completed</option>
                </select>

                <select
                    value={sortBy}
                    onChange={(e) => {
                        setSortBy(e.target.value);
                        setCurrentPage(1);
                    }}
                >
                    <option value="newest">Newest First</option>
                    <option value="oldest">Oldest First</option>
                </select>

                <button
                    className="book-btn"
                    onClick={exportToCSV}
                >
                    Export CSV ↓
                </button>

            </div>

            {/* Booking Count */}
            <div className="booking-count">
                <span>
                    Showing {currentBookings.length} of {filteredBookings.length} bookings
                </span>

                <span className="booking-count-badge">
                    {filteredBookings.length} bookings found
                </span>
            </div>

            {/* Booking Cards */}
            {filteredBookings.length === 0 ? (

                <p className="no-bookings">
                    No matching bookings found.
                </p>

            ) : (

                <div className="admin-booking-grid">

                    {currentBookings.map((booking) => (

                        <div
                            className="experience-card"
                            key={booking._id}
                        >

                            <img
                                src={booking.experienceId?.image}
                                alt={booking.experienceId?.name}
                            />

                            <div className="card-content">

                                <h3>
                                    {booking.experienceId?.name}
                                </h3>

                                <p>
                                    Customer: {booking.userId?.name || booking.name}
                                </p>

                                <p>
                                    Email: {booking.userId?.email || booking.email}
                                </p>

                                <p>
                                    Date: {new Date(booking.date).toLocaleDateString()}
                                </p>

                                <p>
                                    Guests: {booking.guests}
                                </p>

                                <h3>
                                    Total: £{booking.totalPrice}
                                </h3>

                                <div className="status-update">

                                    <label>Booking Status:</label>

                                    <select
                                        value={booking.status}
                                        onChange={(e) =>
                                            handleStatusChange(
                                                booking._id,
                                                e.target.value
                                            )
                                        }
                                    >
                                        <option value="Confirmed">Confirmed</option>
                                        <option value="Cancelled">Cancelled</option>
                                        <option value="Completed">Completed</option>
                                    </select>

                                </div>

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

            {/* Pagination */}
            {totalPages > 1 && (

                <div className="pagination">

                    <button
                        disabled={currentPage === 1}
                        onClick={() => setCurrentPage(currentPage - 1)}
                    >
                        Previous
                    </button>

                    <span>
                        Page {currentPage} of {totalPages}
                    </span>

                    <button
                        disabled={currentPage === totalPages}
                        onClick={() => setCurrentPage(currentPage + 1)}
                    >
                        Next
                    </button>

                </div>

            )}

        </section>
    );
}

export default AdminBookings;