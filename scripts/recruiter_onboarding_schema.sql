-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Recruiters Table
create type recruiter_status as enum ('active', 'inactive', 'suspended');
create type recruiter_role as enum ('recruiter', 'company_admin', 'platform_admin', 'super_admin');

create table if not exists recruiters (
    id uuid primary key default uuid_generate_v4(),
    email text unique not null,
    full_name text not null,
    phone text,
    password_hash text, -- Managed by Supabase Auth usually, but keeping for compatibility if needed
    firebase_uid text unique, -- Link to Firebase Auth if used
    email_verified boolean default false,
    status recruiter_status default 'active',
    role recruiter_role default 'recruiter',
    company_id uuid, -- Foreign key added after companies table creation
    can_post_jobs boolean default false,
    created_at timestamp with time zone default now(),
    updated_at timestamp with time zone default now(),
    last_login_at timestamp with time zone
);

-- Companies Table
create type company_size as enum ('1-10', '11-50', '51-200', '201-500', '501+');
create type company_type as enum ('startup', 'sme', 'enterprise', 'agency');
create type company_status as enum ('draft', 'pending_review', 'info_requested', 'verified', 'rejected', 'suspended');

create table if not exists companies (
    id uuid primary key default uuid_generate_v4(),
    name text not null,
    slug text unique,
    website text,
    industry text,
    company_size company_size,
    founded_year integer,
    company_type company_type,
    headquarters_location jsonb, -- {country, city}
    description text,
    mission_statement text,
    culture_values text[],
    benefits text[],
    logo_url text,
    banner_url text,
    gallery_images text[],
    video_url text,
    social_links jsonb,
    business_registration_number text,
    tax_id text,
    verification_documents text[],
    status company_status default 'draft',
    verified_at timestamp with time zone,
    verified_by uuid references recruiters(id),
    rejection_reason text,
    profile_completion_percentage integer default 0,
    created_by uuid references recruiters(id),
    created_at timestamp with time zone default now(),
    updated_at timestamp with time zone default now()
);

-- Add foreign key to recruiters table
alter table recruiters add constraint fk_recruiters_company 
    foreign key (company_id) references companies(id);

-- Jobs Table (Updated/New)
create type job_type as enum ('full_time', 'part_time', 'contract', 'internship', 'freelance');
create type workplace_type as enum ('onsite', 'remote', 'hybrid');
create type experience_level as enum ('entry', 'mid', 'senior', 'lead', 'executive');
create type job_status as enum ('draft', 'active', 'paused', 'expired', 'closed');
create type job_visibility as enum ('public', 'featured', 'promoted');
create type application_method as enum ('platform', 'external_url', 'email');

create table if not exists jobs_v2 ( -- Using jobs_v2 to avoid conflict with existing jobs table if needed
    id uuid primary key default uuid_generate_v4(),
    company_id uuid references companies(id) not null,
    posted_by uuid references recruiters(id) not null,
    title text not null,
    slug text unique,
    category text,
    job_type job_type,
    workplace_type workplace_type,
    experience_level experience_level,
    location jsonb, -- {city, country, remote_allowed}
    salary_range jsonb, -- {min, max, currency, period, show_salary}
    summary text,
    description text,
    required_qualifications text,
    preferred_qualifications text,
    responsibilities text,
    required_skills text[],
    preferred_skills text[],
    tools_technologies text[],
    languages jsonb[],
    certifications text[],
    number_of_positions integer default 1,
    application_deadline date,
    application_method application_method default 'platform',
    application_url text,
    application_email text,
    custom_questions jsonb[],
    status job_status default 'draft',
    visibility job_visibility default 'public',
    views_count integer default 0,
    applications_count integer default 0,
    published_at timestamp with time zone,
    expires_at timestamp with time zone,
    created_at timestamp with time zone default now(),
    updated_at timestamp with time zone default now()
);

-- Team Members Table
create type team_invitation_status as enum ('pending', 'accepted', 'declined');

create table if not exists team_members (
    id uuid primary key default uuid_generate_v4(),
    company_id uuid references companies(id) not null,
    user_id uuid references recruiters(id) not null,
    role recruiter_role not null,
    invited_by uuid references recruiters(id),
    invitation_status team_invitation_status default 'pending',
    invited_at timestamp with time zone default now(),
    joined_at timestamp with time zone,
    permissions jsonb,
    is_active boolean default true,
    created_at timestamp with time zone default now(),
    updated_at timestamp with time zone default now()
);

-- Verification Audit Log
create type verification_action as enum ('approved', 'rejected', 'info_requested', 'flagged');

create table if not exists verification_audit_log (
    id uuid primary key default uuid_generate_v4(),
    company_id uuid references companies(id) not null,
    admin_id uuid references recruiters(id) not null,
    action verification_action not null,
    previous_status text,
    new_status text,
    reason text,
    notes text,
    created_at timestamp with time zone default now()
);

-- RLS Policies (Basic examples)
alter table recruiters enable row level security;
alter table companies enable row level security;
alter table jobs_v2 enable row level security;

-- Recruiters can view their own profile
create policy "Recruiters can view own profile"
    on recruiters for select
    using (auth.uid()::text = firebase_uid); -- Assuming auth.uid maps to firebase_uid or id

-- Companies viewing (Public for basic info, Private for details)
create policy "Public can view active companies"
    on companies for select
    using (status = 'verified');

create policy "Recruiters can view own company"
    on companies for select
    using (
        exists (
            select 1 from recruiters 
            where recruiters.id = auth.uid()::uuid -- Adjust casting based on auth setup
            and recruiters.company_id = companies.id
        )
    );
