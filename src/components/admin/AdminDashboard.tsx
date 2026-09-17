import React, { useState, useEffect } from 'react';
import {
  Users,
  Plus,
  ArrowUp,
  ArrowDown,
  Edit3,
  Trash2,
  Shield,
  LogOut,
  ExternalLink,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Search,
  Database,
  Globe,
  Linkedin,
  Twitter,
  Instagram,
  Github,
  Check,
  Sparkles,
  ChevronRight,
  Filter,
  Layers,
  Sliders,
} from 'lucide-react';
import { TeamMember, AdminAuthConfig } from '../../types/team';
import {
  fetchTeamMembers,
  createTeamMember,
  updateTeamMember,
  deleteTeamMember,
  reorderTeamMembers,
  getAdminAuthConfig,
  saveAdminAuthConfig,
  fetchDepartments,
  saveDepartment,
  updateDepartmentName,
  deleteDepartment,
  reorderDepartments,
} from '../../lib/supabase';
import { MemberFormPage } from './MemberFormPage';
import { SecurityPage } from './SecurityPage';
import { DepartmentPage } from './DepartmentPage';
import { SettingsPage } from './SettingsPage';

interface AdminDashboardProps {
  onLogout: () => void;
  onExitToSite: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  onLogout,
  onExitToSite,
}) => {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [departments, setDepartments] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTab, setFilterTab] = useState<'all' | 'active' | 'hidden'>('all');
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Active View: 'list' for main dashboard roster, 'member-form' for dedicated add/edit page, 'departments' for dedicated department management page, 'security' for dedicated security center page, 'settings' for dedicated settings & SMTP page
  const [activeView, setActiveView] = useState<'list' | 'member-form' | 'departments' | 'security' | 'settings'>('list');
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null);
  const [adminConfig, setAdminConfig] = useState<AdminAuthConfig>({
    pin: '1234',
    mfa_enabled: false,
  });

  // Delete confirmation
  const [deletingMember, setDeletingMember] = useState<TeamMember | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Load members, departments and admin settings
  const loadData = async () => {
    setLoading(true);
    try {
      const [membersData, configData, deptsData] = await Promise.all([
        fetchTeamMembers(),
        getAdminAuthConfig(),
        fetchDepartments(),
      ]);
      setMembers(membersData);
      setAdminConfig(configData);
      setDepartments(deptsData);
    } catch (err) {
      console.error('Error loading data:', err);
      showToast('error', 'Failed to fetch team data from database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  // Department Management Handlers
  const handleAddDepartment = async (name: string) => {
    const updated = await saveDepartment(name);
    setDepartments(updated);
    showToast('success', `Department "${name}" added successfully.`);
  };

  const handleUpdateDepartment = async (oldName: string, newName: string) => {
    const updated = await updateDepartmentName(oldName, newName);
    setDepartments(updated);
    // Update local member records that had this department
    setMembers((prev) =>
      prev.map((m) => (m.department === oldName ? { ...m, department: newName } : m))
    );
    showToast('success', `Department renamed to "${newName}".`);
  };

  const handleDeleteDepartment = async (deptName: string) => {
    const { updatedDepartments, affectedMemberCount } = await deleteDepartment(deptName);
    setDepartments(updatedDepartments);
    // Remove from client side by setting is_active: false for affected members in local state
    setMembers((prev) =>
      prev.map((m) => (m.department === deptName ? { ...m, is_active: false } : m))
    );
    showToast(
      'success',
      `"${deptName}" removed. Associated members moved to Hidden list (data preserved).`
    );
  };

  const handleReorderDepartments = async (newDepartments: string[]) => {
    setDepartments(newDepartments);
    try {
      await reorderDepartments(newDepartments);
      showToast('success', 'Department order updated successfully.');
    } catch (err: any) {
      console.error('Reorder error:', err);
      showToast('error', err?.message ? `Failed to sync database: ${err.message}` : 'Failed to save department order.');
    }
  };

  // Member CRUD handlers
  const handleOpenAddMember = () => {
    setEditingMember(null);
    setActiveView('member-form');
  };

  const handleOpenEditMember = (member: TeamMember) => {
    setEditingMember(member);
    setActiveView('member-form');
  };

  const handleSaveMember = async (
    memberData: Omit<TeamMember, 'id' | 'created_at' | 'updated_at'>
  ) => {
    if (editingMember) {
      const updated = await updateTeamMember(editingMember.id, memberData);
      setMembers((prev) =>
        prev.map((m) => (m.id === editingMember.id ? updated : m))
      );
      showToast('success', `Updated "${updated.name}" successfully.`);
    } else {
      const created = await createTeamMember(memberData);
      setMembers((prev) => [...prev, created]);
      showToast('success', `Added "${created.name}" to team.`);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingMember) return;
    setIsDeleting(true);
    try {
      await deleteTeamMember(deletingMember.id, deletingMember.photo_url);
      setMembers((prev) => prev.filter((m) => m.id !== deletingMember.id));
      showToast('success', `Removed "${deletingMember.name}" from roster.`);
      setDeletingMember(null);
    } catch (err: any) {
      showToast('error', err?.message || 'Failed to delete member.');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleToggleActive = async (member: TeamMember) => {
    try {
      const updated = await updateTeamMember(member.id, { is_active: !member.is_active });
      setMembers((prev) =>
        prev.map((m) => (m.id === member.id ? updated : m))
      );
      showToast('success', `${member.name} is now ${updated.is_active ? 'visible on site' : 'hidden'}.`);
    } catch (err: any) {
      showToast('error', 'Failed to update visibility status.');
    }
  };

  // Reordering handlers
  const handleMove = async (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= members.length) return;

    const newMembers = [...members];
    const temp = newMembers[index];
    newMembers[index] = newMembers[targetIndex];
    newMembers[targetIndex] = temp;

    const updates = newMembers.map((m, idx) => ({
      id: m.id,
      display_order: idx + 1,
    }));

    setMembers(
      newMembers.map((m, idx) => ({
        ...m,
        display_order: idx + 1,
      }))
    );

    try {
      await reorderTeamMembers(updates);
      showToast('success', 'Team roster order updated.');
    } catch (err: any) {
      showToast('error', 'Failed to save new order.');
      loadData();
    }
  };

  // Security settings handler
  const handleSaveSecurity = async (newConfig: AdminAuthConfig) => {
    await saveAdminAuthConfig(newConfig);
    setAdminConfig(newConfig);
    showToast('success', 'Security settings saved.');
  };

  // Filtering
  const filteredMembers = members.filter((m) => {
    const matchesSearch =
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (m.bio && m.bio.toLowerCase().includes(searchQuery.toLowerCase()));

    if (!matchesSearch) return false;

    if (filterTab === 'active') return m.is_active;
    if (filterTab === 'hidden') return !m.is_active;
    return true;
  });

  const activeCount = members.filter((m) => m.is_active).length;
  const hiddenCount = members.length - activeCount;

  if (activeView === 'member-form') {
    return (
      <MemberFormPage
        member={editingMember}
        nextOrder={members.length + 1}
        onBack={() => {
          setActiveView('list');
          setEditingMember(null);
        }}
        onSave={async (data) => {
          await handleSaveMember(data);
          setActiveView('list');
          setEditingMember(null);
        }}
      />
    );
  }

  if (activeView === 'departments') {
    return (
      <DepartmentPage
        departments={departments}
        members={members}
        onBack={() => setActiveView('list')}
        onAddDepartment={handleAddDepartment}
        onUpdateDepartment={handleUpdateDepartment}
        onDeleteDepartment={handleDeleteDepartment}
        onReorderDepartments={handleReorderDepartments}
      />
    );
  }

  if (activeView === 'security') {
    return (
      <SecurityPage
        config={adminConfig}
        onBack={() => setActiveView('list')}
        onSave={handleSaveSecurity}
      />
    );
  }

  if (activeView === 'settings') {
    return (
      <SettingsPage
        onBack={() => setActiveView('list')}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#07080b] text-[#f4f4f7] font-sans antialiased flex flex-col selection:bg-[#7c5cfc]/30 selection:text-white">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl border text-sm font-medium transition-all ${
            toast.type === 'success'
              ? 'bg-[#0f1f14] border-emerald-500/30 text-emerald-200'
              : 'bg-[#260f12] border-rose-500/30 text-rose-200'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-[#0a0b10]/90 backdrop-blur-xl border-b border-white/[0.06] px-6 sm:px-10 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-5">
          <div className="flex items-center">
            <span className="text-lg font-bold tracking-tight text-white">Gothon</span>
          </div>

          <div className="hidden md:flex items-center gap-2 pl-4 border-l border-white/[0.08] text-xs text-[#9b9cae]">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Supabase Cloud Connected</span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Settings & Configuration Button */}
          <button
            type="button"
            onClick={() => setActiveView('settings')}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-xs font-medium text-[#c4c6d0] hover:text-white transition-all cursor-pointer"
            title="Site Settings & SMTP Gateway"
          >
            <Sliders className="w-3.5 h-3.5 text-[#7c5cfc]" />
            <span className="hidden sm:inline">Settings</span>
          </button>

          {/* Security & MFA Button */}
          <button
            type="button"
            onClick={() => setActiveView('security')}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-xs font-medium text-[#c4c6d0] hover:text-white transition-all cursor-pointer"
            title="Configure PIN & 60s MFA"
          >
            <Shield className="w-3.5 h-3.5 text-[#7c5cfc]" />
            <span className="hidden sm:inline">
              MFA {adminConfig.mfa_enabled ? 'Active' : 'Off'}
            </span>
          </button>

          {/* View Live Website */}
          <button
            type="button"
            onClick={onExitToSite}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-xs font-medium text-[#9b9cae] hover:text-white transition-all cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">View Site</span>
          </button>

          {/* Logout */}
          <button
            type="button"
            onClick={onLogout}
            className="p-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 transition-all cursor-pointer"
            title="Sign Out of Admin"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 sm:px-10 py-8">
        {/* Hero / Overview Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#7c5cfc] mb-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Agency Roster & Talent Management</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Team Members
            </h1>
            <p className="text-sm text-[#9b9cae] mt-1 max-w-xl">
              Manage executive profiles, portraits, creative disciplines, and public order displayed on the Gothon website.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={loadData}
              disabled={loading}
              className="p-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-[#9b9cae] hover:text-white transition-all cursor-pointer"
              title="Refresh Data"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#7c5cfc]' : ''}`} />
            </button>

            <button
              type="button"
              onClick={handleOpenAddMember}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7c5cfc] hover:bg-[#6d46f9] text-white text-sm font-semibold transition-all duration-200 cursor-pointer shadow-lg shadow-[#7c5cfc]/25 hover:shadow-[#7c5cfc]/40"
            >
              <Plus className="w-4 h-4" />
              <span>Add Member</span>
            </button>
          </div>
        </div>

        {/* Overview Stats Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
          <div className="p-4 rounded-xl bg-[#0d0e14] border border-white/[0.06]">
            <span className="text-xs font-medium text-[#71717a]">Total Members</span>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-white">{members.length}</span>
              <span className="text-xs text-[#9b9cae]">talents</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#0d0e14] border border-white/[0.06]">
            <span className="text-xs font-medium text-[#71717a]">Active on Site</span>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-emerald-400">{activeCount}</span>
              <span className="text-xs text-emerald-500/80">published</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#0d0e14] border border-white/[0.06]">
            <span className="text-xs font-medium text-[#71717a]">Draft / Hidden</span>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-amber-400">{hiddenCount}</span>
              <span className="text-xs text-amber-500/80">unpublished</span>
            </div>
          </div>

          {/* Department Management Card */}
          <button
            type="button"
            onClick={() => setActiveView('departments')}
            className="p-4 rounded-xl bg-[#0d0e14] border border-white/[0.06] hover:border-[#7c5cfc]/50 hover:bg-[#12131c] transition-all cursor-pointer group text-left relative overflow-hidden"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#71717a] group-hover:text-[#c4b5fd] transition-colors">Departments</span>
              <Layers className="w-3.5 h-3.5 text-[#7c5cfc]" />
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-white group-hover:text-[#c4b5fd]">{departments.length}</span>
              <span className="text-xs text-[#9b9cae]">disciplines</span>
            </div>
            <div className="mt-1 text-[11px] text-[#7c5cfc] font-semibold flex items-center gap-1">
              <span>Manage & Edit</span>
              <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </button>

          {/* Settings & Integrations Card */}
          <button
            type="button"
            onClick={() => setActiveView('settings')}
            className="p-4 rounded-xl bg-[#0d0e14] border border-white/[0.06] hover:border-[#7c5cfc]/50 hover:bg-[#12131c] transition-all cursor-pointer group text-left relative overflow-hidden"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#71717a] group-hover:text-[#c4b5fd] transition-colors">Site Settings</span>
              <Sliders className="w-3.5 h-3.5 text-[#7c5cfc]" />
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-white group-hover:text-[#c4b5fd]">SMTP</span>
              <span className="text-xs text-emerald-400 font-medium">Gateway</span>
            </div>
            <div className="mt-1 text-[11px] text-[#7c5cfc] font-semibold flex items-center gap-1">
              <span>Configure & Test</span>
              <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </button>
        </div>

        {/* Filter Tabs & Search Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 mb-6 p-3.5 rounded-xl bg-[#0d0e14] border border-white/[0.06]">
          {/* Tabs */}
          <div className="flex items-center gap-1 bg-[#13141c] p-1 rounded-lg border border-white/[0.04]">
            <button
              type="button"
              onClick={() => setFilterTab('all')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all cursor-pointer ${
                filterTab === 'all'
                  ? 'bg-[#7c5cfc] text-white shadow-sm'
                  : 'text-[#9b9cae] hover:text-white'
              }`}
            >
              All ({members.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterTab('active')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all cursor-pointer ${
                filterTab === 'active'
                  ? 'bg-[#7c5cfc] text-white shadow-sm'
                  : 'text-[#9b9cae] hover:text-white'
              }`}
            >
              Active ({activeCount})
            </button>
            <button
              type="button"
              onClick={() => setFilterTab('hidden')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all cursor-pointer ${
                filterTab === 'hidden'
                  ? 'bg-[#7c5cfc] text-white shadow-sm'
                  : 'text-[#9b9cae] hover:text-white'
              }`}
            >
              Hidden ({hiddenCount})
            </button>
          </div>

          {/* Search Box */}
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#71717a]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name or discipline..."
              className="w-full bg-[#13141c] border border-white/[0.08] focus:border-[#7c5cfc] rounded-lg pl-9 pr-4 py-1.5 text-xs text-white placeholder-white/40 outline-none transition-colors"
            />
          </div>
        </div>

        {/* Member Cards / Table */}
        {loading ? (
          <div className="py-24 flex flex-col items-center justify-center text-center">
            <div className="w-8 h-8 rounded-full border-2 border-[#7c5cfc] border-t-transparent animate-spin mb-4" />
            <p className="text-sm font-medium text-[#9b9cae]">
              Synchronizing with Supabase database...
            </p>
          </div>
        ) : filteredMembers.length === 0 ? (
          <div className="py-20 px-6 rounded-2xl bg-[#0d0e14] border border-white/[0.06] flex flex-col items-center justify-center text-center">
            <div className="w-12 h-12 rounded-2xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center mb-4">
              <Users className="w-6 h-6 text-[#71717a]" />
            </div>
            <h3 className="text-lg font-bold text-white">No Members Found</h3>
            <p className="text-sm text-[#9b9cae] max-w-md mt-1 mb-6">
              {members.length === 0
                ? 'Your team roster is currently empty. Add your first team member to publish on the site.'
                : 'No members match your search or filter criteria.'}
            </p>
            {members.length === 0 && (
              <button
                type="button"
                onClick={handleOpenAddMember}
                className="px-5 py-2.5 rounded-xl bg-[#7c5cfc] hover:bg-[#6d46f9] text-white text-sm font-semibold transition-all cursor-pointer flex items-center gap-2 shadow-lg shadow-[#7c5cfc]/25"
              >
                <Plus className="w-4 h-4" />
                <span>Add First Member</span>
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredMembers.map((member, index) => {
              const originalIndex = members.findIndex((m) => m.id === member.id);
              const isFirst = originalIndex === 0;
              const isLast = originalIndex === members.length - 1;

              return (
                <div
                  key={member.id}
                  className={`group relative flex flex-col sm:flex-row sm:items-center justify-between p-4 sm:p-5 rounded-xl border transition-all duration-200 ${
                    member.is_active
                      ? 'bg-[#0d0e14] border-white/[0.06] hover:border-white/[0.14]'
                      : 'bg-[#0d0e14]/50 border-white/[0.03] opacity-75'
                  }`}
                >
                  {/* Left: Reorder & Member Info */}
                  <div className="flex items-center gap-4">
                    {/* Position & Order Buttons */}
                    <div className="flex flex-col items-center justify-center gap-0.5 bg-[#13141c] p-1.5 rounded-lg border border-white/[0.06]">
                      <button
                        type="button"
                        disabled={isFirst}
                        onClick={() => handleMove(originalIndex, 'up')}
                        className="p-1 rounded hover:bg-white/[0.08] text-[#9b9cae] hover:text-white disabled:opacity-20 disabled:cursor-not-allowed transition-colors cursor-pointer"
                        title="Move Up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-xs font-semibold text-[#71717a] py-0.5">
                        #{index + 1}
                      </span>
                      <button
                        type="button"
                        disabled={isLast}
                        onClick={() => handleMove(originalIndex, 'down')}
                        className="p-1 rounded hover:bg-white/[0.08] text-[#9b9cae] hover:text-white disabled:opacity-20 disabled:cursor-not-allowed transition-colors cursor-pointer"
                        title="Move Down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Member Portrait */}
                    <div className="relative w-14 h-16 rounded-xl bg-[#13141c] border border-white/[0.08] overflow-hidden flex-shrink-0 flex items-center justify-center group-hover:border-[#7c5cfc]/40 transition-colors">
                      {member.photo_url ? (
                        <img
                          src={member.photo_url}
                          alt={member.name}
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <Users className="w-6 h-6 text-[#71717a]" />
                      )}
                    </div>

                    {/* Member Details */}
                    <div>
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <h4 className="text-base font-semibold text-white group-hover:text-[#c4b5fd] transition-colors">
                          {member.name}
                        </h4>

                        {member.department && (
                          <span className="px-2 py-0.5 rounded-md bg-[#7c5cfc]/15 text-[#c4b5fd] text-xs font-semibold border border-[#7c5cfc]/20">
                            {member.department}
                          </span>
                        )}

                        {member.is_active ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 border border-emerald-500/20 text-emerald-300">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            Live on Site
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-500/10 border border-amber-500/20 text-amber-300">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                            Hidden Draft
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 flex-wrap mt-0.5">
                        <p className="text-sm text-[#7c5cfc] font-medium">
                          {member.role}
                        </p>
                        {member.experience && (
                          <span className="text-xs text-[#9b9cae] bg-white/[0.04] px-2 py-0.5 rounded border border-white/[0.06]">
                            {member.experience}
                          </span>
                        )}
                      </div>

                      {member.bio && (
                        <p className="text-xs text-[#9b9cae] line-clamp-1 mt-1 max-w-xl">
                          {member.bio}
                        </p>
                      )}

                      {/* Social Profile Badges */}
                      {member.social_links && Object.values(member.social_links).some(Boolean) && (
                        <div className="flex items-center gap-2 mt-2">
                          {member.social_links.linkedin && (
                            <a
                              href={member.social_links.linkedin}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[#71717a] hover:text-[#0077b5] transition-colors"
                              title="LinkedIn"
                            >
                              <Linkedin className="w-3.5 h-3.5" />
                            </a>
                          )}
                          {member.social_links.twitter && (
                            <a
                              href={member.social_links.twitter}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[#71717a] hover:text-white transition-colors"
                              title="Twitter"
                            >
                              <Twitter className="w-3.5 h-3.5" />
                            </a>
                          )}
                          {member.social_links.instagram && (
                            <a
                              href={member.social_links.instagram}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[#71717a] hover:text-pink-400 transition-colors"
                              title="Instagram"
                            >
                              <Instagram className="w-3.5 h-3.5" />
                            </a>
                          )}
                          {member.social_links.github && (
                            <a
                              href={member.social_links.github}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[#71717a] hover:text-white transition-colors"
                              title="GitHub"
                            >
                              <Github className="w-3.5 h-3.5" />
                            </a>
                          )}
                          {member.social_links.website && (
                            <a
                              href={member.social_links.website}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[#71717a] hover:text-[#7c5cfc] transition-colors"
                              title="Website"
                            >
                              <Globe className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right: Actions */}
                  <div className="flex items-center gap-2 mt-4 sm:mt-0 pt-3 sm:pt-0 border-t sm:border-t-0 border-white/[0.04]">
                    {/* Toggle Active Status */}
                    <button
                      type="button"
                      onClick={() => handleToggleActive(member)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all cursor-pointer ${
                        member.is_active
                          ? 'bg-white/[0.04] border-white/[0.08] text-[#9b9cae] hover:text-white hover:bg-white/[0.08]'
                          : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300 hover:bg-emerald-500/20'
                      }`}
                      title={member.is_active ? 'Hide from public site' : 'Show on public site'}
                    >
                      {member.is_active ? (
                        <>
                          <EyeOff className="w-3.5 h-3.5" />
                          <span className="hidden md:inline">Hide</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-3.5 h-3.5" />
                          <span className="hidden md:inline">Publish</span>
                        </>
                      )}
                    </button>

                    {/* Edit Button */}
                    <button
                      type="button"
                      onClick={() => handleOpenEditMember(member)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.04] hover:bg-[#7c5cfc]/20 border border-white/[0.08] hover:border-[#7c5cfc]/40 text-[#c4c6d0] hover:text-[#c4b5fd] text-xs font-medium transition-all cursor-pointer"
                      title="Edit Member Profile"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>

                    {/* Delete Button */}
                    <button
                      type="button"
                      onClick={() => setDeletingMember(member)}
                      className="p-2 rounded-lg bg-white/[0.04] hover:bg-rose-500/20 border border-white/[0.08] hover:border-rose-500/40 text-[#9b9cae] hover:text-rose-400 transition-all cursor-pointer"
                      title="Remove Member"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Delete Confirmation Modal */}
      {deletingMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-md bg-[#0d0e14] border border-rose-500/30 rounded-2xl p-6 shadow-2xl text-left font-sans">
            <h3 className="text-lg font-bold text-white mb-2">
              Remove Team Member?
            </h3>
            <p className="text-sm text-[#9b9cae] leading-relaxed mb-6">
              Are you sure you want to remove <strong className="text-white">{deletingMember.name}</strong>?
              This will remove the record from Supabase and clean up their stored portrait.
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeletingMember(null)}
                className="px-4 py-2 rounded-lg border border-white/[0.1] text-xs font-semibold text-[#9b9cae] hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="px-5 py-2 rounded-lg bg-rose-500 hover:bg-rose-600 text-white text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer shadow-lg shadow-rose-500/20"
              >
                {isDeleting ? 'Removing...' : 'Confirm Remove'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
