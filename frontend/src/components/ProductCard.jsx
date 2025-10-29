import { useState, useEffect } from 'react'

function ProductCard({ product, onSelectionChange, saving }) {
  const [selectedImages, setSelectedImages] = useState(product.selectedImages || [])

  useEffect(() => {
    setSelectedImages(product.selectedImages || [])
  }, [product.selectedImages])

  const handleImageClick = (imageUrl) => {
    let newSelection

    if (selectedImages.includes(imageUrl)) {
      newSelection = selectedImages.filter(img => img !== imageUrl)
    } else {
      if (selectedImages.length >= 2) {
        alert('Solo puedes seleccionar hasta 2 imágenes por producto')
        return
      }
      newSelection = [...selectedImages, imageUrl]
    }

    setSelectedImages(newSelection)
    onSelectionChange(product.id, newSelection)
  }

  return (
    <div className="card">
      <h3 style={{ marginBottom: '10px', color: '#333' }}>{product.name}</h3>

      {product.images && product.images.length > 0 ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '10px' }}>
          {product.images.map((image, index) => (
            <div
              key={index}
              onClick={() => handleImageClick(image.url)}
              style={{
                position: 'relative',
                cursor: 'pointer',
                border: selectedImages.includes(image.url) ? '3px solid #00a650' : '2px solid #ddd',
                borderRadius: '4px',
                overflow: 'hidden',
                transition: 'all 0.2s ease',
                opacity: saving ? 0.6 : 1
              }}
            >
              <img
                src={image.url}
                alt={`${product.name} - ${index + 1}`}
                style={{
                  width: '100%',
                  height: '150px',
                  objectFit: 'cover',
                  display: 'block'
                }}
                onError={(e) => {
                  e.target.style.display = 'none'
                  e.target.parentElement.innerHTML = '<div style="padding: 20px; text-align: center; color: #999;">Error al cargar imagen</div>'
                }}
              />

              {selectedImages.includes(image.url) && (
                <div
                  style={{
                    position: 'absolute',
                    top: '5px',
                    right: '5px',
                    background: '#00a650',
                    color: 'white',
                    borderRadius: '50%',
                    width: '24px',
                    height: '24px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 'bold',
                    fontSize: '12px'
                  }}
                >
                  {selectedImages.indexOf(image.url) + 1}
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <p style={{ color: '#999', padding: '20px', textAlign: 'center' }}>
          No se encontraron imágenes para este producto
        </p>
      )}

      <div style={{ marginTop: '10px', fontSize: '13px', color: '#666' }}>
        {selectedImages.length} de 2 imágenes seleccionadas
      </div>
    </div>
  )
}

export default ProductCard
