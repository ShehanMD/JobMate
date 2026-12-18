import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  BriefcaseBusiness,
  Users,
  ArrowRight,
  UserPlus,
  FileText,
  Handshake,
  HardHat,
  Wrench,
  Paintbrush,
  Zap,
  Hammer,
  Droplets,
  MapPin,
  Building2,
  Wallet,
} from "lucide-react";
import SeasonThemes from "../components/SeasonThemes";

import { usePublicJobs } from "../context/PublicJobsContext";
import { isJobExpired } from "../services/jobService";

import "./Home.css";

/* =========================================
   TYPING HEADING
========================================= */

function TypingHeading() {
  const words = [
    "Discover Opportunities",
    "Find Great Jobs",
    "Build Your Career",
    "Connect with Skilled Workers",
  ];

  const [wordIndex, setWordIndex] = useState(0);
  const [displayText, setDisplayText] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const currentWord = words[wordIndex];
    let delay = deleting ? 40 : 85;

    if (!deleting && displayText === currentWord) delay = 1700;
    if (deleting && displayText === "") delay = 350;

    const timer = setTimeout(() => {
      if (!deleting && displayText === currentWord) {
        setDeleting(true);
      } else if (deleting && displayText === "") {
        setDeleting(false);
        setWordIndex((previous) => (previous + 1) % words.length);
      } else if (deleting) {
        setDisplayText(currentWord.slice(0, displayText.length - 1));
      } else {
        setDisplayText(currentWord.slice(0, displayText.length + 1));
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [displayText, deleting, wordIndex]);

  return (
    <span className="typing-visual">
      <span className="typing-bg-animation" />
      <span className="typing-text">{displayText}</span>
      <span className="typing-cursor">|</span>
    </span>
  );
}

/* =========================================
   PATTAJOBS HANDSHAKE SVG ANIMATION
========================================= */

function JobMateLineAnimation() {
  return (
    <div className="premium-scene">
      <div className="premium-glow" />

      <div className="premium-image-wrap">
        <div className="premium-aura" />

        <div className="premium-orbit premium-orbit-one" />
        <div className="premium-orbit premium-orbit-two" />

        <div className="premium-particles">
          {Array.from({ length: 8 }).map((_, index) => (
            <span key={index} />
          ))}
        </div>

        <img
          src="/pattajobs-handshake.png"
          alt="PattaJobs connecting a business owner with a skilled worker"
          className="premium-handshake-image"
        />

        <img
          src="/pattajobs-pencil-trace-11s.svg"
          alt=""
          aria-hidden="true"
          className="premium-pencil-trace"
        />

        <div className="premium-light-sweep" />
      </div>

      <div className="premium-caption">
        Connecting People. Creating Opportunities.
      </div>
    </div>
  );
}

/* =========================================
   WORKER CATEGORIES
========================================= */

const workerCategories = [
  {
    title: "Electricians",
    filterValue: "Electrician",
    description: "Electrical repairs and installations",
    icon: Zap,
  },
  {
    title: "Plumbers",
    filterValue: "Plumber",
    description: "Water systems and plumbing services",
    icon: Droplets,
  },
  {
    title: "Carpenters",
    filterValue: "Carpenter",
    description: "Woodwork and furniture services",
    icon: Hammer,
  },
  {
    title: "Painters",
    filterValue: "Painter",
    description: "Interior and exterior painting",
    icon: Paintbrush,
  },
  {
    title: "Technicians",
    filterValue: "Technician",
    description: "Technical repairs and maintenance",
    icon: Wrench,
  },
  {
    title: "Construction Workers",
    filterValue: "Construction Worker",
    description: "Construction and building services",
    icon: HardHat,
  },
];

/* =========================================
   JOB DATE HELPERS
========================================= */

function getJobTimestamp(job) {
  const value =
    job.createdAt ||
    job.created_at ||
    job.postedAt ||
    job.posted_at ||
    job.createdDate ||
    job.dateCreated;

  if (!value) return 0;

  if (typeof value === "object" && value.seconds) {
    return value.seconds * 1000;
  }

  if (typeof value === "object" && typeof value.toDate === "function") {
    return value.toDate().getTime();
  }

  const timestamp = new Date(value).getTime();

  return Number.isNaN(timestamp) ? 0 : timestamp;
}

function formatJobDate(job) {
  const timestamp = getJobTimestamp(job);

  if (!timestamp) return "Recently added";

  return new Date(timestamp).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

/* =========================================
   LATEST JOB CARD (COMPACT)
========================================= */

function LatestJobCard({ job }) {
  return (
    <article className="latest-job-card">
      <div className="latest-job-top">
        <div className="latest-job-company-icon">
          <Building2 size={18} />
        </div>

        <span className="latest-job-category">
          {job.category || "Other"}
        </span>
      </div>

      <div className="latest-job-body">
        <h3>{job.title || "Untitled Job"}</h3>

        <p className="latest-job-company">
          <Building2 size={13} />
          <span>{job.company || "Company not specified"}</span>
        </p>

        <div className="latest-job-info">
          <span>
            <MapPin size={14} />
            {job.location || "Location not specified"}
          </span>

          <span>
            <BriefcaseBusiness size={14} />
            {job.type || "Not specified"}
          </span>

          <span>
            <Wallet size={14} />
            {job.salary || "Negotiable"}
          </span>
        </div>
      </div>

      <div className="latest-job-footer">
        <span className="latest-job-date">
          {formatJobDate(job)}
        </span>

        <Link to="/jobs" className="latest-job-view">
          View Jobs <ArrowRight size={14} />
        </Link>
      </div>
    </article>
  );
}

/* =========================================
   LATEST JOB SLIDER
========================================= */

function LatestJobsSlider({ jobs }) {
  if (!jobs.length) return null;

  return (
    <div className="latest-jobs-viewport">
      <div className="latest-jobs-track">
        {[0, 1].map((group) => (
          <div
            className="latest-jobs-group"
            key={group}
            aria-hidden={group === 1 ? "true" : undefined}
          >
            {jobs.map((job, index) => (
              <LatestJobCard
                key={`${group}-${job.id || index}`}
                job={job}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/* =========================================
   HOME PAGE
========================================= */

function Home() {
  const { jobs = [], loading, error } = usePublicJobs();

  const latestJobs = useMemo(() => {
    return [...jobs]
      .filter((job) => {
        return job.status === "Active" && !isJobExpired(job);
      })
      .sort((a, b) => {
        return getJobTimestamp(b) - getJobTimestamp(a);
      })
      .slice(0, 3);
  }, [jobs]);

  return (
    <main className="home-page">
      {/* WINTER SNOWFALL ANIMATION */}
      <SeasonThemes theme="snow" count={45} />

      {/* HERO SECTION */}

      <section className="hero-section">
        <div className="hero-container">
          <div className="hero-content">
            <h1 className="hero-title">
              Find the Right Job or
              <br />
              <TypingHeading />
            </h1>

            <p className="hero-description">
              Connect with skilled professionals or discover great job
              opportunities — all in one place. PattaJobs makes finding
              opportunities and connecting with people easier.
            </p>

            <div className="hero-buttons">
              <Link to="/jobs" className="btn-primary">
                <Search size={18} />
                Browse Jobs
                <ArrowRight size={17} />
              </Link>

              <Link to="/workers" className="btn-secondary">
                <Users size={18} />
                Find Skilled Workers
              </Link>

              <Link
                to="/register"
                className="btn-secondary hero-join-button"
              >
                <UserPlus size={18} />
                Join as a Worker
                <ArrowRight size={17} />
              </Link>
            </div>
          </div>

          <div className="hero-animation-area">
            <JobMateLineAnimation />
          </div>
        </div>
      </section>

      {/* LATEST JOB VACANCIES */}

      <section className="jobs-section">
        <div className="section-container">
          <div className="latest-jobs-heading">
            <div>
              <span className="section-tag">CAREER OPPORTUNITIES</span>

              <h2>Our Latest Job Vacancies</h2>

              <p>
                Discover the newest job opportunities available on PattaJobs.
              </p>
            </div>

            <Link to="/jobs" className="view-all-jobs">
              View All Jobs <ArrowRight size={17} />
            </Link>
          </div>

          {loading && (
            <div className="latest-jobs-message">
              <div className="latest-jobs-loader" />
              <p>Loading latest vacancies...</p>
            </div>
          )}

          {!loading && error && (
            <div className="latest-jobs-message">
              <p>Unable to load job vacancies right now.</p>
              <Link to="/jobs">View all jobs</Link>
            </div>
          )}

          {!loading && !error && latestJobs.length > 0 && (
            <LatestJobsSlider jobs={latestJobs} />
          )}

          {!loading && !error && latestJobs.length === 0 && (
            <div className="empty-jobs">
              <div className="empty-jobs-icon">
                <BriefcaseBusiness size={34} />
              </div>

              <h3>No Vacancies Available Yet</h3>

              <p>
                New job opportunities will appear here soon.
                Please check back later.
              </p>

              <Link to="/jobs" className="btn-primary">
                Explore Jobs <ArrowRight size={17} />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* HORIZONTAL AD BANNER */}

      <section className="home-ad-section" aria-label="Advertisement">
        <div className="section-container">
          <a
            href="https://wa.me/94751302004?text=Hi%20PattaJobs%2C%20I%20would%20like%20to%20advertise%20on%20your%20website."
            target="_blank"
            rel="noopener noreferrer"
            className="home-ad-banner-link"
          >
            <img
              src="/images/home-ad-banner.png"
              alt="Advertise on PattaJobs - Click to contact via WhatsApp"
              className="home-ad-banner-img"
            />
          </a>
        </div>
      </section>

      {/* SERVICES */}

      <section className="services-section">
        <div className="section-container">
          <div className="section-heading">
            <span className="section-tag">WHAT WE OFFER</span>
            <h2>Everything You Need in One Place</h2>
            <p>
              Whether you are looking for a job or searching for skilled
              professionals, PattaJobs makes the connection easier.
            </p>
          </div>

          <div className="services-grid">
            <article className="service-card">
              <div className="service-icon">
                <BriefcaseBusiness size={30} />
              </div>

              <h3>General Job Vacancies</h3>

              <p>
                Explore job opportunities from different industries and
                organizations. Find vacancies that match your interests
                and career goals.
              </p>

              <Link to="/jobs" className="service-link">
                Browse Jobs <ArrowRight size={17} />
              </Link>
            </article>

            <article className="service-card">
              <div className="service-icon">
                <Users size={30} />
              </div>

              <h3>Skilled Worker Directory</h3>

              <p>
                Discover skilled and experienced professionals. Find the
                right person for repair, maintenance, and other services.
              </p>

              <Link to="/workers" className="service-link">
                Find Workers <ArrowRight size={17} />
              </Link>
            </article>
          </div>
        </div>
      </section>

      {/* WORKER CATEGORIES */}

      <section className="categories-section">
        <div className="section-container">
          <div className="section-heading">
            <span className="section-tag">SKILLED PROFESSIONALS</span>
            <h2>Find Workers by Category</h2>
            <p>
              Connect with professionals who have the skills you need.
            </p>
          </div>

          <div className="categories-grid">
            {workerCategories.map((category) => {
              const CategoryIcon = category.icon;

              return (
                <Link
                  to={`/workers?category=${encodeURIComponent(
                    category.filterValue
                  )}`}
                  className="category-card"
                  key={category.title}
                >
                  <div className="category-icon">
                    <CategoryIcon size={25} />
                  </div>

                  <div className="category-info">
                    <h3>{category.title}</h3>
                    <p>{category.description}</p>
                  </div>

                  <ArrowRight className="category-arrow" size={19} />
                </Link>
              );
            })}
          </div>

          <div className="categories-bottom">
            <Link to="/workers" className="text-link">
              Explore All Skilled Workers <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}

      <section className="how-section">
        <div className="section-container">
          <div className="section-heading">
            <span className="section-tag">SIMPLE PROCESS</span>

            <h2>
              How{" "}
              <span className="home-logo-text">
                Patta<span>Jobs</span>
              </span>{" "}
              Works
            </h2>

            <p>
              Finding opportunities and skilled professionals has never
              been easier.
            </p>
          </div>

          <div className="steps-grid">
            <article className="step-card">
              <div className="step-number">01</div>
              <div className="step-icon">
                <Search size={27} />
              </div>
              <h3>Explore Opportunities</h3>
              <p>
                Browse available job vacancies or explore skilled worker
                profiles.
              </p>
            </article>

            <article className="step-card">
              <div className="step-number">02</div>
              <div className="step-icon">
                <FileText size={27} />
              </div>
              <h3>View Details</h3>
              <p>
                Check job requirements or learn more about a worker&apos;s
                skills and experience.
              </p>
            </article>

            <article className="step-card">
              <div className="step-number">03</div>
              <div className="step-icon">
                <Handshake size={27} />
              </div>
              <h3>Take the Next Step</h3>
              <p>
                Follow the employer&apos;s application instructions or contact
                the skilled professional.
              </p>
            </article>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Home;