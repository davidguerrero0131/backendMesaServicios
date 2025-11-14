// Servicio de gestión de casos
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';

export interface Caso {
  id: number;
  numero_caso: string;
  tipo: 'requerimiento' | 'incidencia';
  estado: 'nuevo' | 'en_curso' | 'en_seguimiento' | 'cerrado';
  prioridad: 'baja' | 'media' | 'alta' | 'critica';
  area_id: number;
  area_nombre: string;
  categoria_id: number;
  categoria_nombre: string;
  usuario_solicitante_id: number;
  solicitante_nombre: string;
  asignado_a_id?: number;
  asignado_a_nombre?: string;
  promesa_valor?: string;
  servicio_id: number;
  servicio_nombre?: string; // Nombre del servicio para mostrar
  ubicacion_especifica?: string;
  descripcion: string;
  solucion?: string;
  fecha_creacion: Date;
  fecha_cierre?: Date;
}

export interface CrearCasoDto {
  tipo: 'requerimiento' | 'incidencia';
  area_id: number;
  categoria_id: number;
  promesa_valor?: string;
  servicio_id: number; // Cambiado de servicio: string a servicio_id: number
  ubicacion_especifica?: string;
  descripcion: string;
  prioridad?: 'baja' | 'media' | 'alta' | 'critica';
  datos_formatos?: Array<{
    formato_id: number;
    valor: string;
  }>;
}

export interface Seguimiento {
  id: number;
  caso_id: number;
  usuario_id: number;
  nombre_completo: string;
  comentario: string;
  es_solucion: boolean;
  tipo: 'seguimiento' | 'solucion';
  fecha_creacion: Date;
}

@Injectable({
  providedIn: 'root'
})
export class CasosService {
  private apiUrl = `${environment.apiUrl}/casos`;

  constructor(private http: HttpClient) { }

  crear(caso: CrearCasoDto): Observable<any> {
    return this.http.post(this.apiUrl, caso);
  }

  listar(filtros?: {
    estado?: string;
    tipo?: string;
    area_id?: number;
    categoria_id?: number;
    prioridad?: string;
    busqueda?: string;
    limite?: number;
    offset?: number;
  }): Observable<any> {
    let params = new HttpParams();

    if (filtros) {
      Object.keys(filtros).forEach(key => {
        const value = (filtros as any)[key];
        if (value !== undefined && value !== null) {
          params = params.set(key, value.toString());
        }
      });
    }

    return this.http.get(this.apiUrl, { params });
  }

  obtenerPorId(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/${id}`);
  }

  obtenerMisAsignados(): Observable<any> {
    return this.http.get(`${this.apiUrl}/mis-asignados`);
  }

  asignar(casoId: number, usuarioSoporteId: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/${casoId}/asignar`, {
      usuario_soporte_id: usuarioSoporteId
    });
  }

  agregarSeguimiento(casoId: number, comentario: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/${casoId}/seguimiento`, {
      comentario
    });
  }

  cerrar(casoId: number, solucion: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/${casoId}/cerrar`, {
      solucion
    });
  }

  obtenerEstadisticas(filtros?: {
    area_id?: number;
    fecha_inicio?: string;
    fecha_fin?: string;
  }): Observable<any> {
    let params = new HttpParams();

    if (filtros) {
      Object.keys(filtros).forEach(key => {
        const value = (filtros as any)[key];
        if (value !== undefined && value !== null) {
          params = params.set(key, value.toString());
        }
      });
    }

    return this.http.get(`${this.apiUrl}/estadisticas`, { params });
  }

  // Métodos auxiliares para obtener colores y etiquetas
  getEstadoColor(estado: string): string {
    const colores: any = {
      'nuevo': 'bg-blue-100 text-blue-800',
      'en_curso': 'bg-yellow-100 text-yellow-800',
      'en_seguimiento': 'bg-orange-100 text-orange-800',
      'cerrado': 'bg-green-100 text-green-800'
    };
    return colores[estado] || 'bg-gray-100 text-gray-800';
  }

  getEstadoTexto(estado: string): string {
    const textos: any = {
      'nuevo': 'Nuevo',
      'en_curso': 'En Curso',
      'en_seguimiento': 'En Seguimiento',
      'cerrado': 'Cerrado'
    };
    return textos[estado] || estado;
  }

  getPrioridadColor(prioridad: string): string {
    const colores: any = {
      'baja': 'bg-gray-100 text-gray-800',
      'media': 'bg-blue-100 text-blue-800',
      'alta': 'bg-orange-100 text-orange-800',
      'critica': 'bg-red-100 text-red-800'
    };
    return colores[prioridad] || 'bg-gray-100 text-gray-800';
  }
}
