import { Component, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { BR_TIMEZONES } from '@agendei/shared';
import { BusinessStore } from '../../core/business/business.store';

const MAX_LOGO_BYTES = 2 * 1024 * 1024;
const LOGO_TYPES = ['image/png', 'image/jpeg', 'image/webp'];

@Component({
  selector: 'app-business-page',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatCardModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
  ],
  templateUrl: './business-page.html',
  styleUrl: './business-page.scss',
})
export class BusinessPage {
  private readonly store = inject(BusinessStore);
  private readonly snackBar = inject(MatSnackBar);

  protected readonly business = this.store.business;
  protected readonly timezones = BR_TIMEZONES;
  protected readonly saving = signal(false);

  // Logo escolhida e ainda não salva; null em logoFile + logoRemoved indica remoção
  protected readonly logoFile = signal<File | null>(null);
  protected readonly logoRemoved = signal(false);
  private readonly logoPreviewUrl = signal<string | null>(null);
  protected readonly logoPreview = computed(
    () => this.logoPreviewUrl() ?? (this.logoRemoved() ? null : this.business()?.logo_url),
  );

  protected readonly form = inject(NonNullableFormBuilder).group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(80)]],
    timezone: ['America/Sao_Paulo', Validators.required],
    description: ['', Validators.maxLength(500)],
    // Aceita máscara; a validação considera só os dígitos
    phone: ['', Validators.pattern(/^\D*(\d\D*){10,11}$/)],
    phone_is_whatsapp: [false],
    address: ['', Validators.maxLength(200)],
  });

  constructor() {
    this.resetForm();
  }

  protected onLogoSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;

    if (!LOGO_TYPES.includes(file.type)) {
      this.snackBar.open('Use uma imagem PNG, JPG ou WEBP.', 'OK', { duration: 5000 });
      return;
    }
    if (file.size > MAX_LOGO_BYTES) {
      this.snackBar.open('A imagem deve ter no máximo 2 MB.', 'OK', { duration: 5000 });
      return;
    }

    this.revokePreview();
    this.logoFile.set(file);
    this.logoRemoved.set(false);
    this.logoPreviewUrl.set(URL.createObjectURL(file));
  }

  protected removeLogo() {
    this.revokePreview();
    this.logoFile.set(null);
    this.logoRemoved.set(true);
  }

  protected async submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    try {
      const value = this.form.getRawValue();
      const phone = value.phone.replace(/\D/g, '') || null;

      let logoUrl = this.business()?.logo_url ?? null;
      const file = this.logoFile();
      if (file) logoUrl = await this.store.uploadLogo(file);
      else if (this.logoRemoved()) logoUrl = null;

      await this.store.update({
        name: value.name.trim(),
        timezone: value.timezone,
        description: value.description.trim() || null,
        phone,
        phone_is_whatsapp: phone ? value.phone_is_whatsapp : false,
        address: value.address.trim() || null,
        logo_url: logoUrl,
      });

      if (file || this.logoRemoved()) {
        // Falha na limpeza não afeta o perfil salvo
        await this.store.cleanupLogos(logoUrl).catch(() => undefined);
      }

      this.revokePreview();
      this.logoFile.set(null);
      this.logoRemoved.set(false);
      this.resetForm();
      this.snackBar.open('Dados do negócio salvos.', 'OK', { duration: 3000 });
    } catch {
      this.snackBar.open('Não foi possível salvar os dados.', 'OK', { duration: 5000 });
    } finally {
      this.saving.set(false);
    }
  }

  private resetForm() {
    const b = this.business();
    if (!b) return;
    this.form.reset({
      name: b.name,
      timezone: b.timezone,
      description: b.description ?? '',
      phone: formatPhone(b.phone),
      phone_is_whatsapp: b.phone_is_whatsapp,
      address: b.address ?? '',
    });
  }

  private revokePreview() {
    const url = this.logoPreviewUrl();
    if (url) URL.revokeObjectURL(url);
    this.logoPreviewUrl.set(null);
  }
}

function formatPhone(digits: string | null): string {
  if (!digits) return '';
  const ddd = digits.slice(0, 2);
  const rest = digits.slice(2);
  const split = rest.length === 9 ? 5 : 4;
  return `(${ddd}) ${rest.slice(0, split)}-${rest.slice(split)}`;
}
