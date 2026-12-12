import React from 'react';
import { PushNotification } from '../types';
import { ShieldAlert, X, ArrowRight } from 'lucide-react';

interface UrgentNotificationBannerProps {
  notifications: PushNotification[];
  onDismiss: (id: string) => void;
  onViewRequest: () => void;
}

export const UrgentNotificationBanner: React.FC<UrgentNotificationBannerProps> = ({
  notifications,
  onDismiss,
  onViewRequest,
}) => {
  const activeAlerts = notifications.filter((n) => !n.isRead && n.urgency === 'CRITICAL');
  if (activeAlerts.length === 0) return null;

  const currentAlert = activeAlerts[0];

  return (
    <div className="fixed top-20 sm:top-24 inset-x-3 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 z-50 max-w-xl w-full">
      <div className="clay-brutal-card p-3 sm:p-3.5 bg-[#dc2626] text-white flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-[#18181b] text-amber-300 border-2 border-white/40 flex items-center justify-center shrink-0">
            <ShieldAlert className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] uppercase font-black tracking-wider bg-[#18181b] text-amber-300 px-2 py-0.5 rounded-md border border-white/20">
                CRITICAL NEED
              </span>
              {currentAlert.bloodGroup && (
                <span className="text-xs font-black text-amber-200">
                  {currentAlert.bloodGroup} Blood Required
                </span>
              )}
            </div>
            <p className="text-xs text-white font-semibold line-clamp-1 mt-0.5">
              {currentAlert.message}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={onViewRequest}
            className="clay-brutal-btn px-3 py-1.5 bg-[#fef08a] text-[#18181b] text-xs font-extrabold flex items-center gap-1"
          >
            <span>Respond</span>
            <ArrowRight className="w-3 h-3" />
          </button>
          <button
            onClick={() => onDismiss(currentAlert.id)}
            className="clay-brutal-btn p-1.5 bg-[#991b1b] text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
