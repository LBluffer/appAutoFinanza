import { Component, computed, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { EgresosService } from '../../data/egresos.service';
import { IngresosService } from '../../data/ingresos.service';
import { TiposGastoService } from '../../data/tipos-gasto.service';

@Component({
  selector: 'app-dashboard',
  imports: [CurrencyPipe, RouterLink],
  template: `
    <header class="mb-6">
      <h1 class="text-2xl font-bold text-slate-900">Resumen de finanzas</h1>
      <p class="text-sm text-slate-500">Aspecto general de tus ingresos y gastos.</p>
    </header>

    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <article
        class="rounded-2xl border border-emerald-200 bg-emerald-50 p-5"
        aria-label="Total de ingresos"
      >
        <h2 class="text-sm font-medium text-emerald-800">Total ingresos</h2>
        <p class="mt-1 text-2xl font-bold text-emerald-700">
          {{ ingresosService.total() | currency: 'ARS' }}
        </p>
      </article>

      <article class="rounded-2xl border border-red-200 bg-red-50 p-5" aria-label="Total de gastos">
        <h2 class="text-sm font-medium text-red-800">Total egresos</h2>
        <p class="mt-1 text-2xl font-bold text-red-700">
          {{ egresosService.total() | currency: 'ARS' }}
        </p>
      </article>

      <article
        class="rounded-2xl border border-slate-200 bg-white p-5"
        aria-label="Saldo disponible"
      >
        <h2 class="text-sm font-medium text-slate-600">Saldo</h2>
        <p class="mt-1 text-2xl font-bold text-slate-900">
          {{ saldo() | currency: 'ARS' }}
        </p>
      </article>
    </div>

    <section
      class="mt-8 rounded-2xl border border-slate-200 bg-white p-5"
      aria-labelledby="gastos-por-tipo"
    >
      <h2 id="gastos-por-tipo" class="mb-4 text-lg font-semibold text-slate-900">
        Gastos por tipo
      </h2>

      @if (gastosPorTipo().length === 0) {
        <p class="text-sm text-slate-500">
          Sin datos. Empieza
          <a routerLink="/egresos" class="text-indigo-600 underline">registrando egresos</a>.
        </p>
      } @else {
        <ul class="space-y-3">
          @for (item of gastosPorTipo(); track item.tipo.id) {
            <li class="flex items-center justify-between gap-4">
              <span class="flex items-center gap-2 text-sm text-slate-700">
                <span
                  class="inline-block size-3 rounded-full"
                  [style.background-color]="item.tipo.color ?? '#94a3b8'"
                  aria-hidden="true"
                ></span>
                {{ item.tipo.nombre }}
              </span>
              <span class="font-medium text-slate-900">{{ item.total | currency: 'ARS' }}</span>
            </li>
          }
        </ul>
      }
    </section>

    <section
      class="mt-8 rounded-2xl border border-slate-200 bg-white p-5"
      aria-labelledby="acciones"
    >
      <h2 id="acciones" class="mb-4 text-lg font-semibold text-slate-900">Acciones rápidas</h2>
      <div class="flex flex-wrap gap-3">
        <a
          routerLink="/ingresos"
          class="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
        >
          Registrar ingreso
        </a>
        <a
          routerLink="/egresos"
          class="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
        >
          Registrar egreso
        </a>
        <a
          routerLink="/tipos-gasto"
          class="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          Gestionar tipos
        </a>
      </div>
    </section>
  `,
})
export class DashboardComponent {
  protected readonly ingresosService = inject(IngresosService);
  protected readonly egresosService = inject(EgresosService);
  private readonly tiposGastoService = inject(TiposGastoService);

  protected readonly saldo = computed(
    () => this.ingresosService.total() - this.egresosService.total(),
  );

  protected readonly gastosPorTipo = computed(() => {
    const tipoPorId = new Map(this.tiposGastoService.items().map((t) => [t.id, t]));
    const agrupados = new Map<string, number>();
    for (const egreso of this.egresosService.items()) {
      agrupados.set(egreso.tipoGastoId, (agrupados.get(egreso.tipoGastoId) ?? 0) + egreso.monto);
    }
    return [...agrupados.entries()]
      .map(([tipoId, monto]) => {
        const tipo = tipoPorId.get(tipoId);
        return { tipo: tipo ?? fallbackTipo(tipoId), total: monto };
      })
      .sort((a, b) => b.total - a.total);
  });
}

function fallbackTipo(tipoId: string) {
  return { id: tipoId, nombre: 'Sin categoría', color: undefined };
}
