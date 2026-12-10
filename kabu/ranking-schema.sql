-- Existing shared game_scores table in game-ranking project.
-- Applied migration: enable_kabu_shared_rankings
 grant select on public.game_scores to anon, authenticated;
 grant insert (game_id, id, name, score) on public.game_scores to anon, authenticated;
 create policy kabu_scores_insert on public.game_scores for insert to anon, authenticated with check (game_id = 'kabu');
