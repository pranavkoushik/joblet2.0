-- Create minimal companies table for onboarding
-- Run this in your Supabase SQL Editor

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Drop existing table if you want to start fresh (CAUTION: This deletes all data!)
-- DROP TABLE IF EXISTS companies CASCADE;

-- Create companies table with minimal required fields
CREATE TABLE IF NOT EXISTS companies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    social_links JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;

-- Create policy to allow inserts (adjust as needed for your security requirements)
CREATE POLICY "Allow public inserts" ON companies
    FOR INSERT
    WITH CHECK (true);

-- Create policy to allow reads
CREATE POLICY "Allow public reads" ON companies
    FOR SELECT
    USING (true);

-- Create policy to allow updates
CREATE POLICY "Allow public updates" ON companies
    FOR UPDATE
    USING (true);

COMMENT ON TABLE companies IS 'Minimal companies table for recruiter onboarding - all data stored in social_links JSONB field';
