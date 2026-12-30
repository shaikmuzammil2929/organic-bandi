export default function SplashScreen({ fadingOut }) {
  return (
    <div className={`splash-screen ${fadingOut ? 'fade-out' : ''}`} role="status" aria-label="Loading Organic Bandi">
      <img
        src="/images/splash-desktop.png"
        alt="Organic Bandi — Your Health is our Wealth"
        className="splash-desktop-img"
      />
      <div className="splash-inner">
        <img
          src="/images/logo-clean.png"
          onError={(e) => {
            e.currentTarget.src = '/images/logo.png';
          }}
          alt="Organic Bandi — Your Health is our Wealth"
          className="splash-logo"
        />
        <div className="splash-loader">
          <span className="splash-loader-bar" />
        </div>
        <p className="splash-tagline">100% Pure &bull; Natural &bull; Farm Fresh</p>
      </div>
    </div>
  );
}
