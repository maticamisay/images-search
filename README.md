# Image Search - Mercado Libre

Aplicación web para buscar y descargar imágenes de productos desde Mercado Libre.

## Características

- Carga de archivo CSV con nombres de productos
- Búsqueda automática en Mercado Libre Argentina
- Descarga de imágenes de los primeros 5 resultados por producto
- Interfaz de revisión con galería de imágenes
- Selección de hasta 2 imágenes por producto
- Exportación de imágenes seleccionadas en formato ZIP

## Estructura del Proyecto

```
images-search/
├── backend/          # Servidor Node.js + Express
│   └── src/
│       ├── api/      # Rutas y handlers de la API
│       ├── services/ # Lógica de negocio (ML, exportación)
│       ├── utils/    # Utilidades (parser CSV)
│       └── storage/  # Persistencia de datos
├── frontend/         # Aplicación React + Vite
│   └── src/
│       ├── components/  # Componentes React
│       ├── pages/       # Páginas (Upload, Review)
│       └── services/    # Cliente API
└── shared/           # Recursos compartidos
    ├── images/       # Imágenes descargadas
    ├── data/         # Datos de jobs
    └── temp/         # Archivos temporales
```

## Instalación

### Backend

```bash
cd backend
npm install
```

### Frontend

```bash
cd frontend
npm install
```

## Uso

### 1. Iniciar el Backend

```bash
cd backend
npm run dev
```

El servidor estará disponible en `http://localhost:3000`

### 2. Iniciar el Frontend

```bash
cd frontend
npm run dev
```

La aplicación estará disponible en `http://localhost:5173`

### 3. Usar la Aplicación

1. Prepara un archivo CSV con una columna de nombres de productos
2. Ve a la sección "Cargar CSV"
3. Sube tu archivo CSV
4. Espera a que se complete la búsqueda y descarga de imágenes
5. Ve a la sección "Revisar Imágenes"
6. Selecciona hasta 2 imágenes por producto (click en la imagen)
7. Haz click en "Exportar Selección" para descargar un ZIP con las imágenes seleccionadas

## Formato del CSV

El CSV debe contener una columna con nombres de productos. Ejemplo:

```csv
producto
iPhone 14 Pro
Samsung Galaxy S23
MacBook Pro M2
```

O simplemente una lista sin encabezado:

```csv
iPhone 14 Pro
Samsung Galaxy S23
MacBook Pro M2
```

## Configuración

### Cambiar el país de Mercado Libre

Edita el archivo `backend/src/services/mercadoLibreService.js` y cambia la constante `ML_SITE`:

- Argentina: `MLA`
- México: `MLM`
- Chile: `MLC`
- Colombia: `MCO`
- Brasil: `MLB`
- Perú: `MPE`

## API Endpoints

- `POST /api/upload` - Subir CSV y crear job
- `GET /api/jobs/:jobId/status` - Obtener estado del job
- `GET /api/jobs/:jobId/products` - Obtener productos y sus imágenes
- `POST /api/jobs/:jobId/products/:productId/select` - Guardar selección de imágenes
- `GET /api/jobs/:jobId/export` - Exportar imágenes seleccionadas

## Tecnologías

### Backend
- Node.js
- Express
- Axios (cliente HTTP)
- csv-parser (parseo de CSV)
- Multer (carga de archivos)
- Archiver (creación de ZIP)

### Frontend
- React 19
- Vite
- Fetch API

## Notas

- Las imágenes se almacenan en `shared/images/`
- Los datos de jobs se guardan en `shared/data/`
- Los archivos temporales se crean en `shared/temp/`
- La aplicación no requiere autenticación con Mercado Libre (usa su API pública)
