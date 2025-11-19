import '../styles/login.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import '../styles/all.css'
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from '../api'

function App() {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState("");
    const [error, setError] = useState("");
    // validate login and navigate if valid
    const logIn = async (e) => {
        e.preventDefault();
        setError("");
        try {
            await api.post("/user/login", { email, password, role }, { withCredentials: true });
            navigate("/dashboard");
        } catch (err) {
            console.error(err);
            setError("Login Failed. Please check your credentials.");
        }
    };

    return (
        <div id='login-container' className='container login-container d-flex justify-content-center align-items-center'>
            <div className='rounded-4 login-card p-3 p-md-4 w-100 d-flex flex-column gap-3 flex-lg-row'>
                <h1 className='head-text flex-grow-1 m-md-0'>Kayan Test Login</h1>
                <div className='flex-grow-1'>
                    <form className='w-100 needs-validation' onSubmit={logIn} noValidate>
                        <div className="mb-3 w-100">
                            <label htmlFor="emailAddress" className="button-label form-label">Email address *</label>
                            <input type="email" className="form-control w-100" id="emailAddress" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" required />
                            <div className="invalid-feedback">Email is required</div>
                        </div>
                        <div className="mb-3 w-100">
                            <label htmlFor="Password" className="button-label form-label">Password *</label>
                            <input type="password" className="form-control w-100" id="Password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required />
                            <div className="invalid-feedback">Password is required</div>
                        </div>
                        <div className="mb-3 w-100">
                            <label className="button-label form-label">Choose your role</label>
                            <select className="form-select" value={role} onChange={(e) => setRole(e.target.value)}>
                                <option value="">Choose your role</option>
                                <option value="patient">Patient</option>
                                <option value="doctor">Doctor</option>
                            </select>
                        </div>
                        {error && <div className="alert alert-danger w-100">{error}</div>}
                        <div className='mb-3 w-100'>
                            <button className="btn btn-primary w-100" type="submit">Login</button>
                        </div>
                        <p style={{ cursor: "pointer", width: "fit-content"}} className='m-0 back-to-home' onClick={() => navigate("/")}>
                            Back to home page
                        </p>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default App;
