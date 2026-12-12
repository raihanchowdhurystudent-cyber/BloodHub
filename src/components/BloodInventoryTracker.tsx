import React, { useState } from 'react';
import { BloodGroup, InventoryItem } from '../types';
import { COMPATIBILITY_RULES } from '../utils/compatibility';
import {
  Layers,
  AlertTriangle,
  Plus,
  Minus,
  CheckCircle2,
  Dna,
  ArrowRight,
  ShieldAlert,
  Clock,
} from 'lucide-react';

interface BloodInventoryTrackerProps {
  inventory: Record<BloodGroup, InventoryItem>;
  onUpdateInventory: (bloodGroup: BloodGroup, delta: number) => void;
  isAdmin: boolean;
  onEmergencyBroadcast: (bloodGroup: BloodGroup) => void;
}

export const BloodInventoryTracker: React.FC<BloodInventoryTrackerProps> = ({
  inventory,
  onUpdateInventory,
  isAdmin,
  onEmergencyBroadcast,
}) => {
  const [selectedRecipientType, setSelectedRecipientType] = useState<BloodGroup>('O+');

  const groups: BloodGroup[] = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'];
  const compatibleDonors = COMPATIBILITY_RULES[selectedRecipientType]?.canReceiveFrom || [];

  const totalUnits = Object.values(inventory).reduce((acc, curr) => acc + curr.units, 0);
  const criticalShortageCount = Object.values(inventory).filter(
    (item) => item.units <= item.criticalThreshold
  ).length;

  return (
    <div className="space-y-7">
      {/* Top Inventory Summary Bar */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="clay-brutal-card p-5 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
              Total Blood Stock Reserve
            </p>
            <h3 className="text-2xl font-black text-[var(--text-primary)] font-mono mt-1 tabular-nums">
              {totalUnits} <span className="text-xs font-bold text-[var(--text-secondary)]">Units</span>
            </h3>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#ef4444] text-white border-[2.5px] border-[var(--brutal-border)] shadow-[3px_3px_0px_var(--brutal-shadow)] flex items-center justify-center">
            <Layers className="w-6 h-6" />
          </div>
        </div>

        <div className="clay-brutal-card p-5 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
              Low Stock Warnings
            </p>
            <h3 className="text-2xl font-black text-[var(--text-primary)] font-mono mt-1 tabular-nums">
              {criticalShortageCount}{' '}
              <span className="text-xs font-bold text-[var(--text-secondary)]">Groups in Deficit</span>
            </h3>
          </div>
          <div
            className={`w-12 h-12 rounded-2xl border-[2.5px] border-[var(--brutal-border)] shadow-[3px_3px_0px_var(--brutal-shadow)] flex items-center justify-center ${
              criticalShortageCount > 0 ? 'bg-[#f59e0b] text-[#18181b]' : 'bg-[#10b981] text-white'
            }`}
          >
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>

        <div className="clay-brutal-card p-5 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
              Cold Chain Storage
            </p>
            <h3 className="text-lg font-extrabold text-[var(--text-primary)] mt-1">
              2°C – 6°C Regulated
            </h3>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#0ea5e9] text-white border-[2.5px] border-[var(--brutal-border)] shadow-[3px_3px_0px_var(--brutal-shadow)] flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
        </div>
      </section>

      {/* 8 Blood Group Inventory Gauges */}
      <section className="clay-brutal-card p-6 space-y-5">
        <div className="flex items-center justify-between flex-wrap gap-2 pb-4 border-b-[2.5px] border-[var(--brutal-border)]">
          <div>
            <h3 className="text-lg font-extrabold text-[var(--text-primary)] flex items-center gap-2">
              <Layers className="w-5 h-5 text-[var(--accent-color)]" />
              <span>Real-Time Blood Bank Inventory</span>
            </h3>
            <p className="text-xs text-[var(--text-muted)] font-semibold mt-0.5">
              Live capacity monitoring across all 8 ABO/Rh phenotypes
            </p>
          </div>
          {!isAdmin && (
            <span className="clay-brutal-badge text-[11px] font-bold bg-[var(--clay-surface-alt)] text-[var(--text-primary)] px-3 py-1">
              View Only · Managed by System Admin
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {groups.map((bg) => {
            const item = inventory[bg] || {
              bloodGroup: bg,
              units: 10,
              capacity: 50,
              criticalThreshold: 5,
              lastUpdated: 'Today',
            };

            const percentage = Math.min(100, Math.round((item.units / item.capacity) * 100));
            const isCritical = item.units <= item.criticalThreshold;
            const isOptimal = percentage >= 50;

            return (
              <div
                key={bg}
                className="clay-brutal-subcard p-4 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="clay-brutal-badge px-3 py-1 bg-[#ef4444] text-white font-black text-sm">
                      {bg}
                    </span>
                    <span
                      className={`clay-brutal-badge text-[10px] font-black uppercase px-2 py-0.5 ${
                        isCritical
                          ? 'bg-[#dc2626] text-white'
                          : isOptimal
                          ? 'bg-[#10b981] text-white'
                          : 'bg-[#f59e0b] text-[#18181b]'
                      }`}
                    >
                      {isCritical ? 'Critical Low' : isOptimal ? 'Optimal' : 'Moderate'}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between items-baseline">
                      <span className="text-2xl font-black text-[var(--text-primary)] font-mono tabular-nums">
                        {item.units}
                      </span>
                      <span className="text-xs text-[var(--text-muted)] font-mono font-bold">
                        / {item.capacity} units
                      </span>
                    </div>

                    <div className="w-full h-3 rounded-full bg-[var(--clay-input)] overflow-hidden border-2 border-[var(--brutal-border)]">
                      <div
                        className={`h-full transition-all duration-300 ${
                          isCritical
                            ? 'bg-red-500'
                            : isOptimal
                            ? 'bg-emerald-500'
                            : 'bg-amber-400'
                        }`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t-2 border-[var(--brutal-border)] flex items-center justify-between">
                  {isAdmin ? (
                    <div className="flex items-center gap-1.5 w-full justify-between">
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => onUpdateInventory(bg, -1)}
                          disabled={item.units <= 0}
                          title="Dispense 1 Unit"
                          className="clay-brutal-btn p-1.5 bg-[var(--clay-surface)] text-[var(--text-primary)] disabled:opacity-40"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onUpdateInventory(bg, 1)}
                          title="Add 1 Unit"
                          className="clay-brutal-btn p-1.5 bg-[var(--clay-surface)] text-[var(--text-primary)]"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {isCritical && (
                        <button
                          onClick={() => onEmergencyBroadcast(bg)}
                          className="clay-brutal-btn px-2.5 py-1 bg-[#dc2626] text-white text-[10px] font-black flex items-center gap-1"
                        >
                          <ShieldAlert className="w-3 h-3" />
                          <span>Alert</span>
                        </button>
                      )}
                    </div>
                  ) : (
                    <span className="text-[10px] font-bold text-[var(--text-muted)]">
                      Updated {item.lastUpdated}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Compatibility Calculator */}
      <section className="clay-brutal-card p-6 space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#0ea5e9] text-white border-[2.5px] border-[var(--brutal-border)] shadow-[3px_3px_0px_var(--brutal-shadow)] flex items-center justify-center">
            <Dna className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-extrabold text-base text-[var(--text-primary)]">
              Interactive Blood Compatibility Matcher
            </h4>
            <p className="text-xs text-[var(--text-muted)] font-semibold">
              Select recipient phenotype to inspect compatible donor reserves
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-extrabold text-[var(--text-secondary)] mr-1">
            Recipient Blood Group:
          </span>
          {groups.map((group) => (
            <button
              key={group}
              onClick={() => setSelectedRecipientType(group)}
              className={`clay-brutal-btn px-3.5 py-1.5 text-xs font-extrabold ${
                selectedRecipientType === group
                  ? 'bg-[var(--accent-color)] text-[var(--accent-text)]'
                  : 'bg-[var(--clay-surface-alt)] text-[var(--text-primary)]'
              }`}
            >
              {group}
            </button>
          ))}
        </div>

        <div className="clay-brutal-subcard p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-primary)]">
            <span>Recipient ({selectedRecipientType})</span>
            <ArrowRight className="w-4 h-4 text-[var(--accent-color)]" />
            <span>Safely receives red blood cells from:</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
            {compatibleDonors.map((donorGroup) => {
              const stock = inventory[donorGroup]?.units || 0;
              return (
                <div
                  key={donorGroup}
                  className="clay-brutal-card p-2.5 flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    <span className="font-extrabold">{donorGroup}</span>
                  </div>
                  <span className="font-mono font-bold text-emerald-500">{stock}u</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
