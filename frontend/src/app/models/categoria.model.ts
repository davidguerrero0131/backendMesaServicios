// Modelo de Categoría
export interface Categoria {
  id: number;
  nombre: string;
  descripcion?: string;
  area_id: number;
  area_nombre?: string;
  activo: boolean;
  fecha_creacion: string;
  fecha_actualizacion: string;
}

export interface CrearCategoriaDTO {
  nombre: string;
  descripcion?: string;
  area_id: number;
}

export interface ActualizarCategoriaDTO {
  nombre?: string;
  descripcion?: string;
  area_id?: number;
  activo?: boolean;
}
