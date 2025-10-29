import fs from 'fs'
import csv from 'csv-parser'

export function parseCSV(filePath) {
  return new Promise((resolve, reject) => {
    const products = []

    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (row) => {
        // Buscar la primera columna que contenga datos
        const productName = Object.values(row).find(val => val && val.trim())

        if (productName) {
          products.push({
            id: `product-${products.length + 1}`,
            name: productName.trim(),
            images: [],
            selectedImages: []
          })
        }
      })
      .on('end', () => {
        resolve(products)
      })
      .on('error', (error) => {
        reject(error)
      })
  })
}
