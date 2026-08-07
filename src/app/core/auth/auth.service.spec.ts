import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';
import { IngresosService } from '../../data/ingresos.service';
import { EgresosService } from '../../data/egresos.service';
import type { Ingreso } from '../../models';

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(AuthService);
  });

  it('should start logged out', () => {
    expect(service.autenticado()).toBe(false);
    expect(service.usuario()).toBeNull();
  });

  it('should log in with valid credentials', () => {
    const ok = service.login('demo@autofinanzas.com', 'demo1234');
    expect(ok).toBe(true);
    expect(service.autenticado()).toBe(true);
    expect(service.usuario()?.nombre).toBe('Usuario Demo');
  });

  it('should reject invalid credentials', () => {
    const ok = service.login('demo@autofinanzas.com', 'incorrecta');
    expect(ok).toBe(false);
    expect(service.autenticado()).toBe(false);
  });

  it('should logout', () => {
    service.login('demo@autofinanzas.com', 'demo1234');
    service.logout();
    expect(service.autenticado()).toBe(false);
  });
});

describe('IngresosService', () => {
  let service: IngresosService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(IngresosService);
  });

  it('should compute total correctly', () => {
    service.create({ concepto: 'Sueldo', monto: 500, fecha: '2026-08-01' } as Omit<Ingreso, 'id'>);
    service.create({ concepto: 'Freelance', monto: 150.5, fecha: '2026-08-02' } as Omit<
      Ingreso,
      'id'
    >);
    expect(service.total()).toBeCloseTo(650.5);
  });

  it('should persist over re-instantiation', () => {
    service.create({ concepto: 'Sueldo', monto: 500, fecha: '2026-08-01' } as Omit<Ingreso, 'id'>);
    const again = TestBed.inject(IngresosService);
    expect(again.items().length).toBe(1);
  });

  it('should sort by date descending', () => {
    service.create({ concepto: 'A', monto: 1, fecha: '2026-08-01' } as Omit<Ingreso, 'id'>);
    service.create({ concepto: 'B', monto: 2, fecha: '2026-07-01' } as Omit<Ingreso, 'id'>);
    expect(service.ordenados()[0].concepto).toBe('A');
  });
});

describe('EgresosService', () => {
  let service: EgresosService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(EgresosService);
  });

  it('should compute total and totalPerType', () => {
    type E = Omit<import('../../models').Egreso, 'id'>;
    service.create({ concepto: 'Comida', monto: 100, fecha: '2026-08-01', tipoGastoId: 't1' } as E);
    service.create({ concepto: 'Taxi', monto: 50, fecha: '2026-08-01', tipoGastoId: 't2' } as E);
    service.create({ concepto: 'Cena', monto: 25, fecha: '2026-08-02', tipoGastoId: 't1' } as E);
    expect(service.total()).toBe(175);
    expect(service.totalPorTipo('t1')()).toBe(125);
  });
});
