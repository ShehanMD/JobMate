import React from "react";

import {
  Navigate,
  useLocation,
} from "react-router-dom";

import { useAuth } from "../../context/AuthContext";


function ProtectedRoute({
  children,
  allowedRole,
  adminOnly = false,
}) {

  const {
    currentUser,
    userData,
    isAdmin,
    emailVerified,
    loading,
  } = useAuth();

  const location = useLocation();


  // ======================================
  // LOADING
  // ======================================

  if (loading) {
    return (
      <div
        style={{
          minHeight: "60vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#078b62",
          fontSize: "15px",
          fontWeight: 600,
        }}
      >
        Checking your account...
      </div>
    );
  }


  // ======================================
  // ADMIN PROTECTION
  // ======================================

  if (adminOnly) {

    // Admin login required.
    if (!currentUser) {
      return (
        <Navigate
          to="/admin/login"
          replace
          state={{ from: location }}
        />
      );
    }

    // Only Firebase admin can enter.
    if (!isAdmin) {
      return (
        <Navigate
          to="/"
          replace
        />
      );
    }

    return children;
  }


  // ======================================
  // LOGIN REQUIRED
  // ======================================

  if (!currentUser) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }


  // ======================================
  // EMAIL VERIFICATION REQUIRED
  // ======================================

  // Check verification status from both
  // AuthContext and Firebase Auth user.

  const isEmailVerified =
    emailVerified === true ||
    currentUser.emailVerified === true;


  if (!isEmailVerified) {
    return (
      <Navigate
        to="/verify-email"
        replace
        state={{
          email: currentUser.email,
          role: userData?.role,
          from: location,
        }}
      />
    );
  }


  // ======================================
  // ROLE PROTECTION
  // ======================================

  if (
    allowedRole &&
    userData?.role !== allowedRole
  ) {

    const correctDashboard =
      userData?.role === "worker"
        ? "/worker-dashboard"
        : "/dashboard";

    return (
      <Navigate
        to={correctDashboard}
        replace
      />
    );
  }


  // ======================================
  // ACCESS GRANTED
  // ======================================

  return children;
}

export default ProtectedRoute;