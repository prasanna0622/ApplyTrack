
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

// Get saved login token
const getToken = () => localStorage.getItem("applytrack_token");

// Common API request helper
const apiRequest = async (url, options = {}) => {
  const token = getToken();

  const response = await fetch(`${API_URL}${url}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong.");
  }

  return data;
};

// Check backend connection
export const checkBackend = async () => {
  try {
    const response = await fetch(API_URL);
    return await response.json();
  } catch (error) {
    console.error("Backend connection failed:", error);
    return null;
  }
};

// Register user
export const registerUser = async (userData) => {
  return await apiRequest("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(userData),
  });
};

// Login user
export const loginUser = async (credentials) => {
  const data = await apiRequest("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });

  localStorage.setItem("applytrack_token", data.token);
  localStorage.setItem("applytrack_user", JSON.stringify(data.user));

  return data;
};

// Logout user
export const logoutUser = () => {
  localStorage.removeItem("applytrack_token");
  localStorage.removeItem("applytrack_user");
};

// Get logged-in user
export const getLoggedInUser = () => {
  const user = localStorage.getItem("applytrack_user");
  return user ? JSON.parse(user) : null;
};

// Get all applications
export const getApplications = async () => {
  const data = await apiRequest("/api/applications");
  return data.applications;
};

// Add application
export const addApplication = async (application) => {
  const data = await apiRequest("/api/applications", {
    method: "POST",
    body: JSON.stringify(application),
  });

  return data.application;
};

// Update application
export const updateApplication = async (id, application) => {
  const data = await apiRequest(`/api/applications/${id}`, {
    method: "PUT",
    body: JSON.stringify(application),
  });

  return data.application;
};

// Delete application
export const deleteApplication = async (id) => {
  return await apiRequest(`/api/applications/${id}`, {
    method: "DELETE",
  });
};
