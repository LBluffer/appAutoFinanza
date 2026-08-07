import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ClpPipe } from '../../shared/pipes/clp.pipe';
import { RouterLink } from '@angular/router';
import { FormField, FormRoot, form, min, required, minLength } from '@angular/forms/signals';
import { EgresosService } from '../../data/egresos.service';
import { TiposGastoService } from '../../data/tipos-gasto.service';

interface EgresoForm {
  concepto: string;
  monto: number;
  fecha: string;
  tipoGastoId: string;
}

function hoyIso(): string {
  const hoy = new Date();
  const anio = hoy.getFullYear();
  const mes = String(hoy.getMonth() + 1).padStart(2, '0');
  const dia = String(hoy.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}

@Component({
  selector: 'app-egresos',
  imports: [DatePipe, RouterLink, FormField, FormRoot, ClpPipe],
  template: `
    <header class="mb-6 flex items-end justify-between flex-wrap gap-4">
      <div>
        <h1 class="text-2xl font-bold text-slate-900">Egresos / Gastos</h1>
        <p class="text-sm text-slate-500">Registra tus gastos y clasifícalos por tipo.</p>
      </div>
      <p class="flex items-center gap-2 text-sm text-slate-600">
        Total:
        <strong class="text-lg text-red-700">{{ totalFiltrado() | clp }}</strong>
      </p>
    </header>

    <div class="grid gap-6 lg:grid-cols-2">
      <section
        class="rounded-2xl border border-slate-200 bg-white p-5"
        aria-labelledby="nuevo-egreso"
      >
        <h2 id="nuevo-egreso" class="mb-4 text-lg font-semibold text-slate-900">Nuevo egreso</h2>

        @if (tiposServicio.items().length === 0) {
          <p class="text-sm text-slate-500">
            Necesitas crear un
            <a routerLink="/tipos-gasto" class="text-indigo-600 underline">tipo de gasto</a>
            antes de registrar egresos.
          </p>
        } @else {
          <form [formRoot]="egresoForm" novalidate class="space-y-4">
            <div>
              <label for="egreso-concepto" class="mb-1 block text-sm font-medium text-slate-700">
                Concepto
              </label>
              <input
                id="egreso-concepto"
                type="text"
                class="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                [formField]="egresoForm.concepto"
              />
              @if (egresoForm.concepto().touched() && egresoForm.concepto().invalid()) {
                @for (error of egresoForm.concepto().errors(); track error) {
                  <p class="mt-1 text-sm text-red-600" role="alert">{{ error.message }}</p>
                }
              }
            </div>

            <div>
              <label for="egreso-monto" class="mb-1 block text-sm font-medium text-slate-700">
                Monto
              </label>
              <input
                id="egreso-monto"
                type="number"
                inputmode="decimal"
                class="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                [formField]="egresoForm.monto"
              />
              @if (egresoForm.monto().touched() && egresoForm.monto().invalid()) {
                @for (error of egresoForm.monto().errors(); track error) {
                  <p class="mt-1 text-sm text-red-600" role="alert">{{ error.message }}</p>
                }
              }
            </div>

            <div>
              <label for="egreso-tipo" class="mb-1 block text-sm font-medium text-slate-700">
                Tipo de gasto
              </label>
              <select
                id="egreso-tipo"
                class="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                [formField]="egresoForm.tipoGastoId"
              >
                @for (tipo of tiposServicio.ordenados(); track tipo.id) {
                  <option [value]="tipo.id">{{ tipo.nombre }}</option>
                }
              </select>
              @if (egresoForm.tipoGastoId().touched() && egresoForm.tipoGastoId().invalid()) {
                @for (error of egresoForm.tipoGastoId().errors(); track error) {
                  <p class="mt-1 text-sm text-red-600" role="alert">{{ error.message }}</p>
                }
              }
            </div>

            <div>
              <label for="egreso-fecha" class="mb-1 block text-sm font-medium text-slate-700">
                Fecha
              </label>
              <input
                id="egreso-fecha"
                type="date"
                class="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                [formField]="egresoForm.fecha"
              />
              @if (egresoForm.fecha().touched() && egresoForm.fecha().invalid()) {
                @for (error of egresoForm.fecha().errors(); track error) {
                  <p class="mt-1 text-sm text-red-600" role="alert">{{ error.message }}</p>
                }
              }
            </div>

            <button
              type="submit"
              [disabled]="egresoForm().invalid() || egresoForm().submitting()"
              class="rounded-lg bg-red-600 px-4 py-2 font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Guardar egreso
            </button>
          </form>
        }
      </section>

      <section
        class="rounded-2xl border border-slate-200 bg-white p-5"
        aria-labelledby="egresos-lista"
      >
        <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 id="egresos-lista" class="text-lg font-semibold text-slate-900">Historial</h2>
          <label class="flex items-center gap-2 text-sm text-slate-600">
            <span class="sr-only">Filtrar por tipo</span>
            <select
              class="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
              [value]="filtroTipo()"
              (change)="cambiarFiltro($event)"
            >
              <option value="">Todos</option>
              @for (tipo of tiposServicio.ordenados(); track tipo.id) {
                <option [value]="tipo.id">{{ tipo.nombre }}</option>
              }
            </select>
          </label>
        </div>

        @if (egresosFiltrados().length === 0) {
          <p class="text-sm text-slate-500">Aún no hay egresos para mostrar.</p>
        } @else {
          <div class="overflow-x-auto">
            <table class="w-full text-left text-sm">
              <thead>
                <tr class="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th scope="col" class="pb-2 pr-4">Concepto</th>
                  <th scope="col" class="pb-2 pr-4">Tipo</th>
                  <th scope="col" class="pb-2 pr-4">Fecha</th>
                  <th scope="col" class="pb-2 pr-4 text-right">Monto</th>
                  <th scope="col" class="pb-2"><span class="sr-only">Acciones</span></th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                @for (egreso of egresosFiltrados(); track egreso.id) {
                  <tr>
                    <td class="py-2 pr-4 font-medium text-slate-800">{{ egreso.concepto }}</td>
                    <td class="py-2 pr-4 text-slate-600">{{ nombreTipo(egreso.tipoGastoId) }}</td>
                    <td class="py-2 pr-4 text-slate-600">
                      {{ egreso.fecha | date: 'dd/MM/yyyy' }}
                    </td>
                    <td class="py-2 pr-4 text-right text-red-700">
                      {{ egreso.monto | clp }}
                    </td>
                    <td class="py-2 text-right">
                      <button
                        type="button"
                        (click)="eliminar(egreso.id)"
                        class="rounded-lg px-2 py-1 text-sm text-red-600 transition hover:bg-red-50"
                        aria-label="Eliminar egreso {{ egreso.concepto }}"
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </section>
    </div>
  `,
})
export class EgresosComponent {
  protected readonly servicio = inject(EgresosService);
  protected readonly tiposServicio = inject(TiposGastoService);

  private readonly filtro = signal<string>('');

  protected readonly filtroTipo = this.filtro;

  protected readonly egresosFiltrados = computed(() => {
    const base = this.servicio.ordenados();
    const filtro = this.filtro();
    if (!filtro) {
      return base;
    }
    return base.filter((egreso) => egreso.tipoGastoId === filtro);
  });

  protected readonly totalFiltrado = computed(() => this.servicio.total());

  private readonly model = signal<EgresoForm>({
    concepto: '',
    monto: 0,
    fecha: hoyIso(),
    tipoGastoId: '',
  });

  readonly egresoForm = form(
    this.model,
    (path) => {
      required(path.concepto, { message: 'El concepto es obligatorio.' });
      minLength(path.concepto, 2, { message: 'El concepto debe tener al menos 2 caracteres.' });
      required(path.monto, { message: 'El monto es obligatorio.' });
      min(path.monto, 0.01, { message: 'El monto debe ser mayor que cero.' });
      required(path.tipoGastoId, { message: 'Selecciona un tipo de gasto.' });
      required(path.fecha, { message: 'La fecha es obligatoria.' });
    },
    {
      submission: {
        action: async (field) => {
          const { concepto, monto, fecha, tipoGastoId } = field().value();
          this.servicio.create({ concepto: concepto.trim(), monto, fecha, tipoGastoId });
          field().reset({ concepto: '', monto: 0, fecha: hoyIso(), tipoGastoId });
        },
      },
    },
  );

  protected eliminar(id: string): void {
    this.servicio.remove(id);
  }

  protected cambiarFiltro(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.filtro.set(value);
  }

  protected nombreTipo(tipoId: string): string {
    const tipo = this.tiposServicio.items().find((t) => t.id === tipoId);
    return tipo?.nombre ?? 'Sin categoría';
  }
}
