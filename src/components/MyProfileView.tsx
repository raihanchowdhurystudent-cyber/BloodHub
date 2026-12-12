import React, { useState, useEffect } from 'react';
import { BloodGroup } from '../types';
import { useFirebase } from '../contexts/FirebaseContext';
import {
  User,
  Droplet,
  Phone,
  Mail,
  MapPin,
  IdCard,
  BookOpen,
  Globe,
  Calendar,
  FileText,
  Save,
  ShieldCheck,
  CheckCircle2,
  LogIn,
  Share2,
  Check,
  HeartPulse,
  AlertTriangle,
} from 'lucide-react';

const BLOOD_GROUPS: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export const MyProfileView: React.FC = () => {
  const {
    user,
    isAdmin,
    userProfile,
    signInWithGoogle,
    saveOwnProfileToFirestore,
    toggleOwnAvailabilityInFirestore,
  } = useFirebase();

  const [formData, setFormData] = useState({
    displayName: '',
    studentId: '',
    bloodGroup: 'O+' as BloodGroup,
    semester: 'General',
    phone: '',
    whatsapp: '',
    socialLink: '',
    location: '',
    lastDonation: '',
    medicalNotes: '',
    isAvailable: true,
    isPublicListing: true,
  });

  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedPass, setCopiedPass] = useState(false);

  useEffect(() => {
    if (userProfile) {
      setFormData({
        displayName: userProfile.displayName || user?.displayName || '',
        studentId: userProfile.studentId || '',
        bloodGroup: (userProfile.bloodGroup || 'O+') as BloodGroup,
        semester: userProfile.semester || 'General',
        phone: userProfile.phone || '',
        whatsapp: userProfile.whatsapp || '',
        socialLink: userProfile.socialLink || '',
        location: userProfile.location || '',
        lastDonation: userProfile.lastDonation || '',
        medicalNotes: userProfile.medicalNotes || '',
        isAvailable: userProfile.isAvailable ?? true,
        isPublicListing: userProfile.isPublicListing ?? true,
      });
    }
  }, [userProfile, user]);

  if (!user) {
    return (
      <section className="clay-brutal-card p-8 sm:p-10 text-center max-w-lg mx-auto space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-[var(--accent-color)] text-[var(--accent-text)] border-[2.5px] border-[var(--brutal-border)] shadow-[3px_3px_0px_var(--brutal-shadow)] flex items-center justify-center mx-auto">
          <User className="w-7 h-7" />
        </div>
        <h3 className="text-xl font-extrabold text-[var(--text-primary)]">
          Sign In to Access Your Personal Profile
        </h3>
        <p className="text-xs sm:text-sm text-[var(--text-secondary)] font-medium">
          Every member has their own personal BloodHub profile to store blood group, direct contact details, and donation availability.
        </p>
        <button
          onClick={signInWithGoogle}
          className="clay-brutal-btn px-6 py-3 bg-[var(--accent-color)] text-[var(--accent-text)] font-extrabold text-sm inline-flex items-center gap-2"
        >
          <LogIn className="w-4 h-4" />
          <span>Sign In with Google</span>
        </button>
      </section>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSavedToast(false);

    if (formData.displayName.trim().length < 2) {
      setErrorMsg('Full Name must be at least 2 characters.');
      return;
    }
    if (formData.phone.trim().length < 5) {
      setErrorMsg('Phone number must be at least 5 characters.');
      return;
    }
    if (!formData.location.trim()) {
      setErrorMsg('Please enter your location.');
      return;
    }

    setSaving(true);
    try {
      await saveOwnProfileToFirestore({
        ...formData,
        email: user.email || '',
        isProfileComplete: true,
      });
      setSavedToast(true);
      setTimeout(() => setSavedToast(false), 3500);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to save profile.';
      setErrorMsg(
        msg.includes('permission') || msg.includes('PERMISSION_DENIED')
          ? 'Could not save your profile due to permissions. Please refresh and sign in again.'
          : 'Could not save your profile right now. Please verify all fields and try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  const copyPersonalPass = () => {
    const pass = `[BloodHub Member Pass]\nName: ${formData.displayName}\nBlood Group: ${formData.bloodGroup}\nPhone: ${formData.phone}\nGmail: ${user.email}\nLocation: ${formData.location}`;
    navigator.clipboard.writeText(pass);
    setCopiedPass(true);
    setTimeout(() => setCopiedPass(false), 2000);
  };

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Personal Identity Card & Pass */}
      <div className="lg:col-span-4 space-y-5">
        <div className="clay-brutal-card p-6 space-y-4">
          <div className="flex items-center gap-3.5">
            {user.photoURL ? (
              <img
                src={user.photoURL}
                alt={formData.displayName}
                className="w-14 h-14 rounded-2xl border-[2.5px] border-[var(--brutal-border)] object-cover"
              />
            ) : (
              <div className="w-14 h-14 rounded-2xl bg-[var(--accent-color)] text-[var(--accent-text)] border-[2.5px] border-[var(--brutal-border)] flex items-center justify-center font-black text-xl">
                {(formData.displayName || 'U').charAt(0).toUpperCase()}
              </div>
            )}

            <div className="min-w-0">
              <h3 className="font-extrabold text-base text-[var(--text-primary)] truncate">
                {formData.displayName || user.displayName}
              </h3>
              <p className="text-[11px] font-mono text-[var(--text-muted)] truncate">{user.email}</p>
              <span
                className={`clay-brutal-badge inline-flex items-center gap-1 mt-1.5 px-2.5 py-0.5 text-[10px] font-black uppercase ${
                  isAdmin ? 'bg-[#dc2626] text-white' : 'bg-[#10b981] text-white'
                }`}
              >
                <ShieldCheck className="w-3 h-3" />
                <span>{isAdmin ? 'System Admin' : 'Verified Member'}</span>
              </span>
            </div>
          </div>

          <div className="clay-brutal-subcard p-4 space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[var(--text-muted)]">Blood Group</span>
              <span className="clay-brutal-badge px-2.5 py-0.5 bg-[#ef4444] text-white font-black">
                {formData.bloodGroup || '--'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-bold text-[var(--text-muted)]">Location</span>
              <span className="font-extrabold text-[var(--text-primary)] truncate max-w-[160px]">
                {formData.location || 'Not set'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-bold text-[var(--text-muted)]">Phone</span>
              <span className="font-mono font-bold text-[var(--text-primary)]">
                {formData.phone || 'Not set'}
              </span>
            </div>
          </div>

          <div className="space-y-2 pt-1">
            <button
              type="button"
              onClick={() => {
                const next = !formData.isAvailable;
                setFormData({ ...formData, isAvailable: next });
                toggleOwnAvailabilityInFirestore(next).catch((err) => {
                  console.error(err);
                  setErrorMsg('Could not update availability status.');
                });
              }}
              className={`clay-brutal-btn w-full py-2.5 text-xs font-black uppercase ${
                formData.isAvailable
                  ? 'bg-[#10b981] text-white'
                  : 'bg-[#f59e0b] text-[#18181b]'
              }`}
            >
              {formData.isAvailable ? 'Status: Ready to Donate' : 'Status: Resting / Unavailable'}
            </button>

            <button
              type="button"
              onClick={copyPersonalPass}
              className="clay-brutal-btn w-full py-2.5 bg-[var(--clay-surface-alt)] text-[var(--text-primary)] text-xs font-extrabold flex items-center justify-center gap-1.5"
            >
              {copiedPass ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Share2 className="w-3.5 h-3.5" />}
              <span>{copiedPass ? 'Member Pass Copied!' : 'Copy My Member Pass'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Right: Editable Personal Details Form */}
      <div className="lg:col-span-8">
        <div className="clay-brutal-card p-6 sm:p-7">
          <div className="flex items-center justify-between pb-4 border-b-[2.5px] border-[var(--brutal-border)] mb-5">
            <div>
              <h3 className="text-lg font-extrabold text-[var(--text-primary)] flex items-center gap-2">
                <HeartPulse className="w-5 h-5 text-[var(--accent-color)]" />
                <span>My Personal Information &amp; Donor Listing</span>
              </h3>
              <p className="text-xs text-[var(--text-muted)] font-semibold mt-0.5">
                Update your own profile details. Verified members can reach you via phone, WhatsApp, Gmail, or social link.
              </p>
            </div>
            {savedToast && (
              <span className="clay-brutal-badge px-3 py-1 bg-emerald-500 text-white text-xs font-extrabold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Saved!</span>
              </span>
            )}
          </div>

          {errorMsg && (
            <div className="clay-brutal-subcard p-3 mb-4 bg-red-600 text-white text-xs font-bold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="font-extrabold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5" />
                  <span>Full Name *</span>
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={formData.displayName}
                  onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                  className="clay-brutal-input w-full px-3.5 py-2.5 text-sm font-semibold"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-extrabold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
                  <Droplet className="w-3.5 h-3.5" />
                  <span>Blood Group *</span>
                </label>
                <select
                  required
                  value={formData.bloodGroup}
                  onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value as BloodGroup })}
                  className="clay-brutal-input w-full px-3.5 py-2.5 text-sm font-bold cursor-pointer"
                >
                  {BLOOD_GROUPS.map((bg) => (
                    <option key={bg} value={bg}>
                      {bg}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="font-extrabold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5" />
                  <span>Phone Number *</span>
                </label>
                <input
                  type="tel"
                  required
                  minLength={5}
                  placeholder="017XXXXXXXX"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="clay-brutal-input w-full px-3.5 py-2.5 text-sm font-mono font-bold"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-extrabold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5" />
                  <span>WhatsApp Number</span>
                </label>
                <input
                  type="tel"
                  placeholder="017XXXXXXXX"
                  value={formData.whatsapp}
                  onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                  className="clay-brutal-input w-full px-3.5 py-2.5 text-sm font-mono font-bold"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-extrabold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5" />
                  <span>Account Gmail</span>
                </label>
                <input
                  type="email"
                  disabled
                  value={user.email || ''}
                  className="clay-brutal-input w-full px-3.5 py-2.5 text-sm font-semibold opacity-75 cursor-not-allowed"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-extrabold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5" />
                  <span>Social Media (FB / Messenger / IG / TG)</span>
                </label>
                <input
                  type="text"
                  placeholder="https://m.me/username or @telegram"
                  value={formData.socialLink}
                  onChange={(e) => setFormData({ ...formData, socialLink: e.target.value })}
                  className="clay-brutal-input w-full px-3.5 py-2.5 text-sm font-semibold"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-extrabold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
                  <IdCard className="w-3.5 h-3.5" />
                  <span>Student / Member ID</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. 2026-1-60-089"
                  value={formData.studentId}
                  onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                  className="clay-brutal-input w-full px-3.5 py-2.5 text-sm font-mono font-semibold"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-extrabold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Semester / Affiliation</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. 6th Semester"
                  value={formData.semester}
                  onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                  className="clay-brutal-input w-full px-3.5 py-2.5 text-sm font-semibold"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-extrabold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Location / Campus Area *</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dhaka, Dhanmondi"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="clay-brutal-input w-full px-3.5 py-2.5 text-sm font-semibold"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-extrabold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Last Donation Date</span>
                </label>
                <input
                  type="date"
                  value={formData.lastDonation}
                  onChange={(e) => setFormData({ ...formData, lastDonation: e.target.value })}
                  className="clay-brutal-input w-full px-3.5 py-2.5 text-sm font-semibold"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label className="font-extrabold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5" />
                  <span>Medical Notes</span>
                </label>
                <textarea
                  rows={2}
                  placeholder="Any eligibility notes..."
                  value={formData.medicalNotes}
                  onChange={(e) => setFormData({ ...formData, medicalNotes: e.target.value })}
                  className="clay-brutal-input w-full px-3.5 py-2 text-sm font-medium resize-none"
                />
              </div>
            </div>

            <div className="clay-brutal-subcard p-3.5 flex flex-wrap items-center gap-5">
              <label className="flex items-center gap-2 cursor-pointer font-bold">
                <input
                  type="checkbox"
                  checked={formData.isAvailable}
                  onChange={(e) => setFormData({ ...formData, isAvailable: e.target.checked })}
                  className="w-4 h-4 accent-[var(--accent-color)]"
                />
                <span>Available to Donate</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer font-bold">
                <input
                  type="checkbox"
                  checked={formData.isPublicListing}
                  onChange={(e) => setFormData({ ...formData, isPublicListing: e.target.checked })}
                  className="w-4 h-4 accent-[var(--accent-color)]"
                />
                <span>List my profile in the Donor Directory</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="clay-brutal-btn w-full py-3 bg-[var(--accent-color)] text-[var(--accent-text)] font-extrabold text-sm flex items-center justify-center gap-2"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Updating Profile...' : 'Save Personal Profile'}</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};
