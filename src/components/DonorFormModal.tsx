import React, { useState, useEffect } from 'react';
import { BloodGroup, Donor } from '../types';
import {
  X,
  User,
  Droplet,
  Phone,
  Mail,
  MapPin,
  IdCard,
  BookOpen,
  Calendar,
  FileText,
  Globe,
  Save,
  ShieldCheck,
} from 'lucide-react';

interface DonorFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingDonor: Donor | null;
  onSave: (donorData: Omit<Donor, 'id' | 'timestamp'>) => Promise<void>;
}

const BLOOD_GROUPS: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export const DonorFormModal: React.FC<DonorFormModalProps> = ({
  isOpen,
  onClose,
  editingDonor,
  onSave,
}) => {
  const [formData, setFormData] = useState({
    fullName: '',
    studentId: '',
    bloodGroup: 'O+' as BloodGroup,
    semester: 'General',
    phone: '',
    whatsapp: '',
    email: '',
    socialLink: '',
    location: '',
    lastDonation: '',
    medicalNotes: '',
    isAvailable: true,
    isPublicListing: true,
    totalDonations: 1,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (editingDonor) {
      setFormData({
        fullName: editingDonor.fullName || '',
        studentId: editingDonor.studentId || '',
        bloodGroup: editingDonor.bloodGroup || 'O+',
        semester: editingDonor.semester || 'General',
        phone: editingDonor.phone || '',
        whatsapp: editingDonor.whatsapp || '',
        email: editingDonor.email || '',
        socialLink: editingDonor.socialLink || '',
        location: editingDonor.location || '',
        lastDonation: editingDonor.lastDonation || '',
        medicalNotes: editingDonor.medicalNotes || '',
        isAvailable: editingDonor.isAvailable ?? true,
        isPublicListing: editingDonor.isPublicListing ?? true,
        totalDonations: editingDonor.totalDonations || 1,
      });
    } else {
      setFormData({
        fullName: '',
        studentId: '',
        bloodGroup: 'O+',
        semester: 'General',
        phone: '',
        whatsapp: '',
        email: '',
        socialLink: '',
        location: '',
        lastDonation: '',
        medicalNotes: '',
        isAvailable: true,
        isPublicListing: true,
        totalDonations: 1,
      });
    }
  }, [editingDonor, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(formData);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 overflow-y-auto">
      <div className="clay-brutal-modal max-w-2xl w-full p-5 sm:p-6 my-8">
        <div className="flex items-center justify-between pb-4 border-b-[2.5px] border-[var(--brutal-border)] mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[var(--accent-color)] text-[var(--accent-text)] border-[2.5px] border-[var(--brutal-border)] shadow-[3px_3px_0px_var(--brutal-shadow)] flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-[var(--text-primary)]">
                {editingDonor ? 'Admin: Edit Donor Record' : 'Admin: Add New Donor'}
              </h3>
              <p className="text-[11px] font-bold text-[var(--text-muted)]">
                System Admin exclusive record management
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="clay-brutal-btn p-2 bg-[var(--clay-surface-alt)] text-[var(--text-primary)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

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
                placeholder="Donor Full Name"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                className="clay-brutal-input w-full px-3 py-2 text-xs font-semibold"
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
                className="clay-brutal-input w-full px-3 py-2 text-xs font-mono font-semibold"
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
                className="clay-brutal-input w-full px-3 py-2 text-xs font-bold cursor-pointer"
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
                <BookOpen className="w-3.5 h-3.5" />
                <span>Semester / Batch *</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. 6th Semester / Alumni"
                value={formData.semester}
                onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                className="clay-brutal-input w-full px-3 py-2 text-xs font-semibold"
              />
            </div>

            <div className="space-y-1">
              <label className="font-extrabold text-[var(--text-secondary)] flex items-center gap-1.5">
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
                className="clay-brutal-input w-full px-3 py-2 text-xs font-mono font-bold"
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
                className="clay-brutal-input w-full px-3 py-2 text-xs font-mono font-bold"
              />
            </div>

            <div className="space-y-1">
              <label className="font-extrabold text-[var(--text-secondary)] flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5" />
                <span>Gmail / Email</span>
              </label>
              <input
                type="email"
                placeholder="donor@gmail.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="clay-brutal-input w-full px-3 py-2 text-xs font-semibold"
              />
            </div>

            <div className="space-y-1">
              <label className="font-extrabold text-[var(--text-secondary)] flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5" />
                <span>Social Media Link (FB / Messenger / TG)</span>
              </label>
              <input
                type="text"
                placeholder="https://m.me/username or @telegram"
                value={formData.socialLink}
                onChange={(e) => setFormData({ ...formData, socialLink: e.target.value })}
                className="clay-brutal-input w-full px-3 py-2 text-xs font-semibold"
              />
            </div>

            <div className="space-y-1">
              <label className="font-extrabold text-[var(--text-secondary)] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" />
                <span>Location *</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Dhaka, Mirpur"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="clay-brutal-input w-full px-3 py-2 text-xs font-semibold"
              />
            </div>

            <div className="space-y-1">
              <label className="font-extrabold text-[var(--text-secondary)] flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                <span>Last Donation</span>
              </label>
              <input
                type="text"
                placeholder="YYYY-MM-DD or First Time"
                value={formData.lastDonation}
                onChange={(e) => setFormData({ ...formData, lastDonation: e.target.value })}
                className="clay-brutal-input w-full px-3 py-2 text-xs font-semibold"
              />
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label className="font-extrabold text-[var(--text-secondary)] flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" />
                <span>Medical Notes</span>
              </label>
              <textarea
                rows={2}
                placeholder="Notes, eligibility status..."
                value={formData.medicalNotes}
                onChange={(e) => setFormData({ ...formData, medicalNotes: e.target.value })}
                className="clay-brutal-input w-full px-3 py-2 text-xs font-medium resize-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <label className="flex items-center gap-2 cursor-pointer font-bold">
              <input
                type="checkbox"
                checked={formData.isAvailable}
                onChange={(e) => setFormData({ ...formData, isAvailable: e.target.checked })}
                className="w-4 h-4 accent-[var(--accent-color)]"
              />
              <span>Ready to Donate (Available)</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer font-bold">
              <input
                type="checkbox"
                checked={formData.isPublicListing}
                onChange={(e) => setFormData({ ...formData, isPublicListing: e.target.checked })}
                className="w-4 h-4 accent-[var(--accent-color)]"
              />
              <span>Visible in Member Directory</span>
            </label>
          </div>

          <div className="pt-3 border-t-[2.5px] border-[var(--brutal-border)] flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="clay-brutal-btn px-4 py-2 bg-[var(--clay-surface-alt)] text-[var(--text-primary)] font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="clay-brutal-btn px-5 py-2 bg-[var(--accent-color)] text-[var(--accent-text)] font-extrabold flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Saving...' : editingDonor ? 'Update Donor' : 'Add Donor'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
