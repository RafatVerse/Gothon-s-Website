import React, { useState, useEffect } from 'react';
import { Fingerprint } from 'lucide-react';
import { AdminAuthGate } from '../components/admin/AdminAuthGate';
import { AdminDashboard } from '../components/admin/AdminDashboard';
import { adminLogout, checkAdminSession } from '../lib/adminApi';

interface AdminPageProps {
  onExitToSite: () => void;
}

export const AdminPage: React.FC<AdminPageProps> = ({ onExitToSite }) => {
  const [checkingSession, setCheckingSession] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    let active = true;
    checkAdminSession()
      .then((authed) => {
        if (active) setIsAuthenticated(authed);
      })
      .finally(() => {
        if (active) setCheckingSession(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleAuthenticated = () => {
    setIsAuthenticated(true);
  };

  const handleLogout = async () => {
    try {
      await adminLogout();
    } catch {
      // Clear local UI state even if network fails
    } finally {
      setIsAuthenticated(false);
    }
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

  if (checkingSession) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center p-6 bg-[#07080b] font-sans">
        <div className="relative flex items-center justify-center">
          <div className="w-12 h-12 rounded-full border-2 border-[#8A0A9D]/30 border-t-[#8A0A9D] animate-spin" />
          <Fingerprint className="w-5 h-5 text-[#8A0A9D] absolute" />
        </div>
        <p className="text-xs font-medium text-[#8e90a2] tracking-wider uppercase mt-4">
          Verifying Session...
        </p>
      </div>
    );
  }

  return isAuthenticated ? (
    <AdminDashboard onLogout={handleLogout} onExitToSite={onExitToSite} />
  ) : (
    <AdminAuthGate onAuthenticated={handleAuthenticated} onCancel={onExitToSite} />
  );
};
