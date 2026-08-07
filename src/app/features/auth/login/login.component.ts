import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { email, form, FormField, FormRoot, required } from '@angular/forms/signals';
import { AuthService } from '../../../core/auth/auth.service';

interface LoginData {
  email: string;
  password: string;
}

@Component({
  selector: 'app-login',
  imports: [FormField, FormRoot],
  template: `
    <section
      class="flex min-h-svh items-center justify-center bg-slate-100 px-4"
      aria-labelledby="login-title"
    >
      <div class="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">
        <header class="mb-6 text-center">
          <h1 id="login-title" class="text-2xl font-bold text-slate-900">AutoFinanzas</h1>
          <p class="mt-1 text-sm text-slate-500">Inicia sesión para gestionar tus finanzas</p>
        </header>

        <form [formRoot]="loginForm" novalidate class="space-y-4">
          <div>
            <label for="email" class="mb-1 block text-sm font-medium text-slate-700"> Email </label>
            <input
              id="email"
              type="email"
              autocomplete="email"
              class="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              [formField]="loginForm.email"
            />
            @if (loginForm.email().touched() && loginForm.email().invalid()) {
              @for (error of loginForm.email().errors(); track error) {
                <p class="mt-1 text-sm text-red-600" role="alert">{{ error.message }}</p>
              }
            }
          </div>

          <div>
            <label for="password" class="mb-1 block text-sm font-medium text-slate-700">
              Contraseña
            </label>
            <input
              id="password"
              type="password"
              autocomplete="current-password"
              class="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              [formField]="loginForm.password"
            />
            @if (loginForm.password().touched() && loginForm.password().invalid()) {
              @for (error of loginForm.password().errors(); track error) {
                <p class="mt-1 text-sm text-red-600" role="alert">{{ error.message }}</p>
              }
            }
          </div>

          @if (errorMessage()) {
            <p class="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
              {{ errorMessage() }}
            </p>
          }

          <button
            type="submit"
            [disabled]="loginForm().invalid() || loginForm().submitting()"
            class="w-full rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            @if (loginForm().submitting()) {
              Ingresando…
            } @else {
              Iniciar sesión
            }
          </button>
        </form>

        <p class="mt-4 text-center text-xs text-slate-500">
          Demo: <code class="font-mono">demo@autofinanzas.com</code> /
          <code class="font-mono">demo1234</code>
        </p>
      </div>
    </section>
  `,
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  private readonly loginModel = signal<LoginData>({ email: '', password: '' });
  protected readonly errorMessage = signal<string | null>(null);

  readonly loginForm = form(
    this.loginModel,
    (path) => {
      required(path.email, { message: 'El email es obligatorio.' });
      email(path.email, { message: 'Ingresa un email válido.' });
      required(path.password, { message: 'La contraseña es obligatoria.' });
    },
    {
      submission: {
        action: async (field) => {
          const { email, password } = field().value();
          const ok = this.auth.login(email, password);
          if (!ok) {
            this.errorMessage.set('Credenciales incorrectas. Inténtalo nuevamente.');
            return;
          }
          this.errorMessage.set(null);
          await this.router.navigate(['/']);
        },
      },
    },
  );
}
