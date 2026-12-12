import React, { useState } from 'react';
import { BloodGroup, BloodRequest, Donor } from '../types';
import { canReceive } from '../utils/compatibility';
import { useFirebase } from '../contexts/FirebaseContext';
import {
  buildAutoBloodMessage,
  buildGmailComposeUrl,
  buildWhatsAppUrl,
  normalizeSocialUrl,
} from '../utils/contactMessage';
import { soundFx } from '../utils/audio';
import {
  AlertTriangle,
  Building2,
  Phone,
  Clock,
  Plus,
  Send,
  BellRing,
  Users,
  CheckCircle2,
  X,
  MessageCircle,
  Mail,
  Globe,
  Trash2,
} from 'lucide-react';

interface RecipientRequestsViewProps {
  requests: BloodRequest[];
  donors: Donor[];
  onAddRequest: (req: BloodRequest) => void;
  onFulfillRequest: (reqId: string) => void;
  onDeleteRequest: (reqId: string) => void;
  onBroadcastAlert: (bloodGroup: BloodGroup, patientName: string) => void;
}

export const RecipientRequestsView: React.FC<RecipientRequestsViewProps> = ({
  requests,
  donors,
  onAddRequest,
  onFulfillRequest,
  onDeleteRequest,
  onBroadcastAlert,
}) => {
  const { user, isAdmin, userProfile, signInWithGoogle } = useFirebase();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [matchedDonorsForReq, setMatchedDonorsForReq] = useState<{
    request: BloodRequest;
    matches: Donor[];
  } | null>(null);
  const [copiedSocialId, setCopiedSocialId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    patientName: '',
    hospitalName: '',
    bloodGroup: 'O+' as BloodGroup,
    unitsNeeded: 2,
    urgency: 'CRITICAL' as 'CRITICAL' | 'HIGH' | 'STANDARD',
    contactPerson: '',
    contactPhone: '',
    neededBy: 'Immediately',
    location: '',
    notes: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newReq: BloodRequest = {
      id: `REQ-${Date.now().toString().slice(-5)}`,
      patientName: formData.patientName.trim(),
      hospitalName: formData.hospitalName.trim(),
      bloodGroup: formData.bloodGroup,
      unitsNeeded: Number(formData.unitsNeeded),
      urgency: formData.urgency,
      contactPerson: formData.contactPerson.trim(),
      contactPhone: formData.contactPhone.trim(),
      neededBy: formData.neededBy.trim(),
      status: 'URGENT',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      location: formData.location.trim() || 'Medical Center',
      notes: formData.notes.trim(),
    };

    onAddRequest(newReq);
    if (newReq.urgency === 'CRITICAL') {
      soundFx.playEmergency();
      onBroadcastAlert(newReq.bloodGroup, newReq.patientName);
    } else {
      soundFx.playNotification();
    }

    setIsModalOpen(false);
    setFormData({
      patientName: '',
      hospitalName: '',
      bloodGroup: 'O+',
      unitsNeeded: 2,
      urgency: 'CRITICAL',
      contactPerson: '',
      contactPhone: '',
      neededBy: 'Immediately',
      location: '',
      notes: '',
    });
  };

  const handleInspectMatches = (req: BloodRequest) => {
    const matches = donors.filter(
      (d) => d.isAvailable && canReceive(req.bloodGroup, d.bloodGroup)
    );
    setMatchedDonorsForReq({ request: req, matches });
  };

  const senderName = userProfile?.displayName || user?.displayName || undefined;

  return (
    <div className="space-y-7">
      {/* Header and Call to Action */}
      <section className="clay-brutal-card p-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <div className="clay-brutal-badge inline-flex items-center gap-2 px-3 py-1 bg-[#dc2626] text-white text-xs font-extrabold mb-2">
            <BellRing className="w-3.5 h-3.5" />
            <span>Hospital Emergency Broadcast Dispatch</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-extrabold text-[var(--text-primary)] leading-tight">
            Recipients &amp; Urgent Blood Requests
          </h3>
          <p className="text-xs text-[var(--text-secondary)] font-medium mt-1 max-w-xl">
            Live emergency notices. Signed-in members can match compatible donors and immediately call or send auto-messages via WhatsApp, Gmail, or Social Media.
          </p>
        </div>

        <button
          onClick={() => (user ? setIsModalOpen(true) : signInWithGoogle())}
          className="clay-brutal-btn px-5 py-3 bg-[var(--accent-color)] text-[var(--accent-text)] font-extrabold text-sm flex items-center gap-2 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>{user ? 'Post Blood Request' : 'Sign In to Post Request'}</span>
        </button>
      </section>

      {/* Active Requests Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {requests.map((req) => {
          const isCritical = req.urgency === 'CRITICAL';
          const isFulfilled = req.status === 'FULFILLED';
          const canEditReq = isAdmin || Boolean(user && req.ownerUid && req.ownerUid === user.uid);

          return (
            <div
              key={req.id}
              className={`clay-brutal-card clay-brutal-card-interactive p-5 flex flex-col justify-between ${
                isFulfilled ? 'opacity-75' : ''
              }`}
            >
              <div className="space-y-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1">
                    <span
                      className={`clay-brutal-badge inline-flex items-center text-[10px] uppercase font-black px-2.5 py-0.5 ${
                        isFulfilled
                          ? 'bg-[#10b981] text-white'
                          : isCritical
                          ? 'bg-[#dc2626] text-white'
                          : 'bg-[#f59e0b] text-[#18181b]'
                      }`}
                    >
                      {isFulfilled ? 'Fulfilled' : `${req.urgency} NEED`}
                    </span>
                    <h4 className="font-extrabold text-base text-[var(--text-primary)]">
                      {req.patientName}
                    </h4>
                  </div>
                  <span className="clay-brutal-badge px-3 py-1 text-xs font-black bg-[#ef4444] text-white shrink-0">
                    {req.bloodGroup}
                  </span>
                </div>

                <div className="space-y-2 text-xs text-[var(--text-secondary)] font-semibold">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                    <span className="font-extrabold text-[var(--text-primary)] truncate">
                      {req.hospitalName}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11px]">
                    <span>Units required:</span>
                    <span className="font-mono font-black">{req.unitsNeeded} Bags</span>
                  </div>

                  <div className="flex items-center justify-between text-[11px]">
                    <span>Contact:</span>
                    {req.contactPhone ? (
                      <a
                        href={`tel:${req.contactPhone}`}
                        className="font-mono font-bold underline decoration-dotted hover:text-[var(--accent-color)]"
                      >
                        {req.contactPerson} ({req.contactPhone})
                      </a>
                    ) : (
                      <span>{req.contactPerson}</span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                    <Clock className="w-3.5 h-3.5" />
                    <span>
                      Needed: {req.neededBy} · {req.timestamp}
                    </span>
                  </div>

                  {req.notes && (
                    <p className="clay-brutal-subcard text-[11px] italic p-2.5 font-medium">
                      "{req.notes}"
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-5 pt-3.5 border-t-[2.5px] border-[var(--brutal-border)] flex items-center justify-between gap-2">
                <button
                  onClick={() => handleInspectMatches(req)}
                  className="clay-brutal-btn px-3 py-1.5 bg-[var(--clay-surface-alt)] text-[var(--text-primary)] text-xs font-extrabold flex items-center gap-1.5"
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>Match Donors</span>
                </button>

                <div className="flex items-center gap-1.5">
                  {req.contactPhone && (
                    <a
                      href={`tel:${req.contactPhone}`}
                      className="clay-brutal-btn p-2 bg-[#ef4444] text-white"
                      title="Call Contact Person"
                    >
                      <Phone className="w-3.5 h-3.5" />
                    </a>
                  )}

                  {canEditReq && !isFulfilled && (
                    <button
                      onClick={() => onFulfillRequest(req.id)}
                      className="clay-brutal-btn p-2 bg-[#10b981] text-white"
                      title="Mark as Fulfilled"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    </button>
                  )}

                  {isAdmin && (
                    <button
                      onClick={() => onDeleteRequest(req.id)}
                      className="clay-brutal-btn p-2 bg-[#dc2626] text-white"
                      title="Admin: Delete Request"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Modal: Post New Blood Request */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
          <div className="clay-brutal-modal max-w-lg w-full p-6 sm:p-7">
            <div className="flex items-center justify-between pb-4 border-b-[2.5px] border-[var(--brutal-border)] mb-4">
              <h3 className="font-extrabold text-base text-[var(--text-primary)] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-[var(--accent-color)]" />
                <span>Submit Urgent Recipient Request</span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="clay-brutal-btn p-1.5 bg-[var(--clay-surface-alt)] text-[var(--text-primary)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-extrabold text-[var(--text-secondary)]">Patient Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="Patient Name"
                    value={formData.patientName}
                    onChange={(e) => setFormData({ ...formData, patientName: e.target.value })}
                    className="clay-brutal-input w-full px-3 py-2 text-xs font-semibold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-extrabold text-[var(--text-secondary)]">Hospital / Ward *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. City Hospital ICU"
                    value={formData.hospitalName}
                    onChange={(e) => setFormData({ ...formData, hospitalName: e.target.value })}
                    className="clay-brutal-input w-full px-3 py-2 text-xs font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-extrabold text-[var(--text-secondary)]">Blood Group *</label>
                  <select
                    value={formData.bloodGroup}
                    onChange={(e) =>
                      setFormData({ ...formData, bloodGroup: e.target.value as BloodGroup })
                    }
                    className="clay-brutal-input w-full px-3 py-2 text-xs font-bold cursor-pointer"
                  >
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-extrabold text-[var(--text-secondary)]">Units Needed</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={formData.unitsNeeded}
                    onChange={(e) =>
                      setFormData({ ...formData, unitsNeeded: parseInt(e.target.value) || 1 })
                    }
                    className="clay-brutal-input w-full px-3 py-2 text-xs font-mono font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-extrabold text-[var(--text-secondary)]">Urgency Level</label>
                  <select
                    value={formData.urgency}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        urgency: e.target.value as 'CRITICAL' | 'HIGH' | 'STANDARD',
                      })
                    }
                    className="clay-brutal-input w-full px-3 py-2 text-xs font-bold cursor-pointer"
                  >
                    <option value="CRITICAL">CRITICAL (Immediate)</option>
                    <option value="HIGH">High (Within 6 Hours)</option>
                    <option value="STANDARD">Standard (Scheduled)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-extrabold text-[var(--text-secondary)]">Needed By</label>
                  <input
                    type="text"
                    placeholder="e.g. Within 2 hours"
                    value={formData.neededBy}
                    onChange={(e) => setFormData({ ...formData, neededBy: e.target.value })}
                    className="clay-brutal-input w-full px-3 py-2 text-xs font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-extrabold text-[var(--text-secondary)]">Contact Person</label>
                  <input
                    type="text"
                    required
                    placeholder="Doctor / Relative"
                    value={formData.contactPerson}
                    onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                    className="clay-brutal-input w-full px-3 py-2 text-xs font-semibold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-extrabold text-[var(--text-secondary)]">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    placeholder="017XXXXXXXX"
                    value={formData.contactPhone}
                    onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                    className="clay-brutal-input w-full px-3 py-2 text-xs font-mono font-bold"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-extrabold text-[var(--text-secondary)]">Case Notes</label>
                <textarea
                  rows={2}
                  placeholder="Surgery scheduled, trauma loss..."
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="clay-brutal-input w-full px-3 py-2 text-xs font-medium resize-none"
                />
              </div>

              <div className="pt-3 border-t-[2.5px] border-[var(--brutal-border)] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="clay-brutal-btn px-4 py-2 bg-[var(--clay-surface-alt)] text-[var(--text-primary)] font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="clay-brutal-btn px-5 py-2 bg-[var(--accent-color)] text-[var(--accent-text)] font-extrabold flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Broadcast Request</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Matched Donors Modal */}
      {matchedDonorsForReq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
          <div className="clay-brutal-modal max-w-xl w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b-[2.5px] border-[var(--brutal-border)]">
              <div>
                <h4 className="font-extrabold text-base text-[var(--text-primary)] flex items-center gap-2">
                  <Users className="w-4 h-4 text-emerald-500" />
                  <span>
                    Compatible Donors for {matchedDonorsForReq.request.patientName} (
                    {matchedDonorsForReq.request.bloodGroup})
                  </span>
                </h4>
                <p className="text-xs text-[var(--text-muted)] font-semibold">
                  {matchedDonorsForReq.matches.length} registered donors available
                </p>
              </div>
              <button
                onClick={() => setMatchedDonorsForReq(null)}
                className="clay-brutal-btn p-1.5 bg-[var(--clay-surface-alt)] text-[var(--text-primary)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-72 overflow-y-auto space-y-2.5 pr-1">
              {matchedDonorsForReq.matches.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)] py-6 text-center font-semibold">
                  No compatible donors currently available in directory.
                </p>
              ) : (
                matchedDonorsForReq.matches.map((d) => {
                  const waUrl = buildWhatsAppUrl(d, senderName);
                  const gmailUrl = buildGmailComposeUrl(d, senderName);
                  const autoMsg = buildAutoBloodMessage(d, senderName);

                  return (
                    <div
                      key={d.id}
                      className="clay-brutal-subcard p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-[var(--text-primary)]">
                            {d.fullName}
                          </span>
                          <span className="clay-brutal-badge px-2 py-0.5 bg-[#ef4444] text-white font-black text-[10px]">
                            {d.bloodGroup}
                          </span>
                        </div>
                        <p className="text-[11px] text-[var(--text-muted)] font-semibold mt-0.5">
                          {d.location || 'Campus'} ·{' '}
                          {user ? (
                            <a href={`tel:${d.phone}`} className="font-mono underline">
                              {d.phone}
                            </a>
                          ) : (
                            'Sign in to contact'
                          )}
                        </p>
                        {copiedSocialId === d.id && (
                          <p className="text-[10px] text-emerald-500 font-bold">
                            Auto-message copied!
                          </p>
                        )}
                      </div>

                      {user && (
                        <div className="flex items-center gap-1.5 shrink-0">
                          {waUrl && (
                            <a
                              href={waUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="clay-brutal-btn p-2 bg-[#10b981] text-white"
                              title="WhatsApp Auto-Message"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                            </a>
                          )}
                          {gmailUrl && (
                            <a
                              href={gmailUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="clay-brutal-btn p-2 bg-[#ea4335] text-white"
                              title="Gmail Auto-Message"
                            >
                              <Mail className="w-3.5 h-3.5" />
                            </a>
                          )}
                          {d.socialLink && (
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(autoMsg).catch(() => {});
                                setCopiedSocialId(d.id);
                                setTimeout(() => setCopiedSocialId(null), 3000);
                                const url = normalizeSocialUrl(d.socialLink, autoMsg);
                                if (url) window.open(url, '_blank', 'noopener,noreferrer');
                              }}
                              className="clay-brutal-btn p-2 bg-[#2563eb] text-white"
                              title="Social Auto-Message"
                            >
                              <Globe className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <a
                            href={`tel:${d.phone}`}
                            className="clay-brutal-btn px-3 py-1.5 bg-[var(--accent-color)] text-[var(--accent-text)] font-extrabold text-xs flex items-center gap-1"
                          >
                            <Phone className="w-3 h-3" />
                            <span>Call</span>
                          </a>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            <div className="pt-3 border-t-[2.5px] border-[var(--brutal-border)] flex justify-end">
              <button
                onClick={() => setMatchedDonorsForReq(null)}
                className="clay-brutal-btn px-4 py-1.5 bg-[var(--clay-surface-alt)] text-[var(--text-primary)] text-xs font-extrabold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
