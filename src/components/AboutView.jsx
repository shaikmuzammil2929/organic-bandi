import { Leaf, Heart, ShieldCheck, Sprout, Award, ArrowRight } from 'lucide-react';

export default function AboutView({ onNavigateShop, onContactUs }) {
  return (
    <div className="about-page">
      {/* Hero Banner */}
      <div
        className="about-hero"
        style={{ backgroundImage: "url('/images/hero-bg.png')" }}
      >
        <div className="about-hero-overlay">
          <span className="about-pill">
            <Leaf size={12} fill="#3b7a1e" color="#3b7a1e" /> Since Tradition
          </span>
          <h1>The Journey of Organic Bandi</h1>
          <p>Purity First. Quality Always. A Healthier Tomorrow.</p>
        </div>
      </div>

      {/* Our Story */}
      <section className="about-card">
        <div className="about-sec-head">
          <Sprout size={18} color="#3b7a1e" />
          <h2>Our Story</h2>
        </div>
        <p className="about-text">
          At Organic Bandi, we believe that purity should always come first. Our journey is inspired
          by the traditional Indian way of living, where natural ingredients, authentic flavours,
          and quality food were an essential part of everyday life.
        </p>
        <p className="about-text">
          We are passionate about bringing the goodness of nature closer to every home. Organic
          Bandi focuses on carefully selected organic and natural products that celebrate
          traditional food habits and a healthier lifestyle.
        </p>
        <p className="about-text">
          From everyday kitchen essentials to carefully selected natural products, our goal is to
          make quality and purity a priority in every household.
        </p>
        <p className="about-text">
          For us, Organic Bandi is more than a brand. It is a commitment to bringing trust,
          tradition, and natural goodness into your kitchen.
        </p>
        <div className="about-quote">
          Purity First. Quality Always. A Healthier Tomorrow.
        </div>
      </section>

      {/* Mission & Vision */}
      <div className="about-two-col">
        <section className="about-card">
          <div className="about-sec-head">
            <Heart size={18} color="#4e2609" />
            <h2>Our Mission</h2>
          </div>
          <p className="about-text">
            To make 100% chemical-free, farm-fresh organic groceries, wood-pressed oils, A2 dairy,
            and traditional Indian foods accessible and affordable for every family.
          </p>
        </section>

        <section className="about-card">
          <div className="about-sec-head">
            <Award size={18} color="#3b7a1e" />
            <h2>Our Vision</h2>
          </div>
          <p className="about-text">
            To revive India&apos;s timeless food wisdom and build a trusted farm-to-kitchen
            ecosystem that empowers local organic farmers and nourishes future generations.
          </p>
        </section>
      </div>

      {/* Why Choose Organic Bandi? */}
      <section className="about-card">
        <div className="about-sec-head">
          <ShieldCheck size={18} color="#3b7a1e" />
          <h2>Why Choose Organic Bandi?</h2>
        </div>
        <div className="about-points">
          <div className="about-point">
            <strong>Direct Farm Sourcing</strong>
            <span>Partnering directly with trusted organic farmers across Telangana &amp; India.</span>
          </div>
          <div className="about-point">
            <strong>Traditional Processing</strong>
            <span>Wood-pressed oils, stone-ground flours, and bilona-churned A2 desi ghee.</span>
          </div>
          <div className="about-point">
            <strong>Zero Chemicals</strong>
            <span>No synthetic pesticides, artificial colours, or hidden preservatives.</span>
          </div>
          <div className="about-point">
            <strong>Fresh Hygienic Packing</strong>
            <span>Small-batch packing in sealed glass jars and food-grade pouches.</span>
          </div>
        </div>
      </section>

      {/* Our Commitment to Purity */}
      <section className="about-card about-purity-box">
        <div className="about-sec-head">
          <Leaf size={18} color="#3b7a1e" />
          <h2>Our Commitment to Purity</h2>
        </div>
        <p className="about-text">
          Every batch of grains, pulses, spices, and cold-pressed oils undergoes strict quality
          checks before reaching your kitchen—ensuring authentic aroma, natural nutrition, and
          complete peace of mind for your loved ones.
        </p>

        <div className="about-cta-row">
          <button type="button" className="add-cart-btn" onClick={onNavigateShop}>
            Explore Organic Shop <ArrowRight size={14} />
          </button>
          <button type="button" className="pd-buy-btn" onClick={onContactUs}>
            Contact Us
          </button>
        </div>
      </section>
    </div>
  );
}
