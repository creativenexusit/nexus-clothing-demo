import { Link } from 'react-router-dom'
import { useGetSettingsQuery } from '@/features/settings/settingsApi'
import { getImageUrl } from '@/utils/getImageUrl'
import { 
  Facebook, Instagram, Youtube, MessageCircle, MapPin, 
  Phone, Mail, ArrowUp, ShieldCheck, CreditCard, Apple, Play
} from 'lucide-react'
import { useLanguage } from '@/components/LanguageProvider'

// Payment Logos
import bkashLogo from '@/logo/bkash.png'
import nagadLogo from '@/logo/nagad.png'
import visaLogo from '@/logo/visa.png'
import mastercardLogo from '@/logo/mastercard.png'
import rocketLogo from '@/logo/rocket.png'

export default function CustomerFooter() {
  const { data: settingsData } = useGetSettingsQuery()
  const settings = settingsData?.data?.settings || {}
  const { t, lang } = useLanguage()

  const company = settings.company || {}
  const social = settings.social || {}
  const logoUrl = getImageUrl(company.lightLogo)
  const darkLogoUrl = getImageUrl(company.darkLogo) || logoUrl

  const currentYear = new Date().getFullYear()

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer className="relative bg-[#050505] text-white pt-24 pb-12 mt-auto overflow-hidden border-t border-white/5">
      {/* Background Texture & Glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px] -translate-y-1/2" />
        <div className="absolute inset-0 bg-[radial-gradient(#ffffff05_1px,transparent_1px)] [background-size:20px_20px]" />
      </div>
      
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-16 lg:gap-8 mb-20">
          
          {/* Brand & Manifesto - 4 cols */}
          <div className="lg:col-span-4 space-y-10">
            <Link to="/" className="inline-block group">
              {logoUrl ? (
                <img src={darkLogoUrl} alt={company.name} className="h-12 w-auto object-contain transition-transform duration-500 group-hover:scale-105" />
              ) : (
                <span className="text-3xl font-black tracking-tighter text-white">
                  {company.name || 'SMART'}<span className="text-primary italic">.</span>
                </span>
              )}
            </Link>
            
            <p className="text-gray-400 text-base leading-relaxed max-w-sm">
              {company.description || company.tagline || 'Redefining modern fashion with a focus on premium quality, sustainable practices, and timeless aesthetics for the contemporary individual.'}
            </p>

            <div className="flex items-center gap-5">
              {[
                { icon: Facebook, href: social.facebook, color: 'text-[#1877F2]' },
                { icon: Instagram, href: social.instagram, color: 'text-[#E4405F]' },
                { icon: Youtube, href: social.youtube, color: 'text-[#FF0000]' },
                { icon: MessageCircle, href: social.whatsappLink, color: 'text-[#25D366]' },
              ].filter(s => s.href).map((s, i) => (
                <a 
                  key={i} 
                  href={s.href} 
                  target="_blank" 
                  rel="noreferrer" 
                  className="group relative"
                >
                  <div className="absolute inset-0 bg-white/10 rounded-2xl blur-0 group-hover:blur-md transition-all duration-300 opacity-0 group-hover:opacity-100" />
                  <div className="relative w-12 h-12 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center justify-center text-gray-400 transition-all duration-500 group-hover:border-white/20 group-hover:text-white group-hover:-translate-y-1">
                    <s.icon size={20} className="transition-transform group-hover:scale-110" />
                  </div>
                </a>
              ))}
            </div>
          </div>

          {/* Quick Navigation - 2 cols */}
          <div className="lg:col-span-2 space-y-8">
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-primary/80">{t.footer.quickLinks}</h3>
            <ul className="space-y-5">
              {[
                { name: t.nav.home, path: '/' },
                { name: t.footer.shopAll, path: '/products' },
                { name: t.nav.categories, path: '/categories' },
                { name: t.footer.offers, path: '/campaigns' },
                { name: t.footer.myAccount, path: '/login' },
              ].map(link => (
                <li key={link.path}>
                  <Link to={link.path} className="text-sm font-medium text-gray-400 hover:text-white transition-all flex items-center gap-3 group">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary scale-0 group-hover:scale-100 transition-transform duration-300" />
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Support - 2 cols */}
          <div className="lg:col-span-2 space-y-8">
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-primary/80">{t.footer.support}</h3>
            <ul className="space-y-5">
              {[
                { name: t.footer.aboutUs, path: '/pages/about' },
                { name: t.footer.privacy, path: '/pages/privacy-policy' },
                { name: t.footer.terms, path: '/pages/terms-of-service' },
                { name: t.footer.refund, path: '/pages/refund-policy' },
                { name: t.footer.contactSupport, path: '/contact' },
              ].map(link => (
                <li key={link.path}>
                  <Link to={link.path} className="text-sm font-medium text-gray-400 hover:text-white transition-all flex items-center gap-3 group">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary scale-0 group-hover:scale-100 transition-transform duration-300" />
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Experience & App - 4 cols */}
          <div className="lg:col-span-4 space-y-10">
            <div className="space-y-6">
              <h3 className="text-xs font-black uppercase tracking-[0.2em] text-primary/80">Experience Our App</h3>
              <p className="text-sm text-gray-500 leading-relaxed">
                Shop on the go and get exclusive access to limited drops and early sales.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <button className="flex items-center gap-3 px-5 py-3 rounded-2xl bg-white/[0.03] border border-white/10 hover:bg-white/[0.06] hover:border-white/20 transition-all group active:scale-95">
                  <Apple size={24} className="text-white" />
                  <div className="text-left">
                    <p className="text-[10px] text-gray-500 font-bold uppercase leading-none mb-1">Download on</p>
                    <p className="text-sm font-bold leading-none">App Store</p>
                  </div>
                </button>
                <button className="flex items-center gap-3 px-5 py-3 rounded-2xl bg-white/[0.03] border border-white/10 hover:bg-white/[0.06] hover:border-white/20 transition-all group active:scale-95">
                  <Play size={22} className="text-white" />
                  <div className="text-left">
                    <p className="text-[10px] text-gray-500 font-bold uppercase leading-none mb-1">Get it on</p>
                    <p className="text-sm font-bold leading-none">Google Play</p>
                  </div>
                </button>
              </div>
            </div>

            <div className="pt-6 space-y-4">
              <h3 className="text-xs font-black uppercase tracking-[0.2em] text-primary/80">{t.footer.contactUs}</h3>
              <div className="space-y-3">
                <p className="text-sm text-gray-400 flex items-center gap-3">
                  <Phone size={14} className="text-primary" /> {company.phone}
                </p>
                <p className="text-sm text-gray-400 flex items-center gap-3">
                  <Mail size={14} className="text-primary" /> {company.email}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="pt-10 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-10">
          <div className="flex flex-col md:flex-row items-center gap-10">
            <div className="flex items-center gap-3">
              <span className="text-[12px] text-gray-600 font-medium tracking-wide">&copy; {currentYear}</span>
              {darkLogoUrl ? (
                <img src={darkLogoUrl} alt={company.name} className="h-4 w-auto opacity-50 hover:opacity-100 transition-opacity" />
              ) : (
                <span className="text-[12px] text-gray-600 font-medium tracking-wide">{company.name}</span>
              )}
              <span className="text-[12px] text-gray-600 font-medium tracking-wide">All Rights Reserved.</span>
            </div>
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2 text-[11px] text-gray-500 font-bold uppercase tracking-widest">
                <ShieldCheck size={14} className="text-emerald-500/80" />
                PCI DSS Compliant
              </div>
              <div className="flex items-center gap-2 text-[11px] text-gray-500 font-bold uppercase tracking-widest">
                <CreditCard size={14} className="text-primary/80" />
                Instant Refund
              </div>
            </div>
          </div>

          <div className="flex items-center gap-8">
            <div className="flex gap-4 items-center">
              <img src={bkashLogo} alt="bkash" className="h-6 w-auto" />
              <img src={nagadLogo} alt="nagad" className="h-6 w-auto" />
              <img src={rocketLogo} alt="rocket" className="h-6 w-auto" />
              <img src={visaLogo} alt="visa" className="h-4 w-auto" />
              <img src={mastercardLogo} alt="mastercard" className="h-6 w-auto" />
            </div>
            
            <button 
              onClick={scrollToTop}
              className="group relative w-12 h-12 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center justify-center text-gray-400 hover:bg-primary hover:text-white transition-all duration-500 active:scale-90"
              aria-label="Back to top"
            >
              <div className="absolute inset-0 bg-primary/20 rounded-2xl blur-lg opacity-0 group-hover:opacity-100 transition-opacity animate-pulse" />
              <ArrowUp size={20} className="relative z-10 group-hover:-translate-y-1 transition-transform" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  )
}
