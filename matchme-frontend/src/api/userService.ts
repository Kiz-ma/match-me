import axios from 'axios';

export interface RegisterRequest {
    username: string;
    email: string;
    password?: string;
}

const API_URL = 'http://localhost:9090/api/users';

export const registerUser = async (formData: RegisterRequest) => {
    console.log("🚀 Sending to 9090:", formData);
    return await axios.post(`${API_URL}/register`, formData);
};

export const userService = {
    registerUser,
    getMyProfile: async () => {
        const token = localStorage.getItem("authToken"); // Get the token

        const response = await axios.get("http://localhost:9090/api/users/me", {
            headers: {
                Authorization: `Bearer ${token}` // Manually attach it
            }
        });
        return response.data;
    }
}