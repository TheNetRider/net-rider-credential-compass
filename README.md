# Net Rider Credential Compass

www.thenetrider.com.  # MASTER DEVELOPMENT PROMPT — THE NET RIDER OFFICIAL CERTIFICATE VERIFICATION PORTAL

Act as a Senior Full-Stack Developer, UI/UX Designer, Database Architect and Security Engineer with more than 10 years of experience in building enterprise-level web applications.

Your task is to develop a complete, professional, secure and production-ready Certificate Verification Portal for:

**Organization:** The Net Rider AI Based Software House  
**Official Website:** https://www.thenetrider.com  
**Contact Number:** 03339991018

The system will allow students, employers, universities and other organizations to verify certificates officially issued by The Net Rider.

IMPORTANT: Build a fully functional application, not just a frontend design or demo.

---

# 1. TECHNOLOGY STACK

Use the following technologies:

- React.js
- TypeScript
- Tailwind CSS
- Supabase PostgreSQL Database
- Supabase Authentication
- Supabase Row Level Security (RLS)
- React Router
- Lucide React Icons

Use clean, reusable, modular and maintainable code.

If the project already exists, inspect the complete project structure before making changes. Preserve all existing working functionality.

# 2. BRANDING AND UI DESIGN

Design the portal according to The Net Rider's professional technology-company identity.

Website reference:
https://www.thenetrider.com

Design requirements:

- Premium corporate technology design.
- Dark navy and professional blue colors.
- Cyan/teal accent colors.
- Clean white content sections.
- Modern professional typography.
- Subtle animations.
- Professional cards with soft shadows.
- Responsive desktop, tablet and mobile layouts.
- Consistent header and footer.
- Professional icons and visual hierarchy.
- Use the official TNR logo if available.
- Do not make the logo oversized.
- Avoid unnecessary gradients, excessive animations and clutter.

The website should look like an official international certificate verification system.

# 3. PUBLIC STUDENT VERIFICATION PORTAL

Create the public page:

/verify-certificate

Header:

THE NET RIDER  
AI BASED SOFTWARE HOUSE

Navigation:
- Home
- Verify Certificate
- About Us
- Contact

Hero section:

Heading:
OFFICIAL CERTIFICATE VERIFICATION

Subheading:
Verify Your Achievement. Validate Your Success.

Description:
Welcome to The Net Rider's Official Certificate Verification Portal. Enter your certificate number to verify the authenticity of your professional training certificate.

Verification form:

Field:
Certificate Number

Placeholder:
Enter your certificate ID (e.g. TNR-2026-0001)

Button:
VERIFY CERTIFICATE

Add a professional certificate icon and a short security message:

"Official verification powered by The Net Rider AI Based Software House."

# 4. SUCCESSFUL CERTIFICATE VERIFICATION

When a student enters a valid and active certificate number, retrieve the record from Supabase.

Display a beautiful success result card.

Include:

- Green VERIFIED badge.
- Green checkmark animation.
- Heading: CONGRATULATIONS!
- Message: This certificate has been successfully verified in The Net Rider's official records.

Display certificate information:

1. Student Full Name
2. Certificate Number
3. Course Name
4. Grade
5. Obtained Marks
6. Total Marks
7. Certificate Issue Date
8. Issuing Organization

Organization:
The Net Rider AI Based Software House.

Achievement message:

"Congratulations on your achievement! Your dedication, hard work and commitment to professional learning are recognized by The Net Rider."

Add:
- Print Verification button.
- Verify Another Certificate button.

Only display information stored in the official database.

Never generate fake grades, marks or student details.

# 5. UNSUCCESSFUL VERIFICATION

When the entered certificate number does not match an active certificate, display:

Red or neutral warning badge:
NOT VERIFIED

Heading:
CERTIFICATE COULD NOT BE VERIFIED

Message:

"We could not verify this certificate in The Net Rider's official records. Please check the certificate number and try again."

Additional message:

"If you believe this certificate was officially issued to you, please contact The Net Rider administration for assistance."

Contact information:

Phone: 03339991018

Website:
https://www.thenetrider.com/contact/

Add:
- Try Again button.
- Contact Administration button.

Do not reveal whether an unsuccessful certificate number is nonexistent, pending or revoked.

# 6. ADMIN DASHBOARD

Create a secure admin dashboard:

/admin

Admin login:
 /admin/login

Only authorized administrators can access the dashboard.

Use Supabase Authentication.

Admin dashboard design should have:

Sidebar:
- Dashboard
- Add Certificate
- Manage Certificates
- Active Certificates
- Revoked Certificates
- Pending Certificates
- Admin Profile
- Logout

Dashboard overview cards:

- Total Certificates
- Active Certificates
- Revoked Certificates
- Pending Certificates

Include a professional statistics section.

# 7. ADD NEW CERTIFICATE

Create a functional Add Certificate form.

Fields:

- Student Full Name
- Certificate Number
- Course Name
- Grade
- Obtained Marks
- Total Marks
- Certificate Issue Date
- Certificate Status

Certificate number format:

TNR-2026-0001
TNR-2026-0002
TNR-2026-0003

Generate unique certificate numbers automatically, but allow administrators to enter custom numbers.

Requirements:

- Validate all fields.
- Prevent duplicate certificate numbers.
- Validate marks and total marks.
- Save records in Supabase.
- Show success notification after saving.
- Show meaningful error messages.

# 8. CERTIFICATE MANAGEMENT

Create a complete certificate management interface.

Display a searchable table containing:

- Certificate Number
- Student Name
- Course
- Grade
- Marks
- Issue Date
- Status
- Actions

Actions:

- View
- Edit
- Activate
- Revoke
- Delete

Search functionality:

- Search by student name.
- Search by certificate number.
- Search by course name.

Filters:

- Active
- Revoked
- Pending
- Course
- Issue date

Add CSV export functionality.

Add confirmation dialogs before revoking or deleting certificates.

Keep an audit history of administrative changes where practical.

# 9. SUPABASE DATABASE

Connect the application to a real Supabase PostgreSQL database.

Use these tables:

TABLE 1: profiles

- id (UUID)
- role (admin/student)
- created_at

TABLE 2: certificates

- id (UUID)
- certificate_number (unique)
- student_name
- course_name
- grade
- marks
- total_marks
- issue_date
- status (active/revoked/pending)
- created_at
- updated_at

Use the following database security rules:

- Enable Row Level Security.
- Only authorized administrators can add certificates.
- Only authorized administrators can update certificates.
- Only authorized administrators can revoke certificates.
- Only authorized administrators can delete certificates.
- Public users cannot access the certificates table directly.
- Public users can only verify certificates using a secure Supabase RPC function.
- Public verification must only return active certificate records.
- Never expose the Supabase service-role key in frontend code.
- Never allow users to register themselves as administrators.

If the database tables or verification function do not exist, provide the complete SQL migration scripts and setup instructions.

# 10. CERTIFICATE VERIFICATION LOGIC

Use this backend function:

public.verify_certificate(p_certificate_number text)

The function should:

1. Receive certificate number.
2. Normalize spaces and letter case.
3. Search the certificates database.
4. Return certificate details only if the record exists and status is active.
5. Return no certificate details for revoked, pending or nonexistent records.

Use secure Supabase RPC calls.

Do not implement verification using hardcoded JavaScript arrays or localStorage.

# 11. ADMIN AUTHENTICATION AND SECURITY

Implement:

- Secure admin login.
- Session management.
- Protected admin routes.
- Admin role verification from the database.
- Logout functionality.
- Unauthorized access handling.
- Database-level permissions.
- Input validation.
- Protection against SQL injection through parameterized database operations.
- Safe error handling.

A hidden admin URL is not sufficient security.

Only the authorized admin role must be allowed to manage certificates.

# 12. WEBSITE FOOTER

Display:

THE NET RIDER  
AI BASED SOFTWARE HOUSE

Learn Skills. Build Expertise. Create Global Opportunities.

Multan | Lahore | Islamabad | Karachi | Dubai

Website: www.thenetrider.com

Contact: 03339991018

Add copyright:

© 2026 The Net Rider AI Based Software House. All Rights Reserved.

# 13. RESPONSIVENESS AND PERFORMANCE

Ensure:

- Fully responsive design.
- Fast page loading.
- Optimized database requests.
- Proper loading indicators.
- Empty states.
- Error states.
- Success notifications.
- Accessible form controls.
- Mobile-friendly tables.
- Professional print layout.

# 14. TESTING REQUIREMENTS

Test the complete application with these scenarios:

TEST 1:
Admin adds a valid certificate.

Expected: Certificate is saved in Supabase.

TEST 2:
Student enters a valid active certificate number.

Expected: VERIFIED result and correct student information appear.

TEST 3:
Student enters an incorrect certificate number.

Expected: NOT VERIFIED result and administration contact details appear.

TEST 4:
Admin revokes an existing certificate.

Expected: The certificate can no longer be verified successfully.

TEST 5:
Admin edits student information.

Expected: Updated information appears in subsequent verification.

TEST 6:
Unauthorized user opens /admin.

Expected: Redirect to admin login.

TEST 7:
Public user attempts to access or modify certificate database records.

Expected: Database permissions deny the request.

# 15. FINAL DEVELOPMENT INSTRUCTIONS

Do not stop after generating the UI.

Complete the following:

1. Build the entire public verification interface.
2. Build the admin dashboard.
3. Connect Supabase.
4. Configure database integration.
5. Implement secure verification.
6. Implement admin authentication.
7. Implement certificate CRUD operations.
8. Test all workflows.
9. Resolve TypeScript errors.
10. Resolve build errors.
11. Provide setup instructions.
12. Prepare the application for GitHub and Vercel deployment.

Do not use mock certificates in production.

Do not use fake authentication.

Do not leave buttons non-functional.

Do not overwrite existing working project files unnecessarily.

If Supabase credentials are not available, create the integration structure and clearly identify the required configuration without pretending the backend is connected.

FINAL GOAL:

Deliver a complete, secure, professional and production-ready Official Certificate Verification Portal for The Net Rider AI Based Software House, where administrators manage official certificate records and students or third parties can independently verify certificate authenticity online.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://net-rider-credential-compass.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/1f8483c8-ae07-4902-aff7-f7993d321a5a).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## The Net Rider — Certificate Verification Portal

- Public pages: `/` (home), `/verify-certificate`, `/about`, `/contact`.
- Administration: `/admin/login` to sign in, `/admin` for the dashboard, adding and managing certificates.
- Data lives in Lovable Cloud. The schema, access rules and the `verify_certificate` function are in `drizzle/migrations/`.

### Administrators

Public sign-up is turned off. An account becomes an administrator only when its confirmed
email is on the authorised list (`public.admin_allowlist`). To create another account, open
**More → Users → Add user → Create new user** in Lovable with an authorised email and a password.

### Running and checking

- `bun install`, then `bun run dev`.
- `bun run test` runs the certificate rule tests.
- `.env` holds the public backend address and publishable key and must stay committed.

### Hosting

The app is built for Lovable hosting (publish from the Lovable editor). It renders on the
server, so it is not a static site; hosting it elsewhere needs a different build target.
