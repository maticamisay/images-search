import { parseCSV } from '../utils/csvParser.js'
import { searchAndDownloadImages } from '../services/mercadoLibreService.js'
import { getJob, updateJob, createJob, saveProductSelection } from '../storage/jobStorage.js'
import { exportSelectedImages } from '../services/exportService.js'
import fs from 'fs/promises'

export async function uploadCSVHandler(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No se subió ningún archivo' })
    }

    // Parsear CSV
    const products = await parseCSV(req.file.path)

    // Limpiar archivo temporal
    await fs.unlink(req.file.path)

    if (products.length === 0) {
      return res.status(400).json({ error: 'El CSV no contiene productos válidos' })
    }

    // Crear job
    const jobId = Date.now().toString()
    const job = createJob(jobId, products)

    // Iniciar procesamiento en segundo plano
    processJob(jobId, products).catch(err => {
      console.error('Error procesando job:', err)
      updateJob(jobId, { status: 'failed', error: err.message })
    })

    res.json({ jobId, totalProducts: products.length })
  } catch (error) {
    next(error)
  }
}

export async function getJobStatusHandler(req, res, next) {
  try {
    const { jobId } = req.params
    const job = getJob(jobId)

    if (!job) {
      return res.status(404).json({ error: 'Job no encontrado' })
    }

    res.json({
      status: job.status,
      totalProducts: job.totalProducts,
      processedProducts: job.processedProducts,
      downloadedImages: job.downloadedImages
    })
  } catch (error) {
    next(error)
  }
}

export async function getProductsHandler(req, res, next) {
  try {
    const { jobId } = req.params
    const job = getJob(jobId)

    if (!job) {
      return res.status(404).json({ error: 'Job no encontrado' })
    }

    res.json({ products: job.products })
  } catch (error) {
    next(error)
  }
}

export async function saveSelectionHandler(req, res, next) {
  try {
    const { jobId, productId } = req.params
    const { selectedImages } = req.body

    if (!Array.isArray(selectedImages) || selectedImages.length > 2) {
      return res.status(400).json({ error: 'Debe seleccionar máximo 2 imágenes' })
    }

    saveProductSelection(jobId, productId, selectedImages)

    res.json({ success: true })
  } catch (error) {
    next(error)
  }
}

export async function exportHandler(req, res, next) {
  try {
    const { jobId } = req.params
    const zipPath = await exportSelectedImages(jobId)

    res.download(zipPath, `images-${jobId}.zip`, async (err) => {
      if (err) {
        console.error('Error enviando archivo:', err)
      }
      // Limpiar archivo temporal después de enviarlo
      try {
        await fs.unlink(zipPath)
      } catch (e) {
        console.error('Error eliminando archivo temporal:', e)
      }
    })
  } catch (error) {
    next(error)
  }
}

// Función auxiliar para procesar el job
async function processJob(jobId, products) {
  updateJob(jobId, { status: 'processing' })

  for (let i = 0; i < products.length; i++) {
    const product = products[i]

    try {
      const images = await searchAndDownloadImages(jobId, product.name, product.id)

      updateJob(jobId, {
        processedProducts: i + 1,
        downloadedImages: (getJob(jobId).downloadedImages || 0) + images.length,
        products: getJob(jobId).products.map(p =>
          p.id === product.id ? { ...p, images } : p
        )
      })
    } catch (error) {
      console.error(`Error procesando producto ${product.name}:`, error)
    }
  }

  updateJob(jobId, { status: 'completed' })
}
