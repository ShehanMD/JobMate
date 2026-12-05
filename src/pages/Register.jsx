import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import DistrictDropdown from "../components/common/DistrictDropdown";

import {
  UserRound,
  BriefcaseBusiness,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  Phone,
} from "lucide-react";

import "./Register.css";


// ======================================
// GOOGLE ICON
// ======================================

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


// ======================================
// FACEBOOK ICON
// ======================================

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


function Register() {
  const { register, socialRegister } = useAuth();

  const navigate = useNavigate();

  const [role, setRole] = useState("user");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);


  // ======================================
  // VALIDATE PROFILE DETAILS
  // ======================================

  const validateProfileDetails = () => {
    if (!name.trim()) {
      setError("Please enter your full name.");
      return false;
    }

    const cleanPhone = phone.trim().replace(/[\s-]/g, "");

    if (!/^\+?\d{9,15}$/.test(cleanPhone)) {
      setError("Please enter a valid phone number.");
      return false;
    }

    if (!location) {
      setError("Please select your district.");
      return false;
    }

    return true;
  };


  // ======================================
  // ERROR MESSAGES
  // ======================================

  const getErrorMessage = (err) => {
    if (err?.message === "ACCOUNT_ALREADY_REGISTERED") {
      return "This account is already registered. Please sign in.";
    }

    if (err?.message === "SOCIAL_EMAIL_REQUIRED") {
      return "Facebook or Google did not provide an email address. Please use email registration.";
    }

    switch (err?.code) {
      case "auth/email-already-in-use":
        return "This email is already registered. Please sign in.";

      case "auth/invalid-email":
        return "Please enter a valid email address.";

      case "auth/weak-password":
        return "Password must contain at least 6 characters.";

      case "auth/network-request-failed":
        return "Network error. Please check your connection.";

      case "auth/popup-closed-by-user":
        return "Registration was cancelled.";

      case "auth/popup-blocked":
        return "The login popup was blocked by your browser.";

      case "auth/account-exists-with-different-credential":
        return "An account already exists with this email using another sign-in method. Please sign in using that method.";

      case "auth/operation-not-allowed":
        return "This sign-in method is not enabled. Please contact support.";

      case "auth/unauthorized-domain":
        return "This website domain is not authorized in Firebase Authentication.";

      case "auth/too-many-requests":
        return "Too many attempts. Please try again later.";

      case "auth/unauthorized-continue-uri":
      case "auth/invalid-continue-uri":
        return "Verification link configuration error. Please contact support.";

      default:
        return err?.message || "Unable to create account. Please try again.";
    }
  };


  // ======================================
  // DASHBOARD PATH
  // ======================================

  const getDashboardPath = (selectedRole = role) => {
    return selectedRole === "worker"
      ? "/worker-dashboard"
      : "/dashboard";
  };


  // ======================================
  // EMAIL REGISTRATION
  // ======================================

  const handleRegister = async (event) => {
    event.preventDefault();

    setError("");

    if (loading) return;

    if (!validateProfileDetails()) return;

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    try {
      setLoading(true);

      await register(
        name.trim(),
        email.trim(),
        password,
        role,
        phone.trim(),
        location
      );

      navigate("/verify-email", {
        replace: true,
        state: {
          email: email.trim(),
          role,
        },
      });

    } catch (err) {
      console.error("Registration error:", err);
      setError(getErrorMessage(err));

    } finally {
      setLoading(false);
    }
  };


  // ======================================
  // GOOGLE / FACEBOOK REGISTRATION
  // ======================================

  const handleSocial = async (provider) => {
    if (loading) return;

    setError("");

    try {
      setLoading(true);

      const user = await socialRegister(
        provider,
        role,
        {
          name: name.trim(),
          phone: phone.trim(),
          location,
        }
      );

      if (user?.emailVerified === true) {
        navigate(getDashboardPath(role), {
          replace: true,
        });

        return;
      }

      if (!user?.email) {
        setError(
          "Your social account does not provide an email address. Please use email registration."
        );

        return;
      }

      navigate("/verify-email", {
        replace: true,
        state: {
          email: user.email,
          role,
        },
      });

    } catch (err) {
      console.error("Social registration error:", err);
      setError(getErrorMessage(err));

    } finally {
      setLoading(false);
    }
  };


  // ======================================
  // UI
  // ======================================

  return (
    <div className="register-page">
      <div className="register-container">

        <div className="register-brand">
          <span>
            Patta<span>Jobs</span>
          </span>

          <p>
            Connecting People, Creating Opportunities.
          </p>
        </div>


        <div className="register-card">

          <div className="register-heading">
            <h1>Create Account</h1>

            <p>
              Join PattaJobs and discover new opportunities.
            </p>
          </div>


          <form onSubmit={handleRegister}>

            {/* ACCOUNT TYPE */}

            <label>Account Type</label>

            <div className="account-type-selection">

              <button
                type="button"
                className={
                  role === "user"
                    ? "type-option selected"
                    : "type-option"
                }
                onClick={() => {
                  setRole("user");
                  setError("");
                }}
                disabled={loading}
              >
                <UserRound size={23} />

                <strong>Job Seeker</strong>

                <small>Find job opportunities</small>
              </button>


              <button
                type="button"
                className={
                  role === "worker"
                    ? "type-option selected"
                    : "type-option"
                }
                onClick={() => {
                  setRole("worker");
                  setError("");
                }}
                disabled={loading}
              >
                <BriefcaseBusiness size={23} />

                <strong>Skilled Worker</strong>

                <small>Showcase your skills</small>
              </button>

            </div>


            {/* FULL NAME */}

            <label htmlFor="register-name">
              Full Name
            </label>

            <div className="register-input">
              <User size={18} />

              <input
                id="register-name"
                type="text"
                placeholder="Enter your full name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                autoComplete="name"
                required
                disabled={loading}
              />
            </div>


            {/* EMAIL */}

            <label htmlFor="register-email">
              Email Address
            </label>

            <div className="register-input">
              <Mail size={18} />

              <input
                id="register-email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                required
                disabled={loading}
              />
            </div>


            {/* PHONE */}

            <label htmlFor="register-phone">
              Phone Number
            </label>

            <div className="register-input">
              <Phone size={18} />

              <input
                id="register-phone"
                type="tel"
                placeholder="Enter your phone number"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                autoComplete="tel"
                required
                disabled={loading}
              />
            </div>


            {/* DISTRICT */}

            <label>District</label>

            <div className="register-district-select">
              <DistrictDropdown
                name="location"
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                placeholder="Select your district"
                required
              />
            </div>


            {/* PASSWORD */}

            <label htmlFor="register-password">
              Password
            </label>

            <div className="register-input">
              <Lock size={18} />

              <input
                id="register-password"
                type={showPassword ? "text" : "password"}
                placeholder="Create a password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="new-password"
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


            {/* CONFIRM PASSWORD */}

            <label htmlFor="register-confirm-password">
              Confirm Password
            </label>

            <div className="register-input">
              <Lock size={18} />

              <input
                id="register-confirm-password"
                type="password"
                placeholder="Confirm your password"
                value={confirmPassword}
                onChange={(event) =>
                  setConfirmPassword(event.target.value)
                }
                autoComplete="new-password"
                required
                disabled={loading}
              />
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
              className="register-submit"
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>

          </form>


          {/* DIVIDER */}

          <div className="auth-divider">
            <span>OR CONTINUE WITH</span>
          </div>


          {/* SOCIAL REGISTRATION */}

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


          {/* LOGIN LINK */}

          <p className="auth-switch">
            Already have an account?

            <Link to="/login">
              {" "}Sign In
            </Link>
          </p>

        </div>
      </div>
    </div>
  );
}

export default Register;