// Servicio de autenticación
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../environments/environment';

export interface Usuario {
  id: number;
  codigo: string;
  nombre_completo: string;
  correo: string;
  perfil_id: number;
  perfil_nombre: string;
  permisos: any;
  area_id?: number;
  area_nombre?: string;
  servicio?: string;
}

export interface LoginResponse {
  exito: boolean;
  mensaje: string;
  datos: {
    token: string;
    usuario: Usuario;
  };
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = environment.apiUrl;
  private usuarioActualSubject = new BehaviorSubject<Usuario | null>(null);
  public usuarioActual$ = this.usuarioActualSubject.asObservable();

  constructor(private http: HttpClient) {
    // Cargar usuario desde localStorage si existe
    const usuarioGuardado = localStorage.getItem('usuario');
    if (usuarioGuardado) {
      this.usuarioActualSubject.next(JSON.parse(usuarioGuardado));
    }
  }

  login(codigo: string, contrasena: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/auth/login`, {
      codigo,
      contrasena
    }).pipe(
      tap(response => {
        if (response.exito) {
          // Guardar token y usuario
          localStorage.setItem('token', response.datos.token);
          localStorage.setItem('usuario', JSON.stringify(response.datos.usuario));
          this.usuarioActualSubject.next(response.datos.usuario);
        }
      })
    );
  }

  logout(): void {
    // Limpiar datos locales
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    this.usuarioActualSubject.next(null);

    // Notificar al backend
    this.http.post(`${this.apiUrl}/auth/logout`, {}).subscribe();
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  getUsuarioActual(): Usuario | null {
    return this.usuarioActualSubject.value;
  }

  tienePermiso(permiso: string): boolean {
    const usuario = this.usuarioActualSubject.value;
    return usuario?.permisos?.[permiso] === true;
  }

  esAdministrador(): boolean {
    return this.usuarioActualSubject.value?.perfil_nombre === 'Administrador';
  }

  esSoporte(): boolean {
    const perfil = this.usuarioActualSubject.value?.perfil_nombre;
    return perfil === 'Soporte Profesional' || perfil === 'Administrador';
  }

  cambiarContrasena(contrasena_actual: string, contrasena_nueva: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/cambiar-contrasena`, {
      contrasena_actual,
      contrasena_nueva
    });
  }
}
