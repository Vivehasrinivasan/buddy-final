import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/ui/Header';
import Sidebar from '../../components/ui/Sidebar';
import AuthGateModal from '../../components/ui/AuthGateModal';
import Icon from '../../components/AppIcon';
import AuthenticationForm from './components/AuthenticationForm';
import SessionIndicator from './components/SessionIndicator';
import QuickActions from './components/QuickActions';
import { useAuth } from '../../context/FlaskAuthContext';
import authService from '../../services/authService';

const SettingsHub = () => {
  const navigate = useNavigate();
  const { currentUser, isAuthenticated: isUserAuthenticated, refreshUser, logout } = useAuth();
  const [hasSettingsAccess, setHasSettingsAccess] = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [pendingPath, setPendingPath] = useState('');
  const [authError, setAuthError] = useState('');
  const [children, setChildren] = useState([]);
  const [childrenLoading, setChildrenLoading] = useState(false);
  const [childrenError, setChildrenError] = useState('');

  const activeChildId = currentUser?.activeChildId || null;

  const user = useMemo(() => {
    if (currentUser) {
      return {
        ...currentUser,
        name: currentUser?.name || [currentUser?.firstName, currentUser?.lastName].filter(Boolean).join(' ') || currentUser?.email,
        isParent: currentUser?.isParent ?? true,
      };
    }

    return {
      isParent: true,
      points: 0,
    };
  }, [currentUser]);

  const fetchChildren = useCallback(async () => {
    setChildrenLoading(true);
    setChildrenError('');
    try {
      const list = await authService.getChildren();
      setChildren(list);
    } catch (error) {
      const message = error?.message || 'Unable to load child profiles.';
      setChildrenError(message);
    } finally {
      setChildrenLoading(false);
    }
  }, []);

  useEffect(() => {
    // Check if user was already authenticated in this session
    const authStatus = sessionStorage.getItem('parentAuthenticated');
    if (!isUserAuthenticated) {
      setHasSettingsAccess(false);
      sessionStorage.removeItem('parentAuthenticated');
      return;
    }

    if (authStatus === 'true') {
      setHasSettingsAccess(true);
    }
  }, [isUserAuthenticated]);

  useEffect(() => {
    if (hasSettingsAccess) {
      fetchChildren();
    } else {
      setChildren([]);
      setChildrenError('');
    }
  }, [hasSettingsAccess, fetchChildren]);

  useEffect(() => {
    if (isUserAuthenticated && !hasSettingsAccess && !showAuthModal) {
      setShowAuthModal(true);
    }
  }, [isUserAuthenticated, hasSettingsAccess, showAuthModal]);

  const handleAuthentication = async (password) => {
    setIsAuthLoading(true);
    setAuthError('');

    try {
      const result = await authService.verifySettingsPassword(password);
      await refreshUser();
      setHasSettingsAccess(true);
      sessionStorage.setItem('parentAuthenticated', 'true');
      await fetchChildren();
      return result;
    } catch (error) {
      const message = error?.message || 'Authentication failed. Please try again.';

      const isSessionIssue = (error?.status === 401 || error?.status === 403) && !/password/i.test(message);

      if (isSessionIssue) {
        setAuthError('Your session has ended. Please sign in again.');
        sessionStorage.removeItem('parentAuthenticated');
        setHasSettingsAccess(false);
        try {
          await logout();
        } catch (logoutError) {
          console.error('Failed to terminate session after authentication error:', logoutError);
        }
        navigate('/sign-in-sign-up');
      } else {
        setAuthError('');
      }

      throw error;
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    setHasSettingsAccess(false);
    sessionStorage.removeItem('parentAuthenticated');
    setChildren([]);
    setChildrenError('');
    setShowAuthModal(false);
    try {
      await logout();
    } finally {
      navigate('/sign-in-sign-up');
    }
  };

  const handleAuthRequired = (targetPath) => {
    setPendingPath(targetPath);
    setShowAuthModal(true);
  };

  const handleModalAuthenticate = async (targetPath) => {
    setHasSettingsAccess(true);
    sessionStorage.setItem('parentAuthenticated', 'true');
    await fetchChildren();
    setShowAuthModal(false);
    if (targetPath) {
      navigate(targetPath);
    }
  };

  const handleCreateChild = useCallback(async (payload) => {
    setChildrenError('');
    try {
      await authService.createChild(payload);
      await refreshUser();
      await fetchChildren();
    } catch (error) {
      const message = error?.message || 'Unable to add child profile.';
      setChildrenError(message);
      throw error;
    }
  }, [fetchChildren, refreshUser]);

  const handleDeleteChild = useCallback(async (childId) => {
    setChildrenError('');
    try {
      await authService.deleteChild(childId);
      await refreshUser();
      await fetchChildren();
    } catch (error) {
      const message = error?.message || 'Unable to remove child.';
      setChildrenError(message);
      throw error;
    }
  }, [fetchChildren, refreshUser]);

  const handleSetActiveChild = useCallback(async (childId) => {
    setChildrenError('');
    try {
      await authService.setActiveChild(childId);
      await refreshUser();
      await fetchChildren();
    } catch (error) {
      const message = error?.message || 'Unable to set active child.';
      setChildrenError(message);
      throw error;
    }
  }, [fetchChildren, refreshUser]);

  const handleChildControlsUpdate = useCallback(async () => {
    // Placeholder for future child control persistence
    return Promise.resolve();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <Header 
        user={user} 
        onSignOut={handleLogout}
      />
      {/* Sidebar */}
      <Sidebar
        isCollapsed={isSidebarCollapsed}
        onToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        user={user}
        onAuthRequired={handleAuthRequired}
      />
      {/* Main Content */}
      <main className={`pt-16 transition-all duration-300 ${
        isSidebarCollapsed ? 'lg:pl-16' : 'lg:pl-60'
      }`}>
        <div className="p-6 max-w-6xl mx-auto">
          {!hasSettingsAccess ? (
            /* Authentication Required View */
            (<div className="min-h-[calc(100vh-8rem)] flex items-center justify-center">
              <div className="w-full max-w-4xl">
                {/* Page Header */}
                <div className="text-center mb-8">
                  <div className="flex items-center justify-center w-20 h-20 bg-primary/10 rounded-full mx-auto mb-4">
                    <Icon name="Settings" size={40} className="text-primary" />
                  </div>
                  <h1 className="text-3xl font-heading font-bold text-foreground mb-2">
                    Settings Hub
                  </h1>
                  <p className="text-lg font-body text-muted-foreground max-w-2xl mx-auto">
                    Manage your BuddySign account, child profiles, and learning preferences with comprehensive parental controls
                  </p>
                </div>

                {/* Authentication Form */}
                <AuthenticationForm
                  onAuthenticate={handleAuthentication}
                  isLoading={isAuthLoading}
                  className="mb-8"
                />
                {authError && (
                  <div className="mt-4 text-center text-sm text-destructive">
                    {authError}
                  </div>
                )}

                {/* Features Preview */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
                  {[
                    {
                      icon: 'Users',
                      title: 'Child Management',
                      description: 'Add, edit, and monitor multiple child profiles with individual progress tracking'
                    },
                    {
                      icon: 'Shield',
                      title: 'Safety Controls',
                      description: 'Set time limits, content restrictions, and secure access controls for peace of mind'
                    },
                    {
                      icon: 'BarChart3',
                      title: 'Progress Analytics',
                      description: 'Detailed reports and insights into learning progress and skill development'
                    }
                  ]?.map((feature, index) => (
                    <div key={index} className="bg-card rounded-lg border border-border p-6 text-center">
                      <div className="flex items-center justify-center w-12 h-12 bg-primary/10 rounded-lg mx-auto mb-4">
                        <Icon name={feature?.icon} size={24} className="text-primary" />
                      </div>
                      <h3 className="text-sm font-heading font-semibold text-card-foreground mb-2">
                        {feature?.title}
                      </h3>
                      <p className="text-xs font-body text-muted-foreground">
                        {feature?.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>)
          ) : (
            /* Authenticated Settings View */
            (<div className="space-y-6">
              {/* Page Header with Session Indicator */}
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-heading font-bold text-foreground mb-2">
                    Settings Hub
                  </h1>
                  <p className="text-sm font-body text-muted-foreground">
                    Welcome back, {(currentUser?.activeChild?.name) || user?.name || 'Parent'}. Manage your account and child settings securely.
                  </p>
                </div>
                <SessionIndicator 
                  onLogout={handleLogout}
                  className="lg:w-80"
                />
              </div>
              {/* Content */}
              <div className="min-h-[400px]">
                <QuickActions 
                  user={user} 
                  children={children}
                  activeChildId={activeChildId}
                  onAddChild={handleCreateChild}
                  onSetActiveChild={handleSetActiveChild}
                  onDeleteChild={handleDeleteChild}
                  onChildControlsUpdate={handleChildControlsUpdate}
                  childrenLoading={childrenLoading}
                  childrenError={childrenError}
                />
              </div>
              {/* Footer Info */}
              <div className="bg-muted/30 rounded-lg p-4 mt-8">
                <div className="flex items-center space-x-3">
                  <Icon name="Info" size={16} className="text-primary" />
                  <div className="text-xs font-caption text-muted-foreground">
                    <p className="mb-1">
                      <strong>Last Updated:</strong> December 25, {new Date()?.getFullYear()} at 6:52 PM
                    </p>
                    <p>
                      All settings are automatically saved and synchronized across your devices. 
                      Changes to child controls take effect immediately.
                    </p>
                  </div>
                </div>
              </div>
            </div>)
          )}
        </div>
      </main>
      {/* Auth Gate Modal */}
      <AuthGateModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onAuthenticate={handleModalAuthenticate}
        targetPath={pendingPath}
      />
    </div>
  );
};

export default SettingsHub;