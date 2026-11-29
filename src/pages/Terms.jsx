
import {
  FileText,
  UserCheck,
  BriefcaseBusiness,
  ShieldCheck,
  AlertCircle,
  Scale,
  Mail,
} from "lucide-react";

import "./Terms.css";

function Terms() {
  return (
    <div className="terms-page">

      {/* Hero Section */}
      <section className="terms-hero">
        <FileText size={48} />

        <h1>Terms & Conditions</h1>

        <p>
          Please read these terms carefully before using
          the PattaJobs platform.
        </p>

        <span>Last Updated: November 29, 2026</span>
      </section>

      {/* Main Content */}
      <section className="terms-content">

        <div className="terms-intro">
          <h2>Welcome to PattaJobs</h2>

          <p>
            These Terms & Conditions explain the rules and
            responsibilities that apply when accessing or using
            the PattaJobs website and its services.
            By using our platform, you agree to these terms.
            If you do not agree, please discontinue using the service.
          </p>
        </div>

        <div className="terms-card">
          <UserCheck />

          <h2>1. User Accounts</h2>

          <p>
            Users may need to create an account to access certain
            features of PattaJobs. You agree to:
          </p>

          <ul>
            <li>Provide accurate and up-to-date information.</li>
            <li>Keep your login credentials confidential.</li>
            <li>Take responsibility for activity under your account.</li>
            <li>Notify us if you suspect unauthorized account access.</li>
          </ul>
        </div>

        <div className="terms-card">
          <BriefcaseBusiness />

          <h2>2. Job Seekers and Employers</h2>

          <p>
            Job seekers and employers are responsible for the
            information they submit to the platform.
          </p>

          <ul>
            <li>Job seekers should provide truthful profile information.</li>
            <li>Employers should provide accurate job descriptions.</li>
            <li>Users should communicate respectfully and professionally.</li>
            <li>Users should independently verify opportunities and offers.</li>
          </ul>
        </div>

        <div className="terms-card">
          <ShieldCheck />

          <h2>3. Acceptable Use</h2>

          <p>
            You agree not to use PattaJobs for unlawful, misleading,
            harmful, or fraudulent activities.
          </p>

          <ul>
            <li>Post false or misleading job advertisements.</li>
            <li>Impersonate another person or organization.</li>
            <li>Upload harmful software or malicious content.</li>
            <li>Misuse other users' personal information.</li>
            <li>Attempt to disrupt or damage the platform.</li>
          </ul>
        </div>

        <div className="terms-card">
          <AlertCircle />

          <h2>4. Job Listings and Platform Responsibility</h2>

          <p>
            PattaJobs provides a platform to help connect job seekers,
            employers, and skilled professionals.
          </p>

          <p>
            We do not guarantee employment, interviews, hiring outcomes,
            or the accuracy of every listing submitted by users.
            Users should independently assess job opportunities
            before sharing sensitive information or accepting offers.
          </p>
        </div>

        <div className="terms-card">
          <Scale />

          <h2>5. Intellectual Property</h2>

          <p>
            Website content, branding, design, and platform materials
            may be protected by applicable intellectual property laws.
            You may not copy, reproduce, distribute, or commercially
            use protected materials without appropriate permission.
          </p>
        </div>

        <div className="terms-card">
          <ShieldCheck />

          <h2>6. Privacy</h2>

          <p>
            Your use of PattaJobs is also subject to our Privacy Policy,
            which explains how personal information may be collected
            and handled.
          </p>

          <a href="/privacy">Read our Privacy Policy</a>
        </div>

        <div className="terms-card">
          <AlertCircle />

          <h2>7. Account Suspension and Termination</h2>

          <p>
            We may restrict, suspend, or terminate access to accounts
            that violate these terms, create risks for other users,
            or misuse the platform, subject to applicable laws.
          </p>
        </div>

        <div className="terms-card">
          <Scale />

          <h2>8. Limitation of Liability</h2>

          <p>
            To the extent permitted by applicable law, PattaJobs
            is not responsible for losses arising from user-submitted
            content, interactions between users, hiring decisions,
            or interruptions to website availability.
          </p>
        </div>

        <div className="terms-card">
          <FileText />

          <h2>9. Changes to These Terms</h2>

          <p>
            We may update these Terms & Conditions when our services
            or legal requirements change. Updated terms will be
            published on this page with a revised date.
          </p>
        </div>

        <div className="terms-card">
          <Mail />

          <h2>10. Contact Us</h2>

          <p>
            If you have questions about these Terms & Conditions,
            please contact the PattaJobs team.
          </p>

          <a href="/contact">Contact PattaJobs</a>
        </div>

        <div className="terms-note">
          <p>
            By continuing to use PattaJobs, you acknowledge that
            you have read and understood these Terms & Conditions.
          </p>
        </div>

      </section>
    </div>
  );
}

export default Terms;
