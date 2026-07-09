import { Link } from 'react-router-dom'
import { useGetSettingsQuery } from '@/features/settings/settingsApi'
import { useSelector } from 'react-redux'
import { Facebook, Instagram, Youtube, Music2, ShieldCheck } from 'lucide-react'

export default function TopBar() {
  const { data: settingsData } = useGetSettingsQuery()
  const settings = settingsData?.data?.settings || {}
  const social = settings.social || {}
  const campaign = settings.campaign || {}
  const { user } = useSelector((s) => s.auth)

  // Build offer text from campaign if active, fallback to tagline
  const offerText = campaign.isActive && campaign.name
    ? `🎉 ${campaign.name}${campaign.discountPercent ? ` — ${campaign.discountPercent}% OFF!` : ''}`
    : settings.company?.tagline || ''

  const socialLinks = [
    { href: social.facebook, icon: Facebook, label: 'Facebook' },
    { href: social.instagram, icon: Instagram, label: 'Instagram' },
    { href: social.youtube, icon: Youtube, label: 'YouTube' },
    { href: social.tiktok, icon: Music2, label: 'TikTok' },
  ].filter((s) => s.href)

  return (
    <div className="top-bar">
      {/* Offer Text */}
      <div className="top-bar__offer">
        {offerText && <span>{offerText}</span>}
      </div>

      {/* Right: Socials + Admin */}
      <div className="top-bar__right">
        {socialLinks.map(({ href, icon: Icon, label }) => (
          <a
            key={label}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            className="top-bar__social-link"
          >
            <Icon size={16} />
          </a>
        ))}

        {/* Divider */}
        {socialLinks.length > 0 && (
          <span className="top-bar__divider" />
        )}

        {/* Admin Login */}
        {!user || user?.role === 'customer' ? (
          <Link to="/admin/login" className="top-bar__admin-link">
            <ShieldCheck size={14} />
            <span>Admin</span>
          </Link>
        ) : (
          <Link to="/admin" className="top-bar__admin-link">
            <ShieldCheck size={14} />
            <span>Dashboard</span>
          </Link>
        )}
      </div>
    </div>
  )
}
