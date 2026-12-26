import { Instagram, Facebook, Youtube, MessageCircle, MapPin, Phone, Mail, Clock } from 'lucide-react';
import { ALL_CATEGORIES, BUSINESS_INFO } from '../data/mockData';

export default function HomeFooter({
  siteSettings,
  onNavigate,
  onSelectCategory,
  onOpenPolicy,
  onScrollToFaq,
  onOpenCatering,
}) {
  const address = siteSettings?.footerAddress || BUSINESS_INFO.address;
  const email = siteSettings?.supportEmail || BUSINESS_INFO.email;
  const logo = siteSettings?.logo || '/images/logo-clean.png';
  const socials = {
    instagram: siteSettings?.instagram || BUSINESS_INFO.socials.instagram,
    facebook: siteSettings?.facebook || BUSINESS_INFO.socials.facebook,
    youtube: siteSettings?.youtube || BUSINESS_INFO.socials.youtube,
    whatsapp: siteSettings?.whatsapp || BUSINESS_INFO.socials.whatsapp,
  };
  return (
    <footer className="home-footer">
      <div className="hf-grid">
        {/* Column 1 - Organic Bandi */}
        <div className="hf-col">
          <img
            src={logo}
            onError={(e) => {
              e.currentTarget.src = '/images/logo.png';
            }}
            alt="Organic Bandi"
            className="hf-logo"
          />
          <p className="hf-desc">
            Bringing pure, natural, and traditionally sourced organic groceries from Indian farms
            to your family&apos;s kitchen.
          </p>
          <div className="hf-motto">{BUSINESS_INFO.tagline}</div>
        </div>

        {/* Column 2 - Contact Information */}
        <div className="hf-col">
          <h3 className="hf-heading">Contact Information</h3>
          <ul className="hf-contact-list">
            <li>
              <MapPin size={14} />
              <span>{address}</span>
            </li>
            <li>
              <Phone size={14} />
              <a href={`tel:${BUSINESS_INFO.phone.replace(/\s+/g, '')}`}>{BUSINESS_INFO.phone}</a>
            </li>
            <li>
              <Mail size={14} />
              <a href={`mailto:${email}`}>{email}</a>
            </li>
            <li>
              <Clock size={14} />
              <span>{BUSINESS_INFO.hours}</span>
            </li>
          </ul>
        </div>

        {/* Column 3 - Quick Links */}
        <div className="hf-col">
          <h3 className="hf-heading">Quick Links</h3>
          <ul className="hf-link-list">
            <li><button type="button" onClick={() => onNavigate('home')}>Home</button></li>
            <li><button type="button" onClick={() => onNavigate('about')}>About Us</button></li>
            <li><button type="button" onClick={() => onNavigate('shop')}>Shop</button></li>
            <li><button type="button" onClick={onOpenCatering}>Our Services</button></li>
            <li><button type="button" onClick={onScrollToFaq}>FAQs</button></li>
            <li><button type="button" onClick={() => onNavigate('contact')}>Contact Us</button></li>
          </ul>
        </div>

        {/* Column 4 - Product Categories (Dynamic) */}
        <div className="hf-col">
          <h3 className="hf-heading">Product Categories</h3>
          <ul className="hf-link-list hf-cat-cols">
            {ALL_CATEGORIES.map((cat) => (
              <li key={cat.id}>
                <button type="button" onClick={() => onSelectCategory(cat.id)}>
                  {cat.title.replace(/\n/g, ' ')}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 5 - Follow Us */}
        <div className="hf-col">
          <h3 className="hf-heading">Follow Us</h3>
          <div className="hf-socials">
            <a
              href={socials.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="hf-social-btn"
            >
              <Instagram size={17} />
            </a>
            <a
              href={socials.facebook}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="hf-social-btn"
            >
              <Facebook size={17} />
            </a>
            <a
              href={socials.youtube}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube"
              className="hf-social-btn"
            >
              <Youtube size={17} />
            </a>
            <a
              href={socials.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              className="hf-social-btn"
            >
              <MessageCircle size={17} />
            </a>
          </div>
        </div>
      </div>

      {/* Bottom Footer Strip */}
      <div className="hf-bottom">
        <div>Copyright &copy; 2026 Organic Bandi. All Rights Reserved.</div>
        <div className="hf-policy-links">
          <button type="button" onClick={() => onOpenPolicy('privacy')}>Privacy Policy</button>
          <span>&bull;</span>
          <button type="button" onClick={() => onOpenPolicy('terms')}>Terms &amp; Conditions</button>
          <span>&bull;</span>
          <button type="button" onClick={() => onOpenPolicy('refund')}>Refund &amp; Return Policy</button>
        </div>
        <div className="hf-powered">
          Developed by{' '}
          <a
            href="https://www.codtechitsolutions.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="hf-powered-link"
          >
            Codtech IT Solutions
          </a>
        </div>
      </div>
    </footer>
  );
}
