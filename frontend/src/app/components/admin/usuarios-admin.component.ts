import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, FormsModule, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { UsuariosService, Usuario, CrearUsuarioDto, ActualizarUsuarioDto } from '../../services/usuarios.service';
import { AreasService } from '../../services/areas.service';
import { ServiciosService } from '../../services/servicios.service';

interface Area {
  id: number;
  nombre: string;
}

interface Perfil {
  id: number;
  nombre: string;
  descripcion: string;
}

interface Servicio {
  id: number;
  nombre: string;
}

@Component({
  selector: 'app-usuarios-admin',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, RouterModule],
  templateUrl: './usuarios-admin.component.html',
  styleUrls: ['./usuarios-admin.component.css']
})
export class UsuariosAdminComponent implements OnInit {
  usuarios: Usuario[] = [];
  perfiles: Perfil[] = [];
  areas: Area[] = [];
  servicios: Servicio[] = [];
  usuarioForm: FormGroup;
  cargando = false;
  enviando = false;
  errorMensaje = '';
  exitoMensaje = '';

  // Modal
  mostrarModal = false;
  modoEdicion = false;
  usuarioEditando: Usuario | null = null;

  // Búsqueda y filtros
  busqueda = '';
  filtroPerfil: number | null = null;
  filtroArea: number | null = null;
  mostrarInactivos = false;

  // Control de visibilidad del campo área
  mostrarCampoArea = true;

  constructor(
    private fb: FormBuilder,
    private usuariosService: UsuariosService,
    private areasService: AreasService,
    private serviciosService: ServiciosService
  ) {
    this.usuarioForm = this.fb.group({
      codigo: ['', [Validators.required, Validators.minLength(3)]],
      nombre_completo: ['', [Validators.required, Validators.minLength(3)]],
      correo: ['', [Validators.required, Validators.email]],
      cedula: ['', [Validators.required, Validators.minLength(6)]],
      contrasena: ['', [Validators.required, Validators.minLength(6)]],
      perfil_id: [null, [Validators.required]],
      area_id: [null],
      servicio_id: [null]
    });
  }

  ngOnInit(): void {
    this.cargarUsuarios();
    this.cargarPerfiles();
    this.cargarAreas();
    this.cargarServicios();

    // Suscribirse a cambios en perfil_id para mostrar/ocultar área
    this.usuarioForm.get('perfil_id')?.valueChanges.subscribe((perfilId: number) => {
      this.actualizarCampoArea(perfilId);
    });
  }

  cargarUsuarios(): void {
    this.cargando = true;
    this.errorMensaje = '';

    const filtros: any = {};
    if (this.busqueda) filtros.busqueda = this.busqueda;
    if (this.filtroPerfil) filtros.perfil_id = this.filtroPerfil;
    if (this.filtroArea) filtros.area_id = this.filtroArea;

    this.usuariosService.listar(filtros).subscribe({
      next: (response) => {
        if (response.exito && response.datos) {
          this.usuarios = this.mostrarInactivos
            ? response.datos
            : response.datos.filter((u: Usuario) => u.activo);
        }
        this.cargando = false;
      },
      error: (error) => {
        console.error('Error al cargar usuarios:', error);
        this.errorMensaje = 'Error al cargar los usuarios';
        this.cargando = false;
      }
    });
  }

  cargarPerfiles(): void {
    this.usuariosService.obtenerPerfiles().subscribe({
      next: (response) => {
        if (response.exito && response.datos) {
          this.perfiles = response.datos;
        }
      },
      error: (error) => {
        console.error('Error al cargar perfiles:', error);
      }
    });
  }

  cargarAreas(): void {
    this.areasService.listar().subscribe({
      next: (response: any) => {
        if (response.exito && response.datos) {
          this.areas = response.datos;
        }
      },
      error: (error: any) => {
        console.error('Error al cargar áreas:', error);
      }
    });
  }

  cargarServicios(): void {
    this.serviciosService.listar({}).subscribe({
      next: (response) => {
        if (response.exito && response.datos) {
          this.servicios = response.datos;
        }
      },
      error: (error) => {
        console.error('Error al cargar servicios:', error);
      }
    });
  }

  abrirModalCrear(): void {
    this.modoEdicion = false;
    this.usuarioEditando = null;
    this.usuarioForm.reset({
      codigo: '',
      nombre_completo: '',
      correo: '',
      cedula: '',
      contrasena: '',
      perfil_id: null,
      area_id: null,
      servicio_id: null
    });
    // Hacer contraseña requerida en modo creación
    this.usuarioForm.get('contrasena')?.setValidators([Validators.required, Validators.minLength(6)]);
    this.usuarioForm.get('contrasena')?.updateValueAndValidity();
    // Mostrar campo área por defecto
    this.mostrarCampoArea = true;
    this.mostrarModal = true;
  }

  abrirModalEditar(usuario: Usuario): void {
    this.modoEdicion = true;
    this.usuarioEditando = usuario;
    this.usuarioForm.patchValue({
      codigo: usuario.codigo,
      nombre_completo: usuario.nombre_completo,
      correo: usuario.correo,
      cedula: usuario.cedula,
      contrasena: '',
      perfil_id: usuario.perfil_id,
      area_id: usuario.area_id || null,
      servicio_id: usuario.servicio_id || null
    });
    // Hacer contraseña opcional en modo edición
    this.usuarioForm.get('contrasena')?.clearValidators();
    this.usuarioForm.get('contrasena')?.updateValueAndValidity();
    // Actualizar visibilidad del campo área según el perfil del usuario
    this.actualizarCampoArea(usuario.perfil_id);
    this.mostrarModal = true;
  }

  cerrarModal(): void {
    this.mostrarModal = false;
    this.usuarioForm.reset();
    this.errorMensaje = '';
  }

  guardar(): void {
    if (this.usuarioForm.invalid) {
      Object.keys(this.usuarioForm.controls).forEach(key => {
        this.usuarioForm.get(key)?.markAsTouched();
      });
      return;
    }

    this.enviando = true;
    this.errorMensaje = '';
    this.exitoMensaje = '';

    if (this.modoEdicion && this.usuarioEditando) {
      this.actualizar();
    } else {
      this.crear();
    }
  }

  crear(): void {
    const datos: CrearUsuarioDto = {
      codigo: this.usuarioForm.value.codigo,
      nombre_completo: this.usuarioForm.value.nombre_completo,
      correo: this.usuarioForm.value.correo,
      cedula: this.usuarioForm.value.cedula,
      contrasena: this.usuarioForm.value.contrasena,
      perfil_id: this.usuarioForm.value.perfil_id,
      area_id: this.usuarioForm.value.area_id || undefined,
      servicio_id: this.usuarioForm.value.servicio_id || undefined
    };

    this.usuariosService.crear(datos).subscribe({
      next: (response) => {
        if (response.exito) {
          this.exitoMensaje = 'Usuario creado exitosamente';
          this.cargarUsuarios();
          this.cerrarModal();
          setTimeout(() => this.exitoMensaje = '', 3000);
        }
        this.enviando = false;
      },
      error: (error) => {
        console.error('Error al crear usuario:', error);
        this.errorMensaje = error.error?.mensaje || 'Error al crear el usuario';
        this.enviando = false;
      }
    });
  }

  actualizar(): void {
    if (!this.usuarioEditando) return;

    const datos: ActualizarUsuarioDto = {
      codigo: this.usuarioForm.value.codigo,
      nombre_completo: this.usuarioForm.value.nombre_completo,
      correo: this.usuarioForm.value.correo,
      cedula: this.usuarioForm.value.cedula,
      perfil_id: this.usuarioForm.value.perfil_id,
      area_id: this.usuarioForm.value.area_id || undefined,
      servicio_id: this.usuarioForm.value.servicio_id || undefined
    };

    // Solo incluir contraseña si se proporcionó
    if (this.usuarioForm.value.contrasena) {
      datos.contrasena = this.usuarioForm.value.contrasena;
    }

    this.usuariosService.actualizar(this.usuarioEditando.id, datos).subscribe({
      next: (response) => {
        if (response.exito) {
          this.exitoMensaje = 'Usuario actualizado exitosamente';
          this.cargarUsuarios();
          this.cerrarModal();
          setTimeout(() => this.exitoMensaje = '', 3000);
        }
        this.enviando = false;
      },
      error: (error) => {
        console.error('Error al actualizar usuario:', error);
        this.errorMensaje = error.error?.mensaje || 'Error al actualizar el usuario';
        this.enviando = false;
      }
    });
  }

  toggleActivo(usuario: Usuario): void {
    const accion = usuario.activo ? 'desactivar' : 'activar';

    if (!confirm(`¿Está seguro de ${accion} al usuario "${usuario.nombre_completo}"?`)) {
      return;
    }

    const observable = usuario.activo
      ? this.usuariosService.desactivar(usuario.id)
      : this.usuariosService.activar(usuario.id);

    observable.subscribe({
      next: (response) => {
        if (response.exito) {
          this.exitoMensaje = `Usuario ${accion === 'activar' ? 'activado' : 'desactivado'} exitosamente`;
          this.cargarUsuarios();
          setTimeout(() => this.exitoMensaje = '', 3000);
        }
      },
      error: (error) => {
        console.error(`Error al ${accion} usuario:`, error);
        this.errorMensaje = error.error?.mensaje || `Error al ${accion} el usuario`;
      }
    });
  }

  buscar(): void {
    this.cargarUsuarios();
  }

  limpiarBusqueda(): void {
    this.busqueda = '';
    this.filtroPerfil = null;
    this.filtroArea = null;
    this.cargarUsuarios();
  }

  toggleMostrarInactivos(): void {
    this.mostrarInactivos = !this.mostrarInactivos;
    this.cargarUsuarios();
  }

  get usuariosFiltrados(): Usuario[] {
    return this.usuarios;
  }

  // Helper para obtener el nombre del perfil por ID
  getNombrePerfil(perfilId: number): string {
    const perfil = this.perfiles.find(p => p.id === perfilId);
    return perfil ? perfil.nombre : 'Sin perfil';
  }

  // Helper para obtener el color del badge del perfil
  getColorPerfil(perfilId: number): string {
    switch(perfilId) {
      case 1: return 'bg-blue-100 text-blue-800'; // Solicitante
      case 2: return 'bg-purple-100 text-purple-800'; // Soporte Profesional
      case 3: return 'bg-red-100 text-red-800'; // Administrador
      default: return 'bg-gray-100 text-gray-800';
    }
  }

  // Actualizar visibilidad y validadores del campo área según perfil
  actualizarCampoArea(perfilId: number): void {
    const areaControl = this.usuarioForm.get('area_id');

    if (!areaControl) return;

    if (perfilId === 1) {
      // Solicitante: Ocultar campo área, limpiar valor y quitar validadores
      this.mostrarCampoArea = false;
      areaControl.setValue(null);
      areaControl.clearValidators();
    } else if (perfilId === 2) {
      // Soporte Profesional: Mostrar campo área y hacerlo requerido
      this.mostrarCampoArea = true;
      areaControl.setValidators([Validators.required]);
    } else if (perfilId === 3) {
      // Administrador: Mostrar campo área pero opcional
      this.mostrarCampoArea = true;
      areaControl.clearValidators();
    } else {
      // Otros perfiles: Mostrar como opcional
      this.mostrarCampoArea = true;
      areaControl.clearValidators();
    }

    areaControl.updateValueAndValidity();
  }
}
