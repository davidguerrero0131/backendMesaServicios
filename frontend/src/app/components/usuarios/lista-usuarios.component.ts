import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { UsuariosService, Usuario } from '../../services/usuarios.service';
import { AreasService, Area } from '../../services/areas.service';
import { AuthService } from '../../services/auth.service';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-lista-usuarios',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, ReactiveFormsModule],
  template: `
    <div class="min-h-screen bg-gray-50">
      <!-- Navbar -->
      <nav class="bg-white shadow-lg">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex justify-between h-16">
            <div class="flex items-center">
              <h1 class="text-2xl font-bold text-blue-600">Gestión de Usuarios</h1>
            </div>
            <div class="flex items-center space-x-4">
              <button routerLink="/dashboard" class="btn-secondary">Volver al Dashboard</button>
              <button (click)="logout()" class="btn-danger">Salir</button>
            </div>
          </div>
        </div>
      </nav>

      <!-- Content -->
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <!-- Header -->
        <div class="mb-6 flex justify-between items-center">
          <h2 class="text-3xl font-bold text-gray-900">Usuarios del Sistema</h2>
          <button (click)="abrirModalNuevo()" class="btn-primary">
            + Nuevo Usuario
          </button>
        </div>

        <!-- Error/Success Messages -->
        <div *ngIf="errorMensaje" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {{ errorMensaje }}
        </div>
        <div *ngIf="exitoMensaje" class="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
          {{ exitoMensaje }}
        </div>

        <!-- Loading -->
        <div *ngIf="cargando" class="text-center py-12">
          <p class="text-gray-600">Cargando usuarios...</p>
        </div>

        <!-- Lista de usuarios -->
        <div *ngIf="!cargando" class="bg-white shadow-md rounded-lg overflow-hidden">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Código</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nombre</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Correo</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Perfil</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Área</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr *ngFor="let usuario of usuarios" class="hover:bg-gray-50">
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600">
                  {{ usuario.codigo }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {{ usuario.nombre_completo }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {{ usuario.correo }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span class="badge badge-en-curso">{{ usuario.perfil_nombre }}</span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {{ usuario.area_nombre || 'N/A' }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span [className]="usuario.activo ? 'badge badge-cerrado' : 'badge bg-gray-100 text-gray-800'">
                    {{ usuario.activo ? 'Activo' : 'Inactivo' }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                  <button
                    (click)="abrirModalCambiarContrasena(usuario)"
                    class="text-blue-600 hover:text-blue-900"
                  >
                    Cambiar Contraseña
                  </button>
                  |
                  <button
                    *ngIf="usuario.activo"
                    (click)="desactivarUsuario(usuario.id)"
                    class="text-red-600 hover:text-red-900"
                  >
                    Desactivar
                  </button>
                  <button
                    *ngIf="!usuario.activo"
                    (click)="activarUsuario(usuario.id)"
                    class="text-green-600 hover:text-green-900"
                  >
                    Activar
                  </button>
                </td>
              </tr>
              <tr *ngIf="usuarios.length === 0">
                <td colspan="7" class="px-6 py-4 text-center text-gray-500">
                  No se encontraron usuarios
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Modal Nuevo Usuario -->
    <div *ngIf="mostrarModal" class="fixed z-10 inset-0 overflow-y-auto">
      <div class="flex items-center justify-center min-h-screen px-4">
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" (click)="cerrarModal()"></div>

        <div class="bg-white rounded-lg overflow-hidden shadow-xl transform transition-all max-w-2xl w-full z-20">
          <div class="bg-blue-600 px-6 py-4">
            <h3 class="text-xl font-bold text-white">Nuevo Usuario</h3>
          </div>

          <form [formGroup]="usuarioForm" (ngSubmit)="guardarUsuario()" class="p-6">
            <div class="grid grid-cols-2 gap-4">
              <!-- Código -->
              <div>
                <label class="label-field">Código *</label>
                <input type="text" formControlName="codigo" class="input-field" placeholder="Ej: user001">
                <div *ngIf="usuarioForm.get('codigo')?.invalid && usuarioForm.get('codigo')?.touched"
                     class="text-red-600 text-sm mt-1">
                  El código es requerido
                </div>
              </div>

              <!-- Cédula -->
              <div>
                <label class="label-field">Cédula *</label>
                <input type="text" formControlName="cedula" class="input-field" placeholder="Ej: 1053456789">
                <div *ngIf="usuarioForm.get('cedula')?.invalid && usuarioForm.get('cedula')?.touched"
                     class="text-red-600 text-sm mt-1">
                  La cédula es requerida
                </div>
              </div>

              <!-- Nombre completo -->
              <div class="col-span-2">
                <label class="label-field">Nombre Completo *</label>
                <input type="text" formControlName="nombre_completo" class="input-field" placeholder="Nombre completo">
                <div *ngIf="usuarioForm.get('nombre_completo')?.invalid && usuarioForm.get('nombre_completo')?.touched"
                     class="text-red-600 text-sm mt-1">
                  El nombre es requerido
                </div>
              </div>

              <!-- Correo -->
              <div class="col-span-2">
                <label class="label-field">Correo Electrónico *</label>
                <input type="email" formControlName="correo" class="input-field" placeholder="usuario@hospital.gov.co">
                <div *ngIf="usuarioForm.get('correo')?.invalid && usuarioForm.get('correo')?.touched"
                     class="text-red-600 text-sm mt-1">
                  Ingrese un correo válido
                </div>
              </div>

              <!-- Perfil -->
              <div class="col-span-2">
                <label class="label-field">Perfil *</label>
                <select formControlName="perfil_id" class="input-field" (change)="onPerfilChange()">
                  <option value="">Seleccione un perfil</option>
                  <option *ngFor="let perfil of perfiles" [value]="perfil.id">
                    {{ perfil.nombre }}
                  </option>
                </select>
                <div *ngIf="usuarioForm.get('perfil_id')?.invalid && usuarioForm.get('perfil_id')?.touched"
                     class="text-red-600 text-sm mt-1">
                  El perfil es requerido
                </div>
              </div>

              <!-- Área (solo para Soporte Profesional) -->
              <div *ngIf="perfilSeleccionado === 2" class="col-span-2">
                <label class="label-field">Área *</label>
                <select formControlName="area_id" class="input-field">
                  <option value="">Seleccione un área</option>
                  <option *ngFor="let area of areasGestion" [value]="area.id">
                    {{ area.ruta_completa }}
                  </option>
                </select>
                <div *ngIf="usuarioForm.get('area_id')?.invalid && usuarioForm.get('area_id')?.touched"
                     class="text-red-600 text-sm mt-1">
                  El área es requerida para Soporte Profesional
                </div>
              </div>

              <!-- Servicio (solo para Solicitante) -->
              <div *ngIf="perfilSeleccionado === 3" class="col-span-2">
                <label class="label-field">Servicio *</label>
                <select formControlName="servicio" class="input-field">
                  <option value="">Seleccione un servicio</option>
                  <option *ngFor="let servicio of servicios" [value]="servicio.nombre">
                    {{ servicio.nombre }}
                  </option>
                </select>
                <div *ngIf="usuarioForm.get('servicio')?.invalid && usuarioForm.get('servicio')?.touched"
                     class="text-red-600 text-sm mt-1">
                  El servicio es requerido para Solicitante
                </div>
              </div>

              <!-- Contraseña -->
              <div class="col-span-2">
                <label class="label-field">Contraseña *</label>
                <input type="password" formControlName="contrasena" class="input-field" placeholder="Mínimo 6 caracteres">
                <div *ngIf="usuarioForm.get('contrasena')?.invalid && usuarioForm.get('contrasena')?.touched"
                     class="text-red-600 text-sm mt-1">
                  La contraseña debe tener al menos 6 caracteres
                </div>
              </div>
            </div>

            <!-- Botones -->
            <div class="mt-6 flex justify-end space-x-4">
              <button type="button" (click)="cerrarModal()" class="btn-secondary">
                Cancelar
              </button>
              <button type="submit" [disabled]="usuarioForm.invalid || enviando" class="btn-primary">
                {{ enviando ? 'Guardando...' : 'Guardar' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Modal Cambiar Contraseña -->
    <div *ngIf="mostrarModalContrasena" class="fixed z-10 inset-0 overflow-y-auto">
      <div class="flex items-center justify-center min-h-screen px-4">
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" (click)="cerrarModalContrasena()"></div>

        <div class="bg-white rounded-lg overflow-hidden shadow-xl transform transition-all max-w-md w-full z-20">
          <div class="bg-blue-600 px-6 py-4">
            <h3 class="text-xl font-bold text-white">Cambiar Contraseña</h3>
          </div>

          <form [formGroup]="contrasenaForm" (ngSubmit)="cambiarContrasena()" class="p-6">
            <div class="mb-4">
              <p class="text-sm text-gray-600 mb-4">
                Usuario: <strong>{{ usuarioSeleccionado?.nombre_completo }}</strong>
              </p>

              <label class="label-field">Nueva Contraseña *</label>
              <input type="password" formControlName="nueva_contrasena" class="input-field" placeholder="Mínimo 6 caracteres">
              <div *ngIf="contrasenaForm.get('nueva_contrasena')?.invalid && contrasenaForm.get('nueva_contrasena')?.touched"
                   class="text-red-600 text-sm mt-1">
                La contraseña debe tener al menos 6 caracteres
              </div>
            </div>

            <div class="mb-4">
              <label class="label-field">Confirmar Contraseña *</label>
              <input type="password" formControlName="confirmar_contrasena" class="input-field" placeholder="Repita la contraseña">
              <div *ngIf="contrasenaForm.get('confirmar_contrasena')?.invalid && contrasenaForm.get('confirmar_contrasena')?.touched"
                   class="text-red-600 text-sm mt-1">
                Las contraseñas deben coincidir
              </div>
            </div>

            <!-- Botones -->
            <div class="mt-6 flex justify-end space-x-4">
              <button type="button" (click)="cerrarModalContrasena()" class="btn-secondary">
                Cancelar
              </button>
              <button type="submit" [disabled]="contrasenaForm.invalid || enviando" class="btn-primary">
                {{ enviando ? 'Guardando...' : 'Cambiar Contraseña' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `
})
export class ListaUsuariosComponent implements OnInit {
  usuarios: Usuario[] = [];
  areas: Area[] = [];
  areasGestion: Area[] = [];
  servicios: any[] = [];
  perfiles: any[] = [];
  cargando = false;
  errorMensaje = '';
  exitoMensaje = '';
  mostrarModal = false;
  mostrarModalContrasena = false;
  enviando = false;
  usuarioForm: FormGroup;
  contrasenaForm: FormGroup;
  usuarioSeleccionado: Usuario | null = null;
  perfilSeleccionado: number = 0;

  constructor(
    private usuariosService: UsuariosService,
    private areasService: AreasService,
    private authService: AuthService,
    private fb: FormBuilder,
    private http: HttpClient
  ) {
    this.usuarioForm = this.fb.group({
      codigo: ['', Validators.required],
      cedula: ['', Validators.required],
      nombre_completo: ['', Validators.required],
      correo: ['', [Validators.required, Validators.email]],
      perfil_id: ['', Validators.required],
      area_id: [''],
      servicio: [''],
      contrasena: ['', [Validators.required, Validators.minLength(6)]]
    });

    this.contrasenaForm = this.fb.group({
      nueva_contrasena: ['', [Validators.required, Validators.minLength(6)]],
      confirmar_contrasena: ['', [Validators.required, Validators.minLength(6)]]
    }, {
      validators: this.passwordMatchValidator
    });
  }

  passwordMatchValidator(g: FormGroup) {
    return g.get('nueva_contrasena')?.value === g.get('confirmar_contrasena')?.value
      ? null : { 'mismatch': true };
  }

  ngOnInit() {
    this.cargarUsuarios();
    this.cargarAreas();
    this.cargarPerfiles();
    this.cargarServicios();
  }

  cargarUsuarios() {
    this.cargando = true;
    this.errorMensaje = '';

    this.usuariosService.listar().subscribe({
      next: (response) => {
        if (response.exito) {
          this.usuarios = response.datos;
        }
        this.cargando = false;
      },
      error: (err) => {
        this.errorMensaje = 'Error al cargar los usuarios';
        this.cargando = false;
      }
    });
  }

  cargarAreas() {
    // Cargar todas las áreas
    this.areasService.listar().subscribe({
      next: (response) => {
        if (response.exito) {
          this.areas = response.datos;
        }
      }
    });

    // Cargar solo áreas de gestión (para Soporte Profesional)
    this.areasService.listar(true).subscribe({
      next: (response) => {
        if (response.exito) {
          this.areasGestion = response.datos;
        }
      }
    });
  }

  cargarServicios() {
    this.http.get<any>(`${environment.apiUrl}/servicios-hospital`).subscribe({
      next: (response) => {
        if (response.exito) {
          this.servicios = response.datos;
        }
      },
      error: (err) => {
        console.error('Error al cargar servicios:', err);
      }
    });
  }

  cargarPerfiles() {
    this.usuariosService.obtenerPerfiles().subscribe({
      next: (response) => {
        if (response.exito) {
          this.perfiles = response.datos;
        }
      }
    });
  }

  abrirModalNuevo() {
    this.usuarioForm.reset();
    this.mostrarModal = true;
  }

  cerrarModal() {
    this.mostrarModal = false;
    this.usuarioForm.reset();
  }

  guardarUsuario() {
    if (this.usuarioForm.valid) {
      this.enviando = true;
      this.errorMensaje = '';
      this.exitoMensaje = '';

      const datos = {
        ...this.usuarioForm.value,
        perfil_id: parseInt(this.usuarioForm.value.perfil_id),
        area_id: this.usuarioForm.value.area_id ? parseInt(this.usuarioForm.value.area_id) : undefined
      };

      this.usuariosService.crear(datos).subscribe({
        next: (response) => {
          if (response.exito) {
            this.exitoMensaje = 'Usuario creado exitosamente';
            this.cerrarModal();
            this.cargarUsuarios();
            setTimeout(() => this.exitoMensaje = '', 3000);
          }
          this.enviando = false;
        },
        error: (err) => {
          this.errorMensaje = err.error?.mensaje || 'Error al crear el usuario';
          this.enviando = false;
        }
      });
    }
  }

  activarUsuario(id: number) {
    this.usuariosService.activar(id).subscribe({
      next: (response) => {
        if (response.exito) {
          this.exitoMensaje = 'Usuario activado';
          this.cargarUsuarios();
          setTimeout(() => this.exitoMensaje = '', 3000);
        }
      },
      error: (err) => {
        this.errorMensaje = 'Error al activar el usuario';
      }
    });
  }

  desactivarUsuario(id: number) {
    if (confirm('¿Está seguro de desactivar este usuario?')) {
      this.usuariosService.desactivar(id).subscribe({
        next: (response) => {
          if (response.exito) {
            this.exitoMensaje = 'Usuario desactivado';
            this.cargarUsuarios();
            setTimeout(() => this.exitoMensaje = '', 3000);
          }
        },
        error: (err) => {
          this.errorMensaje = 'Error al desactivar el usuario';
        }
      });
    }
  }

  onPerfilChange() {
    const perfilId = parseInt(this.usuarioForm.get('perfil_id')?.value);
    this.perfilSeleccionado = perfilId;

    // Limpiar validaciones anteriores
    this.usuarioForm.get('area_id')?.clearValidators();
    this.usuarioForm.get('servicio')?.clearValidators();

    // Si es Soporte Profesional (ID: 2), área es requerida
    if (perfilId === 2) {
      this.usuarioForm.get('area_id')?.setValidators([Validators.required]);
      this.usuarioForm.get('servicio')?.setValue('');
    }
    // Si es Solicitante (ID: 3), servicio es requerido
    else if (perfilId === 3) {
      this.usuarioForm.get('servicio')?.setValidators([Validators.required]);
      this.usuarioForm.get('area_id')?.setValue('');
    }
    // Si es Administrador (ID: 1), ninguno es requerido
    else {
      this.usuarioForm.get('area_id')?.setValue('');
      this.usuarioForm.get('servicio')?.setValue('');
    }

    this.usuarioForm.get('area_id')?.updateValueAndValidity();
    this.usuarioForm.get('servicio')?.updateValueAndValidity();
  }

  abrirModalCambiarContrasena(usuario: Usuario) {
    this.usuarioSeleccionado = usuario;
    this.contrasenaForm.reset();
    this.mostrarModalContrasena = true;
  }

  cerrarModalContrasena() {
    this.mostrarModalContrasena = false;
    this.usuarioSeleccionado = null;
    this.contrasenaForm.reset();
  }

  cambiarContrasena() {
    if (this.contrasenaForm.valid && this.usuarioSeleccionado) {
      this.enviando = true;
      this.errorMensaje = '';
      this.exitoMensaje = '';

      const datos = {
        contrasena: this.contrasenaForm.value.nueva_contrasena
      };

      this.usuariosService.actualizar(this.usuarioSeleccionado.id, datos).subscribe({
        next: (response) => {
          if (response.exito) {
            this.exitoMensaje = 'Contraseña actualizada exitosamente';
            this.cerrarModalContrasena();
            setTimeout(() => this.exitoMensaje = '', 3000);
          }
          this.enviando = false;
        },
        error: (err) => {
          this.errorMensaje = err.error?.mensaje || 'Error al cambiar la contraseña';
          this.enviando = false;
        }
      });
    }
  }

  logout() {
    this.authService.logout();
    window.location.href = '/login';
  }
}
