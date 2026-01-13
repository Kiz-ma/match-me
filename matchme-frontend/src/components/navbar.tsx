import { Link, useNavigate } from "react-router-dom";
import { authService } from "../services/authService";

function Navbar() {

    const navigation = useNavigate();


    const handleLogout = () => {
        authService.removeToken();
        localStorage.removeItem("user")
        navigation("/login");
    };

    return (
      <nav className="bg-black border-b-4 border-white p-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <Link
            to="/dashboard"
            className="text-white text-2xl"
            style={{ fontFamily: "Blood Victim Zombie" }}
          >
            MATCH-ME
          </Link>

          <div className="flex items-center gap-6">
          <Link to="/dashboard" className="text-white hover:underline" style={{ fontFamily: "comic sans" }} >
            dashboard

          Profile
          </Link>
          <button
          onClick={handleLogout}
          className="boarder=2 border-white text-white px-4 py-2 hover:bg-white hover:text-black"
          style={{ fontFamily: "comic sans" }}
          >
            LOGOUT
          </button>
          </div>
        </div>
      </nav>
    );
}

export default Navbar;

