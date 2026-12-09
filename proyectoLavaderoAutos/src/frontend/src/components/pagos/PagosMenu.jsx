import { NavLink } from 'react-router-dom';

const PAGOS_LINKS = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/pagos/demo', label: 'Demo Pagos' },
];

export default function PagosMenu() {
  return (
    <nav aria-label="Menu de Pagos" className="flex flex-wrap items-center gap-2">
      {PAGOS_LINKS.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          className={({ isActive }) =>
            `rounded-full px-3 py-1 text-sm font-bold ${
              isActive ? 'bg-white text-brand-navy' : 'bg-white/20 text-white'
            }`
          }
        >
          {link.label}
        </NavLink>
      ))}
    </nav>
  );
}
