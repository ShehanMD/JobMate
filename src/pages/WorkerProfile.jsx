
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  Calendar,
  Clock,
  ShieldCheck,
  FileText,
  Award,
  Pencil,
  X,
  Check,
  AlertCircle,
  BarChart3,
  CheckCircle2,
} from "lucide-react";

import {
  doc,
  onSnapshot,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "../firebase/firebase";
import { useAuth } from "../context/AuthContext";

import "./Profile.css";


// ======================================
// DISTRICTS
// ======================================

const SRI_LANKA_DISTRICTS = [
  "Ampara",
  "Anuradhapura",
  "Badulla",
  "Batticaloa",
  "Colombo",
  "Galle",
  "Gampaha",
  "Hambantota",
  "Jaffna",
  "Kalutara",
  "Kandy",
  "Kegalle",
  "Kilinochchi",
  "Kurunegala",
  "Mannar",
  "Matale",
  "Matara",
  "Monaragala",
  "Mullaitivu",
  "Nuwara Eliya",
  "Polonnaruwa",
  "Puttalam",
  "Ratnapura",
  "Trincomalee",
  "Vavuniya",
];


// ======================================
// WORKER SKILLS
// ======================================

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


// ======================================
// AVAILABILITY OPTIONS
// ======================================

const AVAILABILITY_OPTIONS = [
  "Full-time",
  "Part-time",
  "Weekends Only",
  "On-Call / Contract",
];

const PROFILE_TEXT = {
  en: {
    back: "Back",
    langBtn: "සිංහල",
    loading: "Loading your profile...",
    notFound: "Profile not found.",
    backDash: "Back to Dashboard",
    incompleteTitle: "Complete your worker profile",
    incompleteDesc:
      "Add your skills, experience, and contact details so clients can find and hire you on PattaJobs.",
    updateProfile: "Update Profile",
    memberSince: "Member Since",
    verificationStatus: "Verification Status",
    personalInfo: "Personal Information",
    personalInfoSub: "Your account details and contact information",
    editProfile: "Edit Profile",
    email: "Email Address",
    phone: "Phone Number",
    district: "District",
    dob: "Date of Birth",
    gender: "Gender",
    address: "Full Address",
    notProvided: "Not provided",
    profInfo: "Professional Information",
    profInfoSub: "Your skills, work experience, and expected rates",
    mainSkill: "Main Skill",
    experience: "Experience",
    years: "years",
    otherSkills: "Other Skills",
    qualifications: "Qualifications",
    prevExp: "Previous Work Experience",
    expectedRate: "Expected Salary / Rate",
    availability: "Availability",
    verifiedDate: "Verified Date",
    notVerifiedYet: "Not verified yet",
    accountOverview: "Account Overview",
    accountOverviewSub: "Summary of your PattaJobs worker account",
    accountStatus: "Account Status",
    lastActive: "Last Active",
    modalTitle: "Edit Worker Profile",
    modalSub: "Update your personal and professional details.",
    fullName: "Full Name",
    phoneDigits: "Phone Number (10 Digits)",
    selectDistrict: "Select District",
    selectGender: "Select Gender",
    male: "Male",
    female: "Female",
    other: "Other",
    addressPlaceholder: "Enter home address",
    selectSkill: "Select Main Skill",
    expYears: "Experience (Years)",
    expPlaceholder: "e.g., 3",
    otherSkillsPlaceholder: "e.g., AC Repair, CCTV",
    qualPlaceholder: "e.g., NVQ Level 4",
    prevExpPlaceholder: "e.g., ABC Electricals",
    ratePlaceholder: "e.g., Rs. 3,500 / day",
    selectAvail: "Select Availability",
    cancel: "Cancel",
    save: "Save Changes",
    saving: "Saving...",
  },
  si: {
    back: "ආපසු",
    langBtn: "English",
    loading: "ඔබගේ ගිණුම පූරණය වෙමින්...",
    notFound: "ගිණුම හමු නොවීය.",
    backDash: "Dashboard වෙත යන්න",
    incompleteTitle: "ඔබගේ ශිල්පී ගිණුම සම්පූර්ණ කරන්න",
    incompleteDesc:
      "පාරිභෝගිකයින්ට ඔබව පහසුවෙන් සොයා ගැනීමට ඔබගේ හැකියාවන්, පළපුරුද්ද සහ දුරකථන විස්තර ඇතුළත් කරන්න.",
    updateProfile: "ගිණුම යාවත්කාලීන කරන්න",
    memberSince: "සාමාජිකත්වය ලැබූ දිනය",
    verificationStatus: "තහවුරු කිරීමේ තත්ත්වය",
    personalInfo: "පෞද්ගලික තොරතුරු",
    personalInfoSub: "ඔබගේ ගිණුම් විස්තර සහ සම්බන්ධ කර ගැනීමේ තොරතුරු",
    editProfile: "ගිණුම සංස්කරණය",
    email: "විද්‍යුත් තැපෑල (Email)",
    phone: "දුරකථන අංකය",
    district: "දිස්ත්‍රික්කය",
    dob: "උපන් දිනය",
    gender: "ස්ත්‍රී/පුරුෂ භාවය",
    address: "ලිපිනය",
    notProvided: "ඇතුළත් කර නැත",
    profInfo: "වෘත්තීය තොරතුරු",
    profInfoSub: "ඔබගේ හැකියාවන්, පළපුරුද්ද සහ අපේක්ෂිත ගාස්තු",
    mainSkill: "ප්‍රධාන හැකියාව",
    experience: "පළපුරුද්ද",
    years: "වසර",
    otherSkills: "වෙනත් හැකියාවන්",
    qualifications: "සුදුසුකම්",
    prevExp: "පෙර සේවා පළපුරුද්ද",
    expectedRate: "අපේක්ෂිත වැටුප / ගාස්තුව",
    availability: "සේවයට ලබා ගත හැකි කාලය",
    verifiedDate: "තහවුරු කළ දිනය",
    notVerifiedYet: "තවම තහවුරු කර නැත",
    accountOverview: "ගිණුම් සාරාංශය",
    accountOverviewSub: "ඔබගේ PattaJobs ශිල්පී ගිණුමේ සාරාංශය",
    accountStatus: "ගිණුමේ තත්ත්වය",
    lastActive: "අවසන් වරට සක්‍රීය වූයේ",
    modalTitle: "ශිල්පී ගිණුම සංස්කරණය කරන්න",
    modalSub: "ඔබගේ පෞද්ගලික සහ වෘත්තීය තොරතුරු යාවත්කාලීන කරන්න.",
    fullName: "සම්පූර්ණ නම",
    phoneDigits: "දුරකථන අංකය (ඉලක්කම් 10)",
    selectDistrict: "දිස්ත්‍රික්කය තෝරන්න",
    selectGender: "ස්ත්‍රී/පුරුෂ භාවය තෝරන්න",
    male: "පුරුෂ",
    female: "ස්ත්‍රී",
    other: "වෙනත්",
    addressPlaceholder: "නිවසේ ලිපිනය ඇතුළත් කරන්න",
    selectSkill: "ප්‍රධාන හැකියාව තෝරන්න",
    expYears: "පළපුරුද්ද (වසර)",
    expPlaceholder: "උදා: 3",
    otherSkillsPlaceholder: "උදා: AC අලුත්වැඩියා, CCTV",
    qualPlaceholder: "උදා: NVQ Level 4",
    prevExpPlaceholder: "උදා: ABC Electricals",
    ratePlaceholder: "උදා: රු. 3,500 / දිනකට",
    selectAvail: "ලබා ගත හැකි කාලය තෝරන්න",
    cancel: "අවලංගු කරන්න",
    save: "වෙනස්කම් සුරකින්න",
    saving: "සුරකිමින් පවතී...",
  },
};

// ======================================
// FORMAT DATE
// ======================================

const formatDate = (value) => {
  if (!value) return "";

  let date;

  if (typeof value.toDate === "function") {
    date = value.toDate();
  } else if (typeof value.seconds === "number") {
    date = new Date(value.seconds * 1000);
  } else {
    date = new Date(value);
  }

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};


// ======================================
// SAFE TEXT
// ======================================

const safeText = (value) => {
  if (
    value === undefined ||
    value === null ||
    typeof value === "object" ||
    String(value).trim() === ""
  ) {
    return "";
  }

  return String(value);
};


// ======================================
// BUILD WORKER PROFILE
// ======================================

const buildWorkerProfile = (userData, firebaseUser) => {
  const email = userData.email || firebaseUser?.email || "";

  return {
    name:
      userData.name ||
      userData.fullName ||
      firebaseUser?.displayName ||
      "",

    email,

    phone:
      userData.phone ||
      userData.phoneNumber ||
      "",

    location:
      userData.location ||
      userData.district ||
      "",

    dateOfBirth:
      userData.dateOfBirth ||
      userData.dob ||
      "",

    gender: userData.gender || "",

    address: userData.address || "",

    skill:
      userData.skill ||
      userData.mainSkill ||
      "",

    experienceYears:
      userData.experienceYears ??
      userData.experience ??
      "",

    skills: Array.isArray(userData.skills)
      ? userData.skills.join(", ")
      : userData.skills || userData.otherSkills || "",

    qualifications:
      userData.qualifications || "",

    workExperience:
      userData.workExperience ||
      userData.previousWorkExperience ||
      "",

    expectedSalary:
      userData.expectedSalary || "",

    availability:
      userData.availability || "",

    status: userData.status || "Active",

    verificationStatus:
      userData.verificationStatus || "Pending",

    createdAt:
      userData.createdAt || null,

    lastActive:
      userData.lastActive || null,

    verifiedAt:
      userData.verifiedAt ||
      userData.verifiedDate ||
      null,
  };
};


// ======================================
// WORKER PROFILE COMPONENT
// ======================================

function WorkerProfile() {
  const navigate = useNavigate();

  const lang = localStorage.getItem("worker_lang") || "en";
  const t = PROFILE_TEXT[lang];

  const { currentUser, userData } = useAuth();

  const [worker, setWorker] = useState(null);

  const [formData, setFormData] = useState({});

  const [isEditOpen, setIsEditOpen] = useState(false);

  const [phoneError, setPhoneError] = useState("");

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  
  // ======================================
  // FIRESTORE REAL-TIME PROFILE LISTENER
  // ======================================

  useEffect(() => {
    if (!currentUser?.uid) {
      setLoading(false);
      return;
    }

    const userRef = doc(
      db,
      "users",
      currentUser.uid
    );

    const unsubscribe = onSnapshot(
      userRef,

      (snapshot) => {
        if (!snapshot.exists()) {
          setError("User profile could not be found.");
          setLoading(false);
          return;
        }

        const firebaseData = snapshot.data();

        const profile = buildWorkerProfile(
          firebaseData,
          currentUser
        );

        setWorker(profile);

        setFormData(profile);

        setLoading(false);
      },

      (firebaseError) => {
        console.error(
          "Profile loading error:",
          firebaseError
        );

        setError(
          "Unable to load your profile. Please try again."
        );

        setLoading(false);
      }
    );

    return () => unsubscribe();

  }, [currentUser]);


  // ======================================
  // PROFILE COMPLETION CHECK
  // ======================================

  const isProfileIncomplete = !worker ||
    !safeText(worker.name) ||
    !safeText(worker.phone) ||
    !safeText(worker.location) ||
    !safeText(worker.skill) ||
    !safeText(worker.address);


  // ======================================
  // OPEN EDIT MODAL
  // ======================================

  const openEditModal = () => {
    if (!worker) return;

    setFormData({ ...worker });

    setPhoneError("");
    setError("");
    setSuccess("");

    setIsEditOpen(true);
  };


  // ======================================
  // CLOSE EDIT MODAL
  // ======================================

  const closeEditModal = () => {
    setFormData({ ...worker });

    setPhoneError("");

    setError("");

    setIsEditOpen(false);
  };


  // ======================================
  // HANDLE INPUT CHANGES
  // ======================================

  const handleChange = (event) => {
    const { name, value } = event.target;

    if (name === "phone") {
      const digitsOnly = value
        .replace(/\D/g, "")
        .slice(0, 10);

      setFormData((previous) => ({
        ...previous,
        phone: digitsOnly,
      }));

      if (
        digitsOnly.length === 10 ||
        digitsOnly.length === 0
      ) {
        setPhoneError("");
      }

      return;
    }

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };


  // ======================================
  // SAVE PROFILE TO FIRESTORE
  // ======================================

  const handleSave = async (event) => {
    event.preventDefault();

    if (!currentUser?.uid) {
      setError("Please sign in again.");
      return;
    }

    if (saving) return;

    const cleanPhone = String(
      formData.phone || ""
    ).trim();

    if (!/^\d{10}$/.test(cleanPhone)) {
      setPhoneError(
        "Phone number must be exactly 10 digits."
      );

      return;
    }

    if (!safeText(formData.name)) {
      setError("Please enter your full name.");
      return;
    }

    if (!safeText(formData.location)) {
      setError("Please select your district.");
      return;
    }

    if (!safeText(formData.skill)) {
      setError("Please select your main skill.");
      return;
    }

    if (!safeText(formData.address)) {
      setError("Please enter your full address.");
      return;
    }

    try {
      setSaving(true);

      setError("");

      setSuccess("");

      const userRef = doc(
        db,
        "users",
        currentUser.uid
      );

      const updatedProfile = {
        name: String(formData.name || "").trim(),

        phone: cleanPhone,

        location: String(
          formData.location || ""
        ).trim(),

        dateOfBirth: formData.dateOfBirth || "",

        gender: formData.gender || "",

        address: String(
          formData.address || ""
        ).trim(),

        skill: formData.skill || "",

        experienceYears:
          formData.experienceYears === ""
            ? ""
            : Number(formData.experienceYears),

        skills: String(
          formData.skills || ""
        ).trim(),

        qualifications: String(
          formData.qualifications || ""
        ).trim(),

        workExperience: String(
          formData.workExperience || ""
        ).trim(),

        expectedSalary: String(
          formData.expectedSalary || ""
        ).trim(),

        availability: formData.availability || "",

        updatedAt: serverTimestamp(),
      };


      // Update existing users document.
      await updateDoc(
        userRef,
        updatedProfile
      );


      // The onSnapshot listener updates the UI.
      setIsEditOpen(false);

      setPhoneError("");

      setSuccess(
        "Your profile has been updated successfully."
      );

    } catch (firebaseError) {
      console.error(
        "Profile update error:",
        firebaseError
      );

      if (
        firebaseError.code === "permission-denied"
      ) {
        setError(
          "Permission denied. Please check your Firestore security rules."
        );
      } else {
        setError(
          "Unable to update your profile. Please try again."
        );
      }

    } finally {
      setSaving(false);
    }
  };


  // ======================================
  // LOADING STATE
  // ======================================

  if (loading) {
    return (
      <div className="pj-profile-page">
        <div className="pj-profile-container">
          <p>Loading your profile...</p>
        </div>
      </div>
    );
  }


  // ======================================
  // PROFILE NOT FOUND
  // ======================================

  if (!worker) {
    return (
      <div className="pj-profile-page">
        <div className="pj-profile-container">

          <p>
            {error || "Profile not found."}
          </p>

          <button
            type="button"
            onClick={() => navigate("/dashboard")}
          >
            Back to Dashboard
          </button>

        </div>
      </div>
    );
  }


  const verificationStatus =
    worker.verificationStatus || "Pending";


  // ======================================
  // UI
  // ======================================

  return (
    <div className="pj-profile-page">
      <div className="pj-profile-container">
        {/* BACK BUTTON */}
        <div className="pj-back-row">
          <button
            type="button"
            className="pj-back-btn"
            onClick={() => navigate("/worker-dashboard")}
          >
            <ArrowLeft size={16} />
            <span>{t.back}</span>
          </button>
        </div>

        {success && <div className="pj-success-message">{success}</div>}
        {error && <div className="pj-error-message">{error}</div>}

        {/* INCOMPLETE PROFILE BANNER */}
        {isProfileIncomplete && (
          <div className="pj-incomplete-banner">
            <div className="pj-incomplete-left">
              <div className="pj-incomplete-icon">
                <AlertCircle size={20} />
              </div>
              <div>
                <strong>{t.incompleteTitle}</strong>
                <p>{t.incompleteDesc}</p>
              </div>
            </div>

            <button
              type="button"
              className="pj-complete-btn"
              onClick={openEditModal}
            >
              {t.updateProfile}
            </button>
          </div>
        )}

        {/* HERO PROFILE CARD */}
        <section className="pj-hero-card">
          <div className="pj-hero-left">
            <div className="pj-avatar-wrap">
              <div className="pj-avatar-circle">
                <User size={44} strokeWidth={2} />
              </div>
              <span className="pj-avatar-check" title={worker.status}>
                <Check size={12} strokeWidth={3} />
              </span>
            </div>

            <div className="pj-hero-details">
              <span className="pj-active-pill">
                <span className="pj-active-dot" />
                {worker.status} • {worker.skill || "Skilled Worker"}
              </span>

              <h1>{worker.name}</h1>

              <div className="pj-hero-meta-list">
                <div className="pj-hero-meta-item">
                  <Mail size={15} />
                  <span>{worker.email}</span>
                </div>
                <div className="pj-hero-meta-item">
                  <MapPin size={15} />
                  <span>
                    {worker.location
                      ? `${worker.location}, Sri Lanka`
                      : "Sri Lanka"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="pj-hero-divider" />

          <div
            className="pj-hero-right"
            style={{
              flexDirection: "column",
              alignItems: "flex-start",
              gap: "14px",
            }}
          >
            <div className="pj-member-since">
              <Calendar size={18} className="pj-green-icon" />
              <div>
                <span>{t.memberSince}</span>
                <strong>{formatDate(worker.createdAt) || "N/A"}</strong>
              </div>
            </div>

            <div className="pj-member-since">
              <ShieldCheck size={18} className="pj-green-icon" />
              <div>
                <span>{t.verificationStatus}</span>
                <strong>{verificationStatus}</strong>
              </div>
            </div>
          </div>
        </section>

        {/* PERSONAL INFORMATION */}
        <section className="pj-card">
          <div className="pj-card-header">
            <div className="pj-card-title-group">
              <User size={21} className="pj-green-icon" />
              <div>
                <h2>{t.personalInfo}</h2>
                <p>{t.personalInfoSub}</p>
              </div>
            </div>

            <button
              type="button"
              className="pj-edit-profile-btn"
              onClick={openEditModal}
            >
              <Pencil size={15} />
              <span>{t.editProfile}</span>
            </button>
          </div>

          <div className="pj-info-grid">
            <div className="pj-info-item">
              <Mail size={19} className="pj-info-icon" />
              <div className="pj-info-text">
                <span>{t.email}</span>
                <strong>{worker.email}</strong>
              </div>
            </div>

            <div className="pj-info-item">
              <Phone size={19} className="pj-info-icon" />
              <div className="pj-info-text">
                <span>{t.phone}</span>
                <strong className={!safeText(worker.phone) ? "pj-muted" : ""}>
                  {safeText(worker.phone) || t.notProvided}
                </strong>
              </div>
            </div>

            <div className="pj-info-item">
              <MapPin size={19} className="pj-info-icon" />
              <div className="pj-info-text">
                <span>{t.district}</span>
                <strong
                  className={!safeText(worker.location) ? "pj-muted" : ""}
                >
                  {safeText(worker.location) || t.notProvided}
                </strong>
              </div>
            </div>

            <div className="pj-info-item">
              <Calendar size={19} className="pj-info-icon" />
              <div className="pj-info-text">
                <span>{t.dob}</span>
                <strong
                  className={!safeText(worker.dateOfBirth) ? "pj-muted" : ""}
                >
                  {formatDate(worker.dateOfBirth) || t.notProvided}
                </strong>
              </div>
            </div>

            <div className="pj-info-item">
              <User size={19} className="pj-info-icon" />
              <div className="pj-info-text">
                <span>{t.gender}</span>
                <strong className={!safeText(worker.gender) ? "pj-muted" : ""}>
                  {safeText(worker.gender) || t.notProvided}
                </strong>
              </div>
            </div>

            <div className="pj-info-item">
              <div className="pj-info-text">
                <span>{t.address}</span>
                <strong className={!safeText(worker.address) ? "pj-muted" : ""}>
                  {safeText(worker.address) || t.notProvided}
                </strong>
              </div>
            </div>
          </div>
        </section>

        {/* PROFESSIONAL INFORMATION */}
        <section className="pj-card">
          <div className="pj-card-header">
            <div className="pj-card-title-group">
              <Briefcase size={21} className="pj-green-icon" />
              <div>
                <h2>{t.profInfo}</h2>
                <p>{t.profInfoSub}</p>
              </div>
            </div>
          </div>

          <div className="pj-info-grid">
            <div className="pj-info-item">
              <Briefcase size={19} className="pj-info-icon" />
              <div className="pj-info-text">
                <span>{t.mainSkill}</span>
                <strong className={!safeText(worker.skill) ? "pj-muted" : ""}>
                  {safeText(worker.skill) || t.notProvided}
                </strong>
              </div>
            </div>

            <div className="pj-info-item">
              <Clock size={19} className="pj-info-icon" />
              <div className="pj-info-text">
                <span>{t.experience}</span>
                <strong
                  className={
                    !safeText(worker.experienceYears) ? "pj-muted" : ""
                  }
                >
                  {safeText(worker.experienceYears)
                    ? `${worker.experienceYears} ${t.years}`
                    : t.notProvided}
                </strong>
              </div>
            </div>

            <div className="pj-info-item">
              <Award size={19} className="pj-info-icon" />
              <div className="pj-info-text">
                <span>{t.otherSkills}</span>
                <strong className={!safeText(worker.skills) ? "pj-muted" : ""}>
                  {safeText(worker.skills) || t.notProvided}
                </strong>
              </div>
            </div>

            <div className="pj-info-item">
              <FileText size={19} className="pj-info-icon" />
              <div className="pj-info-text">
                <span>{t.qualifications}</span>
                <strong
                  className={!safeText(worker.qualifications) ? "pj-muted" : ""}
                >
                  {safeText(worker.qualifications) || t.notProvided}
                </strong>
              </div>
            </div>

            <div className="pj-info-item">
              <Briefcase size={19} className="pj-info-icon" />
              <div className="pj-info-text">
                <span>{t.prevExp}</span>
                <strong
                  className={!safeText(worker.workExperience) ? "pj-muted" : ""}
                >
                  {safeText(worker.workExperience) || t.notProvided}
                </strong>
              </div>
            </div>

            <div className="pj-info-item">
              <BarChart3 size={19} className="pj-info-icon" />
              <div className="pj-info-text">
                <span>{t.expectedRate}</span>
                <strong
                  className={!safeText(worker.expectedSalary) ? "pj-muted" : ""}
                >
                  {safeText(worker.expectedSalary) || t.notProvided}
                </strong>
              </div>
            </div>

            <div className="pj-info-item">
              <Calendar size={19} className="pj-info-icon" />
              <div className="pj-info-text">
                <span>{t.availability}</span>
                <strong
                  className={!safeText(worker.availability) ? "pj-muted" : ""}
                >
                  {safeText(worker.availability) || t.notProvided}
                </strong>
              </div>
            </div>

            <div className="pj-info-item">
              <ShieldCheck size={19} className="pj-info-icon" />
              <div className="pj-info-text">
                <span>{t.verifiedDate}</span>
                <strong
                  className={!safeText(worker.verifiedAt) ? "pj-muted" : ""}
                >
                  {formatDate(worker.verifiedAt) || t.notVerifiedYet}
                </strong>
              </div>
            </div>
          </div>
        </section>

        {/* ACCOUNT OVERVIEW */}
        <section className="pj-card">
          <div className="pj-card-header">
            <div className="pj-card-title-group">
              <BarChart3 size={21} className="pj-green-icon" />
              <div>
                <h2>{t.accountOverview}</h2>
                <p>{t.accountOverviewSub}</p>
              </div>
            </div>
          </div>

          <div className="pj-kpi-grid">
            <div className="pj-kpi-card">
              <div className="pj-kpi-icon-circle">
                <CheckCircle2 size={20} />
              </div>
              <div className="pj-kpi-text">
                <strong>{worker.status}</strong>
                <span>{t.accountStatus}</span>
              </div>
            </div>

            <div className="pj-kpi-card">
              <div className="pj-kpi-icon-circle">
                <ShieldCheck size={20} />
              </div>
              <div className="pj-kpi-text">
                <strong>{verificationStatus}</strong>
                <span>{t.verificationStatus}</span>
              </div>
            </div>

            <div className="pj-kpi-card">
              <div className="pj-kpi-icon-circle">
                <Clock size={20} />
              </div>
              <div className="pj-kpi-text">
                <strong>{formatDate(worker.lastActive) || "N/A"}</strong>
                <span>{t.lastActive}</span>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* EDIT PROFILE MODAL */}
      {isEditOpen && (
        <div className="pj-modal-overlay" onClick={closeEditModal}>
          <div
            className="pj-modal-card"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="pj-modal-header">
              <div>
                <h2>{t.modalTitle}</h2>
                <p>{t.modalSub}</p>
              </div>
              <button
                type="button"
                className="pj-modal-close-btn"
                onClick={closeEditModal}
                disabled={saving}
              >
                <X size={20} />
              </button>
            </div>

            <form className="pj-modal-form" onSubmit={handleSave}>
              <div className="pj-form-grid">
                <div className="pj-form-group">
                  <label>{t.fullName}</label>
                  <input
                    name="name"
                    value={formData.name || ""}
                    onChange={handleChange}
                    required
                    disabled={saving}
                  />
                </div>

                <div className="pj-form-group">
                  <label>{t.email}</label>
                  <input
                    type="email"
                    value={formData.email || ""}
                    disabled
                    className="pj-input-disabled"
                  />
                </div>

                <div className="pj-form-group">
                  <label>{t.phoneDigits}</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone || ""}
                    onChange={handleChange}
                    maxLength={10}
                    placeholder="07XXXXXXXX"
                    disabled={saving}
                  />
                  {phoneError && (
                    <span className="pj-field-error">{phoneError}</span>
                  )}
                </div>

                <div className="pj-form-group">
                  <label>{t.district}</label>
                  <select
                    name="location"
                    value={formData.location || ""}
                    onChange={handleChange}
                    disabled={saving}
                  >
                    <option value="">{t.selectDistrict}</option>
                    {SRI_LANKA_DISTRICTS.map((district) => (
                      <option key={district} value={district}>
                        {district}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="pj-form-group">
                  <label>{t.dob}</label>
                  <input
                    type="date"
                    name="dateOfBirth"
                    value={formData.dateOfBirth || ""}
                    onChange={handleChange}
                    disabled={saving}
                  />
                </div>

                <div className="pj-form-group">
                  <label>{t.gender}</label>
                  <select
                    name="gender"
                    value={formData.gender || ""}
                    onChange={handleChange}
                    disabled={saving}
                  >
                    <option value="">{t.selectGender}</option>
                    <option value="Male">{t.male}</option>
                    <option value="Female">{t.female}</option>
                    <option value="Other">{t.other}</option>
                  </select>
                </div>

                <div className="pj-form-group">
                  <label>{t.address}</label>
                  <input
                    name="address"
                    value={formData.address || ""}
                    onChange={handleChange}
                    placeholder={t.addressPlaceholder}
                    disabled={saving}
                  />
                </div>

                <div className="pj-form-group">
                  <label>{t.mainSkill}</label>
                  <select
                    name="skill"
                    value={formData.skill || ""}
                    onChange={handleChange}
                    disabled={saving}
                  >
                    <option value="">{t.selectSkill}</option>
                    {WORKER_SKILLS.map((skill) => (
                      <option key={skill} value={skill}>
                        {skill}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="pj-form-group">
                  <label>{t.expYears}</label>
                  <input
                    type="number"
                    name="experienceYears"
                    value={formData.experienceYears ?? ""}
                    onChange={handleChange}
                    min="0"
                    placeholder={t.expPlaceholder}
                    disabled={saving}
                  />
                </div>

                <div className="pj-form-group">
                  <label>{t.otherSkills}</label>
                  <input
                    name="skills"
                    value={formData.skills || ""}
                    onChange={handleChange}
                    placeholder={t.otherSkillsPlaceholder}
                    disabled={saving}
                  />
                </div>

                <div className="pj-form-group">
                  <label>{t.qualifications}</label>
                  <input
                    name="qualifications"
                    value={formData.qualifications || ""}
                    onChange={handleChange}
                    placeholder={t.qualPlaceholder}
                    disabled={saving}
                  />
                </div>

                <div className="pj-form-group">
                  <label>{t.prevExp}</label>
                  <input
                    name="workExperience"
                    value={formData.workExperience || ""}
                    onChange={handleChange}
                    placeholder={t.prevExpPlaceholder}
                    disabled={saving}
                  />
                </div>

                <div className="pj-form-group">
                  <label>{t.expectedRate}</label>
                  <input
                    name="expectedSalary"
                    value={formData.expectedSalary || ""}
                    onChange={handleChange}
                    placeholder={t.ratePlaceholder}
                    disabled={saving}
                  />
                </div>

                <div className="pj-form-group">
                  <label>{t.availability}</label>
                  <select
                    name="availability"
                    value={formData.availability || ""}
                    onChange={handleChange}
                    disabled={saving}
                  >
                    <option value="">{t.selectAvail}</option>
                    {AVAILABILITY_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {error && (
                <div className="auth-error" role="alert">
                  {error}
                </div>
              )}

              <div className="pj-modal-footer">
                <button
                  type="button"
                  className="pj-btn-cancel"
                  onClick={closeEditModal}
                  disabled={saving}
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="pj-btn-save"
                  disabled={saving}
                >
                  {saving ? t.saving : t.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default WorkerProfile;