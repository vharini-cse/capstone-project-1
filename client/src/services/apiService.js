import axios from "axios";

// CRA only exposes variables prefixed with REACT_APP_. In production builds,
// never fall back to localhost: always target the deployed Render API.
const DEFAULT_API_URL =
  process.env.NODE_ENV === "production"
    ? "https://capstone-project-1-smart-waste-management.onrender.com/api"
    : "http://localhost:5000/api";
const API_URL = (process.env.REACT_APP_API_URL || DEFAULT_API_URL).replace(
  /\/+$/,
  ""
);
const TOKEN_KEY = "authToken";

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem("authUser");
}

export function registerUser(userData) {
  return api.post("/auth/register", userData);
}

export function loginUser(credentials) {
  return api.post("/auth/login", credentials);
}

export function getCurrentUser() {
  return api.get("/auth/me");
}

export function createReport(reportData) {
  return api.post("/reports", reportData);
}

export function getMyReports() {
  return api.get("/reports/mine");
}

export function getAllReports() {
  return api.get("/reports");
}

export function updateReport(reportId, reportData) {
  return api.put(`/reports/${reportId}`, reportData);
}

export function updateReportStatus(reportId, status) {
  return api.patch(`/reports/${reportId}/status`, { status });
}

export function deleteReport(reportId) {
  return api.delete(`/reports/${reportId}`);
}

export default api;
