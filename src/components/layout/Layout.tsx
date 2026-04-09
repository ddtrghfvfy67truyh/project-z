import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopBar from './TopBar';

export default function Layout() {
  return (
    <>
      <Sidebar />
      <div className="layout">
        <TopBar />
        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </>
  );
}
