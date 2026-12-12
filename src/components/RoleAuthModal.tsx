import React from 'react';
import { useFirebase, SYSTEM_ADMIN_EMAIL } from '../contexts/FirebaseContext';
import {
  ShieldCheck,
  UserCheck,
  X,
  LogIn,
  LogOut,
  BellRing,
  KeyRound,
  User,
} from 'lucide-react';

interface RoleAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenProfile: () => void;
  onOpenAdminPanel: () => void;
}

export const RoleAuthModal: React.FC<RoleAuthModalProps> = ({
  isOpen,
  onClose,
  onOpenProfile,
  onOpenAdminPanel,
}) => {
  const {
    user,
    isAdmin,
    signInWithGoogle,
    logout,
    isSigningIn,
    pushEnabled,
    enablePushAlerts,
    fcmToken,
  } = useFirebase();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65">
      <div className="clay-brutal-modal max-w-lg w-full p-6 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b-[2.5px] border-[var(--brutal-border)]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[var(--accent-color)] text-[var(--accent-text)] border-[2.5px] border-[var(--brutal-border)] shadow-[3px_3px_0px_var(--brutal-shadow)] flex items-center justify-center">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-[var(--text-primary)]">
                Account Security &amp; Access Status
              </h3>
              <p className="text-xs text-[var(--text-muted)] font-semibold">
                Verified Account &amp; Instant Alerts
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

        {/* Identity Card */}
        <div className="clay-brutal-subcard p-4 space-y-3">
          {user ? (
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-extrabold text-[var(--text-primary)] truncate">
                  {user.displayName || user.email}
                </p>
                <p className="text-[11px] font-mono text-[var(--text-muted)] truncate">
                  {user.email}
                </p>
              </div>
              <span
                className={`clay-brutal-badge px-3 py-1 text-[10px] font-black uppercase shrink-0 ${
                  isAdmin ? 'bg-[#dc2626] text-white' : 'bg-[#10b981] text-white'
                }`}
              >
                {isAdmin ? 'System Admin' : 'Verified Member'}
              </span>
            </div>
          ) : (
            <div className="space-y-1">
              <p className="text-sm font-extrabold text-[var(--text-primary)]">
                Not Signed In
              </p>
              <p className="text-xs text-[var(--text-secondary)] font-medium">
                Sign in with Google to submit your personal profile, view donor contacts, and send direct auto-messages.
              </p>
            </div>
          )}

          <div className="pt-2 border-t border-[var(--brutal-border)]/30 text-xs text-[var(--text-secondary)] font-medium space-y-1.5">
            {isAdmin ? (
              <div className="flex items-center gap-2 text-emerald-500 font-bold">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Full System Admin CRUD enabled (Add, Edit, Delete all donors, stock &amp; requests).</span>
              </div>
            ) : (
              <div className="flex items-start gap-2">
                <UserCheck className="w-4 h-4 shrink-0 mt-0.5 text-[var(--accent-color)]" />
                <span>
                  Members have read-only directory access with direct phone/WhatsApp/Gmail/Social auto-messaging, plus their own personal profile. Only <span className="font-mono font-bold">{SYSTEM_ADMIN_EMAIL}</span> has System Admin control.
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            onClick={() => enablePushAlerts()}
            className={`clay-brutal-btn py-2.5 px-3 text-xs font-extrabold flex items-center justify-center gap-1.5 ${
              pushEnabled
                ? 'bg-emerald-500 text-white'
                : 'bg-[var(--clay-surface-alt)] text-[var(--text-primary)]'
            }`}
            title={pushEnabled ? 'Instant push alerts active' : 'Enable Push Alerts'}
          >
            <BellRing className="w-4 h-4" />
            <span>{pushEnabled ? 'Alerts Active' : 'Enable Alerts'}</span>
          </button>

          {user && (
            <button
              onClick={() => {
                onOpenProfile();
                onClose();
              }}
              className="clay-brutal-btn py-2.5 px-3 bg-[var(--clay-surface-alt)] text-[var(--text-primary)] text-xs font-extrabold flex items-center justify-center gap-1.5"
            >
              <User className="w-4 h-4" />
              <span>Open My Profile</span>
            </button>
          )}

          {isAdmin && (
            <button
              onClick={() => {
                onOpenAdminPanel();
                onClose();
              }}
              className="clay-brutal-btn sm:col-span-2 py-2.5 px-3 bg-[#dc2626] text-white text-xs font-extrabold flex items-center justify-center gap-1.5"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Open System Admin Panel</span>
            </button>
          )}
        </div>

        {/* Footer */}
        <div className="pt-3 border-t-[2.5px] border-[var(--brutal-border)] flex items-center justify-between">
          <button
            onClick={onClose}
            className="clay-brutal-btn px-4 py-2 bg-[var(--clay-surface-alt)] text-[var(--text-primary)] text-xs font-bold"
          >
            Close
          </button>

          {user ? (
            <button
              onClick={() => {
                logout();
                onClose();
              }}
              className="clay-brutal-btn px-4 py-2 bg-[#dc2626] text-white text-xs font-extrabold flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          ) : (
            <button
              onClick={signInWithGoogle}
              disabled={isSigningIn}
              className="clay-brutal-btn px-5 py-2 bg-[var(--accent-color)] text-[var(--accent-text)] text-xs font-extrabold flex items-center gap-1.5"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>{isSigningIn ? 'Signing in...' : 'Sign In with Google'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
