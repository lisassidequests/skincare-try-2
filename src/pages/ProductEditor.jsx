import { useNavigate, useParams } from 'react-router-dom'
import { Camera } from 'lucide-react'
import { useApp } from '../context/AppContext'
import BackLink from '../components/BackLink'
import ProductForm from '../components/ProductForm'
import { useToast } from '../components/Toast'
import { Button, Card, PageHeader } from '../components/ui'
import NotFound from './NotFound'

/** Manual "add product" and "edit product" share this page. */
export default function ProductEditor() {
  const { id } = useParams()
  const { productsById, addProduct, updateProduct } = useApp()
  const navigate = useNavigate()
  const toast = useToast()
  const editing = Boolean(id)
  const product = editing ? productsById[id] : null
  if (editing && !product) return <NotFound what="product" />

  const onSubmit = (values) => {
    if (editing) {
      updateProduct(id, values)
      toast('Changes saved')
      navigate(`/products/${id}`)
    } else {
      const created = addProduct(values)
      toast('Product added to your shelf')
      navigate(`/products/${created.id}`)
    }
  }

  return (
    <div className="animate-fade-in mx-auto max-w-xl">
      <PageHeader
        back={<BackLink />}
        title={editing ? 'Edit product' : 'Add a product'}
        subtitle={editing ? product.name : 'Enter the details yourself — handy for DIY or hard-to-photograph products.'}
      />
      {!editing && (
        <Card className="mb-4 flex items-center justify-between gap-3 bg-brand-50/60 p-3 ring-brand-100">
          <p className="text-sm text-stone-600">Faster: let us read the label for you.</p>
          <Button to="/scan" size="sm" variant="secondary"><Camera className="h-4 w-4" /> Scan instead</Button>
        </Card>
      )}
      <Card className="p-5">
        <ProductForm initial={product || undefined} onSubmit={onSubmit} onCancel={() => navigate(-1)} submitLabel={editing ? 'Save changes' : 'Add product'} />
      </Card>
    </div>
  )
}
