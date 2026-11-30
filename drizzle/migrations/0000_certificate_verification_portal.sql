-- Roles ---------------------------------------------------------------
create type public.app_role as enum ('admin');
create type public.certificate_status as enum ('active', 'revoked', 'pending');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users can read their own roles" on public.user_roles
  for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

-- Profiles ------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text check (display_name is null or char_length(display_name) <= 80),
  created_at timestamptz not null default now()
);
grant select on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "Users and admins can read profiles" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));
create policy "Users can update their own profile" on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Authorised administrator emails (server-side only) --------------------
create table public.admin_allowlist (
  email text primary key check (email = lower(btrim(email))),
  created_at timestamptz not null default now()
);
grant all on public.admin_allowlist to service_role;
alter table public.admin_allowlist enable row level security;

create or replace function public.handle_auth_user()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id) values (new.id) on conflict (id) do nothing;
  if new.email_confirmed_at is not null
     and exists (select 1 from public.admin_allowlist a where a.email = lower(new.email)) then
    insert into public.user_roles (user_id, role) values (new.id, 'admin')
    on conflict (user_id, role) do nothing;
  end if;
  return new;
end;
$$;
revoke execute on function public.handle_auth_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_auth_user();
create trigger on_auth_user_confirmed
  after update of email_confirmed_at on auth.users
  for each row
  when (old.email_confirmed_at is null and new.email_confirmed_at is not null)
  execute function public.handle_auth_user();

-- Certificates --------------------------------------------------------
create table public.certificates (
  id uuid primary key default gen_random_uuid(),
  certificate_number text not null unique,
  student_name text not null check (char_length(student_name) between 2 and 120),
  course_name text not null check (char_length(course_name) between 2 and 160),
  grade text not null check (char_length(grade) between 1 and 20),
  marks numeric(8,2) not null check (marks >= 0),
  total_marks numeric(8,2) not null check (total_marks > 0),
  issue_date date not null,
  status public.certificate_status not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint certificates_marks_within_total check (marks <= total_marks),
  constraint certificates_number_format check (certificate_number ~ '^[A-Z0-9][A-Z0-9-]{2,39}$')
);
create index certificates_status_idx on public.certificates (status);
create index certificates_issue_date_idx on public.certificates (issue_date desc);
create index certificates_course_name_idx on public.certificates (course_name);
create index certificates_created_at_idx on public.certificates (created_at desc);

grant select, insert, update, delete on public.certificates to authenticated;
grant all on public.certificates to service_role;
alter table public.certificates enable row level security;
create policy "Admins can read certificates" on public.certificates
  for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can add certificates" on public.certificates
  for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can update certificates" on public.certificates
  for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can delete certificates" on public.certificates
  for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create or replace function public.certificates_normalize()
returns trigger
language plpgsql set search_path = public
as $$
begin
  new.certificate_number := upper(regexp_replace(coalesce(new.certificate_number, ''), '\s+', '', 'g'));
  new.student_name := btrim(regexp_replace(new.student_name, '\s+', ' ', 'g'));
  new.course_name := btrim(regexp_replace(new.course_name, '\s+', ' ', 'g'));
  new.grade := btrim(new.grade);
  if tg_op = 'UPDATE' then
    new.created_at := old.created_at;
    new.updated_at := now();
  end if;
  return new;
end;
$$;
revoke execute on function public.certificates_normalize() from public, anon, authenticated;
create trigger certificates_normalize_trg
  before insert or update on public.certificates
  for each row execute function public.certificates_normalize();

-- Change history --------------------------------------------------------
create table public.certificate_audit_log (
  id uuid primary key default gen_random_uuid(),
  certificate_id uuid not null,
  certificate_number text not null,
  action text not null check (action in ('created', 'updated', 'activated', 'revoked', 'set_pending', 'deleted')),
  changed_by uuid,
  changed_by_email text,
  changes jsonb,
  created_at timestamptz not null default now()
);
create index certificate_audit_log_certificate_idx on public.certificate_audit_log (certificate_id, created_at desc);
create index certificate_audit_log_created_at_idx on public.certificate_audit_log (created_at desc);
grant select on public.certificate_audit_log to authenticated;
grant all on public.certificate_audit_log to service_role;
alter table public.certificate_audit_log enable row level security;
create policy "Admins can read change history" on public.certificate_audit_log
  for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create or replace function public.certificates_audit()
returns trigger
language plpgsql security definer set search_path = public
as $$
declare
  v_action text;
  v_changes jsonb;
  v_email text := nullif(auth.jwt() ->> 'email', '');
begin
  if tg_op = 'INSERT' then
    insert into public.certificate_audit_log (certificate_id, certificate_number, action, changed_by, changed_by_email, changes)
    values (new.id, new.certificate_number, 'created', auth.uid(), v_email, to_jsonb(new) - 'id' - 'created_at' - 'updated_at');
    return new;
  elsif tg_op = 'DELETE' then
    insert into public.certificate_audit_log (certificate_id, certificate_number, action, changed_by, changed_by_email, changes)
    values (old.id, old.certificate_number, 'deleted', auth.uid(), v_email, to_jsonb(old) - 'id' - 'created_at' - 'updated_at');
    return old;
  end if;

  select jsonb_object_agg(n.key, jsonb_build_object('from', o.value, 'to', n.value))
    into v_changes
  from jsonb_each(to_jsonb(new)) n
  join jsonb_each(to_jsonb(old)) o on o.key = n.key
  where n.value is distinct from o.value
    and n.key not in ('created_at', 'updated_at');

  if v_changes is null then
    return new;
  end if;

  if v_changes ? 'status' and (select count(*) from jsonb_object_keys(v_changes)) = 1 then
    v_action := case new.status
      when 'active' then 'activated'
      when 'revoked' then 'revoked'
      else 'set_pending' end;
  else
    v_action := 'updated';
  end if;

  insert into public.certificate_audit_log (certificate_id, certificate_number, action, changed_by, changed_by_email, changes)
  values (new.id, new.certificate_number, v_action, auth.uid(), v_email, v_changes);
  return new;
end;
$$;
revoke execute on function public.certificates_audit() from public, anon, authenticated;
create trigger certificates_audit_trg
  after insert or update or delete on public.certificates
  for each row execute function public.certificates_audit();

-- Public verification: the only way the public can reach certificate data
create or replace function public.verify_certificate(p_certificate_number text)
returns table (
  student_name text,
  certificate_number text,
  course_name text,
  grade text,
  marks numeric,
  total_marks numeric,
  issue_date date
)
language sql stable security definer set search_path = public
as $$
  select c.student_name, c.certificate_number, c.course_name, c.grade, c.marks, c.total_marks, c.issue_date
  from public.certificates c
  where c.status = 'active'
    and c.certificate_number = upper(regexp_replace(left(coalesce(p_certificate_number, ''), 64), '\s+', '', 'g'))
  limit 1
$$;
revoke execute on function public.verify_certificate(text) from public;
grant execute on function public.verify_certificate(text) to anon, authenticated, service_role;

-- Admin helpers (run with the caller's own permissions) ------------------
create or replace function public.next_certificate_number()
returns text
language plpgsql stable set search_path = public
as $$
declare
  v_year text := to_char(now(), 'YYYY');
  v_next int;
begin
  select coalesce(max(substring(certificate_number from '^TNR-' || v_year || '-(\d+)$')::int), 0) + 1
    into v_next
  from public.certificates;
  return 'TNR-' || v_year || '-' || lpad(v_next::text, 4, '0');
end;
$$;
revoke execute on function public.next_certificate_number() from public, anon;
grant execute on function public.next_certificate_number() to authenticated, service_role;

create or replace function public.certificate_stats()
returns jsonb
language sql stable set search_path = public
as $$
  select jsonb_build_object(
    'total', (select count(*) from public.certificates),
    'active', (select count(*) from public.certificates where status = 'active'),
    'revoked', (select count(*) from public.certificates where status = 'revoked'),
    'pending', (select count(*) from public.certificates where status = 'pending'),
    'by_course', (
      select coalesce(jsonb_agg(jsonb_build_object('course_name', x.course_name, 'count', x.n) order by x.n desc, x.course_name), '[]'::jsonb)
      from (select course_name, count(*) as n from public.certificates group by course_name order by n desc, course_name limit 8) x
    ),
    'by_month', (
      select coalesce(jsonb_agg(jsonb_build_object('month', to_char(m.month, 'YYYY-MM'), 'count', coalesce(c.n, 0)) order by m.month), '[]'::jsonb)
      from generate_series(date_trunc('month', now()) - interval '5 months', date_trunc('month', now()), interval '1 month') as m(month)
      left join (
        select date_trunc('month', issue_date::timestamptz) as month, count(*) as n
        from public.certificates group by 1
      ) c on c.month = m.month
    ),
    'courses', (
      select coalesce(jsonb_agg(d.course_name order by d.course_name), '[]'::jsonb)
      from (select distinct course_name from public.certificates) d
    )
  )
$$;
revoke execute on function public.certificate_stats() from public, anon;
grant execute on function public.certificate_stats() to authenticated, service_role;