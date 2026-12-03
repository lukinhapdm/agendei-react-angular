import { Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

// Placeholder: lista de clientes ainda não implementada
@Component({
  selector: 'app-customers-page',
  imports: [MatIconModule],
  template: `
    <h1 class="page-title">Clientes</h1>
    <p class="page-subtitle">Quem já agendou com você.</p>
    <section class="soon fade-up">
      <span class="icon"><mat-icon>groups</mat-icon></span>
      <h2>Em breve</h2>
      <p>A lista de clientes com histórico de agendamentos vai aparecer aqui.</p>
    </section>
  `,
  styles: `
    .soon {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      padding: 48px 24px;
      text-align: center;
      border-radius: 24px;
      border: 1.5px dashed var(--card-border);
      background: var(--card-bg);
    }
    .icon {
      display: grid;
      place-items: center;
      width: 64px;
      height: 64px;
      border-radius: 20px;
      background: var(--brand-gradient);
      color: #fff;
      box-shadow: var(--brand-glow);
    }
    h2 {
      margin: 8px 0 0;
      font:
        800 1.2rem/1.2 'Plus Jakarta Sans',
        sans-serif;
    }
    p {
      margin: 0;
      color: var(--mat-sys-on-surface-variant);
    }
  `,
})
export class CustomersPage {}
