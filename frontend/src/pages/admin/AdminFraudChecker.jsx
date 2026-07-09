import { useState } from 'react'
import { toast } from 'react-hot-toast'
import { useGetFraudulentUsersQuery, useCheckThirdPartyFraudMutation } from '@/features/admin/users/adminUsersApi'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useLanguage } from '@/components/LanguageProvider'

export default function AdminFraudChecker() {
  const { t, lang } = useLanguage()
  const [page, setPage] = useState(1)
  const { data, isLoading, refetch } = useGetFraudulentUsersQuery({ page, limit: 10 })
  const [checkFraud, { isLoading: isChecking }] = useCheckThirdPartyFraudMutation()

  const handleCheckFraud = async (id) => {
    try {
      await checkFraud(id).unwrap()
      toast.success(lang === 'bn' ? 'তৃতীয় পক্ষের ফ্রড যাচাই সম্পন্ন হয়েছে!' : 'Third-party fraud check completed!')
      refetch()
    } catch (err) {
      toast.error(lang === 'bn' ? 'ফ্রড যাচাই ব্যর্থ হয়েছে' : 'Fraud check failed')
    }
  }

  if (isLoading) return <div className="animate-pulse">{t.admin.fraudChecker.loading || (lang === 'bn' ? 'ফ্রড তথ্য লোড হচ্ছে...' : 'Loading fraud data...')}</div>

  const users = data?.data?.users || []
  const pagination = data?.data?.pagination || { pages: 1 }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-red-600">{t.admin.fraudChecker.title}</h2>
        <p className="text-muted-foreground">{t.admin.fraudChecker.subtitle}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{lang === 'bn' ? 'উচ্চ-ঝুঁকিপূর্ণ ইউজার' : 'High-Risk Users'}</CardTitle>
          <CardDescription>{lang === 'bn' ? 'আন্তরিণ নিয়ম (৩+ বাতিলকরণ) বা ম্যানুয়াল যাচাইয়ে ফ্ল্যাগ করা ইউজার।' : 'Users flagged by internal rules (3+ cancellations) or manual verification.'}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">{t.admin.users.tableUser || (lang === 'bn' ? 'ইউজার' : 'User')}</th>
                  <th className="px-4 py-3 font-medium">{lang === 'bn' ? 'ফোন' : 'Phone'}</th>
                  <th className="px-4 py-3 font-medium text-center">{lang === 'bn' ? 'বাতিল অর্ডার' : 'Cancelled Orders'}</th>
                  <th className="px-4 py-3 font-medium text-center">{t.admin.fraudChecker.tableRiskScore || (lang === 'bn' ? 'ফ্রড স্কোর' : 'Fraud Score')}</th>
                  <th className="px-4 py-3 font-medium text-center">{lang === 'bn' ? 'অবস্থা' : 'Status'}</th>
                  <th className="px-4 py-3 font-medium text-right">{t.admin.fraudChecker.tableAction}</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-6 text-muted-foreground">
                      {lang === 'bn' ? 'কোনো ফ্রডুলেন্ট ইউজার শনাক্ত হয়নি।' : 'No fraudulent users detected.'}
                    </td>
                  </tr>
                ) : (
                  users.map((user) => (
                    <tr key={user._id} className="border-t hover:bg-muted/50">
                      <td className="px-4 py-3 font-medium">{user.name}</td>
                      <td className="px-4 py-3">{user.phone}</td>
                      <td className="px-4 py-3 text-center">
                        <Badge variant="outline" className={user.totalCancelledOrders >= 3 ? "text-red-500 border-red-200 bg-red-50" : ""}>
                          {user.totalCancelledOrders || 0}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={`font-semibold ${user.fraudScore > 60 ? 'text-red-600' : 'text-slate-600'}`}>
                          {user.fraudScore || 0}/100
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        {user.isFraudulent ? (
                          <Badge className="bg-red-500 hover:bg-red-600">{lang === 'bn' ? 'ফ্রডুলেন্ট' : 'Fraudulent'}</Badge>
                        ) : (
                          <Badge variant="outline">{lang === 'bn' ? 'সন্দেহজনক' : 'Suspicious'}</Badge>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button 
                          variant="secondary" 
                          size="sm" 
                          disabled={isChecking}
                          onClick={() => handleCheckFraud(user._id)}
                        >
                          {t.admin.fraudChecker.verify || (lang === 'bn' ? 'তৃতীয় পক্ষ যাচাই' : 'Third-Party Verify')}
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          
          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="flex justify-end gap-2 mt-4">
              <Button variant="outline" disabled={page === 1} onClick={() => setPage(p => p - 1)}>{t.common.previous || 'আগেরটি'}</Button>
              <Button variant="outline" disabled={page === pagination.pages} onClick={() => setPage(p => p + 1)}>{t.common.next || 'পরেরটি'}</Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
