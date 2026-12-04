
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
  UserRoundCheck,
  Building2,
} from "lucide-react";

import "./About.css";

function About() {
  return (
    <div className="about-page">

      {/* ==============================
          HERO SECTION
      ============================== */}

      <section className="about-hero">
        <div className="about-hero-content">

          <span className="about-tag">
            ABOUT PATTAJOBS
          </span>

          <h1>
            Opportunities for Everyone.
            <span> Connections That Matter.</span>
          </h1>

          <p>
            PattaJobs is a Sri Lankan online platform
            that brings job seekers, employers, and
            skilled workers together. We aim to make
            finding employment opportunities and
            connecting with the right people simpler
            and more accessible.
          </p>

          <a href="/jobs" className="about-primary-btn">
            Explore Opportunities
            <ArrowRight size={18} />
          </a>

        </div>
      </section>


      {/* ==============================
          INTRODUCTION
      ============================== */}

      <section className="about-intro">

        <div className="about-section-heading">
          <span>WHO WE ARE</span>

          <h2>About PattaJobs</h2>

          <p>
            A platform built around the employment
            and skilled-service needs of Sri Lanka.
          </p>
        </div>

        <div className="about-intro-content">

          <p>
            Finding suitable employment or recruiting
            the right person can take time and effort.
            At PattaJobs, we believe these connections
            should be easier to make. That is why we
            created a platform where people can explore
            job opportunities and businesses can reach
            potential candidates.
          </p>

          <p>
            But employment is not the only opportunity
            we focus on. Many skilled individuals have
            valuable abilities and services to offer.
            PattaJobs also provides a space for skilled
            workers to showcase their services and help
            people find the right person for their needs.
          </p>

          <p>
            Whether you are looking for a job, hiring
            employees, or offering your professional
            skills, PattaJobs aims to bring these needs
            together in one convenient place.
          </p>

        </div>
      </section>


      {/* ==============================
          MISSION AND VISION
      ============================== */}

      <section className="about-purpose">

        <div className="about-purpose-card">

          <div className="about-purpose-icon">
            <Target size={30} />
          </div>

          <h3>Our Mission</h3>

          <p>
            To make employment opportunities and
            skilled-service connections more accessible
            by providing a simple platform where people
            can find opportunities and connect with
            the right individuals.
          </p>

        </div>


        <div className="about-purpose-card">

          <div className="about-purpose-icon">
            <Eye size={30} />
          </div>

          <h3>Our Vision</h3>

          <p>
            To grow into a recognised employment and
            skilled-services platform in Sri Lanka,
            helping individuals and businesses discover
            opportunities and build meaningful connections.
          </p>

        </div>

      </section>


      {/* ==============================
          WHO WE SERVE
      ============================== */}

      <section className="about-audience">

        <div className="about-section-heading">

          <span>OUR COMMUNITY</span>

          <h2>Who Is PattaJobs For?</h2>

          <p>
            Different people have different needs.
            Our platform brings them together.
          </p>

        </div>


        <div className="about-audience-grid">

          {/* Job Seekers */}

          <div className="about-audience-card">

            <div className="about-audience-icon">
              <Search size={28} />
            </div>

            <h3>Job Seekers</h3>

            <p>
              Looking for your next career opportunity?
              Browse available vacancies, explore
              different industries, and find job
              opportunities that match your interests
              and qualifications.
            </p>

          </div>


          {/* Employers */}

          <div className="about-audience-card">

            <div className="about-audience-icon">
              <Building2 size={28} />
            </div>

            <h3>Employers</h3>

            <p>
              Looking for the right people for your
              business? Publish job vacancies and
              connect with individuals who may be
              suitable for your organisation.
            </p>

          </div>


          {/* Skilled Workers */}

          <div className="about-audience-card">

            <div className="about-audience-icon">
              <UserRoundCheck size={28} />
            </div>

            <h3>Skilled Workers</h3>

            <p>
              Have a skill or service to offer?
              Create a professional presence,
              showcase your abilities, and help
              potential customers discover your services.
            </p>

          </div>

        </div>

      </section>


      {/* ==============================
          WHY CHOOSE PATTAJOBS
      ============================== */}

      <section className="about-why">

        <div className="about-section-heading">

          <span>WHY PATTAJOBS</span>

          <h2>Making Connections Easier</h2>

          <p>
            We focus on making the process of finding
            opportunities and connecting with people
            straightforward.
          </p>

        </div>


        <div className="about-why-grid">

          <div className="about-why-item">

            <ShieldCheck size={27} />

            <div>
              <h3>Simple and Accessible</h3>

              <p>
                An easy-to-use platform designed to
                help people explore job opportunities
                and services without unnecessary complexity.
              </p>
            </div>

          </div>


          <div className="about-why-item">

            <TrendingUp size={27} />

            <div>
              <h3>More Opportunities</h3>

              <p>
                Helping job seekers discover vacancies
                and skilled workers introduce their
                services to potential customers.
              </p>
            </div>

          </div>


          <div className="about-why-item">

            <Handshake size={27} />

            <div>
              <h3>Connecting People</h3>

              <p>
                Bringing individuals, employers,
                businesses, and skilled professionals
                together through one platform.
              </p>
            </div>

          </div>

        </div>

      </section>


      {/* ==============================
          BOTTOM CTA
      ============================== */}

      <section className="about-cta">

        <h2>Your Next Opportunity Starts Here.</h2>

        <p>
          Whether you are searching for a job or
          looking to find the right people, explore
          what PattaJobs has to offer.
        </p>

        <a href="/jobs">
          Explore Opportunities
          <ArrowRight size={18} />
        </a>

      </section>

    </div>
  );
}

export default About;
