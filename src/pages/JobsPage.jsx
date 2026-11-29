
import React, { useMemo, useState, useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useSearchParams } from "react-router-dom";
import React, {
  useMemo,
  useState,
  useEffect,
} from "react";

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
// FILTER OPTIONS
// ========================================

const JOB_CATEGORIES = [
  "IT & Software",
  "Finance",
  "Marketing",
  "Sales",
  "Design",
  "Customer Service",
  "Other",
];

const JOB_TYPES = [
  "Full-time",
  "Part-time",
  "Internship",
  "Permanent",
  "Temporary",
  "On-contract",
  "Contract",
  "Freelance",
  "Remote",
];

// ========================================
// URL TYPE MAPPING
// ========================================

const URL_TYPE_MAP = {
  internship: "Internship",
  permanent: "Permanent",
  temporary: "Temporary",
  "on-contract": "On-contract",
};

// ========================================
// JOB TYPE MATCHING
// ========================================

function normalizeJobType(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, "-");
}

function matchesJobType(jobType, selectedType) {
  if (selectedType === "All") return true;

  const actualType = normalizeJobType(jobType);
  const filterType = normalizeJobType(selectedType);

  // Support old jobs saved as "Contract"
  // under the new "On-contract" filter.
  if (filterType === "on-contract") {
    return (
      actualType === "on-contract" ||
      actualType === "contract"
    );
  }

  return actualType === filterType;
}

// ========================================
// DATE FORMAT
// DATE HELPER
// ========================================

function getDate(value) {
  if (!value) return null;

  let date;

  const date = new Date(`${value}T00:00:00`);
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

  return <Building2 size={25} strokeWidth={1.9} />;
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

      {/* ==================================
          JOB MAIN INFORMATION
      ================================== */}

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


      {/* ==================================
          JOB INFORMATION
      ================================== */}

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


      {/* ==================================
          DESCRIPTION
      ================================== */}

      <p className="public-job-description">
        {job.description || "Contact the company for more information."}
      </p>


      {/* ==================================
          CARD FOOTER
      ================================== */}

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
// JOBS PAGE
// ========================================

function JobsPage() {
  const { jobs, loading, error } = usePublicJobs();

  const [searchParams, setSearchParams] = useSearchParams();

  const typeParam = searchParams.get("type") || "";

  const [searchTerm, setSearchTerm] = useState("");

  const [categoryFilter, setCategoryFilter] = useState("All");

  const [typeFilter, setTypeFilter] = useState("All");

  const [locationFilter, setLocationFilter] = useState("All");

  const [selectedJob, setSelectedJob] = useState(null);

  // ========================================
  // SYNC NAVBAR URL WITH JOB TYPE FILTER
  // ========================================

  useEffect(() => {
    const normalizedType = typeParam.trim().toLowerCase();

    const matchedType =
      URL_TYPE_MAP[normalizedType] || "All";

    setTypeFilter(matchedType);
  }, [typeParam]);

  // ========================================
  // REFRESH DEADLINE CHECK
  // ========================================

  const [dateCheck, setDateCheck] = useState(Date.now());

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
        categoryFilter === "All" ||
        job.category === categoryFilter;

      const matchesType = matchesJobType(
        job.type,
        typeFilter
      );

      const matchesLocation =
        locationFilter === "All" ||
        job.location === locationFilter;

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
    setCategoryFilter("All");
    setTypeFilter("All");
    setLocationFilter("All");

    setSearchParams((previousParams) => {
      const nextParams = new URLSearchParams(previousParams);
      nextParams.delete("type");
      return nextParams;
    });
  };

  const hasActiveFilters =
    searchTerm.trim() !== "" ||
    categoryFilter !== "All" ||
    typeFilter !== "All" ||
    locationFilter !== "All";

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
        <motion.div
          className="jobs-hero-content"
          variants={pageVariants}
        >
          <motion.span
            className="jobs-hero-label"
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

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
            >

              <option value="All">All Categories</option>

              {JOB_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}

            </select>


            {/* JOB TYPE */}

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              aria-label="Filter by job type"
            >

              <option value="All">All Job Types</option>

              {JOB_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}

            </select>


            {/* LOCATION */}

            <select
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              aria-label="Filter by district"
            >

              <option value="All">All Districts</option>

              {locations.map((location) => (
                <option key={location} value={location}>
                  {location}
                </option>
              ))}

            </select>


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

              {categoryFilter !== "All" && (
                <span className="jobs-filter-tag">
                  {categoryFilter}
                </span>
              )}

              {typeFilter !== "All" && (
                <span className="jobs-filter-tag">
                  {typeFilter}
                </span>
              )}

              {locationFilter !== "All" && (
                <span className="jobs-filter-tag">
                  {locationFilter}
                </span>
              )}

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
