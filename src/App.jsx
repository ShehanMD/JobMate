
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import SEO from "./components/SEO";
import React, { useState, useEffect } from "react";


import About from "./pages/About";
import Terms from "./pages/Terms";
import PrivacyPolicy from "./pages/DataProtection";

import Preloader from "./components/Preloader";
import VerifyEmail from "./pages/VerifyEmail";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";

import UserDashboard from "./pages/dashboard/UserDashboard";
import WorkerDashboard from "./pages/dashboard/WorkerDashboard";
import Profile from "./pages/Profile";

import Navbar from "./components/common/NavBar";
import Footer from "./components/common/Footer";
import ProtectedRoute from "./components/common/ProtectedRoute";

import JobsPage from "./pages/JobsPage";
import Categories from "./pages/Categories";
import SkilledWorkers from "./pages/SkilledWorkers";

// Chatbot
import Chatbot from "./components/common/Chatbot";

// Context Providers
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
import PublicJobDetails from "./pages/PublicJobDetails";

import "./App.css";

// ==========================================
// APP CONTENT
// ==========================================
function AnalyticsTracker() {
  const location = useLocation();

  useEffect(() => {
    if (window.gtag) {
      window.gtag("config", "G-MGM64JXX6Y", {
        page_path: location.pathname + location.search,
      });
    }
  }, [location]);

  return null;
}

function AppContent() {
  const location = useLocation();

  // Scroll to top whenever route changes
  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  }, [location.pathname]);

  // Detect admin pages
  const isAdminPage = location.pathname.startsWith("/admin");

  return (

    <>
    <SEO />
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        minHeight: "100vh",
      }}
    >
      {/* Navbar - Hidden on Admin Pages */}
      {!isAdminPage && <Navbar />}

      <main
        style={{
          flex: 1,
          paddingTop: isAdminPage ? "0px" : "80px",
        }}
      >
        <Routes>

          {/* =====================================
              PUBLIC PAGES
          ===================================== */}

          <Route
            path="/"
            element={<Home />}
          />

          {/* Public Jobs Page */}
          <Route
            path="/jobs"
            element={<JobsPage />}
          />

          {/* Public Individual Job Details */}
          <Route
            path="/jobs/:id"
            element={<PublicJobDetails />}
          />

          {/* Public Skilled Workers Page */}
          <Route
            path="/workers"
            element={<SkilledWorkers />}
          />

          {/* Categories */}
          <Route
            path="/categories"
            element={<Categories />}
          />

          {/* About */}
          <Route
            path="/about"
            element={<About />}
          />

          {/* Privacy Policy */}
          <Route
            path="/privacy"
            element={<PrivacyPolicy />}
          />

          {/* Terms & Conditions */}
          <Route
            path="/terms"
            element={<Terms />}
          />

          {/* Login */}
          <Route
            path="/login"
            element={<Login />}
          />

          {/* Register */}
          <Route
            path="/register"
            element={<Register />}
          />

          {/* Email Verification */}
          {/* This must stay inside Routes */}
          <Route
            path="/verify-email"
            element={<VerifyEmail />}
          />


          {/* =====================================
              USER PAGES
          ===================================== */}

          {/* User Dashboard */}
          <Route
            path="/find-jobs"
            element={
              <ProtectedRoute allowedRole="user">
                <JobsPage />
              </ProtectedRoute>
            }
          />

          {/* Worker Dashboard */}
          <Route
            path="/worker-dashboard"
            element={
              <ProtectedRoute allowedRole="worker">
                <WorkerDashboard />
              </ProtectedRoute>
            }
          />

          {/* User / Worker Profile */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />


          {/* =====================================
              ADMIN LOGIN
          ===================================== */}

          <Route
            path="/admin/login"
            element={<AdminLogin />}
          />


          {/* =====================================
              ADMIN DASHBOARD & NESTED ROUTES
          ===================================== */}

          <Route
            path="/admin"
            element={
              <ProtectedRoute adminOnly>
                <AdminLayout />
              </ProtectedRoute>
            }
          >

            {/* Default Admin Route */}
            <Route
              index
              element={
                <Navigate
                  to="/admin/dashboard"
                  replace
                />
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

            {/* Job Details */}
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

            {/* Worker Profile Details */}
            <Route
              path="workers/:id"
              element={<WorkerProfile />}
            />

          </Route>


          {/* =====================================
              OWNER CONTROL
          ===================================== */}

          <Route
            path="/owner-control"
            element={<AdminLogin />}
          />


          {/* =====================================
              INVALID ROUTES
          ===================================== */}

          <Route
            path="*"
            element={
              <Navigate
                to="/"
                replace
              />
            }
          />

        </Routes>
      </main>

      {/* Chatbot - Hidden on Admin Pages */}
      {!isAdminPage && <Chatbot />}

      {/* Footer - Hidden on Admin Pages */}
      {!isAdminPage && <Footer />}

    </div>
    </>
  );
}


// ==========================================
// MAIN APP
// ==========================================

function App() {
  const [isLoading, setIsLoading] = useState(true);

  // Preloader
  useEffect(() => {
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
          <AnalyticsTracker />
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
