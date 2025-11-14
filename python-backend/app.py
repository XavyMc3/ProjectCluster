from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import numpy as np
from sklearn.cluster import KMeans, DBSCAN
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import silhouette_score, davies_bouldin_score, calinski_harabasz_score
from sklearn.neighbors import NearestNeighbors
import json
import traceback

app = Flask(__name__)
CORS(app)

def find_optimal_k_kmeans(X_scaled, max_k=10):
    """
    Encuentra el número óptimo de clusters usando el método del codo (Elbow Method)
    y el Silhouette Score
    """
    n_samples = len(X_scaled)
    max_k = min(max_k, n_samples - 1)  # No puede haber más clusters que muestras - 1
    
    if max_k < 2:
        return 2
    
    inertias = []
    silhouette_scores = []
    k_range = range(2, min(max_k + 1, n_samples))
    
    for k in k_range:
        kmeans = KMeans(n_clusters=k, random_state=42, n_init=10)
        labels = kmeans.fit_predict(X_scaled)
        inertias.append(kmeans.inertia_)
        
        # Calcular silhouette score
        if k < n_samples:
            silhouette_scores.append(silhouette_score(X_scaled, labels))
    
    # Encontrar el "codo" usando la segunda derivada
    if len(inertias) >= 3:
        # Calcular la segunda derivada
        differences = np.diff(inertias)
        second_diff = np.diff(differences)
        
        # El codo está donde la segunda derivada es máxima
        optimal_idx = np.argmax(second_diff) + 1  # +1 porque perdemos 1 índice en cada diff
        optimal_k = list(k_range)[optimal_idx]
    else:
        optimal_k = 3  # Default si no hay suficientes datos
    
    # Validar con silhouette score (buscar el máximo en un rango cerca del codo)
    if len(silhouette_scores) > 0:
        # Buscar el mejor silhouette score en ±1 del codo
        search_range = range(max(0, optimal_idx - 1), min(optimal_idx + 2, len(silhouette_scores)))
        best_silhouette_idx = max(search_range, key=lambda i: silhouette_scores[i])
        optimal_k = list(k_range)[best_silhouette_idx]
    
    print(f"Modo automático K-Means: k óptimo = {optimal_k}")
    return optimal_k

def find_optimal_eps_dbscan(X_scaled, min_samples=5):
    """
    Encuentra el epsilon óptimo para DBSCAN usando k-nearest neighbors
    """
    n_samples = len(X_scaled)
    
    # Ajustar min_samples si es necesario
    min_samples = min(min_samples, max(2, n_samples // 10))
    
    # Calcular k-nearest neighbors
    neighbors = NearestNeighbors(n_neighbors=min_samples)
    neighbors_fit = neighbors.fit(X_scaled)
    distances, indices = neighbors_fit.kneighbors(X_scaled)
    
    # Ordenar las distancias del k-ésimo vecino más cercano
    distances = np.sort(distances[:, -1], axis=0)
    
    # Encontrar el "codo" en las distancias
    # Usar el percentil 90 como heurística
    optimal_eps = float(np.percentile(distances, 90))
    
    # Asegurar que eps esté en un rango razonable
    optimal_eps = max(0.1, min(optimal_eps, 2.0))
    
    print(f"Modo automático DBSCAN: eps óptimo = {optimal_eps}, min_samples = {min_samples}")
    return optimal_eps, min_samples

@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({
        'status': 'ok',
        'message': 'Python backend is running'
    })

@app.route('/analyze', methods=['POST'])
def analyze():
    """Main clustering analysis endpoint"""
    try:
        data = request.json
        dataset = data['dataset']
        algorithm = data['algorithm']
        config = data['config']
        
        # Crear DataFrame
        df = pd.DataFrame(dataset)
        
        # Seleccionar columnas especificadas
        X = df[config['selectedColumns']]
        
        # Manejar valores faltantes
        X = X.fillna(X.mean())
        
        # Escalar datos
        scaler = StandardScaler()
        X_scaled = scaler.fit_transform(X)
        
        results = {}
        auto_mode = config.get('autoMode', False)
        
        # Aplicar clustering según algoritmo
        if algorithm == 'kmeans':
            # Determinar número de clusters
            if auto_mode:
                n_clusters = find_optimal_k_kmeans(X_scaled, max_k=10)
                results['auto_params'] = {
                    'n_clusters': n_clusters,
                    'method': 'Elbow Method + Silhouette Score'
                }
            else:
                n_clusters = config['nClusters']
            
            model = KMeans(
                n_clusters=n_clusters,
                random_state=42,
                n_init=10
            )
            labels = model.fit_predict(X_scaled)
            
            # Calcular métricas
            silhouette = silhouette_score(X_scaled, labels)
            davies_bouldin = davies_bouldin_score(X_scaled, labels)
            calinski = calinski_harabasz_score(X_scaled, labels)
            
            # Preparar resultados
            results = {
                'labels': labels.tolist(),
                'centers': model.cluster_centers_.tolist(),
                'inertia': float(model.inertia_),
                'n_clusters': n_clusters,
                'metrics': {
                    'silhouette_score': float(silhouette),
                    'davies_bouldin_score': float(davies_bouldin),
                    'calinski_harabasz_score': float(calinski)
                }
            }
            
        elif algorithm == 'dbscan':
            # Determinar parámetros
            if auto_mode:
                eps, min_samples = find_optimal_eps_dbscan(X_scaled)
                results['auto_params'] = {
                    'eps': eps,
                    'min_samples': min_samples,
                    'method': 'k-Nearest Neighbors'
                }
            else:
                eps = config.get('eps', 0.5)
                min_samples = config.get('minSamples', 5)
            
            model = DBSCAN(
                eps=eps,
                min_samples=min_samples
            )
            labels = model.fit_predict(X_scaled)
            
            # Calcular número de clusters (excluyendo ruido -1)
            n_clusters = len(set(labels)) - (1 if -1 in labels else 0)
            n_noise = list(labels).count(-1)
            
            results = {
                'labels': labels.tolist(),
                'n_clusters': n_clusters,
                'n_noise': n_noise,
                'metrics': {}
            }
            
            # Calcular métricas solo si hay más de 1 cluster
            if n_clusters > 1:
                # Filtrar puntos de ruido para métricas
                mask = labels != -1
                if mask.sum() > 0:
                    X_filtered = X_scaled[mask]
                    labels_filtered = labels[mask]
                    
                    silhouette = silhouette_score(X_filtered, labels_filtered)
                    davies_bouldin = davies_bouldin_score(X_filtered, labels_filtered)
                    calinski = calinski_harabasz_score(X_filtered, labels_filtered)
                    
                    results['metrics'] = {
                        'silhouette_score': float(silhouette),
                        'davies_bouldin_score': float(davies_bouldin),
                        'calinski_harabasz_score': float(calinski)
                    }
        
        # Agregar estadísticas por cluster
        cluster_stats = []
        unique_labels = sorted(set(labels))
        
        for label in unique_labels:
            mask = labels == label
            cluster_data = X[mask]
            
            stats = {
                'label': int(label),
                'size': int(mask.sum()),
                'percentage': float((mask.sum() / len(labels)) * 100)
            }
            
            if label != -1:  # No calcular stats para ruido en DBSCAN
                for col in config['selectedColumns']:
                    mean_val = cluster_data[col].mean()
                    std_val = cluster_data[col].std()
                    stats[f'{col}_mean'] = float(mean_val) if not pd.isna(mean_val) else 0.0
                    stats[f'{col}_std'] = float(std_val) if not pd.isna(std_val) else 0.0
            
            cluster_stats.append(stats)
        
        results['cluster_stats'] = cluster_stats
        
        # Agregar dataset completo con labels para visualizaciones
        results['data_with_clusters'] = {
            'data': X.values.tolist(),  # Datos originales (no escalados)
            'labels': labels.tolist(),
            'columns': config['selectedColumns']
        }
        
        return jsonify({
            'success': True,
            'results': results
        })
        
    except Exception as e:
        print("Error en análisis:")
        print(traceback.format_exc())
        return jsonify({
            'success': False,
            'error': str(e),
            'traceback': traceback.format_exc()
        }), 500

if __name__ == '__main__':
    print("=" * 50)
    print("Python Backend para Clustering")
    print("Servidor iniciado en: http://localhost:8000")
    print("=" * 50)
    app.run(debug=True, port=8000, host='0.0.0.0')

