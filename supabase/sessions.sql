-- MindfulScroll — tabel "sessions" (satu baris per partisipan).
-- Jalankan di Supabase: Dashboard → SQL Editor → New query → paste → Run.

create table if not exists public.sessions (
  session_id            uuid primary key,
  created_at            timestamptz not null default now(),

  -- Onboarding
  umur                  integer,
  jenis_kelamin         text,
  jam_medsos            text,
  skala_kecanduan       integer,

  -- Feed
  durasi_scroll_detik   integer,
  jumlah_video_dilewati integer,

  -- Game
  pasang_ketemu         integer,
  total_klik            integer,
  waktu_game_detik      integer,
  game_selesai          boolean,

  -- Choice
  final_choice          text,
  waktu_mikir_detik     integer,

  -- Survey
  perasaan              text,
  skala_fokus           integer,
  mau_pasang            text,
  durasi_feedback       text,
  saran                 text
);

-- Row Level Security: izinkan partisipan (anon key dari browser) HANYA menyisipkan
-- data, tidak membaca/mengubah. Data hanya bisa dibaca lewat dashboard/service key.
alter table public.sessions enable row level security;

create policy "anon can insert sessions"
  on public.sessions
  for insert
  to anon
  with check (true);
