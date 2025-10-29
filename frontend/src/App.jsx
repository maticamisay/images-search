import { useState } from 'react'
import UploadPage from './pages/UploadPage'
import ReviewPage from './pages/ReviewPage'

function App() {
  const [currentPage, setCurrentPage] = useState('upload')
  const [jobId, setJobId] = useState(null)

  const handleUploadComplete = (id) => {
    setJobId(id)
    setCurrentPage('review')
  }

  return (
    <div className="container">
      <header style={{ borderBottom: '2px solid #3483fa', paddingBottom: '10px', marginBottom: '20px' }}>
        <h1>Buscador de Imágenes - Mercado Libre</h1>
        <nav>
          <button
            className={currentPage === 'upload' ? 'primary-btn' : 'secondary-btn'}
            onClick={() => setCurrentPage('upload')}
            style={{ marginRight: '10px' }}
          >
            Cargar CSV
          </button>
          <button
            className={currentPage === 'review' ? 'primary-btn' : 'secondary-btn'}
            onClick={() => setCurrentPage('review')}
            disabled={!jobId}
          >
            Revisar Imágenes
          </button>
        </nav>
      </header>

      {currentPage === 'upload' && (
        <UploadPage onComplete={handleUploadComplete} />
      )}

      {currentPage === 'review' && jobId && (
        <ReviewPage jobId={jobId} />
      )}
    </div>
  )
}

export default App
