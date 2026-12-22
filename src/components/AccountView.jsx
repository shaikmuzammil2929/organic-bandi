import { useRef } from 'react';
import {
  Camera,
  Edit3,
  Package,
  Heart,
  BadgePercent,
  Coins,
  MapPin,
  Headphones,
  FileText,
  ShieldCheck,
  LogOut,
  ChevronRight,
} from 'lucide-react';
import { ACCOUNT_MENU, ACCOUNT_STATS } from '../data/mockData';

function StatIcon({ icon, color }) {
  switch (icon) {
    case 'box':
      return <Package size={20} color={color} />;
    case 'heart':
      return <Heart size={20} color={color} />;
    case 'percent':
      return <BadgePercent size={20} color={color} />;
    case 'coin':
      return <Coins size={20} color={color} />;
    default:
      return <Package size={20} color={color} />;
  }
}

function MenuIcon({ icon }) {
  switch (icon) {
    case 'box':
      return <Package size={18} />;
    case 'pin':
      return <MapPin size={18} />;
    case 'heart':
      return <Heart size={18} />;
    case 'coupon':
      return <BadgePercent size={18} />;
    case 'coins':
      return <Coins size={18} />;
    case 'headphones':
      return <Headphones size={18} />;
    case 'file':
      return <FileText size={18} />;
    case 'shield':
      return <ShieldCheck size={18} />;
    case 'logout':
      return <LogOut size={18} />;
    default:
      return <Package size={18} />;
  }
}

export default function AccountView({
  profile,
  ordersCount,
  wishlistCount,
  onEditProfile,
  onChangeAvatar,
  onNavigate,
  onOpenSection,
  onShowToast,
}) {
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChangeAvatar(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />

      {/* Profile Banner */}
      <div
        className="profile-banner"
        style={{ backgroundImage: "url('/images/banner-green.png')" }}
      >
        <div className="profile-left">
          <div
            className="profile-avatar-wrap"
            style={{ cursor: 'pointer' }}
            onClick={() => fileInputRef.current?.click()}
            title="Click to change profile picture"
          >
            <img
              src={profile.avatar || '/images/avatar-priya.jpg'}
              alt={profile.name}
              className="profile-avatar"
            />
            <button
              type="button"
              className="avatar-cam-badge"
              onClick={(e) => {
                e.stopPropagation();
                fileInputRef.current?.click();
              }}
              aria-label="Change profile photo"
            >
              <Camera size={12} />
            </button>
          </div>
          <div>
            <div className="profile-name">Hi, {profile.name}</div>
            <div className="profile-meta">{profile.email}</div>
            <div className="profile-meta">{profile.phone}</div>
          </div>
        </div>

        <button className="edit-profile-btn" onClick={onEditProfile}>
          <Edit3 size={12} /> Edit Profile
        </button>
      </div>

      {/* 4-Column Stats Row */}
      <div className="stats-grid">
        {ACCOUNT_STATS.map((stat) => {
          const val =
            stat.id === 'orders'
              ? ordersCount
              : stat.id === 'wishlist'
                ? wishlistCount
                : stat.value;
          return (
            <button
              key={stat.id}
              type="button"
              className="stat-card"
              style={{ backgroundColor: stat.bg }}
              onClick={() => {
                if (stat.id === 'orders') {
                  onNavigate('orders');
                } else {
                  onOpenSection(stat.id);
                }
              }}
            >
              <StatIcon icon={stat.icon} color={stat.iconColor} />
              <div className="stat-val">{val}</div>
              <div className="stat-lbl">{stat.label}</div>
            </button>
          );
        })}
      </div>

      {/* Account Menu Card */}
      <div className="account-menu-card">
        {ACCOUNT_MENU.map((item) => (
          <button
            key={item.id}
            type="button"
            className="account-menu-item"
            onClick={() => {
              if (item.id === 'orders') {
                onNavigate('orders');
              } else {
                onOpenSection(item.id);
              }
            }}
          >
            <div className={`account-menu-icon ${item.danger ? 'danger' : ''}`}>
              <MenuIcon icon={item.icon} />
            </div>
            <div className="account-menu-text">
              <div className={`account-menu-title ${item.danger ? 'danger' : ''}`}>
                {item.title}
              </div>
              {item.subtitle && <div className="account-menu-sub">{item.subtitle}</div>}
            </div>
            <ChevronRight size={17} color="#7d776d" />
          </button>
        ))}
      </div>
    </div>
  );
}
