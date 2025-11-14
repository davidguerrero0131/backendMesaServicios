// Servicio de gestión de usuarios
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';

export interface Usuario {
  id: number;
  codigo: string;
  nombre_completo: string;
  correo: string;
  cedula: string;
  perfil_id: number;
  perfil_nombre: string;
  area_id?: number;
  area_nombre?: string;
  servicio_id?: number;
  servicio_nombre?: string;
  activo: boolean;
}

export interface CrearUsuarioDto {
  codigo: string;
  nombre_completo: string;
  correo: string;
  cedula: string;
  contrasena: string;
  perfil_id: number;
  area_id?: number;
  servicio_id?: number;
}

export interface ActualizarUsuarioDto {
  codigo?: string;
  nombre_completo?: string;
  correo?: string;
  cedula?: string;
  contrasena?: string;
  perfil_id?: number;
  area_id?: number;
  servicio_id?: number;
}

@Injectable({
  providedIn: 'root'
})
export class UsuariosService {
  private apiUrl = `${environment.apiUrl}/usuarios`;

  constructor(private http: HttpClient) { }

  listar(filtros?: {
    perfil_id?: number;
    area_id?: number;
    activo?: boolean;
    busqueda?: string;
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

  crear(usuario: CrearUsuarioDto): Observable<any> {
    return this.http.post(this.apiUrl, usuario);
  }

  actualizar(id: number, datos: ActualizarUsuarioDto): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, datos);
  }

  activar(id: number): Observable<any> {
    return this.http.patch(`${this.apiUrl}/${id}/activar`, {});
  }

  desactivar(id: number): Observable<any> {
    return this.http.patch(`${this.apiUrl}/${id}/desactivar`, {});
  }

  obtenerPerfiles(): Observable<any> {
    return this.http.get(`${environment.apiUrl}/perfiles`);
  }
}
