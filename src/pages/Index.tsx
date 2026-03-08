import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useVehicleData } from '@/hooks/useVehicleData';
import { useAlertNotifications } from '@/hooks/useAlertNotifications';
import { useAuth } from '@/hooks/useAuth';
import LoginPage from './LoginPage';
import ForgotPasswordPage from './ForgotPasswordPage';
import ResetPasswordPage from './ResetPasswordPage';
import DashboardPage from './DashboardPage';
import MetricDetailPage from './MetricDetailPage';
import TrackingPage from './TrackingPage';
import AnalyticsPage from './AnalyticsPage';
import ProfilePage from './ProfilePage';
import Navbar from '@/components/Navbar';

const Index = () => {
  const location = useLocation();
  const { user, loading, signOut } = useAuth();
  const { data, history, alerts, drivingBehavior, nearbyObjects, nearestSafe } = useVehicleData(user?.id);

  // Only fire alert notifications when user is authenticated
  useAlertNotifications(user ? alerts : []);

  // Public routes accessible without auth
  if (location.pathname === '/forgot-password') return <ForgotPasswordPage />;
  if (location.pathname === '/reset-password') return <ResetPasswordPage />;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full"
        />
      </div>
    );
  }

  if (!user) {
    return (
      <AnimatePresence mode="wait">
        <motion.div
          key="login"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.5 }}
        >
          <LoginPage />
        </motion.div>
      </AnimatePresence>
    );
  }

  return (
    <div className="max-w-lg mx-auto relative">
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={
          <DashboardPage data={data} history={history} alerts={alerts} drivingBehavior={drivingBehavior}
            nearbyObjects={nearbyObjects} nearestSafe={nearestSafe} />
        } />
        <Route path="/metric/:metric" element={<MetricDetailPage data={data} history={history} />} />
        <Route path="/tracking" element={
          <TrackingPage data={data} drivingBehavior={drivingBehavior}
            nearbyObjects={nearbyObjects} nearestSafe={nearestSafe} />
        } />
        <Route path="/analytics" element={<AnalyticsPage history={history} />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Routes>
      <Navbar onLogout={signOut} />
    </div>
  );
};

export default Index;
