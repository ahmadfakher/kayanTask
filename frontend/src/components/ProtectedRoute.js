import { Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../api";

function ProtectedRoute({ children }) {
    const [loading, setLoading] = useState(true);
    const [authorized, setAuthorized] = useState(false);
    // get user to make sure he is logged in for pages that require logging in and navigate to login page if not logged in
    useEffect(() => {
        const checkAuth = async () => {
            try {
                await api.get("/user/me", { withCredentials: true });
                setAuthorized(true);
            } catch (err) {
                setAuthorized(false);
            }
            setLoading(false);
        };

        checkAuth();
    }, []);

    if (loading) return <p>Loading...</p>;

    return authorized ? children : <Navigate to="/login" replace />;
}

export default ProtectedRoute;