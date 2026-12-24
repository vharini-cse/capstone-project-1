import "./App.css";
import React, { useCallback, useEffect, useState } from "react";
import {
  BrowserRouter,
  Link,
  NavLink,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";

import Register from "./components/user/Register";
import Login from "./components/user/Login";
import ReportForm from "./components/user/ReportForm";
import MyReports from "./components/user/MyReports";
import AdminDashboard from "./components/admin/AdminDashboard";
import { BrandLogo } from "./components/Brand";
import {
  ClipboardIcon,
  LeafIcon,
  MapPinIcon,
  RecycleIcon,
  ShieldIcon,
} from "./components/Icons";
import {
  clearSession,
  getAllReports,
  getCurrentUser,
  getMyReports,
  getStoredToken,
  loginUser,
  registerUser,
  setStoredToken,
  updateReport,
  updateReportStatus,
  deleteReport,
  createReport,
} from "./services/apiService";

function ResidentRoute({ user, children }) {
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (user.role === "admin") {
    return <Navigate to="/admin" replace />;
  }
  return children;
}

function AdminRoute({ user, children }) {
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (user.role !== "admin") {
    return <Navigate to="/report" replace />;
  }
  return children;
}

function AppContent() {
  const location = useLocation();
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem("authUser");
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch (error) {
      return null;
    }
  });
  const [authLoading, setAuthLoading] = useState(true);

  const [myReports, setMyReports] = useState([]);
  const [myReportsLoading, setMyReportsLoading] = useState(false);
  const [myReportsError, setMyReportsError] = useState("");

  const [reports, setReports] = useState([]);
  const [adminError, setAdminError] = useState("");
  const [adminLoading, setAdminLoading] = useState(false);

  const isLoggedIn = Boolean(user);
  const isAdmin = user?.role === "admin";
  const isAuthPage =
    location.pathname === "/login" || location.pathname === "/register";

  useEffect(() => {
    let cancelled = false;

    async function restoreSession() {
      const token = getStoredToken();
      if (!token) {
        if (!cancelled) {
          clearSession();
          setUser(null);
          setAuthLoading(false);
        }
        return;
      }

      try {
        const response = await getCurrentUser();
        if (!cancelled) {
          setUser(response.data.user);
          localStorage.setItem("authUser", JSON.stringify(response.data.user));
        }
      } catch (error) {
        clearSession();
        if (!cancelled) {
          setUser(null);
        }
      } finally {
        if (!cancelled) {
          setAuthLoading(false);
        }
      }
    }

    restoreSession();
    return () => {
      cancelled = true;
    };
  }, []);

  const loadMyReports = useCallback(async () => {
    if (!user) {
      setMyReports([]);
      return;
    }
    setMyReportsLoading(true);
    setMyReportsError("");
    try {
      const response = await getMyReports();
      setMyReports(response.data);
    } catch (error) {
      setMyReportsError(
        error.response?.data?.message || "Could not load your reports."
      );
    } finally {
      setMyReportsLoading(false);
    }
  }, [user]);

  const loadReports = useCallback(async () => {
    if (!isAdmin) {
      setReports([]);
      setAdminError("");
      return;
    }

    setAdminLoading(true);
    setAdminError("");

    try {
      const response = await getAllReports();
      setReports(response.data);
    } catch (error) {
      const status = error.response?.status;
      if (status === 401 || status === 403) {
        setReports([]);
        setAdminError(
          error.response?.data?.message || "Admin access denied."
        );
      } else {
        setAdminError(
          error.response?.data?.message ||
            "Could not load reports. Check that the backend is running."
        );
      }
    } finally {
      setAdminLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (!authLoading && user) {
      loadMyReports();
    } else if (!authLoading) {
      setMyReports([]);
    }
  }, [authLoading, user, loadMyReports]);

  useEffect(() => {
    if (!authLoading && isAdmin) {
      loadReports();
    } else if (!authLoading) {
      setReports([]);
    }
  }, [authLoading, isAdmin, loadReports]);

  async function handleRegister(formData) {
    const response = await registerUser(formData);
    const { token, user: nextUser } = response.data;
    setStoredToken(token);
    localStorage.setItem("authUser", JSON.stringify(nextUser));
    setUser(nextUser);
    return nextUser;
  }

  async function handleLogin(credentials) {
    const response = await loginUser(credentials);
    const { token, user: nextUser } = response.data;
    setStoredToken(token);
    localStorage.setItem("authUser", JSON.stringify(nextUser));
    setUser(nextUser);
    return nextUser;
  }

  function handleLogout() {
    clearSession();
    setUser(null);
    setReports([]);
    setMyReports([]);
    setAdminError("");
    setMyReportsError("");
  }

  async function handleCreateReport(reportData) {
    const response = await createReport(reportData);
    const created = response.data;
    setMyReports((current) => [created, ...current]);
    if (isAdmin) {
      setReports((current) => [created, ...current]);
    }
    return created;
  }

  async function handleUpdateOwnReport(reportId, reportData) {
    const response = await updateReport(reportId, reportData);
    const updated = response.data;
    setMyReports((current) =>
      current.map((report) => (report._id === reportId ? updated : report))
    );
    if (isAdmin) {
      setReports((current) =>
        current.map((report) => (report._id === reportId ? updated : report))
      );
    }
    return updated;
  }

  async function handleDeleteOwnReport(reportId) {
    await deleteReport(reportId);
    setMyReports((current) => current.filter((report) => report._id !== reportId));
    if (isAdmin) {
      setReports((current) => current.filter((report) => report._id !== reportId));
    }
  }

  async function handleUpdateStatus(reportId, newStatus) {
    try {
      const response = await updateReportStatus(reportId, newStatus);
      const updated = response.data;
      setReports((currentReports) =>
        currentReports.map((report) =>
          report._id === reportId ? updated : report
        )
      );
      setMyReports((currentReports) =>
        currentReports.map((report) =>
          report._id === reportId ? updated : report
        )
      );
    } catch (error) {
      window.alert(
        error.response?.data?.message || "Could not update the report status."
      );
      if (error.response?.status === 401) {
        handleLogout();
      }
    }
  }

  async function handleDeleteReport(reportId) {
    try {
      await deleteReport(reportId);
      setReports((currentReports) =>
        currentReports.filter((report) => report._id !== reportId)
      );
      setMyReports((currentReports) =>
        currentReports.filter((report) => report._id !== reportId)
      );
    } catch (error) {
      window.alert(
        error.response?.data?.message || "Could not delete the report."
      );
      if (error.response?.status === 401) {
        handleLogout();
      }
    }
  }

  if (authLoading) {
    return (
      <div className="app app-loading">
        <div className="loading-card">
          <BrandLogo size={54} />
          <span>Smart Waste Management</span>
          <p className="notice">Loading your workspace...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header-inner">
          <Link
            className="brand"
            to={isLoggedIn ? (isAdmin ? "/admin" : "/report") : "/login"}
          >
            <BrandLogo size={42} />
            <span className="brand-text">
              <span className="brand-name">Smart Waste Management</span>
              <span className="brand-tagline">
                Cleaner Communities, Healthier Lives
              </span>
            </span>
          </Link>

          <nav className="app-nav" aria-label="Main navigation">
            {!isLoggedIn && (
              <NavLink to="/login" className="nav-link">
                <RecycleIcon size={17} /> Login
              </NavLink>
            )}
            {!isLoggedIn && (
              <NavLink to="/register" className="nav-link">
                <LeafIcon size={17} /> Register
              </NavLink>
            )}
            {isLoggedIn && !isAdmin && (
              <NavLink to="/report" className="nav-link">
                <MapPinIcon size={17} /> Report Garbage
              </NavLink>
            )}
            {isLoggedIn && !isAdmin && (
              <NavLink to="/my-reports" className="nav-link">
                <ClipboardIcon size={17} /> My Reports
              </NavLink>
            )}
            {isAdmin && (
              <NavLink to="/admin" className="nav-link">
                <ShieldIcon size={17} /> Admin Dashboard
              </NavLink>
            )}
          </nav>

          {isLoggedIn && (
            <div className="header-user">
              <span className="user-avatar" aria-hidden="true">
                {user.name ? user.name.charAt(0).toUpperCase() : "U"}
              </span>
              <span className="header-user-meta">
                <span className="header-user-name">{user.name}</span>
                <span className="header-user-role">
                  {isAdmin ? "Administrator" : "Resident"}
                </span>
              </span>
              <button
                type="button"
                className="secondary-button logout-button"
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </header>

      <main className={isAuthPage ? "app-main app-main-auth" : "app-main"}>
        <Routes>
          <Route
            path="/register"
            element={
              isLoggedIn ? (
                <Navigate to={isAdmin ? "/admin" : "/report"} replace />
              ) : (
                <Register onRegister={handleRegister} />
              )
            }
          />

          <Route
            path="/login"
            element={
              isLoggedIn ? (
                <Navigate to={isAdmin ? "/admin" : "/report"} replace />
              ) : (
                <Login onLogin={handleLogin} />
              )
            }
          />

          <Route
            path="/report"
            element={
              <ResidentRoute user={user}>
                <ReportForm user={user} onCreateReport={handleCreateReport} />
              </ResidentRoute>
            }
          />

          <Route
            path="/my-reports"
            element={
              <ResidentRoute user={user}>
                <MyReports
                  reports={myReports}
                  loading={myReportsLoading}
                  error={myReportsError}
                  onRefresh={loadMyReports}
                  onUpdateReport={handleUpdateOwnReport}
                  onDeleteReport={handleDeleteOwnReport}
                />
              </ResidentRoute>
            }
          />

          <Route
            path="/admin"
            element={
              <AdminRoute user={user}>
                <AdminDashboard
                  reports={reports}
                  onUpdateStatus={handleUpdateStatus}
                  onDeleteReport={handleDeleteReport}
                  error={adminError}
                  loading={adminLoading}
                  isAdmin={isAdmin}
                  onRefresh={loadReports}
                />
              </AdminRoute>
            }
          />

          <Route
            path="*"
            element={
              <Navigate
                to={isLoggedIn ? (isAdmin ? "/admin" : "/report") : "/login"}
                replace
              />
            }
          />
        </Routes>
      </main>

      <footer className={isAuthPage ? "app-footer app-footer-hidden" : "app-footer"}>
        <span>© {new Date().getFullYear()} Green City Initiative</span>
        <span>Built for cleaner communities and healthier lives</span>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
