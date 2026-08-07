import { Component, inject, signal } from '@angular/core';
import { FormField, FormRoot, form, required, minLength } from '@angular/forms/signals';
import { TiposGastoService } from '../../data/tipos-gasto.service';

interface TipoForm {
  nombre: string;
  color: string;
}

const COLORES = [
  '#ef4444',
  '#f97316',
  '#eab308',
  '#22c55e',
  '#06b6d4',
  '#3b82f6',
  '#8b5cf6',
  '#ec4899',
];

@Component({
  selector: 'app-formulario-tipo-gasto',
  imports: [FormField, FormRoot],
  template: `
    <section class="rounded-2xl border border-slate-200 bg-white p-5" aria-labelledby="nuevo-tipo">
      <h2 id="nuevo-tipo" class="mb-4 text-lg font-semibold text-slate-900">Nuevo tipo de gasto</h2>

      <form [formRoot]="tipoForm" novalidate class="space-y-4">
        <div>
          <label for="tipo-nombre" class="mb-1 block text-sm font-medium text-slate-700">
            Nombre
          </label>
          <input
            id="tipo-nombre"
            type="text"
            class="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            [formField]="tipoForm.nombre"
          />
          @if (tipoForm.nombre().touched() && tipoForm.nombre().invalid()) {
            @for (error of tipoForm.nombre().errors(); track error) {
              <p class="mt-1 text-sm text-red-600" role="alert">{{ error.message }}</p>
            }
          }
        </div>

        <fieldset>
          <legend class="mb-2 block text-sm font-medium text-slate-700">Color</legend>
          <div class="flex flex-wrap gap-2">
            @for (color of colores; track color) {
              <label class="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
                <input type="radio" [value]="color" class="sr-only" [formField]="tipoForm.color" />
                <span
                  class="inline-block size-6 rounded-full border-2"
                  [style.background-color]="color"
                  [style.border-color]="model().color === color ? '#111827' : '#e2e8f0'"
                  aria-hidden="true"
                ></span>
                <span class="sr-only">{{ color }}</span>
              </label>
            }
          </div>
        </fieldset>

        <button
          type="submit"
          [disabled]="tipoForm().invalid() || tipoForm().submitting()"
          class="rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Guardar
        </button>
      </form>
    </section>
  `,
})
export class FormularioTipoGasto {
  private readonly servicio = inject(TiposGastoService);
  protected readonly colores = COLORES;
  protected readonly model = signal<TipoForm>({ nombre: '', color: COLORES[0] });
  readonly tipoForm = form(
    this.model,
    (path) => {
      required(path.nombre, { message: 'El nombre es obligatorio.' });
      minLength(path.nombre, 2, { message: 'El nombre debe tener al menos 2 caracteres.' });
    },
    {
      submission: {
        action: async (field) => {
          const { nombre, color } = field().value();
          this.servicio.create({ nombre: nombre.trim(), color });
          field().reset({ nombre: '', color: COLORES[0] });
        },
      },
    },
  );
}
