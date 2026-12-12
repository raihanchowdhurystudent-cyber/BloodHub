import React, { useState, useEffect } from 'react';
import { ThemeMode, UIStyleMode } from '../types';
import { useFirebase } from '../contexts/FirebaseContext';
import {
  Droplet,
  Droplets,
  Search,
  X,
  Palette,
  Sliders,
  LayoutDashboard,
  Activity,
  Layers,
  Sparkles,
  Square,
  MessageSquare,
  Terminal,
  Menu,
  ShieldCheck,
  ArrowLeftRight,
  BellRing,
  LogIn,
  LogOut,
  UserCircle2,
} from 'lucide-react';

export type AppTab = 'dashboard' | 'inventory' | 'recipients' | 'bio3d' | 'profile' | 'admin';

interface FloatingNavbarProps {
  currentTheme: ThemeMode;
  onThemeCycle: () => void;
  currentUIStyle: UIStyleMode;
  onUIStyleCycle: () => void;
  onOpenThemeModal: () => void;
  onQuickToggleCreamRed: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  onOpenAccountModal: () => void;
}

export const FloatingNavbar: React.FC<FloatingNavbarProps> = ({
  currentTheme,
  onThemeCycle,
  currentUIStyle,
  onUIStyleCycle,
  onOpenThemeModal,
  onQuickToggleCreamRed,
  searchQuery,
  onSearchChange,
  activeTab,
  onSelectTab,
  onOpenAccountModal,
}) => {
  const { user, isAdmin, signInWithGoogle, logout, isSigningIn, pushEnabled, enablePushAlerts } =
    useFirebase();
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Scroll detection: hide navbar on scroll down, reveal on scroll up
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY > lastScrollY && currentScrollY > 70) {
        setIsVisible(false);
      } else {
        setIsVisible(true);
      }
      setLastScrollY(currentScrollY <= 0 ? 0 : currentScrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  const navItems: { id: AppTab; label: string; icon: React.ElementType }[] = [
    { id: 'dashboard', label: 'Donors', icon: LayoutDashboard },
    { id: 'inventory', label: 'Stock', icon: Layers },
    { id: 'recipients', label: 'Urgent', icon: Activity },
    { id: 'bio3d', label: '3D Cell', icon: Sparkles },
    { id: 'profile', label: 'My Profile', icon: UserCircle2 },
    ...(isAdmin ? [{ id: 'admin' as AppTab, label: 'Admin', icon: ShieldCheck }] : []),
  ];

  const getThemeBadge = (t: ThemeMode) => {
    switch (t) {
      case 'dark-red':
        return { label: 'Red', color: '#ef4444' };
      case 'black':
        return { label: 'Black', color: '#38bdf8' };
      case 'classic-green':
        return { label: 'Green', color: '#10b981' };
      case 'light-aqua':
        return { label: 'Aqua', color: '#06b6d4' };
      case 'brown':
        return { label: 'Brown', color: '#f59e0b' };
      case 'light-yellow':
        return { label: 'Cream', color: '#eab308' };
    }
  };

  const getUIStyleIcon = (style: UIStyleMode) => {
    switch (style) {
      case 'glassmorphism':
        return { icon: Sparkles, label: 'Glass' };
      case 'liquid':
        return { icon: Droplets, label: 'Liquid' };
      case 'claymorphism':
        return { icon: Layers, label: 'Clay' };
      case 'brutalism':
        return { icon: Square, label: 'Brutal' };
      case 'comic':
        return { icon: MessageSquare, label: 'Comic' };
      case 'terminal':
        return { icon: Terminal, label: 'Terminal' };
    }
  };

  const themeBadge = getThemeBadge(currentTheme);
  const uiStyleMeta = getUIStyleIcon(currentUIStyle);
  const UIStyleIcon = uiStyleMeta.icon;

  return (
    <>
      <header
        className={`fixed top-3 sm:top-4 left-0 right-0 z-40 max-w-6xl mx-auto px-3 sm:px-4 transition-all duration-300 ease-out ${
          isVisible
            ? 'translate-y-0 opacity-100 pointer-events-auto'
            : '-translate-y-[140%] opacity-0 pointer-events-none'
        }`}
      >
        <nav className="clay-brutal-nav px-3 py-2 sm:px-5 sm:py-2.5 flex items-center justify-between gap-2">
          {/* Brand Logo & Title */}
          <button
            onClick={() => onSelectTab('dashboard')}
            className="flex items-center space-x-2.5 cursor-pointer group shrink-0 text-left"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-[#ef4444] text-white border-[2.5px] border-[var(--brutal-border)] shadow-[inset_0_3px_6px_rgba(255,255,255,0.35),2px_2px_0px_var(--brutal-shadow)] flex items-center justify-center group-hover:-translate-y-0.5 transition-transform">
              <Droplet className="w-5 h-5 fill-white/40" />
            </div>
            <div className="hidden sm:block">
              <span className="font-extrabold text-base sm:text-lg tracking-tight text-[var(--text-primary)] flex items-center gap-0.5 leading-none font-brutal">
                Blood<span className="text-[var(--accent-color)]">Hub</span>
              </span>
            </div>
          </button>

          {/* Integrated Search Bar inside Navbar */}
          <div className="relative flex-1 max-w-xs md:max-w-sm mx-1 sm:mx-2">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none" />
            <input
              type="text"
              placeholder="Search donor, group (A+), city..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="clay-brutal-input text-xs font-semibold rounded-full pl-8 pr-7 py-1.5 sm:py-2 w-full placeholder:text-[var(--text-muted)]"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Desktop Nav Links */}
          <div className="hidden lg:flex items-center space-x-1 shrink-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectTab(item.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-[var(--accent-color)] text-[var(--accent-text)] border-2 border-[var(--brutal-border)] shadow-[2px_2px_0px_var(--brutal-shadow)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-black/10'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Right Actions: UI Style, Theme Switchers, Alerts, Auth, Account */}
          <div className="flex items-center space-x-1.5 shrink-0">
            {/* UI Style Switcher Button (Glass -> Liquid -> Clay -> Brutal -> Comic -> Terminal) */}
            <button
              onClick={onUIStyleCycle}
              title={`UI Style: ${uiStyleMeta.label}. Click to switch design style.`}
              className="clay-brutal-btn p-2 bg-[var(--clay-surface-alt)] text-[var(--text-primary)] flex items-center justify-center relative"
              aria-label={`Switch UI Style (current: ${uiStyleMeta.label})`}
            >
              <UIStyleIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[var(--accent-color)]" />
            </button>

            {/* Quick 2-Way Red <-> Cream toggle */}
            <button
              onClick={onQuickToggleCreamRed}
              title={
                currentTheme === 'dark-red'
                  ? 'Switch to White Cream / Light Yellow'
                  : 'Switch to Dark Red'
              }
              className="clay-brutal-btn p-2 bg-[var(--clay-surface-alt)] text-[var(--text-primary)] hidden sm:flex items-center justify-center"
            >
              <ArrowLeftRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>

            {/* Theme Cycler */}
            <button
              onClick={onThemeCycle}
              title={`Palette: ${themeBadge.label}. Click to cycle.`}
              className="clay-brutal-btn p-2 bg-[var(--clay-surface-alt)] text-[var(--text-primary)] flex items-center justify-center relative"
            >
              <Palette className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span
                className="absolute -top-1 -right-1 w-3 h-3 rounded-full border-2 border-[var(--brutal-border)]"
                style={{ backgroundColor: themeBadge.color }}
              />
            </button>

            {/* Open Appearance & UI Style Studio */}
            <button
              onClick={onOpenThemeModal}
              title="Appearance & UI Style Studio (6 Styles & 6 Palettes)"
              className="clay-brutal-btn p-2 bg-[var(--clay-surface-alt)] text-[var(--text-primary)] hidden sm:flex items-center justify-center"
            >
              <Sliders className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>

            {/* Instant Alert Opt-in */}
            <button
              onClick={() => enablePushAlerts()}
              title={pushEnabled ? 'Instant Alerts Active' : 'Enable Urgent Alerts'}
              className={`clay-brutal-btn p-2 hidden sm:flex items-center justify-center ${
                pushEnabled
                  ? 'bg-emerald-500 text-white'
                  : 'bg-[var(--clay-surface-alt)] text-[var(--text-primary)]'
              }`}
            >
              <BellRing className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>

            {/* Account Status */}
            {user ? (
              <button
                onClick={onOpenAccountModal}
                title={`Signed in as ${user.email}`}
                className={`clay-brutal-btn px-2.5 py-1.5 text-white text-xs font-bold hidden md:flex items-center gap-1.5 ${
                  isAdmin ? 'bg-[#dc2626]' : 'bg-emerald-600'
                }`}
              >
                {isAdmin ? <ShieldCheck className="w-3.5 h-3.5" /> : <UserCircle2 className="w-3.5 h-3.5" />}
                <span className="max-w-[78px] truncate">
                  {isAdmin ? 'Admin' : user.displayName?.split(' ')[0] || 'Member'}
                </span>
              </button>
            ) : (
              <button
                onClick={signInWithGoogle}
                disabled={isSigningIn}
                title="Sign in with Google"
                className="clay-brutal-btn px-2.5 py-1.5 bg-[var(--accent-color)] text-[var(--accent-text)] text-xs font-bold hidden md:flex items-center gap-1.5"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{isSigningIn ? '...' : 'Sign In'}</span>
              </button>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="clay-brutal-btn lg:hidden p-2 bg-[var(--clay-surface-alt)] text-[var(--text-primary)]"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-x-3 top-20 z-40 lg:hidden clay-brutal-modal p-4 space-y-3">
          <div className="grid grid-cols-2 gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onSelectTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`clay-brutal-btn p-2.5 text-xs font-bold flex items-center gap-2 ${
                    isActive
                      ? 'bg-[var(--accent-color)] text-[var(--accent-text)]'
                      : 'bg-[var(--clay-surface-alt)] text-[var(--text-primary)]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="pt-2 border-t-2 border-[var(--brutal-border)] flex items-center justify-between gap-2 text-xs">
            <button
              onClick={() => {
                if (user) logout();
                else signInWithGoogle();
              }}
              className="clay-brutal-btn px-3 py-1.5 bg-[var(--accent-color)] text-[var(--accent-text)] font-bold flex items-center gap-1.5"
            >
              {user ? <LogOut className="w-3.5 h-3.5" /> : <LogIn className="w-3.5 h-3.5" />}
              <span>{user ? 'Sign Out' : 'Google Sign In'}</span>
            </button>

            <button
              onClick={() => {
                onOpenAccountModal();
                setMobileMenuOpen(false);
              }}
              className="clay-brutal-btn px-3 py-1.5 bg-[var(--clay-surface-alt)] text-[var(--text-primary)] font-bold"
            >
              {isAdmin ? 'Role: Admin' : user ? 'Role: Member' : 'Guest'}
            </button>
          </div>
        </div>
      )}
    </>
  );
};
