import { useState } from 'react';

function Register({ onRegisterSuccess, onSwitchToLogin }) {

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: ''
    });

    const [message, setMessage] = useState('');

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleRegister = async (e) => {
        e.preventDefault();

        try {
            const response = await fetch('http://localhost:5000/api/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (response.ok) {
                setMessage('Registration successful! Please log in.');
                onRegisterSuccess();
            } else {
                setMessage(data.message);
            }

        } catch (error) {
            setMessage('Unable to connect to server.');
        }
    };

    return (
        <div className="auth-container">
            <form className="auth-form" onSubmit={handleRegister}>

                <h2>Create Your Account</h2>

                <input
                    type="text"
                    name="name"
                    placeholder="Full Name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                />

                <input
                    type="email"
                    name="email"
                    placeholder="Email Address"
                    value={formData.email}
                    onChange={handleChange}
                    required
                />

                <input
                    type="password"
                    name="password"
                    placeholder="Password"
                    value={formData.password}
                    onChange={handleChange}
                    minLength="8"
                    required
                />

                <button type="submit">Register</button>

                {message && <p>{message}</p>}

                <p>
                    Already have an account?{' '}
                    <span onClick={onSwitchToLogin}>
                        Login
                    </span>
                </p>

            </form>
        </div>
    );
}

export default Register;