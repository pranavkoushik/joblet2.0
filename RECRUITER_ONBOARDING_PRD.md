# Recruiter Onboarding System - Product Requirements Document

## 1. Executive Summary

### 1.1 Product Overview
A comprehensive recruiter onboarding platform that enables companies to register, create profiles, and post job listings on the job board. The system includes role-based access control to validate companies before allowing job postings, ensuring quality and authenticity of listings.

### 1.2 Objectives
- Streamline recruiter registration and company profile creation
- Implement robust company verification workflow
- Enable efficient job posting and management
- Integrate existing Supabase database tables with UI components
- Maintain consistency with existing candidate section

---

## 2. User Personas

### 2.1 Primary Users
- **Recruiters/HR Managers**: Register companies, create profiles, post jobs
- **Company Admins**: Manage company profile, team members, and job postings
- **Platform Admins**: Verify companies, manage access permissions, moderate content

### 2.2 Secondary Users
- **Team Members**: Limited access to post jobs under verified companies
- **Super Admins**: Full system access and configuration

---

## 3. User Journey & Flow

### 3.1 Complete Onboarding Flow
```
Register → Email Verification → Company Profile Setup → 
Admin Review → Approval/Rejection → Dashboard Access → Job Posting
```

### 3.2 Detailed User Journey

#### Phase 1: Registration (Steps 1-2)
1. **Landing on Register Page**
2. **Account Creation**
3. **Email Verification**

#### Phase 2: Company Profile Creation (Steps 3-5)
4. **Basic Company Information**
5. **Company Details & Media**
6. **Profile Completion**

#### Phase 3: Verification (Steps 6-7)
7. **Submission for Review**
8. **Admin Verification Process**

#### Phase 4: Activation (Steps 8-9)
9. **Approval Notification**
10. **Dashboard Access**

#### Phase 5: Job Management (Step 10+)
11. **Job Posting**
12. **Application Management**

---

## 4. Detailed Feature Specifications

### 4.1 Registration & Authentication

#### 4.1.1 Register Page
**Purpose**: Capture initial recruiter information and create account

**UI Components**:
- Full name input field
- Work email input (with company domain validation)
- Password field (with strength indicator)
- Confirm password field
- Company name input
- Job title/role input
- Phone number (optional)
- Terms & conditions checkbox
- Privacy policy checkbox
- "Create Account" CTA button
- "Already have an account? Login" link

**Validation Rules**:
- Email must be work email (discourage generic domains like gmail.com)
- Password: minimum 8 characters, 1 uppercase, 1 number, 1 special character
- All required fields must be filled
- Email uniqueness check

**Backend Integration**:
- Supabase Auth for user creation
- Store user data in `recruiters` table
- Send verification email via Supabase Auth
- Create initial record in `companies` table with status 'draft'

**Success State**: 
- Redirect to "Verify Email" page
- Display success message with instructions

**Error Handling**:
- Email already exists → "Account exists, please login"
- Weak password → Inline validation message
- Network error → "Unable to create account, try again"

---

#### 4.1.2 Email Verification
**Purpose**: Verify email ownership before proceeding

**UI Components**:
- Verification status message
- Email resend option (with cooldown timer)
- Email sent to: [email] display
- Check email illustration
- "Back to Login" link

**Flow**:
- User clicks verification link in email
- System validates token
- Updates user status in database
- Redirects to Company Profile Setup

**Backend Integration**:
- Update `recruiters.email_verified` to true
- Update `recruiters.status` to 'active'
- Create session token

---

### 4.2 Company Profile Creation

#### 4.2.1 Multi-Step Profile Form

**Step 1: Basic Information**
- Company Name (pre-filled from registration)
- Company Website URL
- Industry (dropdown: Technology, Healthcare, Finance, etc.)
- Company Size (dropdown: 1-10, 11-50, 51-200, 201-500, 501+)
- Founded Year
- Company Type (Startup, SME, Enterprise, Agency)
- Headquarters Location (Country, City)

**Step 2: Company Details**
- Company Description (rich text editor, 500-2000 characters)
- Mission Statement (optional)
- Company Culture & Values (multi-select tags)
- Benefits Offered (multi-select: Remote work, Health insurance, etc.)
- Social Media Links (LinkedIn, Twitter, Facebook, Instagram)

**Step 3: Media & Branding**
- Company Logo (required, max 2MB, jpg/png)
- Company Banner/Cover Image (optional, max 5MB)
- Company Photos Gallery (optional, up to 5 images)
- Company Video URL (YouTube/Vimeo embed, optional)

**Step 4: Verification Documents**
- Business Registration Number
- Business Registration Document (PDF, max 10MB)
- Tax ID/GST Number
- Additional Verification Documents (optional)
- Authorized Signatory Name
- Authorized Signatory Email

**Step 5: Review & Submit**
- Display all entered information for review
- Edit buttons for each section
- Declaration checkbox: "I certify that all information provided is accurate"
- "Submit for Verification" button

**UI/UX Patterns**:
- Progress indicator showing current step (1/5, 2/5, etc.)
- "Save as Draft" option on each step
- "Previous" and "Next" navigation buttons
- Form auto-save every 30 seconds
- Inline validation for each field
- Character counters for text areas

**Backend Integration**:
- Store data progressively in `companies` table
- Upload files to Supabase Storage (`company-logos/`, `company-documents/`)
- Link company_id to recruiter_id in `recruiters` table
- Set `companies.status` to 'pending_review' on final submission
- Create entry in `company_verification_requests` table

---

### 4.3 Admin Verification System

#### 4.3.1 Admin Dashboard
**Purpose**: Central hub for platform admins to manage verification requests

**UI Components**:
- Pending Verifications Queue (table view)
  - Company Name
  - Submitted Date
  - Submitted By (Recruiter Name)
  - Industry
  - Company Size
  - Status Badge
  - Actions (Review, Quick Approve, Reject)
- Filter Options
  - Status: Pending, Approved, Rejected, Flagged
  - Industry
  - Date Range
  - Company Size
- Search by company name or registration number
- Statistics Cards:
  - Total Pending Reviews
  - Approved This Week
  - Rejected This Week
  - Average Review Time

#### 4.3.2 Company Review Page
**Purpose**: Detailed view for admin to review and verify company information

**Layout**:
- **Left Panel**: Company Information Display
  - All submitted details from profile creation
  - Document previews (inline PDF viewer)
  - Verification checklist
  
- **Right Panel**: Admin Actions
  - Verification Status Selector
  - Internal Notes (admin-only, for record keeping)
  - Rejection Reason Selector (if rejecting)
  - Custom Message to Recruiter
  - Action Buttons: Approve, Reject, Flag for Review, Request More Info

**Verification Checklist**:
- [ ] Valid business registration documents
- [ ] Company website is active and matches details
- [ ] Social media profiles verified
- [ ] Company information appears legitimate
- [ ] No duplicate company entries
- [ ] Contact information verified

**Actions**:
1. **Approve**: 
   - Updates `companies.status` to 'verified'
   - Updates `companies.verified_at` timestamp
   - Updates `companies.verified_by` with admin_id
   - Sends approval email to recruiter
   - Grants access to dashboard and job posting

2. **Reject**:
   - Updates `companies.status` to 'rejected'
   - Stores rejection reason in `companies.rejection_reason`
   - Sends rejection email with reason and resubmission instructions
   - Option for recruiter to edit and resubmit

3. **Request More Info**:
   - Updates `companies.status` to 'info_requested'
   - Sends email to recruiter with specific information needed
   - Allows recruiter to update profile and resubmit

4. **Flag for Review**:
   - Escalates to senior admin
   - Adds to flagged queue for additional scrutiny

**Backend Integration**:
- Update `companies` table with verification status
- Create audit log in `verification_audit_log` table
- Trigger email notifications via Supabase Edge Functions
- Update `recruiters.can_post_jobs` based on verification status

---

### 4.4 Company Dashboard

#### 4.4.1 Dashboard Overview
**Purpose**: Central hub for recruiters to manage their company presence and jobs

**Layout Sections**:

**Header**:
- Company logo and name
- Verification badge (if verified)
- Profile completion percentage
- User profile dropdown (logout, settings, help)

**Main Dashboard**:

1. **Quick Stats Cards** (Top Row)
   - Active Jobs Count
   - Total Applications Received
   - Profile Views (This Month)
   - Jobs Expiring Soon

2. **Primary Actions** (Prominent CTAs)
   - "+ Post New Job" button (primary CTA)
   - "Edit Company Profile" button
   - "Manage Team" button (if admin)

3. **Recent Applications** (Widget)
   - Last 5 applications across all jobs
   - Candidate name, applied job, date
   - Quick action buttons (View, Shortlist, Reject)
   - "View All Applications" link

4. **Active Jobs List** (Widget)
   - Job title, posted date, applications count, status
   - Quick actions: Edit, View, Pause/Unpause, Delete
   - "View All Jobs" link

5. **Profile Health** (Widget)
   - Company profile completion checklist
   - Suggestions to improve profile visibility
   - Add company photos, complete all sections, etc.

6. **Notifications/Activity Feed** (Widget)
   - New applications
   - Job status changes
   - Profile views
   - System notifications

**Sidebar Navigation**:
- Dashboard (Home)
- Jobs
  - All Jobs
  - Active Jobs
  - Draft Jobs
  - Expired Jobs
  - Post New Job
- Applications
  - All Applications
  - Shortlisted
  - Rejected
  - Hired
- Company Profile
  - View Profile
  - Edit Profile
  - Company Settings
- Team Management (admin only)
- Analytics & Reports
- Settings
- Help & Support

**Backend Integration**:
- Fetch data from `jobs`, `applications`, `companies` tables
- Real-time subscription for new applications using Supabase Realtime
- Cache frequently accessed data

---

#### 4.4.2 Job Management Section

**All Jobs View**:
- Table/Card view toggle
- Columns: Job Title, Status, Posted Date, Applications, Views, Expiry Date, Actions
- Filters: Status (Active, Paused, Expired, Draft), Date Posted, Job Type
- Sort options: Newest, Most Applications, Expiring Soon
- Bulk actions: Pause, Delete, Extend Expiry

**Job Details Page**:
- Full job listing preview (as candidates see it)
- Edit mode toggle
- Applications list for this job
- Job performance metrics:
  - Total views
  - Application rate
  - Time to first application
  - Average time to application
- Share job (social media, copy link, email)
- Duplicate job feature
- Close job posting option

---

### 4.5 Job Posting Flow

#### 4.5.1 Create/Edit Job Posting Form

**Multi-Step Form**:

**Step 1: Job Basics**
- Job Title (required)
- Job Category/Function (dropdown: Engineering, Marketing, Sales, etc.)
- Job Type (Full-time, Part-time, Contract, Internship, Freelance)
- Workplace Type (On-site, Remote, Hybrid)
- Experience Level (Entry, Mid, Senior, Lead, Executive)
- Number of Positions (default: 1)

**Step 2: Location & Compensation**
- Work Location (City, Country)
- Remote work options (if hybrid/remote)
- Salary Range Toggle (Show/Hide salary)
  - Minimum Salary
  - Maximum Salary
  - Currency
  - Salary Period (Annual, Monthly, Hourly)
- Additional Compensation (Equity, Bonus, Commission)

**Step 3: Job Description**
- Job Summary (200-300 characters, used for preview)
- Detailed Description (rich text editor)
  - About the role
  - Key responsibilities
  - What you'll do
- Required Qualifications (rich text or bullet points)
  - Education
  - Years of experience
  - Required skills
- Preferred Qualifications (optional)
- Nice-to-have Skills (tags)

**Step 4: Requirements & Skills**
- Required Skills (multi-select with search)
  - Technical skills
  - Soft skills
- Tools & Technologies (multi-select)
- Languages Required (with proficiency levels)
- Certifications (optional)

**Step 5: Application Settings**
- Application Deadline (date picker)
- Application Method:
  - Apply via platform (recommended)
  - Apply via external URL
  - Apply via email
- Application Questions (custom questions for candidates)
  - Add custom questions (text, multiple choice, yes/no)
  - Mark questions as required/optional
- Auto-reject criteria (optional):
  - Minimum years of experience
  - Required skills match threshold

**Step 6: Preview & Publish**
- Preview job as candidates will see it
- SEO Preview (title, description, URL)
- Publishing options:
  - Publish immediately
  - Save as draft
  - Schedule publication (date/time picker)
- Visibility settings:
  - Public (visible to all)
  - Featured job (requires payment/upgrade)
  - Promoted in search results
- "Post Job" or "Save Draft" buttons

**UI/UX Features**:
- Auto-save drafts every 30 seconds
- Progress indicator (Step X of 6)
- Rich text editor with formatting options
- Character/word counters
- Field validation (required fields marked)
- Template library (save frequently used job posts as templates)
- Duplicate previous job feature

**Backend Integration**:
- Store in `jobs` table
- Link to `companies` table via company_id
- Store skills in `job_skills` junction table
- Set `jobs.status` to 'draft' or 'active' based on selection
- Create search index for job searchability
- Store job_id with recruiter_id for tracking

---

### 4.6 Role-Based Access Control (RBAC)

#### 4.6.1 User Roles

**1. Super Admin**
- Full system access
- Manage all companies and users
- Configure platform settings
- Access all analytics
- Manage admin users

**2. Platform Admin**
- Verify/reject company registrations
- Moderate job postings
- Handle disputes
- View all company data
- Cannot modify system settings

**3. Company Admin** (Primary Recruiter)
- Full access to company profile
- Invite/remove team members
- Post/edit/delete jobs
- View all applications
- Manage company settings
- Access company analytics

**4. Recruiter/Team Member**
- Post jobs (if granted permission)
- Edit own jobs
- View applications for jobs they posted
- Cannot edit company profile
- Cannot manage team members

**5. Hiring Manager** (Optional Role)
- View-only access to jobs in their department
- Review applications
- Provide feedback on candidates
- Cannot post or edit jobs

#### 4.6.2 Permission Matrix

| Action | Super Admin | Platform Admin | Company Admin | Recruiter | Hiring Manager |
|--------|-------------|----------------|---------------|-----------|----------------|
| Verify Companies | ✓ | ✓ | ✗ | ✗ | ✗ |
| Edit Any Company Profile | ✓ | ✓ | Own Only | ✗ | ✗ |
| Post Jobs | ✓ | ✗ | ✓ | If granted | ✗ |
| Edit All Company Jobs | ✓ | ✓ | ✓ | Own only | ✗ |
| Delete Jobs | ✓ | ✓ | ✓ | Own only | ✗ |
| View All Applications | ✓ | ✓ | ✓ | Own jobs | Assigned jobs |
| Manage Team Members | ✓ | ✗ | ✓ | ✗ | ✗ |
| View Analytics | ✓ | ✓ | Company Only | Limited | Limited |
| Manage Billing | ✓ | ✗ | ✓ | ✗ | ✗ |

#### 4.6.3 Team Management Interface

**Company Admin Features**:

**Team Members Page**:
- List of all team members with their roles
- Columns: Name, Email, Role, Jobs Posted, Date Added, Status, Actions
- "+ Invite Team Member" button

**Invite Flow**:
- Enter email address
- Select role (Recruiter, Hiring Manager)
- Set permissions:
  - Can post jobs (yes/no)
  - Can edit all jobs (yes/no)
  - Can view all applications (yes/no)
- Send invitation email

**Team Member Actions**:
- Edit role/permissions
- Suspend access
- Remove from team
- Resend invitation (if pending)

**Backend Integration**:
- Store team members in `team_members` table
- Link via company_id and user_id
- Store permissions in `team_permissions` table
- Enforce permissions at API level (Row Level Security in Supabase)

---

## 5. Database Schema (Supabase Tables)

### 5.1 Core Tables

#### `recruiters`
```sql
- id (uuid, primary key)
- email (text, unique)
- full_name (text)
- phone (text, nullable)
- password_hash (text)
- email_verified (boolean, default: false)
- status (enum: active, inactive, suspended)
- role (enum: recruiter, company_admin, platform_admin, super_admin)
- company_id (uuid, foreign key → companies.id, nullable)
- can_post_jobs (boolean, default: false)
- created_at (timestamp)
- updated_at (timestamp)
- last_login_at (timestamp)
```

#### `companies`
```sql
- id (uuid, primary key)
- name (text)
- slug (text, unique)
- website (text)
- industry (text)
- company_size (enum: 1-10, 11-50, 51-200, 201-500, 501+)
- founded_year (integer)
- company_type (enum: startup, sme, enterprise, agency)
- headquarters_location (jsonb: {country, city})
- description (text)
- mission_statement (text, nullable)
- culture_values (text[], nullable)
- benefits (text[], nullable)
- logo_url (text)
- banner_url (text, nullable)
- gallery_images (text[], nullable)
- video_url (text, nullable)
- social_links (jsonb, nullable)
- business_registration_number (text)
- tax_id (text, nullable)
- verification_documents (text[], nullable)
- status (enum: draft, pending_review, info_requested, verified, rejected, suspended)
- verified_at (timestamp, nullable)
- verified_by (uuid, foreign key → recruiters.id, nullable)
- rejection_reason (text, nullable)
- profile_completion_percentage (integer, default: 0)
- created_by (uuid, foreign key → recruiters.id)
- created_at (timestamp)
- updated_at (timestamp)
```

#### `jobs`
```sql
- id (uuid, primary key)
- company_id (uuid, foreign key → companies.id)
- posted_by (uuid, foreign key → recruiters.id)
- title (text)
- slug (text, unique)
- category (text)
- job_type (enum: full_time, part_time, contract, internship, freelance)
- workplace_type (enum: onsite, remote, hybrid)
- experience_level (enum: entry, mid, senior, lead, executive)
- location (jsonb: {city, country, remote_allowed})
- salary_range (jsonb: {min, max, currency, period, show_salary}, nullable)
- summary (text)
- description (text)
- required_qualifications (text)
- preferred_qualifications (text, nullable)
- responsibilities (text)
- required_skills (text[])
- preferred_skills (text[], nullable)
- tools_technologies (text[], nullable)
- languages (jsonb[], nullable)
- certifications (text[], nullable)
- number_of_positions (integer, default: 1)
- application_deadline (date, nullable)
- application_method (enum: platform, external_url, email)
- application_url (text, nullable)
- application_email (text, nullable)
- custom_questions (jsonb[], nullable)
- status (enum: draft, active, paused, expired, closed)
- visibility (enum: public, featured, promoted)
- views_count (integer, default: 0)
- applications_count (integer, default: 0)
- published_at (timestamp, nullable)
- expires_at (timestamp, nullable)
- created_at (timestamp)
- updated_at (timestamp)
```

#### `applications`
```sql
- id (uuid, primary key)
- job_id (uuid, foreign key → jobs.id)
- candidate_id (uuid, foreign key → candidates.id)
- status (enum: applied, shortlisted, rejected, interviewing, hired)
- resume_url (text)
- cover_letter (text, nullable)
- custom_answers (jsonb, nullable)
- applied_at (timestamp)
- reviewed_at (timestamp, nullable)
- reviewed_by (uuid, foreign key → recruiters.id, nullable)
- recruiter_notes (text, nullable)
- updated_at (timestamp)
```

#### `team_members`
```sql
- id (uuid, primary key)
- company_id (uuid, foreign key → companies.id)
- user_id (uuid, foreign key → recruiters.id)
- role (enum: company_admin, recruiter, hiring_manager)
- invited_by (uuid, foreign key → recruiters.id)
- invitation_status (enum: pending, accepted, declined)
- invited_at (timestamp)
- joined_at (timestamp, nullable)
- permissions (jsonb)
- is_active (boolean, default: true)
- created_at (timestamp)
- updated_at (timestamp)
```

#### `verification_audit_log`
```sql
- id (uuid, primary key)
- company_id (uuid, foreign key → companies.id)
- admin_id (uuid, foreign key → recruiters.id)
- action (enum: approved, rejected, info_requested, flagged)
- previous_status (text)
- new_status (text)
- reason (text, nullable)
- notes (text, nullable)
- created_at (timestamp)
```

### 5.2 Supporting Tables

#### `job_skills` (Junction Table)
```sql
- job_id (uuid, foreign key → jobs.id)
- skill_name (text)
- is_required (boolean)
- proficiency_level (enum: beginner, intermediate, advanced, nullable)
```

#### `saved_job_templates`
```sql
- id (uuid, primary key)
- company_id (uuid, foreign key → companies.id)
- created_by (uuid, foreign key → recruiters.id)
- template_name (text)
- template_data (jsonb)
- created_at (timestamp)
```

#### `job_views`
```sql
- id (uuid, primary key)
- job_id (uuid, foreign key → jobs.id)
- viewer_id (uuid, nullable, foreign key → candidates.id)
- ip_address (text, nullable)
- user_agent (text, nullable)
- viewed_at (timestamp)
```

---

## 6. Integration Specifications

### 6.1 Supabase Integration Points

#### Authentication
- Use Supabase Auth for user registration/login
- Email verification via Supabase Auth emails
- Password reset functionality
- Session management

#### Storage
- **Bucket: company-logos** - Company logo images
- **Bucket: company-banners** - Company banner images
- **Bucket: company-documents** - Verification documents (private)
- **Bucket: company-gallery** - Company photo gallery
- **Bucket: job-attachments** - Any job-related files

#### Real-time Features
- New applications notifications (subscribe to `applications` table)
- Job status changes
- Team member invitations

#### Row Level Security (RLS) Policies
- Recruiters can only view/edit their own company data
- Team members inherit company permissions
- Admins have elevated access
- Public read access for job listings (where status = 'active')

#### Edge Functions
- Email notifications (verification, approval/rejection, new applications)
- Scheduled jobs (expire old job postings)
- Data validation and business logic
- Search indexing

### 6.2 Frontend-Backend Integration Checklist

**Registration & Auth**:
- [ ] Connect registration form to Supabase Auth signup
- [ ] Implement email verification flow
- [ ] Set up protected routes requiring authentication
- [ ] Handle auth state across pages

**Company Profile**:
- [ ] Multi-step form with draft saving
- [ ] Image upload to Supabase Storage
- [ ] Document upload with validation
- [ ] Profile data CRUD operations
- [ ] Profile completion percentage calculation

**Admin Panel**:
- [ ] Fetch pending verification requests
- [ ] Display company details and documents
- [ ] Update company verification status
- [ ] Send notification emails on approval/rejection
- [ ] Audit log creation

**Dashboard**:
- [ ] Fetch and display statistics
- [ ] Real-time application notifications
- [ ] Job listing with filters and sorting
- [ ] Profile health widget

**Job Posting**:
- [ ] Multi-step job form with validation
- [ ] Skills and tags autocomplete
- [ ] Draft auto-save functionality
- [ ] Job preview before publishing
- [ ] Template save and load

**Team Management**:
- [ ] Team member invitation system
- [ ] Role and permission management
- [ ] Team member list with actions

**RBAC**:
- [ ] Middleware for route protection
- [ ] Permission checks on all actions
- [ ] Conditional UI rendering based on role

---

## 7. User Interface Guidelines

### 7.1 Design Principles
- **Simplicity**: Clean, uncluttered interface
- **Progressive Disclosure**: Show advanced options only when needed
- **Consistency**: Match design patterns from existing candidate section
- **Feedback**: Clear success/error states for all actions
- **Accessibility**: WCAG 2.1 AA compliant

### 7.2 Component Library Consistency
- Use the same UI components as candidate section
- Maintain consistent color scheme, typography, spacing
- Reuse existing form components, buttons, cards
- Keep navigation patterns consistent

### 7.3 Responsive Design
- Mobile-first approach
- Tablet optimization for dashboard views
- Desktop optimization for admin panel and detailed views

### 7.4 Key UI States
- **Loading states**: Skeleton screens, spinners
- **Empty states**: Helpful messages with CTAs
- **Error states**: Clear error messages with recovery options
- **Success states**: Confirmation messages, success animations

---

## 8. Email Notifications

### 8.1 Recruiter Emails

1. **Welcome Email** (After registration)
   - Subject: "Welcome to [Platform Name] - Verify Your Email"
   - CTA: Verify Email button

2. **Email Verified** (After verification)
   - Subject: "Email Verified - Complete Your Company Profile"
   - CTA: Complete Profile button

3. **Profile Submitted** (After profile submission)
   - Subject: "Company Profile Submitted for Review"
   - Content: Expected review time, what happens next

4. **Company Approved** (After admin approval)
   - Subject: "Congratulations! Your Company is Verified"
   - CTA: Post Your First Job button

5. **Company Rejected** (After admin rejection)
   - Subject: "Company Profile Review Update"
   - Content: Rejection reason, steps to resubmit

6. **Info Requested** (Admin needs more info)
   - Subject: "Additional Information Needed for Verification"
   - Content: Specific information/documents needed

7. **New Application** (When candidate applies)
   - Subject: "New Application for [Job Title]"
   - Content: Candidate name, applied job, quick actions

8. **Team Invitation** (When invited to join company)
   - Subject: "[Admin Name] invited you to join [Company Name]"
   - CTA: Accept Invitation button

### 8.2 Admin Emails

1. **New Company Registration** (When company submits profile)
   - Subject: "New Company Pending Verification"
   - Content: Company name, industry, link to review

2. **Flagged Company** (When company is flagged for review)
   - Subject: "Company Flagged for Senior Review"
   - Content: Reason for flagging, company details

---

## 9. Analytics & Reporting

### 9.1 Company Dashboard Analytics
- Job posting performance (views, applications, conversion rate)
- Application funnel (applied → shortlisted → hired)
- Time-to-hire metrics
- Profile views over time
- Most viewed jobs
- Application sources

### 9.2 Admin Analytics
- Total companies registered (by status)
- Verification queue trends
- Average verification time
- Rejection rate with reasons
- Active jobs by industry
- Platform usage statistics

---

## 10. Security Considerations

### 10.1 Data Protection
- Encrypt sensitive documents in storage
- Hash passwords using bcrypt
- Implement CSRF protection
- Rate limiting on API endpoints
- Input sanitization to prevent XSS

### 10.2 Access Control
- Enforce RLS policies at database level
- Validate permissions on every API call
- Implement session timeout
- Secure file upload validation (file type, size)

### 10.3 Compliance
- GDPR compliance for user data
- Right to data deletion
- Data export functionality
- Cookie consent management

---

## 11. Performance Optimization

### 11.1 Frontend
- Code splitting and lazy loading
- Image optimization (WebP format, lazy loading)
- Caching strategies for static content
- Minimize bundle size

### 11.2 Backend
- Database query optimization (indexes on frequently queried columns)
- Implement pagination for large datasets
- Cache frequently accessed data (Redis/Supabase caching)
- Optimize file uploads (direct upload to storage)

### 11.3 Monitoring
- Track page load times
- Monitor API response times
- Set up error tracking (Sentry)
- Database query performance monitoring

---

## 12. Testing Strategy

### 12.1 Unit Testing
- Form validation logic
- Permission checking functions
- Data transformation utilities

### 12.2 Integration Testing
- Auth flow (registration → verification → login)
- Company profile creation and submission
- Job posting flow
- Application submission

### 12.3 E2E Testing
- Complete recruiter onboarding journey
- Admin verification workflow
- Job posting and management
- Team member invitation and permissions

### 12.4 User Acceptance Testing
- Test with real recruiters
- Gather feedback on UX
- Validate business requirements
- Test edge cases

---

## 13. Launch Plan

### 13.1 Pre-Launch
- [ ] Complete database schema and RLS policies
- [ ] Develop and test all UI components
- [ ] Integrate UI with Supabase
- [ ] Set up email notification system
- [ ] Conduct security audit
- [ ] Perform load testing

### 13.2 Soft Launch (Beta)
- [ ] Launch to limited set of recruiters
- [ ] Monitor for bugs and issues
- [ ] Gather user feedback
- [ ] Iterate on UX improvements
- [ ] Optimize performance based on real usage

### 13.3 Public Launch
- [ ] Full feature rollout
- [ ] Marketing and outreach
- [ ] Customer support setup
- [ ] Documentation and help center
- [ ] Monitor metrics and KPIs

---

## 14. Success Metrics

### 14.1 Key Performance Indicators (KPIs)
- **Onboarding Completion Rate**: % of registered recruiters who complete profile
- **Verification Time**:
