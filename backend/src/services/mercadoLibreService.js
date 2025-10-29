import axios from 'axios'
import fs from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'
import { dirname } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const ML_API_BASE = 'https://api.mercadolibre.com'
const ML_SITE = 'MLA' // Argentina - cambiar a MLM para México, MLC para Chile, etc.

export async function searchAndDownloadImages(jobId, productName, productId) {
  try {
    // Buscar en Mercado Libre
    const searchUrl = `${ML_API_BASE}/sites/${ML_SITE}/search?q=${encodeURIComponent(productName)}&limit=5`
    const response = await axios.get(searchUrl)

    if (!response.data.results || response.data.results.length === 0) {
      console.log(`No se encontraron resultados para: ${productName}`)
      return []
    }

    // Obtener imágenes de los primeros 5 resultados
    const images = []

    for (const item of response.data.results) {
      if (item.thumbnail) {
        // Usar la imagen de alta resolución si está disponible
        const imageUrl = item.thumbnail.replace('-I.jpg', '-O.jpg')

        try {
          // Descargar imagen
          const imagePath = await downloadImage(imageUrl, jobId, productId, images.length)

          images.push({
            url: `/images/${jobId}/${productId}/${path.basename(imagePath)}`,
            originalUrl: imageUrl,
            itemId: item.id,
            title: item.title
          })
        } catch (error) {
          console.error(`Error descargando imagen de ${item.id}:`, error.message)
        }
      }
    }

    return images
  } catch (error) {
    console.error(`Error buscando en Mercado Libre para ${productName}:`, error.message)
    return []
  }
}

async function downloadImage(url, jobId, productId, index) {
  const imagesDir = path.join(__dirname, '../../../shared/images', jobId, productId)

  // Crear directorio si no existe
  await fs.mkdir(imagesDir, { recursive: true })

  // Obtener extensión de la imagen
  const ext = path.extname(new URL(url).pathname) || '.jpg'
  const filename = `image-${index}${ext}`
  const filepath = path.join(imagesDir, filename)

  // Descargar imagen
  const response = await axios({
    url,
    method: 'GET',
    responseType: 'arraybuffer',
    timeout: 10000
  })

  // Guardar imagen
  await fs.writeFile(filepath, response.data)

  return filepath
}
