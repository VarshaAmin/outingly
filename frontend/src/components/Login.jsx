import { useState } from 'react';

function Login({ onLoginSuccess, onSwitchToRegister }) {

    const [formData, setFormData] = useState({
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

    const handleLogin = async (e) => {
        e.preventDefault();

        try {
            const response = await fetch('http://localhost:5000/api/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (response.ok) {
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));

                onLoginSuccess(data.user);
            } else {
                setMessage(data.message);
            }

        } catch (error) {
            setMessage('Unable to connect to server.');
        }
    };

    return (
        <div className="auth-container">
            <form className="auth-form" onSubmit={handleLogin}>

                <h2>Welcome Back</h2>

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
                    required
                />

                <button type="submit">Login</button>

                {message && <p>{message}</p>}

                <p>
                    Don't have an account?{' '}
                    <span onClick={onSwitchToRegister}>
                        Register
                    </span>
                </p>

            </form>
        </div>
    );
}

export default Login;