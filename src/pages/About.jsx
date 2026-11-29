
import {
  BriefcaseBusiness,
  Users,
  Target,
  Eye,
  Search,
  Handshake,
  TrendingUp,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";

import "./About.css";

function About() {
  return (
    <div className="about-page">

      {/* Hero Section */}
      <section className="about-hero">
        <div className="about-hero-content">
          <span className="about-tag">
            ABOUT PATTAJOBS
          </span>

          <h1>
            Connecting People With
            <span> Better Opportunities</span>
          </h1>

          <p>
            PattaJobs is a Sri Lankan job platform designed
            to connect job seekers, employers, and skilled
            workers through accessible employment opportunities.
          </p>

          <a href="/jobs" className="about-primary-btn">
            Explore Jobs <ArrowRight size={18} />
          </a>
        </div>

        <div className="about-hero-visual">
          <div className="about-illustration-card">
            <div className="about-illustration-icon">
              <BriefcaseBusiness size={65} />
            </div>
            <h3>Your Career Journey Starts Here</h3>
            <p>
              Discover opportunities. Build your future.
            </p>
            <div className="about-visual-bottom">
              <span><Users size={17} /> Job Seekers</span>
              <span><Handshake size={17} /> Employers</span>
            </div>
          </div>
        </div>
      </section>

      {/* Introduction */}
      <section className="about-intro">
        <div className="about-section-heading">
          <span>WHO WE ARE</span>
          <h2>About PattaJobs</h2>
          <p>
            Making employment opportunities more accessible
            for people across Sri Lanka.
          </p>
        </div>

        <div className="about-intro-content">
          <p>
            Finding the right job or the right person for a job
            can be challenging. PattaJobs aims to make this
            process easier by bringing job seekers, employers,
            and skilled workers together on one platform.
          </p>

          <p>
            Whether you are searching for your first job,
            looking for a new career opportunity, or seeking
            skilled workers for your business, PattaJobs aims
            to help you take the next step.
          </p>
        </div>
      </section>

      {/* Mission and Vision */}
      <section className="about-purpose">
        <div className="about-purpose-card">
          <div className="about-purpose-icon">
            <Target size={30} />
          </div>
          <h3>Our Mission</h3>
          <p>
            To make job opportunities and skilled-worker
            connections more accessible through a simple
            and user-friendly platform.
          </p>
        </div>

        <div className="about-purpose-card">
          <div className="about-purpose-icon">
            <Eye size={30} />
          </div>
          <h3>Our Vision</h3>
          <p>
            To become a trusted employment platform that
            helps connect talent with opportunities across
            Sri Lanka.
          </p>
        </div>
      </section>

      {/* Who We Serve */}
      <section className="about-audience">
        <div className="about-section-heading">
          <span>WHAT WE OFFER</span>
          <h2>Who Can Use PattaJobs?</h2>
          <p>
            A platform designed for different employment needs.
          </p>
        </div>

        <div className="about-audience-grid">
          <div className="about-audience-card">
            <div className="about-audience-icon">
              <Search size={28} />
            </div>
            <h3>Job Seekers</h3>
            <p>
              Explore available job opportunities and
              discover positions that match your skills,
              interests, and career goals.
            </p>
          </div>

          <div className="about-audience-card">
            <div className="about-audience-icon">
              <BriefcaseBusiness size={28} />
            </div>
            <h3>Employers</h3>
            <p>
              Share job opportunities and connect with
              potential candidates for your organisation.
            </p>
          </div>

          <div className="about-audience-card">
            <div className="about-audience-icon">
              <Users size={28} />
            </div>
            <h3>Skilled Workers</h3>
            <p>
              Showcase your skills and help people discover
              your services and professional experience.
            </p>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="about-why">
        <div className="about-section-heading">
          <span>WHY PATTAJOBS</span>
          <h2>Designed to Make Things Easier</h2>
        </div>

        <div className="about-why-grid">
          <div className="about-why-item">
            <ShieldCheck size={27} />
            <div>
              <h3>User-Friendly Experience</h3>
              <p>
                Simple navigation to help users explore
                the platform with ease.
              </p>
            </div>
          </div>

          <div className="about-why-item">
            <TrendingUp size={27} />
            <div>
              <h3>Career Opportunities</h3>
              <p>
                Discover employment opportunities and
                explore different career paths.
              </p>
            </div>
          </div>

          <div className="about-why-item">
            <Handshake size={27} />
            <div>
              <h3>Connecting People</h3>
              <p>
                Bringing job seekers, employers, and
                skilled workers together.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="about-cta">
        <h2>Ready to Take Your Next Step?</h2>
        <p>
          Start exploring opportunities with PattaJobs today.
        </p>
        <a href="/jobs">
          Find Opportunities <ArrowRight size={18} />
        </a>
      </section>

    </div>
  );
}

export default About;
