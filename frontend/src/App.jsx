import { useState, useEffect } from 'react';
import './App.css';

import Login from './components/Login';
import Register from './components/Register';
import MyBookings from './components/MyBookings.jsx';
import AdminDashboard from './components/AdminDashboard.jsx';

function ExperienceCard({ experience, onView }) {
  return (
    <div className="experience-card">
      <img src={experience.image} alt={experience.name} />

      <div className="card-content">
        <span className="location">{experience.location}</span>
        <h3>{experience.name}</h3>

        <div className="card-bottom">
          <span>⭐ {experience.rating}</span>
          <p>From <strong>£{experience.price}</strong></p>
        </div>

        <button className="book-btn" onClick={() => onView(experience)}>
          View Experience
        </button>
      </div>
    </div>
  );
}

function ExperienceDetails({ experience, onBack, onBook }) {
  return (
    <section className="details">
      <button className="back-btn" onClick={onBack}>
        ← Back to experiences
      </button>

      <img src={experience.image} alt={experience.name} />

      <h1>{experience.name}</h1>
      <p>{experience.location}</p>
      <p>⭐ {experience.rating}</p>
      <h2>£{experience.price} per person</h2>

      <p className="description">{experience.description}</p>

      <button className="book-btn" onClick={onBook}>
        Book Now
      </button>
    </section>
  );
}

function BookingForm({ experience, onBack }) {
    const [guestCount, setGuestCount] = useState(1);

    const totalPrice = experience.price * guestCount;

    const handleBooking = async (e) => {
        e.preventDefault();

        const token = localStorage.getItem('token');

        if (!token) {
            alert('Please log in before making a booking.');
            return;
        }

        const bookingData = {
            name: e.target.name.value,
            email: e.target.email.value,
            guests: guestCount,
            date: e.target.date.value,
            experienceId: experience._id,
            totalPrice: totalPrice
        };

        try {
            const response = await fetch('http://localhost:5000/api/bookings', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(bookingData)
            });

            const data = await response.json();

            if (response.ok) {
                alert('Booking confirmed successfully!');
                console.log('Booking details:', data.booking);
            } else {
                alert(data.message || 'Booking failed. Please try again.');
            }
        } catch (error) {
            console.error('Booking error:', error);
            alert('Unable to connect to the server.');
        }
    };

    return (
        <section className="booking-page">

            <button className="back-btn" onClick={onBack}>
                ← Back to experience
            </button>

            <div className="booking-layout">

                {/* LEFT SIDE */}
                <div className="booking-main">

                    <p className="booking-tagline">YOUR NEXT ADVENTURE</p>

                    <h1>Complete Your Booking</h1>

                    <div className="booking-experience">
                        <h3>{experience.name}</h3>
                        <p>📍 {experience.location}</p>
                    </div>

                    <form className="booking-form" onSubmit={handleBooking}>

                        <div className="booking-field">
                            <label>Your Name</label>
                            <input
                                type="text"
                                name="name"
                                placeholder="Enter your name"
                                required
                            />
                        </div>

                        <div className="booking-field">
                            <label>Email Address</label>
                            <input
                                type="email"
                                name="email"
                                placeholder="Enter your email"
                                required
                            />
                        </div>

                        <div className="booking-field">
                            <label>Number of Guests</label>
                            <input
                                type="number"
                                min="1"
                                max="10"
                                value={guestCount}
                                onChange={(e) =>
                                    setGuestCount(
                                        Math.min(10, Math.max(1, Number(e.target.value) || 1))
                                    )
                                }
                                required
                            />
                        </div>

                        <div className="booking-field">
                            <label>Experience Date</label>
                            <input
                                type="date"
                                name="date"
                                min={new Date().toISOString().split('T')[0]}
                                required
                            />
                        </div>

                        <button type="submit" className="book-btn">
                            Confirm Booking →
                        </button>

                    </form>
                </div>

                {/* RIGHT SIDE - PRICE SUMMARY */}
                <aside className="booking-summary">

                    <p className="summary-label">BOOKING SUMMARY</p>

                    <h3>{experience.name}</h3>

                    <div className="summary-divider"></div>

                    <div className="summary-row">
                        <span>Price per person</span>
                        <span>£{experience.price}</span>
                    </div>

                    <div className="summary-row">
                        <span>Number of guests</span>
                        <span>{guestCount}</span>
                    </div>

                    <div className="summary-divider"></div>

                    <div className="summary-total">
                        <span>Total amount</span>
                        <h2>£{totalPrice}</h2>
                    </div>

                    <p className="summary-note">
                        Your experience is just one booking away.
                    </p>

                </aside>

            </div>

        </section>
    );
}

function App() {
  const [selectedExperience, setSelectedExperience] = useState(null);
  const [showBooking, setShowBooking] = useState(false);
  const [experiences, setExperiences] = useState([]);
  const [authPage, setAuthPage] = useState(null);
  const [showMyBookings, setShowMyBookings] = useState(false);
  const [showAdminDashboard, setShowAdminDashboard] = useState(false);

  // Search and filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCity, setSelectedCity] = useState('All');
  const [sortBy, setSortBy] = useState('default');

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const experiencesPerPage = 6;

  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  // Fetch experiences from backend
  useEffect(() => {
    fetch('http://localhost:5000/api/experiences')
      .then(response => response.json())
      .then(data => {
        setExperiences(data);
      })
      .catch(error => {
        console.error('Error fetching experiences:', error);
      });
  }, []);

  // Navigate to Explore
  const handleExplore = (e) => {
    e.preventDefault();
    setShowMyBookings(false);
    setShowAdminDashboard(false);
    setSelectedExperience(null);
    setShowBooking(false);
    setAuthPage(null);
  };

  // Navigate to My Bookings
  const handleMyBookings = (e) => {
    e.preventDefault();

    if (!user) {
      setAuthPage('login');
      return;
    }

    setSelectedExperience(null);
    setShowBooking(false);
    setShowAdminDashboard(false);
    setAuthPage(null);
    setShowMyBookings(true);
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');

    setUser(null);
    setShowMyBookings(false);
    setShowAdminDashboard(false);
    setSelectedExperience(null);
    setShowBooking(false);
    setAuthPage(null);
  };

  // Filter and sort experiences
  const filteredExperiences = experiences
    .filter(experience =>
      experience.name.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .filter(experience =>
      selectedCity === 'All' ||
      experience.location.toLowerCase().includes(selectedCity.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === 'price-low') {
        return a.price - b.price;
      }

      if (sortBy === 'price-high') {
        return b.price - a.price;
      }

      if (sortBy === 'rating') {
        return b.rating - a.rating;
      }

      return 0;
    });

  // Pagination calculations
  const indexOfLastExperience = currentPage * experiencesPerPage;

  const indexOfFirstExperience =
    indexOfLastExperience - experiencesPerPage;

  const currentExperiences = filteredExperiences.slice(
    indexOfFirstExperience,
    indexOfLastExperience
  );

  const totalPages = Math.ceil(
    filteredExperiences.length / experiencesPerPage
  );

  return (
    <div>
      <header className="navbar">
        <h2 className="logo">outingly.</h2>

        <nav>
          <a href="#" onClick={handleExplore}>
            Explore
          </a>

          <a href="#" onClick={handleMyBookings}>
            My Bookings
          </a>

          {user?.role === 'admin' && (
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                setShowAdminDashboard(true);
                setShowMyBookings(false);
                setSelectedExperience(null);
                setShowBooking(false);
                setAuthPage(null);
              }}
            >
              Admin Dashboard
            </a>
          )}
        </nav>

        {user ? (
          <div>
            <span>Hi, {user.name}</span>

            <button className="login-btn" onClick={handleLogout}>
              Logout
            </button>
          </div>
        ) : (
          <div>
            <button
              className="login-btn"
              onClick={() => setAuthPage('login')}
            >
              Sign In
            </button>

            <button
              className="login-btn"
              onClick={() => setAuthPage('register')}
            >
              Register
            </button>
          </div>
        )}
      </header>

      {authPage === 'login' ? (
        <Login
          onLoginSuccess={(loggedInUser) => {
            setUser(loggedInUser);
            setAuthPage(null);
          }}
          onSwitchToRegister={() => setAuthPage('register')}
        />
      ) : authPage === 'register' ? (
        <Register
          onRegisterSuccess={() => setAuthPage('login')}
          onSwitchToLogin={() => setAuthPage('login')}
        />
      ) : showAdminDashboard ? (
        <AdminDashboard />
      ) : showMyBookings ? (
        <MyBookings />
      ) : selectedExperience ? (
        showBooking ? (
          <BookingForm
            experience={selectedExperience}
            onBack={() => setShowBooking(false)}
          />
        ) : (
          <ExperienceDetails
            experience={selectedExperience}
            onBack={() => setSelectedExperience(null)}
            onBook={() => setShowBooking(true)}
          />
        )
      ) : (
        <>
         <section className="hero">

    <video
        className="hero-video"
        autoPlay
        muted
        loop
        playsInline
    >
        <source src="/videos/winter-mountains.mp4" type="video/mp4" />
    </video>

    <div className="hero-overlay"></div>

    <div className="snow-container" aria-hidden="true">
        {Array.from({ length: 35 }, (_, index) => (
            <span
                className="snowflake"
                key={index}
                style={{
                    left: `${(index * 37) % 100}%`,
                    animationDuration: `${5 + (index % 7)}s`,
                    animationDelay: `${(index % 9) * -1}s`,
                    opacity: 0.4 + (index % 6) * 0.1,
                    fontSize: `${5 + (index % 8)}px`
                }}
            >
                ❄
            </span>
        ))}
    </div>

    <div className="hero-content">
        <p className="tagline">DISCOVER SOMETHING DIFFERENT</p>

        <h1>
            Your next adventure<br />
            starts here.
        </h1>

        <p>
            Explore unforgettable experiences, discover hidden gems
            and make memories worth travelling for.
        </p>

        <button
            className="hero-explore-btn"
            onClick={() =>
                document.getElementById('experiences')?.scrollIntoView({
                    behavior: 'smooth'
                })
            }
        >
            Explore Experiences ↓
        </button>
    </div>

    <div className="hero-bottom-text">
        FIND YOUR NEXT EXPERIENCE · MAKE IT MEMORABLE
    </div>

</section>

          <section className="experiences" id="experiences">
            <h2>Popular experiences</h2>

            <p className="section-description">
              Handpicked experiences worth discovering.
            </p>

            {/* Search and Filters */}
            <div className="search-filter-container">

              <input
                type="text"
                placeholder="Search experiences..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
              />

              <select
                value={selectedCity}
                onChange={(e) => {
                  setSelectedCity(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="All">All Cities</option>
                <option value="London">London</option>
                <option value="Edinburgh">Edinburgh</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="default">Sort By</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
              </select>

            </div>

            {/* Experience Cards */}
            <div className="experience-grid">
              {currentExperiences.length > 0 ? (
                currentExperiences.map(item => (
                  <ExperienceCard
                    key={item._id}
                    experience={item}
                    onView={setSelectedExperience}
                  />
                ))
              ) : (
                <p>No experiences found.</p>
              )}
            </div>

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
        </>
      )}
    </div>
  );
}

export default App;