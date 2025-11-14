// Servicio de gestión de áreas
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';

export interface Area {
  id: number;
  nombre: string;
  descripcion?: string;
  area_padre_id?: number;
  nivel: number;
  ruta_completa: string;
  activo: boolean;
}

export interface CrearAreaDto {
  nombre: string;
  descripcion?: string;
  area_padre_id?: number;
}

@Injectable({
  providedIn: 'root'
})
export class AreasService {
  private apiUrl = `${environment.apiUrl}/areas`;

  constructor(private http: HttpClient) { }

  listar(soloGestion: boolean = false): Observable<any> {
    let params = new HttpParams();
    if (soloGestion) {
      params = params.set('solo_gestion', 'true');
    }
    return this.http.get(this.apiUrl, { params });
  }

  obtenerPorId(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/${id}`);
  }

  crear(area: CrearAreaDto): Observable<any> {
    return this.http.post(this.apiUrl, area);
  }

  actualizar(id: number, datos: Partial<CrearAreaDto>): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, datos);
  }

  eliminar(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  obtenerJerarquia(): Observable<any> {
    return this.http.get(`${this.apiUrl}/jerarquia`);
  }

  obtenerGestionSolicitudes(): Observable<any> {
    return this.http.get(`${this.apiUrl}/gestion-solicitudes`);
  }
}
