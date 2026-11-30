import { Component, DestroyRef, computed, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { map } from 'rxjs';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar } from '@angular/material/snack-bar';
import { formatInZone } from '@agendei/shared';
import { AppointmentsRealtime } from '../../core/realtime/appointments-realtime.service';
import { env } from '../../../environments/env';
import { NAV_ITEMS } from './nav-items';
import { ThemeToggle } from '../../shared/ui/theme-toggle';
import { AuthService } from '../../core/auth/auth.service';
import { BusinessStore } from '../../core/business/business.store';

@Component({
  selector: 'app-shell',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatSidenavModule,
    MatToolbarModule,
    MatIconModule,
    MatButtonModule,
    ThemeToggle,
  ],
  templateUrl: './shell.html',
  styleUrl: './shell.scss',
})
export class Shell {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  private readonly businessStore = inject(BusinessStore);

  protected readonly businessName = computed(() => this.businessStore.business()?.name);
  protected readonly businessSlug = computed(() => this.businessStore.business()?.slug);
  protected readonly businessLogo = computed(() => this.businessStore.business()?.logo_url);
  protected readonly initials = computed(() =>
    (this.businessName() ?? '')
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0])
      .join('')
      .toUpperCase(),
  );
  protected readonly publicUrl = computed(() =>
    env.webUrl ? `${env.webUrl}/b/${this.businessSlug()}` : null,
  );
  protected readonly greeting = computed(() => {
    const hour = new Date().getHours();
    return hour < 12 ? 'Bom dia' : hour < 18 ? 'Boa tarde' : 'Boa noite';
  });
  protected readonly userEmail = computed(() => this.auth.user()?.email);
  protected readonly navItems = NAV_ITEMS;
  protected readonly bottomItems = NAV_ITEMS.slice(0, 4);

  // Converte o Observable do CDK em signal para usar direto no template
  protected readonly isMobile = toSignal(
    inject(BreakpointObserver)
      .observe(Breakpoints.Handset)
      .pipe(map((state) => state.matches)),
    { initialValue: false },
  );

  protected readonly sidenavMode = computed(() => (this.isMobile() ? 'over' : 'side'));

  constructor() {
    const realtime = inject(AppointmentsRealtime);
    const snackBar = inject(MatSnackBar);
    const business = this.businessStore.business()!;

    // O shell só existe com usuário logado e negócio criado, então é o lugar certo para escutar
    realtime.start(business.id);
    inject(DestroyRef).onDestroy(() => realtime.stop());

    // effect roda de novo sempre que um signal lido aqui muda
    effect(() => {
      const change = realtime.lastChange();
      if (change?.eventType !== 'INSERT') return;
      const when = formatInZone(change.new.starts_at, business.timezone, "dd/MM 'às' HH:mm");
      snackBar
        .open(`Novo agendamento: ${when}`, 'Ver agenda', { duration: 8000 })
        .onAction()
        .subscribe(() => this.router.navigateByUrl('/agenda'));
    });
  }

  async signOut() {
    await this.auth.signOut();
    await this.router.navigateByUrl('/login');
  }
}
