// Modelo de Servicio Institucional
export interface Servicio {
  id: number;
  nombre: string;
  descripcion?: string;
  activo: boolean;
  orden: number;
  fecha_creacion: string;
}

export interface CrearServicioDTO {
  nombre: string;
  descripcion?: string;
  orden?: number;
}

export interface ActualizarServicioDTO {
  nombre?: string;
  descripcion?: string;
  orden?: number;
  activo?: boolean;
}

export interface ReordenarServiciosDTO {
  servicios: { id: number; orden: number }[];
}
