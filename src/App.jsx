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
  writeBatch,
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
  const [navRevision, setNavRevision] = useState(0);
  const [tickets, setTickets] = useState([]);
  const [archivedTickets, setArchivedTickets] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [accountSettingsOpen, setAccountSettingsOpen] = useState(false);

  const [pinnedTickets, setPinnedTickets] = useState({
    resident: null,
    admin: null,
    super_overview: null,
    super_logs: null,
  });

  const setPinnedTicket = useCallback((portalKey, ticketId) => {
    setPinnedTickets((prev) => ({ ...prev, [portalKey]: ticketId }));
  }, []);

  const clearAllPinnedTickets = useCallback(() => {
    setPinnedTickets({
      resident: null,
      admin: null,
      super_overview: null,
      super_logs: null,
    });
    setNavRevision((r) => r + 1);
  }, []);

  const pushNotification = useCallback(
    async ({ targetRole, targetUserId, targetUnit, title, message, ticketId }) => {
      try {
        const notifId = `NTF-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        await setDoc(doc(db, 'notifications', notifId), {
          id: notifId,
          targetRole: targetRole || null,
          targetUserId: targetUserId || null,
          targetUnit: targetUnit || null,
          title,
          message,
          ticketId: ticketId || null,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        console.warn('Notification skipped by rules:', err.message);
      }
    },
    []
  );

  const handleDismissNotification = useCallback(async (notifId) => {
    try {
      await deleteDoc(doc(db, 'notifications', notifId));
    } catch (err) {
      console.warn('Notification dismiss error:', err.message);
    }
  }, []);

  const handleOpenNotification = useCallback(
    async (notif) => {
      const titleLower = (notif.title || '').toLowerCase();
      const isApprovalNotif =
        titleLower.includes('registration') || titleLower.includes('approval');

      if (notif.ticketId) {
        if (currentUser?.role === 'super_admin') {
          setPinnedTicket('super_logs', notif.ticketId);
          setCurrentView('super_logs');
        } else if (currentUser?.role === 'admin') {
          setPinnedTicket('admin', notif.ticketId);
          setAdminViewMode('all');
          setCurrentView('admin');
        } else {
          setPinnedTicket('resident', notif.ticketId);
          setCurrentView('resident');
        }
        scrollToTop();
      } else if (isApprovalNotif) {
        if (currentUser?.role === 'super_admin') {
          clearAllPinnedTickets();
          setCurrentView('super_residents');
        } else if (currentUser?.role === 'admin') {
          clearAllPinnedTickets();
          setAdminViewMode('residents');
          setCurrentView('admin');
        }
        scrollToTop();
      }

      await handleDismissNotification(notif.id);
    },
    [currentUser, setPinnedTicket, clearAllPinnedTickets, handleDismissNotification]
  );

  const routeByRole = useCallback((user) => {
    if (user?.status === 'pending_approval') {
      alert(
        'Your account is awaiting Maintenance Admin approval before you can sign in.'
      );
      signOut(auth).catch(() => {});
      setCurrentUser(null);
      setCurrentView('signin');
      return;
    }
    setCurrentUser(user);
    clearAllPinnedTickets();
    if (user?.role === 'resident') setResidentTab('requests');
    if (user?.role === 'admin') setAdminViewMode('queue');
    setCurrentView(getDefaultViewForRole(user?.role));
    scrollToTop();
  }, [clearAllPinnedTickets]);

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
          if (
            profile.status === 'suspended' ||
            profile.status === 'pending_approval'
          ) {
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
      (err) => console.warn('Tickets listener error:', err.message)
    );

    return () => unsubscribeTickets();
  }, [currentUser]);

  useEffect(() => {
    if (!currentUser || currentUser.role !== 'super_admin') {
      setArchivedTickets([]);
      return undefined;
    }

    const archiveQuery = query(
      collection(db, 'archivedTickets'),
      orderBy('archivedTimestamp', 'desc')
    );

    const unsubscribeArchive = onSnapshot(
      archiveQuery,
      (snapshot) => {
        const loaded = snapshot.docs.map((docSnap) => ({
          ...docSnap.data(),
          firestoreId: docSnap.id,
          id: docSnap.data().id || docSnap.id,
        }));
        setArchivedTickets(loaded);
      },
      (err) => console.warn('Archive listener error:', err.message)
    );

    return () => unsubscribeArchive();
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
      (err) => console.warn('Users listener error:', err.message)
    );

    return () => unsubscribeUsers();
  }, [currentUser]);

  useEffect(() => {
    if (!currentUser) {
      setNotifications([]);
      return undefined;
    }

    const notifQuery = query(
      collection(db, 'notifications'),
      orderBy('createdAt', 'desc')
    );

    const unsubscribeNotifs = onSnapshot(
      notifQuery,
      (snapshot) => {
        const all = snapshot.docs.map((d) => ({ ...d.data(), id: d.id }));
        const relevant = all.filter((n) => {
          if (n.targetUserId && n.targetUserId === currentUser.id) return true;
          if (
            n.targetUnit &&
            currentUser.unit &&
            n.targetUnit === currentUser.unit
          )
            return true;
          if (n.targetRole && n.targetRole === currentUser.role) return true;
          return false;
        });
        setNotifications(relevant);
      },
      (err) => console.warn('Notifications listener error:', err.message)
    );

    return () => unsubscribeNotifs();
  }, [currentUser]);

  const handleSignOut = useCallback(async () => {
    try {
      await signOut(auth);
      setAccountSettingsOpen(false);
      setCurrentUser(null);
      clearAllPinnedTickets();
      setResidentTab('requests');
      setAdminViewMode('queue');
      setCurrentView('landing');
      scrollToTop();
    } catch (err) {
      console.error('Sign out failed:', err);
    }
  }, [clearAllPinnedTickets]);

  const handleVisitorReport = useCallback(
    async (visitorPayload) => {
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
        submittedBy: visitorPayload.visitorName?.trim() || 'Anonymous Visitor',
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

      await setDoc(doc(db, 'tickets', ticketId), newTicket);
      await pushNotification({
        targetRole: 'admin',
        title: `New Visitor Report • #${ticketId}`,
        message: `${newTicket.submittedBy}: ${visitorPayload.title}`,
        ticketId,
      });
      await pushNotification({
        targetRole: 'super_admin',
        title: `New Visitor Report • #${ticketId}`,
        message: `${newTicket.submittedBy}: ${visitorPayload.title}`,
        ticketId,
      });
    },
    [pushNotification]
  );

  const handleCreateTicket = useCallback(
    async (newTicket) => {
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

      await setDoc(doc(db, 'tickets', ticketId), payload);
      await pushNotification({
        targetRole: 'admin',
        title: `New Ticket • #${ticketId}`,
        message: `${payload.unit}: ${payload.title}${
          payload.scheduledDate
            ? ` (Appt: ${payload.scheduledDate} ${payload.scheduledTime || ''})`
            : ''
        }`,
        ticketId,
      });
    },
    [pushNotification]
  );

  const handleEditTicket = useCallback(
    async (ticketId, updates) => {
      const target = tickets.find(
        (t) => t.id === ticketId || t.firestoreId === ticketId
      );
      if (!target || target.status === 'Solved') return;
      const docId = target.firestoreId || ticketId;
      await updateDoc(doc(db, 'tickets', docId), {
        ...updates,
        editedAt: new Date().toISOString(),
        updatedTimestamp: serverTimestamp(),
      });
      await pushNotification({
        targetRole: 'admin',
        title: `Ticket Updated • #${ticketId}`,
        message: `${target.unit} updated "${updates.title || target.title}"${
          updates.scheduledDate
            ? ` • Appt: ${updates.scheduledDate} ${updates.scheduledTime || ''}`
            : ''
        }`,
        ticketId,
      });
    },
    [tickets, pushNotification]
  );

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

      await updateDoc(doc(db, 'tickets', docId), updates);
      await pushNotification({
        targetRole: 'admin',
        title: isReopening
          ? `Ticket Reopened • #${ticketId}`
          : `New Reply • #${ticketId}`,
        message: `${author}: ${note.slice(0, 70)}`,
        ticketId,
      });
    },
    [tickets, pushNotification]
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

      await updateDoc(doc(db, 'tickets', docId), payload);

      if (target?.submittedById || target?.unit) {
        await pushNotification({
          targetUserId: target.submittedById || null,
          targetUnit: target.unit !== 'Shared Area' ? target.unit : null,
          title: restUpdates.counterDate
            ? `Appointment Counter • #${ticketId}`
            : `Status Updated • #${ticketId}`,
          message: restUpdates.counterDate
            ? `Caretaker proposed ${restUpdates.counterDate} ${
                restUpdates.counterTime || ''
              }`
            : `${target.title} → ${restUpdates.status || target.status}`,
          ticketId,
        });
      }
    },
    [tickets, pushNotification]
  );

  const handleApproveResident = useCallback(
    async (accountId) => {
      const target = accounts.find((acc) => acc.id === accountId);
      if (!target) return;
      await updateDoc(doc(db, 'users', accountId), {
        status: 'active',
        approvedAt: serverTimestamp(),
        approvedBy: currentUser?.name || 'Admin',
      });
      await pushNotification({
        targetUserId: accountId,
        title: 'Account Approved',
        message: `Your ${target.unit} account is now active.`,
      });
    },
    [accounts, currentUser, pushNotification]
  );

  const handleRefreshApartment = useCallback(
    async (unitName) => {
      if (!unitName) return;
      const unitTickets = tickets.filter(
        (t) => t.unit === unitName && t.source !== 'Visitor'
      );
      if (unitTickets.length === 0) return;

      const batch = writeBatch(db);
      const nowIso = new Date().toISOString();
      unitTickets.forEach((t) => {
        const docId = t.firestoreId || t.id;
        const archiveRef = doc(db, 'archivedTickets', `${docId}_${Date.now()}`);
        batch.set(archiveRef, {
          ...t,
          archivedFromUnit: unitName,
          archivedAt: nowIso,
          archivedBy: currentUser?.name || 'Super Admin',
          archivedTimestamp: serverTimestamp(),
        });
        batch.delete(doc(db, 'tickets', docId));
      });
      await batch.commit();
    },
    [tickets, currentUser]
  );

  const handleCreateAdminAccount = useCallback(async (newStaff) => {
    const tempPassword = newStaff.password || 'PurpleHaze@2026';
    try {
      const cred = await createUserWithEmailAndPassword(
        secondaryAuth,
        newStaff.email.trim(),
        tempPassword
      );
      await setDoc(doc(db, 'users', cred.user.uid), {
        id: cred.user.uid,
        name: newStaff.name.trim(),
        email: newStaff.email.trim().toLowerCase(),
        phone: newStaff.phone.trim(),
        unit: newStaff.unit || 'Management / Desk',
        role: newStaff.role || 'admin',
        status: 'active',
        createdAt: serverTimestamp(),
      });
      await signOut(secondaryAuth);
    } catch (err) {
      alert(err?.message || 'Could not create staff login.');
    }
  }, []);

  const handleToggleAccountStatus = useCallback(
    async (accountId) => {
      const target = accounts.find((acc) => acc.id === accountId);
      if (!target) return;
      const nextStatus = target.status === 'active' ? 'suspended' : 'active';
      await updateDoc(doc(db, 'users', accountId), { status: nextStatus });
    },
    [accounts]
  );

  const handleDeleteResidentAccount = useCallback(async (accountId) => {
    await deleteDoc(doc(db, 'users', accountId));
  }, []);

  const isSignedInPortal =
    Boolean(currentUser) &&
    currentView !== 'landing' &&
    currentView !== 'signin';

  const openCount = useMemo(
    () => tickets.filter((t) => t.status !== 'Solved').length,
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
          label: 'Open Queue',
          badge: openCount > 0 ? openCount : null,
        },
        { id: 'admin:visitors', label: 'Visitors' },
        { id: 'admin:residents', label: 'Residents' },
        { id: 'admin:solved', label: 'Solved Tickets' },
        {
          id: 'admin:all',
          label: 'All Tickets',
          badge: tickets.length > 0 ? tickets.length : null,
        },
        { id: 'contact-footer', label: 'Contact Desk' },
      ];
    }
    return [
      { id: 'resident:report', label: '+ Report an Issue' },
      { id: 'resident:requests', label: 'My Open Tickets' },
      { id: 'resident:shared', label: 'Shared Tickets' },
      { id: 'resident:solved', label: 'Solved Tickets' },
      { id: 'contact-footer', label: 'Contact Desk' },
    ];
  }, [currentUser, currentView, openCount, tickets.length]);

  const activeSidebarId = useMemo(() => {
    if (currentView === 'resident') return `resident:${residentTab}`;
    if (currentView === 'admin') return `admin:${adminViewMode}`;
    return currentView;
  }, [currentView, residentTab, adminViewMode]);

  const handleNavClick = useCallback(
    (targetId) => {
      if (targetId.startsWith('resident:')) {
        clearAllPinnedTickets();
        setResidentTab(targetId.split(':')[1]);
        setCurrentView('resident');
        scrollToTop();
        return;
      }
      if (targetId.startsWith('admin:')) {
        clearAllPinnedTickets();
        setAdminViewMode(targetId.split(':')[1]);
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
      clearAllPinnedTickets();
      setCurrentView(targetId);
      scrollToTop();
    },
    [currentView, clearAllPinnedTickets]
  );

  const handleBrandClick = useCallback(() => {
    clearAllPinnedTickets();
    if (currentUser) {
      if (currentUser.role === 'resident') setResidentTab('requests');
      if (currentUser.role === 'admin') setAdminViewMode('queue');
      setCurrentView(getDefaultViewForRole(currentUser.role));
    } else {
      setCurrentView('landing');
    }
    scrollToTop();
  }, [currentUser, clearAllPinnedTickets]);

  const rightAction = useMemo(
    () =>
      currentUser
        ? { label: 'Sign Out', variant: 'ghost', onClick: handleSignOut }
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
          <div style={{ padding: '3rem 1rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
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
            key={`resident-${navRevision}`}
            currentUser={currentUser}
            tickets={tickets}
            selectedTicketId={pinnedTickets.resident}
            onSelectTicket={(id) => setPinnedTicket('resident', id)}
            onCreateTicket={handleCreateTicket}
            onEditTicket={handleEditTicket}
            onAddFollowUp={handleAddFollowUp}
            activeTab={residentTab}
            onTabChange={setResidentTab}
          />
        )}

        {currentView === 'admin' && (
          <MaintenanceAdminPage
            key={`admin-${navRevision}`}
            currentUser={currentUser}
            tickets={tickets}
            accounts={accounts}
            selectedId={pinnedTickets.admin}
            onSelectTicket={(id) => setPinnedTicket('admin', id)}
            onUpdateTicket={handleUpdateTicket}
            onApproveResident={handleApproveResident}
            viewMode={adminViewMode}
            onViewModeChange={setAdminViewMode}
          />
        )}

        {currentView === 'super_overview' && (
          <SuperAdminOverviewPage
            key={`super-ov-${navRevision}`}
            currentUser={currentUser}
            tickets={tickets}
            accounts={accounts}
            inspectedTicketId={pinnedTickets.super_overview}
            onInspectTicket={(id) => setPinnedTicket('super_overview', id)}
            onOpenLogs={() => {
              clearAllPinnedTickets();
              setCurrentView('super_logs');
              scrollToTop();
            }}
          />
        )}

        {currentView === 'super_logs' && (
          <SuperAdminLogsPage
            key={`super-logs-${navRevision}`}
            tickets={tickets}
            archivedTickets={archivedTickets}
            inspectedTicketId={pinnedTickets.super_logs}
            onInspectTicket={(id) => setPinnedTicket('super_logs', id)}
            onBackToOverview={() => {
              clearAllPinnedTickets();
              setCurrentView('super_overview');
              scrollToTop();
            }}
          />
        )}

        {currentView === 'super_residents' && (
          <SuperAdminResidentsPage
            tickets={tickets}
            accounts={accounts}
            onApproveResident={handleApproveResident}
            onRefreshApartment={handleRefreshApartment}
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
                  notifications={notifications}
                  onDismissNotification={handleDismissNotification}
                  onOpenNotification={handleOpenNotification}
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