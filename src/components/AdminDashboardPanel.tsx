import React, { useState } from 'react';
import { BloodGroup, BloodRequest, Donor, InventoryItem } from '../types';
import { DonorFormModal } from './DonorFormModal';
import {
  ShieldCheck,
  Plus,
  Pencil,
  Trash2,
  Users,
  Layers,
  Activity,
  BellRing,
  CheckCircle2,
  Minus,
  Search,
  Send,
} from 'lucide-react';

interface AdminDashboardPanelProps {
  donors: Donor[];
  inventory: Record<BloodGroup, InventoryItem>;
  requests: BloodRequest[];
  onAddDonor: (donorData: Omit<Donor, 'id' | 'timestamp'>) => Promise<void>;
  onEditDonor: (donorId: string, donorData: Omit<Donor, 'id' | 'timestamp'>, fallbackDonor: Donor) => Promise<void>;
  onDeleteDonor: (donorId: string) => Promise<void>;
  onUpdateInventory: (bloodGroup: BloodGroup, delta: number) => void;
  onUpdateRequestStatus: (reqId: string, status: 'URGENT' | 'IN_PROGRESS' | 'FULFILLED') => void;
  onDeleteRequest: (reqId: string) => void;
  onBroadcastAlert: (bloodGroup: BloodGroup, patientName: string) => void;
}

const BLOOD_GROUPS: BloodGroup[] = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'];

export const AdminDashboardPanel: React.FC<AdminDashboardPanelProps> = ({
  donors,
  inventory,
  requests,
  onAddDonor,
  onEditDonor,
  onDeleteDonor,
  onUpdateInventory,
  onUpdateRequestStatus,
  onDeleteRequest,
  onBroadcastAlert,
}) => {
  const [adminSearch, setAdminSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDonor, setEditingDonor] = useState<Donor | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [alertBloodGroup, setAlertBloodGroup] = useState<BloodGroup>('O-');
  const [alertPatient, setAlertPatient] = useState('');

  const filteredDonors = donors.filter((d) => {
    const q = adminSearch.toLowerCase().trim();
    if (!q) return true;
    return (
      d.fullName.toLowerCase().includes(q) ||
      d.bloodGroup.toLowerCase().includes(q) ||
      d.phone.includes(q) ||
      d.email.toLowerCase().includes(q) ||
      d.location.toLowerCase().includes(q)
    );
  });

  const handleSaveModal = async (data: Omit<Donor, 'id' | 'timestamp'>) => {
    if (editingDonor) {
      await onEditDonor(editingDonor.id, data, editingDonor);
    } else {
      await onAddDonor(data);
    }
  };

  return (
    <div className="space-y-7">
      {/* Admin Header */}
      <section className="clay-brutal-card p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="clay-brutal-badge inline-flex items-center gap-1.5 px-3 py-1 bg-[#dc2626] text-white text-[11px] font-black uppercase">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>System Admin Control Center · ccebatch32@gmail.com</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[var(--text-primary)]">
            Full Add / Edit / Delete System Management
          </h2>
          <p className="text-xs text-[var(--text-secondary)] font-medium">
            Exclusive master control over all donors, blood stock inventory, urgent blood requests, and emergency broadcasts.
          </p>
        </div>

        <button
          onClick={() => {
            setEditingDonor(null);
            setIsModalOpen(true);
          }}
          className="clay-brutal-btn px-5 py-3 bg-[var(--accent-color)] text-[var(--accent-text)] font-extrabold text-sm flex items-center gap-2 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Donor</span>
        </button>
      </section>

      {/* Donors Master Table / CRUD */}
      <section className="clay-brutal-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b-[2.5px] border-[var(--brutal-border)]">
          <h3 className="font-extrabold text-base text-[var(--text-primary)] flex items-center gap-2">
            <Users className="w-5 h-5 text-[var(--accent-color)]" />
            <span>All Donors ({filteredDonors.length})</span>
          </h3>

          <div className="relative w-full sm:w-72">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              placeholder="Filter donors by name, group, phone..."
              value={adminSearch}
              onChange={(e) => setAdminSearch(e.target.value)}
              className="clay-brutal-input w-full pl-8 pr-3 py-1.5 text-xs font-semibold"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[460px] overflow-y-auto pr-1">
          {filteredDonors.map((donor) => (
            <div
              key={donor.id}
              className="clay-brutal-subcard p-3.5 flex items-center justify-between gap-3"
            >
              <div className="min-w-0 space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="clay-brutal-badge px-2 py-0.5 bg-[#ef4444] text-white text-[10px] font-black">
                    {donor.bloodGroup}
                  </span>
                  <h4 className="font-extrabold text-xs text-[var(--text-primary)] truncate">
                    {donor.fullName}
                  </h4>
                  <span
                    className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded border border-[var(--brutal-border)] ${
                      donor.isAvailable ? 'bg-[#10b981] text-white' : 'bg-[#f59e0b] text-[#18181b]'
                    }`}
                  >
                    {donor.isAvailable ? 'Ready' : 'Resting'}
                  </span>
                </div>
                <p className="text-[11px] font-mono text-[var(--text-secondary)] truncate">
                  {donor.phone} · {donor.email || 'No email'}
                </p>
                <p className="text-[10px] text-[var(--text-muted)] font-semibold truncate">
                  {donor.location} {donor.socialLink ? `· ${donor.socialLink}` : ''}
                </p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => {
                    setEditingDonor(donor);
                    setIsModalOpen(true);
                  }}
                  title="Edit Donor"
                  className="clay-brutal-btn p-2 bg-[#0ea5e9] text-white"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>

                {confirmDeleteId === donor.id ? (
                  <button
                    onClick={() => {
                      onDeleteDonor(donor.id);
                      setConfirmDeleteId(null);
                    }}
                    className="clay-brutal-btn px-2.5 py-1.5 bg-[#dc2626] text-white text-[10px] font-black"
                  >
                    Confirm
                  </button>
                ) : (
                  <button
                    onClick={() => setConfirmDeleteId(donor.id)}
                    title="Delete Donor"
                    className="clay-brutal-btn p-2 bg-[#dc2626] text-white"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Inventory & Emergency Broadcast Row */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Inventory Control */}
        <div className="lg:col-span-7 clay-brutal-card p-5 space-y-4">
          <h3 className="font-extrabold text-base text-[var(--text-primary)] flex items-center gap-2 pb-2 border-b-[2.5px] border-[var(--brutal-border)]">
            <Layers className="w-5 h-5 text-[var(--accent-color)]" />
            <span>Blood Stock Control</span>
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {BLOOD_GROUPS.map((bg) => {
              const item = inventory[bg];
              return (
                <div key={bg} className="clay-brutal-subcard p-3 space-y-2 text-center">
                  <div className="font-black text-sm text-[var(--accent-color)]">{bg}</div>
                  <div className="text-lg font-black font-mono text-[var(--text-primary)]">
                    {item?.units ?? 0}
                    <span className="text-[10px] text-[var(--text-muted)]">/{item?.capacity ?? 50}</span>
                  </div>
                  <div className="flex items-center justify-center gap-1.5">
                    <button
                      onClick={() => onUpdateInventory(bg, -1)}
                      className="clay-brutal-btn p-1.5 bg-[var(--clay-surface)] text-[var(--text-primary)]"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => onUpdateInventory(bg, 1)}
                      className="clay-brutal-btn p-1.5 bg-[var(--clay-surface)] text-[var(--text-primary)]"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Emergency Push Broadcast */}
        <div className="lg:col-span-5 clay-brutal-card p-5 space-y-4">
          <h3 className="font-extrabold text-base text-[var(--text-primary)] flex items-center gap-2 pb-2 border-b-[2.5px] border-[var(--brutal-border)]">
            <BellRing className="w-5 h-5 text-[#dc2626]" />
            <span>Emergency Push Broadcast</span>
          </h3>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onBroadcastAlert(alertBloodGroup, alertPatient.trim() || 'Emergency Trauma Case');
              setAlertPatient('');
            }}
            className="space-y-3 text-xs"
          >
            <div className="space-y-1">
              <label className="font-extrabold text-[var(--text-secondary)]">Target Blood Group</label>
              <select
                value={alertBloodGroup}
                onChange={(e) => setAlertBloodGroup(e.target.value as BloodGroup)}
                className="clay-brutal-input w-full px-3 py-2 text-xs font-bold"
              >
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="font-extrabold text-[var(--text-secondary)]">Patient / Ward Details</label>
              <input
                type="text"
                placeholder="e.g. Trauma ICU Ward 4"
                value={alertPatient}
                onChange={(e) => setAlertPatient(e.target.value)}
                className="clay-brutal-input w-full px-3 py-2 text-xs font-semibold"
              />
            </div>
            <button
              type="submit"
              className="clay-brutal-btn w-full py-2.5 bg-[#dc2626] text-white font-extrabold flex items-center justify-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send Urgent Push Alert</span>
            </button>
          </form>
        </div>
      </section>

      {/* Recipient Requests CRUD */}
      <section className="clay-brutal-card p-5 sm:p-6 space-y-4">
        <h3 className="font-extrabold text-base text-[var(--text-primary)] flex items-center gap-2 pb-2 border-b-[2.5px] border-[var(--brutal-border)]">
          <Activity className="w-5 h-5 text-[var(--accent-color)]" />
          <span>Manage Blood Requests ({requests.length})</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {requests.map((req) => (
            <div key={req.id} className="clay-brutal-subcard p-3.5 space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-extrabold text-[var(--text-primary)] truncate">{req.patientName}</span>
                <span className="clay-brutal-badge px-2 py-0.5 bg-[#ef4444] text-white text-[10px] font-black">
                  {req.bloodGroup}
                </span>
              </div>
              <p className="text-[11px] text-[var(--text-secondary)] truncate">{req.hospitalName}</p>
              <div className="flex items-center justify-between pt-2 border-t border-[var(--brutal-border)]/40 gap-2">
                <span className="text-[10px] font-black uppercase text-[var(--text-muted)]">
                  {req.status}
                </span>
                <div className="flex items-center gap-1.5">
                  {req.status !== 'FULFILLED' && (
                    <button
                      onClick={() => onUpdateRequestStatus(req.id, 'FULFILLED')}
                      title="Mark Fulfilled"
                      className="clay-brutal-btn p-1.5 bg-[#10b981] text-white"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    onClick={() => onDeleteRequest(req.id)}
                    title="Delete Request"
                    className="clay-brutal-btn p-1.5 bg-[#dc2626] text-white"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <DonorFormModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingDonor(null);
        }}
        editingDonor={editingDonor}
        onSave={handleSaveModal}
      />
    </div>
  );
};
