import type { APIRoute } from "astro";

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const { dataset, algorithm, config } = body;
    
    if (!dataset || !algorithm || !config) {
      return new Response(JSON.stringify({ 
        error: 'Faltan parámetros requeridos' 
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Llamar al backend Python
    const pythonResponse = await fetch('http://localhost:8000/analyze', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        dataset,
        algorithm,
        config
      })
    }).catch(error => {
      console.error('Error de red:', error);
      throw new Error('No se pudo conectar con el backend Python');
    });
    
    if (!pythonResponse.ok) {
      const errorData = await pythonResponse.json();
      throw new Error(errorData.error || 'Error en backend Python');
    }
    
    const pythonResults = await pythonResponse.json();
    
    if (!pythonResults.success) {
      throw new Error(pythonResults.error || 'Error en el análisis');
    }
    
    return new Response(JSON.stringify({
      success: true,
      results: pythonResults.results
    }), { 
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
    
  } catch (error) {
    console.error('Error en análisis:', error);
    
    if (error instanceof TypeError && error.message.includes('fetch')) {
      return new Response(JSON.stringify({ 
        error: 'Backend Python no disponible. Asegúrate de que esté corriendo en http://localhost:8000'
      }), {
        status: 503,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : 'Error desconocido' 
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};

