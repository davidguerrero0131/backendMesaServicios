// Servicio para gestión de servicios institucionales
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { Servicio, CrearServicioDTO, ActualizarServicioDTO, ReordenarServiciosDTO } from '../models/servicio.model';

@Injectable({
  providedIn: 'root'
})
export class ServiciosService {
  private apiUrl = `${environment.apiUrl}/servicios`;

  constructor(private http: HttpClient) {}

  // Crear un nuevo servicio
  crear(datos: CrearServicioDTO): Observable<ApiResponse<Servicio>> {
    return this.http.post<ApiResponse<Servicio>>(this.apiUrl, datos);
  }

  // Listar todos los servicios
  listar(filtros?: { busqueda?: string; limite?: number; offset?: number }): Observable<ApiResponse<Servicio[]>> {
    let params = new HttpParams();

    if (filtros?.busqueda) {
      params = params.set('busqueda', filtros.busqueda);
    }
    if (filtros?.limite) {
      params = params.set('limite', filtros.limite.toString());
    }
    if (filtros?.offset) {
      params = params.set('offset', filtros.offset.toString());
    }

    return this.http.get<ApiResponse<Servicio[]>>(this.apiUrl, { params });
  }

  // Obtener un servicio por ID
  obtenerPorId(id: number): Observable<ApiResponse<Servicio>> {
    return this.http.get<ApiResponse<Servicio>>(`${this.apiUrl}/${id}`);
  }

  // Actualizar un servicio
  actualizar(id: number, datos: ActualizarServicioDTO): Observable<ApiResponse> {
    return this.http.put<ApiResponse>(`${this.apiUrl}/${id}`, datos);
  }

  // Desactivar un servicio
  desactivar(id: number): Observable<ApiResponse> {
    return this.http.delete<ApiResponse>(`${this.apiUrl}/${id}`);
  }

  // Reordenar servicios
  reordenar(datos: ReordenarServiciosDTO): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.apiUrl}/reordenar`, datos);
  }
}
