import { Routes } from '@angular/router';
import { LoginComponent } from './components/auth/login.component';
import { MainLayoutComponent } from './components/layout/main-layout.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { ListaCasosComponent } from './components/casos/lista-casos.component';
import { NuevoCasoComponent } from './components/casos/nuevo-caso.component';
import { DetalleCasoComponent } from './components/casos/detalle-caso.component';
import { ServiciosAdminComponent } from './components/admin/servicios-admin.component';
import { UsuariosAdminComponent } from './components/admin/usuarios-admin.component';
import { ListaCategoriasComponent } from './components/categorias/lista-categorias.component';
import { ListaAreasComponent } from './components/areas/lista-areas.component';
import { authGuard } from './guards/auth.guard';
import { adminGuard } from './guards/admin.guard';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: DashboardComponent },
      { path: 'casos', component: ListaCasosComponent },
      { path: 'casos/nuevo', component: NuevoCasoComponent },
      { path: 'casos/:id', component: DetalleCasoComponent },
      // Rutas de administración (solo para administradores)
      { path: 'admin/servicios', component: ServiciosAdminComponent, canActivate: [adminGuard] },
      { path: 'admin/categorias', component: ListaCategoriasComponent, canActivate: [adminGuard] },
      { path: 'admin/areas', component: ListaAreasComponent, canActivate: [adminGuard] },
      { path: 'admin/usuarios', component: UsuariosAdminComponent, canActivate: [adminGuard] }
    ]
  },
  { path: '**', redirectTo: '/dashboard' }
];
