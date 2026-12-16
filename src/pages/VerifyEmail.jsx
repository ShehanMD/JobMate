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
  Globe,
} from "lucide-react";

import {
  Link,
  useNavigate,
  useLocation,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";

import "./VerifyEmail.css";

const VERIFY_TEXT = {
  en: {
    langBtn: "සිංහල",
    signedOutTitle: "Email Verification",
    signedOutDesc: "Please sign in using your registered account to check your email verification status.",
    goToLogin: "Go to Login",
    tag: "PATTAJOBS ACCOUNT SECURITY",
    title: "Verify Your Email",
    desc: "We've sent a verification link to your email address. Please open that email and click the verification link to activate full access to your PattaJobs account.",
    emailUnavailable: "Email address unavailable",
    step1: "Open your email inbox.",
    step2: "Find the PattaJobs verification email.",
    step3: "Click the Verify Email link.",
    step4: "Return here and check your verification status.",
    btnChecking: "Checking...",
    btnVerified: "I've Verified My Email",
    btnSending: "Sending...",
    btnResend: "Resend Verification Email",
    btnCooldown: (sec) => `Resend available in ${sec}s`,
    spamNote: "Can't find the email? Please check your Spam or Junk folder.",
    signOut: "Sign Out",
    backHome: "Back to Home",
    alreadyVerified: "Your email is already verified.",
    resentSuccess: "A new verification email has been sent. Please check your inbox.",
    tooManyReq: "Too many requests. Please try again later.",
    loginRequired: "Please sign in again to resend the verification email.",
    resendError: "Unable to send verification email. Please try again.",
    verifiedSuccess: "Email verified successfully!",
    notVerifiedYet: "Your email has not been verified yet. Please open the verification link in your email first.",
    checkError: "Unable to check verification status. Please try again.",
  },
  si: {
    langBtn: "English",
    signedOutTitle: "විද්‍යුත් තැපැල් තහවුරු කිරීම",
    signedOutDesc: "ඔබගේ විද්‍යුත් තැපැල් තහවුරු කිරීමේ තත්ත්වය පරීක්ෂා කිරීමට කරුණාකර ඔබගේ ලියාපදිංචි ගිණුමෙන් පිවිසෙන්න.",
    goToLogin: "පිවිසීමට යන්න (Login)",
    tag: "PATTAJOBS ගිණුම් ආරක්ෂාව",
    title: "ඔබගේ ඊමේල් ලිපිනය තහවුරු කරන්න",
    desc: "අපි ඔබගේ විද්‍යුත් තැපැල් ලිපිනයට තහවුරු කිරීමේ සබැඳියක් (link) එවා ඇත. ඔබගේ PattaJobs ගිණුම සම්පූර්ණයෙන් සක්‍රීය කිරීමට එම ඊමේල් පණිවිඩය විවෘත කර සබැඳිය ක්ලික් කරන්න.",
    emailUnavailable: "විද්‍යුත් තැපැල් ලිපිනය ලබා ගත නොහැක",
    step1: "ඔබගේ ඊමේල් Inbox එක විවෘත කරන්න.",
    step2: "PattaJobs තහවුරු කිරීමේ ඊමේල් පණිවිඩය සොයා ගන්න.",
    step3: "Verify Email සබැඳිය (link) ක්ලික් කරන්න.",
    step4: "නැවත මෙහි පැමිණ තහවුරු කිරීමේ තත්ත්වය පරීක්ෂා කරන්න.",
    btnChecking: "පරීක්ෂා කරමින්...",
    btnVerified: "මම මගේ ඊමේල් ලිපිනය තහවුරු කළා",
    btnSending: "යවමින් පවතී...",
    btnResend: "තහවුරු කිරීමේ ඊමේල් පණිවිඩය නැවත එවන්න",
    btnCooldown: (sec) => `තත්පර ${sec} කින් නැවත එවිය හැක`,
    spamNote: "ඊමේල් පණිවිඩය සොයා ගැනීමට නොහැකිද? කරුණාකර Spam හෝ Junk folder එක පරීක්ෂා කරන්න.",
    signOut: "ඉවත් වන්න (Sign Out)",
    backHome: "මුල් පිටුවට යන්න",
    alreadyVerified: "ඔබගේ ඊමේල් ලිපිනය දැනටමත් තහවුරු කර ඇත.",
    resentSuccess: "නව තහවුරු කිරීමේ ඊමේල් පණිවිඩයක් එවා ඇත. කරුණාකර ඔබගේ Inbox එක පරීක්ෂා කරන්න.",
    tooManyReq: "ඉල්ලීම් ප්‍රමාණය වැඩියි. කරුණාකර මඳ වේලාවකින් නැවත උත්සාහ කරන්න.",
    loginRequired: "තහවුරු කිරීමේ ඊමේල් පණිවිඩය නැවත එවීමට කරුණාකර නැවත පිවිසෙන්න.",
    resendError: "තහවුරු කිරීමේ ඊමේල් පණිවිඩය එවීමට නොහැකි විය. කරුණාකර නැවත උත්සාහ කරන්න.",
    verifiedSuccess: "ඊමේල් ලිපිනය සාර්ථකව තහවුරු විය!",
    notVerifiedYet: "ඔබගේ ඊමේල් ලිපිනය තවම තහවුරු කර නැත. කරුණාකර පළමුව ඊමේල් පණිවිඩයේ ඇති සබැඳිය ක්ලික් කරන්න.",
    checkError: "තහවුරු කිරීමේ තත්ත්වය පරීක්ෂා කිරීමට නොහැකි විය. කරුණාකර නැවත උත්සාහ කරන්න.",
  },
};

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

  const [lang, setLang] = useState(
  () => localStorage.getItem("worker_lang") || "en"
  );
  const t = VERIFY_TEXT[lang] || VERIFY_TEXT.en;

  const toggleLanguage = () => {
    const nextLang = lang === "en" ? "si" : "en";
    setLang(nextLang);
    localStorage.setItem("worker_lang", nextLang);
  };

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
        setSuccess(t.alreadyVerified);
        return;
      }

      setSuccess(
        t.resentSuccess
      );

      setCooldown(60);

    } catch (err) {
      console.error("Resend verification error:", err);

      if (err.code === "auth/too-many-requests") {
        setError(t.tooManyReq);
      } else {
        setError(
          err.message === "LOGIN_REQUIRED"
            ? t.loginRequired
            : t.resendError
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
        setSuccess(t.verifiedSuccess);

        navigate(dashboardPath, {
          replace: true,
        });

      } else {
        setError(
          t.notVerifiedYet
        );
      }

    } catch (err) {
      console.error("Verification check error:", err);

      setError(
        t.checkError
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

          <h1>{t.signedOutTitle}</h1>

          <p>
            {t.signedOutDesc}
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
            {t.goToLogin}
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

        <button
          type="button"
          className="verify-lang-btn"
          onClick={toggleLanguage}
          aria-label="Switch language"
        >
          <Globe size={13} />
          <span>{t.langBtn}</span>
        </button>

        <div className="verify-email-icon">
          {emailVerified ? (
            <CheckCircle2 size={36} />
          ) : (
            <Mail size={36} />
          )}
        </div>

        <span className="verify-email-tag">
          {t.tag}
        </span>

        <h1>
          {t.title}
        </h1>

        <p className="verify-email-description">
          {t.desc}
        </p>

        <div className="verify-email-address-box">
          <Mail size={19} />

          <strong>
            {email || t.emailUnavailable}
          </strong>
        </div>


        <div className="verify-email-instructions">

          <div>
            <span>1</span>
            <p>{t.step1}</p>
          </div>

          <div>
            <span>2</span>
            <p>{t.step2}</p>
          </div>

          <div>
            <span>3</span>
            <p>{t.step3}</p>
          </div>

          <div>
            <span>4</span>
            <p>{t.step4}</p>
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
              {t.btnChecking}
            </>
          ) : (
            <>
              <ShieldCheck size={18} />
              {t.btnVerified}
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
            ? t.btnSending
            : cooldown > 0
              ? t.btnCooldown(cooldown)
              : t.btnResend}
        </button>


        <p className="verify-email-spam-note">
          {t.spamNote}
        </p>


        <button
          type="button"
          className="verify-logout-btn"
          onClick={handleLogout}
        >
          <LogOut size={16} />
          {t.signOut}
        </button>


        <div className="verify-email-footer">
          <Link to="/">
            <ArrowLeft size={14} />
            {t.backHome}
          </Link>
        </div>

      </div>

    </div>
  );
}

export default VerifyEmail;