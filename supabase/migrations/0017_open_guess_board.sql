-- ============================================================================
-- 0017_open_guess_board.sql
-- TD's Only League — the SNF + MNF guess becomes its own open board
--
-- Run this ENTIRE file in one paste into the Supabase Studio SQL editor,
-- AFTER 0001..0016. Safe to run before the app code that uses it deploys.
--
-- THE NEW RULE
-- ----------------------------------------------------------------------------
-- The guess is no longer part of drafting. It opens when the draft opens, and
-- any manager can enter (or change) a guess at any time until the SUNDAY NIGHT
-- game kicks off. Guesses are VISIBLE to everyone as they're entered, and no
-- two managers may hold the same number in a week — first come, first served.
-- Changing your guess frees your old number for someone else. Scoring and
-- tiebreaks are unchanged (see src/lib/draftOrder.ts seedRoundOneFromGuesses).
--
-- WHICH WEEKS
-- ----------------------------------------------------------------------------
-- Weeks already past 'upcoming' when this runs keep the old rule (sealed,
-- locked at first kickoff, duplicates allowed) — several of them already hold
-- duplicate guesses, and changing a week's rules mid-week isn't fair. That's
-- what stages.open_guess_board records: false for those, true for every
-- stage from here on.
-- ============================================================================

-- When the week's Sunday night game kicks off. Written by sync-schedule from
-- the same game sync-scores scores (supabase/functions/_shared/primetime.ts).
-- Null when the schedule hasn't synced yet, or the week has no single SNF game.
alter table public.stages add column if not exists snf_kickoff_at timestamptz;

alter table public.stages add column if not exists open_guess_board boolean
  not null default true;

-- Only flips stages that existed before this migration ran and have started.
-- Re-running is harmless: those stages are still not 'upcoming'.
update public.stages set open_guess_board = false
 where status <> 'upcoming' and open_guess_board;

comment on column public.stages.open_guess_board is
  'True: SNF + MNF guesses are public, unique per week, and editable until snf_kickoff_at. False: the pre-0017 rule (sealed, duplicates allowed, locked at first kickoff).';

-- ----------------------------------------------------------------------------
-- The guess window, in one place so both write policies agree.
--   Open board: draft open or locked, and before Sunday night kickoff. If the
--     SNF kickoff hasn't synced yet, fall back to the old window so guessing
--     still works on the day the draft opens.
--   Old rule: draft open and before first kickoff.
-- ----------------------------------------------------------------------------
create or replace function public.guess_window_open(p_stage_id smallint)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.stages s
    where s.id = p_stage_id
      and (
        (s.open_guess_board
          and s.status in ('draft_open', 'locked')
          and s.snf_kickoff_at is not null
          and now() < s.snf_kickoff_at)
        or
        (s.status = 'draft_open'
          and (s.snf_kickoff_at is null or not s.open_guess_board)
          and (s.first_kickoff_at is null or now() < s.first_kickoff_at))
      )
  );
$$;

-- Everyone can see every guess. Past weeks were already revealed (they're
-- locked or finalized), so this exposes nothing that was still sealed.
drop policy if exists "draft_guesses_select" on public.draft_guesses;
create policy "draft_guesses_select"
  on public.draft_guesses for select
  to authenticated
  using (true);

drop policy if exists "draft_guesses_insert_own_while_open" on public.draft_guesses;
create policy "draft_guesses_insert_own_while_open"
  on public.draft_guesses for insert
  to authenticated
  with check (manager_id = auth.uid() and public.guess_window_open(stage_id));

drop policy if exists "draft_guesses_update_own_while_open" on public.draft_guesses;
create policy "draft_guesses_update_own_while_open"
  on public.draft_guesses for update
  to authenticated
  using (manager_id = auth.uid())
  with check (manager_id = auth.uid() and public.guess_window_open(stage_id));

-- ----------------------------------------------------------------------------
-- One number per manager per week, on open-board weeks.
--
-- A plain unique index can't do this: it would fail on the old weeks'
-- duplicates, and a partial index can't look at stages.open_guess_board. So a
-- trigger checks it, holding a per-stage advisory lock so two managers
-- grabbing 47 at the same moment can't both win. It raises unique_violation
-- (23505) so the app can tell "taken" apart from other failures.
-- Commissioner edits go through it too — the rule applies to everyone.
-- ----------------------------------------------------------------------------
create or replace function public.draft_guesses_enforce_unique()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (
    select 1 from public.stages where id = new.stage_id and open_guess_board
  ) then
    return new;
  end if;

  perform pg_advisory_xact_lock(hashtext('draft_guesses'), new.stage_id);

  if exists (
    select 1 from public.draft_guesses
    where stage_id = new.stage_id
      and guess = new.guess
      and manager_id <> new.manager_id
  ) then
    raise exception 'draft_guess_taken: % is already taken this week', new.guess
      using errcode = 'unique_violation';
  end if;

  return new;
end;
$$;

drop trigger if exists draft_guesses_enforce_unique on public.draft_guesses;
create trigger draft_guesses_enforce_unique
  before insert or update of guess on public.draft_guesses
  for each row execute function public.draft_guesses_enforce_unique();

-- ----------------------------------------------------------------------------
-- Live updates, so the board shows a number as taken the moment it is.
-- ----------------------------------------------------------------------------
alter table public.draft_guesses replica identity full;

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
     where pubname = 'supabase_realtime'
       and schemaname = 'public'
       and tablename = 'draft_guesses'
  ) then
    alter publication supabase_realtime add table public.draft_guesses;
  end if;
end $$;
