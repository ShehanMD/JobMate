
import {
  Mail,
  MapPin,
  MessageCircle,
  Send,
  Clock,
} from "lucide-react";
import { useState } from "react";
import "./Contact.css";

function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const recipient = "YOUR_EMAIL@gmail.com";

    const mailtoLink = `mailto:${recipient}?subject=${encodeURIComponent(
      formData.subject
    )}&body=${encodeURIComponent(
      `Name: ${formData.name}\nEmail: ${formData.email}\n\n${formData.message}`
    )}`;

    window.location.href = mailtoLink;
  };

  return (
    <div className="contact-page">
      <section className="contact-hero">
        <div className="contact-hero-content">
          <span className="contact-tag">WE'RE HERE TO HELP</span>
          <h1>Get in Touch With Us</h1>
          <p>
            Have a question, suggestion, or need assistance?
            We'd love to hear from you. Contact the PattaJobs
            team and we'll be happy to help.
          </p>
        </div>
      </section>

      <section className="contact-section">
        <div className="contact-container">

          <div className="contact-info">
            <h2>Let's Talk</h2>
            <p>
              Whether you're looking for a job, hiring employees,
              or need help using our platform, we're here for you.
            </p>

            <div className="contact-info-item">
              <div className="contact-icon">
                <Mail />
              </div>
              <div>
                <h3>Email Us</h3>
                <p>YOUR_EMAIL@gmail.com</p>
              </div>
            </div>

            <div className="contact-info-item">
              <div className="contact-icon">
                <MapPin />
              </div>
              <div>
                <h3>Our Location</h3>
                <p>Sri Lanka</p>
              </div>
            </div>

            <div className="contact-info-item">
              <div className="contact-icon">
                <Clock />
              </div>
              <div>
                <h3>Support</h3>
                <p>Send us your questions anytime.</p>
              </div>
            </div>

            <div className="contact-note">
              <MessageCircle size={22} />
              <p>
                Your feedback helps us improve PattaJobs
                and create a better experience for everyone.
              </p>
            </div>
          </div>

          <div className="contact-form-wrapper">
            <h2>Send Us a Message</h2>
            <p>Fill out the form below to contact our team.</p>

            <form onSubmit={handleSubmit}>
              <div className="contact-form-group">
                <label htmlFor="contact-name">Full Name</label>
                <input
                  id="contact-name"
                  type="text"
                  name="name"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="contact-form-group">
                <label htmlFor="contact-email">Email Address</label>
                <input
                  id="contact-email"
                  type="email"
                  name="email"
                  placeholder="Enter your email address"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="contact-form-group">
                <label htmlFor="contact-subject">Subject</label>
                <input
                  id="contact-subject"
                  type="text"
                  name="subject"
                  placeholder="What is your message about?"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="contact-form-group">
                <label htmlFor="contact-message">Message</label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows="5"
                  placeholder="Write your message here..."
                  value={formData.message}
                  onChange={handleChange}
                  required
                />
              </div>

              <button type="submit" className="contact-submit-btn">
                Send Message <Send size={18} />
              </button>
            </form>
          </div>

        </div>
      </section>
    </div>
  );
}

export default Contact;
