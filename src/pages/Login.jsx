import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import {
  doc,
  getDoc,
} from "firebase/firestore";

import { db } from "../firebase/firebase";

import {
  Mail,
  Lock,
  Eye,
  EyeOff,
} from "lucide-react";

import "./Login.css";


function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.93c-.58 2.96-2.25 5.48-4.72 7.18l7.62 5.91c4.45-4.11 7.15-10.16 7.15-17.56z"
      />
      <path
        fill="#FBBC05"
        d="M10.54 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.52 2.56 10.78l7.98-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.9-5.89l-7.62-5.91c-2.12 1.42-4.84 2.26-8.28 2.26-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}


function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.413c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.97h-1.513c-1.49 0-1.953.93-1.953 1.886v2.265h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z"
      />
    </svg>
  );
}


function Login() {
  const { login, socialLogin } = useAuth();

  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);


  // ======================================
  // ERROR MESSAGES
  // ======================================

  const getErrorMessage = (err) => {
    if (err?.message === "ACCOUNT_PROFILE_NOT_FOUND") {
      return "Account not found. Please register first.";
    }

    if (err?.message === "ACCOUNT_INACTIVE") {
      return "Your account is inactive. Please contact the administrator.";
    }

    if (err?.message === "SOCIAL_EMAIL_REQUIRED") {
      return "Facebook or Google did not provide an email address. Please use email registration.";
    }

    switch (err?.code) {
      case "auth/invalid-credential":
      case "auth/wrong-password":
      case "auth/user-not-found":
        return "Incorrect email or password.";

      case "auth/user-disabled":
        return "This account has been disabled.";

      case "auth/too-many-requests":
        return "Too many attempts. Please try again later.";

      case "auth/network-request-failed":
        return "Network error. Please check your connection.";

      case "auth/popup-closed-by-user":
        return "Login was cancelled.";

      case "auth/popup-blocked":
        return "The login popup was blocked by your browser.";

      case "auth/account-exists-with-different-credential":
        return "An account already exists with this email using another sign-in method. Please use your original sign-in method.";

      case "auth/operation-not-allowed":
        return "This sign-in method is not enabled in Firebase.";

      case "auth/unauthorized-domain":
        return "This website domain is not authorized in Firebase Authentication.";

      case "auth/invalid-email":
        return "Please enter a valid email address.";

      default:
        return err?.message || "Unable to sign in. Please try again.";
    }
  };


  // ======================================
  // REDIRECT ACCORDING TO ACCOUNT TYPE
  // ======================================

  const redirectUser = async (user) => {
    const token = await user.getIdTokenResult(true);

    // Admin dashboard.
    if (token.claims.admin === true) {
      navigate("/admin/dashboard", {
        replace: true,
      });

      return;
    }

    // Load Firestore user profile.
    const profileSnapshot = await getDoc(
      doc(db, "users", user.uid)
    );

    if (!profileSnapshot.exists()) {
      throw new Error("ACCOUNT_PROFILE_NOT_FOUND");
    }

    const profile = profileSnapshot.data();

    if (
      String(profile.status || "Active").toLowerCase() === "inactive"
    ) {
      throw new Error("ACCOUNT_INACTIVE");
    }

    // Email verification required for normal accounts.
    if (!user.emailVerified) {
      navigate("/verify-email", {
        replace: true,
        state: {
          email: user.email || "",
          role: profile.role || "user",
        },
      });

      return;
    }

    if (profile.role === "worker") {
      navigate("/worker-dashboard", {
        replace: true,
      });

    } else {
      navigate("/jobs", {
        replace: true,
      });
    }
  };


  // ======================================
  // EMAIL / PASSWORD LOGIN
  // ======================================

  const handleLogin = async (event) => {
    event.preventDefault();

    if (loading) return;

    setError("");

    try {
      setLoading(true);

      const user = await login(
        email.trim(),
        password
      );

      await redirectUser(user);

    } catch (err) {
      console.error("Login error:", err);
      setError(getErrorMessage(err));

    } finally {
      setLoading(false);
    }
  };


  // ======================================
  // GOOGLE / FACEBOOK LOGIN
  // ======================================

  const handleSocial = async (provider) => {
    if (loading) return;

    setError("");

    try {
      setLoading(true);

      const user = await socialLogin(provider);

      await redirectUser(user);

    } catch (err) {
      console.error("Social login error:", err);
      setError(getErrorMessage(err));

    } finally {
      setLoading(false);
    }
  };


  // ======================================
  // UI
  // ======================================

  return (
    <div className="login-page">

      <div className="login-container">

        <div className="login-brand">
          <span>
            Patta<span>Jobs</span>
          </span>

          <p>
            Connecting People, Creating Opportunities.
          </p>
        </div>


        <div className="login-card">

          <div className="login-heading">
            <h1>Welcome Back!</h1>

            <p>
              Sign in to continue to your account.
            </p>
          </div>


          {/* LOGIN FORM */}

          <form onSubmit={handleLogin}>

            <label htmlFor="login-email">
              Email Address
            </label>

            <div className="login-input">
              <Mail size={18} />

              <input
                id="login-email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                required
                disabled={loading}
              />
            </div>


            <label htmlFor="login-password">
              Password
            </label>

            <div className="login-input">
              <Lock size={18} />

              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                required
                disabled={loading}
              />

              <button
                type="button"
                onClick={() =>
                  setShowPassword((previous) => !previous)
                }
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
                disabled={loading}
              >
                {showPassword
                  ? <EyeOff size={18} />
                  : <Eye size={18} />
                }
              </button>
            </div>


            {/* FORGOT PASSWORD */}

            <div className="login-options">
              <span />

              <Link to="/forgot-password">
                Forgot Password?
              </Link>
            </div>


            {/* ERROR */}

            {error && (
              <div className="auth-error" role="alert">
                {error}
              </div>
            )}


            {/* SUBMIT */}

            <button
              type="submit"
              className="login-submit"
              disabled={loading}
            >
              {loading ? "Signing In..." : "Sign In"}
            </button>

          </form>


          {/* DIVIDER */}

          <div className="auth-divider">
            <span>OR CONTINUE WITH</span>
          </div>


          {/* SOCIAL LOGIN */}

          <div className="social-buttons">

            <button
              type="button"
              className="social-btn google-btn"
              onClick={() => handleSocial("google")}
              disabled={loading}
            >
              <GoogleIcon />

              <span>
                {loading ? "Please wait..." : "Google"}
              </span>
            </button>


            <button
              type="button"
              className="social-btn facebook-btn"
              onClick={() => handleSocial("facebook")}
              disabled={loading}
            >
              <FacebookIcon />

              <span>
                {loading ? "Please wait..." : "Facebook"}
              </span>
            </button>

          </div>


          {/* REGISTER LINK */}

          <p className="auth-switch">
            Don't have an account?

            <Link to="/register">
              {" "}Create Account
            </Link>
          </p>

        </div>
      </div>
    </div>
  );
}

export default Login;