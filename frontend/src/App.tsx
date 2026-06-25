import React from 'react';
import { createBrowserRouter, RouterProvider, Outlet } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider } from './contexts/AuthContext';
import { SettingsProvider } from './contexts/SettingsContext';
import { GameProvider } from './contexts/GameContext';
import { ToastProvider } from './components/ui/Toast';
import { Layout } from './components/layout/Layout';
import { useAuth } from './hooks/useAuth';
import ProtectedRoute from './components/ProtectedRoute';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import GamePage from './pages/GamePage';
import AchievementsPage from './pages/AchievementsPage';
import LeaderboardPage from './pages/LeaderboardPage';
import SettingsPage from './pages/SettingsPage';

// ── Layout wrapper that injects auth props into Layout ──────
const AuthenticatedLayout: React.FC = () => {
  const { user, logout } = useAuth();

  return (
    <Layout user={user} onLogout={logout}>
      <Outlet />
    </Layout>
  );
};

// ── Root layout: provides AuthProvider → SettingsProvider → GameProvider ──
// AuthProvider uses useNavigate(), so it must live inside the router context.
const RootProviders: React.FC = () => {
  return (
    <AuthProvider>
      <SettingsProvider>
        <GameProvider>
          <Outlet />
        </GameProvider>
      </SettingsProvider>
    </AuthProvider>
  );
};

// ── Router definition ───────────────────────────────────────
const router = createBrowserRouter([
  {
    element: <RootProviders />,
    children: [
      // Public routes (no Layout wrapper)
      {
        path: '/',
        element: <LandingPage />,
      },
      {
        path: '/login',
        element: <LoginPage />,
      },
      {
        path: '/register',
        element: <RegisterPage />,
      },

      // Public route with Layout
      {
        path: '/leaderboard',
        element: <AuthenticatedLayout />,
        children: [
          {
            index: true,
            element: <LeaderboardPage />,
          },
        ],
      },

      // Protected routes with Layout
      {
        element: <ProtectedRoute />,
        children: [
          {
            element: <AuthenticatedLayout />,
            children: [
              {
                path: '/game',
                element: <GamePage />,
              },
              {
                path: '/achievements',
                element: <AchievementsPage />,
              },
              {
                path: '/settings',
                element: <SettingsPage />,
              },
            ],
          },
        ],
      },
    ],
  },
]);

// ── App component ───────────────────────────────────────────
const App: React.FC = () => {
  return (
    <ThemeProvider>
      <ToastProvider>
        <RouterProvider router={router} />
      </ToastProvider>
    </ThemeProvider>
  );
};

export default App;
