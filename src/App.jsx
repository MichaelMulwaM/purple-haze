import React, {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  onAuthStateChanged,
  signOut,
  createUserWithEmailAndPassword,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  arrayUnion,
  serverTimestamp,
} from 'firebase/firestore';
import { auth, secondaryAuth, db } from './firebase/config';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import WorkspaceTopBar from './components/WorkspaceTopBar';
import AccountSettingsModal from './components/AccountSettingsModal';
import Footer from './components/Footer';
import LandingPage from './pages/LandingPage';
import './styles/theme.css';

const SignInPage = lazy(() => import('./pages/SignInPage'));
const ResidentPortalPage = lazy(() => import('./pages/ResidentPortalPage'));
const MaintenanceAdminPage = lazy(() => import('./pages/MaintenanceAdminPage'));
const SuperAdminOverviewPage = lazy(() =>
  import('./pages/SuperAdminOverviewPage')
);
const SuperAdminLogsPage = lazy(() => import('./pages/SuperAdminLogsPage'));
const SuperAdminResidentsPage = lazy(() =>
  import('./pages/SuperAdminResidentsPage')
);
const SuperAdminAccessControlPage = lazy(() =>
  import('./pages/SuperAdminAccessControlPage')
);

function getCurrentMonthKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

function getDefaultViewForRole(role) {
  if (role === 'super_admin') return 'super_overview';
  if (role === 'admin') return 'admin';
  if (role === 'resident') return 'resident';
  return 'landing';
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'auto' });
}

const SECTION_TOP_GAP_PX = {
  'how-it-works': -16,
  'visitor-report': -8,
  'contact-footer': 0,
};

function scrollToSection(targetId) {
  const el = document.getElementById(targetId);
  if (!el) return;

  const navbar = document.querySelector('.ph-navbar');
  const navbarHeight = navbar ? navbar.getBoundingClientRect().height : 68;
  const extraGap = SECTION_TOP_GAP_PX[targetId] ?? 0;

  const scroller = document.scrollingElement || document.documentElement;
  const currentScrollY = window.scrollY || scroller.scrollTop || 0;
  const elDocumentTop = el.getBoundingClientRect().top + currentScrollY;
  const targetY = Math.max(0, Math.round(elDocumentTop - navbarHeight - extraGap));

  scroller.scrollTo({ top: targetY, behavior: 'auto' });
  window.scrollTo({ top: targetY, behavior: 'auto' });
}

export function App() {
  const [currentView, setCurrentView] = useState('landing');
  const [residentTab, setResidentTab] = useState('requests');
  const [adminViewMode, setAdminViewMode] = useState('queue');
  const [tickets, setTickets] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [accountSettingsOpen, setAccountSettingsOpen] = useState(false);

  const routeByRole = useCallback((user) => {
    setCurrentUser(user);
    if (user?.role === 'resident') setResidentTab('requests');
    if (user?.role === 'admin') setAdminViewMode('queue');
    setCurrentView(getDefaultViewForRole(user?.role));
    scrollToTop();
  }, []);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setCurrentUser(null);
        setAuthChecking(false);
        return;
      }
      try {
        const snap = await getDoc(doc(db, 'users', firebaseUser.uid));
        if (snap.exists()) {
          const profile = { id: firebaseUser.uid, ...snap.data() };
          if (profile.status === 'suspended') {
            await signOut(auth);
            setCurrentUser(null);
            setCurrentView('signin');
            setAuthChecking(false);
            return;
          }
          setCurrentUser(profile);
          setCurrentView((prev) =>
            prev === 'landing' || prev === 'signin'
              ? getDefaultViewForRole(profile.role)
              : prev
          );
        } else {
          setCurrentUser(null);
        }
      } catch (err) {
        console.error('Failed to load user profile:', err);
      } finally {
        setAuthChecking(false);
      }
    });

    return () => unsubscribeAuth();
  }, []);

  useEffect(() => {
    if (!currentUser) {
      setTickets([]);
      return undefined;
    }

    const ticketsQuery = query(
      collection(db, 'tickets'),
      orderBy('createdTimestamp', 'desc')
    );

    const unsubscribeTickets = onSnapshot(
      ticketsQuery,
      (snapshot) => {
        const loaded = snapshot.docs.map((docSnap) => ({
          ...docSnap.data(),
          firestoreId: docSnap.id,
          id: docSnap.data().id || docSnap.id,
        }));
        setTickets(loaded);
      },
      (err) => {
        console.warn('Tickets listener error:', err.message);
      }
    );

    return () => unsubscribeTickets();
  }, [currentUser]);

  useEffect(() => {
    if (
      !currentUser ||
      (currentUser.role !== 'admin' && currentUser.role !== 'super_admin')
    ) {
      setAccounts([]);
      return undefined;
    }

    const unsubscribeUsers = onSnapshot(
      collection(db, 'users'),
      (snapshot) => {
        const loaded = snapshot.docs.map((docSnap) => ({
          ...docSnap.data(),
          id: docSnap.id,
        }));
        setAccounts(loaded);
      },
      (err) => {
        console.warn('Users listener error:', err.message);
      }
    );

    return () => unsubscribeUsers();
  }, [currentUser]);

  const handleSignOut = useCallback(async () => {
    try {
      await signOut(auth);
      setAccountSettingsOpen(false);
      setCurrentUser(null);
      setResidentTab('requests');
      setAdminViewMode('queue');
      setCurrentView('landing');
      scrollToTop();
    } catch (err) {
      console.error('Sign out failed:', err);
    }
  }, []);

  const handleVisitorReport = useCallback(async (visitorPayload) => {
    const ticketId = `TKT-${Math.floor(4900 + Math.random() * 900)}`;
    const now = new Date();
    const newTicket = {
      id: ticketId,
      title: visitorPayload.title,
      description: visitorPayload.description,
      zone: visitorPayload.zone,
      unit: 'Shared Area',
      urgency: 'Medium',
      status: 'Pending',
      source: 'Visitor',
      submittedBy: 'Anonymous Visitor',
      submittedByEmail: null,
      contactPhone: visitorPayload.contactPhone,
      photoName: visitorPayload.photoName || null,
      photoUrl: visitorPayload.photoUrl || null,
      createdAtIso: now.toISOString(),
      createdAt: now.toLocaleDateString('en-KE', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      monthKey: getCurrentMonthKey(),
      caretakerNote: 'Submitted by visitor—pending caretaker verification.',
      followUps: [],
      createdTimestamp: serverTimestamp(),
    };

    try {
      await setDoc(doc(db, 'tickets', ticketId), newTicket);
    } catch (err) {
      console.error('Failed to submit visitor report:', err);
      throw err;
    }
  }, []);

  const handleCreateTicket = useCallback(async (newTicket) => {
    const ticketId =
      newTicket.id || `TKT-${Math.floor(4900 + Math.random() * 900)}`;
    const now = new Date();
    const payload = {
      ...newTicket,
      id: ticketId,
      monthKey: newTicket.monthKey || getCurrentMonthKey(),
      createdAtIso: newTicket.createdAtIso || now.toISOString(),
      createdAt:
        newTicket.createdAt && newTicket.createdAt !== 'Just now'
          ? newTicket.createdAt
          : now.toLocaleDateString('en-KE', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            }),
      followUps: newTicket.followUps || [],
      createdTimestamp: serverTimestamp(),
    };

    try {
      await setDoc(doc(db, 'tickets', ticketId), payload);
    } catch (err) {
      console.error('Failed to create ticket:', err);
      throw err;
    }
  }, []);

  const handleAddFollowUp = useCallback(
    async (ticketId, note, author, options = {}) => {
      const target = tickets.find(
        (t) => t.id === ticketId || t.firestoreId === ticketId
      );
      const docId = target?.firestoreId || ticketId;
      const isReopening =
        Boolean(options.reopenTicket) || target?.status === 'Solved';

      const updates = {
        status: isReopening ? 'Reopened' : 'Needs Follow-Up',
        followUps: arrayUnion({
          author,
          authorRole: 'resident',
          note,
          reopened: isReopening,
          createdAt: new Date().toLocaleDateString('en-KE', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          }),
        }),
        updatedTimestamp: serverTimestamp(),
      };

      if (isReopening) {
        updates.reopenedAt = new Date().toISOString();
        updates.reopenedBy = author;
      }

      try {
        await updateDoc(doc(db, 'tickets', docId), updates);
      } catch (err) {
        console.error('Failed to add follow-up:', err);
        throw err;
      }
    },
    [tickets]
  );

  const handleUpdateTicket = useCallback(
    async (ticketId, updates) => {
      const target = tickets.find(
        (t) => t.id === ticketId || t.firestoreId === ticketId
      );
      const docId = target?.firestoreId || ticketId;

      const { newFollowUpEntry, ...restUpdates } = updates;
      const payload = {
        ...restUpdates,
        updatedTimestamp: serverTimestamp(),
      };

      if (newFollowUpEntry) {
        payload.followUps = arrayUnion(newFollowUpEntry);
      }

      try {
        await updateDoc(doc(db, 'tickets', docId), payload);
      } catch (err) {
        console.error('Failed to update ticket:', err);
        throw err;
      }
    },
    [tickets]
  );

  const handleCreateAdminAccount = useCallback(async (newStaff) => {
    const tempPassword = newStaff.password || 'PurpleHaze@2026';
    try {
      const cred = await createUserWithEmailAndPassword(
        secondaryAuth,
        newStaff.email.trim(),
        tempPassword
      );

      const staffDoc = {
        id: cred.user.uid,
        name: newStaff.name.trim(),
        email: newStaff.email.trim().toLowerCase(),
        phone: newStaff.phone.trim(),
        unit: newStaff.unit || 'Management / Desk',
        role: newStaff.role || 'admin',
        status: 'active',
        createdAt: serverTimestamp(),
      };

      await setDoc(doc(db, 'users', cred.user.uid), staffDoc);
      await signOut(secondaryAuth);
    } catch (err) {
      console.error('Failed to provision staff account:', err);
      alert(
        err?.message ||
          'Could not create staff login. Ensure the email is not already registered.'
      );
    }
  }, []);

  const handleToggleAccountStatus = useCallback(
    async (accountId) => {
      const target = accounts.find((acc) => acc.id === accountId);
      if (!target) return;

      const nextStatus = target.status === 'active' ? 'suspended' : 'active';
      try {
        await updateDoc(doc(db, 'users', accountId), { status: nextStatus });
      } catch (err) {
        console.error('Failed to toggle account status:', err);
      }
    },
    [accounts]
  );

  const handleDeleteResidentAccount = useCallback(async (accountId) => {
    try {
      await deleteDoc(doc(db, 'users', accountId));
    } catch (err) {
      console.error('Failed to remove resident account:', err);
    }
  }, []);

  const isSignedInPortal =
    Boolean(currentUser) &&
    currentView !== 'landing' &&
    currentView !== 'signin';

  const pendingCount = useMemo(
    () => tickets.filter((t) => t.status === 'Pending').length,
    [tickets]
  );

  const navItems = useMemo(() => {
    if (!currentUser) {
      return currentView === 'landing'
        ? [
            { id: 'landing', label: 'Overview' },
            { id: 'how-it-works', label: 'How It Works' },
            { id: 'visitor-report', label: 'Report as Visitor' },
            { id: 'contact-footer', label: 'Contact' },
          ]
        : [
            { id: 'landing', label: 'Overview' },
            { id: 'contact-footer', label: 'Contact' },
          ];
    }
    if (currentUser.role === 'super_admin') {
      return [
        { id: 'super_overview', label: 'Dashboard & KPIs' },
        { id: 'super_logs', label: 'All Tickets & Logs' },
        { id: 'super_residents', label: 'Residents' },
        { id: 'super_access', label: 'Access Control' },
        { id: 'contact-footer', label: 'Contact Desk' },
      ];
    }
    if (currentUser.role === 'admin') {
      return [
        {
          id: 'admin:queue',
          label: 'Maintenance Queue',
          badge: pendingCount > 0 ? pendingCount : null,
        },
        {
          id: 'admin:all',
          label: 'All Tickets',
          badge: tickets.length > 0 ? tickets.length : null,
        },
        { id: 'contact-footer', label: 'Contact Desk' },
      ];
    }
    return [
      { id: 'resident:requests', label: 'My Tickets' },
      { id: 'resident:report', label: 'Report an Issue' },
      { id: 'contact-footer', label: 'Contact Desk' },
    ];
  }, [currentUser, currentView, pendingCount, tickets.length]);

  const activeSidebarId = useMemo(() => {
    if (currentView === 'resident') {
      return residentTab === 'report' ? 'resident:report' : 'resident:requests';
    }
    if (currentView === 'admin') {
      return adminViewMode === 'byMonth' ? 'admin:all' : 'admin:queue';
    }
    return currentView;
  }, [currentView, residentTab, adminViewMode]);

  const handleNavClick = useCallback(
    (targetId) => {
      if (targetId === 'resident:requests') {
        setResidentTab('requests');
        setCurrentView('resident');
        scrollToTop();
        return;
      }
      if (targetId === 'resident:report') {
        setResidentTab('report');
        setCurrentView('resident');
        scrollToTop();
        return;
      }
      if (targetId === 'admin:queue') {
        setAdminViewMode('queue');
        setCurrentView('admin');
        scrollToTop();
        return;
      }
      if (targetId === 'admin:all') {
        setAdminViewMode('byMonth');
        setCurrentView('admin');
        scrollToTop();
        return;
      }
      if (
        currentView === 'landing' &&
        (targetId === 'how-it-works' ||
          targetId === 'visitor-report' ||
          targetId === 'contact-footer')
      ) {
        scrollToSection(targetId);
        return;
      }
      if (targetId === 'contact-footer') {
        scrollToSection('contact-footer');
        return;
      }
      setCurrentView(targetId);
      scrollToTop();
    },
    [currentView]
  );

  const handleBrandClick = useCallback(() => {
    if (currentUser) {
      if (currentUser.role === 'resident') setResidentTab('requests');
      if (currentUser.role === 'admin') setAdminViewMode('queue');
      setCurrentView(getDefaultViewForRole(currentUser.role));
    } else {
      setCurrentView('landing');
    }
    scrollToTop();
  }, [currentUser]);

  const rightAction = useMemo(
    () =>
      currentUser
        ? {
            label: 'Sign Out',
            variant: 'ghost',
            onClick: handleSignOut,
          }
        : {
            label: currentView === 'signin' ? 'Overview' : 'Portal Sign In',
            variant: currentView === 'signin' ? 'ghost' : 'gold',
            onClick: () => {
              setCurrentView(currentView === 'signin' ? 'landing' : 'signin');
              scrollToTop();
            },
          },
    [currentUser, currentView, handleSignOut]
  );

  const renderPageContent = () => {
    if (currentView === 'landing') {
      return (
        <LandingPage
          currentUser={currentUser}
          onGoToDashboard={() => {
            setCurrentView(getDefaultViewForRole(currentUser?.role));
            scrollToTop();
          }}
          onNavigateToPortal={() => {
            setCurrentView('signin');
            scrollToTop();
          }}
          onSubmitVisitorReport={handleVisitorReport}
        />
      );
    }

    return (
      <Suspense
        fallback={
          <div
            style={{
              padding: '3rem 1rem',
              textAlign: 'center',
              color: 'var(--text-secondary)',
              fontSize: '0.88rem',
            }}
          >
            Loading view...
          </div>
        }
      >
        {currentView === 'signin' && (
          <SignInPage
            onLoginSuccess={routeByRole}
            onRegisterResident={routeByRole}
            onBackToLanding={() => {
              setCurrentView('landing');
              scrollToTop();
            }}
          />
        )}

        {currentView === 'resident' && (
          <ResidentPortalPage
            currentUser={currentUser}
            tickets={tickets}
            onCreateTicket={handleCreateTicket}
            onAddFollowUp={handleAddFollowUp}
            activeTab={residentTab}
            onTabChange={setResidentTab}
          />
        )}

        {currentView === 'admin' && (
          <MaintenanceAdminPage
            currentUser={currentUser}
            tickets={tickets}
            onUpdateTicket={handleUpdateTicket}
            viewMode={adminViewMode}
            onViewModeChange={setAdminViewMode}
          />
        )}

        {currentView === 'super_overview' && (
          <SuperAdminOverviewPage
            currentUser={currentUser}
            tickets={tickets}
            accounts={accounts}
            onOpenLogs={() => {
              setCurrentView('super_logs');
              scrollToTop();
            }}
          />
        )}

        {currentView === 'super_logs' && (
          <SuperAdminLogsPage
            tickets={tickets}
            onBackToOverview={() => {
              setCurrentView('super_overview');
              scrollToTop();
            }}
          />
        )}

        {currentView === 'super_residents' && (
          <SuperAdminResidentsPage
            tickets={tickets}
            accounts={accounts}
            onToggleAccountStatus={handleToggleAccountStatus}
            onDeleteResidentAccount={handleDeleteResidentAccount}
          />
        )}

        {currentView === 'super_access' && (
          <SuperAdminAccessControlPage
            currentUser={currentUser}
            accounts={accounts}
            onCreateAdminAccount={handleCreateAdminAccount}
            onToggleAccountStatus={handleToggleAccountStatus}
          />
        )}
      </Suspense>
    );
  };

  return (
    <ThemeProvider>
      {authChecking ? (
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'var(--bg-canvas)',
            color: 'var(--text-secondary)',
            fontSize: '0.88rem',
            letterSpacing: '0.06em',
          }}
        >
          Restoring Purple Haze session...
        </div>
      ) : isSignedInPortal ? (
        <>
          <div className="ph-portal-shell">
            <div className="ph-portal-body">
              <Sidebar
                currentView={activeSidebarId}
                onNavigate={handleNavClick}
                onBrandClick={handleBrandClick}
                navItems={navItems}
                portalTag="KILELESHWA • NAIROBI"
                currentUser={currentUser}
              />

              <div className="ph-portal-main-col">
                <WorkspaceTopBar
                  currentUser={currentUser}
                  activeView={activeSidebarId}
                  onSignOut={handleSignOut}
                  onOpenAccountSettings={() => setAccountSettingsOpen(true)}
                />
                <main className="ph-portal-content">{renderPageContent()}</main>
                <div id="contact-footer">
                  <Footer />
                </div>
              </div>
            </div>
          </div>

          {accountSettingsOpen && (
            <AccountSettingsModal
              isOpen={accountSettingsOpen}
              currentUser={currentUser}
              onClose={() => setAccountSettingsOpen(false)}
            />
          )}
        </>
      ) : (
        <div className="ph-app">
          <Navbar
            currentView={currentView}
            onNavigate={handleNavClick}
            onBrandClick={handleBrandClick}
            navItems={navItems}
            portalTag="KILELESHWA • NAIROBI"
            rightAction={rightAction}
            currentUser={currentUser}
          />

          <main style={{ flex: 1 }}>{renderPageContent()}</main>

          <div id="contact-footer">
            <Footer />
          </div>
        </div>
      )}
    </ThemeProvider>
  );
}

export default App;