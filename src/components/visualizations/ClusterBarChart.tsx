import { ResponsiveBar } from '@nivo/bar';
import { motion } from 'framer-motion';
import { useClusteringData } from './useClusteringData';
import { LoadingSpinner } from './LoadingSpinner';
import { ErrorMessage } from './ErrorMessage';

/**
 * Componente de gráfico de barras para distribución de clusters
 * Muestra cuántos elementos hay en cada cluster
 * 
 * Análisis: UNIVARIADO (distribución de una variable categórica: cluster)
 */
export function ClusterBarChart() {
  const { stats, algorithm, loading, error } = useClusteringData();

  if (loading) return <LoadingSpinner />;
  if (error || !stats || stats.length === 0) {
    return <ErrorMessage message={error || 'No hay estadísticas de clusters disponibles'} />;
  }

  // Calcular el total para validación
  const totalSize = stats.reduce((sum, cluster) => sum + cluster.size, 0);

  // Preparar datos para Nivo
  const barData = stats
    .filter(cluster => cluster.label !== -1) // Excluir ruido
    .map((cluster) => ({
      cluster: `Cluster ${cluster.label}`,
      clusterLabel: cluster.label.toString(),
      Elementos: cluster.size,
      percentage: cluster.percentage,
    }));

  // Colores personalizados
  const colors = ['#66c2a5', '#fc8d62', '#8da0cb', '#e78ac3', '#a6d854', '#ffd92f', '#e5c494'];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="bg-white border border-slate-200 rounded-lg p-6"
    >
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-slate-900">
          Distribución de Clientes por Cluster
        </h3>
        <p className="text-sm text-slate-600">
          {algorithm?.toUpperCase() || 'Clustering'} - {totalSize} elementos en {stats.filter(s => s.label !== -1).length} clusters
        </p>
      </div>

      <div className="w-full h-80">
        <ResponsiveBar
          data={barData}
          keys={['Elementos']}
          indexBy="cluster"
          margin={{ top: 20, right: 30, bottom: 70, left: 60 }}
          padding={0.3}
          valueScale={{ type: 'linear' }}
          indexScale={{ type: 'band', round: true }}
          colors={(bar) => colors[parseInt(bar.data.clusterLabel) % colors.length]}
          borderColor={{
            from: 'color',
            modifiers: [['darker', 1.6]],
          }}
          axisTop={null}
          axisRight={null}
          axisBottom={{
            tickSize: 5,
            tickPadding: 5,
            tickRotation: -30,
            legend: 'Cluster',
            legendPosition: 'middle',
            legendOffset: 60,
          }}
          axisLeft={{
            tickSize: 5,
            tickPadding: 5,
            tickRotation: 0,
            legend: 'Número de Elementos',
            legendPosition: 'middle',
            legendOffset: -45,
          }}
          labelSkipWidth={12}
          labelSkipHeight={12}
          labelTextColor={{
            from: 'color',
            modifiers: [['darker', 2]],
          }}
          animate={true}
          motionConfig="gentle"
          tooltip={({ indexValue, value, data }) => (
            <div className="bg-white px-3 py-2 shadow-lg rounded border border-slate-200">
              <strong className="text-slate-900">{indexValue}</strong>
              <div className="text-sm text-slate-600 mt-1">
                <div>Elementos: {value}</div>
                <div>Porcentaje: {data.percentage.toFixed(1)}%</div>
              </div>
            </div>
          )}
        />
      </div>

      {/* Stats compactos */}
      <div className="mt-4 flex flex-wrap gap-3 justify-center">
        {stats
          .filter(cluster => cluster.label !== -1)
          .map((cluster, idx) => (
            <div 
              key={cluster.label}
              className="flex items-center gap-2 text-xs"
            >
              <div 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: colors[cluster.label % colors.length] }}
              />
              <span className="text-slate-600">
                {cluster.size} ({cluster.percentage.toFixed(1)}%)
              </span>
            </div>
          ))}
      </div>
    </motion.div>
  );
}

