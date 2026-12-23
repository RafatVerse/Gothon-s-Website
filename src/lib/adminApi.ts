import type { TeamMember } from '../types/team';

async function adminFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'X-Requested-With': 'XMLHttpRequest',
    ...(options.headers as Record<string, string> | undefined),
  };

  if (options.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(path, {
    ...options,
    credentials: 'include',
    headers,
  });

  const payload = await res.json().catch(() => ({}));

  if (!res.ok) {
    const errorMessage =
      typeof (payload as { error?: unknown }).error === 'string'
        ? (payload as { error: string }).error
        : `Request failed with status ${res.status}`;
    const err = new Error(errorMessage) as Error & { status?: number };
    err.status = res.status;
    throw err;
  }

  return payload as T;
}

// -------------------------------------------------------------
// Auth & Session
// -------------------------------------------------------------

export async function checkAdminSession(): Promise<boolean> {
  try {
    const res = await fetch('/api/admin/session', {
      method: 'GET',
      credentials: 'include',
      cache: 'no-store',
    });
    if (!res.ok) return false;
    const data = (await res.json().catch(() => null)) as { authenticated?: boolean } | null;
    return data?.authenticated === true;
  } catch {
    return false;
  }
}

export async function adminLogin(pin: string): Promise<void> {
  await adminFetch<{ authenticated: boolean }>('/api/admin/login', {
    method: 'POST',
    body: JSON.stringify({ pin }),
  });
}

export async function adminLogout(): Promise<void> {
  await adminFetch<{ authenticated: boolean }>('/api/admin/logout', {
    method: 'POST',
  });
}

export async function adminChangePin(currentPin: string, newPin: string): Promise<void> {
  await adminFetch<{ success: boolean }>('/api/admin/change-pin', {
    method: 'POST',
    body: JSON.stringify({ currentPin, newPin }),
  });
}

// -------------------------------------------------------------
// Team Members (Protected Server-Side CRUD)
// -------------------------------------------------------------

export async function adminFetchMembers(): Promise<TeamMember[]> {
  const data = await adminFetch<{ members: TeamMember[] }>('/api/admin/members', {
    method: 'GET',
    cache: 'no-store',
  });
  return data.members || [];
}

export async function adminCreateMember(
  member: Omit<TeamMember, 'id' | 'created_at' | 'updated_at'>
): Promise<TeamMember> {
  const data = await adminFetch<{ member: TeamMember }>('/api/admin/members', {
    method: 'POST',
    body: JSON.stringify(member),
  });
  return data.member;
}

export async function adminUpdateMember(
  id: string,
  updates: Partial<TeamMember>
): Promise<TeamMember> {
  const data = await adminFetch<{ member: TeamMember }>(
    `/api/admin/members/${encodeURIComponent(id)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(updates),
    }
  );
  return data.member;
}

export async function adminDeleteMember(id: string): Promise<void> {
  await adminFetch<{ deleted: boolean }>(`/api/admin/members/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function adminReorderMembers(
  updates: { id: string; display_order: number }[]
): Promise<void> {
  await adminFetch<{ success: boolean }>('/api/admin/members/reorder', {
    method: 'POST',
    body: JSON.stringify({ updates }),
  });
}

// -------------------------------------------------------------
// Departments (Protected Server-Side CRUD)
// -------------------------------------------------------------

export async function adminFetchDepartments(): Promise<string[]> {
  const data = await adminFetch<{ departments: string[] }>('/api/admin/departments', {
    method: 'GET',
    cache: 'no-store',
  });
  return data.departments || [];
}

export async function adminAddDepartment(name: string): Promise<string[]> {
  const data = await adminFetch<{ departments: string[] }>('/api/admin/departments', {
    method: 'POST',
    body: JSON.stringify({ action: 'add', name }),
  });
  return data.departments || [];
}

export async function adminRenameDepartment(oldName: string, newName: string): Promise<string[]> {
  const data = await adminFetch<{ departments: string[] }>('/api/admin/departments', {
    method: 'POST',
    body: JSON.stringify({ action: 'rename', oldName, newName }),
  });
  return data.departments || [];
}

export async function adminReorderDepartments(departments: string[]): Promise<string[]> {
  const data = await adminFetch<{ departments: string[] }>('/api/admin/departments', {
    method: 'POST',
    body: JSON.stringify({ action: 'reorder', departments }),
  });
  return data.departments || [];
}

export async function adminDeleteDepartment(
  name: string
): Promise<{ updatedDepartments: string[]; affectedMemberCount: number }> {
  const data = await adminFetch<{ departments: string[]; affectedMemberCount: number }>(
    '/api/admin/departments',
    {
      method: 'POST',
      body: JSON.stringify({ action: 'delete', name }),
    }
  );
  return {
    updatedDepartments: data.departments || [],
    affectedMemberCount: data.affectedMemberCount || 0,
  };
}

// -------------------------------------------------------------
// Photo Upload (Authenticated Server-Side Storage Upload)
// -------------------------------------------------------------

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read image file.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

export async function adminUploadPhoto(file: File): Promise<string> {
  const dataBase64 = await fileToBase64(file);
  const data = await adminFetch<{ publicUrl: string }>('/api/admin/upload-photo', {
    method: 'POST',
    body: JSON.stringify({
      contentType: file.type,
      dataBase64,
    }),
  });
  return data.publicUrl;
}
