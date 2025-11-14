import { ResponsiveBar } from '@nivo/bar';
import { motion } from 'framer-motion';
import { useClusteringData } from './useClusteringData';
import { LoadingSpinner } from './LoadingSpinner';
import { ErrorMessage } from './ErrorMessage';

/**
 * Componente de distribución de variables
 * Muestra la distribución de cada variable, separada por cluster
 * 
 * Análisis: UNIVARIADO (distribución de cada variable individual)
 */
export function VariableDistribution() {
  const { data, stats, loading, error } = useClusteringData();

  if (loading) return <LoadingSpinner />;
  if (error || !data || !stats || stats.length === 0) {
    return <ErrorMessage message={error || 'No hay datos disponibles'} />;
  }

  // Preparar datos para cada variable
  const variableStats = data.columns.map((varName) => {
    const clusterValues = stats
      .filter(cluster => cluster.label !== -1) // Excluir ruido en DBSCAN
      .map((cluster) => ({
        cluster: cluster.label,
        mean: cluster[`${varName}_mean`] || 0,
        std: cluster[`${varName}_std`] || 0,
      }));

    return {
      variable: varName,
      clusters: clusterValues,
    };
  });

  // Colores personalizados
  const colors = ['#66c2a5', '#fc8d62', '#8da0cb', '#e78ac3', '#a6d854', '#ffd92f', '#e5c494'];

  return (
    <div className="space-y-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-slate-900">
          Análisis por Variable
        </h3>
        <p className="text-sm text-slate-600">
          Distribución de cada variable separada por cluster (valores promedio)
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {variableStats.map((varStat, index) => {
          // Preparar datos para Nivo
          const barData = varStat.clusters.map(c => ({
            cluster: `C${c.cluster}`,
            clusterLabel: c.cluster,
            valor: c.mean,
          }));

          return (
            <motion.div
              key={varStat.variable}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              className="bg-white border border-slate-200 rounded-lg p-4"
            >
              <h4 className="font-semibold text-slate-900 mb-3 capitalize">
                {varStat.variable}
              </h4>

              <div className="w-full h-48">
                <ResponsiveBar
                  data={barData}
                  keys={['valor']}
                  indexBy="cluster"
                  margin={{ top: 10, right: 10, bottom: 40, left: 50 }}
                  padding={0.3}
                  valueScale={{ type: 'linear' }}
                  indexScale={{ type: 'band', round: true }}
                  colors={(bar) => colors[bar.data.clusterLabel % colors.length]}
                  borderColor={{
                    from: 'color',
                    modifiers: [['darker', 1.6]],
                  }}
                  axisTop={null}
                  axisRight={null}
                  axisBottom={{
                    tickSize: 5,
                    tickPadding: 5,
                    tickRotation: 0,
                  }}
                  axisLeft={{
                    tickSize: 5,
                    tickPadding: 5,
                    tickRotation: 0,
                    format: (value) => {
                      // Formato compacto para números grandes
                      if (Math.abs(value) >= 1000) {
                        return `${(value / 1000).toFixed(1)}k`;
                      }
                      return value.toFixed(0);
                    },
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
                      <strong className="text-slate-900">Cluster {data.clusterLabel}</strong>
                      <div className="text-sm text-slate-600 mt-1">
                        <div>Media: {value.toFixed(2)}</div>
                      </div>
                    </div>
                  )}
                />
              </div>

              {/* Stats compactos */}
              <div className="mt-2 space-y-1">
                {varStat.clusters.map((clusterData) => (
                  <div 
                    key={clusterData.cluster}
                    className="flex justify-between items-center text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-2 h-2 rounded-full" 
                        style={{ backgroundColor: colors[clusterData.cluster % colors.length] }}
                      />
                      <span className="text-slate-600">C{clusterData.cluster}</span>
                    </div>
                    <span className="font-medium text-slate-900">
                      {clusterData.mean.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

