-- ANVIX: Forensic Cases & Reports table
-- Run this in Supabase Dashboard -> SQL Editor

create table if not exists public.forensic_cases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  filename text not null,
  media_type text not null check (media_type in ('image', 'video')),
  file_size_bytes bigint not null,
  sha256 text not null,
  model_id text not null,
  predicted_label text,
  verdict text check (verdict in ('authentic', 'suspicious', 'manipulated')),
  confidence double precision,
  score_margin double precision,
  prob_real double precision,
  prob_fake double precision,
  frames_analyzed integer not null default 0,
  processing_time_ms integer not null default 0,
  heatmap_base64 text,
  overlay_base64 text,
  top_patches jsonb not null default '[]'::jsonb,
  occlusion_regions jsonb not null default '[]'::jsonb,
  explanation jsonb,
  frame_findings jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_forensic_cases_user_created
  on public.forensic_cases (user_id, created_at desc);

alter table public.forensic_cases enable row level security;

grant usage on schema public to authenticated;
grant select, insert, delete on table public.forensic_cases to authenticated;

drop policy if exists "Users can view their own forensic cases" on public.forensic_cases;
create policy "Users can view their own forensic cases"
  on public.forensic_cases
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own forensic cases" on public.forensic_cases;
create policy "Users can insert their own forensic cases"
  on public.forensic_cases
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own forensic cases" on public.forensic_cases;
create policy "Users can delete their own forensic cases"
  on public.forensic_cases
  for delete
  to authenticated
  using (auth.uid() = user_id);
