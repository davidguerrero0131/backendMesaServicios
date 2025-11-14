import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CategoriasService, Categoria } from '../../services/categorias.service';
import { AreasService, Area } from '../../services/areas.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-lista-categorias',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, ReactiveFormsModule],
  template: `
    <div class="min-h-screen bg-gray-50">
      <!-- Navbar -->
      <nav class="bg-white shadow-lg">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex justify-between h-16">
            <div class="flex items-center">
              <h1 class="text-2xl font-bold text-blue-600">Gestión de Categorías</h1>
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
          <h2 class="text-3xl font-bold text-gray-900">Categorías de Casos</h2>
          <button (click)="abrirModalNueva()" class="btn-primary">
            + Nueva Categoría
          </button>
        </div>

        <!-- Filtros -->
        <div class="card mb-6">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="label-field">Área</label>
              <select [(ngModel)]="filtroArea" (change)="aplicarFiltros()" class="input-field">
                <option value="">Todas las áreas</option>
                <option *ngFor="let area of areas" [value]="area.id">
                  {{ area.ruta_completa }}
                </option>
              </select>
            </div>
            <div>
              <label class="label-field">Tipo</label>
              <select [(ngModel)]="filtroTipo" (change)="aplicarFiltros()" class="input-field">
                <option value="">Todos los tipos</option>
                <option value="requerimiento">Requerimiento</option>
                <option value="incidencia">Incidencia</option>
                <option value="ambos">Ambos</option>
              </select>
            </div>
          </div>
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
          <p class="text-gray-600">Cargando categorías...</p>
        </div>

        <!-- Lista de categorías -->
        <div *ngIf="!cargando" class="bg-white shadow-md rounded-lg overflow-hidden">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nombre</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Descripción</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Área</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tipo</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr *ngFor="let categoria of categorias" class="hover:bg-gray-50">
                <td class="px-6 py-4 text-sm font-medium text-gray-900">
                  {{ categoria.nombre }}
                </td>
                <td class="px-6 py-4 text-sm text-gray-500">
                  {{ categoria.descripcion || 'Sin descripción' }}
                </td>
                <td class="px-6 py-4 text-sm text-gray-500">
                  {{ categoria.area_nombre }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span class="badge badge-en-curso capitalize">
                    {{ categoria.tipo }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span [className]="categoria.activo ? 'badge badge-cerrado' : 'badge bg-gray-100 text-gray-800'">
                    {{ categoria.activo ? 'Activa' : 'Inactiva' }}
                  </span>
                </td>
              </tr>
              <tr *ngIf="categorias.length === 0">
                <td colspan="5" class="px-6 py-4 text-center text-gray-500">
                  No se encontraron categorías
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Modal Nueva Categoría -->
    <div *ngIf="mostrarModal" class="fixed z-10 inset-0 overflow-y-auto">
      <div class="flex items-center justify-center min-h-screen px-4">
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" (click)="cerrarModal()"></div>

        <div class="bg-white rounded-lg overflow-hidden shadow-xl transform transition-all max-w-lg w-full z-20">
          <div class="bg-blue-600 px-6 py-4">
            <h3 class="text-xl font-bold text-white">Nueva Categoría</h3>
          </div>

          <form [formGroup]="categoriaForm" (ngSubmit)="guardarCategoria()" class="p-6">
            <!-- Nombre -->
            <div class="mb-4">
              <label class="label-field">Nombre *</label>
              <input type="text" formControlName="nombre" class="input-field" placeholder="Nombre de la categoría">
              <div *ngIf="categoriaForm.get('nombre')?.invalid && categoriaForm.get('nombre')?.touched"
                   class="text-red-600 text-sm mt-1">
                El nombre es requerido
              </div>
            </div>

            <!-- Descripción -->
            <div class="mb-4">
              <label class="label-field">Descripción</label>
              <textarea formControlName="descripcion" class="input-field" rows="2"
                        placeholder="Descripción de la categoría"></textarea>
            </div>

            <!-- Área -->
            <div class="mb-4">
              <label class="label-field">Área *</label>
              <select formControlName="area_id" class="input-field">
                <option value="">Seleccione un área</option>
                <option *ngFor="let area of areas" [value]="area.id">
                  {{ area.ruta_completa }}
                </option>
              </select>
              <div *ngIf="categoriaForm.get('area_id')?.invalid && categoriaForm.get('area_id')?.touched"
                   class="text-red-600 text-sm mt-1">
                El área es requerida
              </div>
            </div>

            <!-- Tipo -->
            <div class="mb-4">
              <label class="label-field">Tipo *</label>
              <select formControlName="tipo" class="input-field">
                <option value="">Seleccione un tipo</option>
                <option value="requerimiento">Requerimiento</option>
                <option value="incidencia">Incidencia</option>
                <option value="ambos">Ambos</option>
              </select>
              <div *ngIf="categoriaForm.get('tipo')?.invalid && categoriaForm.get('tipo')?.touched"
                   class="text-red-600 text-sm mt-1">
                El tipo es requerido
              </div>
            </div>

            <!-- Botones -->
            <div class="mt-6 flex justify-end space-x-4">
              <button type="button" (click)="cerrarModal()" class="btn-secondary">
                Cancelar
              </button>
              <button type="submit" [disabled]="categoriaForm.invalid || enviando" class="btn-primary">
                {{ enviando ? 'Guardando...' : 'Guardar' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `
})
export class ListaCategoriasComponent implements OnInit {
  categorias: Categoria[] = [];
  areas: Area[] = [];
  cargando = false;
  errorMensaje = '';
  exitoMensaje = '';
  mostrarModal = false;
  enviando = false;
  filtroArea = '';
  filtroTipo = '';
  categoriaForm: FormGroup;

  constructor(
    private categoriasService: CategoriasService,
    private areasService: AreasService,
    private authService: AuthService,
    private fb: FormBuilder
  ) {
    this.categoriaForm = this.fb.group({
      nombre: ['', Validators.required],
      descripcion: [''],
      area_id: ['', Validators.required],
      tipo: ['', Validators.required]
    });
  }

  ngOnInit() {
    this.cargarCategorias();
    this.cargarAreas();
  }

  cargarCategorias() {
    this.cargando = true;
    this.errorMensaje = '';

    const filtros: any = {};
    if (this.filtroArea) filtros.area_id = parseInt(this.filtroArea);
    if (this.filtroTipo) filtros.tipo = this.filtroTipo;

    this.categoriasService.listar(filtros).subscribe({
      next: (response) => {
        if (response.exito) {
          this.categorias = response.datos;
        }
        this.cargando = false;
      },
      error: (err) => {
        this.errorMensaje = 'Error al cargar las categorías';
        this.cargando = false;
      }
    });
  }

  cargarAreas() {
    this.areasService.listar().subscribe({
      next: (response) => {
        if (response.exito) {
          this.areas = response.datos;
        }
      }
    });
  }

  aplicarFiltros() {
    this.cargarCategorias();
  }

  abrirModalNueva() {
    this.categoriaForm.reset();
    this.mostrarModal = true;
  }

  cerrarModal() {
    this.mostrarModal = false;
    this.categoriaForm.reset();
  }

  guardarCategoria() {
    if (this.categoriaForm.valid) {
      this.enviando = true;
      this.errorMensaje = '';
      this.exitoMensaje = '';

      const datos = {
        ...this.categoriaForm.value,
        area_id: parseInt(this.categoriaForm.value.area_id)
      };

      this.categoriasService.crear(datos).subscribe({
        next: (response) => {
          if (response.exito) {
            this.exitoMensaje = 'Categoría creada exitosamente';
            this.cerrarModal();
            this.cargarCategorias();
            setTimeout(() => this.exitoMensaje = '', 3000);
          }
          this.enviando = false;
        },
        error: (err) => {
          this.errorMensaje = err.error?.mensaje || 'Error al crear la categoría';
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
