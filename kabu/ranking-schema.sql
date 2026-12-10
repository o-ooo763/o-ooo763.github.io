-- game-ranking の共通テーブル game_scores に適用済み。
-- Applied migration: enable_kabu_shared_rankings
grant select on public.game_scores to anon, authenticated;
grant insert (game_id, id, name, score) on public.game_scores to anon, authenticated;
create policy kabu_scores_insert on public.game_scores for insert to anon, authenticated with check (game_id = 'kabu');

-- Applied migration: kabu_fibonacci_score_range
alter table public.game_scores
  drop constraint game_scores_score_check,
  alter column score type bigint,
  add constraint game_scores_score_check check (
    score >= 0 and (
      (game_id = 'kabu' and score <= 9007199254740991)
      or (game_id <> 'kabu' and score <= 100000)
    )
  );
