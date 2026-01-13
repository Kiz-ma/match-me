import { useNavigate } from "react-router-dom";
// import { authService } from "../services/authService";
// import { useEffect, useState } from "react";


function Dashboard() {
  
  const navigate = useNavigate(); // Add this line!
  //get user from localStorage
  const userStr = localStorage.getItem("user");
  const user = userStr ? JSON.parse(userStr) : null;

  //Protected route now does most of the auth checking, ill keep the code here in in-case tho!

  // useEffect(() => {
  //   // Check if user is authenticated
  //   if (!authService.isAuthenticated()) {
  //     navigate("/login");
  //     return;
  //   }

  //   // Get user info
  //   const userStr = localStorage.getItem("user");
  //   if (userStr) {
  //     setUser(JSON.parse(userStr));
  //   }
  // }, [navigate]);

  // const handleLogout = () => {
  //   authService.removeToken();
  //   localStorage.removeItem("user");
  //   navigate("/login");
  // };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <p className="text-white">Loading user data...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-blue-900 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl p-8 border border-white/20">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-4xl font-bold text-white">🎬 Dashboard</h1>
          </div>

          <div className="text-white">
            <p className="text-xl">Welcome back, {user.name}!</p>
            <p className="text-gray-300 mt-2">Email: {user.email}</p>
            <p className="text-gray-400 mt-4">
              Your dashboard content will go here...
            </p>

            <button
              onClick={() => navigate("/ProfileSetup")}
              className="mt-6 bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-6 rounded-lg transition duration-200"
            >
              Setup Profile
            </button>

            <button
              onClick={() => navigate("/EditProfile")}
              className="mt-6 bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-6 rounded-lg transition duration-200"
            >
              Edit Profile
            </button>

            <button
              onClick={() => navigate("/MainPage")}
              className="bg-pink-600 hover:bg-pink-700 text-white font-bold py-3 px-6 rounded-lg transition duration-200"
            >
              Start Matching
            </button>
            <button
              onClick={() => navigate("/Chat")}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition duration-200"
            >
              CHAT
            </button>
            <button
              onClick={() => navigate("/ViewProfile")}
              className="bg-pink-200 hover:bg-pink-300 text-pink font-bold py-3 px-6 rounded-lg transition duration-200"
            >
              View profile
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
