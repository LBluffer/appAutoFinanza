import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DashboardComponent } from './dashboard.component';
import { IngresosService } from '../../data/ingresos.service';
import { EgresosService } from '../../data/egresos.service';
import { TiposGastoService } from '../../data/tipos-gasto.service';

describe('DashboardComponent', () => {
  let fixture: ComponentFixture<DashboardComponent>;
  let ingresos: IngresosService;
  let egresos: EgresosService;
  let tipos: TiposGastoService;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    ingresos = TestBed.inject(IngresosService);
    egresos = TestBed.inject(EgresosService);
    tipos = TestBed.inject(TiposGastoService);

    fixture = TestBed.createComponent(DashboardComponent);
    fixture.detectChanges();
  });

  it('should compute saldo as ingresos minus egresos', () => {
    ingresos.create({ concepto: 'Sueldo', monto: 1000, fecha: '2026-08-01' });
    egresos.create({ concepto: 'Alquiler', monto: 400, fecha: '2026-08-01', tipoGastoId: 'x' });
    fixture.detectChanges();
    expect(fixture.componentInstance['saldo']()).toBe(600);
  });

  it('should group egresos by tipo', () => {
    const tipo1 = tipos.create({ nombre: 'Comida' });
    const tipo2 = tipos.create({ nombre: 'Transporte' });
    egresos.create({ concepto: 'Cena', monto: 100, fecha: '2026-08-01', tipoGastoId: tipo1.id });
    egresos.create({ concepto: 'Taxi', monto: 50, fecha: '2026-08-01', tipoGastoId: tipo2.id });
    egresos.create({ concepto: 'Almuerzo', monto: 30, fecha: '2026-08-02', tipoGastoId: tipo1.id });
    fixture.detectChanges();

    const grupos = fixture.componentInstance['gastosPorTipo']() as {
      tipo: { nombre: string };
      total: number;
    }[];
    expect(grupos).toHaveLength(2);
    expect(grupos[0].tipo.nombre).toBe('Comida');
    expect(grupos[0].total).toBe(130);
  });
});
