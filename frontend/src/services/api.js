const API_BASE = '/api'

export const uploadCSV = async (file) => {
  const formData = new FormData()
  formData.append('csv', file)

  const response = await fetch(`${API_BASE}/upload`, {
    method: 'POST',
    body: formData
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.message || 'Error al subir el archivo')
  }

  return response.json()
}

export const getJobStatus = async (jobId) => {
  const response = await fetch(`${API_BASE}/jobs/${jobId}/status`)

  if (!response.ok) {
    throw new Error('Error al obtener el estado del trabajo')
  }

  return response.json()
}

export const getProducts = async (jobId) => {
  const response = await fetch(`${API_BASE}/jobs/${jobId}/products`)

  if (!response.ok) {
    throw new Error('Error al obtener los productos')
  }

  return response.json()
}

export const saveSelection = async (jobId, productId, selectedImages) => {
  const response = await fetch(`${API_BASE}/jobs/${jobId}/products/${productId}/select`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ selectedImages })
  })

  if (!response.ok) {
    throw new Error('Error al guardar la selección')
  }

  return response.json()
}

export const exportSelections = async (jobId) => {
  const response = await fetch(`${API_BASE}/jobs/${jobId}/export`)

  if (!response.ok) {
    throw new Error('Error al exportar las selecciones')
  }

  const blob = await response.blob()
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `images-${jobId}.zip`
  document.body.appendChild(a)
  a.click()
  window.URL.revokeObjectURL(url)
  document.body.removeChild(a)
}
