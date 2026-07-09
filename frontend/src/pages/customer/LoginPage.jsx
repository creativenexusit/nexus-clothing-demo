import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import { useSendOTPMutation, useVerifyOTPMutation } from '@/features/auth/authApi'
import { useGetSettingsQuery } from '@/features/settings/settingsApi'
import { getImageUrl } from '@/utils/getImageUrl'
import { useLanguage } from '@/components/LanguageProvider'
import {
  Phone,
  User,
  ArrowRight,
  RefreshCw,
  ChevronLeft,
  ShieldCheck,
  Lock,
  KeyRound,
} from 'lucide-react'

// ─── OTP Input Component ──────────────────────────────────────────────────────
function OtpInput({ value, onChange, disabled }) {
  const inputsRef = useRef([])
  const digits = value.split('')

  const handleChange = (index, e) => {
    const val = e.target.value.replace(/\D/g, '')
    if (!val) return
    const newDigits = [...digits]
    newDigits[index] = val[val.length - 1]
    const newValue = newDigits.join('').slice(0, 6)
    onChange(newValue)
    if (val && index < 5) {
      inputsRef.current[index + 1]?.focus()
    }
  }

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace') {
      const newDigits = [...digits]
      if (newDigits[index]) {
        newDigits[index] = ''
        onChange(newDigits.join(''))
      } else if (index > 0) {
        inputsRef.current[index - 1]?.focus()
        const prev = [...digits]
        prev[index - 1] = ''
        onChange(prev.join(''))
      }
    }
    if (e.key === 'ArrowLeft' && index > 0) inputsRef.current[index - 1]?.focus()
    if (e.key === 'ArrowRight' && index < 5) inputsRef.current[index + 1]?.focus()
  }

  const handlePaste = (e) => {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    onChange(pasted)
    const focusIdx = Math.min(pasted.length, 5)
    inputsRef.current[focusIdx]?.focus()
  }

  return (
    <div className="flex gap-2 justify-center">
      {Array.from({ length: 6 }).map((_, i) => (
        <input
          key={i}
          ref={(el) => (inputsRef.current[i] = el)}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={digits[i] || ''}
          disabled={disabled}
          autoFocus={i === 0}
          onChange={(e) => handleChange(i, e)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onPaste={handlePaste}
          className={[
            'w-11 h-14 text-center text-xl font-bold rounded-xl border-2 outline-none',
            'bg-white/10 backdrop-blur-sm transition-all duration-200',
            'text-foreground',
            digits[i]
              ? 'border-primary shadow-[0_0_0_3px_hsl(var(--primary)/0.2)]'
              : 'border-border hover:border-primary/50 focus:border-primary focus:shadow-[0_0_0_3px_hsl(var(--primary)/0.2)]',
            disabled ? 'opacity-50 cursor-not-allowed' : '',
            i === 2 ? 'mr-2' : '',
          ].join(' ')}
        />
      ))}
    </div>
  )
}

// ─── Main LoginPage ───────────────────────────────────────────────────────────
export default function LoginPage() {
  const navigate = useNavigate()
  const { t } = useLanguage()
  const L = t.login

  const [tab, setTab] = useState('login')   // 'login' | 'signup'
  const [step, setStep] = useState(1)       // 1: phone, 2: otp
  const [phone, setPhone] = useState('')
  const [name, setName] = useState('')
  const [otp, setOtp] = useState('')
  const [countdown, setCountdown] = useState(0)

  const [sendOTP, { isLoading: isSending }] = useSendOTPMutation()
  const [verifyOTP, { isLoading: isVerifying }] = useVerifyOTPMutation()

  const { data: settingsData } = useGetSettingsQuery()
  const company = settingsData?.data?.settings?.company

  // Countdown timer
  useEffect(() => {
    if (countdown <= 0) return
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000)
    return () => clearTimeout(timer)
  }, [countdown])

  const handleSendOTP = async (e) => {
    e.preventDefault()
    if (!phone) return toast.error(L.phoneLabel + ' ' + L.required)
    if (tab === 'signup' && !name.trim()) return toast.error(L.nameLabel + ' ' + L.required)

    const payload = tab === 'signup' ? { phone, name } : { phone }

    try {
      const res = await sendOTP(payload).unwrap()
      if (res.autoLogin) {
        toast.success(res.message || 'Login successful!')
        navigate('/dashboard')
      } else {
        toast.success(res.message || 'OTP sent')
        setStep(2)
        setCountdown(60)
      }
    } catch (err) {
      toast.error(err?.data?.message || 'Failed. Please try again.')
    }
  }

  const handleVerifyOTP = async (e) => {
    e.preventDefault()
    if (otp.length !== 6) return toast.error('Enter a valid 6-digit OTP')

    try {
      const res = await verifyOTP({ phone, otp }).unwrap()
      toast.success(res.message || 'Verified!')
      navigate('/dashboard')
    } catch (err) {
      toast.error(err?.data?.message || 'Invalid OTP')
    }
  }

  const handleResendOTP = async () => {
    if (countdown > 0) return
    const payload = tab === 'signup' ? { phone, name } : { phone }
    try {
      const res = await sendOTP(payload).unwrap()
      if (res.autoLogin) {
        toast.success(res.message || 'Login successful!')
        navigate('/dashboard')
      } else {
        toast.success('OTP resent')
        setCountdown(60)
        setOtp('')
      }
    } catch (err) {
      toast.error(err?.data?.message || 'Failed')
    }
  }

  const handleTabChange = (newTab) => {
    setTab(newTab)
    setStep(1)
    setPhone('')
    setName('')
    setOtp('')
    setCountdown(0)
  }

  const inputClass = [
    'w-full pl-10 pr-4 py-3 rounded-xl border border-border/70 bg-background/60 backdrop-blur-sm',
    'text-foreground placeholder:text-muted-foreground text-sm',
    'focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary',
    'hover:border-primary/40 transition-all duration-200',
  ].join(' ')

  const submitBtnClass = [
    'group w-full py-3.5 px-6 rounded-xl font-semibold text-sm text-white',
    'bg-gradient-to-r from-violet-600 to-purple-600',
    'hover:from-violet-500 hover:to-purple-500',
    'shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50',
    'transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0',
    'disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0',
    'flex items-center justify-center gap-2',
  ].join(' ')

  return (
    <div className="min-h-[90vh] flex items-center justify-center px-4 py-10">
      {/* Background blobs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden -z-10">
        <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-violet-500/5 blur-3xl" />
      </div>

      <div className="w-full max-w-md">
        {/* Card */}
        <div className="relative rounded-3xl border border-border/60 bg-background/80 backdrop-blur-2xl shadow-2xl shadow-primary/10 overflow-hidden">
          {/* Top gradient strip */}
          <div className="h-1 w-full bg-gradient-to-r from-violet-500 via-purple-500 to-cyan-500" />

          <div className="px-8 pt-8 pb-10">
            {/* Logo / Brand */}
            <div className="flex flex-col items-center mb-8">
              {company?.lightLogo?.url ? (
                <div className="mb-4">
                  <img
                    src={getImageUrl(company.lightLogo.url)}
                    alt={company?.name || 'Logo'}
                    className={`max-h-12 object-contain ${company.darkLogo?.url ? 'dark:hidden' : ''}`}
                  />
                  {company.darkLogo?.url && (
                    <img
                      src={getImageUrl(company.darkLogo.url)}
                      alt={company?.name || 'Logo'}
                      className="max-h-12 object-contain hidden dark:block"
                    />
                  )}
                </div>
              ) : (
                <div className="mb-4 flex items-center gap-2">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-purple-500/30">
                    <KeyRound className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-2xl font-bold bg-gradient-to-r from-violet-500 to-cyan-400 bg-clip-text text-transparent">
                    {company?.name || 'Smart Clothing'}
                  </span>
                </div>
              )}

              {step === 1 ? (
                <>
                  <h1 className="text-2xl font-bold text-foreground text-center">
                    {tab === 'login' ? L.welcomeTitle : L.signupTitle}
                  </h1>
                  <p className="text-sm text-muted-foreground text-center mt-1">
                    {tab === 'login' ? L.welcomeSubtitle : L.signupSubtitle}
                  </p>
                </>
              ) : (
                <>
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500/20 to-purple-600/20 border border-primary/20 flex items-center justify-center mb-2">
                    <ShieldCheck className="w-7 h-7 text-primary" />
                  </div>
                  <h1 className="text-xl font-bold text-foreground text-center">{L.otpTitle}</h1>
                  <p className="text-sm text-muted-foreground text-center mt-1">
                    <span className="font-semibold text-foreground">{phone}</span> {L.otpSubtitle}
                  </p>
                </>
              )}
            </div>

            {/* Step 1: Phone Form */}
            {step === 1 && (
              <>
                {/* Tab Switcher */}
                <div className="flex bg-muted/60 rounded-2xl p-1 mb-6 gap-1">
                  {[
                    { key: 'login',  label: L.tabLogin },
                    { key: 'signup', label: L.tabSignup },
                  ].map(({ key, label }) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleTabChange(key)}
                      className={[
                        'flex-1 py-2.5 text-sm font-semibold rounded-xl transition-all duration-300',
                        tab === key
                          ? 'bg-background text-foreground shadow-sm border border-border/50'
                          : 'text-muted-foreground hover:text-foreground',
                      ].join(' ')}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <form onSubmit={handleSendOTP} className="space-y-4">
                  {/* Name field (signup only) */}
                  {tab === 'signup' && (
                    <div className="group">
                      <label className="text-sm font-medium text-foreground mb-1.5 block">
                        {L.nameLabel} <span className="text-destructive text-xs">*</span>
                      </label>
                      <div className="relative">
                        <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                        <input
                          type="text"
                          placeholder={L.namePlaceholder}
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          autoComplete="name"
                          className={inputClass}
                        />
                      </div>
                    </div>
                  )}

                  {/* Phone field */}
                  <div className="group">
                    <label className="text-sm font-medium text-foreground mb-1.5 block">
                      {L.phoneLabel} <span className="text-destructive text-xs">*</span>
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                      <input
                        type="tel"
                        placeholder={L.phonePlaceholder}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        autoComplete="tel"
                        autoFocus
                        className={inputClass}
                      />
                    </div>
                  </div>

                  {/* Submit */}
                  <button type="submit" disabled={isSending} className={submitBtnClass}>
                    {isSending ? (
                      <span className="flex items-center gap-2">
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        {L.sending}
                      </span>
                    ) : (
                      <span className="flex items-center gap-2">
                        {tab === 'login' ? L.loginBtn : L.signupBtn}
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </span>
                    )}
                  </button>
                </form>

                <p className="text-xs text-muted-foreground text-center mt-5 flex items-center justify-center gap-1.5">
                  <Lock className="w-3 h-3" />
                  {L.secure}
                </p>
              </>
            )}

            {/* Step 2: OTP Form */}
            {step === 2 && (
              <form onSubmit={handleVerifyOTP} className="space-y-6">
                <OtpInput value={otp} onChange={setOtp} disabled={isVerifying} />

                <button type="submit" disabled={isVerifying || otp.length !== 6} className={submitBtnClass}>
                  {isVerifying ? (
                    <span className="flex items-center gap-2">
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      {L.verifying}
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4" />
                      {L.verifyBtn}
                    </span>
                  )}
                </button>

                <div className="flex items-center justify-between text-sm">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    {L.changePhone}
                  </button>

                  <button
                    type="button"
                    onClick={handleResendOTP}
                    disabled={countdown > 0 || isSending}
                    className={[
                      'font-medium transition-colors',
                      countdown > 0 || isSending
                        ? 'text-muted-foreground cursor-not-allowed'
                        : 'text-primary hover:text-primary/80',
                    ].join(' ')}
                  >
                    {isSending ? (
                      <span className="flex items-center gap-1">
                        <RefreshCw className="w-3 h-3 animate-spin" /> {L.resending}
                      </span>
                    ) : countdown > 0 ? (
                      `${L.resendWait} (${countdown}s)`
                    ) : (
                      L.resend
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Bottom hint */}
        <p className="text-center text-xs text-muted-foreground mt-5">
          {tab === 'login' ? (
            <>
              {L.newUser}{' '}
              <button onClick={() => handleTabChange('signup')} className="text-primary font-medium hover:underline">
                {L.createAccount}
              </button>
            </>
          ) : (
            <>
              {L.hasAccount}{' '}
              <button onClick={() => handleTabChange('login')} className="text-primary font-medium hover:underline">
                {L.goLogin}
              </button>
            </>
          )}
        </p>
      </div>
    </div>
  )
}
