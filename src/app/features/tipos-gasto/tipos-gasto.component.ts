import { Component, inject } from '@angular/core';
import { FormularioTipoGasto } from './formulario-tipo-gasto.component';
import { TiposGastoService } from '../../data/tipos-gasto.service';

@Component({
  selector: 'app-tipos-gasto',
  imports: [FormularioTipoGasto],
  template: `
    <header class="mb-6">
      <h1 class="text-2xl font-bold text-slate-900">Tipos de gasto</h1>
      <p class="text-sm text-slate-500">Categorías que puedes asociar a tus egresos.</p>
    </header>

    <div class="grid gap-6 lg:grid-cols-2">
      <app-formulario-tipo-gasto />

      <section
        class="rounded-2xl border border-slate-200 bg-white p-5"
        aria-labelledby="tipos-lista"
      >
        <h2 id="tipos-lista" class="mb-4 text-lg font-semibold text-slate-900">Lista</h2>

        @if (servicio.ordenados().length === 0) {
          <p class="text-sm text-slate-500">Aún no hay tipos de gasto.</p>
        } @else {
          <ul class="divide-y divide-slate-100">
            @for (tipo of servicio.ordenados(); track tipo.id) {
              <li class="flex items-center justify-between py-3">
                <span class="flex items-center gap-2 text-sm text-slate-700">
                  <span
                    class="inline-block size-3 rounded-full"
                    [style.background-color]="tipo.color ?? '#94a3b8'"
                    aria-hidden="true"
                  ></span>
                  {{ tipo.nombre }}
                </span>
                <button
                  type="button"
                  (click)="eliminar(tipo.id)"
                  class="rounded-lg px-2 py-1 text-sm text-red-600 transition hover:bg-red-50"
                  aria-label="Eliminar {{ tipo.nombre }}"
                >
                  Eliminar
                </button>
              </li>
            }
          </ul>
        }
      </section>
    </div>
  `,
})
export class TiposGastoComponent {
  protected readonly servicio = inject(TiposGastoService);

  protected eliminar(id: string): void {
    this.servicio.remove(id);
  }
}
