-- Align table and column names with the approved ER design (Gate 2 slides 22 to 24).
-- Renames only: no data, keys or constraints are dropped, and supporting tables are unchanged.

-- User entity: UserID, Name, Email, PasswordHash, PhoneNo, Address
ALTER TABLE applicants RENAME TO users;
ALTER TABLE users RENAME COLUMN applicant_id TO user_id;

-- Officer entity: OfficerID, Name, Email, PasswordHash, OfficerRole, PhoneNo
ALTER TABLE officers RENAME COLUMN official_role TO officer_role;
ALTER TABLE officers RENAME COLUMN phone_number TO phone_no;

-- Application entity: UserID (FK to User), PermitNo
ALTER TABLE applications RENAME COLUMN applicant_id TO user_id;
ALTER TABLE applications RENAME COLUMN permit_number TO permit_no;

-- Payment entity: UserID (FK to User)
ALTER TABLE payments RENAME COLUMN applicant_id TO user_id;

-- Document entity: UploadedBy (FK to User)
ALTER TABLE documents RENAME COLUMN applicant_id TO uploaded_by;

-- Inspection entity: InspectorID (FK to Officer)
ALTER TABLE inspections RENAME COLUMN officer_id TO inspector_id;
