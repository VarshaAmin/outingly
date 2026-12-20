import { useEffect, useState } from 'react';

function AdminUsers() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [searchTerm, setSearchTerm] = useState('');
    const [roleFilter, setRoleFilter] = useState('All');
    const [sortBy, setSortBy] = useState('newest');
    const [currentPage, setCurrentPage] = useState(1);

    const usersPerPage = 6;

    // Fetch users
    useEffect(() => {
        const fetchUsers = async () => {
            const token = localStorage.getItem('token');

            try {
                const response = await fetch(
                    'http://localhost:5000/api/admin/users',
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (response.ok) {
                    setUsers(Array.isArray(data) ? data : []);
                } else {
                    setError(data.message || 'Unable to fetch users.');
                }

            } catch (error) {
                setError('Unable to connect to server.');
            } finally {
                setLoading(false);
            }
        };

        fetchUsers();
    }, []);

    // Search, filter and sort
    const filteredUsers = users
        .filter(user => {
            const name = (user.name || '').toLowerCase();
            const email = (user.email || '').toLowerCase();
            const search = searchTerm.toLowerCase();

            const matchesSearch =
                name.includes(search) || email.includes(search);

            const matchesRole =
                roleFilter === 'All' || user.role === roleFilter;

            return matchesSearch && matchesRole;
        })
        .sort((a, b) => {
            const dateA = new Date(a.createdAt || 0).getTime();
            const dateB = new Date(b.createdAt || 0).getTime();

            return sortBy === 'newest'
                ? dateB - dateA
                : dateA - dateB;
        });

    // Pagination
    const totalPages = Math.ceil(filteredUsers.length / usersPerPage);

    const currentUsers = filteredUsers.slice(
        (currentPage - 1) * usersPerPage,
        currentPage * usersPerPage
    );

    // Format registration date safely
    const formatDate = (date) => {
        if (!date) return 'Not available';

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return 'Not available';
        }

        return parsedDate.toLocaleDateString('en-GB');
    };

    if (loading) {
        return <p className="admin-users-message">Loading users...</p>;
    }

    if (error) {
        return <p className="admin-users-message">{error}</p>;
    }

    return (
        <section className="experiences admin-users-page">

            {/* Header */}
            <div className="admin-users-header">
                <h1>Registered Users</h1>

                <p className="section-description">
                    Manage and view all registered Outingly users.
                </p>
            </div>

            {/* Search and Filters */}
            <div className="admin-users-controls">

                <input
                    type="text"
                    placeholder="Search by name or email..."
                    value={searchTerm}
                    onChange={(e) => {
                        setSearchTerm(e.target.value);
                        setCurrentPage(1);
                    }}
                />

                <select
                    value={roleFilter}
                    onChange={(e) => {
                        setRoleFilter(e.target.value);
                        setCurrentPage(1);
                    }}
                >
                    <option value="All">All Roles</option>
                    <option value="user">Users</option>
                    <option value="admin">Admins</option>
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

            </div>

            {/* User Count */}
            <div className="admin-users-count">
                <span>
                    Showing {currentUsers.length} of {filteredUsers.length} users
                </span>

                <span className="admin-users-badge">
                    {filteredUsers.length} users found
                </span>
            </div>

            {/* User Cards */}
            {filteredUsers.length === 0 ? (

                <div className="admin-users-empty">
                    <h3>No users found</h3>
                    <p>Try changing your search or filters.</p>
                </div>

            ) : (

                <div className="admin-users-grid">

                    {currentUsers.map(user => (

                        <div className="admin-user-card" key={user._id}>

                            <div className="admin-user-avatar">
                                {(user.name || 'U').charAt(0).toUpperCase()}
                            </div>

                            <div className="admin-user-details">

                                <h3>{user.name || 'Unnamed User'}</h3>

                                <p className="admin-user-email">
                                    {user.email}
                                </p>

                                <span
                                    className={`admin-user-role ${
                                        user.role === 'admin'
                                            ? 'admin-role'
                                            : 'regular-role'
                                    }`}
                                >
                                    {user.role || 'user'}
                                </span>

                                <p className="admin-user-date">
                                    Registered: {formatDate(user.createdAt)}
                                </p>

                            </div>

                        </div>

                    ))}

                </div>

            )}

            {/* Pagination */}
            {totalPages > 1 && (

                <div className="pagination admin-users-pagination">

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

export default AdminUsers;