import { Navigate, Route, Routes } from 'react-router-dom';
import RequireRole from './components/RequireRole';
import { DemoRoleSwitcher } from './context/AuthContext';
import AdminLayout from './layouts/AdminLayout';
import MainLayout from './layouts/MainLayout';
import UserLayout from './layouts/UserLayout';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AuctionManagementPage from './pages/admin/AuctionManagementPage';
import CategoryManagementPage from './pages/admin/CategoryManagementPage';
import PlatformStatisticsPage from './pages/admin/PlatformStatisticsPage';
import UserManagementPage from './pages/admin/UserManagementPage';
import AboutPage from './pages/public/AboutPage';
import AuctionDetailsPage from './pages/public/AuctionDetailsPage';
import BrowseAuctionsPage from './pages/public/BrowseAuctionsPage';
import ContactPage from './pages/public/ContactPage';
import FaqPage from './pages/public/FaqPage';
import HomePage from './pages/public/HomePage';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';
import CreateAuctionPage from './pages/user/CreateAuctionPage';
import EditAuctionPage from './pages/user/EditAuctionPage';
import LostAuctionsPage from './pages/user/LostAuctionsPage';
import MyAuctionsPage from './pages/user/MyAuctionsPage';
import MyBidsPage from './pages/user/MyBidsPage';
import MyProfilePage from './pages/user/MyProfilePage';
import NotificationsPage from './pages/user/NotificationsPage';
import UserDashboardPage from './pages/user/UserDashboardPage';
import WonAuctionsPage from './pages/user/WonAuctionsPage';

export default function App() {
  return (
    <>
      <Routes>
        <Route element={<MainLayout />}>
          <Route index element={<HomePage />} />
          <Route path="auctions" element={<BrowseAuctionsPage />} />
          <Route path="auctions/:id" element={<AuctionDetailsPage />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="faq" element={<FaqPage />} />
        </Route>

        <Route element={<RequireRole allow={['USER']} />}>
          <Route element={<UserLayout />}>
            <Route path="dashboard" element={<UserDashboardPage />} />
            <Route path="profile" element={<MyProfilePage />} />
            <Route path="my-auctions" element={<MyAuctionsPage />} />
            <Route path="my-auctions/:id/edit" element={<EditAuctionPage />} />
            <Route path="my-bids" element={<MyBidsPage />} />
            <Route path="won" element={<WonAuctionsPage />} />
            <Route path="lost" element={<LostAuctionsPage />} />
            <Route path="sell" element={<CreateAuctionPage />} />
            <Route path="notifications" element={<NotificationsPage />} />
          </Route>
        </Route>

        <Route element={<RequireRole allow={['ADMIN']} />}>
          <Route element={<AdminLayout />}>
            <Route path="admin" element={<AdminDashboardPage />} />
            <Route path="admin/users" element={<UserManagementPage />} />
            <Route path="admin/auctions" element={<AuctionManagementPage />} />
            <Route path="admin/categories" element={<CategoryManagementPage />} />
            <Route path="admin/statistics" element={<PlatformStatisticsPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <DemoRoleSwitcher />
    </>
  );
}
