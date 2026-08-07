import { Service, computed } from '@angular/core';
import type { Signal } from '@angular/core';
import { StorageService } from './storage.service';
import type { Egreso } from '../models';

@Service()
export class EgresosService extends StorageService<Egreso> {
  protected override get storageKey(): string {
    return 'autofinanzas.egresos';
  }

  readonly total = computed(() => this._items().reduce((sum, egreso) => sum + egreso.monto, 0));

  readonly ordenados = computed(() =>
    [...this._items()].sort((a, b) => b.fecha.localeCompare(a.fecha)),
  );

  totalPorTipo(tipoGastoId: string): Signal<number> {
    return computed(() =>
      this._items()
        .filter((egreso) => egreso.tipoGastoId === tipoGastoId)
        .reduce((sum, egreso) => sum + egreso.monto, 0),
    );
  }
}
