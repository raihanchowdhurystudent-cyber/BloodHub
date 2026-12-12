export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';

export type ThemeMode = 'dark-red' | 'black' | 'classic-green' | 'light-aqua' | 'brown' | 'light-yellow';

export type UIStyleMode = 'glassmorphism' | 'liquid' | 'claymorphism' | 'brutalism' | 'comic' | 'terminal';

export type UserRole = 'admin' | 'member';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  role: UserRole;
  bloodGroup: BloodGroup | '';
  studentId: string;
  semester: string;
  phone: string;
  whatsapp: string;
  socialLink: string;
  location: string;
  lastDonation: string;
  medicalNotes: string;
  isAvailable: boolean;
  isPublicListing: boolean;
  isProfileComplete: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Donor {
  id: string;
  ownerUid?: string;
  fullName: string;
  studentId: string;
  bloodGroup: BloodGroup;
  semester: string;
  phone: string;
  whatsapp: string;
  email: string;
  socialLink?: string;
  location: string;
  lastDonation: string;
  medicalNotes: string;
  timestamp: string;
  isAvailable: boolean;
  isPublicListing?: boolean;
  totalDonations?: number;
}

export interface BloodRequest {
  id: string;
  ownerUid?: string;
  patientName: string;
  hospitalName: string;
  bloodGroup: BloodGroup;
  unitsNeeded: number;
  urgency: 'CRITICAL' | 'HIGH' | 'STANDARD';
  contactPerson: string;
  contactPhone: string;
  neededBy: string;
  status: 'URGENT' | 'FULFILLED' | 'IN_PROGRESS';
  timestamp: string;
  location: string;
  notes?: string;
}

export interface InventoryItem {
  bloodGroup: BloodGroup;
  units: number;
  capacity: number;
  criticalThreshold: number;
  lastUpdated: string;
}

export interface PushNotification {
  id: string;
  title: string;
  message: string;
  bloodGroup?: BloodGroup;
  urgency: 'CRITICAL' | 'HIGH' | 'INFO';
  timestamp: string;
  isRead: boolean;
}
