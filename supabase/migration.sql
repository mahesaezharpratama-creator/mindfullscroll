-- MindfulScroll — migrasi tabel "sessions" ke skema TERBARU.
-- Aman dijalankan berkali-kali (idempoten). Jalankan di Supabase → SQL Editor → Run.
-- Gunakan ini jika tabel "sessions" SUDAH pernah dibuat. Kalau belum, jalankan
-- sessions.sql (skema lengkap) sebagai gantinya.

-- 1) Jawaban kuesioner pilihan-ganda kini disimpan sebagai teks (bukan angka).
alter table public.sessions
  alter column umur type text using umur::text,
  alter column skala_kecanduan type text using skala_kecanduan::text,
  alter column skala_fokus type text using skala_fokus::text;

-- 2) Kolom-kolom baru.
alter table public.sessions add column if not exists gagal_berhenti text;   -- onboarding Q4
alter table public.sessions add column if not exists level_tercapai integer; -- level game tertinggi
