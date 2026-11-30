'use server';

// Archivo de acciones estáticas para versión informativa del evento
export async function getStatus() {
  return { finalized: true, champion: 'CUBILLA' };
}
