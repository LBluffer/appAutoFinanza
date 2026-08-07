import { Service, computed, signal } from '@angular/core';
import type { Signal } from '@angular/core';
import type { Usuario } from '../../models';

const SESSION_KEY = 'autofinanzas.sesion';
const USERS_KEY = 'autofinanzas.usuarios';

const USUARIO_DEMO: Usuario = {
  id: 'demo',
  nombre: 'Usuario Demo',
  email: 'demo@autofinanzas.com',
  password: 'demo1234',
};

@Service()
export class AuthService {
  private readonly _usuario = signal<Usuario | null>(this.loadSesion());
  readonly usuario: Signal<Usuario | null> = this._usuario;
  readonly autenticado: Signal<boolean> = computed(() => this._usuario() !== null);

  constructor() {
    const usuarios = this.loadUsuarios();
    if (!usuarios.some((u) => u.email === USUARIO_DEMO.email)) {
      usuarios.push(USUARIO_DEMO);
      this.saveUsuarios(usuarios);
    }
  }

  login(email: string, password: string): boolean {
    const usuarios = this.loadUsuarios();
    const usuario = usuarios.find(
      (u) => u.email.toLowerCase() === email.trim() && u.password === password,
    );
    if (!usuario) {
      return false;
    }
    this._usuario.set(usuario);
    localStorage.setItem(SESSION_KEY, JSON.stringify(usuario));
    return true;
  }

  logout(): void {
    this._usuario.set(null);
    localStorage.removeItem(SESSION_KEY);
  }

  private loadSesion(): Usuario | null {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? (JSON.parse(raw) as Usuario) : null;
    } catch {
      return null;
    }
  }

  private loadUsuarios(): Usuario[] {
    try {
      const raw = localStorage.getItem(USERS_KEY);
      return raw ? (JSON.parse(raw) as Usuario[]) : [];
    } catch {
      return [];
    }
  }

  private saveUsuarios(usuarios: Usuario[]): void {
    localStorage.setItem(USERS_KEY, JSON.stringify(usuarios));
  }
}
