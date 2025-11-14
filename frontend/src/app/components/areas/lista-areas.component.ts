import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AreasService, Area } from '../../services/areas.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-lista-areas',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, ReactiveFormsModule],
  template: `
    <div class="min-h-screen bg-gray-50">
      <!-- Navbar -->
      <nav class="bg-white shadow-lg">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex justify-between h-16">
            <div class="flex items-center">
              <h1 class="text-2xl font-bold text-blue-600">Gestión de Áreas</h1>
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
          <h2 class="text-3xl font-bold text-gray-900">Áreas del Hospital</h2>
          <button (click)="abrirModalNueva()" class="btn-primary">
            + Nueva Área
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
          <p class="text-gray-600">Cargando áreas...</p>
        </div>

        <!-- Lista de áreas jerárquica -->
        <div *ngIf="!cargando" class="bg-white shadow-md rounded-lg overflow-hidden">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nombre (Jerarquía)</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Descripción</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nivel</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr *ngFor="let area of areas" class="hover:bg-gray-50">
                <td class="px-6 py-4 text-sm text-gray-900">
                  <span [style.padding-left.px]="(area.nivel - 1) * 20">
                    {{ area.ruta_completa }}
                  </span>
                </td>
                <td class="px-6 py-4 text-sm text-gray-500">
                  {{ area.descripcion || 'Sin descripción' }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  Nivel {{ area.nivel }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span [className]="area.activo ? 'badge badge-cerrado' : 'badge bg-gray-100 text-gray-800'">
                    {{ area.activo ? 'Activa' : 'Inactiva' }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                  <button
                    (click)="abrirModalNueva(area.id)"
                    class="text-blue-600 hover:text-blue-900"
                  >
                    Agregar Sub-área
                  </button>
                </td>
              </tr>
              <tr *ngIf="areas.length === 0">
                <td colspan="5" class="px-6 py-4 text-center text-gray-500">
                  No se encontraron áreas
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Modal Nueva Área -->
    <div *ngIf="mostrarModal" class="fixed z-10 inset-0 overflow-y-auto">
      <div class="flex items-center justify-center min-h-screen px-4">
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" (click)="cerrarModal()"></div>

        <div class="bg-white rounded-lg overflow-hidden shadow-xl transform transition-all max-w-lg w-full z-20">
          <div class="bg-blue-600 px-6 py-4">
            <h3 class="text-xl font-bold text-white">
              {{ areaPadreSeleccionada ? 'Nueva Sub-área' : 'Nueva Área' }}
            </h3>
          </div>

          <form [formGroup]="areaForm" (ngSubmit)="guardarArea()" class="p-6">
            <!-- Área Padre -->
            <div class="mb-4" *ngIf="!areaPadreSeleccionada">
              <label class="label-field">Área Padre (Opcional)</label>
              <select formControlName="area_padre_id" class="input-field">
                <option value="">Área raíz (sin padre)</option>
                <option *ngFor="let area of areas" [value]="area.id">
                  {{ area.ruta_completa }}
                </option>
              </select>
            </div>

            <div *ngIf="areaPadreSeleccionada" class="mb-4">
              <label class="label-field">Área Padre</label>
              <input type="text" [value]="obtenerNombreAreaPadre()" class="input-field" disabled>
            </div>

            <!-- Nombre -->
            <div class="mb-4">
              <label class="label-field">Nombre *</label>
              <input type="text" formControlName="nombre" class="input-field" placeholder="Nombre del área">
              <div *ngIf="areaForm.get('nombre')?.invalid && areaForm.get('nombre')?.touched"
                   class="text-red-600 text-sm mt-1">
                El nombre es requerido
              </div>
            </div>

            <!-- Descripción -->
            <div class="mb-4">
              <label class="label-field">Descripción</label>
              <textarea formControlName="descripcion" class="input-field" rows="3"
                        placeholder="Descripción del área"></textarea>
            </div>

            <!-- Botones -->
            <div class="mt-6 flex justify-end space-x-4">
              <button type="button" (click)="cerrarModal()" class="btn-secondary">
                Cancelar
              </button>
              <button type="submit" [disabled]="areaForm.invalid || enviando" class="btn-primary">
                {{ enviando ? 'Guardando...' : 'Guardar' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `
})
export class ListaAreasComponent implements OnInit {
  areas: Area[] = [];
  cargando = false;
  errorMensaje = '';
  exitoMensaje = '';
  mostrarModal = false;
  enviando = false;
  areaPadreSeleccionada: number | null = null;
  areaForm: FormGroup;

  constructor(
    private areasService: AreasService,
    private authService: AuthService,
    private fb: FormBuilder
  ) {
    this.areaForm = this.fb.group({
      nombre: ['', Validators.required],
      descripcion: [''],
      area_padre_id: ['']
    });
  }

  ngOnInit() {
    this.cargarAreas();
  }

  cargarAreas() {
    this.cargando = true;
    this.errorMensaje = '';

    this.areasService.listar().subscribe({
      next: (response) => {
        if (response.exito) {
          this.areas = response.datos;
        }
        this.cargando = false;
      },
      error: (err) => {
        this.errorMensaje = 'Error al cargar las áreas';
        this.cargando = false;
      }
    });
  }

  abrirModalNueva(areaPadreId?: number) {
    this.areaForm.reset();
    this.areaPadreSeleccionada = areaPadreId || null;

    if (areaPadreId) {
      this.areaForm.patchValue({ area_padre_id: areaPadreId });
    }

    this.mostrarModal = true;
  }

  cerrarModal() {
    this.mostrarModal = false;
    this.areaForm.reset();
    this.areaPadreSeleccionada = null;
  }

  obtenerNombreAreaPadre(): string {
    if (!this.areaPadreSeleccionada) return '';
    const area = this.areas.find(a => a.id === this.areaPadreSeleccionada);
    return area ? area.ruta_completa : '';
  }

  guardarArea() {
    if (this.areaForm.valid) {
      this.enviando = true;
      this.errorMensaje = '';
      this.exitoMensaje = '';

      const datos = {
        nombre: this.areaForm.value.nombre,
        descripcion: this.areaForm.value.descripcion || undefined,
        area_padre_id: this.areaForm.value.area_padre_id ? parseInt(this.areaForm.value.area_padre_id) : undefined
      };

      this.areasService.crear(datos).subscribe({
        next: (response) => {
          if (response.exito) {
            this.exitoMensaje = 'Área creada exitosamente';
            this.cerrarModal();
            this.cargarAreas();
            setTimeout(() => this.exitoMensaje = '', 3000);
          }
          this.enviando = false;
        },
        error: (err) => {
          this.errorMensaje = err.error?.mensaje || 'Error al crear el área';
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
