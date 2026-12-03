import React, {
  useMemo,
  useState,
  useEffect,
  useRef,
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
  BriefcaseBusiness,
  Building2,
  Wallet,
  CalendarDays,
  Tag,
  X,
  SlidersHorizontal,
  Clock,
  ArrowRight,
  Sparkles,
  Landmark,
  Briefcase,
  Sprout,
  Shirt,
  Palette,
  Plane,
  ShoppingBag,
  Shield,
  Layers,
  GraduationCap,
  Zap,
  Wrench,
  Utensils,
  HeartPulse,
  Users,
  Ship,
  Factory,
  Laptop,
  Headphones,
  Scale,
  Truck,
  Megaphone,
  FlaskConical,
  HandHeart,
  Dumbbell,
  Radio,
  ChevronDown,
  Check,
} from "lucide-react";

import { usePublicJobs } from "../context/PublicJobsContext";
import { isJobExpired } from "../services/jobService";

import "./JobsPage.css";

// ========================================
// ANIMATION VARIANTS
// ========================================

const pageVariants = {
  hidden: {
    opacity: 0,
  },

  visible: {
    opacity: 1,
    transition: {
      duration: 0.4,
      staggerChildren: 0.08,
    },
  },
};

const fadeUp = {
  hidden: {
    opacity: 0,
    y: 20,
  },

  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: "easeOut",
    },
  },
};

const cardVariants = {
  hidden: {
    opacity: 0,
    y: 20,
  },

  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.35,
      ease: "easeOut",
    },
  },

  exit: {
    opacity: 0,
    y: 10,
    transition: {
      duration: 0.18,
    },
  },
};

const CATEGORY_ICON_MAP = {
  "IT-Sware/DB/QA/Web/Graphics/GIS": Laptop,
  "IT-HWare/Networks/Systems": Wrench,
  "Accounting/Auditing/Finance": Landmark,
  "Banking & Finance/Insurance": Wallet,
  "Sales/Marketing/Merchandising": ShoppingBag,
  "HR/Training": Users,
  "Corporate Management/Analysts": BriefcaseBusiness,
  "Office Admin/Secretary/Receptionist": Briefcase,
  "Civil Eng/Interior Design/Architecture": Building2,
  "IT-Telecoms": Radio,
  "Customer Relations/Public Relations": Headphones,
  "Logistics/Warehouse/Transport": Truck,
  "Eng-Mech/Auto/Elec": Zap,
  "Manufacturing/Operations": Factory,
  "Media/Advert/Communication": Megaphone,
  "Hotel/Restaurant/Hospitality": Utensils,
  "Travel/Tourism": Plane,
  "Sports/Fitness/Recreation": Dumbbell,
  "Medical/Nursing/Healthcare": HeartPulse,
  "Legal/Law": Scale,
  "Supervision/Quality Control": Layers,
  "Apparel/Clothing": Shirt,
  "Ticketing/Airline/Marine": Plane,
  "Education": GraduationCap,
  "R&D/Science/Research": FlaskConical,
  "Agriculture/Dairy/Environment": Sprout,
  "Security": Shield,
  "Fashion/Design/Beauty": Palette,
  "International Development": HandHeart,
  "KPO/BPO": Headphones,
  "Imports/Exports": Ship,
};

const JOB_CATEGORIES = Object.keys(CATEGORY_ICON_MAP);

const clean = (v) =>
  String(v || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

const isMatch = (a, b) =>
  clean(a) === clean(b) ||
  clean(b).split(" ").some((w) => w.length > 2 && clean(a).includes(w));

function getCategoryIcon(categoryName) {
  const key = JOB_CATEGORIES.find((k) => isMatch(categoryName, k));
  return key ? CATEGORY_ICON_MAP[key] : Briefcase;
}

// ========================================
// JOB TYPES
// Must match CreateJob.jsx
// ========================================

const JOB_TYPES = [
  "Full-time",
  "Part-time",
  "Internship",
  "Contract",
  "Freelance",
];

// ========================================
// DATE HELPER
// ========================================

function getDate(value) {
  if (!value) return null;

  let date;

  if (typeof value.toDate === "function") {
    date = value.toDate();
  } else if (value instanceof Date) {
    date = value;
  } else if (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    const [year, month, day] = value.split("-").map(Number);

    date = new Date(year, month - 1, day);
  } else {
    date = new Date(value);
  }

  return Number.isNaN(date.getTime())
    ? null
    : date;
}

// ========================================
// FORMAT DEADLINE
// ========================================

function formatDate(value) {
  const date = getDate(value);

  if (!date) return "Not specified";

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

// ========================================
// FORMAT POSTED TIME
// ========================================

function formatPostedAgo(value) {
  const date = getDate(value);

  if (!date) return "Recently posted";

  const difference = Math.max(
    0,
    Date.now() - date.getTime()
  );

  const minutes = Math.floor(
    difference / (1000 * 60)
  );

  const hours = Math.floor(minutes / 60);

  const days = Math.floor(hours / 24);

  if (minutes < 1) return "Just now";

  if (minutes < 60) {
    return `Posted ${minutes} min ago`;
  }

  if (hours < 24) {
    return `Posted ${hours} ${hours === 1 ? "hour" : "hours"} ago`;
  }

  if (days < 7) {
    return `Posted ${days} ${days === 1 ? "day" : "days"} ago`;
  }

  if (days < 30) {
    const weeks = Math.floor(days / 7);

    return `Posted ${weeks} ${weeks === 1 ? "week" : "weeks"} ago`;
  }

  return `Posted ${formatDate(value)}`;
}

// ========================================
// GET VALID URL FILTER
// ========================================

function getValidJobType(value) {
  if (!value) return "All";

  const matchedType = JOB_TYPES.find(
    (type) => type.toLowerCase() === value.toLowerCase()
  );

  return matchedType || "All";
}

function getValidJobCategory(value) {
  if (!value) return "All";

  const matchedCategory = JOB_CATEGORIES.find(
    (category) => category.toLowerCase() === value.toLowerCase()
  );

  return matchedCategory || "All";
}

// ========================================
// COMPANY LOGO
// ========================================

function CompanyLogo({ job }) {
  const [imageError, setImageError] = useState(false);

  const logo =
    job.companyLogo ||
    job.logo ||
    job.companyImage ||
    "";

  if (logo && !imageError) {
    return (
      <img
        src={logo}
        alt={`${job.company || "Company"} logo`}
        className="public-job-logo-image"
        onError={() => setImageError(true)}
      />
    );
  }

  const CategoryIcon = getCategoryIcon(job.category);
  return <CategoryIcon size={21} strokeWidth={1.9} />;
}

// ========================================
// JOB CARD
// ========================================

function JobCard({ job, onViewDetails }) {
  return (
    <motion.article
      className="public-job-card"
      variants={cardVariants}
      layout
      whileHover={{
        y: -6,
        transition: { duration: 0.2 },
      }}
    >

      <div className="public-job-card-main">

        <div className="public-job-company-icon">
          <CompanyLogo job={job} />
        </div>

        <div className="public-job-card-heading">

          <div className="public-job-title-row">

            <h3>
              {job.title || "Untitled Job"}
            </h3>

            <span className="public-job-category">
              {job.category || "Other"}
            </span>

          </div>

          <div className="public-job-company-row">

            <span className="public-job-company">
              <Building2 size={14} />

              {job.company || "Company not specified"}
            </span>

            <span className="public-job-posted">
              <Clock size={12} />

              {formatPostedAgo(job.createdAt)}
            </span>

          </div>

        </div>

      </div>

      <div className="public-job-info">

        <span title="Location">
          <MapPin size={15} />

          {job.location || "Location not specified"}
        </span>

        <span title="Job Type">
          <BriefcaseBusiness size={15} />

          {job.type || "Not specified"}
        </span>

        <span title="Salary">
          <Wallet size={15} />

          {job.salary || "Negotiable"}
        </span>

      </div>

      <div className="public-job-card-footer">

        <div className="public-job-deadline">

          <CalendarDays size={15} />

          <span>
            Deadline: {formatDate(job.deadline)}
          </span>

        </div>

        <motion.button
          type="button"
          className="public-job-view-btn"
          onClick={() => onViewDetails(job)}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
        >
          <span>View Details</span>

          <ArrowRight size={15} />
        </motion.button>

      </div>

    </motion.article>
  );
}

// ========================================
// MULTI-SELECT DROPDOWN WITH TICKS
// ========================================

function MultiSelectDropdown({
  label,
  options,
  selected,
  onChange,
}) {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleOption = (option) => {
    if (selected.includes(option)) {
      onChange(selected.filter((item) => item !== option));
    } else {
      onChange([...selected, option]);
    }
  };

  const buttonText =
    selected.length === 0
      ? label
      : selected.length === 1
      ? selected[0]
      : `${selected.length} Selected`;

  return (
    <div className="jobs-multiselect" ref={dropdownRef}>
      <button
        type="button"
        className={`jobs-multiselect-trigger ${open ? "is-open" : ""} ${
          selected.length > 0 ? "has-selection" : ""
        }`}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span className="jobs-multiselect-text">{buttonText}</span>
        <ChevronDown size={15} className="jobs-multiselect-arrow" />
      </button>

      {open && (
        <div className="jobs-multiselect-menu">
          {selected.length > 0 && (
            <button
              type="button"
              className="jobs-multiselect-clear"
              onClick={() => onChange([])}
            >
              Clear selection ({selected.length})
            </button>
          )}

          <div className="jobs-multiselect-list">
            {options.map((option) => {
              const isChecked = selected.includes(option);
              return (
                <button
                  type="button"
                  key={option}
                  className={`jobs-multiselect-option ${
                    isChecked ? "is-checked" : ""
                  }`}
                  onClick={() => toggleOption(option)}
                >
                  <span className="jobs-multiselect-box">
                    {isChecked && <Check size={12} strokeWidth={3} />}
                  </span>
                  <span className="jobs-multiselect-label">{option}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// ========================================
// JOBS PAGE
// ========================================

function JobsPage() {
  const { jobs, loading, error } = usePublicJobs();

  const [searchParams, setSearchParams] = useSearchParams();

  // ========================================
  // FILTER STATES
  // Initialize from URL parameters
  // ========================================

  const [searchTerm, setSearchTerm] = useState("");

  const [categoryFilter, setCategoryFilter] = useState(() => {
    const val = getValidJobCategory(searchParams.get("category"));
    return val !== "All" ? [val] : [];
  });

  const [typeFilter, setTypeFilter] = useState(() => {
    const val = getValidJobType(searchParams.get("type"));
    return val !== "All" ? [val] : [];
  });

  const [locationFilter, setLocationFilter] = useState([]);

  const [selectedJob, setSelectedJob] = useState(null);
  const [dateCheck, setDateCheck] = useState(Date.now());

  // ========================================
  // SYNC FILTERS WITH URL
  // Supports direct links and browser navigation
  // ========================================

  useEffect(() => {
    const urlType = getValidJobType(searchParams.get("type"));
    const urlCategory = getValidJobCategory(searchParams.get("category"));

    if (urlType !== "All") setTypeFilter([urlType]);
    if (urlCategory !== "All") setCategoryFilter([urlCategory]);
  }, [searchParams]);

  const handleCategoryChange = (newValues) => {
    setCategoryFilter(newValues);
    const params = new URLSearchParams(searchParams);
    if (newValues.length === 1) params.set("category", newValues[0]);
    else params.delete("category");
    setSearchParams(params, { replace: true });
  };

  const handleTypeChange = (newValues) => {
    setTypeFilter(newValues);
    const params = new URLSearchParams(searchParams);
    if (newValues.length === 1) params.set("type", newValues[0]);
    else params.delete("type");
    setSearchParams(params, { replace: true });
  };

  // ========================================
  // DEADLINE REFRESH
  // ========================================

  useEffect(() => {
    const interval = setInterval(() => {
      setDateCheck(Date.now());
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  // ========================================
  // AVAILABLE LOCATIONS
  // ========================================

  const locations = useMemo(() => {
    return [
      ...new Set(
        jobs
          .map((job) => job.location)
          .filter(Boolean)
      ),
    ].sort();
  }, [jobs]);

  // ========================================
  // FILTER JOBS
  // ========================================

  const filteredJobs = useMemo(() => {
    void dateCheck;

    return jobs.filter((job) => {

      // Only active and non-expired jobs.
      if (
        job.status !== "Active" ||
        isJobExpired(job)
      ) {
        return false;
      }

      const search = searchTerm
        .trim()
        .toLowerCase();

      const matchesSearch =
        String(job.title || "")
          .toLowerCase()
          .includes(search) ||

        String(job.company || "")
          .toLowerCase()
          .includes(search) ||

        String(job.location || "")
          .toLowerCase()
          .includes(search);

      const matchesCategory =
        !categoryFilter.length ||
        categoryFilter.some((c) => isMatch(job.category, c));

      const matchesType =
        !typeFilter.length ||
        typeFilter.some((t) => clean(job.type) === clean(t));

      const matchesLocation =
        !locationFilter.length ||
        locationFilter.some((l) => clean(job.location) === clean(l));

      return (
        matchesSearch &&
        matchesCategory &&
        matchesType &&
        matchesLocation
      );
    });

  }, [
    jobs,
    searchTerm,
    categoryFilter,
    typeFilter,
    locationFilter,
    dateCheck,
  ]);

  // ========================================
  // RESET FILTERS
  // ========================================

  const handleResetFilters = () => {
    setSearchTerm("");
    setCategoryFilter([]);
    setTypeFilter([]);
    setLocationFilter([]);
    setSearchParams({}, { replace: true });
  };

  const hasActiveFilters =
    searchTerm.trim() !== "" ||
    categoryFilter.length > 0 ||
    typeFilter.length > 0 ||
    locationFilter.length > 0;

  // ========================================
  // OPEN JOB DETAILS
  // ========================================

  const handleViewDetails = (job) => {
    setSelectedJob(job);
  };

  // ========================================
  // CLOSE JOB DETAILS
  // ========================================

  const closeJobDetails = () => {
    setSelectedJob(null);
  };

  // ========================================
  // RENDER
  // ========================================

  return (
    <motion.main
      className="public-jobs-page"
      variants={pageVariants}
      initial="hidden"
      animate="visible"
    >

      {/* ==================================
          HERO SECTION
      ================================== */}

      <motion.section
        className="jobs-hero"
        variants={fadeUp}
      >

        <div className="jobs-hero-content">

          <span className="jobs-hero-label">
            <Sparkles size={14} />

            FIND YOUR NEXT OPPORTUNITY
          </span>

          <h1>
            Find the Job That

            <br />

            <span>Moves You Forward.</span>
          </h1>

          <p>
            Explore opportunities, discover your potential,
            and take the next step in your career with PattaJobs.
          </p>

          <motion.div
            className="jobs-hero-count"
            key={filteredJobs.length}
            initial={{
              opacity: 0,
              scale: 0.92,
            }}
            animate={{
              opacity: 1,
              scale: 1,
            }}
            whileHover={{ scale: 1.04 }}
          >

            <BriefcaseBusiness size={18} />

            <span>
              {filteredJobs.length} job opportunities available
            </span>

          </motion.div>

        </div>

        <div className="jobs-hero-decoration">
          <div className="jobs-hero-circle circle-one" />
          <div className="jobs-hero-circle circle-two" />
          <div className="jobs-hero-circle circle-three" />
        </div>

      </motion.section>

      {/* ==================================
          MAIN CONTENT
      ================================== */}

      <section className="jobs-main-container">

        {/* ==================================
            SEARCH AND FILTERS
        ================================== */}

        <motion.div
          className="jobs-filter-card"
          variants={fadeUp}
          initial="hidden"
          animate="visible"
        >

          <div className="jobs-filter-heading">

            <div>
              <span className="jobs-filter-eyebrow">
                JOB SEARCH
              </span>

              <h2>Find Opportunities</h2>

              <p>
                Search and filter jobs to find your perfect match.
              </p>
            </div>

            <div className="jobs-filter-heading-icon">
              <SlidersHorizontal size={22} />
            </div>

          </div>

          <div className="jobs-filter-controls">

            {/* SEARCH */}

            <div className="jobs-search-box">

              <Search size={19} />

              <input
                type="text"
                placeholder="Search job title or company..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />

            </div>

            {/* CATEGORY */}
            <MultiSelectDropdown
              label="All Categories"
              options={JOB_CATEGORIES}
              selected={categoryFilter}
              onChange={handleCategoryChange}
            />

            {/* JOB TYPE */}
            <MultiSelectDropdown
              label="All Job Types"
              options={JOB_TYPES}
              selected={typeFilter}
              onChange={handleTypeChange}
            />

            {/* LOCATION */}
            <MultiSelectDropdown
              label="All Districts"
              options={locations}
              selected={locationFilter}
              onChange={setLocationFilter}
            />

            {/* RESET */}

            <motion.button
              type="button"
              className="jobs-reset-btn"
              onClick={handleResetFilters}
              disabled={!hasActiveFilters}
              whileHover={
                hasActiveFilters
                  ? { scale: 1.04 }
                  : {}
              }
              whileTap={
                hasActiveFilters
                  ? { scale: 0.96 }
                  : {}
              }
            >

              <X size={15} />

              Reset

            </motion.button>

          </div>

          {/* ACTIVE FILTERS */}

          {hasActiveFilters && (

            <div className="jobs-active-filters">

              <span>
                Active filters:
              </span>

              {categoryFilter.map((cat) => (
                <span key={cat} className="jobs-filter-tag">
                  {cat}
                </span>
              ))}

              {typeFilter.map((type) => (
                <span key={type} className="jobs-filter-tag">
                  {type}
                </span>
              ))}

              {locationFilter.map((loc) => (
                <span key={loc} className="jobs-filter-tag">
                  {loc}
                </span>
              ))}

              {searchTerm.trim() && (
                <span className="jobs-filter-tag">
                  {searchTerm.trim()}
                </span>
              )}

            </div>

          )}

        </motion.div>

        {/* ==================================
            RESULTS HEADER
        ================================== */}

        <motion.div
          className="jobs-results-header"
          variants={fadeUp}
        >

          <div>

            <span className="jobs-results-eyebrow">
              CAREER OPPORTUNITIES
            </span>

            <h2>Latest Job Opportunities</h2>

            <p>
              Explore available vacancies from our platform.
            </p>

          </div>

          <motion.span
            className="jobs-results-count"
            key={filteredJobs.length}
            initial={{
              opacity: 0,
              scale: 0.8,
            }}
            animate={{
              opacity: 1,
              scale: 1,
            }}
          >

            {filteredJobs.length}

            <span>
              {filteredJobs.length === 1
                ? "Result"
                : "Results"}
            </span>

          </motion.span>

        </motion.div>

        <div className="jobs-content-layout">
          <div className="jobs-list-column">

            {/* ==================================
                LOADING
            ================================== */}

            {loading && (

              <motion.div
                className="jobs-message"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >

                <div className="jobs-loader" />

                <p>Loading available jobs...</p>

              </motion.div>

            )}

            {/* ==================================
                ERROR
            ================================== */}

            {!loading && error && (

              <motion.div
                className="jobs-message jobs-error"
                initial={{
                  opacity: 0,
                  y: 15,
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                }}
              >

                <BriefcaseBusiness size={32} />

                <h3>Unable to Load Jobs</h3>

                <p>{error}</p>

              </motion.div>

            )}

            {/* ==================================
                JOB CARDS
            ================================== */}

            {!loading &&
              !error &&
              filteredJobs.length > 0 && (

                <motion.div
                  className="public-jobs-grid"
                  variants={pageVariants}
                  initial="hidden"
                  animate="visible"
                >

                  <AnimatePresence mode="popLayout">

                    {filteredJobs.map((job) => (

                      <JobCard
                        key={job.id}
                        job={job}
                        onViewDetails={handleViewDetails}
                      />

                    ))}

                  </AnimatePresence>

                </motion.div>

              )}

            {/* ==================================
                EMPTY STATE
            ================================== */}

            {!loading &&
              !error &&
              filteredJobs.length === 0 && (

                <motion.div
                  className="jobs-empty-state"
                  initial={{
                    opacity: 0,
                    y: 20,
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                >

                  <div className="jobs-empty-icon">
                    <BriefcaseBusiness size={38} />
                  </div>

                  <h3>No Jobs Found</h3>

                  <p>
                    {jobs.length === 0
                      ? "There are currently no job opportunities available."
                      : "No jobs match your search. Try changing your filters."}
                  </p>

                  {hasActiveFilters && (

                    <button
                      type="button"
                      onClick={handleResetFilters}
                    >
                      Clear Filters
                    </button>

                  )}

                </motion.div>

              )}

          </div>

          <aside className="jobs-ad-sidebar" aria-label="Advertisement">
            <div className="jobs-ad-banner">
              <span className="jobs-ad-badge">SPONSORED</span>
              <div className="jobs-ad-slot">
                <p className="jobs-ad-title">Advertise on PattaJobs</p>
                <p className="jobs-ad-sub">
                  Reach thousands of job seekers &amp; skilled workers across Sri Lanka.
                </p>
                <span className="jobs-ad-size">300 × 600 Ad Space</span>
              </div>
            </div>
          </aside>
        </div>

      </section>

      {/* ==================================
          JOB DETAILS MODAL
      ================================== */}

      <AnimatePresence>

        {selectedJob && (

          <motion.div
            className="public-job-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeJobDetails}
          >

            <motion.div
              className="public-job-modal"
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
                stiffness: 260,
                damping: 25,
              }}
              onClick={(e) => e.stopPropagation()}
            >

              {/* MODAL HEADER */}

              <div className="public-job-modal-header">

                <div>

                  <span className="public-job-modal-label">
                    JOB OPPORTUNITY
                  </span>

                  <h2>
                    {selectedJob.title || "Untitled Job"}
                  </h2>

                  <p>
                    <Building2 size={15} />

                    {selectedJob.company || "Company not specified"}
                  </p>

                </div>

                <button
                  type="button"
                  onClick={closeJobDetails}
                  aria-label="Close job details"
                >
                  <X size={21} />
                </button>

              </div>

              {/* JOB DETAILS IMAGE */}

              {(selectedJob.imageUrl || selectedJob.detailsImageUrl) && (
                <div className="public-job-detail-image">
                  <img
                    src={
                      selectedJob.imageUrl ||
                      selectedJob.detailsImageUrl
                    }
                    alt={`${selectedJob.title || "Job"} details`}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                </div>
              )}

              {/* MODAL CONTENT */}

              <div className="public-job-modal-content">

                <div className="public-job-detail-grid">

                  <div>
                    <span>
                      <MapPin size={15} />
                      Location
                    </span>

                    <strong>
                      {selectedJob.location || "Not specified"}
                    </strong>
                  </div>

                  <div>
                    <span>
                      <BriefcaseBusiness size={15} />
                      Job Type
                    </span>

                    <strong>
                      {selectedJob.type || "Not specified"}
                    </strong>
                  </div>

                  <div>
                    <span>
                      <Tag size={15} />
                      Category
                    </span>

                    <strong>
                      {selectedJob.category || "Other"}
                    </strong>
                  </div>

                  <div>
                    <span>
                      <Wallet size={15} />
                      Salary
                    </span>

                    <strong>
                      {selectedJob.salary || "Negotiable"}
                    </strong>
                  </div>

                  <div>
                    <span>
                      <CalendarDays size={15} />
                      Application Deadline
                    </span>

                    <strong>
                      {formatDate(selectedJob.deadline)}
                    </strong>
                  </div>

                  <div>
                    <span>
                      <Clock size={15} />
                      Posted
                    </span>

                    <strong>
                      {formatPostedAgo(selectedJob.createdAt)}
                    </strong>
                  </div>

                </div>

                {/* DESCRIPTION */}

                <div className="public-job-detail-section">

                  <h3>Job Description</h3>

                  <p>
                    {selectedJob.description ||
                      "No description provided."}
                  </p>

                </div>

                {/* REQUIREMENTS */}

                <div className="public-job-detail-section">

                  <h3>Requirements</h3>

                  <p>
                    {selectedJob.requirements ||
                      "No requirements specified."}
                  </p>

                </div>

              </div>

              {/* MODAL FOOTER */}

              <div className="public-job-modal-footer">

                <button
                  type="button"
                  className="public-job-modal-close"
                  onClick={closeJobDetails}
                >
                  Close
                </button>

              </div>

            </motion.div>

          </motion.div>

        )}

      </AnimatePresence>

    </motion.main>
  );
}

export default JobsPage;