import { ResponsiveScatterPlot } from '@nivo/scatterplot';
import { motion } from 'framer-motion';
import { useClusteringData } from './useClusteringData';
import { LoadingSpinner } from './LoadingSpinner';
import { ErrorMessage } from './ErrorMessage';
import type { ScatterPlotProps } from './types';

/**
 * Componente de gráfico de dispersión (Scatter Plot) 2D
 * Muestra la relación entre dos variables con puntos coloreados por cluster
 * 
 * Análisis: BIVARIADO (relación entre 2 variables)
 */
export function ScatterPlot({ xVar, yVar }: Partial<ScatterPlotProps> = {}) {
  const { data, stats, loading, error } = useClusteringData();

  if (loading) return <LoadingSpinner />;
  if (error || !data) return <ErrorMessage message={error || 'No hay datos disponibles'} />;

  // Seleccionar variables para ejes (por defecto: primeras dos columnas)
  const xVariable = xVar || data.columns[0];
  const yVariable = yVar || data.columns[1];
  const xIndex = data.columns.indexOf(xVariable);
  const yIndex = data.columns.indexOf(yVariable);

  if (xIndex === -1 || yIndex === -1) {
    return <ErrorMessage message="Variables seleccionadas no encontradas en el dataset" />;
  }

  // Transformar datos al formato de Nivo
  // Agrupar por cluster
  const clusterMap = new Map<number, Array<{ x: number; y: number }>>();
  
  data.labels.forEach((label, index) => {
    if (!clusterMap.has(label)) {
      clusterMap.set(label, []);
    }
    clusterMap.get(label)!.push({
      x: data.data[index][xIndex],
      y: data.data[index][yIndex],
    });
  });

  // Convertir a formato Nivo
  const nivoData = Array.from(clusterMap.entries()).map(([label, points]) => {
    const clusterStat = stats.find(s => s.label === label);
    return {
      id: label === -1 ? 'Ruido' : `Cluster ${label}`,
      data: points,
    };
  });

  // Colores personalizados (set2 de Nivo)
  const colors = ['#66c2a5', '#fc8d62', '#8da0cb', '#e78ac3', '#a6d854', '#ffd92f', '#e5c494', '#b3b3b3'];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="bg-white border border-slate-200 rounded-lg p-6"
    >
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-slate-900">
          Distribución de Clusters: {xVariable} vs {yVariable}
        </h3>
        <p className="text-sm text-slate-600">
          Gráfico de dispersión mostrando la relación entre dos variables
        </p>
      </div>
      
      <div className="w-full h-96">
        <ResponsiveScatterPlot
          data={nivoData}
          margin={{ top: 20, right: 140, bottom: 70, left: 90 }}
          xScale={{ type: 'linear', min: 'auto', max: 'auto' }}
          yScale={{ type: 'linear', min: 'auto', max: 'auto' }}
          blendMode="normal"
          axisTop={null}
          axisRight={null}
          axisBottom={{
            tickSize: 5,
            tickPadding: 5,
            tickRotation: 0,
            legend: xVariable,
            legendPosition: 'middle',
            legendOffset: 46,
          }}
          axisLeft={{
            tickSize: 5,
            tickPadding: 5,
            tickRotation: 0,
            legend: yVariable,
            legendPosition: 'middle',
            legendOffset: -60,
          }}
          colors={colors}
          nodeSize={10}
          useMesh={true}
          legends={[
            {
              anchor: 'bottom-right',
              direction: 'column',
              justify: false,
              translateX: 130,
              translateY: 0,
              itemWidth: 100,
              itemHeight: 20,
              itemsSpacing: 5,
              symbolSize: 12,
              symbolShape: 'circle',
            },
          ]}
          tooltip={({ node }) => (
            <div className="bg-white px-3 py-2 shadow-lg rounded border border-slate-200">
              <strong className="text-slate-900">{node.serieId}</strong>
              <div className="text-xs text-slate-600 mt-1">
                <div>{xVariable}: {node.data.x.toFixed(2)}</div>
                <div>{yVariable}: {node.data.y.toFixed(2)}</div>
              </div>
            </div>
          )}
        />
      </div>
      
      {/* Info de variables */}
      <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-600">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-slate-400 rounded-full"></div>
          <span>{data.data.length} puntos • {stats.length} clusters</span>
        </div>
      </div>
    </motion.div>
  );
}

