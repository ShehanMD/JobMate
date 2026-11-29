
import React, {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  useSearchParams,
} from "react-router-dom";

import {
  AnimatePresence,
  motion,
} from "motion/react";

import {
  Search,
  MapPin,
  Briefcase,
  Phone,
  User,
  ShieldCheck,
  RotateCcw,
  Eye,
  Clock,
  X,
  Wrench,
  Award,
  CalendarDays,
  FileText,
  CheckCircle2,
  XCircle,
  BarChart3,
} from "lucide-react";

import {
  subscribeToApprovedWorkerAds,
  getRemainingDays,
  isWorkerAdExpired,
  recordWorkerAdView,
} from "../services/workerAdService";

import "./SkilledWorkers.css";

// ======================================
// DISTRICTS
// ======================================

const SRI_LANKA_DISTRICTS = [
  "Ampara", "Anuradhapura", "Badulla", "Batticaloa",
  "Colombo", "Galle", "Gampaha", "Hambantota",
  "Jaffna", "Kalutara", "Kandy", "Kegalle",
  "Kilinochchi", "Kurunegala", "Mannar", "Matale",
  "Matara", "Monaragala", "Mullaitivu", "Nuwara Eliya",
  "Polonnaruwa", "Puttalam", "Ratnapura",
  "Trincomalee", "Vavuniya",
];

// ======================================
// SKILLS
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
// HELPER: NORMALIZE SKILL URL
// ======================================

const normalizeWorkerSkill = (value) => {
  if (!value) return "";

  const normalized = String(value)
    .trim()
    .toLowerCase()
    .replace(/[-_]/g, " ")
    .replace(/\s+/g, " ");

  const aliases = {
    electricians: "Electrician",
    electrician: "Electrician",

    plumbers: "Plumber",
    plumber: "Plumber",

    carpenters: "Carpenter",
    carpenter: "Carpenter",

    painters: "Painter",
    painter: "Painter",

    technicians: "Technician",
    technician: "Technician",

    "construction workers": "Construction Worker",
    "construction worker": "Construction Worker",

    masons: "Mason",
    mason: "Mason",

    welders: "Welder",
    welder: "Welder",

    mechanics: "Mechanic",
    mechanic: "Mechanic",

    others: "Other",
    other: "Other",
  };

  return aliases[normalized] || "";
};

// ======================================
// HELPER: DISPLAY VALUE
// ======================================

const displayValue = (value) => {
  if (
    value === undefined ||
    value === null ||
    value === ""
  ) {
    return "Not provided";
  }

  if (Array.isArray(value)) {
    return value.length > 0
      ? value.join(", ")
      : "Not provided";
  }

  return String(value);
};

// ======================================
// HELPER: FORMAT DATE
// ======================================

const formatDate = (value) => {
  if (!value) return "Not provided";

  const date =
    typeof value.toDate === "function"
      ? value.toDate()
      : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not provided";
  }

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

// ======================================
// HELPER: PHONE LINK
// ======================================

const getPhoneLink = (phone) => {
  return `tel:${String(phone || "").replace(/[^\d+]/g, "")}`;
};

// ======================================
// HELPER: VERIFICATION
// ======================================

const isWorkerVerified = (ad) => {
  return (
    ad?.isVerified === true ||
    String(
      ad?.workerProfile?.verificationStatus || ""
    ).toLowerCase() === "verified"
  );
};

// ======================================
// SKILLED WORKERS PAGE
// ======================================

function SkilledWorkers() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [ads, setAds] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [viewError, setViewError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");

  const [selectedSkill, setSelectedSkill] = useState(() =>
    normalizeWorkerSkill(searchParams.get("category"))
  );

  const [selectedDistrict, setSelectedDistrict] = useState("");

  const [selectedAd, setSelectedAd] = useState(null);

  const [dateCheck, setDateCheck] = useState(Date.now());

  // ======================================
  // URL QUERY PARAMETER SYNC
  // ======================================

  useEffect(() => {
    const categoryFromUrl = normalizeWorkerSkill(
      searchParams.get("category")
    );

    setSelectedSkill(categoryFromUrl);
  }, [searchParams]);

  // ======================================
  // FIRESTORE REAL-TIME LISTENER
  // ======================================

  useEffect(() => {
    setLoading(true);

    const unsubscribe = subscribeToApprovedWorkerAds(
      (fetchedAds) => {
        setAds(fetchedAds);
        setLoading(false);
        setError("");
      },

      (err) => {
        console.error(
          "Failed to load worker advertisements:",
          err
        );

        setError(
          "Unable to load skilled services. Please try again later."
        );

        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // ======================================
  // UPDATE EXPIRY CHECK
  // ======================================

  useEffect(() => {
    const interval = setInterval(() => {
      setDateCheck(Date.now());
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  // ======================================
  // FILTER ADVERTISEMENTS
  // ======================================

  const filteredAds = useMemo(() => {
    void dateCheck;

    return ads.filter((ad) => {
      if (
        ad.status !== "Approved" ||
        isWorkerAdExpired(ad)
      ) {
        return false;
      }

      const q = searchTerm.trim().toLowerCase();

      const matchesSearch =
        !q ||
        String(ad.title || "").toLowerCase().includes(q) ||
        String(ad.workerName || "").toLowerCase().includes(q) ||
        String(ad.skill || "").toLowerCase().includes(q) ||
        String(ad.description || "").toLowerCase().includes(q);

      const matchesSkill =
        !selectedSkill ||
        ad.skill === selectedSkill;

      const matchesDistrict =
        !selectedDistrict ||
        ad.district === selectedDistrict;

      return (
        matchesSearch &&
        matchesSkill &&
        matchesDistrict
      );
    });
  }, [
    ads,
    searchTerm,
    selectedSkill,
    selectedDistrict,
    dateCheck,
  ]);

  // ======================================
  // SKILL FILTER + URL UPDATE
  // ======================================

  const handleSkillChange = (skill) => {
    setSelectedSkill(skill);

    setSearchParams((currentParams) => {
      const nextParams = new URLSearchParams(currentParams);

      if (skill) {
        nextParams.set("category", skill);
      } else {
        nextParams.delete("category");
      }

      return nextParams;
    });
  };

  // ======================================
  // RESET FILTERS
  // ======================================

  const handleReset = () => {
    setSearchTerm("");
    setSelectedSkill("");
    setSelectedDistrict("");

    setSearchParams((currentParams) => {
      const nextParams = new URLSearchParams(currentParams);
      nextParams.delete("category");

      return nextParams;
    });
  };

  // ======================================
  // OPEN DETAILS + RECORD VIEW
  // ======================================

  const handleOpenDetails = (ad) => {
    setSelectedAd(ad);
    setViewError("");

    // Firestore transaction prevents duplicate views
    // from the same Firebase UID.
    recordWorkerAdView(ad.id)
      .catch((err) => {
        console.error("VIEW TRACKING ERROR:", {
          code: err?.code,
          message: err?.message,
          error: err,
        });

        setViewError(
          `${err?.code || "unknown"}: ${err?.message || "Unable to update view count."
          }`
        );
      });
  };

  // ======================================
  // CLOSE DETAILS
  // ======================================

  const closeDetails = () => {
    setSelectedAd(null);
    setViewError("");
  };

  // ======================================
  // SELECTED WORKER PROFILE
  // ======================================

  const selectedProfile =
    selectedAd?.workerProfile || {};

  const selectedWorkerVerified =
    isWorkerVerified(selectedAd);

  // ======================================
  // RENDER
  // ======================================

  return (
    <div className="sw-page">

      {/* ==================================
          HERO BANNER
      ================================== */}

      <motion.section
        className="sw-hero"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <motion.div
          className="sw-hero-inner"
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <span className="sw-hero-kicker">
            TRUSTED LOCAL PROFESSIONALS
          </span>

          <h1>
            Find Skilled Workers <br />
            <span>Near You.</span>
          </h1>

          <p>
            Connect directly with electricians, plumbers, masons,
            and technicians across Sri Lanka.
          </p>

          <motion.div
            className="sw-hero-pill"
            key={filteredAds.length}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <Wrench size={15} />

            <span>
              {filteredAds.length} skilled services available
            </span>
          </motion.div>

        </motion.div>
      </motion.section>

      {/* ==================================
          MAIN CONTENT
      ================================== */}

      <div className="sw-container">

        {/* SEARCH AND FILTER */}

        <motion.section
          className="sw-filter-card"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >

          <div className="sw-filter-header">
            <h2>Find Skilled Workers</h2>

            <p>
              Search by service, skill, or district to find the right person.
            </p>
          </div>

          <div className="sw-filter-controls">

            {/* SEARCH */}

            <div className="sw-search-box">
              <Search size={17} className="sw-search-icon" />

              <input
                type="text"
                placeholder="Search service, skill, or worker name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* SKILL */}

            <select
              value={selectedSkill}
              onChange={(e) => handleSkillChange(e.target.value)}
            >
              <option value="">All Skills</option>

              {WORKER_SKILLS.map((skill) => (
                <option key={skill} value={skill}>
                  {skill}
                </option>
              ))}

            </select>

            {/* DISTRICT */}

            <select
              value={selectedDistrict}
              onChange={(e) =>
                setSelectedDistrict(e.target.value)
              }
            >
              <option value="">All Districts</option>

              {SRI_LANKA_DISTRICTS.map((district) => (
                <option key={district} value={district}>
                  {district}
                </option>
              ))}

            </select>

            {/* RESET */}

            <motion.button
              type="button"
              className="sw-reset-btn"
              onClick={handleReset}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.95 }}
            >
              <RotateCcw size={15} />
              <span>Reset</span>
            </motion.button>

          </div>

        </motion.section>

        {/* ==================================
            RESULTS HEADER
        ================================== */}

        <motion.div
          className="sw-results-header"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >

          <div>
            <h2>Available Skilled Services</h2>

            <p>
              Admin-reviewed service advertisements from skilled workers
            </p>
          </div>

          <span className="sw-results-badge">
            {filteredAds.length}{" "}
            {filteredAds.length === 1 ? "Result" : "Results"}
          </span>

        </motion.div>

        {/* ==================================
            LOADING
        ================================== */}

        {loading && (
          <motion.div
            className="sw-empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="jobs-loader" />

            <p>Loading skilled services...</p>
          </motion.div>
        )}

        {/* ==================================
            ERROR
        ================================== */}

        {!loading && error && (
          <motion.div
            className="sw-empty"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <ShieldCheck size={38} />

            <h3>Unable to Load Services</h3>

            <p>{error}</p>
          </motion.div>
        )}

        {/* ==================================
            WORKER CARDS
        ================================== */}

        {!loading && !error && filteredAds.length > 0 && (

          <div className="sw-grid">

            <AnimatePresence mode="popLayout">

              {filteredAds.map((ad, index) => {

                const daysLeft = getRemainingDays(
                  ad.approvedAt,
                  ad.expiresAt
                );

                const verified = isWorkerVerified(ad);

                return (

                  <motion.article
                    key={ad.id}
                    className="sw-card"
                    layout
                    initial={{
                      opacity: 0,
                      y: 25,
                      scale: 0.97,
                    }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      scale: 1,
                    }}
                    exit={{
                      opacity: 0,
                      y: 15,
                      scale: 0.97,
                    }}
                    transition={{
                      duration: 0.4,
                      delay: Math.min(index * 0.07, 0.3),
                    }}
                    whileHover={{
                      y: -6,
                      transition: { duration: 0.2 },
                    }}
                  >

                    {/* CARD TOP */}

                    <div className="sw-card-top">

                      <div className="sw-card-icon">
                        <Briefcase size={20} />
                      </div>

                      <span className="sw-skill-tag">
                        {ad.skill || "Skilled Worker"}
                      </span>

                    </div>

                    {/* TITLE */}

                    <h3 className="sw-card-title">
                      {ad.title}
                    </h3>

                    {/* WORKER NAME + VERIFICATION */}

                    <div className="sw-worker-row">

                      <span className="sw-worker-name">
                        <User size={15} />
                        {ad.workerName || "Skilled Worker"}
                      </span>

                      <span
                        className={`sw-verified-chip ${verified ? "" : "not-verified"
                          }`}
                      >
                        {verified ? (
                          <ShieldCheck size={13} />
                        ) : (
                          <XCircle size={13} />
                        )}

                        {verified ? "Verified" : "Not Verified"}
                      </span>

                    </div>

                    {/* DESCRIPTION */}

                    <p className="sw-card-desc">
                      {ad.description ||
                        "Contact the worker for more service details."}
                    </p>

                    {/* LOCATION AND RATE */}

                    <div className="sw-card-meta">

                      <span>
                        <MapPin size={15} />
                        {ad.district}, Sri Lanka
                      </span>

                      <span className="sw-card-rate">
                        {ad.rate || "Contact for rate"}
                      </span>

                    </div>

                    {/* ACTION BUTTONS */}

                    <div className="sw-card-footer">

                      <a
                        href={getPhoneLink(ad.workerPhone)}
                        className="sw-call-btn"
                      >
                        <Phone size={15} />

                        <span>
                          {ad.workerPhone || "Number unavailable"}
                        </span>
                      </a>

                      <motion.button
                        type="button"
                        className="sw-view-btn"
                        onClick={() => handleOpenDetails(ad)}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <Eye size={15} />
                        <span>Details</span>
                      </motion.button>

                    </div>

                    {/* EXPIRY */}

                    <div className="sw-card-expiry">

                      <Clock size={12} />

                      <span>
                        {daysLeft === 1
                          ? "Valid for 1 more day"
                          : `Valid for ${daysLeft} more days`}
                      </span>

                    </div>

                  </motion.article>

                );

              })}

            </AnimatePresence>

          </div>

        )}

        {/* ==================================
            EMPTY STATE
        ================================== */}

        {!loading && !error && filteredAds.length === 0 && (

          <motion.div
            className="sw-empty"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >

            <Wrench size={38} />

            <h3>No Skilled Workers Found</h3>

            <p>
              {ads.length === 0
                ? "There are currently no approved service advertisements available. Please check back later."
                : "Try changing your search keywords, skill category, or district filter."}
            </p>

            {(searchTerm || selectedSkill || selectedDistrict) && (
              <button
                type="button"
                className="sw-reset-btn primary"
                onClick={handleReset}
              >
                <RotateCcw size={15} />
                Clear Filters
              </button>
            )}

          </motion.div>

        )}

      </div>

      {/* ==================================
          DETAILS MODAL
      ================================== */}

      <AnimatePresence>

        {selectedAd && (

          <motion.div
            className="sw-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeDetails}
          >

            <motion.div
              className="sw-modal"
              initial={{
                opacity: 0,
                scale: 0.94,
                y: 25,
              }}
              animate={{
                opacity: 1,
                scale: 1,
                y: 0,
              }}
              exit={{
                opacity: 0,
                scale: 0.96,
                y: 15,
              }}
              transition={{
                type: "spring",
                stiffness: 250,
                damping: 24,
              }}
              onClick={(e) => e.stopPropagation()}
            >

              {/* MODAL HEADER */}

              <div className="sw-modal-header">

                <div>

                  <span className="sw-skill-tag">
                    {selectedAd.skill}
                  </span>

                  <h2>{selectedAd.title}</h2>

                </div>

                <button
                  type="button"
                  className="sw-modal-close"
                  onClick={closeDetails}
                  aria-label="Close details"
                >
                  <X size={20} />
                </button>

              </div>

              <div className="sw-modal-body">

                {/* ==================================
                    WORKER INFORMATION
                ================================== */}

                <div className="sw-modal-worker-box">

                  <div className="sw-modal-worker-left">

                    <div className="sw-modal-avatar">
                      <User size={22} />
                    </div>

                    <div>

                      <strong>
                        {selectedAd.workerName || "Skilled Worker"}
                      </strong>

                      <span>
                        <MapPin size={13} />
                        {selectedAd.district}, Sri Lanka
                      </span>

                      <span
                        className={`sw-verified-chip ${selectedWorkerVerified
                            ? ""
                            : "not-verified"
                          }`}
                      >
                        {selectedWorkerVerified ? (
                          <ShieldCheck size={13} />
                        ) : (
                          <XCircle size={13} />
                        )}

                        {selectedWorkerVerified
                          ? "Verified Worker"
                          : "Not Verified"}
                      </span>

                    </div>

                  </div>

                  <div className="sw-modal-rate">
                    {selectedAd.rate || "Contact for rate"}
                  </div>

                </div>

                {/* ==================================
                    SERVICE DESCRIPTION
                ================================== */}

                <div className="sw-modal-section">

                  <h4>Service Description</h4>

                  <p>
                    {selectedAd.description ||
                      "No additional description provided. Call the worker directly for details."}
                  </p>

                </div>

                {/* ==================================
                    SERVICE INFORMATION
                ================================== */}

                <div className="sw-modal-section">

                  <h4>Service Information</h4>

                  <p>
                    Skill: {selectedAd.skill || "Not provided"}
                  </p>

                  <p>
                    Location: {selectedAd.district}, Sri Lanka
                  </p>

                  <p>
                    Expected Rate: {displayValue(selectedAd.rate)}
                  </p>

                  <p>
                    Valid for{" "}
                    {getRemainingDays(
                      selectedAd.approvedAt,
                      selectedAd.expiresAt
                    )}{" "}
                    more days
                  </p>

                </div>

                {/* ==================================
                    PROFESSIONAL INFORMATION
                ================================== */}

                <div className="sw-professional-info">

                  <div className="sw-professional-heading">
                    <Briefcase size={19} />

                    <div>
                      <h4>Professional Information</h4>

                      <p>
                        Work experience, qualifications and skills
                      </p>
                    </div>

                  </div>

                  <div className="sw-professional-grid">

                    {/* MAIN SKILL */}

                    <div className="sw-professional-item">

                      <Briefcase size={17} />

                      <div>
                        <span>Main Skill</span>

                        <strong>
                          {displayValue(
                            selectedProfile.skill ||
                            selectedAd.skill
                          )}
                        </strong>
                      </div>

                    </div>

                    {/* EXPERIENCE */}

                    <div className="sw-professional-item">

                      <Clock size={17} />

                      <div>
                        <span>Experience</span>

                        <strong>
                          {selectedProfile.experienceYears !== "" &&
                            selectedProfile.experienceYears !== undefined &&
                            selectedProfile.experienceYears !== null
                            ? `${selectedProfile.experienceYears} years`
                            : "Not provided"}
                        </strong>
                      </div>

                    </div>

                    {/* OTHER SKILLS */}

                    <div className="sw-professional-item">

                      <Award size={17} />

                      <div>
                        <span>Other Skills</span>

                        <strong>
                          {displayValue(selectedProfile.skills)}
                        </strong>
                      </div>

                    </div>

                    {/* QUALIFICATIONS */}

                    <div className="sw-professional-item">

                      <FileText size={17} />

                      <div>
                        <span>Qualifications</span>

                        <strong>
                          {displayValue(
                            selectedProfile.qualifications
                          )}
                        </strong>
                      </div>

                    </div>

                    {/* PREVIOUS EXPERIENCE */}

                    <div className="sw-professional-item">

                      <Briefcase size={17} />

                      <div>
                        <span>Previous Work Experience</span>

                        <strong>
                          {displayValue(
                            selectedProfile.workExperience
                          )}
                        </strong>
                      </div>

                    </div>

                    {/* EXPECTED RATE */}

                    <div className="sw-professional-item">

                      <BarChart3 size={17} />

                      <div>
                        <span>Expected Salary / Rate</span>

                        <strong>
                          {displayValue(
                            selectedProfile.expectedSalary
                          )}
                        </strong>
                      </div>

                    </div>

                    {/* AVAILABILITY */}

                    <div className="sw-professional-item">

                      <CalendarDays size={17} />

                      <div>
                        <span>Availability</span>

                        <strong>
                          {displayValue(
                            selectedProfile.availability
                          )}
                        </strong>
                      </div>

                    </div>

                    {/* VERIFIED DATE */}

                    <div className="sw-professional-item">

                      <ShieldCheck size={17} />

                      <div>
                        <span>Verified Date</span>

                        <strong>
                          {selectedWorkerVerified
                            ? formatDate(selectedProfile.verifiedAt)
                            : "Not verified yet"}
                        </strong>
                      </div>

                    </div>

                  </div>

                  {/* VERIFICATION STATUS */}

                  <div
                    className={`sw-modal-verification ${selectedWorkerVerified
                        ? "verified"
                        : "not-verified"
                      }`}
                  >

                    {selectedWorkerVerified ? (
                      <CheckCircle2 size={18} />
                    ) : (
                      <XCircle size={18} />
                    )}

                    <span>
                      {selectedWorkerVerified
                        ? "This worker has been verified by PattaJobs."
                        : "This worker has not been verified by PattaJobs yet."}
                    </span>

                  </div>

                </div>

                {/* VIEW ERROR */}

                {viewError && (
                  <p className="sw-view-error" role="status">
                    {viewError}
                  </p>
                )}

                {/* ==================================
                    CONTACT
                ================================== */}

                <div className="sw-modal-contact">

                  <a
                    href={getPhoneLink(selectedAd.workerPhone)}
                    className="sw-modal-call-btn"
                  >

                    <Phone size={18} />

                    <span>
                      Call {selectedAd.workerPhone || "Worker"}
                    </span>

                  </a>

                </div>

              </div>

            </motion.div>

          </motion.div>

        )}

      </AnimatePresence>

    </div>
  );
}

export default SkilledWorkers;
