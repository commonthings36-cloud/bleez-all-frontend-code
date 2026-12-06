import { apiClient } from '@/services/apiClient';
import { TargetType, UserSearchItem } from './adminNotification.service';

export type OfferType =
  | 'HOTEL_DEAL'
  | 'PACKAGE'
  | 'FLIGHT_DEAL'
  | 'DINING_DEAL'
  | 'EXPERIENCE_DEAL'
  | 'DISCOUNT'
  | 'PARTNER_TIEUP';

export type DiscountType = 'PERCENTAGE' | 'FLAT_AMOUNT' | 'PACKAGE_PRICE' | 'CUSTOM';
export type OfferStatus = 'DRAFT' | 'SCHEDULED' | 'ACTIVE' | 'EXPIRED' | 'RECALLED';

export interface OfferSegmentFilters {
  countries?: string[];
  currentLocations?: string[];
  subscriptionPlans?: string[];
  tripDestinations?: string[];
}

export interface PromotionalOfferPayload {
  title: string;
  description: string;
  offerType: OfferType;
  partnerName?: string;
  destination?: string;
  discountType: DiscountType;
  discountValue?: number | null;
  currency?: string;
  discountBadge?: string;
  promoCode?: string;
  packageHighlights?: string[];
  termsAndConditions?: string;
  imageUrl?: string;
  ctaText?: string;
  ctaUrl?: string;
  validFrom?: string | null;
  validUntil: string;
  targetType: TargetType;
  targetUserIds?: string[];
  segmentFilters?: OfferSegmentFilters;
  saveAsDraft?: boolean;
}

export interface PromotionalOfferItem {
  id: string;
  title: string;
  description: string;
  offerType: OfferType;
  partnerName?: string | null;
  destination?: string | null;
  discountType: DiscountType;
  discountValue?: number | null;
  currency: string;
  discountBadge?: string | null;
  promoCode?: string | null;
  packageHighlights: string[];
  termsAndConditions?: string | null;
  imageUrl?: string | null;
  ctaText?: string | null;
  ctaUrl?: string | null;
  validFrom?: string | null;
  validUntil?: string | null;
  targetType: TargetType;
  targetUserIds: string[];
  segmentFilters?: OfferSegmentFilters | null;
  status: OfferStatus;
  targetCount: number;
  deliveredCount: number;
  readCount: number;
  clickCount: number;
  createdBy?: string | null;
  createdAt?: string | null;
  publishedAt?: string | null;
}

export interface OfferFilterOptions {
  countries: string[];
  currentLocations: string[];
  subscriptionPlans: string[];
  tripDestinations: string[];
}

export interface OfferAudiencePreview {
  count: number;
  targetType: TargetType;
  sampleUsers: UserSearchItem[];
}

function normalizeSegment(raw: any): OfferSegmentFilters | null {
  if (!raw) return null;
  return {
    countries: raw.countries || [],
    currentLocations: raw.currentLocations || raw.current_locations || [],
    subscriptionPlans: raw.subscriptionPlans || raw.subscription_plans || [],
    tripDestinations: raw.tripDestinations || raw.trip_destinations || [],
  };
}

function normalizeOffer(raw: any): PromotionalOfferItem {
  return {
    id: String(raw.id || ''),
    title: raw.title || '',
    description: raw.description || '',
    offerType: (raw.offerType || raw.offer_type || 'PACKAGE') as OfferType,
    partnerName: raw.partnerName || raw.partner_name || null,
    destination: raw.destination || null,
    discountType: (raw.discountType || raw.discount_type || 'PERCENTAGE') as DiscountType,
    discountValue: raw.discountValue ?? raw.discount_value ?? null,
    currency: raw.currency || 'USD',
    discountBadge: raw.discountBadge || raw.discount_badge || null,
    promoCode: raw.promoCode || raw.promo_code || null,
    packageHighlights: Array.isArray(raw.packageHighlights || raw.package_highlights)
      ? raw.packageHighlights || raw.package_highlights
      : [],
    termsAndConditions: raw.termsAndConditions || raw.terms_and_conditions || null,
    imageUrl: raw.imageUrl || raw.image_url || null,
    ctaText: raw.ctaText || raw.cta_text || 'View Offer',
    ctaUrl: raw.ctaUrl || raw.cta_url || null,
    validFrom: raw.validFrom || raw.valid_from || null,
    validUntil: raw.validUntil || raw.valid_until || null,
    targetType: (raw.targetType || raw.target_type || 'ALL') as TargetType,
    targetUserIds: raw.targetUserIds || raw.target_user_ids || [],
    segmentFilters: normalizeSegment(raw.segmentFilters || raw.segment_filters),
    status: (raw.status || 'ACTIVE') as OfferStatus,
    targetCount: Number(raw.targetCount ?? raw.target_count ?? 0),
    deliveredCount: Number(raw.deliveredCount ?? raw.delivered_count ?? 0),
    readCount: Number(raw.readCount ?? raw.read_count ?? 0),
    clickCount: Number(raw.clickCount ?? raw.click_count ?? 0),
    createdBy: raw.createdBy || raw.created_by || null,
    createdAt: raw.createdAt || raw.created_at || null,
    publishedAt: raw.publishedAt || raw.published_at || null,
  };
}

export const promotionalOfferService = {
  async list(status?: string): Promise<PromotionalOfferItem[]> {
    const res = await apiClient.get('/admin/notification-offers', {
      params: status ? { status } : undefined,
    });
    const list = Array.isArray(res.data) ? res.data : [];
    return list.map(normalizeOffer);
  },

  async getFilterOptions(): Promise<OfferFilterOptions> {
    const res = await apiClient.get('/admin/notification-offers/filter-options');
    const d = res.data || {};
    return {
      countries: d.countries || [],
      currentLocations: d.currentLocations || d.current_locations || [],
      subscriptionPlans: d.subscriptionPlans || d.subscription_plans || ['FREE'],
      tripDestinations: d.tripDestinations || d.trip_destinations || [],
    };
  },

  async previewAudience(payload: Partial<PromotionalOfferPayload>): Promise<OfferAudiencePreview> {
    const res = await apiClient.post('/admin/notification-offers/preview-audience', payload);
    const d = res.data || {};
    const sample = Array.isArray(d.sampleUsers || d.sample_users) ? d.sampleUsers || d.sample_users : [];
    return {
      count: Number(d.count ?? 0),
      targetType: (d.targetType || d.target_type || 'ALL') as TargetType,
      sampleUsers: sample.map((u: any) => ({
        id: String(u.id),
        name: u.name || u.email || u.id,
        email: u.email,
        subscriptionPlan: u.subscriptionPlan || u.subscription_plan || 'FREE',
      })),
    };
  },

  async create(payload: PromotionalOfferPayload): Promise<PromotionalOfferItem> {
    const res = await apiClient.post('/admin/notification-offers', payload);
    return normalizeOffer(res.data);
  },

  async update(id: string, payload: PromotionalOfferPayload): Promise<PromotionalOfferItem> {
    const res = await apiClient.put(`/admin/notification-offers/${id}`, payload);
    return normalizeOffer(res.data);
  },

  async publishNow(id: string): Promise<PromotionalOfferItem> {
    const res = await apiClient.post(`/admin/notification-offers/${id}/send-now`);
    return normalizeOffer(res.data);
  },

  async recall(id: string): Promise<PromotionalOfferItem> {
    const res = await apiClient.post(`/admin/notification-offers/${id}/recall`);
    return normalizeOffer(res.data);
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/admin/notification-offers/${id}`);
  },

  async uploadImage(file: File): Promise<string> {
    const formData = new FormData();
    formData.append('file', file);
    const res = await apiClient.post('/admin/campaigns/media/upload', formData);
    return res.data?.url || res.data?.media_url || '';
  },
};
