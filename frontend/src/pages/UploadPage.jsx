import { useState, useEffect } from 'react'
import { uploadCSV, getJobStatus } from '../services/api'

function UploadPage({ onComplete }) {
  const [file, setFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [jobId, setJobId] = useState(null)
  const [status, setStatus] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!jobId) return

    const interval = setInterval(async () => {
      try {
        const data = await getJobStatus(jobId)
        setStatus(data)

        if (data.status === 'completed') {
          clearInterval(interval)
          setTimeout(() => {
            onComplete(jobId)
          }, 2000)
        } else if (data.status === 'failed') {
          clearInterval(interval)
          setError('Error al procesar el archivo')
        }
      } catch (err) {
        console.error('Error al obtener estado:', err)
      }
    }, 1000)

    return () => clearInterval(interval)
  }, [jobId, onComplete])

  const handleFileChange = (e) => {
    setFile(e.target.files[0])
    setError(null)
  }

  const handleUpload = async () => {
    if (!file) {
      setError('Por favor selecciona un archivo CSV')
      return
    }

    setUploading(true)
    setError(null)

    try {
      const data = await uploadCSV(file)
      setJobId(data.jobId)
    } catch (err) {
      setError(err.message)
      setUploading(false)
    }
  }

  return (
    <div className="card">
      <h2>Cargar archivo CSV</h2>
      <p style={{ color: '#666', marginBottom: '20px' }}>
        Sube un archivo CSV con una columna de nombres de productos.
        El sistema buscará en Mercado Libre y descargará las imágenes de los primeros 5 resultados.
      </p>

      {error && <div className="error">{error}</div>}

      {!jobId && (
        <>
          <input
            type="file"
            accept=".csv"
            onChange={handleFileChange}
            disabled={uploading}
          />

          <button
            className="primary-btn"
            onClick={handleUpload}
            disabled={!file || uploading}
            style={{ marginTop: '10px' }}
          >
            {uploading ? 'Subiendo...' : 'Subir y Procesar'}
          </button>
        </>
      )}

      {status && (
        <div style={{ marginTop: '20px' }}>
          <h3>Progreso</h3>
          <div style={{ background: '#f0f0f0', padding: '15px', borderRadius: '4px', marginTop: '10px' }}>
            <p><strong>Estado:</strong> {status.status === 'processing' ? 'Procesando' : status.status === 'completed' ? 'Completado' : 'En cola'}</p>
            <p><strong>Productos totales:</strong> {status.totalProducts}</p>
            <p><strong>Productos procesados:</strong> {status.processedProducts}</p>
            <p><strong>Imágenes descargadas:</strong> {status.downloadedImages}</p>

            {status.status === 'processing' && (
              <div style={{ marginTop: '10px', background: '#3483fa', height: '4px', borderRadius: '2px', overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${(status.processedProducts / status.totalProducts) * 100}%`,
                    height: '100%',
                    background: '#00a650',
                    transition: 'width 0.3s ease'
                  }}
                />
              </div>
            )}

            {status.status === 'completed' && (
              <div className="success" style={{ marginTop: '10px' }}>
                Proceso completado! Redirigiendo a la sección de review...
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default UploadPage
