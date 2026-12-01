import { useCallback, useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Edit3,
  KeyRound,
  LogOut,
  Plus,
  RefreshCw,
  Trash2,
  Upload,
} from 'lucide-react';
import { studioConfig } from '../config/studio';
import { useProjects } from '../context/ProjectsContext';
import type { ProjectItem, ProjectStatus } from '../data/projects';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

interface BookingRecord {
  bookingId: string;
  name: string;
  email: string;
  whatsapp: string;
  businessName?: string;
  packageName: string;
  packagePrice: number;
  depositAmount: number;
  kickoffDate: string;
  paymentMethod?: string;
  senderName?: string;
  transferReference?: string;
  notes?: string;
  adminNotes?: string;
  status: string;
  createdAt: string;
}

interface EnquiryRecord {
  id: string;
  source: string;
  name: string;
  email?: string;
  contact?: string;
  company?: string;
  businessType?: string;
  projectType?: string;
  budget?: string;
  description?: string;
  notes?: string;
  status?: 'new' | 'contacted' | 'archived';
  createdAt: string;
}

type AdminTab = 'projects' | 'bookings' | 'enquiries';

const BOOKING_STATUS_OPTIONS = [
  { value: 'awaiting_transfer', label: 'Awaiting Transfer' },
  { value: 'pending_verification', label: 'Pending Verification' },
  { value: 'verified_deposit', label: 'Verified Deposit' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
] as const;

function formatNaira(amount: number): string {
  return `₦${Number(amount || 0).toLocaleString('en-NG')}`;
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-NG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export function AdminPage() {
  useDocumentMeta({
    title: `Studio Admin — ${studioConfig.name}`,
    description: 'Studio operations dashboard for projects, bookings, transfers, and enquiries.',
  });

  const { projects, setProjectsFromAdmin, refreshProjects } = useProjects();

  // Bearer token held strictly in memory (never localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [authStatus, setAuthStatus] = useState<{
    checked: boolean;
    needsSetup: boolean;
    mode: string;
  }>({ checked: false, needsSetup: false, mode: 'unclaimed' });

  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('projects');
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Project filters & forms
  const [projectFilter, setProjectFilter] = useState<'all' | ProjectStatus>('all');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [confirmDeleteProjectId, setConfirmDeleteProjectId] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [newProj, setNewProj] = useState({
    title: '',
    category: '',
    status: 'in-development' as ProjectStatus,
    year: 'In Progress',
    locationOrDomain: 'Nigeria / Web',
    liveUrl: '',
    heroImage: '/assets/aistudio/Screenshot_2026-11-30_at_13.50.55_85108c33.png',
    shortDescription: '',
    overview: '',
    technologiesText: 'React, TypeScript, Tailwind CSS',
    featuresText: '',
  });

  const [editProj, setEditProj] = useState({
    title: '',
    category: '',
    status: 'live' as ProjectStatus,
    year: '',
    locationOrDomain: '',
    liveUrl: '',
    heroImage: '',
    shortDescription: '',
  });

  // Booking filters & inline edit state
  const [bookingFilter, setBookingFilter] = useState<string>('all');
  const [bookingEdits, setBookingEdits] = useState<
    Record<string, { status: string; transferReference: string; adminNotes: string }>
  >({});
  const [confirmDeleteBookingId, setConfirmDeleteBookingId] = useState<string | null>(null);

  // Enquiry filter & confirm delete
  const [enquiryFilter, setEnquiryFilter] = useState<string>('all');
  const [confirmDeleteEnquiryId, setConfirmDeleteEnquiryId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/admin/auth/status')
      .then((res) => res.json())
      .then((data: { needsSetup?: boolean; mode?: string }) => {
        if (!active) return;
        setAuthStatus({
          checked: true,
          needsSetup: Boolean(data.needsSetup),
          mode: data.mode || 'claimed',
        });
      })
      .catch(() => {
        if (!active) return;
        setAuthStatus({ checked: true, needsSetup: false, mode: 'claimed' });
      });
    return () => {
      active = false;
    };
  }, []);

  const authFetch = useCallback(
    async (url: string, init?: RequestInit) => {
      const headers = new Headers(init?.headers);
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      if (init?.body && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      const res = await fetch(url, { ...init, headers });
      if (res.status === 401) {
        setToken(null);
        setAuthError('Your admin session expired. Please sign in again.');
      }
      return res;
    },
    [token]
  );

  const loadAdminWorkspace = useCallback(async () => {
    if (!token) return;
    setLoadingData(true);
    try {
      const [projRes, bookRes, enqRes] = await Promise.all([
        authFetch('/api/admin/projects'),
        authFetch('/api/admin/bookings'),
        authFetch('/api/admin/enquiries'),
      ]);

      if (projRes.ok) {
        const d = (await projRes.json()) as { projects?: ProjectItem[] };
        if (Array.isArray(d.projects)) setProjectsFromAdmin(d.projects);
      }
      if (bookRes.ok) {
        const d = (await bookRes.json()) as { bookings?: BookingRecord[] };
        const list = Array.isArray(d.bookings) ? d.bookings : [];
        setBookings(list);
        const editMap: Record<string, { status: string; transferReference: string; adminNotes: string }> = {};
        list.forEach((b) => {
          editMap[b.bookingId] = {
            status: b.status || 'awaiting_transfer',
            transferReference: b.transferReference || '',
            adminNotes: b.adminNotes || '',
          };
        });
        setBookingEdits(editMap);
      }
      if (enqRes.ok) {
        const d = (await enqRes.json()) as { enquiries?: EnquiryRecord[] };
        setEnquiries(Array.isArray(d.enquiries) ? d.enquiries : []);
      }
    } catch {
      setNotice({ type: 'err', text: 'Failed to load studio admin data.' });
    } finally {
      setLoadingData(false);
    }
  }, [authFetch, setProjectsFromAdmin, token]);

  useEffect(() => {
    if (token) {
      void loadAdminWorkspace();
    }
  }, [token, loadAdminWorkspace]);

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');

    if (authStatus.needsSetup) {
      if (passwordInput.length < 8) {
        setAuthError('Choose a password with at least 8 characters.');
        return;
      }
      if (passwordInput !== confirmPasswordInput) {
        setAuthError('Passwords do not match.');
        return;
      }
    }

    setAuthSubmitting(true);
    try {
      const endpoint = authStatus.needsSetup ? '/api/admin/auth/setup' : '/api/admin/auth/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Authentication failed.');
        return;
      }
      setToken(data.token);
      setPasswordInput('');
      setConfirmPasswordInput('');
      setAuthStatus((prev) => ({ ...prev, needsSetup: false }));
    } catch {
      setAuthError('Network error while contacting server.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleScreenshotUpload = async (
    e: ChangeEvent<HTMLInputElement>,
    target: 'new' | 'edit'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setNotice({ type: 'err', text: 'Please select a PNG, JPG, or WebP screenshot.' });
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setNotice({ type: 'err', text: 'Screenshot must be under 4 MB.' });
      return;
    }

    setUploadingImage(true);
    setNotice(null);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const result = String(reader.result || '');
        const res = await authFetch('/api/admin/upload', {
          method: 'POST',
          body: JSON.stringify({ contentType: file.type, base64Data: result }),
        });
        const data = (await res.json()) as { url?: string; error?: string };
        if (!res.ok || !data.url) {
          setNotice({ type: 'err', text: data.error || 'Failed to upload screenshot.' });
          return;
        }
        if (target === 'new') {
          setNewProj((prev) => ({ ...prev, heroImage: data.url! }));
        } else {
          setEditProj((prev) => ({ ...prev, heroImage: data.url! }));
        }
        setNotice({ type: 'ok', text: 'Screenshot uploaded and linked.' });
      } catch {
        setNotice({ type: 'err', text: 'Upload failed. Please try again.' });
      } finally {
        setUploadingImage(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreateProject = async (e: FormEvent) => {
    e.preventDefault();
    setNotice(null);

    const technologies = newProj.technologiesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const implementedFeatures = newProj.featuresText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const res = await authFetch('/api/admin/projects', {
      method: 'POST',
      body: JSON.stringify({
        title: newProj.title,
        category: newProj.category,
        status: newProj.status,
        year: newProj.status === 'live' ? newProj.year || String(new Date().getFullYear()) : 'In Progress',
        locationOrDomain: newProj.locationOrDomain,
        liveUrl: newProj.liveUrl,
        heroImage: newProj.heroImage,
        shortDescription: newProj.shortDescription,
        overview: newProj.overview || newProj.shortDescription,
        technologies: technologies.length > 0 ? technologies : ['React & TypeScript'],
        implementedFeatures:
          implementedFeatures.length > 0 ? implementedFeatures : [newProj.shortDescription],
      }),
    });

    const data = (await res.json()) as { projects?: ProjectItem[]; error?: string };
    if (!res.ok || !data.projects) {
      setNotice({ type: 'err', text: data.error || 'Could not create project.' });
      return;
    }

    setProjectsFromAdmin(data.projects);
    setShowAddForm(false);
    setNewProj({
      title: '',
      category: '',
      status: 'in-development',
      year: 'In Progress',
      locationOrDomain: 'Nigeria / Web',
      liveUrl: '',
      heroImage: '/assets/aistudio/Screenshot_2026-11-30_at_13.50.55_85108c33.png',
      shortDescription: '',
      overview: '',
      technologiesText: 'React, TypeScript, Tailwind CSS',
      featuresText: '',
    });
    setNotice({ type: 'ok', text: 'New project added to portfolio.' });
  };

  const handleToggleProjectStatus = async (project: ProjectItem) => {
    setNotice(null);
    const nextStatus: ProjectStatus = project.status === 'live' ? 'in-development' : 'live';
    const res = await authFetch(`/api/admin/projects/${project.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: nextStatus }),
    });
    const data = (await res.json()) as { projects?: ProjectItem[]; error?: string };
    if (!res.ok || !data.projects) {
      setNotice({ type: 'err', text: data.error || 'Failed to update project status.' });
      return;
    }
    setProjectsFromAdmin(data.projects);
    setNotice({
      type: 'ok',
      text: `${project.title} moved to ${nextStatus === 'live' ? 'Live Projects' : 'Currently Building'}.`,
    });
  };

  const startEditingProject = (project: ProjectItem) => {
    setEditingProjectId(project.id);
    setEditProj({
      title: project.title,
      category: project.category,
      status: project.status,
      year: project.year,
      locationOrDomain: project.locationOrDomain,
      liveUrl: project.liveUrl || '',
      heroImage: project.heroImage,
      shortDescription: project.shortDescription,
    });
  };

  const handleSaveProjectEdit = async (id: string) => {
    setNotice(null);
    const res = await authFetch(`/api/admin/projects/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(editProj),
    });
    const data = (await res.json()) as { projects?: ProjectItem[]; error?: string };
    if (!res.ok || !data.projects) {
      setNotice({ type: 'err', text: data.error || 'Could not update project.' });
      return;
    }
    setProjectsFromAdmin(data.projects);
    setEditingProjectId(null);
    setNotice({ type: 'ok', text: 'Project details saved.' });
  };

  const handleDeleteProject = async (id: string) => {
    setNotice(null);
    const res = await authFetch(`/api/admin/projects/${id}`, { method: 'DELETE' });
    const data = (await res.json()) as { projects?: ProjectItem[]; error?: string };
    if (!res.ok || !data.projects) {
      setNotice({ type: 'err', text: data.error || 'Could not delete project.' });
      return;
    }
    setProjectsFromAdmin(data.projects);
    setConfirmDeleteProjectId(null);
    setNotice({ type: 'ok', text: 'Project removed from portfolio.' });
  };

  const handleUpdateBooking = async (bookingId: string) => {
    const draft = bookingEdits[bookingId];
    if (!draft) return;
    setNotice(null);
    const res = await authFetch(`/api/admin/bookings/${bookingId}`, {
      method: 'PATCH',
      body: JSON.stringify(draft),
    });
    const data = (await res.json()) as { bookings?: BookingRecord[]; error?: string };
    if (!res.ok || !data.bookings) {
      setNotice({ type: 'err', text: data.error || 'Could not update booking.' });
      return;
    }
    setBookings(data.bookings);
    setNotice({ type: 'ok', text: `Booking ${bookingId} updated.` });
  };

  const handleDeleteBooking = async (bookingId: string) => {
    setNotice(null);
    const res = await authFetch(`/api/admin/bookings/${bookingId}`, { method: 'DELETE' });
    const data = (await res.json()) as { bookings?: BookingRecord[]; error?: string };
    if (!res.ok || !data.bookings) {
      setNotice({ type: 'err', text: data.error || 'Could not delete booking.' });
      return;
    }
    setBookings(data.bookings);
    setConfirmDeleteBookingId(null);
    setNotice({ type: 'ok', text: `Booking ${bookingId} deleted.` });
  };

  const handleUpdateEnquiryStatus = async (id: string, status: 'new' | 'contacted' | 'archived') => {
    setNotice(null);
    const res = await authFetch(`/api/admin/enquiries/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    const data = (await res.json()) as { enquiries?: EnquiryRecord[]; error?: string };
    if (!res.ok || !data.enquiries) {
      setNotice({ type: 'err', text: data.error || 'Could not update enquiry.' });
      return;
    }
    setEnquiries(data.enquiries);
    setNotice({ type: 'ok', text: `Enquiry ${id} marked as ${status}.` });
  };

  const handleDeleteEnquiry = async (id: string) => {
    setNotice(null);
    const res = await authFetch(`/api/admin/enquiries/${id}`, { method: 'DELETE' });
    const data = (await res.json()) as { enquiries?: EnquiryRecord[]; error?: string };
    if (!res.ok || !data.enquiries) {
      setNotice({ type: 'err', text: data.error || 'Could not delete enquiry.' });
      return;
    }
    setEnquiries(data.enquiries);
    setConfirmDeleteEnquiryId(null);
    setNotice({ type: 'ok', text: `Enquiry ${id} deleted.` });
  };

  const stats = useMemo(() => {
    const liveCount = projects.filter((p) => p.status === 'live').length;
    const buildingCount = projects.filter((p) => p.status === 'in-development').length;
    const pendingBookings = bookings.filter(
      (b) => b.status === 'pending_verification' || b.status === 'awaiting_transfer'
    ).length;
    const verifiedDepositTotal = bookings
      .filter((b) =>
        ['verified_deposit', 'in_progress', 'completed'].includes(b.status)
      )
      .reduce((sum, b) => sum + (Number(b.depositAmount) || 0), 0);
    const newEnquiries = enquiries.filter((e) => (e.status || 'new') === 'new').length;
    return { liveCount, buildingCount, pendingBookings, verifiedDepositTotal, newEnquiries };
  }, [projects, bookings, enquiries]);

  const filteredProjects =
    projectFilter === 'all' ? projects : projects.filter((p) => p.status === projectFilter);
  const filteredBookings =
    bookingFilter === 'all' ? bookings : bookings.filter((b) => b.status === bookingFilter);
  const filteredEnquiries =
    enquiryFilter === 'all'
      ? enquiries
      : enquiries.filter((e) => (e.status || 'new') === enquiryFilter);

  if (!token) {
    return (
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-24">
        <div className="max-w-lg mx-auto border border-[#242522]/15 bg-[#EAE3D5]/75 p-8 sm:p-10 space-y-6">
          <div className="space-y-2 border-b border-[#242522]/12 pb-5">
            <span className="font-index text-[11px] uppercase tracking-[0.14em] text-[#6A745C] flex items-center gap-2">
              <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{studioConfig.name} · Studio Operations</span>
            </span>
            <h1 className="font-editorial text-4xl text-[#242522]">
              {authStatus.needsSetup ? 'Set Studio Admin Password' : 'Studio Admin Sign In'}
            </h1>
            <p className="text-xs sm:text-sm text-[#66635B] leading-relaxed">
              {authStatus.needsSetup
                ? 'First-run setup: create an admin password (8+ characters) to lock this studio console, or configure ADMIN_PASSCODE in server Secrets.'
                : 'Sign in to move projects between Currently Building and Live, add new builds, and verify logged Moniepoint transfers.'}
            </p>
          </div>

          {!authStatus.checked ? (
            <p className="font-index text-xs text-[#66635B]">Checking studio configuration…</p>
          ) : (
            <form onSubmit={handleAuthSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="admin-password"
                  className="block font-index text-[11px] uppercase tracking-[0.1em] text-[#66635B] mb-2"
                >
                  {authStatus.needsSetup ? 'Create Admin Password' : 'Admin Password'}
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  minLength={authStatus.needsSetup ? 8 : 1}
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Enter studio passcode"
                  className="w-full bg-[#F3EFE6] border border-[#242522]/20 px-4 py-3 text-sm text-[#242522] focus:border-[#6A745C] focus:outline-none"
                />
              </div>

              {authStatus.needsSetup && (
                <div>
                  <label
                    htmlFor="admin-password-confirm"
                    className="block font-index text-[11px] uppercase tracking-[0.1em] text-[#66635B] mb-2"
                  >
                    Confirm Password
                  </label>
                  <input
                    id="admin-password-confirm"
                    type="password"
                    required
                    minLength={8}
                    value={confirmPasswordInput}
                    onChange={(e) => setConfirmPasswordInput(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full bg-[#F3EFE6] border border-[#242522]/20 px-4 py-3 text-sm text-[#242522] focus:border-[#6A745C] focus:outline-none"
                  />
                </div>
              )}

              {authError && (
                <p role="alert" className="text-xs text-[#9C4130] bg-[#9C4130]/10 p-3">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={authSubmitting}
                className="w-full px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.08em] bg-[#242522] text-[#F3EFE6] hover:bg-[#6A745C] transition-colors cursor-pointer disabled:opacity-60"
              >
                {authSubmitting
                  ? 'Verifying…'
                  : authStatus.needsSetup
                  ? 'Claim Admin Access'
                  : 'Enter Admin Console'}
              </button>
            </form>
          )}

          <div className="pt-2 border-t border-[#242522]/10">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-xs text-[#66635B] hover:text-[#242522] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Return to public portfolio</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 py-12 sm:py-16 space-y-10">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#242522]/14">
        <div className="space-y-2">
          <p className="font-index text-[11px] uppercase tracking-[0.14em] text-[#6A745C]">
            {studioConfig.name} · Studio Control Room
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl text-[#242522] leading-[1.06]">
            Projects, Transfers & Bookings
          </h1>
          <p className="text-sm text-[#66635B]">
            Updates publish directly to the portfolio, Currently Building strip, and Work archive.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              void loadAdminWorkspace();
              void refreshProjects();
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium uppercase tracking-[0.08em] border border-[#242522]/20 text-[#242522] hover:bg-[#EAE3D5] transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={() => setToken(null)}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium uppercase tracking-[0.08em] bg-[#242522] text-[#F3EFE6] hover:bg-[#6A745C] transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      {/* Top Metrics */}
      <section className="grid grid-cols-1 md:grid-cols-3 border border-[#242522]/14 divide-y md:divide-y-0 md:divide-x divide-[#242522]/14 bg-[#EAE3D5]/65">
        <div className="p-6 space-y-1">
          <p className="font-index text-[11px] uppercase tracking-[0.12em] text-[#66635B]">
            Portfolio Status
          </p>
          <p className="font-editorial text-3xl text-[#242522]">
            {stats.liveCount} Live · {stats.buildingCount} Building
          </p>
          <p className="text-xs text-[#66635B]">{projects.length} total case studies indexed</p>
        </div>

        <div className="p-6 space-y-1">
          <p className="font-index text-[11px] uppercase tracking-[0.12em] text-[#66635B]">
            Transfers & Bookings Logged
          </p>
          <p className="font-editorial text-3xl text-[#242522]">
            {bookings.length} Logged ({stats.pendingBookings} Pending)
          </p>
          <p className="text-xs text-[#6A745C] font-index">
            Verified Deposits: {formatNaira(stats.verifiedDepositTotal)}
          </p>
        </div>

        <div className="p-6 space-y-1">
          <p className="font-index text-[11px] uppercase tracking-[0.12em] text-[#66635B]">
            Enquiries & Ask Hive Leads
          </p>
          <p className="font-editorial text-3xl text-[#242522]">
            {enquiries.length} Total ({stats.newEnquiries} New)
          </p>
          <p className="text-xs text-[#66635B]">Contact form & AI receptionist leads</p>
        </div>
      </section>

      {notice && (
        <div
          role="status"
          className={`px-5 py-3.5 border text-xs flex items-center justify-between gap-4 ${
            notice.type === 'ok'
              ? 'bg-[#6A745C]/12 border-[#6A745C]/40 text-[#242522]'
              : 'bg-[#9C4130]/10 border-[#9C4130]/35 text-[#9C4130]'
          }`}
        >
          <span>{notice.text}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="font-index uppercase tracking-[0.08em] underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#242522]/12 pb-4">
        {(
          [
            { id: 'projects', label: `Projects & Status (${projects.length})` },
            { id: 'bookings', label: `Transfers & Bookings (${bookings.length})` },
            { id: 'enquiries', label: `Enquiries & Leads (${enquiries.length})` },
          ] as const
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.08em] border transition-colors cursor-pointer ${
                active
                  ? 'bg-[#242522] text-[#F3EFE6] border-[#242522]'
                  : 'bg-[#EAE3D5]/70 text-[#66635B] border-[#242522]/14 hover:text-[#242522]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: PROJECTS & STATUS */}
      {activeTab === 'projects' && (
        <section className="space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="inline-flex items-center gap-1 bg-[#EAE3D5] p-1 border border-[#242522]/12">
              {(
                [
                  { id: 'all', label: `All (${projects.length})` },
                  { id: 'live', label: `Live (${stats.liveCount})` },
                  { id: 'in-development', label: `Currently Building (${stats.buildingCount})` },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setProjectFilter(f.id)}
                  className={`px-4 py-2 text-xs font-medium cursor-pointer transition-colors ${
                    projectFilter === f.id
                      ? 'bg-[#242522] text-[#F3EFE6]'
                      : 'text-[#66635B] hover:text-[#242522]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="inline-flex items-center gap-2 px-5 py-3 text-xs font-semibold uppercase tracking-[0.08em] bg-[#6A745C] text-[#F3EFE6] hover:bg-[#242522] transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{showAddForm ? 'Close New Project Form' : 'Add New Project'}</span>
            </button>
          </div>

          {/* Add New Project Form */}
          {showAddForm && (
            <form
              onSubmit={handleCreateProject}
              className="border border-[#242522]/18 bg-[#EAE3D5]/80 p-6 sm:p-8 space-y-6"
            >
              <div className="border-b border-[#242522]/12 pb-4">
                <p className="font-index text-[11px] uppercase tracking-[0.12em] text-[#6A745C]">
                  New Studio Build
                </p>
                <h2 className="font-editorial text-3xl text-[#242522]">Add Project to Portfolio</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                <div>
                  <label className="block font-index text-[11px] uppercase text-[#66635B] mb-1.5">
                    Project Title *
                  </label>
                  <input
                    required
                    value={newProj.title}
                    onChange={(e) => setNewProj((p) => ({ ...p, title: e.target.value }))}
                    placeholder="e.g. Velvet Salon Lagos"
                    className="w-full bg-[#F3EFE6] border border-[#242522]/18 px-3.5 py-2.5 text-sm text-[#242522]"
                  />
                </div>

                <div>
                  <label className="block font-index text-[11px] uppercase text-[#66635B] mb-1.5">
                    Category *
                  </label>
                  <input
                    required
                    value={newProj.category}
                    onChange={(e) => setNewProj((p) => ({ ...p, category: e.target.value }))}
                    placeholder="e.g. Booking & Deposit Platform"
                    className="w-full bg-[#F3EFE6] border border-[#242522]/18 px-3.5 py-2.5 text-sm text-[#242522]"
                  />
                </div>

                <div>
                  <label className="block font-index text-[11px] uppercase text-[#66635B] mb-1.5">
                    Placement Status *
                  </label>
                  <select
                    value={newProj.status}
                    onChange={(e) => {
                      const status = e.target.value as ProjectStatus;
                      setNewProj((p) => ({
                        ...p,
                        status,
                        year: status === 'live' ? String(new Date().getFullYear()) : 'In Progress',
                      }));
                    }}
                    className="w-full bg-[#F3EFE6] border border-[#242522]/18 px-3.5 py-2.5 text-sm text-[#242522]"
                  >
                    <option value="in-development">Currently Building (In Development)</option>
                    <option value="live">Live Project</option>
                  </select>
                </div>

                <div>
                  <label className="block font-index text-[11px] uppercase text-[#66635B] mb-1.5">
                    Live Website URL (Optional)
                  </label>
                  <input
                    type="url"
                    value={newProj.liveUrl}
                    onChange={(e) => setNewProj((p) => ({ ...p, liveUrl: e.target.value }))}
                    placeholder="https://example.com"
                    className="w-full bg-[#F3EFE6] border border-[#242522]/18 px-3.5 py-2.5 text-sm text-[#242522]"
                  />
                </div>

                <div>
                  <label className="block font-index text-[11px] uppercase text-[#66635B] mb-1.5">
                    Location / Domain
                  </label>
                  <input
                    value={newProj.locationOrDomain}
                    onChange={(e) => setNewProj((p) => ({ ...p, locationOrDomain: e.target.value }))}
                    placeholder="e.g. Lagos / Hospitality"
                    className="w-full bg-[#F3EFE6] border border-[#242522]/18 px-3.5 py-2.5 text-sm text-[#242522]"
                  />
                </div>

                <div>
                  <label className="block font-index text-[11px] uppercase text-[#66635B] mb-1.5">
                    Year / Phase
                  </label>
                  <input
                    value={newProj.year}
                    onChange={(e) => setNewProj((p) => ({ ...p, year: e.target.value }))}
                    placeholder="2026 or In Progress"
                    className="w-full bg-[#F3EFE6] border border-[#242522]/18 px-3.5 py-2.5 text-sm text-[#242522]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                <div className="md:col-span-8 space-y-3">
                  <label className="block font-index text-[11px] uppercase text-[#66635B]">
                    Screenshot Upload or Image URL
                  </label>
                  <div className="flex flex-wrap gap-3 items-center">
                    <label className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium uppercase tracking-[0.06em] border border-[#242522]/25 bg-[#F3EFE6] hover:bg-[#E3DAC9] cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploadingImage ? 'Uploading…' : 'Upload PNG/JPG/WebP'}</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={(e) => void handleScreenshotUpload(e, 'new')}
                        className="sr-only"
                      />
                    </label>
                    <input
                      value={newProj.heroImage}
                      onChange={(e) => setNewProj((p) => ({ ...p, heroImage: e.target.value }))}
                      placeholder="/assets/aistudio/... or https://..."
                      className="flex-1 min-w-[220px] bg-[#F3EFE6] border border-[#242522]/18 px-3.5 py-2.5 text-xs font-index text-[#242522]"
                    />
                  </div>
                </div>

                <div className="md:col-span-4 border border-[#242522]/12 bg-[#F3EFE6] aspect-[16/9] overflow-hidden">
                  <img
                    src={newProj.heroImage}
                    alt="New project preview"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block font-index text-[11px] uppercase text-[#66635B] mb-1.5">
                    Short Description *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={newProj.shortDescription}
                    onChange={(e) => setNewProj((p) => ({ ...p, shortDescription: e.target.value }))}
                    placeholder="Concise summary displayed on the portfolio cards."
                    className="w-full bg-[#F3EFE6] border border-[#242522]/18 px-3.5 py-2.5 text-sm text-[#242522]"
                  />
                </div>

                <div>
                  <label className="block font-index text-[11px] uppercase text-[#66635B] mb-1.5">
                    Technologies (Comma-separated)
                  </label>
                  <input
                    value={newProj.technologiesText}
                    onChange={(e) => setNewProj((p) => ({ ...p, technologiesText: e.target.value }))}
                    placeholder="React, Next.js, Supabase, Paystack"
                    className="w-full bg-[#F3EFE6] border border-[#242522]/18 px-3.5 py-2.5 text-sm text-[#242522] mb-3"
                  />
                  <label className="block font-index text-[11px] uppercase text-[#66635B] mb-1.5">
                    Key Features (One per line, optional)
                  </label>
                  <textarea
                    rows={2}
                    value={newProj.featuresText}
                    onChange={(e) => setNewProj((p) => ({ ...p, featuresText: e.target.value }))}
                    placeholder="Appointment booking calendar&#10;Paystack deposit checkout"
                    className="w-full bg-[#F3EFE6] border border-[#242522]/18 px-3.5 py-2.5 text-sm text-[#242522]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="submit"
                  className="px-6 py-3 text-xs font-semibold uppercase tracking-[0.08em] bg-[#242522] text-[#F3EFE6] hover:bg-[#6A745C] transition-colors cursor-pointer"
                >
                  Publish Project
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-5 py-3 text-xs font-medium uppercase tracking-[0.08em] border border-[#242522]/20 text-[#66635B] hover:text-[#242522] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* Projects List */}
          <div className="border border-[#242522]/14 divide-y divide-[#242522]/12 bg-[#F3EFE6]">
            {filteredProjects.map((project) => {
              const isEditing = editingProjectId === project.id;
              const isConfirmingDelete = confirmDeleteProjectId === project.id;

              return (
                <div key={project.id} className="p-5 sm:p-6 space-y-4">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
                    <div className="lg:col-span-2 aspect-[16/10] border border-[#242522]/12 bg-[#EAE3D5] overflow-hidden">
                      <img
                        src={project.heroImage}
                        alt={project.heroImageAlt}
                        className="w-full h-full object-cover object-top"
                      />
                    </div>

                    <div className="lg:col-span-5 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-3 text-xs">
                        <span className="font-index text-[#66635B]">{project.index}</span>
                        <span
                          className={`font-index uppercase tracking-[0.08em] ${
                            project.status === 'live' ? 'text-[#6A745C]' : 'text-[#8A7148]'
                          }`}
                        >
                          {project.status === 'live' ? 'Live Project' : 'Currently Building'}
                        </span>
                        <span className="text-[#66635B]">{project.year}</span>
                      </div>
                      <h3 className="font-editorial text-2xl sm:text-3xl text-[#242522]">
                        {project.title}
                      </h3>
                      <p className="text-xs text-[#66635B]">
                        {project.category} · {project.locationOrDomain}
                      </p>
                      <p className="text-xs text-[#66635B] line-clamp-2">
                        {project.shortDescription}
                      </p>
                    </div>

                    <div className="lg:col-span-5 flex flex-wrap items-center lg:justify-end gap-2.5">
                      <button
                        type="button"
                        onClick={() => void handleToggleProjectStatus(project)}
                        className={`px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.06em] border transition-colors cursor-pointer ${
                          project.status === 'live'
                            ? 'border-[#8A7148]/50 text-[#8A7148] hover:bg-[#8A7148] hover:text-[#F3EFE6]'
                            : 'border-[#6A745C]/60 bg-[#6A745C] text-[#F3EFE6] hover:bg-[#242522]'
                        }`}
                      >
                        {project.status === 'live' ? 'Move to Currently Building' : 'Set as Live'}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          isEditing ? setEditingProjectId(null) : startEditingProject(project)
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-[11px] font-medium uppercase tracking-[0.06em] border border-[#242522]/20 text-[#242522] hover:bg-[#EAE3D5] cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>{isEditing ? 'Close' : 'Edit'}</span>
                      </button>

                      <Link
                        to={`/work/${project.slug}`}
                        className="inline-flex items-center gap-1 px-3 py-2 text-[11px] font-medium uppercase tracking-[0.06em] border border-[#242522]/20 text-[#66635B] hover:text-[#242522]"
                      >
                        <span>View</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </Link>

                      {!isConfirmingDelete ? (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteProjectId(project.id)}
                          aria-label={`Delete ${project.title}`}
                          className="p-2 border border-[#242522]/16 text-[#66635B] hover:text-[#9C4130] hover:border-[#9C4130]/40 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => void handleDeleteProject(project.id)}
                            className="px-2.5 py-1.5 text-[11px] uppercase bg-[#9C4130] text-[#F3EFE6] cursor-pointer"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteProjectId(null)}
                            className="px-2.5 py-1.5 text-[11px] uppercase border border-[#242522]/20 text-[#66635B] cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {isEditing && (
                    <div className="pt-4 mt-4 border-t border-[#242522]/12 bg-[#EAE3D5]/60 p-5 space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block font-index text-[10px] uppercase text-[#66635B] mb-1">
                            Title
                          </label>
                          <input
                            value={editProj.title}
                            onChange={(e) => setEditProj((p) => ({ ...p, title: e.target.value }))}
                            className="w-full bg-[#F3EFE6] border border-[#242522]/18 px-3 py-2 text-sm text-[#242522]"
                          />
                        </div>
                        <div>
                          <label className="block font-index text-[10px] uppercase text-[#66635B] mb-1">
                            Category
                          </label>
                          <input
                            value={editProj.category}
                            onChange={(e) =>
                              setEditProj((p) => ({ ...p, category: e.target.value }))
                            }
                            className="w-full bg-[#F3EFE6] border border-[#242522]/18 px-3 py-2 text-sm text-[#242522]"
                          />
                        </div>
                        <div>
                          <label className="block font-index text-[10px] uppercase text-[#66635B] mb-1">
                            Live URL
                          </label>
                          <input
                            value={editProj.liveUrl}
                            onChange={(e) =>
                              setEditProj((p) => ({ ...p, liveUrl: e.target.value }))
                            }
                            placeholder="https://..."
                            className="w-full bg-[#F3EFE6] border border-[#242522]/18 px-3 py-2 text-sm text-[#242522]"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block font-index text-[10px] uppercase text-[#66635B] mb-1">
                            Short Description
                          </label>
                          <textarea
                            rows={2}
                            value={editProj.shortDescription}
                            onChange={(e) =>
                              setEditProj((p) => ({ ...p, shortDescription: e.target.value }))
                            }
                            className="w-full bg-[#F3EFE6] border border-[#242522]/18 px-3 py-2 text-sm text-[#242522]"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="block font-index text-[10px] uppercase text-[#66635B]">
                            Replace Screenshot
                          </label>
                          <div className="flex flex-wrap gap-2 items-center">
                            <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs border border-[#242522]/25 bg-[#F3EFE6] hover:bg-[#E3DAC9] cursor-pointer">
                              <Upload className="w-3.5 h-3.5" />
                              <span>Upload File</span>
                              <input
                                type="file"
                                accept="image/png,image/jpeg,image/webp"
                                onChange={(e) => void handleScreenshotUpload(e, 'edit')}
                                className="sr-only"
                              />
                            </label>
                            <input
                              value={editProj.heroImage}
                              onChange={(e) =>
                                setEditProj((p) => ({ ...p, heroImage: e.target.value }))
                              }
                              className="flex-1 min-w-[180px] bg-[#F3EFE6] border border-[#242522]/18 px-3 py-2 text-xs font-index text-[#242522]"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-3">
                        <button
                          type="button"
                          onClick={() => void handleSaveProjectEdit(project.id)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold uppercase tracking-[0.06em] bg-[#242522] text-[#F3EFE6] hover:bg-[#6A745C] cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Save Changes</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 2: TRANSFERS & BOOKINGS LOGGED */}
      {activeTab === 'bookings' && (
        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-1 bg-[#EAE3D5] p-1 border border-[#242522]/12">
              {[{ value: 'all', label: 'All Bookings' }, ...BOOKING_STATUS_OPTIONS].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setBookingFilter(opt.value)}
                  className={`px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                    bookingFilter === opt.value
                      ? 'bg-[#242522] text-[#F3EFE6]'
                      : 'text-[#66635B] hover:text-[#242522]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {filteredBookings.length === 0 ? (
            <div className="border border-[#242522]/14 bg-[#EAE3D5]/55 p-12 text-center space-y-2">
              <p className="font-editorial text-2xl text-[#242522]">
                No logged bookings or transfers yet.
              </p>
              <p className="text-xs text-[#66635B]">
                When clients submit manual Moniepoint transfer confirmations on /book, they appear
                here for verification.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredBookings.map((booking) => {
                const draft = bookingEdits[booking.bookingId] || {
                  status: booking.status,
                  transferReference: booking.transferReference || '',
                  adminNotes: booking.adminNotes || '',
                };
                const isConfirmingDel = confirmDeleteBookingId === booking.bookingId;
                const waDigits = booking.whatsapp.replace(/[^0-9]/g, '');
                const waHref = waDigits.startsWith('0')
                  ? `https://wa.me/234${waDigits.slice(1)}`
                  : `https://wa.me/${waDigits}`;

                return (
                  <div
                    key={booking.bookingId}
                    className="border border-[#242522]/14 bg-[#EAE3D5]/55 p-6 space-y-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#242522]/10 pb-4">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-3 text-xs">
                          <span className="font-index font-semibold text-[#242522]">
                            {booking.bookingId}
                          </span>
                          <span className="font-index text-[#66635B]">
                            {formatDate(booking.createdAt)}
                          </span>
                          <span className="font-index uppercase tracking-[0.08em] text-[#6A745C]">
                            {booking.status.replace('_', ' ')}
                          </span>
                        </div>
                        <h3 className="font-editorial text-3xl text-[#242522]">
                          {booking.name}{' '}
                          {booking.businessName && (
                            <span className="text-xl text-[#66635B]">
                              · {booking.businessName}
                            </span>
                          )}
                        </h3>
                        <div className="flex flex-wrap items-center gap-4 text-xs text-[#66635B]">
                          <span>{booking.email}</span>
                          <a
                            href={waHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#6A745C] hover:text-[#242522] underline underline-offset-2"
                          >
                            WhatsApp: {booking.whatsapp}
                          </a>
                        </div>
                      </div>

                      <div className="text-left sm:text-right space-y-1">
                        <span className="font-index text-[11px] uppercase tracking-[0.08em] text-[#66635B] block">
                          {booking.packageName}
                        </span>
                        <span className="font-editorial text-3xl text-[#242522] block">
                          {formatNaira(booking.depositAmount)}{' '}
                          <span className="text-sm font-sans text-[#66635B]">50% deposit</span>
                        </span>
                        <span className="font-index text-xs text-[#66635B] block">
                          Total: {formatNaira(booking.packagePrice)} · Kickoff: {booking.kickoffDate}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 text-xs">
                      <div className="md:col-span-4 bg-[#F3EFE6] border border-[#242522]/10 p-3.5 space-y-1">
                        <span className="font-index uppercase text-[10px] text-[#66635B] block">
                          Moniepoint Sender
                        </span>
                        <span className="text-sm text-[#242522] block">
                          {booking.senderName || 'Not provided'}
                        </span>
                        {booking.notes && (
                          <p className="text-xs text-[#66635B] pt-2 border-t border-[#242522]/10">
                            {booking.notes}
                          </p>
                        )}
                      </div>

                      <div className="md:col-span-3">
                        <label className="block font-index text-[10px] uppercase text-[#66635B] mb-1">
                          Transfer Reference
                        </label>
                        <input
                          value={draft.transferReference}
                          onChange={(e) =>
                            setBookingEdits((prev) => ({
                              ...prev,
                              [booking.bookingId]: {
                                ...draft,
                                transferReference: e.target.value,
                              },
                            }))
                          }
                          placeholder="Moniepoint ref / session ID"
                          className="w-full bg-[#F3EFE6] border border-[#242522]/18 px-3 py-2 text-xs font-index text-[#242522]"
                        />
                      </div>

                      <div className="md:col-span-3">
                        <label className="block font-index text-[10px] uppercase text-[#66635B] mb-1">
                          Verification Status
                        </label>
                        <select
                          value={draft.status}
                          onChange={(e) =>
                            setBookingEdits((prev) => ({
                              ...prev,
                              [booking.bookingId]: {
                                ...draft,
                                status: e.target.value,
                              },
                            }))
                          }
                          className="w-full bg-[#F3EFE6] border border-[#242522]/18 px-3 py-2 text-xs text-[#242522]"
                        >
                          {BOOKING_STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="md:col-span-2 flex items-end gap-2">
                        <button
                          type="button"
                          onClick={() => void handleUpdateBooking(booking.bookingId)}
                          className="flex-1 px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.06em] bg-[#242522] text-[#F3EFE6] hover:bg-[#6A745C] cursor-pointer"
                        >
                          Save
                        </button>
                        {!isConfirmingDel ? (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteBookingId(booking.bookingId)}
                            aria-label={`Delete booking ${booking.bookingId}`}
                            className="p-2 border border-[#242522]/18 text-[#66635B] hover:text-[#9C4130] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => void handleDeleteBooking(booking.bookingId)}
                            className="px-2.5 py-2 text-[11px] uppercase bg-[#9C4130] text-[#F3EFE6] cursor-pointer"
                          >
                            Confirm
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* TAB 3: ENQUIRIES & LEADS */}
      {activeTab === 'enquiries' && (
        <section className="space-y-6">
          <div className="inline-flex items-center gap-1 bg-[#EAE3D5] p-1 border border-[#242522]/12">
            {(['all', 'new', 'contacted', 'archived'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setEnquiryFilter(status)}
                className={`px-4 py-2 text-xs font-medium uppercase tracking-[0.06em] cursor-pointer ${
                  enquiryFilter === status
                    ? 'bg-[#242522] text-[#F3EFE6]'
                    : 'text-[#66635B] hover:text-[#242522]'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          {filteredEnquiries.length === 0 ? (
            <div className="border border-[#242522]/14 bg-[#EAE3D5]/55 p-12 text-center space-y-2">
              <p className="font-editorial text-2xl text-[#242522]">No enquiries found.</p>
              <p className="text-xs text-[#66635B]">
                Submissions from the Contact form and Ask Hive receptionist appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#242522]/12 border border-[#242522]/14 bg-[#F3EFE6]">
              {filteredEnquiries.map((item) => {
                const status = item.status || 'new';
                const isConfirming = confirmDeleteEnquiryId === item.id;
                return (
                  <div
                    key={item.id}
                    className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
                  >
                    <div className="lg:col-span-3 space-y-1">
                      <span className="font-index text-[11px] uppercase text-[#6A745C] block">
                        {item.id} · {item.source === 'ask-hive-chatbot' ? 'Ask Hive' : 'Contact'}
                      </span>
                      <h3 className="font-editorial text-2xl text-[#242522]">{item.name}</h3>
                      <p className="text-xs text-[#66635B] break-all">
                        {item.email || item.contact}
                      </p>
                      <p className="font-index text-[11px] text-[#66635B]">
                        {formatDate(item.createdAt)}
                      </p>
                    </div>

                    <div className="lg:col-span-6 space-y-2 text-sm text-[#242522]">
                      {(item.company || item.businessType || item.projectType || item.budget) && (
                        <div className="flex flex-wrap gap-3 font-index text-[11px] text-[#66635B]">
                          {item.company && <span>Company: {item.company}</span>}
                          {item.businessType && <span>Type: {item.businessType}</span>}
                          {item.projectType && <span>Scope: {item.projectType}</span>}
                          {item.budget && <span>Budget: {item.budget}</span>}
                        </div>
                      )}
                      <p className="text-sm text-[#66635B] leading-relaxed">
                        {item.description || item.notes || 'No extra notes provided.'}
                      </p>
                    </div>

                    <div className="lg:col-span-3 flex items-center lg:justify-end gap-2">
                      <select
                        value={status}
                        onChange={(e) =>
                          void handleUpdateEnquiryStatus(
                            item.id,
                            e.target.value as 'new' | 'contacted' | 'archived'
                          )
                        }
                        className="bg-[#EAE3D5] border border-[#242522]/18 px-3 py-2 text-xs text-[#242522]"
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="archived">Archived</option>
                      </select>

                      {!isConfirming ? (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteEnquiryId(item.id)}
                          aria-label={`Delete enquiry ${item.id}`}
                          className="p-2 border border-[#242522]/18 text-[#66635B] hover:text-[#9C4130] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => void handleDeleteEnquiry(item.id)}
                          className="px-2.5 py-2 text-[11px] uppercase bg-[#9C4130] text-[#F3EFE6] cursor-pointer"
                        >
                          Confirm
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
