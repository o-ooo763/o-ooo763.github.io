begin;

create table if not exists public.kabu_scores (
  id uuid primary key,
  name text not null check (char_length(btrim(name)) between 1 and 20),
  score integer not null check (score >= 0),
  created_at timestamptz not null default now()
);

create index if not exists kabu_scores_order_idx
  on public.kabu_scores (score desc, created_at, id);

alter table public.kabu_scores enable row level security;
revoke all on table public.kabu_scores from public, anon, authenticated;

create or replace function public.kabu_top_scores()
returns table (id uuid, name text, score integer)
language sql
stable
security definer
set search_path = ''
as $$
  select s.id, s.name, s.score
  from public.kabu_scores as s
  order by s.score desc, s.created_at asc, s.id asc
  limit 50;
$$;

create or replace function public.kabu_submit_score(p_id uuid, p_name text, p_score integer)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_id is null or p_name is null or p_score is null
    or char_length(btrim(p_name)) not between 1 and 20 or p_score < 0 then
    raise exception 'Invalid score';
  end if;

  insert into public.kabu_scores(id, name, score)
  values (p_id, btrim(p_name), p_score)
  on conflict (id) do nothing;

  if not exists (
    select 1 from public.kabu_scores s
    where s.id = p_id and s.name = btrim(p_name) and s.score = p_score
  ) then
    raise exception 'Conflicting score ID';
  end if;
end;
$$;

revoke all on function public.kabu_top_scores() from public;
revoke all on function public.kabu_submit_score(uuid, text, integer) from public;
grant execute on function public.kabu_top_scores() to anon, authenticated;
grant execute on function public.kabu_submit_score(uuid, text, integer) to anon, authenticated;

commit;
