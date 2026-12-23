-- Buku tamu publik untuk portfolio.
-- Jalankan di Supabase Dashboard > SQL Editor, lalu isi VITE_SUPABASE_URL dan
-- VITE_SUPABASE_ANON_KEY di GitHub Secrets (atau .env untuk lokal).

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid references public.comments(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 24),
  text text not null check (char_length(text) between 1 and 280),
  likes integer not null default 0 check (likes >= 0),
  -- Token acak milik browser pembuat komentar, dipakai untuk menghapus komentar sendiri.
  -- Tidak pernah dikembalikan lewat SELECT publik.
  edit_token text not null check (edit_token ~ '^[0-9a-fA-F-]{36}$'),
  created_at timestamptz not null default now()
);

create index if not exists comments_created_at_idx on public.comments (created_at);
create index if not exists comments_parent_id_idx on public.comments (parent_id);

alter table public.comments enable row level security;

grant usage on schema public to anon, authenticated;
grant select, insert on table public.comments to anon, authenticated;

drop policy if exists "comments are public to read" on public.comments;
create policy "comments are public to read"
  on public.comments for select
  to anon, authenticated
  using (true);

drop policy if exists "anyone can post a comment" on public.comments;
create policy "anyone can post a comment"
  on public.comments for insert
  to anon, authenticated
  with check (
    char_length(name) between 1 and 24
    and char_length(text) between 1 and 280
    and edit_token ~ '^[0-9a-fA-F-]{36}$'
  );

-- Ubah likes hanya lewat RPC (tidak ada policy UPDATE untuk anon).
create or replace function public.change_comment_likes(p_id uuid, p_delta integer)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_likes integer;
begin
  if p_delta not in (-1, 1) then
    raise exception 'invalid like delta';
  end if;
  update public.comments
     set likes = greatest(0, likes + p_delta)
   where id = p_id
  returning likes into v_likes;
  return v_likes;
end;
$$;

-- Hapus komentar hanya jika token browser cocok (balasan ikut terhapus via cascade).
create or replace function public.delete_comment(p_id uuid, p_token text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_token is null or p_token !~ '^[0-9a-fA-F-]{36}$' then
    return false;
  end if;
  delete from public.comments where id = p_id and edit_token = p_token;
  return found;
end;
$$;

revoke all on function public.change_comment_likes(uuid, integer) from public;
grant execute on function public.change_comment_likes(uuid, integer) to anon, authenticated;

revoke all on function public.delete_comment(uuid, text) from public;
grant execute on function public.delete_comment(uuid, text) to anon, authenticated;
