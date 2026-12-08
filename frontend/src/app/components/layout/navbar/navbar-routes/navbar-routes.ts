export type NavItem = {
  label: string;
  route: string;
  roles?: string[];
};

export const adminNavItems: NavItem[] = [
  { label: 'Dashboard', route: '/dashboard' },
  { label: 'Felhasználók', route: '/admin/users' },
  { label: 'Ünnepnapok', route: '/admin/holidays' },
  { label: 'Foglalások', route: '/admin/bookings' },
  { label: 'Szolgáltatások listája', route: '/admin/services' },
  { label: 'Új szolgáltató létrehozása', route: '/admin/user-register' },
  { label: 'Új szolgáltatás létrehozása', route: '/admin/services/create' },
];

export const servicerNavItems: NavItem[] = [
  { label: 'Dashboard', route: '/dashboard' },
  { label: 'Szolgáltatásaim', route: '/admin/services' },
  { label: 'Foglalásaim', route: '/admin/bookings' },
];

export const clientNavItems: NavItem[] = [
  { label: 'Foglalásaim', route: '/my-reservations' },
  { label: 'Szolgáltatások', route: '/booking' },
];

export const guestNavItems: NavItem[] = [
  { label: 'Foglalás', route: '/booking/selectService' },
  { label: 'Foglalásaim', route: '/my-reservations' },
  { label: 'Bejelentkezés', route: '/login' },
  { label: 'Regisztráció', route: '/register' },
];
