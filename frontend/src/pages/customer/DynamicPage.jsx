import { useParams } from 'react-router-dom'
import { useGetSettingsQuery } from '@/features/settings/settingsApi'
import PageLoader from '@/components/shared/PageLoader'

export default function DynamicPage() {
  const { slug } = useParams()
  const { data, isLoading } = useGetSettingsQuery()
  
  if (isLoading) return <PageLoader />

  const settings = data?.data?.settings || {}
  const policies = settings.policies || {}
  
  let title = ''
  let content = ''

  // Map slugs to policy keys
  switch (slug) {
    case 'about':
      title = 'About Us'
      content = policies.about || '<p>Content coming soon.</p>'
      break
    case 'privacy-policy':
      title = 'Privacy Policy'
      content = policies.privacyPolicy || '<p>Content coming soon.</p>'
      break
    case 'terms-of-service':
      title = 'Terms of Service'
      content = policies.termsOfService || '<p>Content coming soon.</p>'
      break
    case 'refund-policy':
      title = 'Return & Refund Policy'
      content = policies.refundPolicy || '<p>Content coming soon.</p>'
      break
    default:
      title = 'Page Not Found'
      content = '<p>The page you are looking for does not exist.</p>'
  }

  return (
    <div className="container mx-auto px-4 py-16 md:py-24 max-w-4xl">
      <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-foreground mb-10 text-center">
        {title}
      </h1>
      
      {/* 
        Using prose for typography styling. 
        Note: You may need @tailwindcss/typography plugin if not already installed. 
        If not installed, we fallback to some basic text styles.
      */}
      <div 
        className="prose prose-slate dark:prose-invert max-w-none text-muted-foreground leading-relaxed
        prose-headings:text-foreground prose-headings:font-bold prose-a:text-primary hover:prose-a:text-primary/80"
        dangerouslySetInnerHTML={{ __html: content }}
      />
    </div>
  )
}
