import { Outlet } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Toasts } from './components/Toasts';
import { TourController } from './tour/TourController';

export default function App() {
  return (
    <>
      <div className="space-bg" />
      <div className="stars" />
      <div className="relative z-[1]">
        <Navbar />
        <main>
          <Outlet />
        </main>
      </div>
      <TourController />
      <Toasts />
    </>
  );
}
