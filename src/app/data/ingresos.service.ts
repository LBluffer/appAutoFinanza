import { Service, computed } from '@angular/core';
import { StorageService } from './storage.service';
import type { Ingreso } from '../models';

@Service()
export class IngresosService extends StorageService<Ingreso> {
  protected override get storageKey(): string {
    return 'autofinanzas.ingresos';
  }

  readonly total = computed(() => this._items().reduce((sum, ingreso) => sum + ingreso.monto, 0));

  readonly ordenados = computed(() =>
    [...this._items()].sort((a, b) => b.fecha.localeCompare(a.fecha)),
  );
}
