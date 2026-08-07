export interface Usuario {
  id: string;
  nombre: string;
  email: string;
  password: string;
}

export interface TipoGasto {
  id: string;
  nombre: string;
  color?: string;
}

export interface Ingreso {
  id: string;
  concepto: string;
  monto: number;
  fecha: string;
}

export interface Egreso {
  id: string;
  concepto: string;
  monto: number;
  fecha: string;
  tipoGastoId: string;
}
