import { useState } from 'react';
import { MapPin, Phone, Mail, Clock, MessageCircle, Send, Leaf } from 'lucide-react';
import { BUSINESS_INFO } from '../data/mockData';

export default function ContactView({ onShowToast }) {
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);
    onShowToast('Message sent! Our team will reach out shortly.');
    e.currentTarget.reset();
  };

  return (
    <div className="contact-page">
      {/* Bright Grand Hero Banner */}
      <div
        className="contact-hero"
        style={{ backgroundImage: "url('/images/hero-bg.png')" }}
      >
        <div className="contact-hero-content">
          <span className="about-pill">
            <Leaf size={12} fill="#3b7a1e" color="#3b7a1e" /> Get in Touch
          </span>
          <h1>Contact Organic Bandi</h1>
          <p>We&apos;re here to help with orders, farm sourcing &amp; catering</p>
        </div>
      </div>

      {/* Contact Info Cards */}
      <div className="contact-grid">
        <a href={`tel:${BUSINESS_INFO.phone.replace(/\s+/g, '')}`} className="contact-info-card">
          <div className="contact-icon-box">
            <Phone size={18} color="#3b7a1e" />
          </div>
          <div>
            <div className="contact-lbl">Call Us</div>
            <div className="contact-val">{BUSINESS_INFO.phone}</div>
          </div>
        </a>

        <a href={`mailto:${BUSINESS_INFO.email}`} className="contact-info-card">
          <div className="contact-icon-box">
            <Mail size={18} color="#4e2609" />
          </div>
          <div>
            <div className="contact-lbl">Email Support</div>
            <div className="contact-val">{BUSINESS_INFO.email}</div>
          </div>
        </a>

        <div className="contact-info-card">
          <div className="contact-icon-box">
            <MapPin size={18} color="#3b7a1e" />
          </div>
          <div>
            <div className="contact-lbl">Store Address</div>
            <div className="contact-val">{BUSINESS_INFO.address}</div>
          </div>
        </div>

        <div className="contact-info-card">
          <div className="contact-icon-box">
            <Clock size={18} color="#4e2609" />
          </div>
          <div>
            <div className="contact-lbl">Business Hours</div>
            <div className="contact-val">{BUSINESS_INFO.hours}</div>
          </div>
        </div>
      </div>

      {/* WhatsApp Direct CTA */}
      <a
        href={BUSINESS_INFO.socials.whatsapp}
        target="_blank"
        rel="noopener noreferrer"
        className="contact-wa-btn"
      >
        <MessageCircle size={18} /> Chat with Us on WhatsApp
      </a>

      {/* Contact Form */}
      <form className="contact-form-card" onSubmit={handleSubmit}>
        <h2 className="contact-form-title">Send Us a Message</h2>
        <input required placeholder="Your Full Name" className="rev-input" />
        <input required type="tel" placeholder="Phone Number" className="rev-input" />
        <input required type="email" placeholder="Email Address" className="rev-input" />
        <textarea
          required
          rows={3}
          placeholder="How can we help you today?"
          className="rev-input"
        />
        <button type="submit" className="add-cart-btn" style={{ padding: '10px 14px', fontSize: 13.5 }}>
          <Send size={14} /> Send Message
        </button>
        {sent && (
          <div className="contact-sent-note">
            Thank you! Your message has been received by Organic Bandi Support.
          </div>
        )}
      </form>
    </div>
  );
}
