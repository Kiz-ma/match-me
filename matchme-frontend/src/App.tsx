import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import ProtectedRoute from "./components/protectedRoute";
import ProfileSetup from "./pages/ProfileSetup";
import MainPage from "./pages/MainPage";
import EditProfile from "./pages/EditProfile";
import { SocketProvider } from "./contexts/SocketContext";
import SocketDebug from "./components/SocketDeubug";
import Chat from "./pages/Chat";
import ViewProfile from "./pages/ViewProfile";

function App() {
  return (
    <SocketProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/ProfileSetup" element={<ProfileSetup />} />
            <Route path="/MainPage" element={<MainPage />} />
            <Route path="/EditProfile" element={<EditProfile />} />
            <Route path="/chat" element={<Chat />} />
            <Route path="/chat/:chatId" element={<Chat />} />
            <Route path="/ViewProfile" element={<ViewProfile />} />
          </Route>

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
      <SocketDebug />
    </SocketProvider>
  );
}

export default App;
