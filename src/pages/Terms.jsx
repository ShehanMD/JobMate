
import React from "react";
import { Link } from "react-router-dom";
import { FileText, ShieldCheck, ArrowLeft } from "lucide-react";
import "./Terms.css";

function Terms() {
  return (
    <div className="legal-page">
      <div className="legal-hero">
        <div className="legal-hero-content">
          <span className="legal-label">
            <FileText size={16} /> LEGAL INFORMATION
          </span>
          <h1>Terms & Conditions</h1>
          <p>
            Please read these terms carefully before using
            the PattaJobs platform.
          </p>
          <span className="legal-updated">Last Updated: December 2026</span>
        </div>
      </div>

      <div className="legal-container">
        <div className="legal-intro">
          <ShieldCheck size={25} />
          <p>
            By accessing or using PattaJobs, you agree to follow
            these Terms & Conditions. If you do not agree with
            these terms, please do not use our platform.
          </p>
        </div>

        <section className="legal-section">
          <h2>1. About PattaJobs</h2>
          <p>
            PattaJobs is an online platform designed to connect
            job seekers, employers and skilled service providers
            across Sri Lanka. We provide access to job
            opportunities and advertisements submitted by
            skilled workers.
          </p>
        </section>

        <section className="legal-section">
          <h2>2. Using Our Platform</h2>
          <p>
            Visitors can browse job listings and skilled worker
            advertisements without creating an account.
            Certain features, including submitting advertisements
            or accessing user-specific services, may require
            registration.
          </p>
          <p>
            You agree to use PattaJobs only for lawful purposes
            and in a responsible manner.
          </p>
        </section>

        <section className="legal-section">
          <h2>3. Job Listings and Applications</h2>
          <p>
            Job listings displayed on PattaJobs are published
            by our administration team. Each listing may include
            an external application link provided for interested
            candidates.
          </p>
          <ul>
            <li>
              Job seekers can browse available job opportunities
              without registering.
            </li>
            <li>
              Applications are submitted through the relevant
              external website or contact method, not through
              PattaJobs.
            </li>
            <li>
              PattaJobs does not control the recruitment process
              or decisions made by employers.
            </li>
            <li>
              Users should verify job details before sharing
              personal information or applying.
            </li>
          </ul>
        </section>

        <section className="legal-section">
          <h2>4. Skilled Worker Advertisements</h2>
          <p>
            Skilled workers may submit advertisements to
            introduce their services through PattaJobs.
            Submitted advertisements are subject to
            administrative review and approval before they
            become publicly visible.
          </p>
          <p>
            By submitting an advertisement, you confirm that
            the information and images provided are accurate,
            lawful and do not violate another person's rights.
          </p>
          <ul>
            <li>False or misleading information is not permitted.</li>
            <li>
              Advertisements must relate to legitimate services.
            </li>
            <li>
              PattaJobs may reject, edit, suspend or remove
              advertisements that violate these terms.
            </li>
          </ul>
        </section>

        <section className="legal-section">
          <h2>5. User Responsibilities</h2>
          <p>All users are responsible for:</p>
          <ul>
            <li>Providing accurate and up-to-date information.</li>
            <li>Respecting other users and their privacy.</li>
            <li>
              Avoiding fraudulent, misleading or harmful activities.
            </li>
            <li>
              Not using the platform for spam, scams or
              unauthorized advertising.
            </li>
          </ul>
        </section>

        <section className="legal-section">
          <h2>6. Accuracy of Information</h2>
          <p>
            We aim to provide useful and relevant information.
            However, PattaJobs does not guarantee that every job
            listing, advertisement or user-provided detail is
            complete, accurate or up to date.
          </p>
          <p>
            Users should independently verify information before
            making employment or service-related decisions.
          </p>
        </section>

        <section className="legal-section">
          <h2>7. Third-Party Websites</h2>
          <p>
            PattaJobs may contain links to external websites,
            including employer application pages. These websites
            are operated independently and have their own terms
            and privacy policies.
          </p>
          <p>
            We are not responsible for the content, security,
            privacy practices or services of third-party websites.
          </p>
        </section>

        <section className="legal-section">
          <h2>8. Limitation of Liability</h2>
          <p>
            PattaJobs acts as a platform for connecting users
            with job opportunities and skilled service providers.
            We are not an employer, recruitment agency or direct
            provider of the services advertised by users.
          </p>
          <p>
            To the extent permitted by applicable law, PattaJobs
            is not responsible for employment outcomes, disputes
            between users, service quality, financial losses or
            damages arising from interactions between users
            or with third-party websites.
          </p>
        </section>

        <section className="legal-section">
          <h2>9. Intellectual Property</h2>
          <p>
            The PattaJobs name, logo, website design and original
            platform content are protected by applicable
            intellectual property laws. They may not be copied,
            reproduced or used without permission.
          </p>
          <p>
            Users must ensure that they have permission to upload
            any photographs, text or other content they submit.
          </p>
        </section>

        <section className="legal-section">
          <h2>10. Suspension and Removal</h2>
          <p>
            PattaJobs reserves the right to restrict access,
            remove advertisements or suspend accounts where
            necessary to protect the platform, its users or
            comply with applicable laws.
          </p>
        </section>

        <section className="legal-section">
          <h2>11. Changes to These Terms</h2>
          <p>
            We may update these Terms & Conditions from time
            to time. Updated terms will be published on this
            page with a revised date. Continued use of the
            platform after changes are published indicates
            acceptance of the updated terms, where permitted
            by applicable law.
          </p>
        </section>

        <section className="legal-section">
          <h2>12. Contact Us</h2>
          <p>
            If you have questions about these Terms & Conditions,
            please contact us:
          </p>
          <a href="mailto:hello@pattajobs.lk">
            hello@pattajobs.lk
          </a>
        </section>

        <div className="legal-back">
          <Link to="/">
            <ArrowLeft size={17} /> Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Terms;