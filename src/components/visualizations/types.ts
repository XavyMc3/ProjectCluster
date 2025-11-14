/**
 * Tipos TypeScript para componentes de visualización
 */

export interface ClusteringData {
  data: number[][];      // Matriz de datos (filas x columnas)
  labels: number[];      // Label de cluster para cada fila
  columns: string[];     // Nombres de las variables/columnas
}

export interface ClusterStats {
  label: number;         // ID del cluster (0, 1, 2, ... o -1 para ruido)
  size: number;          // Número de puntos en el cluster
  percentage: number;    // Porcentaje del total
  [key: string]: number; // Estadísticas dinámicas por variable (edad_mean, edad_std, etc.)
}

export interface ClusterMetrics {
  silhouette_score?: number;
  davies_bouldin_score?: number;
  calinski_harabasz_score?: number;
}

export interface VisualizationProps {
  data: ClusteringData;
  stats: ClusterStats[];
  metrics?: ClusterMetrics;
  algorithm?: string;
}

export interface ScatterPlotProps extends VisualizationProps {
  xVar?: string;  // Variable para eje X (por defecto: primera columna)
  yVar?: string;  // Variable para eje Y (por defecto: segunda columna)
}

export interface BarChartProps {
  stats: ClusterStats[];
  algorithm?: string;
}

export interface VariableDistributionProps extends VisualizationProps {
  selectedVars?: string[];
}

