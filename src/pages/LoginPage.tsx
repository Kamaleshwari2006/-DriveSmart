import RoadAnimation from '@/components/login/RoadAnimation';
import HUDElements from '@/components/login/HUDElements';
import LoginForm from '@/components/login/LoginForm';

const LoginPage = () => {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-background">
      {/* Animated road background */}
      <RoadAnimation />

      {/* HUD overlay elements */}
      <HUDElements />

      {/* Login form */}
      <LoginForm />
    </div>
  );
};

export default LoginPage;
