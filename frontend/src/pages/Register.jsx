
import { useState } from "react";
import { Link } from "react-router-dom";
import { User, Mail, Phone, Lock } from "lucide-react";
import "./Register.css";

function Register() {
    const [form, setForm] = useState({
        name: "",
        email: "",
        phone: "",
        role: "",
        password: "",
        confirmPassword: ""
    });

    function handleChange(e) {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    }

    function handleSubmit(e) {
        e.preventDefault();

        if (form.password !== form.confirmPassword) {
            alert("Passwords do not match.");
            return;
        }

        alert("Registration UI is ready. Backend registration will be connected next.");
    }

    return (
        <div className="auth-form-container register-container">
            <h2>Create Account</h2>
            <p className="auth-subtitle">
                Join the StartupConnect ecosystem.
            </p>

            <form onSubmit={handleSubmit}>
                <label>Full Name</label>
                <div className="input-wrapper">
                    <User size={18} />
                    <input
                        name="name"
                        placeholder="Enter your full name"
                        value={form.name}
                        onChange={handleChange}
                        required
                    />
                </div>

                <label>Email Address</label>
                <div className="input-wrapper">
                    <Mail size={18} />
                    <input
                        type="email"
                        name="email"
                        placeholder="Enter your email"
                        value={form.email}
                        onChange={handleChange}
                        required
                    />
                </div>

                <label>Mobile Number</label>
                <div className="input-wrapper">
                    <Phone size={18} />
                    <input
                        type="tel"
                        name="phone"
                        placeholder="Enter mobile number"
                        value={form.phone}
                        onChange={handleChange}
                        required
                    />
                </div>

                <label>Select Your Role</label>

                <select
                    name="role"
                    value={form.role}
                    onChange={handleChange}
                    required
                >
                    <option value="">Choose your role</option>
                    <option value="incubator">Incubator</option>
                    <option value="startup">Startup</option>
                    <option value="mentor">Mentor</option>
                    <option value="investor">Investor</option>
                </select>


                <label>Password</label>
                <div className="input-wrapper">
                    <Lock size={18} />
                    <input
                        type="password"
                        name="password"
                        placeholder="Create password"
                        value={form.password}
                        onChange={handleChange}
                        required
                    />
                </div>

                <label>Confirm Password</label>
                <div className="input-wrapper">
                    <Lock size={18} />
                    <input
                        type="password"
                        name="confirmPassword"
                        placeholder="Confirm password"
                        value={form.confirmPassword}
                        onChange={handleChange}
                        required
                    />
                </div>

                <button type="submit" className="auth-button">
                    Create Account
                </button>
            </form>

            <p className="auth-switch">
                Already have an account? <Link to="/login">Sign In</Link>
            </p>
        </div>
    );
}

export default Register;
