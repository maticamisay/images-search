import fs from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'
import { dirname } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const STORAGE_DIR = path.join(__dirname, '../../../shared/data')
const jobs = new Map()

// Inicializar almacenamiento
async function initStorage() {
  try {
    await fs.mkdir(STORAGE_DIR, { recursive: true })
  } catch (error) {
    console.error('Error creando directorio de almacenamiento:', error)
  }
}

initStorage()

export function createJob(jobId, products) {
  const job = {
    id: jobId,
    status: 'pending',
    totalProducts: products.length,
    processedProducts: 0,
    downloadedImages: 0,
    products: products.map(p => ({
      ...p,
      images: [],
      selectedImages: []
    })),
    createdAt: new Date().toISOString()
  }

  jobs.set(jobId, job)
  saveJobToDisk(jobId, job)

  return job
}

export function getJob(jobId) {
  return jobs.get(jobId)
}

export function updateJob(jobId, updates) {
  const job = jobs.get(jobId)

  if (!job) {
    throw new Error('Job no encontrado')
  }

  Object.assign(job, updates)
  jobs.set(jobId, job)
  saveJobToDisk(jobId, job)

  return job
}

export function saveProductSelection(jobId, productId, selectedImages) {
  const job = jobs.get(jobId)

  if (!job) {
    throw new Error('Job no encontrado')
  }

  job.products = job.products.map(p =>
    p.id === productId ? { ...p, selectedImages } : p
  )

  jobs.set(jobId, job)
  saveJobToDisk(jobId, job)
}

async function saveJobToDisk(jobId, job) {
  try {
    const filepath = path.join(STORAGE_DIR, `${jobId}.json`)
    await fs.writeFile(filepath, JSON.stringify(job, null, 2))
  } catch (error) {
    console.error('Error guardando job en disco:', error)
  }
}

export async function loadJobFromDisk(jobId) {
  try {
    const filepath = path.join(STORAGE_DIR, `${jobId}.json`)
    const data = await fs.readFile(filepath, 'utf-8')
    const job = JSON.parse(data)
    jobs.set(jobId, job)
    return job
  } catch (error) {
    return null
  }
}
