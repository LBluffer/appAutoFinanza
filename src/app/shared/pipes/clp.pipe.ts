import { Pipe } from '@angular/core';
import type { PipeTransform } from '@angular/core';

export const MONEDA = 'CLP';

const formatter = new Intl.NumberFormat('es-CL', {
  style: 'currency',
  currency: MONEDA,
});

@Pipe({
  name: 'clp',
})
export class ClpPipe implements PipeTransform {
  transform(value: number): string {
    if (value !== null && value !== undefined && !Number.isFinite(value)) {
      return formatter.format(0);
    }
    return formatter.format(value ?? 0);
  }
}
