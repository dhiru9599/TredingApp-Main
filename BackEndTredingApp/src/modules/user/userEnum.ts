export enum UserRole {
  // Core
  USER = 'USER',
  ADMIN = 'ADMIN',

  // Academic
  STUDENT = 'STUDENT',
  TEACHER = 'TEACHER',
  PRINCIPAL = 'PRINCIPAL',
  MANAGER = 'MANAGER',
  LIBRARIAN = 'LIBRARIAN',
  GUARDIAN = 'GUARDIAN',
  ALUMNI = 'ALUMNI',

  // Admin Support
  ACCOUNTANT = 'ACCOUNTANT',
  RECEPTIONIST = 'RECEPTIONIST',
  DRIVER = 'DRIVER',
}

export enum AccessScope {
  DEV = 'DEV',
  SCHOOL = 'SCHOOL',
  COLLEGE = 'COLLEGE',
  ORGANIZATION = 'ORG',
}

/** Full life‑cycle & security status for a user account */
export enum UserStatus {
  /* ――― Normal life‑cycle ――― */
  INVITED = 'INVITED', // e‑mail sent, account not set up yet
  PENDING = 'PENDING', // signed up but waiting for approval / e‑mail verify
  ACTIVE = 'ACTIVE', // fully enabled
  INACTIVE = 'INACTIVE', // account exists but not currently usable (e.g. no KYC)
  SUSPENDED = 'SUSPENDED', // temporarily disabled by admin (can be re‑enabled)
  BLOCKED = 'BLOCKED', // permanently blocked for policy / fee issues
  ARCHIVED = 'ARCHIVED', // legacy record kept for audit, no login allowed
  DELETED = 'DELETED', // hard‑deleted or in GDPR “right‑to‑be‑forgotten” queue

  /* ――― Security / compliance overlays ――― */
  PASSWORD_RESET_REQUIRED = 'PASSWORD_RESET_REQUIRED', // must change password at next login
  UNVERIFIED = 'UNVERIFIED', // e‑mail / phone not verified yet
  VERIFIED = 'VERIFIED', // e‑mail / phone verified

  /* ――― Org‑specific onboarding ――― */
  ONBOARDING = 'ONBOARDING', // first‑time profile / KYC not completed
  ALUMNI = 'ALUMNI', // graduated / left but still needs portal access
}
