import { apiClient } from '@/services/apiClient';

export type TargetType = 'ALL' | 'USERS' | 'SEGMENT';
export type DisplayMode = 'INBOX_ONLY' | 'BANNER' | 'MODAL';
export type NotificationCategory = 'ANNOUNCEMENT' | 'SYSTEM_UPDATE' | 'SUPPORT' | 'ACCOUNT' | 'ALERT';
export type NotificationPriority = 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
export type AdminNotificationStatus = 'DRAFT' | 'SCHEDULED' | 'SENT' | 'RECALLED';

export interface SegmentFilters {
  countries?: string[];
  currentLocations?: string[];
  subscriptionPlans?: string[];
}

export interface AdminNotificationPayload {
  title: string;
  message: string;
  category: NotificationCategory;
  priority: NotificationPriority;
  displayMode: DisplayMode;
  imageUrl?: string;
  actionText?: string;
  actionUrl?: string;
  targetType: TargetType;
  targetUserIds?: string[];
  segmentFilters?: SegmentFilters;
  saveAsDraft?: boolean;
  scheduledAt?: string | null;
  expiresAt?: string | null;
}

export interface AdminNotificationItem {
  id: string;
  title: string;
  message: string;
  category: NotificationCategory;
  priority: NotificationPriority;
  displayMode: DisplayMode;
  imageUrl?: string | null;
  actionText?: string | null;
  actionUrl?: string | null;
  targetType: TargetType;
  targetUserIds?: string[];
  segmentFilters?: SegmentFilters | null;
  status: AdminNotificationStatus;
  scheduledAt?: string | null;
  expiresAt?: string | null;
  targetCount: number;
  deliveredCount: number;
  readCount: number;
  acknowledgedCount: number;
  createdBy?: string | null;
  createdAt?: string | null;
  sentAt?: string | null;
  recalledAt?: string | null;
}

export interface UserSearchItem {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  country?: string;
  currentLocation?: string;
  subscriptionPlan?: string;
}

export interface AudiencePreview {
  count: number;
  targetType: TargetType;
  sampleUsers: UserSearchItem[];
}

export interface FilterOptions {
  countries: string[];
  currentLocations: string[];
  subscriptionPlans: string[];
}

function normalizeSegmentFilters(raw: any): SegmentFilters | null {
  if (!raw) return null;
  return {
    countries: raw.countries || [],
    currentLocations: raw.currentLocations || raw.current_locations || [],
    subscriptionPlans: raw.subscriptionPlans || raw.subscription_plans || [],
  };
}

function normalizeItem(raw: any): AdminNotificationItem {
  return {
    id: String(raw.id || ''),
    title: raw.title || '',
    message: raw.message || '',
    category: (raw.category || 'ANNOUNCEMENT') as NotificationCategory,
    priority: (raw.priority || 'NORMAL') as NotificationPriority,
    displayMode: (raw.displayMode || raw.display_mode || 'INBOX_ONLY') as DisplayMode,
    imageUrl: raw.imageUrl || raw.image_url || null,
    actionText: raw.actionText || raw.action_text || null,
    actionUrl: raw.actionUrl || raw.action_url || null,
    targetType: (raw.targetType || raw.target_type || 'ALL') as TargetType,
    targetUserIds: raw.targetUserIds || raw.target_user_ids || [],
    segmentFilters: normalizeSegmentFilters(raw.segmentFilters || raw.segment_filters),
    status: (raw.status || 'SENT') as AdminNotificationStatus,
    scheduledAt: raw.scheduledAt || raw.scheduled_at || null,
    expiresAt: raw.expiresAt || raw.expires_at || null,
    targetCount: Number(raw.targetCount ?? raw.target_count ?? 0),
    deliveredCount: Number(raw.deliveredCount ?? raw.delivered_count ?? 0),
    readCount: Number(raw.readCount ?? raw.read_count ?? 0),
    acknowledgedCount: Number(raw.acknowledgedCount ?? raw.acknowledged_count ?? 0),
    createdBy: raw.createdBy || raw.created_by || null,
    createdAt: raw.createdAt || raw.created_at || null,
    sentAt: raw.sentAt || raw.sent_at || null,
    recalledAt: raw.recalledAt || raw.recalled_at || null,
  };
}

export const adminNotificationService = {
  async list(status?: string): Promise<AdminNotificationItem[]> {
    const res = await apiClient.get('/admin/notifications', {
      params: status ? { status } : undefined,
    });
    const list = Array.isArray(res.data) ? res.data : [];
    return list.map(normalizeItem);
  },

  async getFilterOptions(): Promise<FilterOptions> {
    const res = await apiClient.get('/admin/notifications/filter-options');
    const d = res.data || {};
    return {
      countries: d.countries || [],
      currentLocations: d.currentLocations || d.current_locations || [],
      subscriptionPlans: d.subscriptionPlans || d.subscription_plans || ['FREE'],
    };
  },

  async searchUsers(q: string): Promise<UserSearchItem[]> {
    const res = await apiClient.get('/admin/notifications/users/search', {
      params: { q },
    });
    const list = Array.isArray(res.data) ? res.data : [];
    return list.map((u: any) => ({
      id: String(u.id),
      name: u.name || u.email || u.id,
      email: u.email,
      phone: u.phone,
      country: u.country,
      currentLocation: u.currentLocation || u.current_location,
      subscriptionPlan: u.subscriptionPlan || u.subscription_plan || 'FREE',
    }));
  },

  async previewAudience(payload: Partial<AdminNotificationPayload>): Promise<AudiencePreview> {
    const res = await apiClient.post('/admin/notifications/preview-audience', payload);
    const d = res.data || {};
    const sample = Array.isArray(d.sampleUsers || d.sample_users) ? (d.sampleUsers || d.sample_users) : [];
    return {
      count: Number(d.count ?? 0),
      targetType: (d.targetType || d.target_type || 'ALL') as TargetType,
      sampleUsers: sample.map((u: any) => ({
        id: String(u.id),
        name: u.name || u.email || u.id,
        email: u.email,
        country: u.country,
        currentLocation: u.currentLocation || u.current_location,
        subscriptionPlan: u.subscriptionPlan || u.subscription_plan || 'FREE',
      })),
    };
  },

  async create(payload: AdminNotificationPayload): Promise<AdminNotificationItem> {
    const res = await apiClient.post('/admin/notifications', payload);
    return normalizeItem(res.data);
  },

  async sendNow(id: string): Promise<AdminNotificationItem> {
    const res = await apiClient.post(`/admin/notifications/${id}/send-now`);
    return normalizeItem(res.data);
  },

  async recall(id: string): Promise<AdminNotificationItem> {
    const res = await apiClient.post(`/admin/notifications/${id}/recall`);
    return normalizeItem(res.data);
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/admin/notifications/${id}`);
  },

  async uploadImage(file: File): Promise<string> {
    const formData = new FormData();
    formData.append('file', file);
    const res = await apiClient.post('/admin/campaigns/media/upload', formData);
    return res.data?.url || res.data?.media_url || '';
  },
};
