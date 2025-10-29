import archiver from 'archiver'
import fs from 'fs'
import fsPromises from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'
import { dirname } from 'path'
import { getJob } from '../storage/jobStorage.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

export async function exportSelectedImages(jobId) {
  const job = getJob(jobId)

  if (!job) {
    throw new Error('Job no encontrado')
  }

  const tempDir = path.join(__dirname, '../../../shared/temp')
  await fsPromises.mkdir(tempDir, { recursive: true })

  const zipPath = path.join(tempDir, `export-${jobId}-${Date.now()}.zip`)
  const output = fs.createWriteStream(zipPath)
  const archive = archiver('zip', { zlib: { level: 9 } })

  return new Promise((resolve, reject) => {
    output.on('close', () => {
      console.log(`Exportación completada: ${archive.pointer()} bytes`)
      resolve(zipPath)
    })

    archive.on('error', (err) => {
      reject(err)
    })

    archive.pipe(output)

    // Agregar imágenes seleccionadas al ZIP
    let imageCount = 0

    for (const product of job.products) {
      if (!product.selectedImages || product.selectedImages.length === 0) {
        continue
      }

      const imagesDir = path.join(__dirname, '../../../shared/images', jobId, product.id)

      for (let i = 0; i < product.selectedImages.length; i++) {
        const imageUrl = product.selectedImages[i]
        const imageName = path.basename(imageUrl)
        const imagePath = path.join(imagesDir, imageName)

        try {
          // Sanitizar nombre del producto para usar como nombre de archivo
          const sanitizedProductName = product.name
            .replace(/[^a-z0-9]/gi, '_')
            .substring(0, 50)

          const ext = path.extname(imageName)
          const newName = `${sanitizedProductName}_${i + 1}${ext}`

          archive.file(imagePath, { name: newName })
          imageCount++
        } catch (error) {
          console.error(`Error agregando imagen ${imagePath}:`, error.message)
        }
      }
    }

    if (imageCount === 0) {
      reject(new Error('No hay imágenes seleccionadas para exportar'))
      return
    }

    archive.finalize()
  })
}
