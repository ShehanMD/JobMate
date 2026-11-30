import React, {
  useEffect,
  useState,
} from "react";

import {
  Mail,
  RefreshCw,
  CheckCircle2,
  ShieldCheck,
  LogOut,
  ArrowLeft,
} from "lucide-react";

import {
  Link,
  useNavigate,
  useLocation,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";

import "./VerifyEmail.css";


function VerifyEmail() {
  const {
    currentUser,
    userData,
    emailVerified,
    resendVerificationEmail,
    refreshEmailVerification,
    logout,
  } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const [resending, setResending] = useState(false);
  const [checking, setChecking] = useState(false);

  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const [cooldown, setCooldown] = useState(0);

  const email =
    currentUser?.email ||
    location.state?.email ||
    "";

  const dashboardPath =
    userData?.role === "worker"
      ? "/worker-dashboard"
      : "/dashboard";


  // ======================================
  // REDIRECT VERIFIED USERS
  // ======================================

  useEffect(() => {
    if (currentUser && emailVerified) {
      navigate(dashboardPath, {
        replace: true,
      });
    }
  }, [
    currentUser,
    emailVerified,
    dashboardPath,
    navigate,
  ]);


  // ======================================
  // RESEND COUNTDOWN
  // ======================================

  useEffect(() => {
    if (cooldown <= 0) return;

    const timer = setInterval(() => {
      setCooldown((previous) => Math.max(0, previous - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [cooldown]);


  // ======================================
  // RESEND VERIFICATION EMAIL
  // ======================================

  const handleResend = async () => {
    if (resending || cooldown > 0) return;

    setError("");
    setSuccess("");

    try {
      setResending(true);

      const sent = await resendVerificationEmail();

      if (sent === false) {
        setSuccess("Your email is already verified.");
        return;
      }

      setSuccess(
        "A new verification email has been sent. Please check your inbox."
      );

      setCooldown(60);

    } catch (err) {
      console.error("Resend verification error:", err);

      if (err.code === "auth/too-many-requests") {
        setError("Too many requests. Please try again later.");
      } else {
        setError(
          err.message === "LOGIN_REQUIRED"
            ? "Please sign in again to resend the verification email."
            : "Unable to send verification email. Please try again."
        );
      }

    } finally {
      setResending(false);
    }
  };


  // ======================================
  // CHECK EMAIL VERIFICATION
  // ======================================

  const handleCheckVerification = async () => {
    if (checking) return;

    setChecking(true);
    setError("");
    setSuccess("");

    try {
      const verified = await refreshEmailVerification();

      if (verified) {
        setSuccess("Email verified successfully!");

        navigate(dashboardPath, {
          replace: true,
        });

      } else {
        setError(
          "Your email has not been verified yet. Please open the verification link in your email first."
        );
      }

    } catch (err) {
      console.error("Verification check error:", err);

      setError(
        "Unable to check verification status. Please try again."
      );

    } finally {
      setChecking(false);
    }
  };


  // ======================================
  // LOGOUT
  // ======================================

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (err) {
      console.error("Logout error:", err);
    }
  };


  // ======================================
  // SIGNED OUT VIEW
  // ======================================

  if (!currentUser) {
    return (
      <div className="verify-email-page">
        <div className="verify-email-card">

          <div className="verify-email-icon">
            <Mail size={35} />
          </div>

          <h1>Email Verification</h1>

          <p>
            Please sign in using your registered account to
            check your email verification status.
          </p>

          {email && (
            <strong className="verify-email-address">
              {email}
            </strong>
          )}

          <Link
            to="/login"
            className="verify-primary-btn"
          >
            Go to Login
          </Link>

        </div>
      </div>
    );
  }


  // ======================================
  // MAIN UI
  // ======================================

  return (
    <div className="verify-email-page">

      <div className="verify-email-card">

        <div className="verify-email-icon">
          {emailVerified ? (
            <CheckCircle2 size={36} />
          ) : (
            <Mail size={36} />
          )}
        </div>

        <span className="verify-email-tag">
          PATTAJOBS ACCOUNT SECURITY
        </span>

        <h1>
          Verify Your Email
        </h1>

        <p className="verify-email-description">
          We've sent a verification link to your email address.
          Please open that email and click the verification link
          to activate full access to your PattaJobs account.
        </p>

        <div className="verify-email-address-box">
          <Mail size={19} />

          <strong>
            {email || "Email address unavailable"}
          </strong>
        </div>


        <div className="verify-email-instructions">

          <div>
            <span>1</span>
            <p>Open your email inbox.</p>
          </div>

          <div>
            <span>2</span>
            <p>Find the PattaJobs verification email.</p>
          </div>

          <div>
            <span>3</span>
            <p>Click the Verify Email link.</p>
          </div>

          <div>
            <span>4</span>
            <p>Return here and check your verification status.</p>
          </div>

        </div>


        {success && (
          <div className="verify-success-message">
            <CheckCircle2 size={17} />
            <span>{success}</span>
          </div>
        )}

        {error && (
          <div className="verify-error-message">
            {error}
          </div>
        )}


        <button
          type="button"
          className="verify-primary-btn"
          onClick={handleCheckVerification}
          disabled={checking}
        >
          {checking ? (
            <>
              <RefreshCw size={18} className="verify-spin" />
              Checking...
            </>
          ) : (
            <>
              <ShieldCheck size={18} />
              I've Verified My Email
            </>
          )}
        </button>


        <button
          type="button"
          className="verify-resend-btn"
          onClick={handleResend}
          disabled={resending || cooldown > 0}
        >
          <RefreshCw size={17} />

          {resending
            ? "Sending..."
            : cooldown > 0
              ? `Resend available in ${cooldown}s`
              : "Resend Verification Email"}
        </button>


        <p className="verify-email-spam-note">
          Can't find the email? Please check your Spam or Junk folder.
        </p>


        <button
          type="button"
          className="verify-logout-btn"
          onClick={handleLogout}
        >
          <LogOut size={16} />
          Sign Out
        </button>


        <div className="verify-email-footer">
          <Link to="/">
            <ArrowLeft size={14} />
            Back to Home
          </Link>
        </div>

      </div>

    </div>
  );
}

export default VerifyEmail;