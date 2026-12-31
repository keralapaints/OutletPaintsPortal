// The portal's pages, grouped the way the sidebar shows them.
export const NAV_GROUPS = [
  {
    label: 'Daily work',
    items: [
      { to: '/', label: 'Dashboard', icon: 'dashboard', end: true },
      { to: '/entry', label: 'Enter points', icon: 'entry' },
    ],
  },
  {
    label: 'Reports',
    items: [
      { to: '/reports/daily', label: 'Day report', icon: 'day' },
      { to: '/reports/monthly', label: 'Month report', icon: 'month' },
    ],
  },
  {
    label: 'Setup',
    items: [
      { to: '/outlets', label: 'Outlets', icon: 'outlet' },
      { to: '/products', label: 'Products and points', icon: 'product' },
      { to: '/targets', label: 'Targets', icon: 'target' },
      { to: '/settings', label: 'Settings', icon: 'settings' },
    ],
  },
];

// The everyday pages, shown in the bottom bar on phones. Everything else is under "More".
export const QUICK_NAV = [
  { to: '/', label: 'Home', icon: 'dashboard', end: true },
  { to: '/entry', label: 'Enter', icon: 'entry' },
  { to: '/reports/daily', label: 'Day', icon: 'day' },
  { to: '/reports/monthly', label: 'Month', icon: 'month' },
];