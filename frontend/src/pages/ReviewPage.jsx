import { useState, useEffect } from 'react'
import { getProducts, saveSelection, exportSelections } from '../services/api'
import ProductCard from '../components/ProductCard'

function ReviewPage({ jobId }) {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)
  const [exporting, setExporting] = useState(false)

  useEffect(() => {
    loadProducts()
  }, [jobId])

  const loadProducts = async () => {
    try {
      const data = await getProducts(jobId)
      setProducts(data.products)
      setLoading(false)
    } catch (err) {
      setError(err.message)
      setLoading(false)
    }
  }

  const handleSelectionChange = async (productId, selectedImages) => {
    setSaving(true)
    try {
      await saveSelection(jobId, productId, selectedImages)

      setProducts(products.map(p =>
        p.id === productId ? { ...p, selectedImages } : p
      ))
    } catch (err) {
      alert('Error al guardar la selección: ' + err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleExport = async () => {
    setExporting(true)
    try {
      await exportSelections(jobId)
      alert('Imágenes exportadas exitosamente!')
    } catch (err) {
      alert('Error al exportar: ' + err.message)
    } finally {
      setExporting(false)
    }
  }

  const selectedCount = products.filter(p => p.selectedImages && p.selectedImages.length > 0).length

  if (loading) {
    return <div className="loading">Cargando productos...</div>
  }

  if (error) {
    return <div className="error">{error}</div>
  }

  return (
    <div>
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2>Revisar Imágenes</h2>
            <p style={{ color: '#666', marginTop: '5px' }}>
              Selecciona hasta 2 imágenes por producto. {selectedCount} de {products.length} productos con imágenes seleccionadas.
            </p>
          </div>
          <button
            className="success-btn"
            onClick={handleExport}
            disabled={selectedCount === 0 || exporting}
          >
            {exporting ? 'Exportando...' : 'Exportar Selección'}
          </button>
        </div>
      </div>

      {products.length === 0 && (
        <div className="card">
          <p>No se encontraron productos.</p>
        </div>
      )}

      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onSelectionChange={handleSelectionChange}
          saving={saving}
        />
      ))}
    </div>
  )
}

export default ReviewPage
