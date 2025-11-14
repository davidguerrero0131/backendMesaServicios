// Modelo de Usuario
export interface Usuario {
  id: number;
  codigo: string;
  correo: string;
  cedula: string;
  nombre_completo: string;
  perfil_id: number;
  perfil_nombre?: string;
  area_id?: number;
  area_nombre?: string;
  servicio?: string;
  activo: boolean;
  fecha_creacion: string;
  fecha_actualizacion: string;
  ultimo_acceso?: string;
  permisos?: Permisos;
}

export interface Permisos {
  crear_casos: boolean;
  ver_mis_casos: boolean;
  ver_casos_area?: boolean;
  ver_todos_casos?: boolean;
  comentar_mis_casos?: boolean;
  comentar_casos_asignados?: boolean;
  comentar_todos_casos?: boolean;
  asignar_casos?: boolean;
  autoasignarse?: boolean;
  cerrar_casos?: boolean;
  administrar_usuarios?: boolean;
  administrar_areas?: boolean;
  administrar_categorias?: boolean;
  administrar_formatos?: boolean;
  ver_logs?: boolean;
  administrar_configuracion?: boolean;
}

export interface Perfil {
  id: number;
  nombre: string;
  descripcion: string;
  permisos: Permisos;
  fecha_creacion: string;
}

export interface CrearUsuarioDTO {
  codigo: string;
  contrasena: string;
  correo: string;
  cedula: string;
  nombre_completo: string;
  perfil_id: number;
  area_id?: number;
  servicio?: string;
}

export interface ActualizarUsuarioDTO {
  codigo?: string;
  correo?: string;
  cedula?: string;
  nombre_completo?: string;
  perfil_id?: number;
  area_id?: number;
  servicio?: string;
  activo?: boolean;
}

export interface CambiarContrasenaDTO {
  contrasena_actual: string;
  contrasena_nueva: string;
  confirmar_contrasena: string;
}
