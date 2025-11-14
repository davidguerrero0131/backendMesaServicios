import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CasosService } from '../../services/casos.service';
import { SeguimientosService } from '../../services/seguimientos.service';
import { UsuariosService } from '../../services/usuarios.service';
import { AuthService } from '../../services/auth.service';
import { Caso } from '../../models/caso.model';
import { Seguimiento, CrearSeguimientoDTO } from '../../models/seguimiento.model';
import { Usuario } from '../../models/usuario.model';

@Component({
  selector: 'app-detalle-caso',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './detalle-caso.component.html'
})
export class DetalleCasoComponent implements OnInit {
  caso: Caso | null = null;
  seguimientos: Seguimiento[] = [];
  usuariosSoporte: Usuario[] = [];
  cargando = false;
  errorMensaje = '';
  exitoMensaje = '';
  casoId = 0;
  usuarioActual: any;

  // Form data
  nuevoSeguimiento = '';
  enviandoSeguimiento = false;
  usuarioAsignar = '';
  enviandoAsignacion = false;
  solucionCierre = '';
  cerrandoCaso = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    public casosService: CasosService,
    private seguimientosService: SeguimientosService,
    private usuariosService: UsuariosService,
    private authService: AuthService
  ) {
    this.usuarioActual = this.authService.getUsuarioActual();
  }

  ngOnInit(): void {
    this.casoId = parseInt(this.route.snapshot.params['id']);
    this.cargarCaso();
    this.cargarSeguimientos();
    this.cargarUsuariosSoporte();
  }

  cargarCaso(): void {
    this.cargando = true;
    this.errorMensaje = '';

    this.casosService.obtenerPorId(this.casoId).subscribe({
      next: (response) => {
        if (response.exito && response.datos) {
          this.caso = response.datos;
        }
        this.cargando = false;
      },
      error: (err) => {
        this.errorMensaje = 'Error al cargar el caso';
        this.cargando = false;
        console.error('Error al cargar caso:', err);
      }
    });
  }

  cargarSeguimientos(): void {
    this.seguimientosService.listarPorCaso(this.casoId).subscribe({
      next: (response) => {
        if (response.exito && response.datos) {
          this.seguimientos = response.datos;
        }
      },
      error: (error) => {
        console.error('Error al cargar seguimientos:', error);
      }
    });
  }

  cargarUsuariosSoporte(): void {
    this.usuariosService.listar().subscribe({
      next: (response) => {
        if (response.exito && response.datos) {
          // Filtrar solo usuarios de soporte (perfil_id = 2) o admin (perfil_id = 3)
          this.usuariosSoporte = response.datos.filter(
            (u: Usuario) => u.perfil_id === 2 || u.perfil_id === 3
          );
        }
      },
      error: (error) => {
        console.error('Error al cargar usuarios soporte:', error);
      }
    });
  }

  puedeAgregarSeguimiento(): boolean {
    return true; // Todos los perfiles pueden agregar seguimientos
  }

  puedeAutoasignarse(): boolean {
    // Solo soporte profesional puede autoasignarse
    return this.authService.esSoporte() && !this.authService.esAdministrador();
  }

  puedeAsignarAOtros(): boolean {
    // Solo administrador puede asignar a otros
    return this.authService.esAdministrador();
  }

  estaAsignadoAMi(): boolean {
    // Verificar si el caso ya está asignado al usuario actual
    if (!this.caso) return false;
    const usuarioActual = this.authService.getUsuarioActual();
    return this.caso.asignado_a_id === usuarioActual?.id;
  }

  puedeCerrar(): boolean {
    // Solo puede cerrar si está asignado al usuario o es administrador
    if (this.authService.esAdministrador()) return true;
    if (this.authService.esSoporte()) {
      return this.estaAsignadoAMi();
    }
    return false;
  }

  agregarSeguimiento(): void {
    if (!this.nuevoSeguimiento || !this.nuevoSeguimiento.trim()) return;

    this.enviandoSeguimiento = true;
    this.errorMensaje = '';

    const datos: CrearSeguimientoDTO = {
      caso_id: this.casoId,
      comentario: this.nuevoSeguimiento,
      es_solucion: false,
      tipo: 'seguimiento'
    };

    this.seguimientosService.crear(datos).subscribe({
      next: (response) => {
        if (response.exito) {
          this.exitoMensaje = 'Seguimiento agregado exitosamente';
          this.nuevoSeguimiento = '';
          this.cargarSeguimientos();
          this.cargarCaso(); // Recargar para actualizar estado
          setTimeout(() => this.exitoMensaje = '', 3000);
        }
        this.enviandoSeguimiento = false;
      },
      error: (err) => {
        console.error('Error al agregar seguimiento:', err);
        this.errorMensaje = err.error?.mensaje || 'Error al agregar el seguimiento';
        this.enviandoSeguimiento = false;
      }
    });
  }

  autoasignar() {
    this.enviandoAsignacion = true;
    this.errorMensaje = '';

    const usuarioActual = this.authService.getUsuarioActual();
    if (!usuarioActual) {
      this.errorMensaje = 'No se pudo obtener el usuario actual';
      this.enviandoAsignacion = false;
      return;
    }

    this.casosService.asignar(this.casoId, usuarioActual.id).subscribe({
      next: (response) => {
        if (response.exito) {
          this.exitoMensaje = 'Caso asignado exitosamente a ti';
          this.cargarCaso();
          setTimeout(() => this.exitoMensaje = '', 3000);
        }
        this.enviandoAsignacion = false;
      },
      error: (err) => {
        this.errorMensaje = 'Error al autoasignar el caso';
        this.enviandoAsignacion = false;
      }
    });
  }

  asignarCaso() {
    if (!this.usuarioAsignar) return;

    this.enviandoAsignacion = true;
    this.errorMensaje = '';

    this.casosService.asignar(this.casoId, parseInt(this.usuarioAsignar)).subscribe({
      next: (response) => {
        if (response.exito) {
          this.exitoMensaje = 'Caso asignado exitosamente';
          this.usuarioAsignar = '';
          this.cargarCaso();
          setTimeout(() => this.exitoMensaje = '', 3000);
        }
        this.enviandoAsignacion = false;
      },
      error: (err) => {
        this.errorMensaje = 'Error al asignar el caso';
        this.enviandoAsignacion = false;
      }
    });
  }

  cerrarCaso(): void {
    if (!this.solucionCierre || !this.solucionCierre.trim()) return;

    if (!confirm('¿Está seguro de cerrar este caso? Esta acción es permanente.')) return;

    this.cerrandoCaso = true;
    this.errorMensaje = '';

    const datos: CrearSeguimientoDTO = {
      caso_id: this.casoId,
      comentario: this.solucionCierre,
      es_solucion: true,
      tipo: 'solucion'
    };

    this.seguimientosService.crear(datos).subscribe({
      next: (response) => {
        if (response.exito) {
          this.exitoMensaje = 'Caso cerrado exitosamente con solución';
          this.solucionCierre = '';
          this.cargarCaso();
          this.cargarSeguimientos();
          setTimeout(() => this.exitoMensaje = '', 3000);
        }
        this.cerrandoCaso = false;
      },
      error: (err) => {
        console.error('Error al cerrar caso:', err);
        this.errorMensaje = err.error?.mensaje || 'Error al cerrar el caso';
        this.cerrandoCaso = false;
      }
    });
  }

  formatearFecha(fecha: string): string {
    const date = new Date(fecha);
    return date.toLocaleDateString('es-CO', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getEstadoColor(estado: string): string {
    const colores: { [key: string]: string } = {
      'nuevo': 'badge-nuevo',
      'en_curso': 'badge-en-curso',
      'en_seguimiento': 'badge-en-seguimiento',
      'cerrado': 'badge-cerrado'
    };
    return colores[estado] || 'bg-gray-100 text-gray-800';
  }

  formatearEstado(estado: string): string {
    const estados: { [key: string]: string } = {
      'nuevo': 'Nuevo',
      'en_curso': 'En Curso',
      'en_seguimiento': 'En Seguimiento',
      'cerrado': 'Cerrado'
    };
    return estados[estado] || estado;
  }

  getPrioridadColor(prioridad: string): string {
    const colores: { [key: string]: string } = {
      'baja': 'badge-prioridad-baja',
      'media': 'badge-prioridad-media',
      'alta': 'badge-prioridad-alta',
      'critica': 'badge-prioridad-critica'
    };
    return colores[prioridad] || 'bg-gray-100 text-gray-800';
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

}
