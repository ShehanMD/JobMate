
import React, {
  useMemo,
  useState,
  useEffect,
  useRef,
} from "react";

import {
  useSearchParams,
  useNavigate,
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

// ========================================
// CATEGORY ICON MAP
// ========================================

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

// ========================================
// NORMALIZE TEXT
// ========================================

const clean = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const isMatch = (a, b) =>
  clean(a) === clean(b) ||
  clean(b)
    .split(" ")
    .some(
      (word) =>
        word.length > 2 &&
        clean(a).includes(word)
    );

// ========================================
// CATEGORY ICON
// ========================================

function getCategoryIcon(categoryName) {
  const key = JOB_CATEGORIES.find(
    (category) => isMatch(categoryName, category)
  );

  return key
    ? CATEGORY_ICON_MAP[key]
    : Briefcase;
}

// ========================================
// JOB TYPES
// ========================================

const JOB_TYPES = [
  "Full-time",
  "Part-time",
  "Internship",
  "Contract",
  "Freelance",
  "Government",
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
    const [year, month, day] = value
      .split("-")
      .map(Number);

    date = new Date(year, month - 1, day);

  } else {
    date = new Date(value);
  }

  return Number.isNaN(date.getTime())
    ? null
    : date;
}

// ========================================
// FORMAT DATE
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
    return `Posted ${hours} ${
      hours === 1 ? "hour" : "hours"
    } ago`;
  }

  if (days < 7) {
    return `Posted ${days} ${
      days === 1 ? "day" : "days"
    } ago`;
  }

  if (days < 30) {
    const weeks = Math.floor(days / 7);

    return `Posted ${weeks} ${
      weeks === 1 ? "week" : "weeks"
    } ago`;
  }

  return `Posted ${formatDate(value)}`;
}

// ========================================
// GET VALID URL FILTER
// ========================================

function getValidJobType(value) {
  if (!value) return "All";

  const matchedType = JOB_TYPES.find(
    (type) =>
      type.toLowerCase() === value.toLowerCase()
  );

  return matchedType || "All";
}

function getValidJobCategory(value) {
  if (!value) return "All";

  const matchedCategory = JOB_CATEGORIES.find(
    (category) =>
      category.toLowerCase() === value.toLowerCase()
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

  return (
    <CategoryIcon
      size={21}
      strokeWidth={1.9}
    />
  );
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
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener(
      "mousedown",
      handleClickOutside
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
    };
  }, []);

  const toggleOption = (option) => {
    if (selected.includes(option)) {
      onChange(
        selected.filter(
          (item) => item !== option
        )
      );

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
    <div
      className="jobs-multiselect"
      ref={dropdownRef}
    >

      <button
        type="button"
        className={`jobs-multiselect-trigger ${
          open ? "is-open" : ""
        } ${
          selected.length > 0 ? "has-selection" : ""
        }`}
        onClick={() => setOpen((previous) => !previous)}
      >

        <span className="jobs-multiselect-text">
          {buttonText}
        </span>

        <ChevronDown
          size={15}
          className="jobs-multiselect-arrow"
        />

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
                    {isChecked && (
                      <Check
                        size={12}
                        strokeWidth={3}
                      />
                    )}
                  </span>

                  <span className="jobs-multiselect-label">
                    {option}
                  </span>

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

  const navigate = useNavigate();

  const [searchParams, setSearchParams] =
    useSearchParams();

  // ========================================
  // FILTER STATES
  // ========================================

  const [searchTerm, setSearchTerm] = useState("");

  const [categoryFilter, setCategoryFilter] =
    useState(() => {
      const value = getValidJobCategory(
        searchParams.get("category")
      );

      return value !== "All" ? [value] : [];
    });

  const [typeFilter, setTypeFilter] =
    useState(() => {
      const value = getValidJobType(
        searchParams.get("type")
      );

      return value !== "All" ? [value] : [];
    });

  const [locationFilter, setLocationFilter] = useState([]);

  const [dateCheck, setDateCheck] = useState(Date.now());

  // ========================================
  // SYNC FILTERS WITH URL
  // ========================================

  useEffect(() => {
    const urlType = getValidJobType(
      searchParams.get("type")
    );

    const urlCategory = getValidJobCategory(
      searchParams.get("category")
    );

    setTypeFilter(
      urlType !== "All" ? [urlType] : []
    );

    setCategoryFilter(
      urlCategory !== "All" ? [urlCategory] : []
    );
  }, [searchParams]);

  // ========================================
  // HANDLE CATEGORY CHANGE
  // ========================================

  const handleCategoryChange = (newValues) => {
    setCategoryFilter(newValues);

    const params = new URLSearchParams(searchParams);

    if (newValues.length === 1) {
      params.set("category", newValues[0]);
    } else {
      params.delete("category");
    }

    setSearchParams(params, {
      replace: true,
    });
  };

  // ========================================
  // HANDLE JOB TYPE CHANGE
  // ========================================

  const handleTypeChange = (newValues) => {
    setTypeFilter(newValues);

    const params = new URLSearchParams(searchParams);

    if (newValues.length === 1) {
      params.set("type", newValues[0]);
    } else {
      params.delete("type");
    }

    setSearchParams(params, {
      replace: true,
    });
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

      // Include SEO keywords in public search.
      const keywordText = Array.isArray(job.keywords)
        ? job.keywords.join(" ")
        : String(job.keywords || "");

      const searchableFields = [
        job.title,
        job.company,
        job.location,
        job.category,
        job.description,
        job.requirements,
        keywordText,
      ];

      const matchesSearch =
        !search ||
        searchableFields.some((field) =>
          String(field || "")
            .toLowerCase()
            .includes(search)
        );

      const matchesCategory =
        !categoryFilter.length ||
        categoryFilter.some((category) =>
          isMatch(job.category, category)
        );

      const matchesType =
        !typeFilter.length ||
        typeFilter.some(
          (type) => clean(job.type) === clean(type)
        );

      const matchesLocation =
        !locationFilter.length ||
        locationFilter.some(
          (location) =>
            clean(job.location) === clean(location)
        );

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

    setSearchParams({}, {
      replace: true,
    });
  };

  const hasActiveFilters =
    searchTerm.trim() !== "" ||
    categoryFilter.length > 0 ||
    typeFilter.length > 0 ||
    locationFilter.length > 0;

  // ========================================
  // OPEN INDIVIDUAL JOB DETAILS PAGE
  // ========================================

  const handleViewDetails = (job) => {
    if (!job?.id) {
      console.error("Job ID is missing:", job);
      return;
    }

    navigate(`/jobs/${job.id}`);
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
                placeholder="Search jobs, company, district or keywords..."
                value={searchTerm}
                onChange={(event) =>
                  setSearchTerm(event.target.value)
                }
                aria-label="Search jobs"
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

              {categoryFilter.map((category) => (
                <span
                  key={category}
                  className="jobs-filter-tag"
                >
                  {category}
                </span>
              ))}

              {typeFilter.map((type) => (
                <span
                  key={type}
                  className="jobs-filter-tag"
                >
                  {type}
                </span>
              ))}

              {locationFilter.map((location) => (
                <span
                  key={location}
                  className="jobs-filter-tag"
                >
                  {location}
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

        {/* ==================================
            JOBS CONTENT
        ================================== */}

        <div className="jobs-content-layout">

          <div className="jobs-list-column">

            {/* LOADING */}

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

            {/* ERROR */}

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

            {/* JOB CARDS */}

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

            {/* EMPTY STATE */}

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

          {/* ADVERTISEMENT SIDEBAR */}

          <aside
            className="jobs-ad-sidebar"
            aria-label="Advertisement"
          >

            <div className="jobs-ad-banner">

              <span className="jobs-ad-badge">
                SPONSORED
              </span>

              <div className="jobs-ad-slot">

                <p className="jobs-ad-title">
                  Advertise on PattaJobs
                </p>

                <p className="jobs-ad-sub">
                  Reach thousands of job seekers &amp; skilled workers across Sri Lanka.
                </p>

                <span className="jobs-ad-size">
                  300 × 600 Ad Space
                </span>

              </div>

            </div>

          </aside>

        </div>

      </section>

    </motion.main>
  );
}

export default JobsPage;
