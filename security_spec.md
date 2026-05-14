# Security Specification for AATU Clinic

## 1. Data Invariants
- A **Complaint** must have a valid `studentUid` matching the authenticated user's UID (unless staff).
- A **Drug Request** must be associated with a valid student and cannot be approved by the requester themselves.
- **User Profiles** can only be edited by the owner (limited fields) or an admin.
- **Admin collection** is write-protected (only via Cloud Console/manual setup).
- **Appointments** can be created by students but only managed/cancelled with proper authority.

## 2. The "Dirty Dozen" Payloads (Denial Tests)
1. **Identity Spoofing**: Attempt to create a complaint with `studentUid` of another student. (Denied)
2. **Privilege Escalation**: Attempt to update own user profile to `role: 'staff'`. (Denied)
3. **Shadow Field Injection**: Attempt to create a document with `isVerified: true` (not in schema). (Denied)
4. **ID Poisoning**: Attempt to create a document with a 2KB string as ID. (Denied)
5. **PII Breach**: Authenticated student tries to read another student's `complaint`. (Denied)
6. **State Shortcut**: Student tries to update own `drugRequest` status to `approved`. (Denied)
7. **Temporal Fraud**: Create a request with a `createdAt` timestamp in the future. (Denied)
8. **Resource Exhaustion**: Send a 1MB string into the `symptoms` field. (Denied)
9. **Orphaned Record**: Create a complaint for a non-existent student UID. (Denied - via verification against /users/)
10. **Admin Bypass**: Non-admin user tries to read the `/admins/` collection. (Denied)
11. **Malicious ID**: Use document ID `../../system/root` to navigate paths. (Denied via `isValidId`)
12. **Blanket List**: Attempt to list all `/complaints/` without a `studentUid` filter. (Denied - rule forces `resource.data.studentUid == request.auth.uid`)

## 3. The Test Runner (Plan)
We will implement `firestore.rules` and verify them using ESLint.

[Pending Rule Generation]
