import { useNavigate } from 'react-router-dom'
import { useLanguage } from '@/components/LanguageProvider'

import ProductList from './ProductList'

export default function AdminProducts() {
  const navigate = useNavigate()
  const { t, lang } = useLanguage()

  const handleEdit = (product) => {
    navigate(`/admin/products/edit/${product._id}`)
  }

  return (
    <div className="max-w-7xl mx-auto">
      <ProductList onEdit={handleEdit} />
    </div>
  )
}
