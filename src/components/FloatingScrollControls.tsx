import React from 'react';
import { ArrowUp, ArrowDown } from 'lucide-react';

export const FloatingScrollControls: React.FC = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToBottom = () => {
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  };

  return (
    <div className="fixed bottom-6 right-5 sm:right-6 z-40 flex flex-col space-y-2.5">
      <button
        onClick={scrollToTop}
        title="Scroll to Top"
        className="clay-brutal-btn w-11 h-11 rounded-2xl bg-[var(--clay-surface)] text-[var(--text-primary)] flex items-center justify-center group"
      >
        <ArrowUp className="w-5 h-5 group-hover:-translate-y-0.5 transition-transform" />
      </button>
      <button
        onClick={scrollToBottom}
        title="Scroll to Bottom"
        className="clay-brutal-btn w-11 h-11 rounded-2xl bg-[var(--clay-surface)] text-[var(--text-primary)] flex items-center justify-center group"
      >
        <ArrowDown className="w-5 h-5 group-hover:translate-y-0.5 transition-transform" />
      </button>
    </div>
  );
};
