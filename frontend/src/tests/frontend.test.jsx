import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

import { render, screen, fireEvent, waitFor, within, cleanup } from '@testing-library/react';

import userEvent from '@testing-library/user-event';

import App from '../App.jsx';
import Login from '../components/Login.jsx';
import Register from '../components/Register.jsx';
import MyBookings from '../components/MyBookings.jsx';
import AdminDashboard from '../components/AdminDashboard.jsx';
import AdminBookings from '../components/AdminBookings.jsx';
import AdminUsers from '../components/AdminUsers.jsx';

const mockResponse = (data, status = 200) => ({
    ok: status >= 200 && status < 300,
    status,
    json: async () => data
});

const experiences = [
    {
        _id: '1',
        name: 'London Thames Cruise',
        location: 'London',
        price: 50,
        rating: 4.8,
        image: 'cruise.jpg',
        description: 'Beautiful Thames cruise'
    },
    {
        _id: '2',
        name: 'Edinburgh Castle Tour',
        location: 'Edinburgh',
        price: 30,
        rating: 4.9,
        image: 'castle.jpg',
        description: 'Explore Edinburgh Castle'
    },
    {
        _id: '3',
        name: 'Manchester Football Experience',
        location: 'Manchester',
        price: 80,
        rating: 4.5,
        image: 'football.jpg',
        description: 'Football experience'
    },
    {
        _id: '4',
        name: 'London Eye Experience',
        location: 'London',
        price: 40,
        rating: 4.7,
        image: 'eye.jpg',
        description: 'London Eye experience'
    },
    {
        _id: '5',
        name: 'Oxford Walking Tour',
        location: 'Oxford',
        price: 25,
        rating: 4.6,
        image: 'oxford.jpg',
        description: 'Oxford walking tour'
    },
    {
        _id: '6',
        name: 'London Food Tour',
        location: 'London',
        price: 60,
        rating: 4.3,
        image: 'food.jpg',
        description: 'London food tour'
    },
    {
        _id: '7',
        name: 'Highlands Day Trip',
        location: 'Edinburgh',
        price: 100,
        rating: 5,
        image: 'highlands.jpg',
        description: 'Highlands adventure'
    }
];

beforeEach(() => {
    localStorage.clear();

    vi.stubGlobal('fetch', vi.fn());

    vi.spyOn(window, 'alert').mockImplementation(() => {});
    vi.spyOn(window, 'confirm').mockImplementation(() => true);
});

afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

// ======================================
// APP TESTS
// ======================================

describe('Outingly Application Tests', () => {

    it('1. should render the homepage', async () => {
        fetch.mockResolvedValue(mockResponse(experiences));

        render(<App />);

        expect(screen.getByText(/Your next adventure/i)).toBeInTheDocument();
        expect(screen.getByText('Popular experiences')).toBeInTheDocument();
    });

    it('2. should fetch experiences from the API', async () => {
        fetch.mockResolvedValue(mockResponse(experiences));

        render(<App />);

        await waitFor(() => {
            expect(fetch).toHaveBeenCalledWith(
                'http://localhost:5000/api/experiences'
            );
        });
    });

    it('3. should display experience cards', async () => {
        fetch.mockResolvedValue(mockResponse(experiences));

        render(<App />);

        expect(
            await screen.findByText('London Thames Cruise')
        ).toBeInTheDocument();

        expect(screen.getByText('Edinburgh Castle Tour')).toBeInTheDocument();
    });

    it('4. should search experiences by name', async () => {
        fetch.mockResolvedValue(mockResponse(experiences));

        render(<App />);

        await screen.findByText('London Thames Cruise');

        const search = screen.getByPlaceholderText('Search experiences...');

        await userEvent.type(search, 'Thames');

        expect(screen.getByText('London Thames Cruise')).toBeInTheDocument();

        expect(screen.queryByText('Edinburgh Castle Tour')).not.toBeInTheDocument();
    });

    it('5. should filter experiences by city', async () => {
        fetch.mockResolvedValue(mockResponse(experiences));

        render(<App />);

        await screen.findByText('London Thames Cruise');

        await userEvent.selectOptions(
            screen.getByDisplayValue('All Cities'),
            'London'
        );

        expect(screen.getByText('London Thames Cruise')).toBeInTheDocument();

        expect(screen.queryByText('Edinburgh Castle Tour')).not.toBeInTheDocument();
    });

    it('6. should sort experiences by price from low to high', async () => {
        fetch.mockResolvedValue(mockResponse(experiences));

        render(<App />);

        await screen.findByText('London Thames Cruise');

        await userEvent.selectOptions(
            screen.getByDisplayValue('Sort By'),
            'price-low'
        );

        const headings = screen.getAllByRole('heading', { level: 3 });

        expect(headings[0]).toHaveTextContent('Oxford Walking Tour');
    });

    it('7. should sort experiences by highest rating', async () => {
        fetch.mockResolvedValue(mockResponse(experiences));

        render(<App />);

        await screen.findByText('London Thames Cruise');

        await userEvent.selectOptions(
            screen.getByDisplayValue('Sort By'),
            'rating'
        );

        const headings = screen.getAllByRole('heading', { level: 3 });

        expect(headings[0]).toHaveTextContent('Highlands Day Trip');
    });

    it('8. should display experience details when selected', async () => {
        fetch.mockResolvedValue(mockResponse(experiences));

        render(<App />);

        await screen.findByText('London Thames Cruise');

        const cards = screen.getAllByText('View Experience');

        await userEvent.click(cards[0]);

        expect(
            screen.getByRole('heading', { name: 'London Thames Cruise' })
        ).toBeInTheDocument();

        expect(screen.getByText('Book Now')).toBeInTheDocument();
    });

    it('9. should navigate through experience pagination', async () => {
        fetch.mockResolvedValue(mockResponse(experiences));

        render(<App />);

        await screen.findByText('London Thames Cruise');

        expect(screen.getByText('Page 1 of 2')).toBeInTheDocument();

        await userEvent.click(screen.getByText('Next'));

        expect(screen.getByText('Page 2 of 2')).toBeInTheDocument();

        expect(screen.getByText('Highlands Day Trip')).toBeInTheDocument();
    });

});

// ======================================
// LOGIN TESTS
// ======================================

describe('Login Component Tests', () => {

    it('10. should render the login form', () => {
        render(
            <Login
                onLoginSuccess={vi.fn()}
                onSwitchToRegister={vi.fn()}
            />
        );

        expect(screen.getByText('Welcome Back')).toBeInTheDocument();

        expect(
            screen.getByPlaceholderText('Email Address')
        ).toBeInTheDocument();

        expect(
            screen.getByPlaceholderText('Password')
        ).toBeInTheDocument();
    });

    it('11. should login successfully', async () => {
        const onLoginSuccess = vi.fn();

        fetch.mockResolvedValue(
            mockResponse({
                token: 'test-token',
                user: {
                    id: '123',
                    name: 'Test User',
                    email: 'test@example.com',
                    role: 'user'
                }
            })
        );

        render(
            <Login
                onLoginSuccess={onLoginSuccess}
                onSwitchToRegister={vi.fn()}
            />
        );

        await userEvent.type(
            screen.getByPlaceholderText('Email Address'),
            'test@example.com'
        );

        await userEvent.type(
            screen.getByPlaceholderText('Password'),
            'Test@123'
        );

        await userEvent.click(screen.getByRole('button', { name: 'Login' }));

        await waitFor(() => {
            expect(onLoginSuccess).toHaveBeenCalled();
        });

        expect(localStorage.getItem('token')).toBe('test-token');
    });

    it('12. should display an error for invalid login', async () => {
        fetch.mockResolvedValue(
            mockResponse({ message: 'Invalid email or password.' }, 400)
        );

        render(
            <Login
                onLoginSuccess={vi.fn()}
                onSwitchToRegister={vi.fn()}
            />
        );

        await userEvent.type(
            screen.getByPlaceholderText('Email Address'),
            'wrong@example.com'
        );

        await userEvent.type(
            screen.getByPlaceholderText('Password'),
            'WrongPassword'
        );

        await userEvent.click(screen.getByRole('button', { name: 'Login' }));

        expect(
            await screen.findByText('Invalid email or password.')
        ).toBeInTheDocument();
    });

});

// ======================================
// REGISTER TESTS
// ======================================

describe('Register Component Tests', () => {

    it('13. should render the registration form', () => {
        render(
            <Register
                onRegisterSuccess={vi.fn()}
                onSwitchToLogin={vi.fn()}
            />
        );

        expect(screen.getByText('Create Your Account')).toBeInTheDocument();

        expect(screen.getByPlaceholderText('Full Name')).toBeInTheDocument();
    });

    it('14. should register a new user successfully', async () => {
        const onRegisterSuccess = vi.fn();

        fetch.mockResolvedValue(
            mockResponse({ message: 'User registered successfully!' }, 201)
        );

        render(
            <Register
                onRegisterSuccess={onRegisterSuccess}
                onSwitchToLogin={vi.fn()}
            />
        );

        await userEvent.type(
            screen.getByPlaceholderText('Full Name'),
            'Test User'
        );

        await userEvent.type(
            screen.getByPlaceholderText('Email Address'),
            'test@example.com'
        );

        await userEvent.type(
            screen.getByPlaceholderText('Password'),
            'Test@12345'
        );

        await userEvent.click(screen.getByRole('button', { name: 'Register' }));

        await waitFor(() => {
            expect(onRegisterSuccess).toHaveBeenCalled();
        });
    });

});

// ======================================
// MY BOOKINGS TESTS
// ======================================

describe('My Bookings Component Tests', () => {

    it('15. should fetch and display user bookings', async () => {
        localStorage.setItem('token', 'test-token');

        const bookings = [
            {
                _id: 'booking1',
                experienceId: {
                    name: 'London Thames Cruise',
                    location: 'London',
                    image: 'cruise.jpg'
                },
                date: '2027-01-15',
                guests: 2,
                totalPrice: 100,
                status: 'Confirmed'
            }
        ];

        fetch.mockResolvedValue(mockResponse(bookings));

        render(<MyBookings />);

        expect(
            await screen.findByText('London Thames Cruise')
        ).toBeInTheDocument();

        expect(screen.getByText(/Status:\s*Confirmed/)).toBeInTheDocument();
    });

    it('16. should display an error when user is not logged in', async () => {
        render(<MyBookings />);

        expect(
            await screen.findByText('Please log in to view your bookings.')
        ).toBeInTheDocument();

        expect(fetch).not.toHaveBeenCalled();
    });

});

// ======================================
// ADMIN DASHBOARD TESTS
// ======================================

describe('Admin Dashboard Component Tests', () => {

    const stats = {
        totalUsers: 10,
        totalBookings: 20,
        confirmedBookings: 15,
        cancelledBookings: 5,
        totalRevenue: 1500
    };

    it('17. should display admin dashboard statistics', async () => {
        localStorage.setItem('token', 'admin-token');

        fetch.mockResolvedValue(mockResponse(stats));

        render(<AdminDashboard />);

        expect(
            await screen.findByRole('heading', { name: 'Admin Dashboard' })
        ).toBeInTheDocument();

        expect(screen.getByText('Total Users')).toBeInTheDocument();
        expect(screen.getByText('Total Bookings')).toBeInTheDocument();
        expect(screen.getByText('£1500')).toBeInTheDocument();
    });

    it('18. should navigate to the admin users section', async () => {
        localStorage.setItem('token', 'admin-token');

        fetch
            .mockResolvedValueOnce(mockResponse(stats))
            .mockResolvedValueOnce(mockResponse([
                {
                    _id: 'user1',
                    name: 'Test User',
                    email: 'test@example.com',
                    role: 'user',
                    createdAt: '2026-01-01'
                }
            ]));

        render(<AdminDashboard />);

        await screen.findByRole('heading', { name: 'Admin Dashboard' });

        await userEvent.click(
            screen.getByRole('button', { name: 'View All Users' })
        );

       expect(
    await screen.findByText(/test@example\.com/)
).toBeInTheDocument();
    });

});

// ======================================
// ADMIN BOOKINGS TEST
// ======================================

describe('Admin Bookings Component Tests', () => {

    it('19. should display admin booking records', async () => {
        localStorage.setItem('token', 'admin-token');

        const bookings = [
            {
                _id: 'booking1',
                userId: {
                    name: 'Test Customer',
                    email: 'customer@example.com'
                },
                experienceId: {
                    name: 'London Thames Cruise',
                    location: 'London',
                    image: 'cruise.jpg'
                },
                date: '2027-01-15',
                guests: 2,
                totalPrice: 100,
                status: 'Confirmed'
            }
        ];

        fetch.mockResolvedValue(mockResponse(bookings));

        render(<AdminBookings />);

       expect(
    await screen.findByText(/customer@example\.com/)
).toBeInTheDocument();

        expect(screen.getByText(/Test Customer/)).toBeInTheDocument();

        expect(screen.getByText(/customer@example\.com/)).toBeInTheDocument();
    });

});

// ======================================
// ADMIN USERS TEST
// ======================================

describe('Admin Users Component Tests', () => {

    it('20. should display registered users', async () => {
        localStorage.setItem('token', 'admin-token');

        const users = [
            {
                _id: 'user1',
                name: 'Test User',
                email: 'test@example.com',
                role: 'user',
                createdAt: '2026-01-01'
            }
        ];

        fetch.mockResolvedValue(mockResponse(users));

        render(<AdminUsers />);

        expect(
            await screen.findByText('Registered Users')
        ).toBeInTheDocument();

        expect(screen.getByText('Test User')).toBeInTheDocument();

        expect(screen.getByText(/test@example\.com/)).toBeInTheDocument();
    });

});