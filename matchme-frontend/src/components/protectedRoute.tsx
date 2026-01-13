import { Navigate, Outlet } from "react-router-dom";
import { authService } from "../services/authService";
import Navbar from "./navbar";


function ProtectedRoute() {

    //check if user is authenticated, if not, mf is banished to the log in page
    if (!authService.isAuthenticated()) {
        return <Navigate to ="/login" replace />;
    }

    return (
        <>
        <Navbar />
        <Outlet />
        </>
    );
}

export default ProtectedRoute;