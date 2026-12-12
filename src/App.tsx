import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  BloodGroup,
  BloodRequest,
  Donor,
  InventoryItem,
  PushNotification,
  ThemeMode,
  UIStyleMode,
} from './types';
import { useFirebase } from './contexts/FirebaseContext';
import { FloatingNavbar, AppTab } from './components/FloatingNavbar';
import { FloatingScrollControls } from './components/FloatingScrollControls';
import { ThemeSelectorModal } from './components/ThemeSelectorModal';
import { RoleAuthModal } from './components/RoleAuthModal';
import { DashboardView } from './components/DashboardView';
import { BloodInventoryTracker } from './components/BloodInventoryTracker';
import { RecipientRequestsView } from './components/RecipientRequestsView';
import { ThreeBioCellViewer } from './components/ThreeBioCellViewer';
import { UrgentNotificationBanner } from './components/UrgentNotificationBanner';
import { MyProfileView } from './components/MyProfileView';
import { ProfileOnboardingModal } from './components/ProfileOnboardingModal';
import { AdminDashboardPanel } from './components/AdminDashboardPanel';
import { soundFx } from './utils/audio';
import {
  Droplet,
  Users,
  Activity,
  Layers,
  Sparkles,
  ChevronRight,
  LogIn,
  BellRing,
  UserCircle2,
  ShieldCheck,
} from 'lucide-react';

const DASHBOARD_API_URL = import.meta.env.VITE_SHEETS_DASHBOARD_URL || '';

const EMERGENCY_HOTLINE = import.meta.env.VITE_EMERGENCY_HOTLINE || '+8801XXXXXXXXX';

const INITIAL_DONORS: Donor[] = [
  {
    id: 'BDR-2026-001',
    fullName: 'Rahim Uddin',
    studentId: '2026-101',
    bloodGroup: 'A+',
    semester: '6th Semester',
    phone: '01712345678',
    whatsapp: '01712345678',
    email: 'rahim.u@gmail.com',
    socialLink: 'https://m.me/rahim.uddin',
    location: 'Dhaka, Mirpur',
    lastDonation: '2026-08-14',
    medicalNotes: 'Fit & cleared, regular donor',
    timestamp: '2026-11-01T10:30:00Z',
    isAvailable: true,
    totalDonations: 4,
  },
  {
    id: 'BDR-2026-002',
    fullName: 'Nusrat Jahan',
    studentId: '2026-204',
    bloodGroup: 'O+',
    semester: '4th Semester',
    phone: '01887654321',
    whatsapp: '01887654321',
    email: 'nusrat.j@gmail.com',
    socialLink: 'https://m.me/nusrat.jahan',
    location: 'Chittagong Central',
    lastDonation: '2026-09-02',
    medicalNotes: 'None',
    timestamp: '2026-11-02T14:15:00Z',
    isAvailable: true,
    totalDonations: 2,
  },
  {
    id: 'BDR-2026-003',
    fullName: 'Sajid Islam',
    studentId: '2026-309',
    bloodGroup: 'AB-',
    semester: '7th Semester',
    phone: '01599887766',
    whatsapp: '01599887766',
    email: 'sajid.i@gmail.com',
    location: 'Dhaka, Dhanmondi',
    lastDonation: '2026-07-20',
    medicalNotes: 'Rare blood donor volunteer',
    timestamp: '2026-11-03T09:45:00Z',
    isAvailable: true,
    totalDonations: 5,
  },
  {
    id: 'BDR-2026-004',
    fullName: 'Farhana Akter',
    studentId: '2026-402',
    bloodGroup: 'B+',
    semester: '5th Semester',
    phone: '01911223344',
    whatsapp: '01911223344',
    email: 'farhana.a@gmail.com',
    location: 'Sylhet Sadar',
    lastDonation: '2026-10-10',
    medicalNotes: 'Resting interval until Jan 2027',
    timestamp: '2026-11-04T12:00:00Z',
    isAvailable: false,
    totalDonations: 3,
  },
  {
    id: 'BDR-2026-005',
    fullName: 'Tanvir Hossain',
    studentId: '2026-512',
    bloodGroup: 'O-',
    semester: '8th Semester',
    phone: '01633445566',
    whatsapp: '01633445566',
    email: 'tanvir.h@gmail.com',
    socialLink: '@tanvir_donor',
    location: 'Rajshahi University Zone',
    lastDonation: '2026-06-15',
    medicalNotes: 'Universal donor on standby',
    timestamp: '2026-11-05T08:20:00Z',
    isAvailable: true,
    totalDonations: 6,
  },
];

const INITIAL_REQUESTS: BloodRequest[] = [
  {
    id: 'REQ-91021',
    patientName: 'Kazi Mostafa',
    hospitalName: 'Dhaka Medical College & Hospital',
    bloodGroup: 'O-',
    unitsNeeded: 3,
    urgency: 'CRITICAL',
    contactPerson: 'Dr. Sharmin Akter',
    contactPhone: '01722334455',
    neededBy: 'Immediate Trauma Surgery',
    status: 'URGENT',
    timestamp: '10 mins ago',
    location: 'Dhaka Medical ICU Ward 4',
    notes: 'Emergency vascular repair surgery required urgently.',
  },
  {
    id: 'REQ-91022',
    patientName: 'Ayesha Siddiqua',
    hospitalName: 'Square Hospital, Panthapath',
    bloodGroup: 'A+',
    unitsNeeded: 2,
    urgency: 'HIGH',
    contactPerson: 'Rafiqul Islam (Brother)',
    contactPhone: '01899112233',
    neededBy: 'Within 4 Hours',
    status: 'URGENT',
    timestamp: '45 mins ago',
    location: 'Square Hospital Cabin 512',
    notes: 'Cesarean delivery with maternal thrombocytopenia.',
  },
  {
    id: 'REQ-91023',
    patientName: 'Mehedi Hasan',
    hospitalName: 'Combined Military Hospital (CMH)',
    bloodGroup: 'B+',
    unitsNeeded: 1,
    urgency: 'STANDARD',
    contactPerson: 'Sgt. M. Alam',
    contactPhone: '01711002288',
    neededBy: 'Tomorrow 9:00 AM',
    status: 'IN_PROGRESS',
    timestamp: '2 hours ago',
    location: 'CMH Orthopedic Dept',
    notes: 'Elective femur fracture fixation surgery.',
  },
];

const INITIAL_INVENTORY: Record<BloodGroup, InventoryItem> = {
  'O-': { bloodGroup: 'O-', units: 4, capacity: 40, criticalThreshold: 6, lastUpdated: '10m ago' },
  'O+': { bloodGroup: 'O+', units: 28, capacity: 80, criticalThreshold: 10, lastUpdated: '5m ago' },
  'A-': { bloodGroup: 'A-', units: 6, capacity: 40, criticalThreshold: 5, lastUpdated: '15m ago' },
  'A+': { bloodGroup: 'A+', units: 32, capacity: 70, criticalThreshold: 8, lastUpdated: '2m ago' },
  'B-': { bloodGroup: 'B-', units: 5, capacity: 40, criticalThreshold: 5, lastUpdated: '12m ago' },
  'B+': { bloodGroup: 'B+', units: 24, capacity: 70, criticalThreshold: 8, lastUpdated: '4m ago' },
  'AB-': { bloodGroup: 'AB-', units: 3, capacity: 30, criticalThreshold: 4, lastUpdated: '25m ago' },
  'AB+': { bloodGroup: 'AB+', units: 14, capacity: 50, criticalThreshold: 6, lastUpdated: '8m ago' },
};

export default function App() {
  const {
    user,
    isAdmin,
    signInWithGoogle,
    pushEnabled,
    enablePushAlerts,
    firestoreDonors,
    firestoreRequests,
    firestoreInventory,
    firestoreNotifications,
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
  } = useFirebase();

  const [theme, setTheme] = useState<ThemeMode>(() => {
    return (
      (localStorage.getItem('bloodhub_theme') as ThemeMode) ||
      (import.meta.env.VITE_DEFAULT_THEME as ThemeMode) ||
      'dark-red'
    );
  });

  const [uiStyle, setUiStyle] = useState<UIStyleMode>(() => {
    return (localStorage.getItem('bloodhub_ui_style') as UIStyleMode) || 'claymorphism';
  });

  const [activeTab, setActiveTab] = useState<AppTab>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [isThemeModalOpen, setIsThemeModalOpen] = useState(false);
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);

  const [sheetDonors, setSheetDonors] = useState<Donor[]>(INITIAL_DONORS);
  const [deletedDonorIds, setDeletedDonorIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('bloodhub_deleted_donors');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [localRequests, setLocalRequests] = useState<BloodRequest[]>(INITIAL_REQUESTS);
  const [deletedRequestIds, setDeletedRequestIds] = useState<string[]>([]);
  const [localInventory, setLocalInventory] =
    useState<Record<BloodGroup, InventoryItem>>(INITIAL_INVENTORY);
  const [localNotifications, setLocalNotifications] = useState<PushNotification[]>([
    {
      id: 'notif-1',
      title: 'Emergency Blood Need',
      message: 'Trauma ICU urgently requires O- blood units for patient Kazi Mostafa.',
      bloodGroup: 'O-',
      urgency: 'CRITICAL',
      timestamp: 'Just now',
      isRead: false,
    },
  ]);
  const [dismissedNotifs, setDismissedNotifs] = useState<Record<string, boolean>>({});
  const [isLoadingDonors, setIsLoadingDonors] = useState(false);

  // Redirect away from admin tab if signed out or non-admin
  useEffect(() => {
    if (activeTab === 'admin' && !isAdmin) {
      setActiveTab('dashboard');
    }
  }, [activeTab, isAdmin]);

  // Apply theme to document element
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    if (theme === 'black') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('bloodhub_theme', theme);
  }, [theme]);

  // Apply UI design style to document element
  useEffect(() => {
    document.documentElement.setAttribute('data-ui', uiStyle);
    localStorage.setItem('bloodhub_ui_style', uiStyle);
  }, [uiStyle]);

  // Merge Google Sheets donors + Firestore cloud donors (filtering out deleted IDs)
  const mergedDonors = useMemo(() => {
    const map = new Map<string, Donor>();
    sheetDonors.forEach((d) => map.set(d.id, d));
    firestoreDonors.forEach((d) => map.set(d.id, d));
    deletedDonorIds.forEach((id) => map.delete(id));
    return Array.from(map.values());
  }, [sheetDonors, firestoreDonors, deletedDonorIds]);

  const mergedRequests = useMemo(() => {
    const map = new Map<string, BloodRequest>();
    localRequests.forEach((r) => map.set(r.id, r));
    firestoreRequests.forEach((r) => map.set(r.id, r));
    deletedRequestIds.forEach((id) => map.delete(id));
    return Array.from(map.values());
  }, [localRequests, firestoreRequests, deletedRequestIds]);

  const mergedInventory = useMemo(() => {
    return firestoreInventory ? { ...localInventory, ...firestoreInventory } : localInventory;
  }, [localInventory, firestoreInventory]);

  const mergedNotifications = useMemo(() => {
    const map = new Map<string, PushNotification>();
    localNotifications.forEach((n) => map.set(n.id, n));
    firestoreNotifications.forEach((n) => map.set(n.id, n));
    return Array.from(map.values()).map((n) => ({
      ...n,
      isRead: n.isRead || Boolean(dismissedNotifs[n.id]),
    }));
  }, [localNotifications, firestoreNotifications, dismissedNotifs]);

  // Fetch donors from optional Google Apps Script Dashboard URL
  const fetchDonorsFromScript = useCallback(async () => {
    if (!DASHBOARD_API_URL) return;
    setIsLoadingDonors(true);
    try {
      const res = await fetch(DASHBOARD_API_URL);
      const text = await res.text();
      let data: unknown = null;

      if (text.trim().startsWith('[') || text.trim().startsWith('{')) {
        data = JSON.parse(text);
      }

      if (Array.isArray(data) && data.length > 0) {
        const parsed: Donor[] = data.map((item: Record<string, unknown>, idx: number) => ({
          id: String(item.regId || item['Registration ID'] || item.id || `DONOR-${idx + 1}`),
          fullName: String(item.fullName || item['Full Name'] || item.name || 'Anonymous Donor'),
          studentId: String(item.studentId || item['Student ID'] || item.student_id || ''),
          bloodGroup: (item.bloodGroup || item['Blood Group'] || item.blood_group || 'O+') as BloodGroup,
          semester: String(item.semester || item['Semester'] || 'General'),
          phone: String(item.phone || item['Phone'] || item.mobile || '017XXXXXXXX'),
          whatsapp: String(item.whatsapp || item['WhatsApp'] || item.phone || ''),
          email: String(item.email || item['Email'] || ''),
          socialLink: String(item.socialLink || item['Social Media'] || item.social || ''),
          location: String(item.location || item['Location'] || item.address || 'Campus'),
          lastDonation: String(item.lastDonation || item['Last Donation'] || '2026-08-01'),
          medicalNotes: String(item.medicalNotes || item['Notes'] || 'None'),
          timestamp: String(item.timestamp || new Date().toISOString()),
          isAvailable: true,
          totalDonations: Number(item.totalDonations) || 1,
        }));

        setSheetDonors(parsed);
      }
    } catch (err) {
      console.warn('Google Script fetch fallback active:', err);
    } finally {
      setIsLoadingDonors(false);
    }
  }, []);

  useEffect(() => {
    fetchDonorsFromScript();
  }, [fetchDonorsFromScript]);

  // Theme Cycling: Dark Red -> Black -> Classic Green -> Light Aqua -> Brown -> Light Yellow -> Dark Red
  const handleThemeCycle = () => {
    const sequence: ThemeMode[] = [
      'dark-red',
      'black',
      'classic-green',
      'light-aqua',
      'brown',
      'light-yellow',
    ];
    const currentIndex = sequence.indexOf(theme);
    const nextIndex = (currentIndex + 1) % sequence.length;
    setTheme(sequence[nextIndex]);
    soundFx.playNotification();
  };

  // Quick 2-Way Toggle: Dark Red <-> Light Yellow (White Cream)
  const handleQuickToggleCreamRed = () => {
    setTheme(theme === 'dark-red' ? 'light-yellow' : 'dark-red');
    soundFx.playNotification();
  };

  // UI Style Cycling: Glass -> Liquid -> Clay -> Brutal -> Comic -> Terminal -> Glass
  const handleUIStyleCycle = () => {
    const sequence: UIStyleMode[] = [
      'glassmorphism',
      'liquid',
      'claymorphism',
      'brutalism',
      'comic',
      'terminal',
    ];
    const currentIndex = sequence.indexOf(uiStyle);
    const nextIndex = (currentIndex + 1) % sequence.length;
    setUiStyle(sequence[nextIndex]);
    soundFx.playNotification();
  };

  // System Admin Donor CRUD handlers
  const handleAdminAddDonor = async (donorData: Omit<Donor, 'id' | 'timestamp'>) => {
    if (!isAdmin) return;
    const created = await adminAddDonor(donorData);
    if (created) {
      setLocalNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          title: 'Admin Added Donor',
          message: `${created.fullName} (${created.bloodGroup}) added to BloodHub directory.`,
          bloodGroup: created.bloodGroup,
          urgency: 'INFO',
          timestamp: 'Just now',
          isRead: false,
        },
        ...prev,
      ]);
    }
  };

  const handleAdminEditDonor = async (
    donorId: string,
    updates: Partial<Donor>,
    fallbackDonor?: Donor
  ) => {
    if (!isAdmin) return;
    setSheetDonors((prev) =>
      prev.map((d) => (d.id === donorId ? { ...d, ...updates } : d))
    );
    await adminEditDonor(donorId, updates, fallbackDonor);
  };

  const handleAdminDeleteDonor = async (donorId: string) => {
    if (!isAdmin) return;
    setDeletedDonorIds((prev) => {
      const next = Array.from(new Set([...prev, donorId]));
      localStorage.setItem('bloodhub_deleted_donors', JSON.stringify(next));
      return next;
    });
    if (firestoreDonors.some((d) => d.id === donorId)) {
      await adminDeleteDonor(donorId);
    }
  };

  const handleUpdateInventory = (bloodGroup: BloodGroup, delta: number) => {
    if (!isAdmin) return;
    const current = mergedInventory[bloodGroup];
    if (!current) return;
    const updatedItem: InventoryItem = {
      ...current,
      units: Math.max(0, Math.min(current.capacity, current.units + delta)),
      lastUpdated: 'Just now',
    };
    setLocalInventory((prev) => ({ ...prev, [bloodGroup]: updatedItem }));
    if (user) {
      updateInventoryInFirestore(updatedItem).catch(console.error);
    }
  };

  const handleBroadcastAlert = (bloodGroup: BloodGroup, patientName = 'Emergency Patient') => {
    soundFx.playEmergency();
    const newAlert: PushNotification = {
      id: `alert-${Date.now()}`,
      title: `URGENT: ${bloodGroup} Needed`,
      message: `Critical blood request for ${patientName}. Matching ${bloodGroup} donors urged to report immediately!`,
      bloodGroup,
      urgency: 'CRITICAL',
      timestamp: 'Immediate',
      isRead: false,
    };
    setLocalNotifications((prev) => [newAlert, ...prev]);
    if (user) {
      createNotificationInFirestore(newAlert).catch(console.error);
    }
  };

  const handleAddRequest = (req: BloodRequest) => {
    setLocalRequests((prev) => [req, ...prev]);
    if (user) {
      createBloodRequestInFirestore(req).catch(console.error);
    }
  };

  const handleFulfillRequest = (reqId: string) => {
    setLocalRequests((prev) =>
      prev.map((r) => (r.id === reqId ? { ...r, status: 'FULFILLED' } : r))
    );
    if (user && firestoreRequests.some((r) => r.id === reqId)) {
      fulfillBloodRequestInFirestore(reqId).catch(console.error);
    }
    soundFx.playSuccess();
  };

  const handleAdminUpdateRequestStatus = (
    reqId: string,
    status: 'URGENT' | 'IN_PROGRESS' | 'FULFILLED'
  ) => {
    if (!isAdmin) return;
    setLocalRequests((prev) => prev.map((r) => (r.id === reqId ? { ...r, status } : r)));
    if (firestoreRequests.some((r) => r.id === reqId)) {
      adminUpdateRequestStatusInFirestore(reqId, status).catch(console.error);
    }
  };

  const handleDeleteRequest = (reqId: string) => {
    if (!isAdmin) return;
    setDeletedRequestIds((prev) => [...prev, reqId]);
    if (firestoreRequests.some((r) => r.id === reqId)) {
      adminDeleteRequestInFirestore(reqId).catch(console.error);
    }
  };

  return (
    <div className="min-h-screen relative flex flex-col justify-between overflow-x-hidden">
      {/* Floating Fluid Navbar Island */}
      <FloatingNavbar
        currentTheme={theme}
        onThemeCycle={handleThemeCycle}
        currentUIStyle={uiStyle}
        onUIStyleCycle={handleUIStyleCycle}
        onOpenThemeModal={() => setIsThemeModalOpen(true)}
        onQuickToggleCreamRed={handleQuickToggleCreamRed}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenAccountModal={() => setIsAccountModalOpen(true)}
      />

      {/* Push Urgent Alert Banner */}
      <UrgentNotificationBanner
        notifications={mergedNotifications}
        onDismiss={(id) => setDismissedNotifs((prev) => ({ ...prev, [id]: true }))}
        onViewRequest={() => setActiveTab('recipients')}
      />

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-24 sm:pt-28 pb-16 relative z-10 space-y-7">
        {/* Account & Role Status Strip */}
        <section className="clay-brutal-card p-3.5 sm:p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[var(--accent-color)] text-[var(--accent-text)] border-2 border-[var(--brutal-border)] flex items-center justify-center shrink-0">
              {isAdmin ? <ShieldCheck className="w-4 h-4" /> : <Droplet className="w-4 h-4" />}
            </div>
            <div>
              <p className="text-xs font-extrabold text-[var(--text-primary)]">
                {user
                  ? isAdmin
                    ? `System Admin Active (${user.email})`
                    : `Verified Member · ${user.displayName || user.email}`
                  : 'BloodHub Directory · Sign In Required for Personal Profile & Direct Contact'}
              </p>
              <p className="text-[11px] font-semibold text-[var(--text-muted)]">
                {user
                  ? isAdmin
                    ? 'Full Add, Edit & Delete access enabled across Donors, Stock & Requests'
                    : 'Tap any donor phone number to call, or send auto-messages via WhatsApp, Gmail & Social'
                  : 'Google Auth protects personal profiles and prevents unauthorized donor edits'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            <button
              onClick={() => enablePushAlerts()}
              className={`clay-brutal-btn px-3 py-1.5 text-xs font-extrabold flex items-center gap-1.5 ${
                pushEnabled
                  ? 'bg-[#10b981] text-white'
                  : 'bg-[var(--clay-surface-alt)] text-[var(--text-primary)]'
              }`}
            >
              <BellRing className="w-3.5 h-3.5" />
              <span>{pushEnabled ? 'Push Active' : 'Enable Push'}</span>
            </button>

            {user ? (
              <button
                onClick={() => setActiveTab('profile')}
                className="clay-brutal-btn px-3 py-1.5 bg-[var(--clay-surface-alt)] text-[var(--text-primary)] text-xs font-extrabold flex items-center gap-1.5"
              >
                <UserCircle2 className="w-3.5 h-3.5" />
                <span>My Profile</span>
              </button>
            ) : (
              <button
                onClick={signInWithGoogle}
                className="clay-brutal-btn px-3.5 py-1.5 bg-[var(--accent-color)] text-[var(--accent-text)] text-xs font-extrabold flex items-center gap-1.5"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>
            )}
          </div>
        </section>

        {/* Navigation Tabs Bar */}
        <section className="flex items-center justify-between border-b-[3px] border-[var(--brutal-border)] pb-4">
          <div className="flex items-center space-x-2 overflow-x-auto pb-1 max-w-full">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`clay-brutal-btn px-3.5 py-2 text-xs font-extrabold whitespace-nowrap flex items-center gap-1.5 ${
                activeTab === 'dashboard'
                  ? 'bg-[var(--accent-color)] text-[var(--accent-text)]'
                  : 'bg-[var(--clay-surface)] text-[var(--text-primary)]'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Donors Directory</span>
            </button>

            <button
              onClick={() => setActiveTab('inventory')}
              className={`clay-brutal-btn px-3.5 py-2 text-xs font-extrabold whitespace-nowrap flex items-center gap-1.5 ${
                activeTab === 'inventory'
                  ? 'bg-[var(--accent-color)] text-[var(--accent-text)]'
                  : 'bg-[var(--clay-surface)] text-[var(--text-primary)]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Blood Inventory</span>
            </button>

            <button
              onClick={() => setActiveTab('recipients')}
              className={`clay-brutal-btn px-3.5 py-2 text-xs font-extrabold whitespace-nowrap flex items-center gap-1.5 ${
                activeTab === 'recipients'
                  ? 'bg-[var(--accent-color)] text-[var(--accent-text)]'
                  : 'bg-[var(--clay-surface)] text-[var(--text-primary)]'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Recipients &amp; Urgent</span>
            </button>

            <button
              onClick={() => setActiveTab('bio3d')}
              className={`clay-brutal-btn px-3.5 py-2 text-xs font-extrabold whitespace-nowrap flex items-center gap-1.5 ${
                activeTab === 'bio3d'
                  ? 'bg-[var(--accent-color)] text-[var(--accent-text)]'
                  : 'bg-[var(--clay-surface)] text-[var(--text-primary)]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>3D Bio-Cell</span>
            </button>

            <button
              onClick={() => setActiveTab('profile')}
              className={`clay-brutal-btn px-3.5 py-2 text-xs font-extrabold whitespace-nowrap flex items-center gap-1.5 ${
                activeTab === 'profile'
                  ? 'bg-[var(--accent-color)] text-[var(--accent-text)]'
                  : 'bg-[var(--clay-surface)] text-[var(--text-primary)]'
              }`}
            >
              <UserCircle2 className="w-3.5 h-3.5" />
              <span>My Profile</span>
            </button>

            {isAdmin && (
              <button
                onClick={() => setActiveTab('admin')}
                className={`clay-brutal-btn px-3.5 py-2 text-xs font-extrabold whitespace-nowrap flex items-center gap-1.5 ${
                  activeTab === 'admin'
                    ? 'bg-[#dc2626] text-white'
                    : 'bg-[var(--clay-surface)] text-[#dc2626]'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Admin Panel</span>
              </button>
            )}
          </div>

          <div className="hidden sm:flex items-center text-xs font-extrabold text-[var(--text-muted)] gap-1.5">
            <button
              onClick={() => setIsThemeModalOpen(true)}
              className="text-[var(--text-primary)] capitalize hover:text-[var(--accent-color)] transition cursor-pointer"
              title="Open Appearance & UI Style Studio"
            >
              {uiStyle} · {theme.replace('-', ' ')}
            </button>
          </div>
        </section>

        {/* Tab 1: Live Donors Directory */}
        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            <DashboardView
              donors={mergedDonors}
              isLoading={isLoadingDonors}
              onRefresh={fetchDonorsFromScript}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onOpenProfile={() => setActiveTab('profile')}
              onAdminAddDonor={handleAdminAddDonor}
              onAdminEditDonor={handleAdminEditDonor}
              onAdminDeleteDonor={handleAdminDeleteDonor}
              onToggleOwnAvailability={(next) =>
                toggleOwnAvailabilityInFirestore(next).catch(console.error)
              }
            />

            {/* 3D Bio-Cell Teaser */}
            <div className="clay-brutal-card p-6 flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="space-y-1 text-center md:text-left">
                <div className="clay-brutal-badge inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-[var(--clay-surface-alt)] text-[11px] font-extrabold uppercase tracking-wider text-[var(--text-primary)]">
                  <Sparkles className="w-3.5 h-3.5 text-[var(--accent-color)]" />
                  <span>Hematology 3D Visualizer</span>
                </div>
                <h4 className="text-lg font-extrabold text-[var(--text-primary)]">
                  Inspect Red Blood Cells &amp; Hemoglobin in 3D
                </h4>
                <p className="text-xs text-[var(--text-secondary)] font-medium max-w-xl">
                  Explore biconcave erythrocytes, hemoglobin tetramer subunits, and leukocyte receptors with studio PBR lighting.
                </p>
              </div>
              <button
                onClick={() => setActiveTab('bio3d')}
                className="clay-brutal-btn px-5 py-2.5 bg-[var(--accent-color)] text-[var(--accent-text)] text-xs font-extrabold flex items-center gap-1.5 shrink-0"
              >
                <span>Launch 3D Viewport</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Tab 2: Blood Bank Inventory */}
        {activeTab === 'inventory' && (
          <BloodInventoryTracker
            inventory={mergedInventory}
            onUpdateInventory={handleUpdateInventory}
            isAdmin={isAdmin}
            onEmergencyBroadcast={handleBroadcastAlert}
          />
        )}

        {/* Tab 3: Recipients & Urgent Blood Needs */}
        {activeTab === 'recipients' && (
          <RecipientRequestsView
            requests={mergedRequests}
            donors={mergedDonors}
            onAddRequest={handleAddRequest}
            onFulfillRequest={handleFulfillRequest}
            onDeleteRequest={handleDeleteRequest}
            onBroadcastAlert={handleBroadcastAlert}
          />
        )}

        {/* Tab 4: Procedural 3D Bio-Cell Viewer */}
        {activeTab === 'bio3d' && (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h3 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
                3D Hematology &amp; Cellular Bio-Viewer
              </h3>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] font-medium max-w-lg mx-auto">
                Real-time procedural rendering with ACESFilmic tone mapping, studio reflections, and collapsible HUD controls.
              </p>
            </div>
            <ThreeBioCellViewer theme={theme} />
          </div>
        )}

        {/* Tab 5: Individual User Profile */}
        {activeTab === 'profile' && <MyProfileView />}

        {/* Tab 6: System Admin Exclusive Control Center */}
        {activeTab === 'admin' && isAdmin && (
          <AdminDashboardPanel
            donors={mergedDonors}
            inventory={mergedInventory}
            requests={mergedRequests}
            onAddDonor={handleAdminAddDonor}
            onEditDonor={handleAdminEditDonor}
            onDeleteDonor={handleAdminDeleteDonor}
            onUpdateInventory={handleUpdateInventory}
            onUpdateRequestStatus={handleAdminUpdateRequestStatus}
            onDeleteRequest={handleDeleteRequest}
            onBroadcastAlert={handleBroadcastAlert}
          />
        )}
      </main>

      {/* Auto-Onboarding Modal on First Google Sign-In */}
      <ProfileOnboardingModal />

      {/* Floating Scroll Controls */}
      <FloatingScrollControls />

      {/* Theme & UI Style Selection Modal */}
      <ThemeSelectorModal
        isOpen={isThemeModalOpen}
        onClose={() => setIsThemeModalOpen(false)}
        currentTheme={theme}
        onSelectTheme={setTheme}
        currentUIStyle={uiStyle}
        onSelectUIStyle={setUiStyle}
      />

      {/* Verified Account & Access Status Modal */}
      <RoleAuthModal
        isOpen={isAccountModalOpen}
        onClose={() => setIsAccountModalOpen(false)}
        onOpenProfile={() => setActiveTab('profile')}
        onOpenAdminPanel={() => setActiveTab('admin')}
      />

      {/* Clay-Brutalist Footer */}
      <footer className="bg-[var(--clay-surface)] border-t-[3px] border-[var(--brutal-border)] py-6 px-4 text-center text-xs text-[var(--text-secondary)] relative z-10">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-3 font-bold">
          <div className="flex items-center space-x-2">
            <Droplet className="w-4 h-4 text-[var(--accent-color)]" />
            <span className="font-extrabold text-[var(--text-primary)]">BloodHub</span>
            <span>· Campus Blood Bank</span>
          </div>

          <div className="flex items-center space-x-4 text-[11px]">
            <button onClick={() => setActiveTab('profile')} className="hover:underline">
              My Profile
            </button>
            <button onClick={() => setActiveTab('inventory')} className="hover:underline">
              Blood Inventory
            </button>
            <button onClick={() => setIsThemeModalOpen(true)} className="hover:underline">
              Theme Switcher
            </button>
            <a href={`tel:${EMERGENCY_HOTLINE}`} className="text-[var(--accent-color)] font-extrabold hover:underline">
              Emergency: {EMERGENCY_HOTLINE}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
