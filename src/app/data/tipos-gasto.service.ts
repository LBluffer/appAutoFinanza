import { Service, computed } from '@angular/core';
import { StorageService } from './storage.service';
import type { TipoGasto } from '../models';

@Service()
export class TiposGastoService extends StorageService<TipoGasto> {
  protected override get storageKey(): string {
    return 'autofinanzas.tiposGasto';
  }

  readonly ordenados = computed(() =>
    [...this._items()].sort((a, b) => a.nombre.localeCompare(b.nombre)),
  );
}
