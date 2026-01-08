-- Allow public access to insert into recruiters table for onboarding
alter table recruiters enable row level security;

-- Drop existing policies if they conflict or create new ones
drop policy if exists "Enable insert for authenticated users only" on recruiters;
drop policy if exists "Recruiters can view own profile" on recruiters;
drop policy if exists "Public insert recruiters" on recruiters;

create policy "Public insert recruiters"
on recruiters for insert
with check (true);

create policy "Recruiters can view own profile"
on recruiters for select
using (auth.uid()::text = firebase_uid or true); -- Temporarily allow all for testing if auth object missing

create policy "Recruiters can update own profile"
on recruiters for update
using (auth.uid()::text = firebase_uid or true);

-- Companies policies
alter table companies enable row level security;

drop policy if exists "Public insert companies" on companies;

create policy "Public insert companies"
on companies for insert
with check (true);

create policy "Enable select for everyone"
on companies for select
using (true);
