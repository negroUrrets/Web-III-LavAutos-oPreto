import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-brand-indigo p-4">
      <div className="w-full max-w-md rounded-3xl border-2 border-gray-400 bg-brand-pink p-8 text-center">
        <p className="text-5xl font-extrabold text-brand-navy">404</p>
        <h1 className="mt-3 text-xl font-bold text-brand-navy">Página no encontrada</h1>
        <p className="mt-2 text-sm text-brand-navy">La dirección solicitada no existe.</p>
        <Link
          to="/home"
          className="mt-6 inline-block rounded-full bg-brand-green px-6 py-2 font-bold text-white"
        >
          Volver al inicio
        </Link>
      </div>
    </div>
  );
}
