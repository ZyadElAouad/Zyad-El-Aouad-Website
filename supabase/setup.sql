-- Paste this whole file into Supabase > SQL Editor and press Run.
-- Before running: create your own user in Authentication > Users > Add user, with the email on the last line.

create table if not exists public.comments (
  id bigint generated always as identity primary key,
  slug text not null check (char_length(slug) between 1 and 200),
  author text not null check (char_length(btrim(author)) between 1 and 60),
  body text not null check (char_length(btrim(body)) between 1 and 2000),
  approved boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists comments_slug on public.comments (slug, approved, created_at);
create table if not exists public.owners (id uuid primary key references auth.users (id) on delete cascade);

alter table public.comments enable row level security;
alter table public.owners enable row level security;

-- Visitors can read approved comments and send new ones, but cannot approve anything.
revoke all on public.comments, public.owners from anon, authenticated;
grant select on public.comments to anon, authenticated;
grant insert (slug, author, body) on public.comments to anon, authenticated;
grant update (approved), delete on public.comments to authenticated;
grant select on public.owners to authenticated;

drop policy if exists "read approved" on public.comments;
drop policy if exists "send comment" on public.comments;
drop policy if exists "owner reads" on public.comments;
drop policy if exists "owner approves" on public.comments;
drop policy if exists "owner deletes" on public.comments;
drop policy if exists "see own row" on public.owners;
create policy "see own row" on public.owners for select to authenticated using (id = (select auth.uid()));
create policy "read approved" on public.comments for select to anon, authenticated using (approved);
create policy "send comment" on public.comments for insert to anon, authenticated with check (not approved);
create policy "owner reads" on public.comments for select to authenticated using (exists (select 1 from public.owners));
create policy "owner approves" on public.comments for update to authenticated using (exists (select 1 from public.owners)) with check (true);
create policy "owner deletes" on public.comments for delete to authenticated using (exists (select 1 from public.owners));

-- Stops a bot from flooding the table: at most 10 new comments a minute, site-wide.
create or replace function public.limit_early_list() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.early_list where created_at > now() - interval '1 minute') >= 20 then
    raise exception 'Too many sign-ups right now, try again in a minute';
  end if;
  return new;
end $$;
create or replace function public.limit_comments() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.comments where created_at > now() - interval '1 minute') >= 10 then
    raise exception 'Too many comments right now, try again in a minute';
  end if;
  return new;
end $$;
drop trigger if exists limit_comments on public.comments;
create trigger limit_comments before insert on public.comments for each row execute function public.limit_comments();

-- Early list for the Japanese course. Visitors can add themselves; only you can read it, in the Table Editor.
create table if not exists public.early_list (
  id bigint generated always as identity primary key,
  email text not null unique check (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 200),
  level text check (char_length(level) <= 20),
  wish text check (char_length(wish) <= 300),
  created_at timestamptz not null default now()
);
drop trigger if exists limit_early_list on public.early_list;
create trigger limit_early_list before insert on public.early_list for each row execute function public.limit_early_list();
alter table public.early_list enable row level security;
revoke all on public.early_list from anon, authenticated;
grant insert (email, level, wish) on public.early_list to anon, authenticated;
drop policy if exists "join list" on public.early_list;
create policy "join list" on public.early_list for insert to anon, authenticated with check (true);

-- You are the only one who can approve and delete.
insert into public.owners (id) select id from auth.users where email = 'elaouadzyad@gmail.com' on conflict do nothing;
