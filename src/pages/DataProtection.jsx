
import React from "react";
import { Link } from "react-router-dom";
import { ShieldCheck, LockKeyhole, ArrowLeft } from "lucide-react";
import "./DataProtection.css";

function PrivacyPolicy() {
  return (
    <div className="privacy-page">
      <div className="privacy-hero">
        <div className="privacy-hero-content">
          <span className="privacy-label">
            <ShieldCheck size={16} /> YOUR PRIVACY MATTERS
          </span>
          <h1>Privacy Policy</h1>
          <p>
            Learn how PattaJobs collects, uses and protects
            your personal information.
          </p>
          <span className="privacy-updated">
            Last Updated: December 2026
          </span>
        </div>
      </div>

      <div className="privacy-container">
        <div className="privacy-intro">
          <LockKeyhole size={25} />
          <p>
            At PattaJobs, we respect your privacy. This Privacy
            Policy explains what information may be collected
            when you use our platform and how that information
            is handled.
          </p>
        </div>

        <section className="privacy-section">
          <h2>1. Introduction</h2>
          <p>
            PattaJobs is an online platform that connects job
            seekers, employers and skilled service providers
            across Sri Lanka. This policy applies to information
            collected through our website and related services.
          </p>
        </section>

        <section className="privacy-section">
          <h2>2. Information We Collect</h2>
          <p>
            Depending on how you use PattaJobs, we may collect
            the following information:
          </p>
          <ul>
            <li>
              <strong>Personal details:</strong> Name,
              telephone number and district.
            </li>
            <li>
              <strong>Skilled worker information:</strong>
              Service descriptions, photographs and other
              details submitted for advertisements.
            </li>
            <li>
              <strong>Account information:</strong>
              Details provided by users who choose to register
              for an account.
            </li>
            <li>
              <strong>Technical information:</strong>
              Certain technical information may be processed
              when you visit our website, depending on the
              website services and tools in use.
            </li>
          </ul>
        </section>

        <section className="privacy-section">
          <h2>3. Job Seekers</h2>
          <p>
            Job seekers can browse job listings and access
            external application links without creating a
            PattaJobs account.
          </p>
          <p>
            When you follow an external application link,
            information you provide on that external website
            is handled according to that website's own
            privacy policy.
          </p>
        </section>

        <section className="privacy-section">
          <h2>4. Skilled Worker Information</h2>
          <p>
            Skilled workers who submit advertisements may
            provide details such as their name, telephone
            number, district, service description and
            photographs.
          </p>
          <p>
            Submitted advertisements are reviewed by our
            administration team. Once approved, the relevant
            advertisement information may be displayed publicly
            on PattaJobs so potential customers can contact
            the service provider.
          </p>
          <p>
            Please do not submit sensitive personal information
            that is not necessary for your advertisement.
          </p>
        </section>

        <section className="privacy-section">
          <h2>5. Registered User Information</h2>
          <p>
            Users who choose to create an account may be asked
            to provide information such as their name,
            telephone number and district, along with other
            details required for the relevant account features.
          </p>
          <p>
            We use this information to provide and manage
            account-related services.
          </p>
        </section>

        <section className="privacy-section">
          <h2>6. How We Use Your Information</h2>
          <p>Information may be used to:</p>
          <ul>
            <li>Provide and maintain our platform.</li>
            <li>Review and manage skilled worker advertisements.</li>
            <li>Display approved service advertisements.</li>
            <li>Manage registered user accounts.</li>
            <li>Respond to enquiries and support requests.</li>
            <li>Protect the platform against misuse and fraud.</li>
            <li>Improve website functionality and user experience.</li>
            <li>Meet applicable legal obligations.</li>
          </ul>
        </section>

        <section className="privacy-section">
          <h2>7. Sharing of Information</h2>
          <p>
            We do not intend to sell personal information to
            third parties. Information may be shared where
            necessary to operate the platform, provide a
            requested service, comply with legal obligations
            or protect the rights and safety of users.
          </p>
          <p>
            Information included in an approved public
            advertisement, such as a service provider's
            contact details, may be visible to website visitors.
          </p>
        </section>

        <section className="privacy-section">
          <h2>8. Third-Party Websites</h2>
          <p>
            Our website may include links to external job
            application websites and other third-party services.
            We do not control their privacy practices or
            information handling.
          </p>
          <p>
            We recommend reviewing the privacy policy of
            each external website before providing personal
            information.
          </p>
        </section>

        <section className="privacy-section">
          <h2>9. Data Security</h2>
          <p>
            We take reasonable measures to protect information
            handled through our platform against unauthorized
            access, loss, misuse or disclosure.
          </p>
          <p>
            However, no online system can guarantee complete
            security. Users should take care when sharing
            personal information online.
          </p>
        </section>

        <section className="privacy-section">
          <h2>10. Data Retention</h2>
          <p>
            We retain personal information for as long as
            reasonably necessary for the purposes described
            in this policy, to operate our services and to
            meet applicable legal requirements.
          </p>
        </section>

        <section className="privacy-section">
          <h2>11. Cookies and Similar Technologies</h2>
          <p>
            Our website or the services used to operate it
            may use cookies or similar technologies to support
            website functionality, improve performance or
            understand how visitors use the platform.
          </p>
          <p>
            You can manage cookies through your browser
            settings. Disabling certain cookies may affect
            some website features.
          </p>
        </section>

        <section className="privacy-section">
          <h2>12. Your Privacy Rights</h2>
          <p>
            Subject to applicable law, you may contact us
            to request access to, correction of or deletion
            of personal information we hold about you.
          </p>
          <p>
            We may need to verify your identity before
            processing certain requests.
          </p>
        </section>

        <section className="privacy-section">
          <h2>13. Children's Privacy</h2>
          <p>
            PattaJobs is not intended to knowingly collect
            personal information from children in violation
            of applicable laws. If you believe a child has
            provided personal information to us improperly,
            please contact us.
          </p>
        </section>

        <section className="privacy-section">
          <h2>14. Changes to This Policy</h2>
          <p>
            We may update this Privacy Policy from time to
            time. Any changes will be published on this page
            with an updated date.
          </p>
        </section>

        <section className="privacy-section">
          <h2>15. Contact Us</h2>
          <p>
            If you have questions or requests regarding
            this Privacy Policy, contact us:
          </p>
          <a href="mailto:hello@pattajobs.lk">
            hello@pattajobs.lk
          </a>
        </section>

        <div className="privacy-back">
          <Link to="/">
            <ArrowLeft size={17} /> Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}

export default PrivacyPolicy;