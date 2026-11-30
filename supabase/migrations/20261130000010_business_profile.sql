-- Perfil do negócio: descrição, telefone/WhatsApp, endereço e logo

alter table public.businesses
  add column description text check (char_length(description) <= 500),
  -- Só dígitos com DDD (10 ou 11), formatado na interface
  add column phone text check (phone ~ '^[0-9]{10,11}$'),
  add column phone_is_whatsapp boolean not null default false,
  add column address text check (char_length(address) <= 200),
  -- URL pública do arquivo no bucket business-logos
  add column logo_url text;

-- O slug é usado em links já compartilhados, então nunca muda depois de criado
create function public.prevent_slug_change()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.slug is distinct from old.slug then
    raise exception 'slug_immutable' using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

create trigger businesses_slug_immutable
  before update of slug on public.businesses
  for each row execute function public.prevent_slug_change();

-- Storage ---------------------------------------------------------------
-- Bucket público (leitura via URL) com até 2 MB por imagem
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'business-logos',
  'business-logos',
  true,
  2097152,
  array['image/png', 'image/jpeg', 'image/webp']
)
on conflict (id) do nothing;

-- Caminho dos arquivos: {business_id}/logo-{timestamp}.{ext}
create policy "business-logos: owner reads"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'business-logos'
    and public.is_business_owner(((storage.foldername(name))[1])::uuid)
  );

create policy "business-logos: owner uploads"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'business-logos'
    and public.is_business_owner(((storage.foldername(name))[1])::uuid)
  );

create policy "business-logos: owner updates"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'business-logos'
    and public.is_business_owner(((storage.foldername(name))[1])::uuid)
  );

create policy "business-logos: owner deletes"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'business-logos'
    and public.is_business_owner(((storage.foldername(name))[1])::uuid)
  );
