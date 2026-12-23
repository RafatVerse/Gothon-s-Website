import React, { useState, useEffect, useRef } from 'react';
import {
  ChevronLeft,
  Upload,
  User,
  Check,
  AlertCircle,
  Plus,
  X,
  Linkedin,
  Twitter,
  Instagram,
  Github,
  Globe,
  Sparkles,
  Layers,
  FileText,
  Clock,
  Trash2,
  ChevronDown,
} from 'lucide-react';
import { TeamMember } from '../../types/team';
import {
  adminUploadPhoto,
  adminFetchDepartments,
  adminAddDepartment,
} from '../../lib/adminApi';

interface MemberFormPageProps {
  member: TeamMember | null; // null if adding new, existing member if editing
  nextOrder: number;
  onBack: () => void;
  onSave: (memberData: Omit<TeamMember, 'id' | 'created_at' | 'updated_at'>) => Promise<void>;
}

export const MemberFormPage: React.FC<MemberFormPageProps> = ({
  member,
  nextOrder,
  onBack,
  onSave,
}) => {
  // Mandatory Form Fields
  const [photoUrl, setPhotoUrl] = useState(member?.photo_url || '');
  const [name, setName] = useState(member?.name || '');
  const [role, setRole] = useState(member?.role || '');
  const [department, setDepartment] = useState(member?.department || '');

  // Optional Form Fields
  const [experience, setExperience] = useState(member?.experience || '');
  const [bio, setBio] = useState(member?.bio || '');
  const [linkedin, setLinkedin] = useState(member?.social_links?.linkedin || '');
  const [twitter, setTwitter] = useState(member?.social_links?.twitter || '');
  const [instagram, setInstagram] = useState(member?.social_links?.instagram || '');
  const [github, setGithub] = useState(member?.social_links?.github || '');
  const [website, setWebsite] = useState(member?.social_links?.website || '');

  const [displayOrder, setDisplayOrder] = useState<number>(member?.display_order ?? nextOrder);
  const [isActive, setIsActive] = useState<boolean>(member?.is_active ?? true);

  // Departments State
  const [departments, setDepartments] = useState<string[]>([]);
  const [isDeptDropdownOpen, setIsDeptDropdownOpen] = useState(false);
  const [isAddDeptModalOpen, setIsAddDeptModalOpen] = useState(false);
  const [newDeptName, setNewDeptName] = useState('');

  // Drag and Drop & Upload State
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Load departments
  useEffect(() => {
    async function loadDepts() {
      try {
        const list = await adminFetchDepartments();
        setDepartments(list);
        if (!member?.department && list.length > 0) {
          setDepartment(list[0]);
        }
      } catch (err) {
        console.error('Failed to load departments:', err);
      }
    }
    loadDepts();
  }, [member]);

  // Click outside to close department dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDeptDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Handle Photo Upload
  const processUploadedFile = async (file: File) => {
    if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) {
      setErrorMessage('Please upload a valid image file (JPG, PNG, WebP, or GIF).');
      return;
    }

    if (file.size > 3.5 * 1024 * 1024) {
      setErrorMessage('Image size exceeds 3.5MB. Please choose a smaller file.');
      return;
    }

    setUploading(true);
    setErrorMessage(null);

    try {
      const publicUrl = await adminUploadPhoto(file);
      setPhotoUrl(publicUrl);
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to upload portrait image.');
    } finally {
      setUploading(false);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processUploadedFile(file);
    }
  };

  // Drag and drop handlers
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const file = e.dataTransfer.files?.[0];
    if (file) {
      processUploadedFile(file);
    }
  };

  // Add new department handler
  const handleCreateDepartment = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newDeptName.trim();
    if (!trimmed) return;

    try {
      const updated = await adminAddDepartment(trimmed);
      setDepartments(updated);
      setDepartment(trimmed);
      setNewDeptName('');
      setIsAddDeptModalOpen(false);
      setIsDeptDropdownOpen(false);
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to create department.');
    }
  };

  // Form Submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    // Mandatory fields check (Photo, Name, Role, Department)
    if (!photoUrl.trim()) {
      setErrorMessage('Member Photo is required. Please upload or provide a portrait image.');
      return;
    }
    if (!name.trim()) {
      setErrorMessage('Member Name is required.');
      return;
    }
    if (!role.trim()) {
      setErrorMessage('Member Role / Title is required.');
      return;
    }
    if (!department.trim()) {
      setErrorMessage('Department is required. Please select or add a department.');
      return;
    }

    setSaving(true);

    const socialLinksClean: Record<string, string> = {};
    if (linkedin.trim()) socialLinksClean.linkedin = linkedin.trim();
    if (twitter.trim()) socialLinksClean.twitter = twitter.trim();
    if (instagram.trim()) socialLinksClean.instagram = instagram.trim();
    if (github.trim()) socialLinksClean.github = github.trim();
    if (website.trim()) socialLinksClean.website = website.trim();

    try {
      await onSave({
        name: name.trim(),
        role: role.trim(),
        department: department.trim(),
        experience: experience.trim() || null,
        bio: bio.trim() || null,
        photo_url: photoUrl.trim(),
        social_links: Object.keys(socialLinksClean).length > 0 ? socialLinksClean : null,
        display_order: Number(displayOrder) || 0,
        is_active: isActive,
      });
      onBack();
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to save member profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#07080b] text-[#f4f4f7] font-sans antialiased flex flex-col selection:bg-[#8A0A9D]/30 selection:text-white">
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
            {member ? 'Edit Member' : 'Add New Member'}
          </span>
        </div>

        <div className="flex items-center gap-2 z-10">
          <button
            type="button"
            onClick={handleSubmit}
            disabled={saving || uploading}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-[#8A0A9D] hover:bg-[#4C0560] text-white text-xs font-semibold transition-all cursor-pointer shadow-md shadow-[#8A0A9D]/25 hover:shadow-[#8A0A9D]/40 disabled:opacity-50 whitespace-nowrap"
          >
            <Check className="w-3.5 h-3.5" />
            <span>{saving ? 'Saving...' : 'Save'}</span>
          </button>
        </div>
      </header>

      {/* Main Content Area: 2 Columns on large screens */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 sm:px-10 py-8">
        {errorMessage && (
          <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-300 text-xs flex items-center gap-3 shadow-lg">
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-400" />
            <span className="font-medium">{errorMessage}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* =========================================================================
              LEFT COLUMN: Live Preview Card (Sticky on desktop)
             ========================================================================= */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
            <div className="flex items-center justify-between text-xs text-[#9b9cae] font-medium px-1">
              <span className="flex items-center gap-1.5 text-[#8A0A9D] font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                Live Card Preview
              </span>
              <span className="text-[#71717a]">Natural Full Image Scale</span>
            </div>

            {/* PREVIEW CARD CONTAINER */}
            <div className="relative rounded-2xl bg-[#0d0e14] border border-white/[0.08] overflow-hidden shadow-2xl transition-all group">
              {/* Full Image Display - Not cropped to 1:1, showing full natural aspect ratio */}
              <div className="relative w-full min-h-[360px] sm:min-h-[420px] max-h-[560px] bg-[#12131b] flex items-center justify-center overflow-hidden">
                {photoUrl ? (
                  <img
                    src={photoUrl}
                    alt={name || 'Team member preview'}
                    className="w-full h-auto max-h-[560px] object-cover sm:object-contain transition-transform duration-500 group-hover:scale-[1.02]"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center text-center p-8 text-[#71717a]">
                    <div className="w-16 h-16 rounded-2xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center mb-3">
                      <User className="w-8 h-8 text-white/30" />
                    </div>
                    <p className="text-xs font-medium text-[#9b9cae]">No portrait uploaded</p>
                    <p className="text-[11px] text-[#71717a] mt-1 max-w-[200px]">
                      Drag & drop or upload photo from the form to see full-size live portrait
                    </p>
                  </div>
                )}

                {/* Subtle gradient vignette at bottom so text is always high contrast */}
                <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#07080b] via-[#07080b]/75 to-transparent pointer-events-none" />

                {/* Top Right Badges: Department */}
                <div className="absolute top-4 right-4 flex items-center gap-2">
                  {department && (
                    <span className="px-2.5 py-1 rounded-lg bg-[#0a0b10]/80 backdrop-blur-md border border-white/[0.1] text-[11px] font-semibold text-[#c4b5fd]">
                      {department}
                    </span>
                  )}
                </div>

                {/* BOTTOM LEFT CORNER: Member Name and Role (Live as typed in input field) */}
                <div className="absolute bottom-4 left-4 right-4 z-10 text-left pointer-events-none">
                  <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight leading-tight drop-shadow-md">
                    {name.trim() || (
                      <span className="text-white/40 italic">Member Full Name</span>
                    )}
                  </h3>
                  <p className="text-sm font-medium text-[#8A0A9D] mt-0.5 drop-shadow">
                    {role.trim() || (
                      <span className="text-[#8A0A9D]/40 italic">Role / Discipline</span>
                    )}
                  </p>

                  {/* Optional Experience tag in preview if provided */}
                  {experience.trim() && (
                    <div className="inline-flex items-center gap-1.5 mt-2 px-2.5 py-0.5 rounded-md bg-white/[0.08] backdrop-blur-md border border-white/[0.1] text-[11px] text-[#c4c6d0]">
                      <Clock className="w-3 h-3 text-[#8A0A9D]" />
                      <span>{experience}</span>
                    </div>
                  )}

                  {/* Optional Social Icons preview if provided */}
                  {(linkedin || twitter || instagram || github || website) && (
                    <div className="flex items-center gap-2 mt-2 pt-2 border-t border-white/[0.1]">
                      {linkedin && <Linkedin className="w-3.5 h-3.5 text-[#9b9cae]" />}
                      {twitter && <Twitter className="w-3.5 h-3.5 text-[#9b9cae]" />}
                      {instagram && <Instagram className="w-3.5 h-3.5 text-[#9b9cae]" />}
                      {github && <Github className="w-3.5 h-3.5 text-[#9b9cae]" />}
                      {website && <Globe className="w-3.5 h-3.5 text-[#9b9cae]" />}
                    </div>
                  )}
                </div>
              </div>

              {/* Card Footer Summary info */}
              {bio.trim() && (
                <div className="p-4 bg-[#0a0b10] border-t border-white/[0.06] text-xs text-[#9b9cae] line-clamp-3 leading-relaxed">
                  <span className="text-white font-medium">Bio: </span>
                  {bio}
                </div>
              )}
            </div>

            <div className="text-[11px] text-[#71717a] text-center">
              The preview automatically scales to your image's full natural proportions.
            </div>
          </div>

          {/* =========================================================================
              RIGHT COLUMN: Form Fields
             ========================================================================= */}
          <div className="lg:col-span-7 space-y-6">
            {/* 1. Mandatory Photo Upload with Drag & Drop */}
            <div className="p-5 sm:p-6 rounded-2xl bg-[#0d0e14] border border-white/[0.08] space-y-4 shadow-xl">
              <div className="flex items-center justify-between">
                <label className="text-sm font-bold text-white flex items-center gap-2">
                  <Upload className="w-4 h-4 text-[#8A0A9D]" />
                  <span>Member Portrait *</span>
                </label>
                <span className="text-xs font-semibold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded">
                  Mandatory
                </span>
              </div>

              {/* Drag and Drop Zone */}
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`relative border-2 border-dashed rounded-xl p-6 sm:p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-200 ${
                  isDragging
                    ? 'border-[#8A0A9D] bg-[#8A0A9D]/15 scale-[1.01]'
                    : photoUrl
                    ? 'border-emerald-500/30 bg-emerald-500/5 hover:border-emerald-500/50'
                    : 'border-white/[0.12] bg-[#12131c] hover:border-white/[0.25] hover:bg-[#151620]'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleFileInputChange}
                  className="hidden"
                />

                <div className="w-12 h-12 rounded-xl bg-white/[0.06] flex items-center justify-center text-[#8A0A9D] mb-3 shadow-inner">
                  {uploading ? (
                    <div className="w-5 h-5 border-2 border-[#8A0A9D] border-t-transparent rounded-full animate-spin" />
                  ) : photoUrl ? (
                    <Check className="w-6 h-6 text-emerald-400" />
                  ) : (
                    <Upload className="w-6 h-6 text-[#8A0A9D]" />
                  )}
                </div>

                <div className="space-y-1">
                  <p className="text-xs sm:text-sm font-semibold text-white">
                    {uploading
                      ? 'Uploading photo...'
                      : photoUrl
                      ? 'Click or drag a new image to replace portrait'
                      : 'Drag and drop member photo here, or click to browse'}
                  </p>
                  <p className="text-[11px] text-[#9b9cae]">
                    Supports JPG, PNG, WebP, GIF up to 3.5MB. Preserves full natural aspect ratio.
                  </p>
                </div>
              </div>

              {/* Alternative Image URL Input */}
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="url"
                  value={photoUrl}
                  onChange={(e) => setPhotoUrl(e.target.value)}
                  placeholder="Or enter direct image URL (https://...)"
                  className="flex-1 bg-[#12131c] border border-white/[0.08] focus:border-[#8A0A9D] rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-white/30 outline-none transition-colors"
                />
                {photoUrl && (
                  <button
                    type="button"
                    onClick={() => setPhotoUrl('')}
                    className="p-2.5 rounded-xl bg-white/[0.04] hover:bg-rose-500/15 border border-white/[0.08] text-[#9b9cae] hover:text-rose-400 transition-colors cursor-pointer"
                    title="Remove Photo"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* 2. Mandatory Core Identity: Name, Role, Department */}
            <div className="p-5 sm:p-6 rounded-2xl bg-[#0d0e14] border border-white/[0.08] space-y-5 shadow-xl">
              <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <User className="w-4 h-4 text-[#8A0A9D]" />
                  <span>Personal & Role Information</span>
                </h3>
                <span className="text-xs font-semibold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded">
                  All 3 Mandatory
                </span>
              </div>

              {/* Name & Role */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="member-name-input"
                    className="block text-xs font-semibold text-[#c4c6d0] mb-1.5"
                  >
                    Full Name *
                  </label>
                  <input
                    id="member-name-input"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Rafat Hossain"
                    className="w-full bg-[#12131c] border border-white/[0.08] focus:border-[#8A0A9D] rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/30 outline-none transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="member-role-input"
                    className="block text-xs font-semibold text-[#c4c6d0] mb-1.5"
                  >
                    Role / Discipline *
                  </label>
                  <input
                    id="member-role-input"
                    type="text"
                    required
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="e.g. Founder & Creative Director"
                    className="w-full bg-[#12131c] border border-white/[0.08] focus:border-[#8A0A9D] rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/30 outline-none transition-colors"
                  />
                </div>
              </div>

              {/* Department Dropdown with Custom Add Option */}
              <div className="relative" ref={dropdownRef}>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-[#c4c6d0] flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-[#8A0A9D]" />
                    <span>Department *</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setIsAddDeptModalOpen(true)}
                    className="text-[11px] font-semibold text-[#8A0A9D] hover:text-[#c4b5fd] flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Add New Department</span>
                  </button>
                </div>

                {/* Dropdown Trigger */}
                <div
                  onClick={() => setIsDeptDropdownOpen(!isDeptDropdownOpen)}
                  className="w-full bg-[#12131c] border border-white/[0.08] hover:border-white/[0.18] rounded-xl px-4 py-2.5 text-sm text-white flex items-center justify-between cursor-pointer transition-colors"
                >
                  <span className={department ? 'text-white font-medium' : 'text-white/40'}>
                    {department || 'Select Department...'}
                  </span>
                  <ChevronDown className={`w-4 h-4 text-[#9b9cae] transition-transform ${isDeptDropdownOpen ? 'rotate-180' : ''}`} />
                </div>

                {/* Dropdown Menu */}
                {isDeptDropdownOpen && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-[#12131c] border border-white/[0.12] rounded-xl shadow-2xl p-1.5 z-50 max-h-60 overflow-y-auto">
                    {departments.map((dept) => (
                      <div
                        key={dept}
                        onClick={() => {
                          setDepartment(dept);
                          setIsDeptDropdownOpen(false);
                        }}
                        className={`flex items-center justify-between px-3.5 py-2 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                          department === dept
                            ? 'bg-[#8A0A9D] text-white'
                            : 'text-[#c4c6d0] hover:bg-white/[0.06] hover:text-white'
                        }`}
                      >
                        <span>{dept}</span>
                        {department === dept && <Check className="w-3.5 h-3.5" />}
                      </div>
                    ))}

                    {/* Quick Add Button in Dropdown */}
                    <div
                      onClick={() => {
                        setIsDeptDropdownOpen(false);
                        setIsAddDeptModalOpen(true);
                      }}
                      className="mt-1 pt-1 border-t border-white/[0.06] flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold text-[#8A0A9D] hover:bg-[#8A0A9D]/10 cursor-pointer transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Create New Department...</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* 3. Optional Bio & Experience Section */}
            <div className="p-5 sm:p-6 rounded-2xl bg-[#0d0e14] border border-white/[0.08] space-y-4 shadow-xl">
              <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#8A0A9D]" />
                  <span>Bio & Experience (Optional)</span>
                </h3>
                <span className="text-xs text-[#71717a]">Skip if not applicable</span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#c4c6d0] mb-1.5">
                  Professional Experience
                </label>
                <div className="relative">
                  <Clock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#71717a]" />
                  <input
                    type="text"
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    placeholder="e.g. 6+ Years Leading Digital Craft & Design Systems"
                    className="w-full bg-[#12131c] border border-white/[0.08] focus:border-[#8A0A9D] rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-white/30 outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#c4c6d0] mb-1.5">
                  Short Bio / Editorial Focus
                </label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Summary of creative craft, leadership, background, and responsibilities at Gothon..."
                  className="w-full bg-[#12131c] border border-white/[0.08] focus:border-[#8A0A9D] rounded-xl p-3.5 text-xs text-white placeholder-white/30 outline-none resize-none transition-colors leading-relaxed"
                />
              </div>
            </div>

            {/* 4. Optional Social Profiles Section */}
            <div className="p-5 sm:p-6 rounded-2xl bg-[#0d0e14] border border-white/[0.08] space-y-4 shadow-xl">
              <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Globe className="w-4 h-4 text-[#8A0A9D]" />
                  <span>Social Accounts (Optional)</span>
                </h3>
                <span className="text-xs text-[#71717a]">Skip if not applicable</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex items-center gap-2 bg-[#12131c] border border-white/[0.08] rounded-xl px-3 py-2.5 focus-within:border-[#8A0A9D]">
                  <Linkedin className="w-4 h-4 text-[#8A0A9D] flex-shrink-0" />
                  <input
                    type="url"
                    value={linkedin}
                    onChange={(e) => setLinkedin(e.target.value)}
                    placeholder="LinkedIn Profile URL"
                    className="w-full bg-transparent text-xs text-white placeholder-white/30 outline-none"
                  />
                </div>

                <div className="flex items-center gap-2 bg-[#12131c] border border-white/[0.08] rounded-xl px-3 py-2.5 focus-within:border-[#8A0A9D]">
                  <Twitter className="w-4 h-4 text-[#8A0A9D] flex-shrink-0" />
                  <input
                    type="url"
                    value={twitter}
                    onChange={(e) => setTwitter(e.target.value)}
                    placeholder="Twitter / X URL"
                    className="w-full bg-transparent text-xs text-white placeholder-white/30 outline-none"
                  />
                </div>

                <div className="flex items-center gap-2 bg-[#12131c] border border-white/[0.08] rounded-xl px-3 py-2.5 focus-within:border-[#8A0A9D]">
                  <Instagram className="w-4 h-4 text-[#8A0A9D] flex-shrink-0" />
                  <input
                    type="url"
                    value={instagram}
                    onChange={(e) => setInstagram(e.target.value)}
                    placeholder="Instagram URL"
                    className="w-full bg-transparent text-xs text-white placeholder-white/30 outline-none"
                  />
                </div>

                <div className="flex items-center gap-2 bg-[#12131c] border border-white/[0.08] rounded-xl px-3 py-2.5 focus-within:border-[#8A0A9D]">
                  <Github className="w-4 h-4 text-[#8A0A9D] flex-shrink-0" />
                  <input
                    type="url"
                    value={github}
                    onChange={(e) => setGithub(e.target.value)}
                    placeholder="GitHub URL"
                    className="w-full bg-transparent text-xs text-white placeholder-white/30 outline-none"
                  />
                </div>

                <div className="sm:col-span-2 flex items-center gap-2 bg-[#12131c] border border-white/[0.08] rounded-xl px-3 py-2.5 focus-within:border-[#8A0A9D]">
                  <Globe className="w-4 h-4 text-[#8A0A9D] flex-shrink-0" />
                  <input
                    type="url"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder="Portfolio or Personal Website URL"
                    className="w-full bg-transparent text-xs text-white placeholder-white/30 outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Form Actions Footer */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onBack}
                className="px-5 py-2.5 rounded-xl border border-white/[0.1] text-xs font-semibold text-[#9b9cae] hover:text-white transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={saving || uploading}
                className="px-6 py-2.5 rounded-xl bg-[#8A0A9D] hover:bg-[#4C0560] text-white text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 shadow-lg shadow-[#8A0A9D]/25 disabled:opacity-50"
              >
                <Check className="w-4 h-4" />
                <span>{saving ? 'Saving...' : 'Save'}</span>
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* =========================================================================
          Add Department Dialog / Modal
         ========================================================================= */}
      {isAddDeptModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-md bg-[#0d0e14] border border-white/[0.12] rounded-2xl p-6 shadow-2xl relative">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/[0.06]">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#8A0A9D]" />
                <h4 className="text-base font-bold text-white">Add New Department</h4>
              </div>
              <button
                type="button"
                onClick={() => setIsAddDeptModalOpen(false)}
                className="p-1 rounded-lg text-[#9b9cae] hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateDepartment} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#c4c6d0] mb-1.5">
                  Department Name *
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={newDeptName}
                  onChange={(e) => setNewDeptName(e.target.value)}
                  placeholder="e.g. Artificial Intelligence & Labs"
                  className="w-full bg-[#12131c] border border-white/[0.08] focus:border-[#8A0A9D] rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-white/30 outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddDeptModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-white/[0.1] text-xs font-semibold text-[#9b9cae] hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#8A0A9D] hover:bg-[#4C0560] text-white text-xs font-semibold transition-all shadow-md shadow-[#8A0A9D]/20"
                >
                  Save Department
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
