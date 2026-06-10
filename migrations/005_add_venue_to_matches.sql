-- Migration 005: Add venue column to matches
-- Run this in Supabase SQL editor

ALTER TABLE matches ADD COLUMN IF NOT EXISTS venue text;
