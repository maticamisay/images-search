import express from 'express'
import cors from 'cors'
import multer from 'multer'
import path from 'path'
import { fileURLToPath } from 'url'
import { dirname } from 'path'
import apiRoutes from './api/routes.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const app = express()
const PORT = process.env.PORT || 3000

// Middleware
app.use(cors())
app.use(express.json())

// Servir imágenes estáticas
app.use('/images', express.static(path.join(__dirname, '../../shared/images')))

// Rutas de la API
app.use('/api', apiRoutes)

// Ruta de prueba
app.get('/', (req, res) => {
  res.json({ message: 'Image Search API - Backend funcionando' })
})

// Manejo de errores
app.use((err, req, res, next) => {
  console.error('Error:', err)
  res.status(500).json({ error: err.message || 'Error interno del servidor' })
})

app.listen(PORT, () => {
  console.log(`Servidor backend corriendo en http://localhost:${PORT}`)
})
