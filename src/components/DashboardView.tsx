import React, { useState } from 'react';
import { BloodGroup, Donor } from '../types';
import { useFirebase } from '../contexts/FirebaseContext';
import {
  buildAutoBloodMessage,
  buildGmailComposeUrl,
  buildWhatsAppUrl,
  normalizeSocialUrl,
} from '../utils/contactMessage';
import { DonorFormModal } from './DonorFormModal';
import {
  Users,
  HeartHandshake,
  MapPin,
  Droplet,
  Phone,
  Copy,
  Check,
  RotateCw,
  MessageCircle,
  IdCard,
  Calendar,
  AlertTriangle,
  Plus,
  Mail,
  Globe,
  Pencil,
  Trash2,
  LogIn,
  Lock,
  UserCheck,
} from 'lucide-react';

interface DashboardViewProps {
  donors: Donor[];
  isLoading: boolean;
  onRefresh: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenProfile: () => void;
  onAdminAddDonor: (donorData: Omit<Donor, 'id' | 'timestamp'>) => Promise<void>;
  onAdminEditDonor: (donorId: string, donorData: Partial<Donor>, fallbackDonor: Donor) => Promise<void>;
  onAdminDeleteDonor: (donorId: string) => Promise<void>;
  onToggleOwnAvailability: (nextAvailable: boolean) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  donors,
  isLoading,
  onRefresh,
  searchQuery,
  onSearchChange,
  onOpenProfile,
  onAdminAddDonor,
  onAdminEditDonor,
  onAdminDeleteDonor,
  onToggleOwnAvailability,
}) => {
  const { user, isAdmin, signInWithGoogle, userProfile } = useFirebase();
  const [selectedGroup, setSelectedGroup] = useState<string>('ALL');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest' | 'name'>('newest');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [socialToastId, setSocialToastId] = useState<string | null>(null);

  const [isDonorModalOpen, setIsDonorModalOpen] = useState(false);
  const [editingDonor, setEditingDonor] = useState<Donor | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const query = searchQuery.toLowerCase().trim();
  const filteredDonors = donors.filter((d) => {
    const matchesGroup = selectedGroup === 'ALL' || d.bloodGroup === selectedGroup;
    const matchesSearch =
      !query ||
      d.fullName.toLowerCase().includes(query) ||
      d.bloodGroup.toLowerCase().includes(query) ||
      d.location.toLowerCase().includes(query) ||
      d.studentId.toLowerCase().includes(query) ||
      d.phone.includes(query);

    return matchesGroup && matchesSearch;
  });

  const sortedDonors = [...filteredDonors].sort((a, b) => {
    if (sortOrder === 'name') {
      return a.fullName.localeCompare(b.fullName);
    }
    if (sortOrder === 'oldest') {
      return a.timestamp.localeCompare(b.timestamp);
    }
    return b.timestamp.localeCompare(a.timestamp);
  });

  const totalDonors = donors.length;
  const availableDonors = donors.filter((d) => d.isAvailable).length;
  const uniqueLocations = new Set(donors.map((d) => d.location).filter(Boolean)).size;

  const groupCounts: Record<string, number> = {};
  donors.forEach((d) => {
    if (d.bloodGroup) {
      groupCounts[d.bloodGroup] = (groupCounts[d.bloodGroup] || 0) + 1;
    }
  });

  let topGroup = '--';
  let topCount = 0;
  Object.entries(groupCounts).forEach(([bg, count]) => {
    if (count > topCount) {
      topCount = count;
      topGroup = bg;
    }
  });

  const copyPhone = (phone: string, id: string) => {
    navigator.clipboard.writeText(phone);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSocialAutoMessage = (donor: Donor) => {
    const senderName = userProfile?.displayName || user?.displayName || undefined;
    const autoMsg = buildAutoBloodMessage(donor, senderName);
    navigator.clipboard.writeText(autoMsg).catch(() => {});
    setSocialToastId(donor.id);
    setTimeout(() => setSocialToastId(null), 3500);
    const url = normalizeSocialUrl(donor.socialLink, autoMsg);
    if (url) {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  const handleSaveDonorModal = async (data: Omit<Donor, 'id' | 'timestamp'>) => {
    if (editingDonor) {
      await onAdminEditDonor(editingDonor.id, data, editingDonor);
    } else {
      await onAdminAddDonor(data);
    }
  };

  const bloodGroups: (BloodGroup | 'ALL')[] = [
    'ALL',
    'A+',
    'B+',
    'O+',
    'AB+',
    'O-',
    'A-',
    'B-',
    'AB-',
  ];

  const senderName = userProfile?.displayName || user?.displayName || undefined;

  return (
    <div className="space-y-7">
      {/* 4 Clay-Brutalist Stat Counter Cards */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        <div className="clay-brutal-card clay-brutal-card-interactive p-4 sm:p-5 flex items-center space-x-3.5">
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-[#ef4444] text-white border-[2.5px] border-[var(--brutal-border)] shadow-[3px_3px_0px_var(--brutal-shadow)] flex items-center justify-center shrink-0">
            <Users className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div>
            <p className="text-[10px] sm:text-[11px] text-[var(--text-muted)] font-extrabold uppercase tracking-wider">
              Total Donors
            </p>
            <h3 className="text-xl sm:text-2xl font-black text-[var(--text-primary)] font-mono tabular-nums">
              {totalDonors}
            </h3>
          </div>
        </div>

        <div className="clay-brutal-card clay-brutal-card-interactive p-4 sm:p-5 flex items-center space-x-3.5">
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-[#10b981] text-white border-[2.5px] border-[var(--brutal-border)] shadow-[3px_3px_0px_var(--brutal-shadow)] flex items-center justify-center shrink-0">
            <HeartHandshake className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div>
            <p className="text-[10px] sm:text-[11px] text-[var(--text-muted)] font-extrabold uppercase tracking-wider">
              Available Now
            </p>
            <h3 className="text-xl sm:text-2xl font-black text-[var(--text-primary)] font-mono tabular-nums">
              {availableDonors}
            </h3>
          </div>
        </div>

        <div className="clay-brutal-card clay-brutal-card-interactive p-4 sm:p-5 flex items-center space-x-3.5">
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-[#0ea5e9] text-white border-[2.5px] border-[var(--brutal-border)] shadow-[3px_3px_0px_var(--brutal-shadow)] flex items-center justify-center shrink-0">
            <MapPin className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div>
            <p className="text-[10px] sm:text-[11px] text-[var(--text-muted)] font-extrabold uppercase tracking-wider">
              Locations
            </p>
            <h3 className="text-xl sm:text-2xl font-black text-[var(--text-primary)] font-mono tabular-nums">
              {uniqueLocations || 1}
            </h3>
          </div>
        </div>

        <div className="clay-brutal-card clay-brutal-card-interactive p-4 sm:p-5 flex items-center space-x-3.5">
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-[#f59e0b] text-[#18181b] border-[2.5px] border-[var(--brutal-border)] shadow-[3px_3px_0px_var(--brutal-shadow)] flex items-center justify-center shrink-0">
            <Droplet className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div>
            <p className="text-[10px] sm:text-[11px] text-[var(--text-muted)] font-extrabold uppercase tracking-wider">
              Top Group
            </p>
            <h3 className="text-xl sm:text-2xl font-black text-[var(--text-primary)] font-mono">
              {topGroup}
            </h3>
          </div>
        </div>
      </section>

      {/* Sign-in Prompt for Unauthenticated Visitors */}
      {!user && (
        <section className="clay-brutal-card p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#f59e0b] text-[#18181b] border-[2.5px] border-[var(--brutal-border)] flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-extrabold text-sm text-[var(--text-primary)]">
                Sign In to Contact Donors &amp; Set Up Your Profile
              </h4>
              <p className="text-xs text-[var(--text-secondary)] font-medium">
                Sign in with Google once to enter your personal details and unlock direct phone call, WhatsApp, Gmail, and social media auto-messaging.
              </p>
            </div>
          </div>
          <button
            onClick={signInWithGoogle}
            className="clay-brutal-btn px-5 py-2.5 bg-[var(--accent-color)] text-[var(--accent-text)] text-xs font-extrabold flex items-center gap-2 shrink-0"
          >
            <LogIn className="w-4 h-4" />
            <span>Sign In with Google</span>
          </button>
        </section>
      )}

      {/* Filter and Navigation Toolbar */}
      <section className="clay-brutal-card p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row gap-3 items-center justify-between">
          {/* Quick Blood Group Filter Buttons */}
          <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
            <span className="text-xs text-[var(--text-muted)] font-extrabold uppercase mr-1 shrink-0">
              Group:
            </span>
            {bloodGroups.map((group) => {
              const isActive = selectedGroup === group;
              return (
                <button
                  key={group}
                  onClick={() => setSelectedGroup(group)}
                  className={`clay-brutal-btn px-3 py-1.5 text-xs font-extrabold ${
                    isActive
                      ? 'bg-[var(--accent-color)] text-[var(--accent-text)]'
                      : 'bg-[var(--clay-surface-alt)] text-[var(--text-primary)]'
                  }`}
                >
                  {group}
                </button>
              );
            })}
          </div>

          {/* Sort & Action Controls */}
          <div className="flex items-center space-x-2.5 w-full lg:w-auto justify-end">
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as 'newest' | 'oldest' | 'name')}
              className="clay-brutal-input px-3 py-2 text-xs font-bold cursor-pointer"
            >
              <option value="newest">Newest Registered</option>
              <option value="oldest">Oldest Registered</option>
              <option value="name">Name (A-Z)</option>
            </select>

            <button
              onClick={onRefresh}
              title="Refresh Donor Directory"
              className="clay-brutal-btn p-2 sm:px-3 sm:py-2 bg-[var(--clay-surface-alt)] text-[var(--text-primary)] text-xs font-extrabold flex items-center gap-1.5"
            >
              <RotateCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Sync</span>
            </button>

            {isAdmin ? (
              <button
                onClick={() => {
                  setEditingDonor(null);
                  setIsDonorModalOpen(true);
                }}
                className="clay-brutal-btn px-3.5 py-2 bg-[var(--accent-color)] text-[var(--accent-text)] text-xs font-extrabold flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Donor</span>
              </button>
            ) : (
              user && (
                <button
                  onClick={onOpenProfile}
                  className="clay-brutal-btn px-3.5 py-2 bg-[var(--accent-color)] text-[var(--accent-text)] text-xs font-extrabold flex items-center gap-1.5"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>My Profile</span>
                </button>
              )
            )}
          </div>
        </div>
      </section>

      {/* Loading state indicator */}
      {isLoading && donors.length === 0 && (
        <div className="py-20 text-center space-y-3">
          <div className="inline-block w-10 h-10 border-4 border-[var(--accent-color)] border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-bold text-[var(--text-muted)]">
            Fetching real-time donor records...
          </p>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && sortedDonors.length === 0 && (
        <div className="clay-brutal-card p-10 text-center max-w-md mx-auto space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-[#ef4444] text-white border-[2.5px] border-[var(--brutal-border)] flex items-center justify-center mx-auto">
            <AlertTriangle className="w-7 h-7" />
          </div>
          <h4 className="font-extrabold text-base text-[var(--text-primary)]">No Matching Donors</h4>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            No donors match blood group ({selectedGroup}) or your search query.
          </p>
          <button
            onClick={() => {
              setSelectedGroup('ALL');
              onSearchChange('');
            }}
            className="clay-brutal-btn px-4 py-2 bg-[var(--clay-surface-alt)] text-[var(--text-primary)] text-xs font-extrabold"
          >
            Clear All Filters
          </button>
        </div>
      )}

      {/* Donor Clay-Brutalist Card Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {sortedDonors.map((donor) => {
          const isCopied = copiedId === donor.id;
          const isSocialCopied = socialToastId === donor.id;
          const isOwnCard = Boolean(user && donor.ownerUid && donor.ownerUid === user.uid);
          const whatsappUrl = buildWhatsAppUrl(donor, senderName);
          const gmailUrl = buildGmailComposeUrl(donor, senderName);
          const hasSocial = Boolean(donor.socialLink && donor.socialLink.trim().length > 0);

          return (
            <div
              key={donor.id}
              className="clay-brutal-card clay-brutal-card-interactive p-5 flex flex-col justify-between"
            >
              <div className="space-y-3.5">
                {/* Header */}
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h4 className="font-extrabold text-base text-[var(--text-primary)] leading-snug truncate">
                        {donor.fullName}
                      </h4>
                      {isOwnCard && (
                        <span className="clay-brutal-badge px-1.5 py-0.5 bg-emerald-500 text-white text-[9px] font-black uppercase shrink-0">
                          You
                        </span>
                      )}
                    </div>
                    {donor.studentId && (
                      <p className="text-xs text-[var(--text-muted)] font-mono font-bold flex items-center gap-1">
                        <IdCard className="w-3.5 h-3.5" />
                        <span>{donor.studentId}</span>
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="clay-brutal-badge px-3 py-1 text-xs font-black bg-[#ef4444] text-white">
                      {donor.bloodGroup}
                    </span>
                  </div>
                </div>

                {/* Info Rows */}
                <div className="space-y-1.5 text-xs text-[var(--text-secondary)] font-semibold">
                  <div className="flex items-center space-x-2">
                    <MapPin className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                    <span className="truncate">{donor.location || 'Campus / City'}</span>
                  </div>

                  {/* Press Phone Number directly to Call */}
                  <div className="flex items-center space-x-2">
                    <Phone className="w-3.5 h-3.5 text-[var(--accent-color)] shrink-0" />
                    {user ? (
                      <a
                        href={`tel:${donor.phone}`}
                        title="Tap to call donor directly"
                        className="font-mono font-extrabold text-[var(--text-primary)] hover:text-[var(--accent-color)] underline decoration-dotted underline-offset-2"
                      >
                        {donor.phone}
                      </a>
                    ) : (
                      <span className="font-mono font-bold text-[var(--text-muted)]">
                        Sign in to view &amp; call
                      </span>
                    )}
                  </div>

                  {user && donor.email && (
                    <div className="flex items-center space-x-2">
                      <Mail className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                      <span className="truncate text-[11px]">{donor.email}</span>
                    </div>
                  )}

                  {donor.lastDonation && (
                    <div className="flex items-center space-x-2">
                      <Calendar className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                      <span className="text-[11px]">Last: {donor.lastDonation}</span>
                    </div>
                  )}

                  {donor.medicalNotes && donor.medicalNotes !== 'None' && (
                    <p className="clay-brutal-subcard text-[11px] p-2.5 line-clamp-2 font-medium">
                      <strong>Note:</strong> {donor.medicalNotes}
                    </p>
                  )}

                  {isSocialCopied && (
                    <p className="clay-brutal-badge bg-emerald-500 text-white px-2.5 py-1 text-[10px] font-bold">
                      Auto-message copied! Paste in chat window.
                    </p>
                  )}
                </div>
              </div>

              {/* Bottom Action Bar */}
              <div className="mt-5 pt-3.5 border-t-[2.5px] border-[var(--brutal-border)] space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  {/* Availability badge (only editable by owner or System Admin) */}
                  {isOwnCard || isAdmin ? (
                    <button
                      onClick={() => {
                        if (isAdmin && !isOwnCard) {
                          onAdminEditDonor(donor.id, { isAvailable: !donor.isAvailable }, donor);
                        } else {
                          onToggleOwnAvailability(!donor.isAvailable);
                        }
                      }}
                      title="Click to toggle availability status"
                      className={`clay-brutal-btn px-2.5 py-1 text-[10px] uppercase font-black ${
                        donor.isAvailable
                          ? 'bg-[#10b981] text-white'
                          : 'bg-[#f59e0b] text-[#18181b]'
                      }`}
                    >
                      {donor.isAvailable ? 'Ready to Donate' : 'Resting / 90d'}
                    </button>
                  ) : (
                    <span
                      className={`clay-brutal-badge px-2.5 py-1 text-[10px] uppercase font-black ${
                        donor.isAvailable
                          ? 'bg-[#10b981] text-white'
                          : 'bg-[#f59e0b] text-[#18181b]'
                      }`}
                    >
                      {donor.isAvailable ? 'Ready to Donate' : 'Resting / 90d'}
                    </span>
                  )}

                  {/* Admin Exclusive Edit & Delete Controls */}
                  {isAdmin && (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => {
                          setEditingDonor(donor);
                          setIsDonorModalOpen(true);
                        }}
                        title="Admin: Edit Donor"
                        className="clay-brutal-btn p-1.5 bg-[#0ea5e9] text-white"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>

                      {confirmDeleteId === donor.id ? (
                        <button
                          onClick={() => {
                            onAdminDeleteDonor(donor.id);
                            setConfirmDeleteId(null);
                          }}
                          className="clay-brutal-btn px-2 py-1 bg-[#dc2626] text-white text-[10px] font-black"
                        >
                          Confirm
                        </button>
                      ) : (
                        <button
                          onClick={() => setConfirmDeleteId(donor.id)}
                          title="Admin: Delete Donor"
                          className="clay-brutal-btn p-1.5 bg-[#dc2626] text-white"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Direct Contact & Auto-Message Bar (for signed-in users) */}
                {user ? (
                  <div className="flex items-center justify-between flex-wrap gap-1.5">
                    <div className="flex items-center gap-1.5">
                      {whatsappUrl && (
                        <a
                          href={whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="clay-brutal-btn px-2.5 py-1.5 bg-[#10b981] text-white text-[11px] font-extrabold flex items-center gap-1"
                          title="Send Auto-Message on WhatsApp"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>WA</span>
                        </a>
                      )}

                      {gmailUrl && (
                        <a
                          href={gmailUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="clay-brutal-btn px-2.5 py-1.5 bg-[#ea4335] text-white text-[11px] font-extrabold flex items-center gap-1"
                          title="Send Auto-Message via Gmail"
                        >
                          <Mail className="w-3.5 h-3.5" />
                          <span>Gmail</span>
                        </a>
                      )}

                      {hasSocial && (
                        <button
                          onClick={() => handleSocialAutoMessage(donor)}
                          className="clay-brutal-btn px-2.5 py-1.5 bg-[#2563eb] text-white text-[11px] font-extrabold flex items-center gap-1"
                          title="Open Social Media & Copy Auto-Message"
                        >
                          <Globe className="w-3.5 h-3.5" />
                          <span>Social</span>
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => copyPhone(donor.phone, donor.id)}
                        className="clay-brutal-btn p-1.5 bg-[var(--clay-surface-alt)] text-[var(--text-primary)]"
                        title="Copy Phone Number"
                      >
                        {isCopied ? (
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>

                      <a
                        href={`tel:${donor.phone}`}
                        className="clay-brutal-btn inline-flex items-center space-x-1 bg-[var(--accent-color)] text-[var(--accent-text)] text-xs font-extrabold px-3 py-1.5"
                      >
                        <Phone className="w-3 h-3" />
                        <span>Call</span>
                      </a>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={signInWithGoogle}
                    className="clay-brutal-btn w-full py-2 bg-[var(--clay-surface-alt)] text-[var(--text-primary)] text-xs font-extrabold flex items-center justify-center gap-1.5"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>Sign In to Call or Message</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </section>

      {/* Admin Add/Edit Modal */}
      {isAdmin && (
        <DonorFormModal
          isOpen={isDonorModalOpen}
          onClose={() => {
            setIsDonorModalOpen(false);
            setEditingDonor(null);
          }}
          editingDonor={editingDonor}
          onSave={handleSaveDonorModal}
        />
      )}
    </div>
  );
};
