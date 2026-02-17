# CampusConnect System Design & Workflow

## Overview
CampusConnect is a college event platform that serves three roles:
- **Student (general user)**: discovers events, applies, gets approval/denial, receives attendance letters.
- **Club/Committee**: creates events, manages requirements, approves/rejects applicants, manages teams.
- **Admin**: validates clubs, monitors attendance/absences, can revoke attendance letters.

Primary focus: **UI/UX and flow clarity**, with a backend that supports approvals, documents, attendance letters, and governance rules.

---

## Roles & Authentication

### Student
- Login with **Full Name**, **College ID**, **SAP ID**, **Personal Email**.
- Can view events, apply/register, upload documents (if required), and track status.

### Club/Committee
- Register with **Club Name**, **College ID**, **Lead SAP IDs (multiple)**, **Committee Logo**.
- After approval (by Admin), can create and manage events.

### Admin
- **Login only** (no registration).
- Uses **hardcoded credentials** initially.
- Has access to global student attendance/absence data and club approvals.

---

## Core Student Workflow

1. **Discover Events**
   - Events are categorized as:
     - Hackathon
     - Seminar
     - Non-Technical
   - Calendar view shows upcoming weeks.

2. **Apply/Register**
   - If **no requirement**: auto-register (Accepted).
   - If **requirements exist** (e.g., PPT/Resume): application is **Pending** until reviewed.

3. **Approval Outcomes**
   - **Approved**: student is notified, added to *Accepted Events*, and **attendance letter is generated**.
   - **Rejected**: student is notified with status visible in applications.

4. **Participation History**
   - Student can view a history of participation and issued attendance letters.

5. **Attendance Letters**
   - Must include **strict event dates**.
   - Auto-signed if admin conditions are met.
   - Can be revoked if the student is marked as **no-show**.

---

## Club / Committee Workflow

1. **Club Onboarding**
   - Club registers with name, college ID, lead SAP IDs, logo.
   - Admin approves club to join the platform.

2. **Event Creation**
   - Create events with:
     - Name, Type, Date/Time, Venue
     - Requirements (PPT/Resume) OR Open to all
     - Approval mode (auto / manual)
     - Team settings (min/max size, allow team creation)

3. **Applicant Management**
   - If **no requirements**: student auto-accepted.
   - If requirements exist: club reviews applicants and **approves/rejects**.

4. **Team Formation**
   - Students can form teams by adding SAP IDs.
   - Team size constrained by club settings.

5. **Attendance Control**
   - Club can mark no-shows, which can revoke attendance letters.

---

## Admin Workflow

1. **Club Approval**
   - Admin can approve or reject club onboarding.

2. **Student Attendance Control**
   - Admin can view:
     - SAP IDs
     - Attendance letters
     - Absence counts

3. **Revocation Rule**
   - If a student has more than **N absences**, attendance letters can be revoked automatically.
   - Admin can also manually revoke letters.

---

## Attendance Letter Rules

An attendance letter is generated **only if**:
- Student is accepted into the event.
- Event participation is confirmed.
- Admin conditions (absence threshold) are satisfied.

Letter must include:
- Student name
- SAP ID
- Event name
- Club name
- **Strict event dates**
- Auto-signature note

Revocation triggers:
- Student marked as no-show by club.
- Absence threshold exceeded (admin-controlled).

---

## Frontend Screens (Current + Planned)

### Current
- `auth` (Login/Register, role switch)
- `home` (events, calendar, register, registered list)
- `event` (event detail, requirements, apply)
- `profile` (student info, history, attendance cards)
- `activity` (attendance letter view)

### Planned
- Applications (Pending/Approved/Rejected)
- Accepted Events
- Participation History
- Club Dashboard
- Club Event Create/Edit
- Club Applicant Review
- Admin Dashboard

---

## Backend Design (Planned)

### Entities
- **User**: id, name, role, sapId, collegeId, email
- **Club**: id, name, collegeId, leadSapIds, logo
- **Event**: id, clubId, title, type, dateRange, venue, requirements, approvalMode, teamRules
- **Application**: id, eventId, userId, status, documents, teamId
- **AttendanceLetter**: id, eventId, userId, dateRange, status (active/revoked)
- **AbsenceRecord**: userId, missedCount

### Key Relationships
- User -> Applications -> Events
- Club -> Events -> Applications
- Application Approved -> AttendanceLetter
- AbsenceRecord -> AttendanceLetter Revocation

---

## System Rules Summary

- Students can apply to any event.
- Requirements enforce **manual approval**.
- No requirements = **auto-accepted**.
- Attendance letters are auto-signed when conditions are met.
- Clubs can revoke for no-show.
- Admin can revoke for excessive absences.

---

## Next Step
Start backend planning and API design:
- Auth endpoints
- Event CRUD
- Application workflow
- Attendance letter generation
- Club approval pipeline

