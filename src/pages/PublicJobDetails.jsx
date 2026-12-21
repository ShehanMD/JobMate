
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  ArrowLeft,
  BriefcaseBusiness,
  MapPin,
  Building2,
  Clock,
  Wallet,
  Tag,
  CalendarDays,
  FileText,
  ClipboardList,
  Share2,
  X,
  Maximize2,
  Image as ImageIcon,
} from "lucide-react";

import {
  subscribeToJob,
  isJobExpired,
} from "../services/jobService";

import { formatRichText } from "../utils/richText";

import "./PublicJobDetails.css";

// ======================================
// DATE HELPER
// ======================================

const getDate = (value) => {
  if (!value) return null;

  const date =
    typeof value.toDate === "function"
      ? value.toDate()
      : value instanceof Date
        ? value
        : new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
};

// ======================================
// FORMAT DATE
// ======================================

const formatDate = (value) => {
  const date = getDate(value);

  if (!date) return "Not specified";

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

// ======================================
// GOOGLE JOB EMPLOYMENT TYPE
// ======================================

const getEmploymentType = (type) => {
  const types = {
    "Full-time": "FULL_TIME",
    "Part-time": "PART_TIME",
    Internship: "INTERN",
    Contract: "CONTRACTOR",
    Freelance: "CONTRACTOR",
    Government: "OTHER",
  };

  return types[type] || "OTHER";
};

// ======================================
// APPLICATION URL
// ======================================

const isMobileDevice = () => {
  if (typeof navigator === "undefined") return false;
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent
  );
};

const getApplicationUrl = (job) => {
  const value = String(job?.applicationLink || "").trim();

  if (!value) return "";

  // EMAIL APPLICATION
  if (job.applicationType === "Email") {
    const email = value.replace(/^mailto:/i, "");

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return "";
    }

    const subject = `Application for ${job.title || "Job"}`;

    // Phone එකේදී කෙළින්ම Gmail / Mail App එක open වෙන්න
    if (isMobileDevice()) {
      return `mailto:${email}?subject=${encodeURIComponent(subject)}`;
    }

    // PC එකේදී Gmail Web open වෙන්න
    return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
      email
    )}&su=${encodeURIComponent(subject)}`;
  }

  // WEBSITE APPLICATION
  if (job.applicationType === "Website") {
    try {
      const url = /^https?:\/\//i.test(value) ? value : `https://${value}`;
      const parsedUrl = new URL(url);

      if (
        !["http:", "https:"].includes(parsedUrl.protocol) ||
        !parsedUrl.hostname.includes(".")
      ) {
        return "";
      }

      return parsedUrl.href;
    } catch {
      return "";
    }
  }

  return "";
};
// ======================================
// HTML TO PLAIN TEXT
// ======================================

const htmlToPlainText = (value) => {
  const formatted = formatRichText(value || "");

  const tempElement = document.createElement("div");
  tempElement.innerHTML = formatted;

  return (tempElement.textContent || "")
    .replace(/\s+/g, " ")
    .trim();
};

// ======================================
// STRUCTURED DESCRIPTION
// ======================================

const createSchemaDescription = (job) => {
  const description = formatRichText(job.description || "");

  const requirements = job.requirements
    ? `<p><strong>Requirements:</strong></p>${formatRichText(
        job.requirements
      )}`
    : "";

  return `${description}${requirements}`;
};

// ======================================
// ADD / UPDATE META TAG
// ======================================

const updateMetaTag = (selector, attribute, content, createAttr) => {
  let element = document.head.querySelector(selector);

  const created = !element;

  if (!element) {
    element = document.createElement("meta");
    if (createAttr) {
      element.setAttribute(createAttr.attr, createAttr.value);
    }
    document.head.appendChild(element);
  }

  const previousContent = element.getAttribute("content");

  element.setAttribute(attribute, content);

  return () => {
    if (created) {
      element.remove();
    } else if (previousContent === null) {
      element.removeAttribute("content");
    } else {
      element.setAttribute("content", previousContent);
    }
  };
};

// ======================================
// UPDATE CANONICAL URL
// ======================================

const updateCanonical = (url) => {
  let link = document.head.querySelector(
    'link[rel="canonical"]'
  );

  const created = !link;
  const previousHref = link?.getAttribute("href");

  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }

  link.setAttribute("href", url);

  return () => {
    if (created) {
      link.remove();
    } else if (previousHref === null) {
      link.removeAttribute("href");
    } else {
      link.setAttribute("href", previousHref);
    }
  };
};

// ======================================
// PUBLIC JOB DETAILS
// ======================================

function PublicJobDetails() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [imageError, setImageError] = useState(false);
  const [shareMessage, setShareMessage] = useState("");

  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [imageZoom, setImageZoom] = useState(1);

  useEffect(() => {
    if (!isImageModalOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsImageModalOpen(false);
        setImageZoom(1);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isImageModalOpen]);

  // ======================================
  // FIRESTORE JOB LISTENER
  // ======================================

  useEffect(() => {
    if (!id) {
      setError("Invalid job address.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");
    setJob(null);
    setImageError(false);

    const unsubscribe = subscribeToJob(
      id,
      (fetchedJob) => {
        setJob(fetchedJob);
        setLoading(false);
      },
      (err) => {
        console.error("Public job loading error:", err);

        setError(
          "Unable to load this job. Please try again."
        );

        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [id]);

  // ======================================
  // JOB AVAILABILITY
  // ======================================

  const available =
    job?.status === "Active" &&
    !isJobExpired(job);

  // ======================================
  // APPLICATION LINK
  // ======================================

  const applicationUrl = getApplicationUrl(job);
  const isMailtoLink = applicationUrl.startsWith("mailto:");

  // ======================================
  // SEO META TAGS + JOBPOSTING SCHEMA
  // ======================================

  useEffect(() => {
    if (loading) return;

    const previousTitle = document.title;
    const restorers = [];

    if (!job || !available) {
      document.title = "Job Unavailable | PattaJobs";

      restorers.push(
        updateMetaTag(
          'meta[name="robots"]',
          "content",
          "noindex, follow",
          { attr: "name", value: "robots" }
        )
      );

      return () => {
        document.title = previousTitle;
        restorers.forEach((restore) => restore());
      };
    }

    const pageUrl = `https://pattajobs.lk/jobs/${job.id}`;

    const seoTitle =
      String(job.seoTitle || "").trim() ||
      `${job.title} Jobs in ${job.location || "Sri Lanka"} | PattaJobs`;

    const seoDescription =
      String(job.seoDescription || "").trim() ||
      htmlToPlainText(job.description).slice(0, 155);

    document.title = seoTitle;

    restorers.push(
      updateMetaTag(
        'meta[name="robots"]',
        "content",
        "index, follow",
        { attr: "name", value: "robots" }
      )
    );

    restorers.push(
      updateMetaTag(
        'meta[name="description"]',
        "content",
        seoDescription,
        { attr: "name", value: "description" }
      )
    );

    restorers.push(
      updateMetaTag(
        'meta[property="og:title"]',
        "content",
        seoTitle,
        { attr: "property", value: "og:title" }
      )
    );

    restorers.push(
      updateMetaTag(
        'meta[property="og:description"]',
        "content",
        seoDescription,
        { attr: "property", value: "og:description" }
      )
    );

    restorers.push(
      updateMetaTag(
        'meta[property="og:type"]',
        "content",
        "website",
        { attr: "property", value: "og:type" }
      )
    );

    restorers.push(
      updateMetaTag(
        'meta[property="og:url"]',
        "content",
        pageUrl,
        { attr: "property", value: "og:url" }
      )
    );

    if (job.imageUrl) {
      restorers.push(
        updateMetaTag(
          'meta[property="og:image"]',
          "content",
          job.imageUrl,
          { attr: "property", value: "og:image" }
        )
      );
    }

    restorers.push(updateCanonical(pageUrl));

    // ==================================
    // GOOGLE JOB POSTING STRUCTURED DATA
    // ==================================

    const postedDate = getDate(job.createdAt);

    let schemaScript = null;

    if (postedDate) {
      const schema = {
        "@context": "https://schema.org",
        "@type": "JobPosting",

        title: job.title || "Job Opportunity",

        description: createSchemaDescription(job),

        datePosted: postedDate.toISOString(),

        employmentType: getEmploymentType(job.type),

        hiringOrganization: {
          "@type": "Organization",
          name: job.company || "PattaJobs Employer",
        },

        jobLocation: {
          "@type": "Place",
          address: {
            "@type": "PostalAddress",
            addressLocality: job.location || "Sri Lanka",
            addressCountry: "LK",
          },
        },

        identifier: {
          "@type": "PropertyValue",
          name: job.company || "PattaJobs",
          value: job.id,
        },

        url: pageUrl,
      };

      if (job.deadline) {
        if (
          typeof job.deadline === "string" &&
          /^\d{4}-\d{2}-\d{2}$/.test(job.deadline)
        ) {
          schema.validThrough = `${job.deadline}T23:59:59+05:30`;
        } else {
          const deadlineDate = getDate(job.deadline);
          if (deadlineDate) {
            schema.validThrough = deadlineDate.toISOString();
          }
        }
      }

      if (job.imageUrl) {
        schema.image = job.imageUrl;
      }

      schemaScript = document.createElement("script");

      schemaScript.type = "application/ld+json";
      schemaScript.id = "patta-jobposting-schema";
      schemaScript.textContent = JSON.stringify(schema).replace(/</g, "\\u003c");

      document
        .getElementById("patta-jobposting-schema")
        ?.remove();

      document.head.appendChild(schemaScript);
    }

    return () => {
      document.title = previousTitle;

      restorers.forEach((restore) => restore());

      schemaScript?.remove();
    };
  }, [job, loading, available]);

  // ======================================
  // SHARE JOB
  // ======================================

  const handleShare = async () => {
    const url = window.location.href;

    try {
      if (navigator.share) {
        await navigator.share({
          title: job?.seoTitle || job?.title || "Job Opportunity",
          text: job?.seoDescription || htmlToPlainText(job?.description),
          url,
        });
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);

        setShareMessage("Job link copied!");

        setTimeout(() => {
          setShareMessage("");
        }, 2500);
      } else {
        setShareMessage("Copy this page URL to share.");
      }
    } catch (err) {
      if (err?.name !== "AbortError") {
        console.error("Job sharing failed:", err);
        setShareMessage("Unable to share this job.");
      }
    }
  };

  // ======================================
  // LOADING
  // ======================================

  if (loading) {
    return (
      <div className="public-job-details-page">
        <div className="public-job-details-message">
          <div className="public-job-details-loader" />
          <p>Loading job details...</p>
        </div>
      </div>
    );
  }

  // ======================================
  // ERROR / NOT FOUND
  // ======================================

  if (error || !job || !available) {
    return (
      <div className="public-job-details-page">
        <div className="public-job-details-empty">
          <BriefcaseBusiness size={45} />

          <h1>
            {!job
              ? "Job Not Found"
              : !available
                ? "Job No Longer Available"
                : "Something Went Wrong"}
          </h1>

          <p>
            {error ||
              "This job may have expired or is no longer available."}
          </p>

          <button
            type="button"
            onClick={() => navigate("/jobs")}
          >
            <ArrowLeft size={17} />
            Browse Available Jobs
          </button>
        </div>
      </div>
    );
  }

  // ======================================
  // MAIN UI
  // ======================================

  return (
    <main className="public-job-details-page">

      <div className="public-job-details-container">

        {/* BACK BUTTON */}

        <button
          type="button"
          className="public-job-back"
          onClick={() => navigate("/jobs")}
        >
          <ArrowLeft size={18} />
          Back to Jobs
        </button>

        {/* JOB HEADER */}

        <header className="public-job-details-header">

          <div className="public-job-details-heading">

            <span className="public-job-details-eyebrow">
              PATTAJOBS CAREER OPPORTUNITY
            </span>

            <h1>
              {job.title || "Job Opportunity"}
            </h1>

            <p className="public-job-details-company">
              <Building2 size={18} />
              {job.company || "Company not specified"}
            </p>

          </div>

          <button
            type="button"
            className="public-job-share"
            onClick={handleShare}
          >
            <Share2 size={17} />
            Share Job
          </button>

        </header>

        {shareMessage && (
          <p className="public-job-share-message">
            {shareMessage}
          </p>
        )}

{/* JOB IMAGE */}

        {job.imageUrl && !imageError && (
          <div
            className="public-job-details-image"
            onClick={() => {
              setIsImageModalOpen(true);
              setImageZoom(1);
            }}
            role="button"
            tabIndex={0}
            aria-label="View full screen job image"
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setIsImageModalOpen(true);
                setImageZoom(1);
              }
            }}
          >
            <img
              src={job.imageUrl}
              alt={`${job.title} at ${job.company}`}
              onError={() => setImageError(true)}
            />
            <span className="public-job-image-zoom-hint">
              <Maximize2 size={15} />
              Tap to zoom
            </span>
          </div>
        )}

        {job.imageUrl && imageError && (
          <div className="public-job-image-fallback">
            <ImageIcon size={28} />
            <span>Job image is currently unavailable.</span>
          </div>
        )}

        {/* MAIN CONTENT */}

        <div className="public-job-details-layout">

          <div className="public-job-details-main">

            {/* DESCRIPTION */}

            <section className="public-job-info-card">

              <h2>
                <FileText size={20} />
                Job Description
              </h2>

              {job.description ? (
                <div
                  className="public-job-description-text rich-text-display"
                  dangerouslySetInnerHTML={{
                    __html: formatRichText(job.description),
                  }}
                />
              ) : (
                <p className="public-job-description-text">
                  No description provided.
                </p>
              )}

            </section>

            {/* REQUIREMENTS */}

            <section className="public-job-info-card">

              <h2>
                <ClipboardList size={20} />
                Requirements
              </h2>

              {job.requirements ? (
                <div
                  className="public-job-description-text rich-text-display"
                  dangerouslySetInnerHTML={{
                    __html: formatRichText(job.requirements),
                  }}
                />
              ) : (
                <p className="public-job-description-text">
                  No requirements specified.
                </p>
              )}

            </section>

            {/* KEYWORDS */}

            {Array.isArray(job.keywords) &&
              job.keywords.length > 0 && (
                <section className="public-job-info-card">

                  <h2>
                    <Tag size={20} />
                    Related Job Skills
                  </h2>

                  <div className="public-job-keywords">
                    {job.keywords.map((keyword, index) => (
                      <span key={`${keyword}-${index}`}>
                        {keyword}
                      </span>
                    ))}
                  </div>

                </section>
              )}

          </div>

          {/* JOB SUMMARY */}

          <aside className="public-job-details-sidebar">

            <section className="public-job-summary-card">

              <h2>Job Overview</h2>

              <div className="public-job-summary-item">
                <MapPin size={19} />
                <div>
                  <span>Location</span>
                  <strong>
                    {job.location || "Not specified"}
                  </strong>
                </div>
              </div>

              <div className="public-job-summary-item">
                <BriefcaseBusiness size={19} />
                <div>
                  <span>Employment Type</span>
                  <strong>
                    {job.type || "Not specified"}
                  </strong>
                </div>
              </div>

              <div className="public-job-summary-item">
                <Wallet size={19} />
                <div>
                  <span>Salary</span>
                  <strong>
                    {job.salary || "Negotiable"}
                  </strong>
                </div>
              </div>

              <div className="public-job-summary-item">
                <Tag size={19} />
                <div>
                  <span>Category</span>
                  <strong>
                    {job.category || "Other"}
                  </strong>
                </div>
              </div>

              <div className="public-job-summary-item">
                <CalendarDays size={19} />
                <div>
                  <span>Application Deadline</span>
                  <strong>
                    {formatDate(job.deadline)}
                  </strong>
                </div>
              </div>

              <div className="public-job-summary-item">
                <Clock size={19} />
                <div>
                  <span>Posted Date</span>
                  <strong>
                    {formatDate(job.createdAt)}
                  </strong>
                </div>
              </div>

              {/* APPLY NOW BUTTON */}

              {applicationUrl && (
                <a
                  href={applicationUrl}
                  className="public-job-apply-button"
                  target={isMailtoLink ? undefined : "_blank"}
                  rel={isMailtoLink ? undefined : "noopener noreferrer"}
                >
                  Apply Now
                </a>
              )}

              <button
                type="button"
                className="public-job-browse-button"
                onClick={() => navigate("/jobs")}
              >
                Browse More Jobs
              </button>

            </section>

          </aside>

        </div>

        {/* BOTTOM NAVIGATION */}

        <div className="public-job-details-bottom">
          <button
            type="button"
            onClick={() => navigate("/jobs")}
          >
            <ArrowLeft size={17} />
            Back to All Jobs
          </button>
        </div>

      </div>

{/* FULL SCREEN IMAGE MODAL */}
      {isImageModalOpen && job.imageUrl && (
        <div
          className="job-image-lightbox"
          onClick={() => setIsImageModalOpen(false)}
        >
          <button
            type="button"
            className="lightbox-close-btn"
            onClick={() => setIsImageModalOpen(false)}
            aria-label="Close full screen image"
          >
            <X size={22} />
          </button>

          <img
            src={job.imageUrl}
            alt={`${job.title} at ${job.company}`}
            className="job-image-lightbox-img"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </main>
  );
}

export default PublicJobDetails;
