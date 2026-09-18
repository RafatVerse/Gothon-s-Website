import React, { useState } from 'react';
import {
  ChevronLeft,
  X,
  Layers,
  Plus,
  Edit2,
  Trash2,
  Check,
  AlertTriangle,
  Users,
  AlertCircle,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import { TeamMember } from '../../types/team';

interface DepartmentPageProps {
  departments: string[];
  members: TeamMember[];
  onBack: () => void;
  onAddDepartment: (name: string) => Promise<void>;
  onUpdateDepartment: (oldName: string, newName: string) => Promise<void>;
  onDeleteDepartment: (name: string) => Promise<void>;
  onReorderDepartments: (orderedDepartments: string[]) => Promise<void>;
}

export const DepartmentPage: React.FC<DepartmentPageProps> = ({
  departments,
  members,
  onBack,
  onAddDepartment,
  onUpdateDepartment,
  onDeleteDepartment,
  onReorderDepartments,
}) => {
  const [newDeptInput, setNewDeptInput] = useState('');
  const [adding, setAdding] = useState(false);
  const [isReordering, setIsReordering] = useState(false);

  // Editing state
  const [editingDeptName, setEditingDeptName] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [updating, setUpdating] = useState(false);

  // Deleting confirmation dialog state
  const [deletingDept, setDeletingDept] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [error, setError] = useState<string | null>(null);

  // Move department up or down
  const handleMoveDept = async (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= departments.length) return;

    const newDepts = [...departments];
    const temp = newDepts[index];
    newDepts[index] = newDepts[targetIndex];
    newDepts[targetIndex] = temp;

    setIsReordering(true);
    setError(null);
    try {
      await onReorderDepartments(newDepts);
    } catch (err: any) {
      setError(err?.message || 'Failed to reorder departments.');
    } finally {
      setIsReordering(false);
    }
  };

  // Count members per department
  const getMemberCount = (deptName: string) => {
    return members.filter((m) => m.department === deptName).length;
  };

  const getActiveMemberCount = (deptName: string) => {
    return members.filter((m) => m.department === deptName && m.is_active).length;
  };

  // Add new department
  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newDeptInput.trim();
    if (!trimmed) return;

    if (departments.some((d) => d.toLowerCase() === trimmed.toLowerCase())) {
      setError('This department already exists.');
      return;
    }

    setAdding(true);
    setError(null);
    try {
      await onAddDepartment(trimmed);
      setNewDeptInput('');
    } catch (err: any) {
      setError(err?.message || 'Failed to add department.');
    } finally {
      setAdding(false);
    }
  };

  // Start editing
  const handleStartEdit = (dept: string) => {
    setEditingDeptName(dept);
    setEditValue(dept);
    setError(null);
  };

  // Save edited department
  const handleSaveEdit = async (oldName: string) => {
    const trimmed = editValue.trim();
    if (!trimmed) {
      setError('Department name cannot be empty.');
      return;
    }

    if (trimmed !== oldName && departments.some((d) => d.toLowerCase() === trimmed.toLowerCase())) {
      setError('Another department with this name already exists.');
      return;
    }

    setUpdating(true);
    setError(null);
    try {
      await onUpdateDepartment(oldName, trimmed);
      setEditingDeptName(null);
    } catch (err: any) {
      setError(err?.message || 'Failed to update department.');
    } finally {
      setUpdating(false);
    }
  };

  // Confirm delete department
  const handleConfirmDelete = async () => {
    if (!deletingDept) return;

    setIsDeleting(true);
    setError(null);
    try {
      await onDeleteDepartment(deletingDept);
      setDeletingDept(null);
    } catch (err: any) {
      setError(err?.message || 'Failed to delete department.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#07080b] text-[#f4f4f7] font-sans antialiased flex flex-col selection:bg-[#7c5cfc]/30 selection:text-white">
      {/* Top Header Bar */}
      <header className="sticky top-0 z-40 bg-[#0a0b10]/95 backdrop-blur-xl border-b border-white/[0.06] px-4 sm:px-8 py-3.5 flex items-center justify-between relative">
        <div className="flex items-center z-10">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-xs font-medium text-[#9b9cae] hover:text-white transition-all cursor-pointer whitespace-nowrap"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
        </div>

        {/* Center Title */}
        <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-2 pointer-events-none max-w-[50%] sm:max-w-[65%]">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse flex-shrink-0" />
          <span className="text-xs sm:text-sm font-semibold text-white tracking-tight truncate whitespace-nowrap">
            Department Management
          </span>
        </div>

        <div className="flex items-center gap-2 z-10">
          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#7c5cfc]/15 text-[#c4b5fd] border border-[#7c5cfc]/20 whitespace-nowrap">
            {departments.length} {departments.length === 1 ? 'Dept' : 'Depts'}
          </span>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-8 py-8">
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs sm:text-sm flex items-center gap-2.5 shadow-lg">
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        {/* Add New Department Card */}
        <div className="p-5 sm:p-6 rounded-2xl bg-[#0d0e14] border border-white/[0.08] mb-6 shadow-xl relative overflow-hidden">
          <div className="flex items-center gap-2.5 mb-4">
            <div className="p-2 rounded-xl bg-[#7c5cfc]/15 text-[#c4b5fd]">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Create New Department</h3>
              <p className="text-xs text-[#71717a]">Add disciplines to categorize creative talents</p>
            </div>
          </div>

          <form onSubmit={handleAdd} className="flex flex-col sm:flex-row items-center gap-2.5">
            <input
              type="text"
              value={newDeptInput}
              onChange={(e) => setNewDeptInput(e.target.value)}
              placeholder="e.g. Motion & 3D, Creative Tech, Strategy..."
              className="w-full sm:flex-1 bg-[#13141c] border border-white/[0.08] focus:border-[#7c5cfc] rounded-xl px-4 py-2.5 text-xs sm:text-sm text-white placeholder-white/30 outline-none transition-colors"
            />
            <button
              type="submit"
              disabled={adding || !newDeptInput.trim()}
              className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-6 py-2.5 rounded-xl bg-[#7c5cfc] hover:bg-[#6d46f9] disabled:opacity-50 text-white text-xs font-semibold transition-all cursor-pointer shadow-md shadow-[#7c5cfc]/25 hover:shadow-[#7c5cfc]/40"
            >
              <Plus className="w-4 h-4" />
              <span>{adding ? 'Adding...' : 'Add Department'}</span>
            </button>
          </form>
        </div>

        {/* Existing Departments List */}
        <div className="p-5 sm:p-6 rounded-2xl bg-[#0d0e14] border border-white/[0.08] shadow-xl">
          <div className="flex items-center justify-between pb-4 border-b border-white/[0.06] mb-4">
            <div>
              <h3 className="text-sm font-bold text-white">Existed Departments</h3>
              <p className="text-xs text-[#71717a] mt-0.5">
                Use up and down arrows to arrange department order. This sequence will be mirrored on the public website.
              </p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-white/[0.04] text-[#9b9cae] border border-white/[0.08]">
              {departments.length} total
            </span>
          </div>

          <div className="space-y-2.5">
            {departments.length === 0 ? (
              <div className="text-center py-12 text-xs text-[#71717a]">
                No departments found. Create one using the form above.
              </div>
            ) : (
              departments.map((dept, index) => {
                const count = getMemberCount(dept);
                const activeCount = getActiveMemberCount(dept);
                const isEditing = editingDeptName === dept;
                const isFirst = index === 0;
                const isLast = index === departments.length - 1;

                return (
                  <div
                    key={dept}
                    className="flex items-center justify-between p-3.5 sm:p-4 rounded-xl bg-[#13141c] border border-white/[0.06] hover:border-white/[0.12] transition-colors gap-3"
                  >
                    {/* Left: Position & Order Arrows + Title */}
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      {/* Position & Order Buttons */}
                      <div className="flex flex-col items-center justify-center gap-0.5 bg-[#0d0e14] p-1 sm:p-1.5 rounded-lg border border-white/[0.06] flex-shrink-0">
                        <button
                          type="button"
                          disabled={isFirst || isReordering}
                          onClick={() => handleMoveDept(index, 'up')}
                          className="p-1 rounded hover:bg-white/[0.08] text-[#9b9cae] hover:text-white disabled:opacity-20 disabled:cursor-not-allowed transition-colors cursor-pointer"
                          title="Move Up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-[11px] font-semibold text-[#71717a] py-0.5 font-mono">
                          #{index + 1}
                        </span>
                        <button
                          type="button"
                          disabled={isLast || isReordering}
                          onClick={() => handleMoveDept(index, 'down')}
                          className="p-1 rounded hover:bg-white/[0.08] text-[#9b9cae] hover:text-white disabled:opacity-20 disabled:cursor-not-allowed transition-colors cursor-pointer"
                          title="Move Down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {isEditing ? (
                        <div className="flex-1 flex items-center gap-2 mr-2">
                          <input
                            type="text"
                            autoFocus
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            className="flex-1 bg-[#0d0e14] border border-[#7c5cfc] rounded-lg px-3 py-2 text-xs sm:text-sm text-white outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handleSaveEdit(dept)}
                            disabled={updating}
                            className="p-2 rounded-lg bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 transition-colors cursor-pointer"
                            title="Save changes"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingDeptName(null)}
                            className="p-2 rounded-lg bg-white/[0.06] text-[#9b9cae] hover:text-white transition-colors cursor-pointer"
                            title="Cancel"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-2.5 h-2.5 rounded-full bg-[#7c5cfc] flex-shrink-0" />
                          <div className="min-w-0">
                            <span className="text-sm font-semibold text-white block truncate">
                              {dept}
                            </span>
                            <div className="flex items-center gap-2 mt-0.5 text-xs text-[#9b9cae] flex-wrap">
                              <span className="flex items-center gap-1">
                                <Users className="w-3.5 h-3.5 text-[#71717a]" />
                                <span>{count} {count === 1 ? 'member' : 'members'}</span>
                              </span>
                              {count > 0 && (
                                <span className="text-[#71717a]">
                                  • {activeCount} live on site
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {!isEditing && (
                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        <button
                          type="button"
                          onClick={() => handleStartEdit(dept)}
                          className="p-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-[#9b9cae] hover:text-white transition-colors cursor-pointer"
                          title="Edit Department Name"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingDept(dept)}
                          className="p-2 rounded-lg bg-white/[0.04] hover:bg-rose-500/15 text-[#9b9cae] hover:text-rose-400 transition-colors cursor-pointer"
                          title="Delete Department"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </main>

      {/* =========================================================================
          Delete Department Confirmation Dialog
         ========================================================================= */}
      {deletingDept && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md"
          onClick={() => setDeletingDept(null)}
        >
          <div
            className="w-full max-w-md bg-[#0d0e14] border border-rose-500/30 rounded-2xl p-6 sm:p-7 text-[#f4f4f7] shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-11 h-11 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <h4 className="text-lg font-bold text-white mb-2">
              Delete "{deletingDept}"?
            </h4>

            <div className="space-y-3 text-xs leading-relaxed text-[#9b9cae] bg-[#13141c] p-4 rounded-xl border border-white/[0.06] mb-5">
              <p>
                <strong className="text-rose-300">Client-Side Removal:</strong> Deleting this department will remove its members from the client side (their public site visibility will be disabled).
              </p>
              <p>
                <strong className="text-emerald-300">Server Data Preserved:</strong> We do <span className="underline font-semibold text-white">not</span> delete member data from the server or database.
              </p>
              <p>
                Affected members ({getMemberCount(deletingDept)} talents) will be moved to the <span className="text-[#c4b5fd] font-semibold">"Hidden"</span> member list. From there, an admin can assign them to a new department, update their profile, and re-enable their site visibility to display them on the website again.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeletingDept(null)}
                disabled={isDeleting}
                className="px-4 py-2.5 rounded-xl border border-white/[0.1] text-xs font-semibold text-[#9b9cae] hover:text-white transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 shadow-lg shadow-rose-600/30 disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{isDeleting ? 'Removing...' : 'Confirm & Deactivate'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
