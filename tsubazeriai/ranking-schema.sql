-- Run in the Supabase SQL editor before enabling the online ranking.
begin;
create table if not exists public.tsubazeriai_scores (
  id text primary key check (char_length(id) between 1 and 100),
  name text not null check (char_length(btrim(name)) between 1 and 20),
  score integer not null check (score >= 0),
  created_at timestamptz not null default now()
);
create index if not exists tsubazeriai_scores_rank_idx
  on public.tsubazeriai_scores (score desc, created_at asc, id asc);
alter table public.tsubazeriai_scores enable row level security;
revoke all on public.tsubazeriai_scores from public, anon, authenticated;

create or replace function public.tsubazeriai_top50()
returns table(id text, name text, score integer)
language sql stable security definer set search_path = ''
as $$
  select s.id, s.name, s.score from public.tsubazeriai_scores s
  order by s.score desc, s.created_at asc, s.id asc limit 50;
$$;

create or replace function public.tsubazeriai_register(p_id text, p_name text, p_score integer)
returns boolean
language plpgsql security definer set search_path = ''
as $$
begin
  if p_id is null or p_name is null or p_score is null
      or char_length(p_id) not between 1 and 100
      or char_length(btrim(p_name)) not between 1 and 20 or p_score < 0 then
    raise exception 'Invalid ranking entry';
  end if;
  insert into public.tsubazeriai_scores(id, name, score)
    values(p_id, btrim(p_name), p_score) on conflict (id) do nothing;
  return exists(select 1 from public.tsubazeriai_scores s
    where s.id = p_id and s.name = btrim(p_name) and s.score = p_score);
end;
$$;
revoke all on function public.tsubazeriai_top50() from public;
revoke all on function public.tsubazeriai_register(text,text,integer) from public;
grant execute on function public.tsubazeriai_top50() to anon, authenticated;
grant execute on function public.tsubazeriai_register(text,text,integer) to anon, authenticated;
commit;
