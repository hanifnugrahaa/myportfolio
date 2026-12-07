create table public.portfolio_records (
  kind text not null check (kind in ('projects', 'activities', 'cv_catalog', 'cv_public')),
  id text not null,
  data jsonb not null check (jsonb_typeof(data) = 'object'),
  check (kind not in ('cv_catalog', 'cv_public') or id in ('en', 'ja')),
  revision bigint not null default 1,
  primary key (kind, id)
);

alter table public.portfolio_records enable row level security;
revoke all on public.portfolio_records from anon, authenticated;
grant select on public.portfolio_records to anon, authenticated;
grant insert, update, delete on public.portfolio_records to authenticated;

create policy "Read public portfolio" on public.portfolio_records
  for select to anon, authenticated using (kind <> 'cv_catalog');
create policy "Manage portfolio as admin" on public.portfolio_records
  for all to authenticated
  using ((select auth.jwt()->'app_metadata'->>'portfolio_admin') = 'true')
  with check ((select auth.jwt()->'app_metadata'->>'portfolio_admin') = 'true');

create function public.preserve_deleted_activity()
returns trigger language plpgsql set search_path = ''
as $$
begin
  if old.kind = 'activities' and old.data @> '{"deleted":true}' and not (new.data @> '{"deleted":true}') then
    raise exception 'This activity has been deleted.';
  end if;
  return new;
end;
$$;
create trigger preserve_deleted_activity before update on public.portfolio_records
  for each row execute function public.preserve_deleted_activity();

create function public.save_portfolio_cv(language text, expected_revision bigint, catalog jsonb, selected jsonb)
returns boolean language plpgsql security invoker set search_path = ''
as $$
begin
  if language not in ('en', 'ja') then raise exception 'Invalid CV language'; end if;
  if expected_revision = 0 then
    insert into public.portfolio_records (kind, id, data)
      values ('cv_catalog', language, catalog) on conflict do nothing;
  else
    update public.portfolio_records set data = catalog, revision = revision + 1
      where kind = 'cv_catalog' and id = language and revision = expected_revision;
  end if;
  if not found then return false; end if;
  insert into public.portfolio_records (kind, id, data) values ('cv_public', language, selected)
    on conflict (kind, id) do update set data = excluded.data;
  return true;
end;
$$;
revoke all on function public.save_portfolio_cv(text, bigint, jsonb, jsonb) from public;
grant execute on function public.save_portfolio_cv(text, bigint, jsonb, jsonb) to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio-media', 'portfolio-media', true, 52428800,
  array['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm','application/pdf']);
create policy "Upload portfolio media as admin" on storage.objects for insert to authenticated
  with check (bucket_id = 'portfolio-media' and (select auth.jwt()->'app_metadata'->>'portfolio_admin') = 'true');

alter publication supabase_realtime add table public.portfolio_records;
