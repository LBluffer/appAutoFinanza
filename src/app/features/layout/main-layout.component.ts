import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-main-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="flex min-h-svh flex-col bg-slate-50">
      <header class="bg-slate-900 text-white shadow">
        <div class="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <a routerLink="/" class="text-lg font-bold">AutoFinanzas</a>
          <nav aria-label="Navegación principal">
            <ul class="flex items-center gap-1">
              @for (item of navItems; track item.label) {
                <li>
                  <a
                    [routerLink]="item.to"
                    routerLinkActive="bg-slate-700"
                    [routerLinkActiveOptions]="{ exact: item.exact }"
                    ariaCurrentWhenActive="page"
                    class="block rounded-lg px-3 py-2 text-sm font-medium text-slate-200 transition hover:bg-slate-800 hover:text-white"
                  >
                    {{ item.label }}
                  </a>
                </li>
              }
              <li class="ml-2">
                <span class="text-sm text-slate-400">{{ nombreUsuario() }}</span>
                <button
                  type="button"
                  (click)="logout()"
                  class="ml-3 rounded-lg border border-slate-600 px-3 py-1.5 text-sm text-slate-200 transition hover:bg-slate-700"
                >
                  Cerrar sesión
                </button>
              </li>
            </ul>
          </nav>
        </div>
      </header>

      <main class="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        <router-outlet />
      </main>

      <footer class="border-t border-slate-200 py-4 text-center text-xs text-slate-400">
        © {{ anio }} AutoFinanzas
      </footer>
    </div>
  `,
})
export class MainLayoutComponent {
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);

  protected readonly anio = new Date().getFullYear();
  protected readonly nombreUsuario = () => this.auth.usuario()?.nombre ?? '';

  protected readonly navItems = [
    { label: 'Dashboard', to: '/', exact: true },
    { label: 'Ingresos', to: '/ingresos', exact: true },
    { label: 'Egresos', to: '/egresos', exact: true },
    { label: 'Tipos de gasto', to: '/tipos-gasto', exact: true },
  ];

  protected logout(): void {
    this.auth.logout();
    void this.router.navigate(['/login']);
  }
}
