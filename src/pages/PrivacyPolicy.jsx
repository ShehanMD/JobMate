
import {
  ShieldCheck,
  Lock,
  Database,
  UserCheck,
  Mail,
} from "lucide-react";

import "./PrivacyPolicy.css";

function PrivacyPolicy() {
  return (
    <div className="privacy-page">
      <section className="privacy-hero">
        <ShieldCheck size={48} />
        <h1>Privacy Policy</h1>
        <p>
          Your privacy matters to us. Learn how PattaJobs
          collects, uses, and protects your information.
        </p>
        <span>Last Updated: November 29, 2026</span>
      </section>

      <section className="privacy-content">
        <div className="privacy-intro">
          <h2>Our Commitment to Your Privacy</h2>
          <p>
            PattaJobs respects your privacy and is committed to
            handling your personal information responsibly.
            This Privacy Policy explains how information may be
            collected, used, stored, and shared when you use our
            website and services.
          </p>
        </div>

        <div className="privacy-card">
          <Lock />
          <h2>1. Information We Collect</h2>
          <p>
            Depending on how you use PattaJobs, we may collect
            information such as:
          </p>
          <ul>
            <li>Name and contact details, including email address.</li>
            <li>Account and profile information.</li>
            <li>Employment details, skills, and work experience.</li>
            <li>Job applications and information you submit.</li>
            <li>Technical information such as browser and device data.</li>
          </ul>
        </div>

        <div className="privacy-card">
          <Database />
          <h2>2. How We Use Your Information</h2>
          <p>We may use collected information to:</p>
          <ul>
            <li>Create and manage user accounts.</li>
            <li>Connect job seekers with employers.</li>
            <li>Display job listings and professional profiles.</li>
            <li>Improve website functionality and user experience.</li>
            <li>Respond to questions and support requests.</li>
            <li>Maintain platform safety and prevent misuse.</li>
          </ul>
        </div>

        <div className="privacy-card">
          <UserCheck />
          <h2>3. Information Sharing</h2>
          <p>
            PattaJobs does not sell personal information to third
            parties. Information may be shared when necessary to
            provide platform services, comply with legal obligations,
            protect users, or operate essential service providers.
          </p>
          <p>
            Information included in public profiles or job applications
            may be visible to other users depending on the features
            and privacy settings of the platform.
          </p>
        </div>

        <div className="privacy-card">
          <Lock />
          <h2>4. Data Security</h2>
          <p>
            We take reasonable steps to protect information handled
            through our platform. However, no online service or
            electronic storage method can guarantee absolute security.
          </p>
        </div>

        <div className="privacy-card">
          <ShieldCheck />
          <h2>5. Cookies and Similar Technologies</h2>
          <p>
            PattaJobs may use cookies or similar technologies to
            support website functionality, understand usage, and
            improve the user experience.
          </p>
          <p>
            You can manage cookies through your browser settings.
            Disabling certain cookies may affect some website features.
          </p>
        </div>

        <div className="privacy-card">
          <Database />
          <h2>6. Third-Party Services and Advertising</h2>
          <p>
            Our website may use third-party services for hosting,
            authentication, analytics, or advertising.
          </p>
          <p>
            If Google AdSense or other advertising services are used,
            those providers may use cookies or similar technologies
            to serve and measure advertisements, subject to their
            own privacy policies and applicable settings.
          </p>
          <p>
            You can learn more about Google's advertising practices
            through Google's Privacy Policy.
          </p>
          <a
            href="https://policies.google.com/privacy"
            target="_blank"
            rel="noopener noreferrer"
          >
            Google Privacy Policy
          </a>
        </div>

        <div className="privacy-card">
          <UserCheck />
          <h2>7. Your Choices and Rights</h2>
          <p>
            You may contact us to request access to, correction of,
            or deletion of personal information, subject to applicable
            laws and legitimate operational requirements.
          </p>
          <p>
            You are responsible for keeping your account credentials
            confidential.
          </p>
        </div>

        <div className="privacy-card">
          <ShieldCheck />
          <h2>8. Children's Privacy</h2>
          <p>
            PattaJobs is not intended to collect personal information
            from children in violation of applicable laws. If you
            believe a child has provided personal information to us,
            please contact us.
          </p>
        </div>

        <div className="privacy-card">
          <Mail />
          <h2>9. Contact Us</h2>
          <p>
            If you have questions about this Privacy Policy or how
            your information is handled, please contact us through
            our Contact Us page.
          </p>
          <a href="/contact">Contact PattaJobs</a>
        </div>

        <div className="privacy-updated">
          <p>
            We may update this Privacy Policy when our services or
            practices change. Any updates will be published on this
            page with a revised date.
          </p>
        </div>
      </section>
    </div>
  );
}

export default PrivacyPolicy;
