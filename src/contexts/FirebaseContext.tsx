import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  OperationType,
  handleFirestoreError,
  requestWebPushToken,
  subscribeForegroundMessages,
} from '../firebase';
import {
  BloodGroup,
  BloodRequest,
  Donor,
  InventoryItem,
  PushNotification,
  UserProfile,
  UserRole,
} from '../types';
import { soundFx } from '../utils/audio';

export const SYSTEM_ADMIN_EMAIL = (
  import.meta.env.VITE_SYSTEM_ADMIN_EMAIL || 'ccebatch32@gmail.com'
).toLowerCase().trim();
const SECONDARY_BOOTSTRAP_EMAIL = (
  import.meta.env.VITE_SECONDARY_ADMIN_EMAIL || 'alienx0000251@gmail.com'
).toLowerCase().trim();
const REGISTRATION_API_URL = import.meta.env.VITE_SHEETS_REGISTRATION_URL || '';

export function checkIsSystemAdminEmail(email?: string | null, emailVerified?: boolean): boolean {
  if (!email || !emailVerified) return false;
  const normalized = email.toLowerCase().trim();
  return normalized === SYSTEM_ADMIN_EMAIL || normalized === SECONDARY_BOOTSTRAP_EMAIL;
}

interface FirebaseContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  firebaseRole: UserRole | null;
  userProfile: UserProfile | null;
  needsOnboarding: boolean;
  fcmToken: string | null;
  pushEnabled: boolean;
  isSigningIn: boolean;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  enablePushAlerts: () => Promise<string | null>;
  saveOwnProfileToFirestore: (profileData: Partial<UserProfile>) => Promise<void>;
  adminAddDonor: (donor: Omit<Donor, 'id' | 'timestamp'> & { id?: string }) => Promise<Donor | null>;
  adminEditDonor: (donorId: string, updates: Partial<Donor>, fallbackDonor?: Donor) => Promise<void>;
  adminDeleteDonor: (donorId: string) => Promise<void>;
  toggleOwnAvailabilityInFirestore: (nextAvailable: boolean) => Promise<void>;
  updateInventoryInFirestore: (item: InventoryItem) => Promise<void>;
  createBloodRequestInFirestore: (req: BloodRequest) => Promise<void>;
  fulfillBloodRequestInFirestore: (reqId: string) => Promise<void>;
  adminUpdateRequestStatusInFirestore: (reqId: string, status: 'URGENT' | 'IN_PROGRESS' | 'FULFILLED') => Promise<void>;
  adminDeleteRequestInFirestore: (reqId: string) => Promise<void>;
  createNotificationInFirestore: (notif: PushNotification) => Promise<void>;
  firestoreDonors: Donor[];
  firestoreRequests: BloodRequest[];
  firestoreInventory: Record<BloodGroup, InventoryItem> | null;
  firestoreNotifications: PushNotification[];
}

const FirebaseContext = createContext<FirebaseContextValue | null>(null);

export const useFirebase = () => {
  const ctx = useContext(FirebaseContext);
  if (!ctx) throw new Error('useFirebase must be used within FirebaseProvider');
  return ctx;
};

export const FirebaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [firebaseRole, setFirebaseRole] = useState<UserRole | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [fcmToken, setFcmToken] = useState<string | null>(null);
  const [pushEnabled, setPushEnabled] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);

  const [firestoreDonors, setFirestoreDonors] = useState<Donor[]>([]);
  const [firestoreRequests, setFirestoreRequests] = useState<BloodRequest[]>([]);
  const [firestoreInventory, setFirestoreInventory] = useState<Record<BloodGroup, InventoryItem> | null>(null);
  const [firestoreNotifications, setFirestoreNotifications] = useState<PushNotification[]>([]);

  const isAdmin = Boolean(
    user && (checkIsSystemAdminEmail(user.email, user.emailVerified) || firebaseRole === 'admin')
  );

  const needsOnboarding = Boolean(
    user && authReady && profileLoaded && userProfile && !userProfile.isProfileComplete
  );

  // 1. Auth Listener + Profile Bootstrap
  useEffect(() => {
    let unsubProfile: (() => void) | null = null;

    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      if (unsubProfile) {
        unsubProfile();
        unsubProfile = null;
      }

      setUser(currentUser);
      setProfileLoaded(false);

      if (currentUser) {
        try {
          const userRef = doc(db, 'users', currentUser.uid);
          const snap = await getDoc(userRef);
          const isAdminAccount = checkIsSystemAdminEmail(currentUser.email, currentUser.emailVerified);
          const resolvedRole: UserRole = isAdminAccount ? 'admin' : 'member';

          if (!snap.exists()) {
            const initialDoc = {
              uid: currentUser.uid,
              displayName: (currentUser.displayName || 'BloodHub Member').slice(0, 100),
              email: (currentUser.email || 'member@bloodhub.app').slice(0, 120),
              photoURL: (currentUser.photoURL || '').slice(0, 500),
              role: resolvedRole,
              bloodGroup: '',
              studentId: '',
              semester: 'General',
              phone: '',
              whatsapp: '',
              socialLink: '',
              location: '',
              lastDonation: '',
              medicalNotes: '',
              isAvailable: true,
              isPublicListing: true,
              isProfileComplete: isAdminAccount,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            };
            await setDoc(userRef, initialDoc);
            setFirebaseRole(resolvedRole);
          } else {
            const data = snap.data();
            const hasLegacyRole = !['member', 'admin'].includes(String(data.role || ''));
            const needsEmailMigration = !data.email || data.isProfileComplete === undefined;
            if (hasLegacyRole || needsEmailMigration) {
              try {
                await updateDoc(userRef, {
                  email: (data.email || currentUser.email || 'member@bloodhub.app').slice(0, 120),
                  role: resolvedRole,
                  isProfileComplete: Boolean(data.isProfileComplete) || isAdminAccount,
                  updatedAt: serverTimestamp(),
                });
              } catch (migErr) {
                console.warn('Legacy profile migration skipped:', migErr);
              }
            }
            setFirebaseRole(isAdminAccount ? 'admin' : resolvedRole);
          }

          // Subscribe live to user's own profile doc
          unsubProfile = onSnapshot(
            userRef,
            (docSnap) => {
              if (docSnap.exists()) {
                const d = docSnap.data();
                setUserProfile({
                  uid: String(d.uid || currentUser.uid),
                  displayName: String(d.displayName || currentUser.displayName || 'BloodHub Member'),
                  email: String(d.email || currentUser.email || ''),
                  photoURL: d.photoURL ? String(d.photoURL) : currentUser.photoURL || '',
                  role: isAdminAccount ? 'admin' : ((d.role as UserRole) || 'member'),
                  bloodGroup: (d.bloodGroup || '') as BloodGroup | '',
                  studentId: String(d.studentId || ''),
                  semester: String(d.semester || 'General'),
                  phone: String(d.phone || ''),
                  whatsapp: String(d.whatsapp || ''),
                  socialLink: String(d.socialLink || ''),
                  location: String(d.location || ''),
                  lastDonation: String(d.lastDonation || ''),
                  medicalNotes: String(d.medicalNotes || ''),
                  isAvailable: d.isAvailable !== undefined ? Boolean(d.isAvailable) : true,
                  isPublicListing: d.isPublicListing !== undefined ? Boolean(d.isPublicListing) : true,
                  isProfileComplete: Boolean(d.isProfileComplete),
                });
              }
              setProfileLoaded(true);
            },
            (err) => {
              console.warn('User profile snapshot error:', err);
              setProfileLoaded(true);
            }
          );

          // Check existing push subscription
          try {
            const pushSnap = await getDoc(doc(db, 'push_subscriptions', currentUser.uid));
            if (pushSnap.exists()) {
              const pData = pushSnap.data();
              setFcmToken(pData.fcmToken || null);
              setPushEnabled(Boolean(pData.alertsEnabled));
            }
          } catch {
            // Optional push subscription check
          }
        } catch (err) {
          console.warn('User profile sync check:', err);
          setProfileLoaded(true);
        }
      } else {
        setFirebaseRole(null);
        setUserProfile(null);
        setProfileLoaded(true);
        setFirestoreDonors([]);
        setFirestoreRequests([]);
        setFirestoreInventory(null);
        setFirestoreNotifications([]);
      }
      setAuthReady(true);
    });

    return () => {
      if (unsubProfile) unsubProfile();
      unsub();
    };
  }, []);

  // 2. Real-time Firestore Listeners (Strictly gated behind authReady && user)
  useEffect(() => {
    if (!authReady || !user) return;

    const adminEmailActive = checkIsSystemAdminEmail(user.email, user.emailVerified);

    // Donors Query: Admin reads all; signed-in members read all public-listed donors
    const donorsQuery = adminEmailActive
      ? collection(db, 'donors')
      : query(collection(db, 'donors'), where('isPublicListing', '==', true));

    const unsubDonors = onSnapshot(
      donorsQuery,
      (snapshot) => {
        const list: Donor[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            ownerUid: String(data.ownerUid || ''),
            fullName: String(data.fullName || 'Donor'),
            studentId: String(data.studentId || ''),
            bloodGroup: (data.bloodGroup || 'O+') as BloodGroup,
            semester: String(data.semester || 'General'),
            phone: String(data.phone || ''),
            whatsapp: String(data.whatsapp || data.phone || ''),
            email: String(data.email || ''),
            socialLink: String(data.socialLink || ''),
            location: String(data.location || 'Campus'),
            lastDonation: String(data.lastDonation || 'First Time'),
            medicalNotes: String(data.medicalNotes || 'None'),
            timestamp: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString(),
            isAvailable: Boolean(data.isAvailable),
            isPublicListing: data.isPublicListing !== undefined ? Boolean(data.isPublicListing) : true,
            totalDonations: Number(data.totalDonations) || 1,
          };
        });
        setFirestoreDonors(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'donors');
      }
    );

    // Blood Requests Query
    const reqQuery = query(
      collection(db, 'blood_requests'),
      where('status', 'in', ['URGENT', 'IN_PROGRESS', 'FULFILLED'])
    );
    const unsubRequests = onSnapshot(
      reqQuery,
      (snapshot) => {
        const list: BloodRequest[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            ownerUid: String(data.ownerUid || ''),
            patientName: String(data.patientName || 'Patient'),
            hospitalName: String(data.hospitalName || 'Medical Center'),
            bloodGroup: (data.bloodGroup || 'O+') as BloodGroup,
            unitsNeeded: Number(data.unitsNeeded) || 1,
            urgency: (data.urgency || 'HIGH') as 'CRITICAL' | 'HIGH' | 'STANDARD',
            contactPerson: String(data.contactPerson || 'Medical Dispatch'),
            contactPhone: String(data.contactPhone || ''),
            neededBy: String(data.neededBy || 'Immediate'),
            status: (data.status || 'URGENT') as 'URGENT' | 'IN_PROGRESS' | 'FULFILLED',
            timestamp: data.createdAt?.toDate
              ? data.createdAt.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
              : 'Just now',
            location: String(data.location || 'Campus'),
            notes: data.notes ? String(data.notes) : undefined,
          };
        });
        setFirestoreRequests(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'blood_requests');
      }
    );

    // Blood Inventory Query
    const invQuery = query(collection(db, 'inventory'), where('capacity', '>', 0));
    const unsubInv = onSnapshot(
      invQuery,
      (snapshot) => {
        if (snapshot.empty) return;
        const map = {} as Record<BloodGroup, InventoryItem>;
        snapshot.docs.forEach((d) => {
          const data = d.data();
          const bg = data.bloodGroup as BloodGroup;
          if (bg) {
            map[bg] = {
              bloodGroup: bg,
              units: Number(data.units) || 0,
              capacity: Number(data.capacity) || 50,
              criticalThreshold: Number(data.criticalThreshold) || 5,
              lastUpdated: data.updatedAt?.toDate
                ? data.updatedAt.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                : 'Synced',
            };
          }
        });
        if (Object.keys(map).length > 0) {
          setFirestoreInventory(map);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'inventory');
      }
    );

    // Broadcast Notifications Query
    const notifQuery = query(collection(db, 'notifications'), where('isBroadcast', '==', true));
    const unsubNotifs = onSnapshot(
      notifQuery,
      (snapshot) => {
        const list: PushNotification[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            title: String(data.title || 'Alert'),
            message: String(data.message || ''),
            bloodGroup: data.bloodGroup as BloodGroup | undefined,
            urgency: (data.urgency || 'INFO') as 'CRITICAL' | 'HIGH' | 'INFO',
            timestamp: data.createdAt?.toDate
              ? data.createdAt.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
              : 'Now',
            isRead: false,
          };
        });
        setFirestoreNotifications(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'notifications');
      }
    );

    // Foreground FCM Listener
    let unsubFcm: (() => void) | null = null;
    subscribeForegroundMessages((title, body) => {
      soundFx.playEmergency();
      setFirestoreNotifications((prev) => [
        {
          id: `fcm-${Date.now()}`,
          title,
          message: body,
          urgency: 'CRITICAL',
          timestamp: 'Push Live',
          isRead: false,
        },
        ...prev,
      ]);
    }).then((fn) => {
      unsubFcm = fn;
    });

    return () => {
      unsubDonors();
      unsubRequests();
      unsubInv();
      unsubNotifs();
      if (unsubFcm) unsubFcm();
    };
  }, [authReady, user]);

  const signInWithGoogle = useCallback(async () => {
    setIsSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
      soundFx.playSuccess();
    } catch (err) {
      console.error('Google Sign-In failed:', err);
    } finally {
      setIsSigningIn(false);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error('Sign out failed:', err);
    }
  }, []);

  const enablePushAlerts = useCallback(async (): Promise<string | null> => {
    const token = await requestWebPushToken();
    if (token) {
      setFcmToken(token);
      setPushEnabled(true);
      if (auth.currentUser) {
        const path = `push_subscriptions/${auth.currentUser.uid}`;
        try {
          await setDoc(doc(db, 'push_subscriptions', auth.currentUser.uid), {
            uid: auth.currentUser.uid,
            fcmToken: token.slice(0, 512),
            alertsEnabled: true,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, path);
        }
      }
      soundFx.playSuccess();
      return token;
    }
    return null;
  }, []);

  // Save authenticated user's own profile & sync their single personal donor record (donors/{uid})
  const saveOwnProfileToFirestore = useCallback(async (profileData: Partial<UserProfile>) => {
    if (!auth.currentUser) throw new Error('You must sign in with Google first.');
    const uid = auth.currentUser.uid;
    const userRef = doc(db, 'users', uid);
    const donorRef = doc(db, 'donors', uid);

    try {
      const [userSnap, existingDonorSnap] = await Promise.all([
        getDoc(userRef),
        getDoc(donorRef),
      ]);

      const isAdminAccount = checkIsSystemAdminEmail(
        auth.currentUser.email,
        auth.currentUser.emailVerified
      );
      const resolvedRole: UserRole = isAdminAccount ? 'admin' : 'member';

      const rawName = (profileData.displayName || auth.currentUser.displayName || 'BloodHub Member').trim();
      const displayName = (rawName.length >= 2 ? rawName : `${rawName} Member`).slice(0, 100);
      const rawEmail = (profileData.email || auth.currentUser.email || 'member@bloodhub.app').trim();
      const email = (rawEmail.length >= 3 ? rawEmail : 'member@bloodhub.app').slice(0, 120);
      const photoURL = (auth.currentUser.photoURL || '').slice(0, 500);
      const bloodGroup = profileData.bloodGroup || '';
      const phone = (profileData.phone || '').trim().slice(0, 30);
      const whatsapp = (profileData.whatsapp || phone).trim().slice(0, 30);
      const socialLink = (profileData.socialLink || '').trim().slice(0, 250);
      const studentId = (profileData.studentId || '').trim().slice(0, 50);
      const semester = (profileData.semester || 'General').trim().slice(0, 60) || 'General';
      const location = (profileData.location || 'Campus').trim().slice(0, 120) || 'Campus';
      const lastDonation = (profileData.lastDonation || 'First Time').trim().slice(0, 40);
      const medicalNotes = (profileData.medicalNotes || 'None').trim().slice(0, 500);
      const isAvailable = profileData.isAvailable !== undefined ? profileData.isAvailable : true;
      const isPublicListing = profileData.isPublicListing !== undefined ? profileData.isPublicListing : true;

      const batch = writeBatch(db);

      const userFields = {
        displayName,
        email,
        photoURL,
        role: resolvedRole,
        bloodGroup,
        studentId,
        semester,
        phone,
        whatsapp,
        socialLink,
        location,
        lastDonation,
        medicalNotes,
        isAvailable,
        isPublicListing,
        isProfileComplete: true,
        updatedAt: serverTimestamp(),
      };

      if (!userSnap.exists()) {
        batch.set(userRef, {
          uid,
          ...userFields,
          createdAt: serverTimestamp(),
        });
      } else {
        batch.update(userRef, userFields);
      }

      // List or update donor record when bloodGroup and valid phone (>=5 chars) are provided
      if (bloodGroup && phone.length >= 5) {
        const donorMutableFields = {
          fullName: displayName,
          studentId,
          bloodGroup,
          semester,
          phone,
          whatsapp,
          email,
          socialLink,
          location,
          lastDonation,
          medicalNotes,
          isAvailable,
          isPublicListing,
          totalDonations: existingDonorSnap.exists()
            ? Number(existingDonorSnap.data()?.totalDonations) || 1
            : 1,
          updatedAt: serverTimestamp(),
        };

        if (existingDonorSnap.exists()) {
          batch.update(donorRef, donorMutableFields);
        } else {
          batch.set(donorRef, {
            ownerUid: uid,
            ...donorMutableFields,
            createdAt: serverTimestamp(),
          });
        }

        // Sync to optional Google Sheets Registration endpoint on initial completion
        if (!existingDonorSnap.exists() && REGISTRATION_API_URL) {
          fetch(REGISTRATION_API_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              id: `BDR-${uid.slice(0, 8)}`,
              fullName: displayName,
              studentId,
              bloodGroup,
              semester,
              phone,
              whatsapp,
              email,
              socialLink,
              location,
              lastDonation,
              medicalNotes,
              timestamp: new Date().toISOString(),
              isAvailable,
            }),
          }).catch(() => {});
        }
      }

      await batch.commit();

      setUserProfile({
        uid,
        displayName,
        email,
        photoURL,
        role: resolvedRole,
        bloodGroup,
        studentId,
        semester,
        phone,
        whatsapp,
        socialLink,
        location,
        lastDonation,
        medicalNotes,
        isAvailable,
        isPublicListing,
        isProfileComplete: true,
      });
      setFirebaseRole(resolvedRole);
      soundFx.playSuccess();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
    }
  }, []);

  const toggleOwnAvailabilityInFirestore = useCallback(async (nextAvailable: boolean) => {
    if (!auth.currentUser) return;
    const uid = auth.currentUser.uid;
    try {
      const batch = writeBatch(db);
      batch.update(doc(db, 'users', uid), {
        isAvailable: nextAvailable,
        updatedAt: serverTimestamp(),
      });
      const donorSnap = await getDoc(doc(db, 'donors', uid));
      if (donorSnap.exists()) {
        batch.update(doc(db, 'donors', uid), {
          isAvailable: nextAvailable,
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `donors/${uid}`);
    }
  }, []);

  // System Admin Exclusive Donor CRUD
  const adminAddDonor = useCallback(
    async (donor: Omit<Donor, 'id' | 'timestamp'> & { id?: string }): Promise<Donor | null> => {
      if (!auth.currentUser || !isAdmin) return null;
      const safeId = (donor.id || `BDR-2026-${Math.floor(100 + Math.random() * 900)}-${Date.now().toString().slice(-3)}`)
        .replace(/[^a-zA-Z0-9_-]/g, '_')
        .slice(0, 128);
      const path = `donors/${safeId}`;
      try {
        await setDoc(doc(db, 'donors', safeId), {
          ownerUid: auth.currentUser.uid,
          fullName: donor.fullName.trim().slice(0, 100),
          studentId: (donor.studentId || '').trim().slice(0, 50),
          bloodGroup: donor.bloodGroup,
          semester: (donor.semester || 'General').trim().slice(0, 60),
          phone: donor.phone.trim().slice(0, 30),
          whatsapp: (donor.whatsapp || donor.phone).trim().slice(0, 30),
          email: (donor.email || '').trim().slice(0, 120),
          socialLink: (donor.socialLink || '').trim().slice(0, 250),
          location: (donor.location || 'Campus').trim().slice(0, 120),
          lastDonation: (donor.lastDonation || 'First Time').trim().slice(0, 40),
          medicalNotes: (donor.medicalNotes || 'None').trim().slice(0, 500),
          isAvailable: donor.isAvailable,
          isPublicListing: donor.isPublicListing !== undefined ? donor.isPublicListing : true,
          totalDonations: donor.totalDonations || 1,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        // Also persist to linked Google Spreadsheet if configured
        if (REGISTRATION_API_URL) {
          fetch(REGISTRATION_API_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...donor, id: safeId, timestamp: new Date().toISOString() }),
          }).catch(() => {});
        }

        soundFx.playSuccess();
        return {
          ...donor,
          id: safeId,
          ownerUid: auth.currentUser.uid,
          timestamp: new Date().toISOString(),
        };
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
        return null;
      }
    },
    [isAdmin]
  );

  const adminEditDonor = useCallback(
    async (donorId: string, updates: Partial<Donor>, fallbackDonor?: Donor) => {
      if (!auth.currentUser || !isAdmin) return;
      const safeId = donorId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
      const path = `donors/${safeId}`;
      try {
        const donorRef = doc(db, 'donors', safeId);
        const snap = await getDoc(donorRef);
        const merged = { ...fallbackDonor, ...updates };

        const payload = {
          fullName: (merged.fullName || 'Donor').trim().slice(0, 100),
          studentId: (merged.studentId || '').trim().slice(0, 50),
          bloodGroup: (merged.bloodGroup || 'O+') as BloodGroup,
          semester: (merged.semester || 'General').trim().slice(0, 60),
          phone: (merged.phone || '01700000000').trim().slice(0, 30),
          whatsapp: (merged.whatsapp || merged.phone || '').trim().slice(0, 30),
          email: (merged.email || '').trim().slice(0, 120),
          socialLink: (merged.socialLink || '').trim().slice(0, 250),
          location: (merged.location || 'Campus').trim().slice(0, 120),
          lastDonation: (merged.lastDonation || 'First Time').trim().slice(0, 40),
          medicalNotes: (merged.medicalNotes || 'None').trim().slice(0, 500),
          isAvailable: merged.isAvailable !== undefined ? merged.isAvailable : true,
          isPublicListing: merged.isPublicListing !== undefined ? merged.isPublicListing : true,
          totalDonations: Number(merged.totalDonations) || 1,
          updatedAt: serverTimestamp(),
        };

        if (snap.exists()) {
          await updateDoc(donorRef, payload);
        } else {
          await setDoc(donorRef, {
            ...payload,
            ownerUid: auth.currentUser.uid,
            createdAt: serverTimestamp(),
          });
        }
        soundFx.playSuccess();
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [isAdmin]
  );

  const adminDeleteDonor = useCallback(
    async (donorId: string) => {
      if (!auth.currentUser || !isAdmin) return;
      const safeId = donorId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
      const path = `donors/${safeId}`;
      try {
        await deleteDoc(doc(db, 'donors', safeId));
        soundFx.playNotification();
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    },
    [isAdmin]
  );

  const updateInventoryInFirestore = useCallback(
    async (item: InventoryItem) => {
      if (!auth.currentUser || !isAdmin) return;
      const docId = item.bloodGroup.replace('+', '_POS').replace('-', '_NEG');
      const path = `inventory/${docId}`;
      try {
        await setDoc(doc(db, 'inventory', docId), {
          bloodGroup: item.bloodGroup,
          units: item.units,
          capacity: item.capacity,
          criticalThreshold: item.criticalThreshold,
          updatedBy: auth.currentUser.uid,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    },
    [isAdmin]
  );

  const createBloodRequestInFirestore = useCallback(async (req: BloodRequest) => {
    if (!auth.currentUser) return;
    const safeId = req.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
    const path = `blood_requests/${safeId}`;
    try {
      await setDoc(doc(db, 'blood_requests', safeId), {
        ownerUid: auth.currentUser.uid,
        patientName: req.patientName.slice(0, 100),
        hospitalName: req.hospitalName.slice(0, 150),
        bloodGroup: req.bloodGroup,
        unitsNeeded: Math.max(1, Math.min(50, req.unitsNeeded)),
        urgency: req.urgency,
        contactPerson: (req.contactPerson || '').slice(0, 100),
        contactPhone: (req.contactPhone || '').slice(0, 30),
        neededBy: req.neededBy.slice(0, 80),
        status: 'URGENT',
        location: (req.location || 'Hospital').slice(0, 150),
        notes: (req.notes || '').slice(0, 500),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }, []);

  const fulfillBloodRequestInFirestore = useCallback(async (reqId: string) => {
    if (!auth.currentUser) return;
    const path = `blood_requests/${reqId}`;
    try {
      await updateDoc(doc(db, 'blood_requests', reqId), {
        status: 'FULFILLED',
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }, []);

  const adminUpdateRequestStatusInFirestore = useCallback(
    async (reqId: string, status: 'URGENT' | 'IN_PROGRESS' | 'FULFILLED') => {
      if (!auth.currentUser || !isAdmin) return;
      const path = `blood_requests/${reqId}`;
      try {
        await updateDoc(doc(db, 'blood_requests', reqId), {
          status,
          updatedAt: serverTimestamp(),
        });
        soundFx.playSuccess();
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [isAdmin]
  );

  const adminDeleteRequestInFirestore = useCallback(
    async (reqId: string) => {
      if (!auth.currentUser || !isAdmin) return;
      const path = `blood_requests/${reqId}`;
      try {
        await deleteDoc(doc(db, 'blood_requests', reqId));
        soundFx.playNotification();
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    },
    [isAdmin]
  );

  const createNotificationInFirestore = useCallback(async (notif: PushNotification) => {
    if (!auth.currentUser) return;
    const safeId = notif.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
    const path = `notifications/${safeId}`;
    try {
      await setDoc(doc(db, 'notifications', safeId), {
        createdBy: auth.currentUser.uid,
        title: notif.title.slice(0, 120),
        message: notif.message.slice(0, 500),
        ...(notif.bloodGroup ? { bloodGroup: notif.bloodGroup } : {}),
        urgency: notif.urgency,
        isBroadcast: true,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }, []);

  return (
    <FirebaseContext.Provider
      value={{
        user,
        authReady,
        isAdmin,
        firebaseRole,
        userProfile,
        needsOnboarding,
        fcmToken,
        pushEnabled,
        isSigningIn,
        signInWithGoogle,
        logout,
        enablePushAlerts,
        saveOwnProfileToFirestore,
        adminAddDonor,
        adminEditDonor,
        adminDeleteDonor,
        toggleOwnAvailabilityInFirestore,
        updateInventoryInFirestore,
        createBloodRequestInFirestore,
        fulfillBloodRequestInFirestore,
        adminUpdateRequestStatusInFirestore,
        adminDeleteRequestInFirestore,
        createNotificationInFirestore,
        firestoreDonors,
        firestoreRequests,
        firestoreInventory,
        firestoreNotifications,
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
};
