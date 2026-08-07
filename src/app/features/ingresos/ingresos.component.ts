import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ClpPipe } from '../../shared/pipes/clp.pipe';
import { FormField, FormRoot, form, min, required, minLength } from '@angular/forms/signals';
import { IngresosService } from '../../data/ingresos.service';

interface IngresoForm {
  concepto: string;
  monto: number;
  fecha: string;
}

function hoyIso(): string {
  const hoy = new Date();
  const anio = hoy.getFullYear();
  const mes = String(hoy.getMonth() + 1).padStart(2, '0');
  const dia = String(hoy.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}

@Component({
  selector: 'app-ingresos',
  imports: [DatePipe, FormField, FormRoot, ClpPipe],
  template: `
    <header class="mb-6 flex items-end justify-between">
      <div>
        <h1 class="text-2xl font-bold text-slate-900">Ingresos</h1>
        <p class="text-sm text-slate-500">Registra tus ingresos para llevar el control.</p>
      </div>
      <p class="text-sm text-slate-600">
        Total:
        <strong class="text-lg text-emerald-700">{{ servicio.total() | clp }}</strong>
      </p>
    </header>

    <div class="grid gap-6 lg:grid-cols-2">
      <section
        class="rounded-2xl border border-slate-200 bg-white p-5"
        aria-labelledby="nuevo-ingreso"
      >
        <h2 id="nuevo-ingreso" class="mb-4 text-lg font-semibold text-slate-900">Nuevo ingreso</h2>

        <form [formRoot]="ingresoForm" novalidate class="space-y-4">
          <div>
            <label for="ingreso-concepto" class="mb-1 block text-sm font-medium text-slate-700">
              Concepto
            </label>
            <input
              id="ingreso-concepto"
              type="text"
              class="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              [formField]="ingresoForm.concepto"
            />
            @if (ingresoForm.concepto().touched() && ingresoForm.concepto().invalid()) {
              @for (error of ingresoForm.concepto().errors(); track error) {
                <p class="mt-1 text-sm text-red-600" role="alert">{{ error.message }}</p>
              }
            }
          </div>

          <div>
            <label for="ingreso-monto" class="mb-1 block text-sm font-medium text-slate-700">
              Monto
            </label>
            <input
              id="ingreso-monto"
              type="number"
              inputmode="decimal"
              class="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              [formField]="ingresoForm.monto"
            />
            @if (ingresoForm.monto().touched() && ingresoForm.monto().invalid()) {
              @for (error of ingresoForm.monto().errors(); track error) {
                <p class="mt-1 text-sm text-red-600" role="alert">{{ error.message }}</p>
              }
            }
          </div>

          <div>
            <label for="ingreso-fecha" class="mb-1 block text-sm font-medium text-slate-700">
              Fecha
            </label>
            <input
              id="ingreso-fecha"
              type="date"
              class="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              [formField]="ingresoForm.fecha"
            />
            @if (ingresoForm.fecha().touched() && ingresoForm.fecha().invalid()) {
              @for (error of ingresoForm.fecha().errors(); track error) {
                <p class="mt-1 text-sm text-red-600" role="alert">{{ error.message }}</p>
              }
            }
          </div>

          <button
            type="submit"
            [disabled]="ingresoForm().invalid() || ingresoForm().submitting()"
            class="rounded-lg bg-emerald-600 px-4 py-2 font-medium text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Guardar ingreso
          </button>
        </form>
      </section>

      <section
        class="rounded-2xl border border-slate-200 bg-white p-5"
        aria-labelledby="ingresos-lista"
      >
        <h2 id="ingresos-lista" class="mb-4 text-lg font-semibold text-slate-900">Historial</h2>

        @if (servicio.ordenados().length === 0) {
          <p class="text-sm text-slate-500">Aún no hay ingresos registrados.</p>
        } @else {
          <div class="overflow-x-auto">
            <table class="w-full text-left text-sm">
              <thead>
                <tr class="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th scope="col" class="pb-2 pr-4">Concepto</th>
                  <th scope="col" class="pb-2 pr-4">Fecha</th>
                  <th scope="col" class="pb-2 pr-4 text-right">Monto</th>
                  <th scope="col" class="pb-2"><span class="sr-only">Acciones</span></th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                @for (ingreso of servicio.ordenados(); track ingreso.id) {
                  <tr>
                    <td class="py-2 pr-4 font-medium text-slate-800">{{ ingreso.concepto }}</td>
                    <td class="py-2 pr-4 text-slate-600">
                      {{ ingreso.fecha | date: 'dd/MM/yyyy' }}
                    </td>
                    <td class="py-2 pr-4 text-right text-emerald-700">
                      {{ ingreso.monto | clp }}
                    </td>
                    <td class="py-2 text-right">
                      <button
                        type="button"
                        (click)="eliminar(ingreso.id)"
                        class="rounded-lg px-2 py-1 text-sm text-red-600 transition hover:bg-red-50"
                        aria-label="Eliminar ingreso {{ ingreso.concepto }}"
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
export class IngresosComponent {
  protected readonly servicio = inject(IngresosService);

  private readonly model = signal<IngresoForm>({ concepto: '', monto: 0, fecha: hoyIso() });
  readonly ingresoForm = form(
    this.model,
    (path) => {
      required(path.concepto, { message: 'El concepto es obligatorio.' });
      minLength(path.concepto, 2, { message: 'El concepto debe tener al menos 2 caracteres.' });
      required(path.monto, { message: 'El monto es obligatorio.' });
      min(path.monto, 0.01, { message: 'El monto debe ser mayor que cero.' });
      required(path.fecha, { message: 'La fecha es obligatoria.' });
    },
    {
      submission: {
        action: async (field) => {
          const { concepto, monto, fecha } = field().value();
          this.servicio.create({ concepto: concepto.trim(), monto, fecha });
          field().reset({ concepto: '', monto: 0, fecha: hoyIso() });
        },
      },
    },
  );

  protected eliminar(id: string): void {
    this.servicio.remove(id);
  }
}
