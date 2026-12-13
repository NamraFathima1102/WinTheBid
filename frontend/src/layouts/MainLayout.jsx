import { Outlet } from 'react-router-dom';
import Footer from '../components/Footer';
import Navbar from '../components/Navbar';
import SkipLink from '../components/SkipLink';

export default function MainLayout() {
  return (
    <div className="min-h-screen bg-slate-50">
      <SkipLink />
      <Navbar />
      <main id="main" className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
