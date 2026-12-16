
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  subscribeToWorkerAds,
  createWorkerAd,
  updateWorkerAd,
  deleteWorkerAd,
} from "../../services/workerAdService";

import {
  Plus,
  ClipboardList,
  Eye,
  Clock,
  MapPin,
  Briefcase,
  Hourglass,
  AlertTriangle,
  Pencil,
  Trash2,
  Info,
  CheckCircle2,
  XCircle,
  RefreshCw,
  ShieldCheck,
  X,
  Check,
  User,
  Phone,
  Globe,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import "./WorkerDashboard.css";

// ==========================================
// CONSTANTS
// ==========================================

const SRI_LANKA_DISTRICTS = [
  "Ampara", "Anuradhapura", "Badulla", "Batticaloa", "Colombo",
  "Galle", "Gampaha", "Hambantota", "Jaffna", "Kalutara",
  "Kandy", "Kegalle", "Kilinochchi", "Kurunegala", "Mannar",
  "Matale", "Matara", "Monaragala", "Mullaitivu", "Nuwara Eliya",
  "Polonnaruwa", "Puttalam", "Ratnapura", "Trincomalee", "Vavuniya",
];

const WORKER_SKILLS = [
  "Electrician",
  "Plumber",
  "Carpenter",
  "Painter",
  "Technician",
  "Construction Worker",
  "Mason",
  "Welder",
  "Mechanic",
  "Other",
];

const INITIAL_FORM_DATA = {
  title: "",
  skill: "",
  district: "",
  rate: "",
  description: "",
};

const TEXT = {
  en: {
    welcome: "Welcome back,",
    verified: "Verified Skilled Worker",
    pendingVerify: "Verification Pending",
    postAd: "Post Service Ad",
    langBtn: "සිංහල",
    adLimitLabel: "Active Ad Limit",
    adLimitVal: "1 Ad / Week",
    adLimitSub: "Maximum 1 service advertisement per week",
    viewsLabel: "Total Views",
    viewsUnit: "Views",
    viewsSub: "People who viewed your advertisement",
    expiryLabel: "Ad Expiry",
    expirySub: "Service ads are valid for 7 days after approval",
    loading: "Loading...",
    noActiveAd: "No Active Ad",
    waitingApproval: "Waiting for Approval",
    rejected: "Rejected",
    expired: "Expired",
    daysLeft: "Days Left",
    dayLeft: "Day Left",
    myAdTitle: "My Service Advertisement",
    myAdSub: "(1 Ad Limit • Valid for 7 Days)",
    waitAdminBadge: "Wait for Admin Approval",
    publishedBadge: "Published",
    expiredBadge: "Ad Expired (7 Days Completed)",
    rejectedBadge: "Rejected by Admin",
    liveMsgStart: "Your advertisement is live! It will automatically expire in",
    liveMsgDays: "days",
    expiredMsg: "Your advertisement has expired. You can submit a new advertisement.",
    pendingMsg: "Once approved, this ad will be live for 7 days.",
    postAgain: "Post Again",
    editAd: "Edit Advertisement",
    deleteAd: "Delete Ad",
    deleting: "Deleting...",
    noAdTitle: "No Service Advertisement Yet",
    noAdDesc: "Post your service advertisement to reach customers. You can publish 1 ad per week, valid for 7 days after admin approval.",
    noticeLabel: "Notice:",
    noticeText: "If admin rejects your ad, it will show as 'Rejected'. You can modify and re-submit. Only 1 ad can be published per week.",
    modalUpdate: "Update Service Advertisement",
    modalPost: "Post Service Ad",
    modalSub: "Your ad will be reviewed by an admin before going live for 7 days.",
    workerNameLabel: "Worker Name (From Profile)",
    phoneLabel: "Phone Number (From Profile)",
    serviceTitleLabel: "Service Title",
    mainSkillLabel: "Main Skill",
    selectSkill: "Select Skill",
    districtLabel: "District",
    selectDistrict: "Select District",
    rateLabel: "Expected Rate / Price",
    descLabel: "Service Description",
    cancel: "Cancel",
    submit: "Submit for Approval",
    submitting: "Submitting...",
    titlePlaceholder: "e.g., Professional House Wiring & Electrical Repair",
    ratePlaceholder: "e.g., Rs. 3,500 / day",
    descPlaceholder: "Briefly describe your service, experience, and availability...",
  },
  si: {
    welcome: "ආයුබෝවන්,",
    verified: "තහවුරු කළ ගිණුමකි",
    pendingVerify: "තහවුරු කිරීම අපේක්ෂිතයි",
    postAd: "දැන්වීමක් පළ කරන්න",
    langBtn: "English",
    adLimitLabel: "දැන්වීම් සීමාව",
    adLimitVal: "සතියට දැන්වීම් 1",
    adLimitSub: "සතියකට උපරිම සේවා දැන්වීම් 1ක් පමණි",
    viewsLabel: "මුළු නැරඹුම්",
    viewsUnit: "නැරඹුම්",
    viewsSub: "ඔබගේ දැන්වීම බැලූ පිරිස",
    expiryLabel: "කල් ඉකුත් වීම",
    expirySub: "අනුමැතියෙන් පසු දින 7ක් දැන්වීම වලංගු වේ",
    loading: "පූරණය වෙමින්...",
    noActiveAd: "දැන්වීම් නොමැත",
    waitingApproval: "අනුමැතිය අපේක්ෂිතයි",
    rejected: "ප්‍රතික්ෂේප විය",
    expired: "කල් ඉකුත් විය",
    daysLeft: "දින ඉතිරියි",
    dayLeft: "දිනයක් ඉතිරියි",
    myAdTitle: "මගේ සේවා දැන්වීම",
    myAdSub: "(දැන්වීම් 1 සීමාව • දින 7ක් වලංගුයි)",
    waitAdminBadge: "Admin අනුමැතිය අපේක්ෂිතයි",
    publishedBadge: "ප්‍රසිද්ධ කර ඇත",
    expiredBadge: "දැන්වීම කල් ඉකුත් විය (දින 7 සම්පූර්ණයි)",
    rejectedBadge: "Admin විසින් ප්‍රතික්ෂේප කරන ලදී",
    liveMsgStart: "ඔබගේ දැන්වීම දැන් ප්‍රසිද්ධයි! එය ස්වයංක්‍රීයව කල් ඉකුත් වීමට තව",
    liveMsgDays: "දිනක් ඇත",
    expiredMsg: "ඔබගේ දැන්වීම කල් ඉකුත් වී ඇත. ඔබට නව දැන්වීමක් පළ කළ හැක.",
    pendingMsg: "අනුමත වූ පසු මෙම දැන්වීම දින 7ක් ප්‍රසිද්ධව පවතී.",
    postAgain: "නැවත පළ කරන්න",
    editAd: "දැන්වීම සංස්කරණය",
    deleteAd: "දැන්වීම මකන්න",
    deleting: "මකමින් පවතී...",
    noAdTitle: "තවම සේවා දැන්වීමක් නොමැත",
    noAdDesc: "පාරිභෝගිකයින් වෙත ළඟා වීමට ඔබගේ සේවා දැන්වීම පළ කරන්න. සතියකට 1 දැන්වීමක් දින 7ක් සඳහා පළ කළ හැක.",
    noticeLabel: "සැලකිය යුතුයි:",
    noticeText: "Admin ඔබගේ දැන්වීම ප්‍රතික්ෂේප කළහොත් එය 'ප්‍රතික්ෂේප විය' ලෙස පෙන්වයි. ඔබට එය වෙනස් කර නැවත යොමු කළ හැක.",
    modalUpdate: "සේවා දැන්වීම යාවත්කාලීන කරන්න",
    modalPost: "නව සේවා දැන්වීමක් පළ කරන්න",
    modalSub: "දින 7ක් ප්‍රසිද්ධ කිරීමට පෙර ඔබගේ දැන්වීම Admin පරීක්ෂා කරනු ඇත.",
    workerNameLabel: "ශිල්පියාගේ නම (ගිණුමෙන්)",
    phoneLabel: "දුරකථන අංකය (ගිණුමෙන්)",
    serviceTitleLabel: "සේවාවේ මාතෘකාව",
    mainSkillLabel: "ප්‍රධාන හැකියාව",
    selectSkill: "හැකියාව තෝරන්න",
    districtLabel: "දිස්ත්‍රික්කය",
    selectDistrict: "දිස්ත්‍රික්කය තෝරන්න",
    rateLabel: "අපේක්ෂිත ගාස්තුව / මිල",
    descLabel: "සේවාව පිළිබඳ විස්තරය",
    cancel: "අවලංගු කරන්න",
    submit: "අනුමැතිය සඳහා යොමු කරන්න",
    submitting: "යොමු කරමින්...",
    titlePlaceholder: "උදා: සියලුම මේසන් වැඩ / ටයිල් වැඩ ",
    ratePlaceholder: "උදා: රු. 3,500 / දිනකට",
    descPlaceholder: "ඔබගේ සේවාව, පළපුරුද්ද, ඔබ වැඩ කරන ප්‍රදේශය සහ වෙනත් තොරතුරු කෙටියෙන් සඳහන් කරන්න...",
  },
};

// ==========================================
// HELPER FUNCTIONS
// ==========================================

// Convert Firestore Timestamp or JavaScript Date
// into a valid JavaScript Date.

const toDate = (value) => {
  if (!value) return null;

  if (typeof value.toDate === "function") {
    return value.toDate();
  }

  if (value instanceof Date) {
    return value;
  }

  if (typeof value === "number") {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  if (typeof value === "string") {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  return null;
};

// Format dates for dashboard display.

const formatShortDate = (value) => {
  const date = toDate(value);

  if (!date) return "Not available";

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
};

// Calculate remaining advertisement validity.

const calculateRemainingDays = (approvedAt, expiresAt) => {
  const expiryDate =
    toDate(expiresAt) ||
    (() => {
      const approvedDate = toDate(approvedAt);

      if (!approvedDate) return null;

      const expiry = new Date(approvedDate);
      expiry.setDate(expiry.getDate() + 7);

      return expiry;
    })();

  if (!expiryDate) return 7;

  const difference = expiryDate.getTime() - Date.now();

  return Math.max(0, Math.ceil(difference / (1000 * 60 * 60 * 24)));
};

// ==========================================
// WORKER DASHBOARD
// ==========================================

function WorkerDashboard() {
  const auth = useAuth();
  const navigate = useNavigate();
  const [lang, setLang] = useState(
    () => localStorage.getItem("worker_lang") || "en"
  );

  const t = TEXT[lang];

  const toggleLanguage = () => {
    const nextLang = lang === "en" ? "si" : "en";
    setLang(nextLang);
    localStorage.setItem("worker_lang", nextLang);
  };

  // Firebase authenticated user
  const firebaseUser = auth?.currentUser || null;

  // User information from Firestore through AuthContext
  const userData = auth?.userData || {};

  const workerId = firebaseUser?.uid;

  // ==========================================
  // WORKER PROFILE INFORMATION
  // ==========================================

  // No localStorage is used here.
  // All information comes from Firebase AuthContext.

  const workerName =
    userData.name ||
    userData.fullName ||
    firebaseUser?.displayName ||
    "Worker";

  const workerPhone =
    userData.phone ||
    userData.phoneNumber ||
    firebaseUser?.phoneNumber ||
    "Not provided";

  const workerSkill =
    userData.skill ||
    userData.mainSkill ||
    "Skilled Worker";

  const workerDistrict =
    userData.district ||
    userData.location ||
    "Sri Lanka";

const isVerified =
    String(userData.verificationStatus || "").toLowerCase() === "verified" ||
    userData.isVerified === true;

  const isProfileIncomplete =
    !workerName ||
    workerName === "Worker" ||
    !workerPhone ||
    workerPhone === "Not provided" ||
    !workerSkill ||
    workerSkill === "Skilled Worker" ||
    !workerDistrict ||
    workerDistrict === "Sri Lanka";
  // ==========================================
  // COMPONENT STATES
  // ==========================================

  const [ad, setAd] = useState(null);

  const [isModalOpen, setIsModalOpen] = useState(false);

  const [isLoadingAds, setIsLoadingAds] = useState(true);

  const [isSaving, setIsSaving] = useState(false);

  const [isDeleting, setIsDeleting] = useState(false);

  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    ...INITIAL_FORM_DATA,
    skill: workerSkill !== "Skilled Worker" ? workerSkill : "",
    district: workerDistrict !== "Sri Lanka" ? workerDistrict : "",
  });

  // ==========================================
  // ADVERTISEMENT STATUS
  // ==========================================

  const remainingDays = useMemo(() => {
    if (!ad || ad.status !== "Approved") return null;

    return calculateRemainingDays(
      ad.approvedAt,
      ad.expiresAt
    );
  }, [ad]);

  const isExpired =
    ad?.status === "Approved" && remainingDays === 0;

  // A new advertisement can be submitted when:
  // 1. No advertisement exists.
  // 2. Existing advertisement was rejected.
  // 3. Existing approved advertisement expired.

  const canPostNew =
    !ad ||
    ad.status === "Rejected" ||
    isExpired;

  // ==========================================
  // REAL-TIME FIRESTORE ADVERTISEMENT LISTENER
  // ==========================================

  useEffect(() => {
    if (!workerId) {
      setAd(null);
      setIsLoadingAds(false);
      return;
    }

    setIsLoadingAds(true);
    setError("");

    const unsubscribe = subscribeToWorkerAds(
      workerId,

      (workerAds) => {
        setAd(workerAds?.[0] || null);
        setIsLoadingAds(false);
      },

      (err) => {
        console.error("Failed to load worker advertisements:", err);

        setError("Unable to load your advertisements. Please try again.");

        setIsLoadingAds(false);
      }
    );

    return () => {
      unsubscribe?.();
    };
  }, [workerId]);

  // ==========================================
  // OPEN POST / EDIT MODAL
  // ==========================================

  const openPostModal = (isEdit = false) => {
    setError("");

    if (isEdit && ad) {
      setFormData({
        title: ad.title || "",
        skill: ad.skill || "",
        district: ad.district || "",
        rate: ad.rate || "",
        description: ad.description || "",
      });
    } else {
      setFormData({
        ...INITIAL_FORM_DATA,
        skill: workerSkill !== "Skilled Worker" ? workerSkill : "",
        district: workerDistrict !== "Sri Lanka" ? workerDistrict : "",
      });
    }

    setIsModalOpen(true);
  };

  // ==========================================
  // HANDLE FORM INPUT CHANGES
  // ==========================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ==========================================
  // CREATE / UPDATE ADVERTISEMENT
  // ==========================================

  const handleSubmitAd = async (e) => {
    e.preventDefault();

    if (!workerId) {
      alert("Please sign in to submit an advertisement.");
      return;
    }

    if (isSaving) return;

    const newAd = {
      workerName,
      workerPhone,
      title: formData.title.trim(),
      skill: formData.skill,
      district: formData.district,
      rate: formData.rate.trim(),
      description: formData.description.trim(),
    };

    if (
      !newAd.title ||
      !newAd.skill ||
      !newAd.district ||
      !newAd.rate
    ) {
      alert("Please fill in all required fields.");
      return;
    }

    try {
      setIsSaving(true);

      // Update an existing advertisement if it is not expired.
      // This also allows rejected advertisements to be corrected.

      if (ad && !isExpired) {
        await updateWorkerAd(ad.id, newAd);
      } else {
        await createWorkerAd(newAd);
      }

      setIsModalOpen(false);

    } catch (err) {
      console.error("Failed to submit advertisement:", err);

      alert(
        err?.message ||
        "Unable to submit your advertisement. Please try again."
      );

    } finally {
      setIsSaving(false);
    }
  };

  // ==========================================
  // DELETE ADVERTISEMENT
  // ==========================================

  const handleDeleteAd = async () => {
    if (!ad?.id || isDeleting) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete your service advertisement?"
    );

    if (!confirmed) return;

    try {
      setIsDeleting(true);

      await deleteWorkerAd(ad.id);

    } catch (err) {
      console.error("Failed to delete advertisement:", err);

      alert(
        err?.message ||
        "Unable to delete your advertisement. Please try again."
      );

    } finally {
      setIsDeleting(false);
    }
  };

  // ==========================================
  // AUTHENTICATION CHECK
  // ==========================================

  if (!firebaseUser) {
    return (
      <div className="wd-page">
        <div className="wd-container">
          <div className="wd-empty-card">
            <ShieldCheck size={35} />
            <h3>Please Sign In</h3>
            <p>You need to sign in to access your worker dashboard.</p>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // MAIN UI
  // ==========================================

  return (
    <div className="wd-page">

      {/* ======================================
          HERO SECTION
      ====================================== */}

      <section className="wd-hero">
<div className="wd-hero-inner">
          <div className="wd-hero-text">
            <h1>{t.welcome} {workerName}!</h1>

            <p className="wd-hero-subtitle">
              {workerSkill} &bull; {workerDistrict}, Sri Lanka
            </p>

            <span
              className={`wd-verify-pill ${
                isVerified ? "verified" : "pending"
              }`}
            >
              <ShieldCheck size={15} />
              {isVerified ? t.verified : t.pendingVerify}
            </span>
          </div>

          <div className="wd-hero-actions">
            <button
              type="button"
              className="wd-lang-btn"
              onClick={toggleLanguage}
            >
              <Globe size={17} />
              <span>{t.langBtn}</span>
            </button>

            <button
              type="button"
              className="wd-post-btn"
              onClick={() => openPostModal(false)}
              disabled={!canPostNew || isLoadingAds}
            >
              <Plus size={18} />
              <span>{t.postAd}</span>
            </button>
          </div>
        </div>
      </section>

      {/* ======================================
          MAIN DASHBOARD
      ====================================== */}

      <div className="wd-container">

        {/* Error Message */}

        {error && (
          <div className="wd-alert-box danger">
            <AlertTriangle size={16} />
            <span>{error}</span>
          </div>
        )}

        {/* ======================================
            STATISTICS CARDS
        ====================================== */}

        <section className="wd-stats-grid">

          {/* Active Ad Limit */}

          <div className="wd-stat-card">
            <div className="wd-stat-icon">
              <ClipboardList size={22} />
            </div>

            <div className="wd-stat-info">
              <span className="wd-stat-label">
                {t.adLimitLabel}
              </span>

              <strong className="wd-stat-value">
                {t.adLimitVal}
              </strong>

              <span className="wd-stat-sub">
                {t.adLimitSub}
              </span>
            </div>
          </div>

          {/* Total Views */}

          <div className="wd-stat-card">
            <div className="wd-stat-icon">
              <Eye size={22} />
            </div>

            <div className="wd-stat-info">
              <span className="wd-stat-label">
                {t.viewsLabel}
              </span>

              <strong className="wd-stat-value">
                {ad?.views || 0} {t.viewsUnit}
              </strong>

              <span className="wd-stat-sub">
                {t.viewsSub}
              </span>
            </div>
          </div>

          {/* Ad Expiry */}

          <div className="wd-stat-card">
            <div className="wd-stat-icon">
              <Clock size={22} />
            </div>

            <div className="wd-stat-info">
              <span className="wd-stat-label">
                {t.expiryLabel}
              </span>

              <strong className="wd-stat-value">

                {isLoadingAds
                  ? "Loading..."
                  : !ad
                    ? "No Active Ad"
                    : ad.status === "Pending"
                      ? "Waiting for Approval"
                      : ad.status === "Rejected"
                        ? "Rejected"
                        : isExpired
                          ? "Expired"
                          : `${remainingDays} ${
                              remainingDays === 1 ? "Day" : "Days"
                            } Left`}

              </strong>

              <span className="wd-stat-sub">
                {t.expirySub}
              </span>
            </div>
          </div>

        </section>

{/* Profile Incomplete Warning Banner */}
        {isProfileIncomplete && (
          <div className="wd-profile-alert">
            <div className="wd-profile-alert-left">
              <AlertTriangle size={20} className="wd-profile-alert-icon" />
              <span>
                දැන්වීම් පළ කිරීමට පෙර ඔබගේ ගිණුම් තොරතුරු සම්පූර්ණ කරන්න.
              </span>
            </div>
            <button
              type="button"
              className="wd-profile-alert-btn"
              onClick={() => navigate("/profile")}
            >
              ගිණුම සම්පූර්ණ කරන්න &rarr;
            </button>
          </div>
        )}

        {/* ======================================
            MAIN TWO COLUMN CONTENT
        ====================================== */}

        <div className="wd-main-grid">

          {/* LEFT COLUMN */}

          <div className="wd-left-col">

            <div className="wd-section-header">
              <h2>{t.myAdTitle}</h2>
              <span>{t.myAdSub}</span>
            </div>

            {/* Loading */}

            {isLoadingAds ? (

              <div className="wd-empty-card">
                <RefreshCw size={30} />
                <h3>Loading Advertisement...</h3>
                <p>Please wait while we retrieve your information.</p>
              </div>

            ) : error ? (

              <div className="wd-empty-card">
                <AlertTriangle size={30} />
                <h3>Unable to Load Advertisement</h3>
                <p>Please refresh the page and try again.</p>
              </div>

            ) : ad ? (

              /* ======================================
                 EXISTING ADVERTISEMENT
              ====================================== */

              <div className="wd-ad-card">

                <div className="wd-ad-top">

                  <div className="wd-ad-thumb">
                    <Briefcase size={30} />
                  </div>

                  <div className="wd-ad-content">

                    {/* Title and Rate */}

                    <div className="wd-ad-title-row">
                      <h3>{ad.title}</h3>

                      <span className="wd-ad-rate">
                        {ad.rate}
                      </span>
                    </div>

                    {/* Worker Contact Information */}

                    <div className="wd-ad-contact-strip">

                      <span>
                        <User size={15} />
                        {ad.workerName || workerName}
                      </span>

                      <span>
                        <Phone size={15} />
                        {ad.workerPhone || workerPhone}
                      </span>

                    </div>

                    {/* Advertisement Details */}

                    <div className="wd-ad-meta">

                      <span>
                        <MapPin size={15} />
                        {ad.district}, Sri Lanka
                      </span>

                      <span>
                        <Briefcase size={15} />
                        {ad.skill}
                      </span>

                    </div>

                    {/* Advertisement Status */}

                    <div className="wd-status-wrap">

                      {ad.status === "Pending" && (
                        <span className="wd-status-badge pending">
                          <Clock size={14} />
                          Wait for Admin Approval
                        </span>
                      )}

                      {ad.status === "Approved" && !isExpired && (
                        <span className="wd-status-badge approved">
                          <CheckCircle2 size={14} />
                          Published &bull; {remainingDays} Days Left
                        </span>
                      )}

                      {isExpired && (
                        <span className="wd-status-badge expired">
                          <Clock size={14} />
                          Ad Expired (7 Days Completed)
                        </span>
                      )}

                      {ad.status === "Rejected" && (
                        <span className="wd-status-badge rejected">
                          <XCircle size={14} />
                          Rejected by Admin
                        </span>
                      )}

                    </div>

                    {/* Pending Information */}

                    {ad.status === "Pending" && (
                      <>
                        <p className="wd-ad-subtext">
                          Submitted on {formatShortDate(ad.submittedAt)}
                          &bull; Admin is reviewing your ad. Ads publish
                          after approval.
                        </p>

                        <div className="wd-validity-line">
                          <Hourglass size={15} />
                          <span>
                            7 Days Validity (Pending Approval)
                          </span>
                        </div>

                        <div className="wd-alert-box warning">
                          <AlertTriangle size={16} />

                          <span>
                            Once approved, this ad will be live for 7 days.
                          </span>
                        </div>
                      </>
                    )}

                    {/* Approved Information */}

                    {ad.status === "Approved" && !isExpired && (
                      <div className="wd-alert-box success">
                        <CheckCircle2 size={16} />

                        <span>
                          Your advertisement is live! It will automatically
                          expire in <strong>{remainingDays} days</strong>.
                        </span>
                      </div>
                    )}

                    {/* Expired Information */}

                    {isExpired && (
                      <div className="wd-alert-box warning">
                        <Clock size={16} />

                        <span>
                          Your advertisement has expired.
                          You can submit a new advertisement.
                        </span>
                      </div>
                    )}

                    {/* Rejected Information */}

                    {ad.status === "Rejected" && (
                      <div className="wd-alert-box danger">
                        <XCircle size={16} />

                        <span>
                          <strong>Admin Rejection:</strong>{" "}
                          {ad.rejectionReason ||
                            "Your ad did not meet our guidelines. Please update the details and resubmit."}
                        </span>
                      </div>
                    )}

                    {/* Description */}

                    {ad.description && (
                      <p className="wd-ad-desc">
                        {ad.description}
                      </p>
                    )}

                    {/* Action Buttons */}

                    <div className="wd-ad-actions">

                      {ad.status === "Rejected" || isExpired ? (

                        <button
                          type="button"
                          className="wd-btn-resubmit"
                          onClick={() => openPostModal(true)}
                        >
                          <RefreshCw size={15} />
                          <span>Post Again</span>
                        </button>

                      ) : (

                        <button
                          type="button"
                          className="wd-btn-outline"
                          onClick={() => openPostModal(true)}
                          disabled={isLoadingAds}
                        >
                          <Pencil size={15} />
                          <span>{t.editAd}</span>
                        </button>

                      )}

                      <button
                        type="button"
                        className="wd-btn-outline danger"
                        onClick={handleDeleteAd}
                        disabled={isDeleting}
                      >
                        <Trash2 size={15} />

                        <span>
                          {isDeleting ? "Deleting..." : "Delete Ad"}
                        </span>
                      </button>

                    </div>

                  </div>
                </div>
              </div>

            ) : (

              /* ======================================
                 EMPTY ADVERTISEMENT
              ====================================== */

              <div className="wd-empty-card">

                <div className="wd-empty-icon">
                  <Briefcase size={32} />
                </div>

                <h3>No Service Advertisement Yet</h3>

                <p>
                  Post your service advertisement to reach customers in{" "}
                  {workerDistrict}. You can publish 1 ad per week,
                  valid for 7 days after admin approval.
                </p>

                <button
                  type="button"
                  className="wd-empty-post-btn"
                  onClick={() => openPostModal(false)}
                >
                  <Plus size={18} />
                  <span>Post Service Ad</span>
                </button>

              </div>

            )}

            {/* Bottom Notice */}

            <div className="wd-notice-bar">

              <Info size={18} className="wd-notice-icon" />

              <p>
                <strong>Notice:</strong> If admin rejects your ad,
                it will show as 'Rejected'. You can modify and
                re-submit. Only 1 ad can be published per week.
              </p>

            </div>

          </div>

          {/* ======================================
              RIGHT COLUMN
          ====================================== */}

          <aside className="wd-right-col">

            {/* Advertisement Space */}

{/* Sinhala Ad Guidelines & Rules */}
            <div className="wd-guidelines-card">
              <h3>දැන්වීම් පළ කිරීමේ කොන්දේසි</h3>
              <ul className="wd-guidelines-list">
                <li>
                  <Check size={16} className="wd-check-icon" />
                  <span>සතියකට පළ කළ හැක්කේ එක් දැන්වීමක් පමණි</span>
                </li>
                <li>
                  <Check size={16} className="wd-check-icon" />
                  <span>දැන්වීම් දින 7කට පසු ස්වයංක්‍රීයව කල් ඉකුත් වේ</span>
                </li>
                <li>
                  <Check size={16} className="wd-check-icon" />
                  <span>ප්‍රසිද්ධ කිරීමට පෙර Admin අනුමැතිය ලබාගත යුතුය</span>
                </li>
                <li>
                  <Check size={16} className="wd-check-icon" />
                  <span>දුරකථන අංකය සහ දිස්ත්‍රික්කය නිවැරදි බව තහවුරු කරන්න</span>
                </li>
              </ul>
            </div>

            {/* Guidelines */}

            <div className="wd-guidelines-card">

              <h3>Ad Guidelines &amp; Rules</h3>

              <ul className="wd-guidelines-list">

                <li>
                  <Check size={16} className="wd-check-icon" />
                  <span>1 Ad per week limit</span>
                </li>

                <li>
                  <Check size={16} className="wd-check-icon" />
                  <span>Ads automatically expire after 7 days</span>
                </li>

                <li>
                  <Check size={16} className="wd-check-icon" />
                  <span>Must pass Admin Review before appearing public</span>
                </li>

                <li>
                  <Check size={16} className="wd-check-icon" />
                  <span>Ensure contact number and district are correct</span>
                </li>

              </ul>

            </div>

          </aside>

        </div>
      </div>

      {/* ======================================
          POST / EDIT ADVERTISEMENT MODAL
      ====================================== */}

      {isModalOpen && (
        <div
          className="wd-modal-overlay"
          onClick={() => !isSaving && setIsModalOpen(false)}
        >
          <div className="wd-modal" onClick={(e) => e.stopPropagation()}>
            <div className="wd-modal-header">
              <div>
                <h2>{ad ? t.modalUpdate : t.modalPost}</h2>
                <p>{t.modalSub}</p>
              </div>
              <button
                type="button"
                className="wd-modal-close"
                onClick={() => setIsModalOpen(false)}
                disabled={isSaving}
              >
                <X size={20} />
              </button>
            </div>

            <form className="wd-modal-form" onSubmit={handleSubmitAd}>
              <div className="wd-form-row">
                <div className="wd-form-group">
                  <label>{t.workerNameLabel}</label>
                  <input
                    type="text"
                    value={workerName}
                    disabled
                    className="wd-input-disabled"
                  />
                </div>
                <div className="wd-form-group">
                  <label>{t.phoneLabel}</label>
                  <input
                    type="text"
                    value={workerPhone}
                    disabled
                    className="wd-input-disabled"
                  />
                </div>
              </div>

              <div className="wd-form-group">
                <label>{t.serviceTitleLabel}</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder={t.titlePlaceholder}
                  maxLength={100}
                  required
                  disabled={isSaving}
                />
              </div>

              <div className="wd-form-row">
                <div className="wd-form-group">
                  <label>{t.mainSkillLabel}</label>
                  <select
                    name="skill"
                    value={formData.skill}
                    onChange={handleChange}
                    required
                    disabled={isSaving}
                  >
                    <option value="">{t.selectSkill}</option>
                    {WORKER_SKILLS.map((skill) => (
                      <option key={skill} value={skill}>
                        {skill}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="wd-form-group">
                  <label>{t.districtLabel}</label>
                  <select
                    name="district"
                    value={formData.district}
                    onChange={handleChange}
                    required
                    disabled={isSaving}
                  >
                    <option value="">{t.selectDistrict}</option>
                    {SRI_LANKA_DISTRICTS.map((district) => (
                      <option key={district} value={district}>
                        {district}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="wd-form-group">
                <label>{t.rateLabel}</label>
                <input
                  type="text"
                  name="rate"
                  value={formData.rate}
                  onChange={handleChange}
                  placeholder={t.ratePlaceholder}
                  maxLength={60}
                  required
                  disabled={isSaving}
                />
              </div>

              <div className="wd-form-group">
                <label>{t.descLabel}</label>
                <textarea
                  name="description"
                  rows="3"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder={t.descPlaceholder}
                  maxLength={1000}
                  disabled={isSaving}
                />
              </div>

              <div className="wd-modal-footer">
                <button
                  type="button"
                  className="wd-btn-cancel"
                  onClick={() => setIsModalOpen(false)}
                  disabled={isSaving}
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="wd-btn-submit"
                  disabled={isSaving}
                >
                  {isSaving ? t.submitting : t.submit}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default WorkerDashboard;
