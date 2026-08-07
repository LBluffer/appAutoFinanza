import { Service, signal } from '@angular/core';
import type { Signal } from '@angular/core';

export function createId(): string {
  return crypto.randomUUID();
}

@Service()
export abstract class StorageService<T extends { id: string }> {
  protected abstract get storageKey(): string;

  protected readonly _items = signal<T[]>([]);

  /** Lista reactiva de registros. */
  readonly items: Signal<T[]> = this._items;

  constructor() {
    this.load();
  }

  create(item: Omit<T, 'id'>): T {
    const record = { ...item, id: createId() } as T;
    this._items.update((items) => [...items, record]);
    this.persist();
    return record;
  }

  update(id: string, patch: Partial<T>): void {
    this._items.update((items) =>
      items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
    this.persist();
  }

  remove(id: string): void {
    this._items.update((items) => items.filter((item) => item.id !== id));
    this.persist();
  }

  private load(): void {
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (raw) {
        this._items.set(JSON.parse(raw) as T[]);
      }
    } catch {
      this._items.set([]);
    }
  }

  private persist(): void {
    localStorage.setItem(this.storageKey, JSON.stringify(this._items()));
  }
}
