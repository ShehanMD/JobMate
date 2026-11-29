
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";

import React, { useState, useEffect } from "react";
import Preloader from "./components/Preloader";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import About from "./pages/About";
import Contact from "./pages/Contact";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import Terms from "./pages/Terms";

import UserDashboard from "./pages/dashboard/UserDashboard";
import WorkerDashboard from "./pages/dashboard/WorkerDashboard";
import Profile from "./pages/Profile";

import Navbar from "./components/common/NavBar";
import Footer from "./components/common/Footer";
import ProtectedRoute from "./components/common/ProtectedRoute";
import JobsPage from "./pages/JobsPage";

// Chatbot Import
import Chatbot from "./components/common/Chatbot";

import { AuthProvider } from "./context/AuthContext";
import { PublicJobsProvider } from "./context/PublicJobsContext";

// Admin Pages
import AdminLogin from "./pages/admin/AdminLogin";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import ManageJobs from "./pages/admin/ManageJobs";
import JobDetails from "./pages/admin/JobDetails";
import CreateJob from "./pages/admin/CreateJob";
import ManageUsers from "./pages/admin/ManageUsers";
import ManageWorkers from "./pages/admin/ManageWorkers";
import WorkerProfile from "./pages/admin/WorkerProfile";

import SkilledWorkers from "./pages/SkilledWorkers";

import "./App.css";

function AppContent() {
  const location = useLocation();

  // Automatically scroll to top whenever route changes
  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  }, [location.pathname]);

  const isAdminPage = location.pathname.startsWith("/admin");

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        minHeight: "100vh",
      }}
    >
      {!isAdminPage && <Navbar />}

      <main style={{ flex: 1, paddingTop: isAdminPage ? "0px" : "80px" }}>
        <Routes>
          {/* Public Pages */}
          <Route path="/" element={<Home />} />

          <Route
            path="/jobs"
            element={<JobsPage />}
          />

          <Route
            path="/workers"
            element={<SkilledWorkers />}
          />

          {/* About Us Page */}
          <Route
            path="/about"
            element={<About />}
          />

          {/* Contact Us Page */}
          <Route
            path="/contact"
            element={<Contact />}
          />

          {/* Privacy Policy Page */}
          <Route
            path="/privacy"
            element={<PrivacyPolicy />}
          />

          {/* Terms & Conditions Page */}
          <Route
            path="/terms"
            element={<Terms />}
          />

          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* User Pages */}
          <Route
            path="/jobs"
            element={
              <ProtectedRoute allowedRole="user">
                <UserDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/worker-dashboard"
            element={
              <ProtectedRoute allowedRole="worker">
                <WorkerDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />

          {/* Admin Login */}
          <Route
            path="/admin/login"
            element={<AdminLogin />}
          />

          {/* Admin Layout and Nested Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute adminOnly>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route
              index
              element={
                <Navigate to="/admin/dashboard" replace />
              }
            />

            {/* Admin Dashboard */}
            <Route
              path="dashboard"
              element={<AdminDashboard />}
            />

            {/* Manage Jobs */}
            <Route
              path="jobs"
              element={<ManageJobs />}
            />

            {/* View Complete Job Details */}
            <Route
              path="jobs/:id"
              element={<JobDetails />}
            />

            {/* Create Job */}
            <Route
              path="create-job"
              element={<CreateJob />}
            />

            {/* Manage Users */}
            <Route
              path="users"
              element={<ManageUsers />}
            />

            {/* Manage Workers */}
            <Route
              path="workers"
              element={<ManageWorkers />}
            />

            {/* View Complete Worker Profile */}
            <Route
              path="workers/:id"
              element={<WorkerProfile />}
            />
          </Route>

          {/* Owner Control */}
          <Route
            path="/owner-control"
            element={<AdminLogin />}
          />

          {/* Invalid Routes */}
          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />
        </Routes>
      </main>

      {/* Chatbot - Hidden on Admin Pages */}
      {!isAdminPage && <Chatbot />}

      {!isAdminPage && <Footer />}
    </div>
  );
}

function App() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Demo: Keep preloader for 2.2 seconds
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 2200);

    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      <Preloader isLoading={isLoading} />

      <div className="website-content">
        <BrowserRouter>
          <PublicJobsProvider>
            <AuthProvider>
              <AppContent />
            </AuthProvider>
          </PublicJobsProvider>
        </BrowserRouter>
      </div>
    </>
  );
}

export default App;
