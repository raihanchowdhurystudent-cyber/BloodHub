import React, { useState, useEffect, useRef } from 'react';
import { BloodGroup } from '../types';
import { useFirebase } from '../contexts/FirebaseContext';
import {
  HeartPulse,
  User,
  Droplet,
  Phone,
  MapPin,
  IdCard,
  BookOpen,
  Globe,
  Calendar,
  Save,
  Sparkles,
  AlertTriangle,
} from 'lucide-react';

const BLOOD_GROUPS: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export const ProfileOnboardingModal: React.FC = () => {
  const { user, userProfile, needsOnboarding, saveOwnProfileToFirestore } = useFirebase();
  const [dismissed, setDismissed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const initializedUidRef = useRef<string | null>(null);

  const [formData, setFormData] = useState({
    displayName: '',
    studentId: '',
    bloodGroup: 'O+' as BloodGroup,
    semester: '1st Semester',
    phone: '',
    whatsapp: '',
    socialLink: '',
    location: '',
    lastDonation: '',
    medicalNotes: '',
    isAvailable: true,
    isPublicListing: true,
  });

  useEffect(() => {
    if (userProfile && user && initializedUidRef.current !== user.uid) {
      initializedUidRef.current = user.uid;
      setFormData((prev) => ({
        ...prev,
        displayName: userProfile.displayName || user.displayName || '',
        studentId: userProfile.studentId || '',
        bloodGroup: (userProfile.bloodGroup || 'O+') as BloodGroup,
        semester: userProfile.semester || '1st Semester',
        phone: userProfile.phone || '',
        whatsapp: userProfile.whatsapp || '',
        socialLink: userProfile.socialLink || '',
        location: userProfile.location || '',
        lastDonation: userProfile.lastDonation || '',
        medicalNotes: userProfile.medicalNotes || '',
      }));
    }
    if (!user) {
      initializedUidRef.current = null;
      setDismissed(false);
    }
  }, [userProfile, user]);

  if (!needsOnboarding || dismissed || !user) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (formData.displayName.trim().length < 2) {
      setErrorMsg('Please enter your full name (at least 2 characters).');
      return;
    }
    if (formData.phone.trim().length < 5) {
      setErrorMsg('Please enter a valid contact phone number (at least 5 characters).');
      return;
    }
    if (!formData.location.trim()) {
      setErrorMsg('Please enter your campus or city location.');
      return;
    }

    setSaving(true);
    try {
      await saveOwnProfileToFirestore({
        ...formData,
        email: user.email || '',
        isProfileComplete: true,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to save profile.';
      setErrorMsg(
        msg.includes('permission') || msg.includes('PERMISSION_DENIED')
          ? 'Could not save your profile due to permissions. Please check your sign-in status and try again.'
          : 'Could not save your profile right now. Please verify all fields and try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 overflow-y-auto">
      <div className="clay-brutal-modal max-w-2xl w-full p-5 sm:p-7 my-8">
        <div className="flex items-start justify-between gap-3 pb-4 border-b-[2.5px] border-[var(--brutal-border)] mb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[var(--accent-color)] text-[var(--accent-text)] border-[2.5px] border-[var(--brutal-border)] shadow-[3px_3px_0px_var(--brutal-shadow)] flex items-center justify-center shrink-0">
              <HeartPulse className="w-6 h-6" />
            </div>
            <div>
              <div className="clay-brutal-badge inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-500 text-white text-[10px] font-black uppercase mb-1">
                <Sparkles className="w-3 h-3" />
                <span>Welcome to BloodHub</span>
              </div>
              <h3 className="font-extrabold text-base sm:text-lg text-[var(--text-primary)]">
                Complete Your Personal Profile
              </h3>
              <p className="text-xs text-[var(--text-muted)] font-semibold">
                Signed in as {user.email}. Submit your own info once—you can edit it anytime in My Profile.
              </p>
            </div>
          </div>
        </div>

        {errorMsg && (
          <div className="clay-brutal-subcard p-3 mb-4 bg-red-600 text-white text-xs font-bold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label className="font-extrabold text-[var(--text-secondary)] flex items-center gap-1.5">
                <User className="w-3.5 h-3.5" />
                <span>Full Name *</span>
              </label>
              <input
                type="text"
                required
                minLength={2}
                placeholder="Your Full Name"
                value={formData.displayName}
                onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                className="clay-brutal-input w-full px-3.5 py-2 text-xs font-semibold"
              />
            </div>

            <div className="space-y-1">
              <label className="font-extrabold text-[var(--text-secondary)] flex items-center gap-1.5">
                <Droplet className="w-3.5 h-3.5" />
                <span>Blood Group *</span>
              </label>
              <select
                required
                value={formData.bloodGroup}
                onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value as BloodGroup })}
                className="clay-brutal-input w-full px-3.5 py-2 text-xs font-bold cursor-pointer"
              >
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-extrabold text-[var(--text-secondary)] flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5" />
                <span>Contact Phone Number *</span>
              </label>
              <input
                type="tel"
                required
                minLength={5}
                placeholder="017XXXXXXXX"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="clay-brutal-input w-full px-3.5 py-2 text-xs font-mono font-bold"
              />
            </div>

            <div className="space-y-1">
              <label className="font-extrabold text-[var(--text-secondary)] flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5" />
                <span>WhatsApp Number</span>
              </label>
              <input
                type="tel"
                placeholder="Same as phone if blank"
                value={formData.whatsapp}
                onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                className="clay-brutal-input w-full px-3.5 py-2 text-xs font-mono font-bold"
              />
            </div>

            <div className="space-y-1">
              <label className="font-extrabold text-[var(--text-secondary)] flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5" />
                <span>Social Media (FB / Messenger / Telegram)</span>
              </label>
              <input
                type="text"
                placeholder="https://m.me/yourname or @username"
                value={formData.socialLink}
                onChange={(e) => setFormData({ ...formData, socialLink: e.target.value })}
                className="clay-brutal-input w-full px-3.5 py-2 text-xs font-semibold"
              />
            </div>

            <div className="space-y-1">
              <label className="font-extrabold text-[var(--text-secondary)] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" />
                <span>Campus / City Location *</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Dhaka, Mirpur / Hall"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="clay-brutal-input w-full px-3.5 py-2 text-xs font-semibold"
              />
            </div>

            <div className="space-y-1">
              <label className="font-extrabold text-[var(--text-secondary)] flex items-center gap-1.5">
                <IdCard className="w-3.5 h-3.5" />
                <span>Student / Member ID</span>
              </label>
              <input
                type="text"
                placeholder="e.g. 2026-101"
                value={formData.studentId}
                onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                className="clay-brutal-input w-full px-3.5 py-2 text-xs font-mono font-semibold"
              />
            </div>

            <div className="space-y-1">
              <label className="font-extrabold text-[var(--text-secondary)] flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" />
                <span>Semester / Status</span>
              </label>
              <select
                value={formData.semester}
                onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                className="clay-brutal-input w-full px-3.5 py-2 text-xs font-bold cursor-pointer"
              >
                <option value="1st Semester">1st Semester</option>
                <option value="2nd Semester">2nd Semester</option>
                <option value="3rd Semester">3rd Semester</option>
                <option value="4th Semester">4th Semester</option>
                <option value="5th Semester">5th Semester</option>
                <option value="6th Semester">6th Semester</option>
                <option value="7th Semester">7th Semester</option>
                <option value="8th Semester">8th Semester</option>
                <option value="Postgraduate">Postgraduate</option>
                <option value="Faculty / Staff">Faculty / Staff</option>
                <option value="General">General Member</option>
              </select>
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label className="font-extrabold text-[var(--text-secondary)] flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                <span>Last Donation Date (optional)</span>
              </label>
              <input
                type="date"
                value={formData.lastDonation}
                onChange={(e) => setFormData({ ...formData, lastDonation: e.target.value })}
                className="clay-brutal-input w-full px-3.5 py-2 text-xs font-semibold"
              />
            </div>
          </div>

          <div className="clay-brutal-subcard p-3 flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2 cursor-pointer font-bold">
              <input
                type="checkbox"
                checked={formData.isAvailable}
                onChange={(e) => setFormData({ ...formData, isAvailable: e.target.checked })}
                className="w-4 h-4 accent-[var(--accent-color)]"
              />
              <span>I am ready to donate blood</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer font-bold">
              <input
                type="checkbox"
                checked={formData.isPublicListing}
                onChange={(e) => setFormData({ ...formData, isPublicListing: e.target.checked })}
                className="w-4 h-4 accent-[var(--accent-color)]"
              />
              <span>Show my contact in verified donor directory</span>
            </label>
          </div>

          <div className="pt-3 border-t-[2.5px] border-[var(--brutal-border)] flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setDismissed(true)}
              className="clay-brutal-btn px-4 py-2 bg-[var(--clay-surface-alt)] text-[var(--text-primary)] font-bold"
            >
              Later in My Profile
            </button>
            <button
              type="submit"
              disabled={saving}
              className="clay-brutal-btn px-5 py-2.5 bg-[var(--accent-color)] text-[var(--accent-text)] font-extrabold flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving Profile...' : 'Save My Profile'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
