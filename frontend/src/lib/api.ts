/**
 * src/lib/api.ts
 * Unified typed API client communicating with backend
 */

const API_BASE = "/api";

export async function apiFetch<T = any>(
  endpoint: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  const authToken =
    token !== undefined
      ? token
      : typeof window !== "undefined"
      ? localStorage.getItem("ruqyah_token")
      : null;

  if (authToken) {
    headers["Authorization"] = `Bearer ${authToken}`;
  }

  const url = `${API_BASE}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;

  const res = await fetch(url, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    let msg = data.message || `خطأ ${res.status}`;
    if (data.errors && Array.isArray(data.errors)) {
      msg = data.errors.map((e: any) => e.message || e.msg).join("، ");
    }
    throw new Error(msg);
  }

  return data as T;
}

// ── Auth APIs ─────────────────────────────────────────────────────────────
export const authApi = {
  login: (credentials: { email: string; password: string }) =>
    apiFetch<{ success: boolean; token: string; user: any }>("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    }),

  register: (payload: { name: string; email: string; password: string; phone?: string }) =>
    apiFetch<{ success: boolean; token: string; user: any }>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  getProfile: () =>
    apiFetch<{ success: boolean; user: any }>("/auth/me"),
};

// ── Bookings APIs ─────────────────────────────────────────────────────────
export const bookingsApi = {
  create: (bookingData: {
    clientName: string;
    clientPhone: string;
    serviceType: string;
    bookingDate: string;
    preferredTime: string;
    notes?: string;
    raqiId?: string | number;
  }) =>
    apiFetch<{ success: boolean; booking: any }>("/bookings", {
      method: "POST",
      body: JSON.stringify(bookingData),
    }),

  getMyBookings: () =>
    apiFetch<{ success: boolean; bookings: any[] }>("/bookings/my"),

  getAll: (params?: { status?: string; page?: number; limit?: number }) => {
    const q = new URLSearchParams(params as any).toString();
    return apiFetch<{ success: boolean; bookings: any[]; total: number }>(`/bookings?${q}`);
  },

  updateStatus: (id: string | number, status: string) =>
    apiFetch<{ success: boolean; booking: any }>(`/bookings/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),

  cancel: (id: string | number) =>
    apiFetch<{ success: boolean; message: string }>(`/bookings/${id}/cancel`, {
      method: "POST",
    }),
};

// ── Articles APIs ─────────────────────────────────────────────────────────
export const articlesApi = {
  getAll: (params?: { category?: string; search?: string; page?: number; limit?: number }) => {
    const p = { limit: 50, ...params };
    const q = new URLSearchParams(p as any).toString();
    return apiFetch<{ success: boolean; articles: any[]; data: any[]; total: number; categories?: any[] }>(`/articles?${q}`);
  },

  getBySlug: (slug: string) =>
    apiFetch<{ success: boolean; article: any }>(`/articles/${encodeURIComponent(slug)}`),

  create: (data: any) =>
    apiFetch<{ success: boolean; article: any }>("/articles", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  update: (id: string | number, data: any) =>
    apiFetch<{ success: boolean; article: any }>(`/articles/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  delete: (id: string | number) =>
    apiFetch<{ success: boolean; message: string }>(`/articles/${id}`, {
      method: "DELETE",
    }),
};

// ── Forum APIs ────────────────────────────────────────────────────────────
export const forumApi = {
  getPosts: (params?: { category?: string; search?: string; page?: number; limit?: number }) => {
    const q = new URLSearchParams(params as any).toString();
    return apiFetch<{ success: boolean; posts: any[]; total: number }>(`/forum?${q}`);
  },

  getPostById: (id: string | number) =>
    apiFetch<{ success: boolean; post: any }>(`/forum/${id}`),

  createPost: (postData: { authorName: string; category: string; content: string; title?: string }) =>
    apiFetch<{ success: boolean; post: any }>("/forum", {
      method: "POST",
      body: JSON.stringify(postData),
    }),

  addReply: (postId: string | number, replyData: { authorName: string; content: string }) =>
    apiFetch<{ success: boolean; reply: any }>(`/forum/${postId}/reply`, {
      method: "POST",
      body: JSON.stringify(replyData),
    }),
};

// ── Audio APIs ────────────────────────────────────────────────────────────
export const audioApi = {
  getAll: () =>
    apiFetch<{ success: boolean; tracks: any[] }>("/audio"),

  getQuranVerses: () =>
    apiFetch<{ success: boolean; verses: any[] }>("/quran/ruqyah"),
};

// ── Assessment APIs ───────────────────────────────────────────────────────
export const assessmentApi = {
  submit: (data: any) =>
    apiFetch<{ success: boolean; sessionToken?: string; recommendation?: any }>("/assessment", {
      method: "POST",
      body: JSON.stringify(data),
    }),
};
