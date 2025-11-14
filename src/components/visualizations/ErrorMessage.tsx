import { motion } from 'framer-motion';

interface ErrorMessageProps {
  message: string;
}

export function ErrorMessage({ message }: ErrorMessageProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-red-50 border border-red-200 rounded-lg p-6"
    >
      <div className="flex items-start gap-3">
        <svg 
          className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" 
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            strokeWidth="2" 
            d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" 
          />
        </svg>
        <div>
          <h4 className="font-semibold text-red-900 mb-1">
            Error al cargar visualización
          </h4>
          <p className="text-sm text-red-800">{message}</p>
          <p className="text-xs text-red-700 mt-2">
            Ejecuta un análisis desde la página de{' '}
            <a href="/platform" className="underline hover:text-red-900">
              Carga de Datos
            </a>
          </p>
        </div>
      </div>
    </motion.div>
  );
}

