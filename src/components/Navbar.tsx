import React from 'react';
import {
  Camera,
  Home,
  LayoutGrid,
  Palette,
  Printer,
  Settings,
} from 'lucide-react';
import { RouteId } from '../types/snapspace';

interface NavbarProps {
  activeRoute: RouteId;
  onNavigate: (route: RouteId) => void;
  accentColor?: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeRoute,
  onNavigate,
  accentColor = '#C4A574',
}) => {
  const isStudioActive = activeRoute === 'studio' || activeRoute === 'custom-studio';
  const isExportActive = activeRoute === 'export' || activeRoute === 'print-sheet';
  const isBoothActive = activeRoute === 'classic-booth' || activeRoute === 'live-booth';

  const desktopLinks: { id: RouteId; label: string; active: boolean }[] = [
    { id: 'home', label: 'Home', active: activeRoute === 'home' },
    { id: 'themes', label: 'Themes', active: activeRoute === 'themes' },
    { id: 'studio', label: 'Studio', active: isStudioActive },
    { id: 'export', label: 'Export', active: isExportActive },
    { id: 'settings', label: 'Settings', active: activeRoute === 'settings' },
  ];

  const mobileTabs: {
    id: RouteId;
    label: string;
    icon: React.ReactNode;
    active: boolean;
  }[] = [
    {
      id: 'home',
      label: 'Home',
      icon: <Home className="w-5 h-5" />,
      active: activeRoute === 'home',
    },
    {
      id: 'classic-booth',
      label: 'Booth',
      icon: <Camera className="w-5 h-5" />,
      active: isBoothActive,
    },
    {
      id: 'themes',
      label: 'Themes',
      icon: <Palette className="w-5 h-5" />,
      active: activeRoute === 'themes',
    },
    {
      id: 'studio',
      label: 'Studio',
      icon: <LayoutGrid className="w-5 h-5" />,
      active: isStudioActive,
    },
    {
      id: 'export',
      label: 'Export',
      icon: <Printer className="w-5 h-5" />,
      active: isExportActive,
    },
  ];

  return (
    <>
      {/* Desktop Top Bar (3-zone contract) + Compact Mobile Top Bar */}
      <header className="sticky top-0 z-40 bg-[#F6F4F0]/90 backdrop-blur-md border-b border-[#E5E1DB]">
        <div className="max-w-7xl mx-auto px-4 md:px-8 h-12 md:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="font-display text-lg md:text-xl font-bold tracking-tight text-[#202020] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#202020]"
          >
            SNAPSPACE
          </button>

          {/* Zone 2: 5 concise single-line text nav links (Desktop) */}
          <nav
            aria-label="Main navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#737373]"
          >
            {desktopLinks.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => onNavigate(link.id)}
                className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                  link.active
                    ? 'text-[#202020] border-[#202020] font-semibold'
                    : 'border-transparent hover:text-[#202020]'
                }`}
              >
                {link.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: 1 Primary Action (Desktop) / Settings Trigger (Mobile) */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('classic-booth')}
              style={{ backgroundColor: '#202020' }}
              className="hidden md:inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white rounded-lg hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
            >
              Start Booth
            </button>
            <button
              type="button"
              onClick={() => onNavigate('settings')}
              aria-label="Open Settings"
              className="md:hidden min-h-[44px] min-w-[44px] flex items-center justify-center text-[#202020]"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile bottom navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E5E1DB] pb-safe"
      >
        <div className="grid grid-cols-5 h-14 items-center">
          {mobileTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onNavigate(tab.id)}
              className="min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors"
              style={{ color: tab.active ? accentColor : '#737373' }}
            >
              {tab.icon}
              <span
                className={`text-[10px] tracking-tight whitespace-nowrap ${
                  tab.active ? 'font-bold text-[#202020]' : 'font-medium'
                }`}
              >
                {tab.label}
              </span>
            </button>
          ))}
        </div>
      </nav>
    </>
  );
};
