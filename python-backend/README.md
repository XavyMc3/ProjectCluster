# Python Backend para Sistema de Clustering

Backend en Flask para procesamiento de análisis de clustering con scikit-learn.

## Instalación

### 1. Crear entorno virtual

```bash
cd python-backend
python -m venv venv
```

### 2. Activar entorno virtual

**Windows:**
```bash
venv\Scripts\activate
```

**Linux/Mac:**
```bash
source venv/bin/activate
```

### 3. Instalar dependencias

```bash
pip install -r requirements.txt
```

## Ejecutar

```bash
python app.py
```

El servidor estará disponible en: **http://localhost:8000**

## Endpoints

### `GET /health`
Health check del servidor

**Respuesta:**
```json
{
  "status": "ok",
  "message": "Python backend is running"
}
```

### `POST /analyze`
Ejecuta análisis de clustering

**Request Body:**
```json
{
  "dataset": [...],
  "algorithm": "kmeans" | "dbscan",
  "config": {
    "selectedColumns": ["col1", "col2"],
    "nClusters": 3,
    "eps": 0.5,
    "minSamples": 5
  }
}
```

**Respuesta:**
```json
{
  "success": true,
  "results": {
    "labels": [...],
    "n_clusters": 3,
    "metrics": {
      "silhouette_score": 0.75,
      "davies_bouldin_score": 0.45,
      "calinski_harabasz_score": 120.5
    },
    "cluster_stats": [...]
  }
}
```

## Algoritmos Soportados

### K-Means
- Parámetro: `nClusters` (número de clusters)
- Métrica de calidad: Silhouette Score, Davies-Bouldin Index, Calinski-Harabasz Score

### DBSCAN
- Parámetros: `eps` (radio de vecindad), `minSamples` (puntos mínimos)
- Detecta automáticamente el número de clusters
- Identifica puntos de ruido (label = -1)

## Notas

- El backend debe estar corriendo para que el frontend pueda ejecutar análisis
- Los datos se procesan en memoria (no se guardan archivos)
- Escalado automático de datos con StandardScaler
- Manejo automático de valores faltantes (relleno con media)

