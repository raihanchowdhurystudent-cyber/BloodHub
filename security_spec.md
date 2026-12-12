# BloodHub Security Specification & Payload-First Audit

## 1. Data Invariants
1. **System Admin Exclusivity**: Only verified `ccebatch32@gmail.com` (and explicit `/admins/{uid}` bootstrap records) can add arbitrary donor records, edit or delete other users' donor records, modify blood inventory, or delete any blood request.
2. **Self-Only Member Profile**: Signed-in members (`role: 'member'`) can create/update ONLY their own `/users/{uid}` profile and their own single `/donors/{uid}` directory entry (`donorId == request.auth.uid`). They cannot register arbitrary third-party donors.
3. **Auth-Gated Donor Contact Access**: Unauthenticated requests to `/donors`, `/users`, `/inventory`, or `/blood_requests` are denied. Signed-in verified users can view listed donors and their opt-in contact details (Phone, WhatsApp, Gmail, Social link) to coordinate donations.
4. **Role Escalation Prevention**: Users creating `/users/{userId}` can only self-assign `'member'` (never `'admin'`), and cannot mutate `role` on update.
5. **Terminal State Locking**: Once a `/blood_requests/{requestId}` reaches `status == 'FULFILLED'`, non-admin users cannot re-open or mutate it.
6. **Temporal & Structural Integrity**: `createdAt` and `updatedAt` must strictly equal `request.time`; `hasOnly` prevents shadow field injection.

## 2. Adversarial Test Payloads ("Dirty Dozen")
1. **Unauthenticated Directory Scrape**: Anonymous client GET/LIST to `/donors` -> `PERMISSION_DENIED`.
2. **Member Creating Arbitrary Donor**: Non-admin member attempting `create /donors/fake_donor_999` (`donorId != request.auth.uid`) -> `PERMISSION_DENIED`.
3. **Member Editing Another Donor**: Non-admin member attempting `update /donors/other_uid` -> `PERMISSION_DENIED`.
4. **Member Deleting Donor**: Non-admin member attempting `delete /donors/other_uid` -> `PERMISSION_DENIED`.
5. **Self-Assigned Admin Role**: Creating `/users/{uid}` with `role: 'admin'` -> `PERMISSION_DENIED`.
6. **Role Escalation on Update**: Updating own `/users/{uid}` changing `role` from `'member'` to `'admin'` -> `PERMISSION_DENIED`.
7. **Unauthorized Inventory Tampering**: Non-admin member updating `/inventory/O-` units -> `PERMISSION_DENIED`.
8. **Ghost Field Injection**: Creating `/users/{uid}` with extra `isSystemAdmin: true` -> `PERMISSION_DENIED` (`hasOnly` check).
9. **ID Poisoning**: Creating `/donors/bad$$id!with spaces` -> `PERMISSION_DENIED` (`isValidId` check).
10. **Resource Exhaustion**: Creating `/donors/{uid}` with 200KB `medicalNotes` -> `PERMISSION_DENIED` (`.size() <= 500`).
11. **Client-Forged Timestamp**: Creating `/blood_requests/r1` with backdated `createdAt` -> `PERMISSION_DENIED` (`== request.time`).
12. **Terminal State Bypass**: Non-admin updating a `FULFILLED` blood request back to `URGENT` -> `PERMISSION_DENIED`.
