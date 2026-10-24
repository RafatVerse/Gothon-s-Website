import React, { useState, useEffect } from 'react';
import { AdminAuthGate } from '../components/admin/AdminAuthGate';
import { AdminDashboard } from '../components/admin/AdminDashboard';

interface AdminPageProps {
  onExitToSite: () => void;
}

const SESSION_AUTH_KEY = 'gothon_admin_session_active';

export const AdminPage: React.FC<AdminPageProps> = ({ onExitToSite }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return sessionStorage.getItem(SESSION_AUTH_KEY) === 'true';
  });

  const handleAuthenticated = () => {
    sessionStorage.setItem(SESSION_AUTH_KEY, 'true');
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    sessionStorage.removeItem(SESSION_AUTH_KEY);
    setIsAuthenticated(false);
  };

  useEffect(() => {
    // Exclude /admin from search engine indexation
    let robotsMeta = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
    const previousRobots = robotsMeta ? robotsMeta.getAttribute('content') : null;

    if (!robotsMeta) {
      robotsMeta = document.createElement('meta');
      robotsMeta.name = 'robots';
      document.head.appendChild(robotsMeta);
    }
    robotsMeta.setAttribute('content', 'noindex, nofollow');

    return () => {
      if (previousRobots !== null) {
        robotsMeta?.setAttribute('content', previousRobots);
      } else {
        robotsMeta?.setAttribute('content', 'index, follow');
      }
    };
  }, []);

  return isAuthenticated ? (
    <AdminDashboard onLogout={handleLogout} onExitToSite={onExitToSite} />
  ) : (
    <AdminAuthGate onAuthenticated={handleAuthenticated} onCancel={onExitToSite} />
  );
};
