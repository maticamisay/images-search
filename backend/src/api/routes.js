import express from 'express'
import multer from 'multer'
import { uploadCSVHandler, getJobStatusHandler, getProductsHandler, saveSelectionHandler, exportHandler } from './handlers.js'

const router = express.Router()
const upload = multer({ dest: 'uploads/' })

// Ruta para subir CSV
router.post('/upload', upload.single('csv'), uploadCSVHandler)

// Ruta para obtener el estado de un job
router.get('/jobs/:jobId/status', getJobStatusHandler)

// Ruta para obtener los productos de un job
router.get('/jobs/:jobId/products', getProductsHandler)

// Ruta para guardar la selección de imágenes de un producto
router.post('/jobs/:jobId/products/:productId/select', saveSelectionHandler)

// Ruta para exportar las imágenes seleccionadas
router.get('/jobs/:jobId/export', exportHandler)

export default router
