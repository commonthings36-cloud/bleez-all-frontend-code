import React, { useEffect, useState, useCallback } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  Chip,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  LinearProgress,
  IconButton,
  Tooltip,
  Avatar,
  Autocomplete,
  InputAdornment,
  CircularProgress,
  Divider,
  Stack,
  Alert,
  ListSubheader,
  ToggleButton,
  ToggleButtonGroup,
  Checkbox,
  keyframes,
} from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import {
  Campaign as CampaignIcon,
  AutoAwesome,
  CheckCircle,
  PauseCircle,
  PlayArrow,
  Add,
  TrendingUp,
  BarChart,
  FlashOn,
  People,
  BusinessCenter,
  Person,
  Refresh,
  Delete,
  DeleteOutline,
  DeleteForever,
  UploadFile,
  Tune,
  GroupAdd,
  FilterAlt,
  Layers,
  Search,
  Public,
  Close,
  ContentCopy,
  Send,
  Edit,
  Image as ImageIcon,
  Videocam,
  Link as LinkIcon,
  OpenInNew,
} from '@mui/icons-material';
import { enqueueSnackbar } from 'notistack';
import { GlassCard } from '@/components/GlassCard';
import { PageHeader } from '@/components/PageHeader';
import { EmptyState } from '@/components/EmptyState';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { DangerConfirmDialog } from '@/components/DangerConfirmDialog';
import { TravelHeroArt } from '@/components/Illustrations';
import { campaignService } from '../services/campaign.service';
import {
  Campaign,
  CampaignOpportunity,
  CampaignAnalytics,
  UserSearchResult,
  AudienceEstimate,
  AudienceCondition,
} from '../types/campaign.types';

// Attribute configuration for context-aware conditions and operators
// Attribute configuration for context-aware conditions and operators
interface AttributeConfig {
  label: string;
  category: 'Demographics & Profile' | 'Travel & Lifestyle' | 'Activity & Telemetry';
  type: 'string' | 'number' | 'enum';
  defaultOperator: AudienceCondition['operator'];
  validOperators: Array<{ value: AudienceCondition['operator']; label: string }>;
  placeholder: string;
  options?: Array<{ value: string; label: string }>;
}

const TARGET_ATTRIBUTE_CONFIG: Record<string, AttributeConfig> = {
  // --- Demographics & Profile ---
  profession: {
    label: '💼 Profession / Industry',
    category: 'Demographics & Profile',
    type: 'enum',
    defaultOperator: 'EQUALS',
    validOperators: [
      { value: 'EQUALS', label: 'EQUALS (=)' },
      { value: 'NOT_EQUALS', label: 'NOT EQUALS (≠)' },
    ],
    placeholder: 'Select profession category',
    options: [
      { value: 'Technology & IT', label: '💻 Technology & IT' },
      { value: 'Healthcare & Medicine', label: '🩺 Healthcare & Medicine' },
      { value: 'Finance & Banking', label: '🏦 Finance & Banking' },
      { value: 'Education & Academia', label: '🎓 Education & Academia' },
      { value: 'Legal & Law', label: '⚖️ Legal & Law' },
      { value: 'Executive & Management', label: '👔 Executive & Management' },
      { value: 'Creative, Arts & Media', label: '🎨 Creative, Arts & Media' },
      { value: 'Sales & Marketing', label: '📈 Sales & Marketing' },
      { value: 'Government & Public Sector', label: '🏛️ Government & Public Sector' },
      { value: 'Student', label: '🎒 Student' },
      { value: 'Freelancer / Self-Employed', label: '🚀 Freelancer / Self-Employed' },
    ],
  },
  religion: {
    label: '🕊️ Religion / Spiritual Affiliation',
    category: 'Demographics & Profile',
    type: 'enum',
    defaultOperator: 'EQUALS',
    validOperators: [
      { value: 'EQUALS', label: 'EQUALS (=)' },
      { value: 'NOT_EQUALS', label: 'NOT EQUALS (≠)' },
    ],
    placeholder: 'Select religion preference',
    options: [
      { value: 'Christianity', label: '✝️ Christianity' },
      { value: 'Islam', label: '☪️ Islam' },
      { value: 'Hinduism', label: '🕉️ Hinduism' },
      { value: 'Buddhism', label: '☸️ Buddhism' },
      { value: 'Judaism', label: '✡️ Judaism' },
      { value: 'Sikhism', label: '☬ Sikhism' },
      { value: 'Jainism', label: '🌿 Jainism' },
      { value: 'Spiritual / Other', label: '✨ Spiritual / Other' },
    ],
  },
  age: {
    label: '🎂 Age (Years)',
    category: 'Demographics & Profile',
    type: 'number',
    defaultOperator: 'GREATER_THAN',
    validOperators: [
      { value: 'GREATER_THAN', label: 'GREATER THAN (>=)' },
      { value: 'LESS_THAN', label: 'LESS THAN (<=)' },
      { value: 'EQUALS', label: 'EQUALS (=)' },
    ],
    placeholder: 'e.g. 25',
  },
  gender: {
    label: '⚧️ Gender Identity',
    category: 'Demographics & Profile',
    type: 'enum',
    defaultOperator: 'EQUALS',
    validOperators: [
      { value: 'EQUALS', label: 'EQUALS (=)' },
      { value: 'NOT_EQUALS', label: 'NOT EQUALS (≠)' },
    ],
    placeholder: 'Select gender',
    options: [
      { value: 'Male', label: 'Male' },
      { value: 'Female', label: 'Female' },
      { value: 'Non-Binary', label: 'Non-Binary' },
      { value: 'Prefer Not to Say', label: 'Prefer Not to Say' },
    ],
  },
  maritalStatus: {
    label: '💍 Marital / Relationship Status',
    category: 'Demographics & Profile',
    type: 'enum',
    defaultOperator: 'EQUALS',
    validOperators: [
      { value: 'EQUALS', label: 'EQUALS (=)' },
      { value: 'NOT_EQUALS', label: 'NOT EQUALS (≠)' },
    ],
    placeholder: 'Select status',
    options: [
      { value: 'Single', label: 'Single' },
      { value: 'Married', label: 'Married' },
      { value: 'In a Relationship', label: 'In a Relationship' },
    ],
  },
  preferredLanguage: {
    label: '🗣️ Preferred Language',
    category: 'Demographics & Profile',
    type: 'enum',
    defaultOperator: 'EQUALS',
    validOperators: [
      { value: 'EQUALS', label: 'EQUALS (=)' },
      { value: 'NOT_EQUALS', label: 'NOT EQUALS (≠)' },
    ],
    placeholder: 'Select language',
    options: [
      { value: 'English', label: 'English' },
      { value: 'Spanish', label: 'Spanish' },
      { value: 'French', label: 'French' },
      { value: 'German', label: 'German' },
      { value: 'Hindi', label: 'Hindi' },
      { value: 'Arabic', label: 'Arabic' },
      { value: 'Japanese', label: 'Japanese' },
      { value: 'Mandarin', label: 'Mandarin' },
    ],
  },

  // --- Travel & Lifestyle ---
  travelType: {
    label: '🧳 Travel Party Type',
    category: 'Travel & Lifestyle',
    type: 'enum',
    defaultOperator: 'EQUALS',
    validOperators: [
      { value: 'EQUALS', label: 'EQUALS (=)' },
      { value: 'NOT_EQUALS', label: 'NOT EQUALS (≠)' },
    ],
    placeholder: 'Select travel party type',
    options: [
      { value: 'Solo', label: '🎒 Solo Traveler' },
      { value: 'Family', label: '👨‍👩‍👧‍👦 Family with Kids' },
      { value: 'Couple', label: '💑 Couple / Romantic' },
      { value: 'Friends', label: '👥 Group of Friends' },
      { value: 'Business', label: '💼 Business Traveler' },
    ],
  },
  foodPreference: {
    label: '🍽️ Dietary / Food Preference',
    category: 'Travel & Lifestyle',
    type: 'enum',
    defaultOperator: 'EQUALS',
    validOperators: [
      { value: 'EQUALS', label: 'EQUALS (=)' },
      { value: 'NOT_EQUALS', label: 'NOT EQUALS (≠)' },
    ],
    placeholder: 'Select dietary preference',
    options: [
      { value: 'Halal', label: '🌙 Halal' },
      { value: 'Kosher', label: '✡️ Kosher' },
      { value: 'Vegetarian', label: '🥗 Vegetarian' },
      { value: 'Vegan', label: '🌱 Vegan' },
      { value: 'Gluten-Free', label: '🌾 Gluten-Free' },
      { value: 'Jain', label: '🌿 Jain' },
      { value: 'No Restrictions', label: '🍴 No Restrictions / All' },
    ],
  },
  budget: {
    label: '💰 Budget Level',
    category: 'Travel & Lifestyle',
    type: 'enum',
    defaultOperator: 'EQUALS',
    validOperators: [
      { value: 'EQUALS', label: 'EQUALS (=)' },
      { value: 'NOT_EQUALS', label: 'NOT EQUALS (≠)' },
    ],
    placeholder: 'Select budget tier',
    options: [
      { value: 'Budget', label: '🏷️ Budget / Economy' },
      { value: 'Moderate', label: '⚖️ Moderate / Standard' },
      { value: 'Luxury', label: '💎 Luxury / Premium' },
      { value: 'Ultra-Luxury', label: '👑 Ultra-Luxury / VIP' },
    ],
  },
  tripPace: {
    label: '🏃‍♂️ Trip Pace',
    category: 'Travel & Lifestyle',
    type: 'enum',
    defaultOperator: 'EQUALS',
    validOperators: [
      { value: 'EQUALS', label: 'EQUALS (=)' },
      { value: 'NOT_EQUALS', label: 'NOT EQUALS (≠)' },
    ],
    placeholder: 'Select trip pace',
    options: [
      { value: 'Relaxed', label: '🧘 Relaxed & Leisurely' },
      { value: 'Moderate', label: '🚶 Balanced & Moderate' },
      { value: 'Fast-Paced', label: '⚡ Fast-Paced & Intensive' },
    ],
  },
  isBusinessTraveler: {
    label: '🏢 Corporate / Business Traveler',
    category: 'Travel & Lifestyle',
    type: 'enum',
    defaultOperator: 'EQUALS',
    validOperators: [
      { value: 'EQUALS', label: 'EQUALS (=)' },
    ],
    placeholder: 'Select',
    options: [
      { value: 'true', label: 'Yes (Business / Corporate)' },
      { value: 'false', label: 'No (Leisure Traveler)' },
    ],
  },

  // --- Activity & Telemetry ---
  destinationInterest: {
    label: '📍 Destination Interest',
    category: 'Activity & Telemetry',
    type: 'string',
    defaultOperator: 'CONTAINS',
    validOperators: [
      { value: 'CONTAINS', label: 'CONTAINS' },
      { value: 'EQUALS', label: 'EQUALS (=)' },
      { value: 'NOT_EQUALS', label: 'NOT EQUALS (≠)' },
    ],
    placeholder: 'e.g. Tokyo, Paris, Dubai',
  },
  detectedCountry: {
    label: '🌍 Location / Country',
    category: 'Activity & Telemetry',
    type: 'string',
    defaultOperator: 'CONTAINS',
    validOperators: [
      { value: 'CONTAINS', label: 'CONTAINS' },
      { value: 'EQUALS', label: 'EQUALS (=)' },
      { value: 'NOT_EQUALS', label: 'NOT EQUALS (≠)' },
    ],
    placeholder: 'e.g. United States, Japan, India, UK',
  },
  intentScore: {
    label: '🔥 Intent Score (0-100)',
    category: 'Activity & Telemetry',
    type: 'number',
    defaultOperator: 'GREATER_THAN',
    validOperators: [
      { value: 'GREATER_THAN', label: 'GREATER THAN (>=)' },
      { value: 'LESS_THAN', label: 'LESS THAN (<=)' },
      { value: 'EQUALS', label: 'EQUALS (=)' },
    ],
    placeholder: 'e.g. 60',
  },
  lastActiveDays: {
    label: '⏱️ Active Within Last (Days)',
    category: 'Activity & Telemetry',
    type: 'number',
    defaultOperator: 'WITHIN_LAST_DAYS',
    validOperators: [
      { value: 'WITHIN_LAST_DAYS', label: 'WITHIN LAST (Days <=)' },
      { value: 'GREATER_THAN', label: 'MORE THAN (Days >)' },
    ],
    placeholder: 'e.g. 7',
  },
  totalBookings: {
    label: '✈️ Lifetime Bookings',
    category: 'Activity & Telemetry',
    type: 'number',
    defaultOperator: 'GREATER_THAN',
    validOperators: [
      { value: 'GREATER_THAN', label: 'GREATER THAN (>=)' },
      { value: 'LESS_THAN', label: 'LESS THAN (<=)' },
      { value: 'EQUALS', label: 'EQUALS (=)' },
    ],
    placeholder: 'e.g. 3',
  },
  totalExpenses: {
    label: '💳 Total Spent (USD)',
    category: 'Activity & Telemetry',
    type: 'number',
    defaultOperator: 'GREATER_THAN',
    validOperators: [
      { value: 'GREATER_THAN', label: 'GREATER THAN (>=)' },
      { value: 'LESS_THAN', label: 'LESS THAN (<=)' },
      { value: 'EQUALS', label: 'EQUALS (=)' },
    ],
    placeholder: 'e.g. 500',
  },
  primaryPlatform: {
    label: '📱 Platform / Device',
    category: 'Activity & Telemetry',
    type: 'enum',
    defaultOperator: 'EQUALS',
    validOperators: [
      { value: 'EQUALS', label: 'EQUALS (=)' },
      { value: 'NOT_EQUALS', label: 'NOT EQUALS (≠)' },
    ],
    placeholder: 'Select platform',
    options: [
      { value: 'MOBILE_APP_IOS', label: 'iOS Mobile App' },
      { value: 'MOBILE_APP_ANDROID', label: 'Android Mobile App' },
      { value: 'WEB_APP_CHROME', label: 'Web Chrome' },
      { value: 'WEB_APP_SAFARI', label: 'Web Safari' },
    ],
  },
};

export const CampaignsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [opportunities, setOpportunities] = useState<CampaignOpportunity[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedAnalytics, setSelectedAnalytics] = useState<CampaignAnalytics | null>(null);

  // Deletion controls state
  const [selectedCampaignIds, setSelectedCampaignIds] = useState<string[]>([]);
  const [deleteCampaignDialog, setDeleteCampaignDialog] = useState<Campaign | null>(null);
  const [bulkDeleteCampaignsOpen, setBulkDeleteCampaignsOpen] = useState(false);
  const [clearAllCampaignsOpen, setClearAllCampaignsOpen] = useState(false);

  const handleDeleteCampaign = async () => {
    if (!deleteCampaignDialog) return;
    try {
      await campaignService.deleteCampaign(deleteCampaignDialog.id);
      enqueueSnackbar(`Campaign "${deleteCampaignDialog.name}" deleted permanently.`, { variant: 'success' });
      setCampaigns((prev) => prev.filter((c) => c.id !== deleteCampaignDialog.id));
      setSelectedCampaignIds((prev) => prev.filter((id) => id !== deleteCampaignDialog.id));
      setDeleteCampaignDialog(null);
    } catch (e: any) {
      enqueueSnackbar(e?.response?.data?.message || 'Failed to delete campaign', { variant: 'error' });
    }
  };

  const handleBulkDeleteCampaigns = async () => {
    if (!selectedCampaignIds.length) return;
    try {
      const res = await campaignService.bulkDeleteCampaigns(selectedCampaignIds);
      enqueueSnackbar(`Successfully deleted ${res.deleted_count ?? selectedCampaignIds.length} campaigns.`, { variant: 'success' });
      setCampaigns((prev) => prev.filter((c) => !selectedCampaignIds.includes(c.id)));
      setSelectedCampaignIds([]);
      setBulkDeleteCampaignsOpen(false);
    } catch (e: any) {
      enqueueSnackbar(e?.response?.data?.message || 'Failed to bulk delete campaigns', { variant: 'error' });
    }
  };

  const handleClearAllCampaigns = async () => {
    try {
      const res = await campaignService.clearAllCampaigns();
      enqueueSnackbar(`All ${res.cleared_count ?? 0} campaigns permanently deleted.`, { variant: 'success' });
      setCampaigns([]);
      setSelectedCampaignIds([]);
      setClearAllCampaignsOpen(false);
    } catch (e: any) {
      enqueueSnackbar(e?.response?.data?.message || 'Failed to clear all campaigns', { variant: 'error' });
    }
  };

  const createDefaultCampaignDraft = (): Partial<Campaign> => ({
    name: '',
    paradigm: 'DYNAMIC',
    audienceScope: 'MASS_SEGMENT_AUDIENCE',
    objective: 'DESTINATION_PROMOTION',
    priority: 8,
    targetUserId: '',
    targetUserIds: [],
    targetCorporateAccountId: '',
    audienceRule: {
      operator: 'AND',
      conditions: [
        { field: 'destinationInterest', operator: 'CONTAINS', value: 'Tokyo' },
        { field: 'intentScore', operator: 'GREATER_THAN', value: 60 },
      ],
    },
    content: {
      web: {
        placement: 'HOME_HERO',
        title: '',
        subtitle: '',
        imageUrl: '',
        videoUrl: '',
        mediaType: 'NONE',
        ctaText: 'Explore Now',
        ctaLink: '/itinerary/create',
        externalUrl: '',
        couponCode: '',
      },
    },
  });

  // Create / Edit Campaign Dialog State
  const [openCreateDialog, setOpenCreateDialog] = useState(false);
  const [editingCampaignId, setEditingCampaignId] = useState<string | null>(null);
  const [savingCampaign, setSavingCampaign] = useState(false);
  const [uploadingMediaType, setUploadingMediaType] = useState<'IMAGE' | 'VIDEO' | null>(null);
  const [newCampaign, setNewCampaign] = useState<Partial<Campaign>>(createDefaultCampaignDraft);

  const computeMediaType = (imageUrl?: string, videoUrl?: string): 'IMAGE' | 'VIDEO' | 'BOTH' | 'NONE' => {
    const hasImg = Boolean(imageUrl && imageUrl.trim());
    const hasVid = Boolean(videoUrl && videoUrl.trim());
    if (hasImg && hasVid) return 'BOTH';
    if (hasVid) return 'VIDEO';
    if (hasImg) return 'IMAGE';
    return 'NONE';
  };

  const updateWebContent = (patch: Partial<NonNullable<NonNullable<Campaign['content']>['web']>>) => {
    setNewCampaign((prev) => {
      const currentWeb = prev.content?.web || { placement: 'HOME_HERO', title: '' };
      const nextWeb = { ...currentWeb, ...patch };
      nextWeb.mediaType = computeMediaType(nextWeb.imageUrl, nextWeb.videoUrl);
      return {
        ...prev,
        content: {
          ...prev.content,
          web: nextWeb,
        },
      };
    });
  };

  const handleMediaFileUpload = async (event: React.ChangeEvent<HTMLInputElement>, expectedType: 'IMAGE' | 'VIDEO') => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const maxMb = expectedType === 'VIDEO' ? 50 : 10;
    if (file.size > maxMb * 1024 * 1024) {
      enqueueSnackbar(`${expectedType === 'VIDEO' ? 'Video' : 'Image'} exceeds ${maxMb} MB limit.`, { variant: 'error' });
      return;
    }

    setUploadingMediaType(expectedType);
    try {
      const uploaded = await campaignService.uploadCampaignMedia(file);
      if (expectedType === 'VIDEO') {
        updateWebContent({ videoUrl: uploaded.url });
      } else {
        updateWebContent({ imageUrl: uploaded.url });
      }
      enqueueSnackbar(`${expectedType === 'VIDEO' ? 'Video' : 'Image'} uploaded successfully!`, { variant: 'success' });
    } catch (err: any) {
      enqueueSnackbar(err?.response?.data?.message || `Failed to upload ${expectedType.toLowerCase()}.`, { variant: 'error' });
    } finally {
      setUploadingMediaType(null);
    }
  };

  const handleOpenCreateDialog = () => {
    setEditingCampaignId(null);
    setNewCampaign(createDefaultCampaignDraft());
    setSelectedUsers([]);
    setCsvUploadInfo(null);
    setOpenCreateDialog(true);
  };

  const handleOpenEditDialog = (campaign: Campaign) => {
    const web = campaign.content?.web;
    const mobile = campaign.content?.mobile;
    const resolvedImageUrl = web?.imageUrl || mobile?.imageUrl || '';
    const resolvedVideoUrl = web?.videoUrl || mobile?.videoUrl || '';
    const resolvedExternalUrl = web?.externalUrl || mobile?.externalUrl || '';

    setEditingCampaignId(campaign.id);
    setNewCampaign({
      name: campaign.name || '',
      paradigm: campaign.paradigm || 'DYNAMIC',
      audienceScope: campaign.audienceScope || 'MASS_SEGMENT_AUDIENCE',
      type: campaign.type,
      objective: campaign.objective || 'DESTINATION_PROMOTION',
      priority: campaign.priority ?? 8,
      targetUserId: campaign.targetUserId || '',
      targetUserIds: campaign.targetUserIds ? [...campaign.targetUserIds] : [],
      targetCorporateAccountId: campaign.targetCorporateAccountId || '',
      audienceRule: campaign.audienceRule
        ? {
            operator: campaign.audienceRule.operator || 'AND',
            conditions: campaign.audienceRule.conditions ? campaign.audienceRule.conditions.map((cond) => ({ ...cond })) : [],
          }
        : { operator: 'AND', conditions: [] },
      content: {
        ...campaign.content,
        web: {
          placement: web?.placement || mobile?.placement || 'HOME_HERO',
          title: web?.title || mobile?.title || '',
          subtitle: web?.subtitle || mobile?.subtitle || '',
          description: web?.description || mobile?.description || '',
          imageUrl: resolvedImageUrl,
          videoUrl: resolvedVideoUrl,
          mediaType: computeMediaType(resolvedImageUrl, resolvedVideoUrl),
          ctaText: web?.ctaText || mobile?.ctaText || 'Explore Now',
          ctaLink: web?.ctaLink || mobile?.ctaLink || '/itinerary/create',
          externalUrl: resolvedExternalUrl,
          couponCode: web?.couponCode || mobile?.couponCode || '',
        },
      },
      schedule: campaign.schedule ? { ...campaign.schedule } : undefined,
      frequencyLimits: campaign.frequencyLimits ? { ...campaign.frequencyLimits } : undefined,
    });
    setSelectedUsers([]);
    setCsvUploadInfo(null);
    setOpenCreateDialog(true);
  };

  const handleCloseCampaignDialog = () => {
    setOpenCreateDialog(false);
    setEditingCampaignId(null);
  };

  // User search & audience targeting states
  const [userSearchResults, setUserSearchResults] = useState<UserSearchResult[]>([]);
  const [userSearchLoading, setUserSearchLoading] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState<UserSearchResult[]>([]);
  const [audienceEstimate, setAudienceEstimate] = useState<AudienceEstimate | null>({
    totalUsers: 12822,
    estimatedAudienceSize: 12822,
    percentageOfTotal: 100,
    audienceScope: 'MASS_SEGMENT_AUDIENCE',
  });
  const [estimatingAudience, setEstimatingAudience] = useState(false);
  const [csvUploadInfo, setCsvUploadInfo] = useState<string | null>(null);

  // User search helper
  const handleUserSearch = async (query: string) => {
    setUserSearchLoading(true);
    try {
      const results = await campaignService.searchUsers(query);
      setUserSearchResults(results);
    } catch {
      setUserSearchResults([]);
    } finally {
      setUserSearchLoading(false);
    }
  };

  // Audience estimation calculation
  const updateAudienceEstimate = useCallback(async (draft: Partial<Campaign>) => {
    setEstimatingAudience(true);
    try {
      const estimate = await campaignService.estimateAudience(draft);
      setAudienceEstimate(estimate);
    } catch {
      // Fallback local estimation calculation
      let count = 12822;
      const scope = draft.audienceScope;
      if (scope === 'INDIVIDUAL_APP_USER') {
        count = draft.targetUserId ? 1 : 0;
      } else if (scope === 'MULTI_USER_BATCH') {
        count = draft.targetUserIds?.length || 0;
      } else if (scope === 'DYNAMIC_SEGMENT') {
        const condCount = draft.audienceRule?.conditions?.length || 0;
        count = Math.max(50, Math.round(12822 * Math.pow(0.55, condCount || 1)));
      } else if (scope === 'B2B_ENTERPRISE_ACCOUNT') {
        count = 128;
      }
      setAudienceEstimate({
        totalUsers: 12822,
        estimatedAudienceSize: count,
        percentageOfTotal: Math.round((count / 12822) * 1000) / 10,
        audienceScope: scope || 'MASS_SEGMENT_AUDIENCE',
      });
    } finally {
      setEstimatingAudience(false);
    }
  }, []);

  useEffect(() => {
    if (openCreateDialog) {
      handleUserSearch('');
      updateAudienceEstimate(newCampaign);
    }
  }, [openCreateDialog]);

  // Handle Condition mutations
  const handleAddCondition = () => {
    const currentConditions = newCampaign.audienceRule?.conditions || [];
    const updatedConditions: AudienceCondition[] = [
      ...currentConditions,
      { field: 'destinationInterest', operator: 'CONTAINS', value: '' },
    ];
    const updated = {
      ...newCampaign,
      audienceRule: {
        operator: newCampaign.audienceRule?.operator || 'AND',
        conditions: updatedConditions,
      },
    };
    setNewCampaign(updated);
    updateAudienceEstimate(updated);
  };

  const handleRemoveCondition = (index: number) => {
    const currentConditions = newCampaign.audienceRule?.conditions || [];
    const updatedConditions = currentConditions.filter((_, i) => i !== index);
    const updated = {
      ...newCampaign,
      audienceRule: {
        operator: newCampaign.audienceRule?.operator || 'AND',
        conditions: updatedConditions,
      },
    };
    setNewCampaign(updated);
    updateAudienceEstimate(updated);
  };

  const handleConditionChange = (index: number, key: keyof AudienceCondition, val: any) => {
    const currentConditions = [...(newCampaign.audienceRule?.conditions || [])];
    if (currentConditions[index]) {
      if (key === 'field') {
        const newField = val;
        const attrConfig = TARGET_ATTRIBUTE_CONFIG[newField] || TARGET_ATTRIBUTE_CONFIG.destinationInterest;
        currentConditions[index] = {
          field: newField,
          operator: attrConfig.defaultOperator,
          value: attrConfig.type === 'enum' && attrConfig.options ? attrConfig.options[0].value : '',
        };
      } else {
        currentConditions[index] = { ...currentConditions[index], [key]: val };
      }
      const updated = {
        ...newCampaign,
        audienceRule: {
          operator: newCampaign.audienceRule?.operator || 'AND',
          conditions: currentConditions,
        },
      };
      setNewCampaign(updated);
      updateAudienceEstimate(updated);
    }
  };

  // CSV/TXT Batch user import
  const handleCsvFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      if (text) {
        const ids = text
          .split(/[\r\n,]+/)
          .map((id) => id.trim())
          .filter((id) => id.length > 0);

        const uniqueIds = Array.from(new Set(ids));
        const updated = {
          ...newCampaign,
          targetUserIds: uniqueIds,
        };
        setNewCampaign(updated);
        setCsvUploadInfo(`Successfully imported ${uniqueIds.length} user IDs from ${file.name}`);
        enqueueSnackbar(`Imported ${uniqueIds.length} target users from ${file.name}`, { variant: 'success' });
        updateAudienceEstimate(updated);
      }
    };
    reader.readAsText(file);
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const [campaignList, oppList] = await Promise.all([
        campaignService.getAllCampaigns(),
        campaignService.getRecommendedOpportunities(),
      ]);
      setCampaigns(campaignList);
      setOpportunities(oppList);

      if (campaignList.length > 0) {
        const analytics = await campaignService.getCampaignAnalytics(campaignList[0].id);
        setSelectedAnalytics(analytics);
      }
    } catch (err: any) {
      enqueueSnackbar('Loaded default campaign data.', { variant: 'info' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSaveCampaign = async () => {
    if (!newCampaign.name?.trim() || uploadingMediaType !== null) return;
    setSavingCampaign(true);
    try {
      const webContent = newCampaign.content?.web;
      const payload: Partial<Campaign> = {
        ...newCampaign,
        content: webContent
          ? {
              ...newCampaign.content,
              web: {
                ...webContent,
                mediaType: computeMediaType(webContent.imageUrl, webContent.videoUrl),
              },
              mobile: {
                ...newCampaign.content?.mobile,
                placement: newCampaign.content?.mobile?.placement || 'MOBILE_CARD',
                title: webContent.title || '',
                subtitle: webContent.subtitle || '',
                description: webContent.description || webContent.subtitle || '',
                imageUrl: webContent.imageUrl || '',
                videoUrl: webContent.videoUrl || '',
                mediaType: computeMediaType(webContent.imageUrl, webContent.videoUrl),
                ctaText: webContent.ctaText || 'Explore Now',
                ctaLink: webContent.ctaLink || webContent.externalUrl || '/itinerary/create',
                externalUrl: webContent.externalUrl || '',
                couponCode: webContent.couponCode || '',
              },
            }
          : newCampaign.content,
      };

      if (editingCampaignId) {
        const saved = await campaignService.updateCampaign(editingCampaignId, payload);
        setCampaigns((prev) => prev.map((c) => (c.id === saved.id ? { ...c, ...saved } : c)));
        enqueueSnackbar('Campaign updated successfully!', { variant: 'success' });
      } else {
        await campaignService.createCampaign(payload);
        enqueueSnackbar('Campaign draft created successfully!', { variant: 'success' });
      }
      handleCloseCampaignDialog();
      await fetchData();
    } catch (err: any) {
      const msg = err?.response?.data?.message || (editingCampaignId ? 'Failed to update campaign.' : 'Failed to create campaign draft.');
      enqueueSnackbar(msg, { variant: 'error' });
    } finally {
      setSavingCampaign(false);
    }
  };

  const handleSubmitForApproval = async (id: string) => {
    try {
      await campaignService.submitForApproval(id);
      enqueueSnackbar('Campaign submitted for approval!', { variant: 'success' });
      fetchData();
    } catch (err: any) {
      enqueueSnackbar('Submission error.', { variant: 'error' });
    }
  };

  const handleApprove = async (id: string) => {
    try {
      await campaignService.approveCampaign(id);
      enqueueSnackbar('Campaign approved!', { variant: 'success' });
      fetchData();
    } catch (err: any) {
      enqueueSnackbar('Approval error.', { variant: 'error' });
    }
  };

  const handleActivate = async (id: string) => {
    try {
      await campaignService.activateCampaign(id);
      enqueueSnackbar('Campaign activated!', { variant: 'success' });
      fetchData();
    } catch (err: any) {
      enqueueSnackbar('Activation error.', { variant: 'error' });
    }
  };

  const handlePause = async (id: string) => {
    try {
      await campaignService.pauseCampaign(id);
      enqueueSnackbar('Campaign paused.', { variant: 'info' });
      fetchData();
    } catch (err: any) {
      enqueueSnackbar('Pause error.', { variant: 'error' });
    }
  };

  const [broadcastingId, setBroadcastingId] = useState<string | null>(null);
  const handleBroadcast = async (id: string) => {
    setBroadcastingId(id);
    try {
      const res = await campaignService.broadcastCampaign(id);
      enqueueSnackbar(res.message || 'Campaign broadcasted to users!', { variant: 'success' });
      fetchData();
    } catch (err: any) {
      enqueueSnackbar(err?.response?.data?.message || 'Failed to broadcast campaign.', { variant: 'error' });
    } finally {
      setBroadcastingId(null);
    }
  };

  const handleConvertOpportunity = async (oppId: string) => {
    try {
      const draft = await campaignService.convertOpportunityToDraft(oppId);
      enqueueSnackbar(`Converted AI Opportunity to Draft Campaign: ${draft.name}`, { variant: 'success' });
      fetchData();
    } catch (err: any) {
      enqueueSnackbar('Failed to convert opportunity.', { variant: 'error' });
    }
  };

  const getStatusChip = (status: string) => {
    switch (status) {
      case 'APPROVED':
      case 'ACTIVE':
        return <Chip label={status} color="success" size="small" icon={<CheckCircle />} />;
      case 'PENDING_APPROVAL':
      case 'SUBMITTED':
        return <Chip label="PENDING APPROVAL" color="warning" size="small" />;
      case 'PAUSED':
        return <Chip label={status} color="default" size="small" icon={<PauseCircle />} />;
      case 'DRAFT':
        return <Chip label={status} color="primary" size="small" variant="outlined" />;
      default:
        return <Chip label={status} size="small" />;
    }
  };

  const getScopeIcon = (scope: string) => {
    switch (scope) {
      case 'INDIVIDUAL_APP_USER':
        return <Person fontSize="small" color="primary" />;
      case 'B2B_ENTERPRISE_ACCOUNT':
        return <BusinessCenter fontSize="small" color="secondary" />;
      default:
        return <People fontSize="small" color="action" />;
    }
  };

  // ───────── redesigned view helpers ─────────
  const campFade = keyframes`from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}`;
  const [campQuery, setCampQuery] = useState('');
  const [campStatus, setCampStatus] = useState<'ALL' | 'DRAFT' | 'PENDING' | 'APPROVED' | 'ACTIVE' | 'PAUSED'>('ALL');
  const statusBucket = (s: string) => (s === 'PENDING_APPROVAL' || s === 'SUBMITTED' ? 'PENDING' : s);
  const visibleCampaigns = campaigns.filter((c) => {
    if (campStatus !== 'ALL' && statusBucket(c.status) !== campStatus) return false;
    const q = campQuery.trim().toLowerCase();
    return !q || [c.name, c.id, c.audienceScope, c.paradigm].some((v) => (v || '').toLowerCase().includes(q));
  });
  const activeCount = campaigns.filter((c) => c.status === 'APPROVED' || c.status === 'ACTIVE').length;
  const recommendedCount = opportunities.filter((o) => o.status === 'RECOMMENDED').length;
  const delivered = selectedAnalytics?.deliveredCount;
  const rate = (a?: number, b?: number) => (a != null && b ? Math.min(100, (a / b) * 100) : 0);

  const campKpis = [
    { label: 'Active campaigns', value: activeCount.toLocaleString(), sub: `${campaigns.length} total registered`, color: '#7C3AED', icon: <CampaignIcon /> },
    { label: 'AI opportunities', value: recommendedCount.toLocaleString(), sub: 'Drafts pending review', color: '#EC4899', icon: <AutoAwesome /> },
    { label: 'Messages delivered', value: delivered != null ? delivered.toLocaleString() : '—', sub: selectedAnalytics ? `${rate(selectedAnalytics.deliveredCount, selectedAnalytics.targetCount).toFixed(1)}% of target · ${selectedAnalytics.campaignName}` : 'No analytics yet', color: '#3B82F6', icon: <TrendingUp /> },
    { label: 'Attributed revenue', value: selectedAnalytics ? `$${Number(selectedAnalytics.attributedRevenue || 0).toLocaleString()}` : '—', sub: selectedAnalytics ? `${selectedAnalytics.conversionCount} conversions` : 'No analytics yet', color: '#F59E0B', icon: <BarChart /> },
  ];

  const scopeLabel = (s: string) => (s || '').replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (m) => m.toUpperCase());

  const STAGES: { key: 'DRAFT' | 'PENDING' | 'APPROVED' | 'ACTIVE' | 'PAUSED'; label: string; hint: string; color: string; text: string }[] = [
    { key: 'DRAFT', label: 'Draft', hint: 'Being written', color: '#64748B', text: '#475569' },
    { key: 'PENDING', label: 'Pending approval', hint: 'Waiting for a reviewer', color: '#F59E0B', text: '#B45309' },
    { key: 'APPROVED', label: 'Approved', hint: 'Ready to launch', color: '#3B82F6', text: '#1D4ED8' },
    { key: 'ACTIVE', label: 'Live', hint: 'Reaching travelers', color: '#16A34A', text: '#15803D' },
    { key: 'PAUSED', label: 'Paused', hint: 'Stopped for now', color: '#F97316', text: '#C2410C' },
  ];
  const stageOf = (status: string) => STAGES.find((st) => st.key === statusBucket(status));
  const stageCount = (k: string) => campaigns.filter((c) => statusBucket(c.status) === k).length;
  const shortDate = (v?: string) => (v ? new Date(v).toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' }) : '—');
  const niceRole = (r?: string) => (r || 'Super admin').replace(/_/g, ' ').toLowerCase().replace(/^\w/, (m) => m.toUpperCase());
  const niceType = (t?: string) => (t || '').replace(/_/g, ' ').toLowerCase().replace(/^\w/, (m) => m.toUpperCase());

  const funnel = selectedAnalytics ? [
    { label: 'Delivered of target', value: rate(selectedAnalytics.deliveredCount, selectedAnalytics.targetCount), color: '#3B82F6', raw: `${Number(selectedAnalytics.deliveredCount ?? 0).toLocaleString()} / ${Number(selectedAnalytics.targetCount ?? 0).toLocaleString()}` },
    { label: 'Impressions of delivered', value: rate(selectedAnalytics.impressionCount, selectedAnalytics.deliveredCount), color: '#7C3AED', raw: Number(selectedAnalytics.impressionCount ?? 0).toLocaleString() },
    { label: 'Click-through rate', value: Number(selectedAnalytics.ctrPercent) || 0, color: '#F59E0B', raw: `${selectedAnalytics.ctrPercent}%` },
    { label: 'Conversion rate', value: Number(selectedAnalytics.conversionRatePercent) || 0, color: '#10B981', raw: `${selectedAnalytics.conversionRatePercent}%` },
  ] : [];

  return (
    <Box>
      <PageHeader
        title="Campaign Command Center"
        subtitle="First-party intelligent campaigns & customer engagement platform (ICCEE)"
        breadcrumbs={[{ label: 'Campaigns' }]}
        action={
          <Stack direction="row" spacing={1.5}>
            <Button variant="outlined" startIcon={<Refresh />} onClick={fetchData} disabled={loading}>Refresh</Button>
            <Button variant="contained" startIcon={<Add />} onClick={handleOpenCreateDialog} sx={{ fontWeight: 800 }}>Create Campaign</Button>
            <Button
              variant="contained"
              color="error"
              startIcon={<DeleteForever />}
              onClick={() => setClearAllCampaignsOpen(true)}
              disabled={!campaigns.length}
              sx={{ fontWeight: 800 }}
            >
              Purge All Campaigns
            </Button>
          </Stack>
        }
      />

      {/* 4 equal KPI cards */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' }, gap: 2.5, mb: 3.5 }}>
        {campKpis.map((k, i) => (
          <GlassCard key={k.label} sx={{ p: 2.5, height: 128, display: 'flex', alignItems: 'center', animation: `${campFade} .5s ${i * 0.08}s ease-out both`, '&:hover': { transform: 'translateY(-4px)', borderColor: k.color, boxShadow: `0 14px 30px -12px ${k.color}77` } }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1} sx={{ width: '100%' }}>
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="caption" color="text.secondary" noWrap sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block' }}>{k.label}</Typography>
                <Typography variant="h4" noWrap sx={{ fontWeight: 800, color: k.color, lineHeight: 1.25, letterSpacing: '-0.02em' }}>{k.value}</Typography>
                <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>{k.sub}</Typography>
              </Box>
              <Box sx={{ width: 50, height: 50, borderRadius: '15px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', background: `linear-gradient(135deg, ${k.color}, ${k.color}bb)`, boxShadow: `0 10px 20px -8px ${k.color}` }}>{k.icon}</Box>
            </Stack>
          </GlassCard>
        ))}
      </Box>

      {/* Lifecycle pipeline: also works as the status filter */}
      <GlassCard sx={{ p: 2, mb: 3, animation: `${campFade} .55s .2s ease-out both` }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1.5, px: 0.5 }}>
          <Typography sx={{ fontWeight: 800 }}>Campaign pipeline</Typography>
          <Typography variant="caption" color="text.secondary">Click a stage to filter the list</Typography>
        </Stack>
        <Box sx={{ display: 'grid', gap: 1.25, gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(5, 1fr)' } }}>
          {STAGES.map((st, i) => {
            const on = campStatus === st.key;
            const n = stageCount(st.key);
            return (
              <Box
                key={st.key} role="button" tabIndex={0}
                onClick={() => { setActiveTab(0); setCampStatus(on ? 'ALL' : st.key); }}
                onKeyDown={(e) => e.key === 'Enter' && (setActiveTab(0), setCampStatus(on ? 'ALL' : st.key))}
                sx={{ position: 'relative', p: 1.75, height: 92, borderRadius: '14px', cursor: 'pointer', border: '2px solid', borderColor: on ? st.color : 'divider', bgcolor: on ? `${st.color}14` : 'transparent', transition: 'all .2s', '&:hover': { borderColor: st.color, transform: 'translateY(-2px)' } }}
              >
                <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                  <Typography sx={{ fontWeight: 700, fontSize: '0.82rem', lineHeight: 1.3 }}>{st.label}</Typography>
                  <Box sx={{ width: 9, height: 9, mt: 0.5, borderRadius: '50%', bgcolor: st.color, opacity: n ? 1 : 0.35 }} />
                </Stack>
                <Typography sx={{ fontWeight: 800, fontSize: '1.7rem', lineHeight: 1.25, color: n ? st.color : 'text.disabled' }}>{n}</Typography>
                <Typography noWrap color="text.secondary" sx={{ fontSize: '0.7rem' }}>{st.hint}</Typography>
                {i < STAGES.length - 1 && <Box sx={{ display: { xs: 'none', md: 'block' }, position: 'absolute', right: -11, top: '50%', transform: 'translateY(-50%)', zIndex: 1, color: 'text.disabled', fontSize: 14, lineHeight: 1, bgcolor: 'background.paper', borderRadius: '50%' }}>›</Box>}
              </Box>
            );
          })}
        </Box>
      </GlassCard>

      <GlassCard sx={{ mb: 3, animation: `${campFade} .6s .3s ease-out both` }}>
        <Tabs
          value={activeTab}
          onChange={(_, val) => setActiveTab(val)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{ borderBottom: 1, borderColor: 'divider', px: 2, '& .MuiTab-root': { fontWeight: 700, textTransform: 'none', minHeight: 56 } }}
        >
          <Tab label={`Campaigns (${campaigns.length})`} icon={<CampaignIcon fontSize="small" />} iconPosition="start" />
          <Tab label={`AI Opportunities (${opportunities.length})`} icon={<AutoAwesome fontSize="small" />} iconPosition="start" />
          <Tab label="360° Analytics" icon={<TrendingUp fontSize="small" />} iconPosition="start" />
        </Tabs>
        {loading && <LinearProgress />}

        {/* Tab 0: Campaigns */}
        {activeTab === 0 && (
          <Box sx={{ p: 2.5 }}>
            <Stack direction="row" flexWrap="wrap" useFlexGap spacing={1.5} alignItems="center" sx={{ mb: 2.5 }}>
              <TextField
                size="small" placeholder="Search campaign name, ID or audience…" value={campQuery} onChange={(e) => setCampQuery(e.target.value)}
                sx={{ width: { xs: '100%', sm: 340 } }}
                InputProps={{ startAdornment: <InputAdornment position="start"><Search fontSize="small" /></InputAdornment> }}
              />
              {campStatus !== 'ALL' && (
                <Chip label={`Stage: ${STAGES.find((st) => st.key === campStatus)?.label}`} onDelete={() => setCampStatus('ALL')} sx={{ fontWeight: 700 }} />
              )}
              {selectedCampaignIds.length > 0 && (
                <Button
                  variant="contained"
                  color="error"
                  size="small"
                  startIcon={<DeleteOutline />}
                  onClick={() => setBulkDeleteCampaignsOpen(true)}
                  sx={{ fontWeight: 700 }}
                >
                  Delete Selected ({selectedCampaignIds.length})
                </Button>
              )}
              <Box sx={{ flexGrow: 1 }} />
              <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>Showing {visibleCampaigns.length} of {campaigns.length}</Typography>
            </Stack>

            {!loading && visibleCampaigns.length === 0 ? (
              <EmptyState
                title={campaigns.length ? 'No campaigns match your filters' : 'No campaigns yet'}
                description={campaigns.length ? 'Try clearing the search or the stage filter.' : 'Create your first campaign to start engaging travelers.'}
                actionLabel={campaigns.length ? undefined : 'Create Campaign'}
                onAction={campaigns.length ? undefined : handleOpenCreateDialog}
              />
            ) : (
              <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)', xl: 'repeat(3, 1fr)' } }}>
                {visibleCampaigns.map((c, i) => {
                  const st = stageOf(c.status);
                  const color = st?.color || '#64748B';
                  const m = c.metrics;
                  const pr = Math.max(0, Math.min(10, Number(c.priority) || 0));
                  const stageLabel = st?.label || (c.status || '').replace(/_/g, ' ').toLowerCase().replace(/^\w/, (x) => x.toUpperCase());
                  return (
                    <Box
                      key={c.id}
                      sx={{ position: 'relative', overflow: 'hidden', minHeight: 300, p: 2.5, pt: 3, borderRadius: '18px', border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', display: 'flex', flexDirection: 'column', animation: `${campFade} .5s ${i * 0.06}s ease-out both`, transition: 'transform .25s, box-shadow .25s, border-color .25s', '&:hover': { transform: 'translateY(-4px)', borderColor: color, boxShadow: `0 18px 34px -18px ${color}88` } }}
                    >
                      <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, height: 5, bgcolor: color }} />

                      <Stack direction="row" spacing={1.5} alignItems="flex-start" justifyContent="space-between">
                        <Stack direction="row" spacing={1} alignItems="center" sx={{ minWidth: 0 }}>
                          <Checkbox
                            size="small"
                            checked={selectedCampaignIds.includes(c.id)}
                            onChange={(e) => {
                              e.stopPropagation();
                              if (e.target.checked) {
                                setSelectedCampaignIds((prev) => [...prev, c.id]);
                              } else {
                                setSelectedCampaignIds((prev) => prev.filter((id) => id !== c.id));
                              }
                            }}
                          />
                          <Box sx={{ width: 44, height: 44, borderRadius: '14px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', background: `linear-gradient(135deg, ${color}, ${color}bb)`, boxShadow: `0 10px 18px -10px ${color}` }}>
                            {c.paradigm === 'DYNAMIC' ? <FlashOn /> : <CampaignIcon />}
                          </Box>
                          <Box sx={{ minWidth: 0 }}>
                            <Typography noWrap sx={{ fontWeight: 800, fontSize: '1.02rem', lineHeight: 1.35 }}>{c.name}</Typography>
                            <Stack direction="row" spacing={0.5} alignItems="center">
                              <Typography noWrap sx={{ fontSize: '0.72rem', fontFamily: 'monospace', color: 'text.secondary' }}>#{String(c.id).slice(0, 10)}</Typography>
                              <Tooltip title="Copy full ID">
                                <IconButton size="small" sx={{ p: 0.25 }} onClick={() => { navigator.clipboard?.writeText(String(c.id)); enqueueSnackbar('Campaign ID copied', { variant: 'success' }); }}><ContentCopy sx={{ fontSize: 13 }} /></IconButton>
                              </Tooltip>
                            </Stack>
                          </Box>
                        </Stack>
                        <Stack direction="row" spacing={0.5} alignItems="center">
                          <Chip size="small" label={stageLabel} sx={{ flexShrink: 0, height: 26, borderRadius: '8px', fontWeight: 800, fontSize: '0.7rem', bgcolor: `${color}1f`, color: (t) => (t.palette.mode === 'dark' ? color : (st?.text || color)) }} />
                          {c.status !== 'ARCHIVED' && (
                            <Tooltip title="Edit Campaign">
                              <IconButton size="small" color="primary" onClick={() => handleOpenEditDialog(c)} aria-label="Edit Campaign">
                                <Edit fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                          <Tooltip title="Delete Campaign">
                            <IconButton size="small" color="error" onClick={() => setDeleteCampaignDialog(c)} aria-label="Delete Campaign">
                              <DeleteOutline fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      </Stack>

                      <Typography color="text.secondary" sx={{ mt: 1.75, fontSize: '0.84rem', lineHeight: 1.55, minHeight: 36, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {c.objective ? c.objective.replace(/_/g, ' ').toLowerCase().replace(/^\w/, (x) => x.toUpperCase()) : c.content?.web?.title || c.content?.mobile?.title || 'No objective written yet.'}
                      </Typography>

                      {/* Media preview thumbnail on campaign card */}
                      {(() => {
                        const cardImg = c.content?.web?.imageUrl || c.content?.mobile?.imageUrl;
                        const cardVid = c.content?.web?.videoUrl || c.content?.mobile?.videoUrl;
                        const cardLink = c.content?.web?.externalUrl || c.content?.mobile?.externalUrl;
                        if (!cardImg && !cardVid && !cardLink) return null;
                        return (
                          <Box sx={{ mt: 1.5 }}>
                            {cardImg ? (
                              <Box sx={{ position: 'relative', borderRadius: '12px', overflow: 'hidden', border: '1px solid', borderColor: 'divider', height: 140, bgcolor: 'action.hover' }}>
                                <Box
                                  component="img"
                                  src={cardImg}
                                  alt={c.name}
                                  sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                                />
                                {cardVid && (
                                  <Chip
                                    size="small"
                                    icon={<Videocam sx={{ fontSize: 14, color: '#fff !important' }} />}
                                    label="Video"
                                    sx={{ position: 'absolute', top: 8, right: 8, bgcolor: 'rgba(0,0,0,0.68)', color: '#fff', fontWeight: 700, fontSize: '0.7rem', height: 24 }}
                                  />
                                )}
                              </Box>
                            ) : cardVid ? (
                              <Box sx={{ borderRadius: '12px', overflow: 'hidden', border: '1px solid', borderColor: 'divider', height: 140, bgcolor: '#000' }}>
                                <Box
                                  component="video"
                                  src={cardVid}
                                  controls
                                  muted
                                  playsInline
                                  sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                                />
                              </Box>
                            ) : null}
                            {cardLink && (
                              <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mt: cardImg || cardVid ? 0.75 : 0 }}>
                                <LinkIcon sx={{ fontSize: 14, color: 'primary.main', flexShrink: 0 }} />
                                <Typography
                                  component="a"
                                  href={cardLink.startsWith('http') ? cardLink : `https://${cardLink}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  variant="caption"
                                  noWrap
                                  sx={{ color: 'primary.main', fontWeight: 600, textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
                                >
                                  {cardLink}
                                </Typography>
                              </Stack>
                            )}
                          </Box>
                        );
                      })()}

                      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mt: 1.5 }}>
                        <Chip size="small" icon={getScopeIcon(c.audienceScope)} label={c.audienceScope ? scopeLabel(c.audienceScope) : 'All users'} sx={{ height: 26, borderRadius: '8px', fontWeight: 600, fontSize: '0.72rem' }} />
                        <Chip size="small" label={c.paradigm === 'DYNAMIC' ? 'Dynamic' : 'Static'} variant="outlined" sx={{ height: 26, borderRadius: '8px', fontWeight: 700, fontSize: '0.72rem' }} />
                        {c.type && <Chip size="small" label={niceType(c.type)} variant="outlined" sx={{ height: 26, borderRadius: '8px', fontWeight: 600, fontSize: '0.72rem' }} />}
                        {(c.content?.web?.imageUrl || c.content?.mobile?.imageUrl) && (
                          <Chip size="small" icon={<ImageIcon sx={{ fontSize: 14 }} />} label="Image" variant="outlined" color="primary" sx={{ height: 26, borderRadius: '8px', fontWeight: 600, fontSize: '0.72rem' }} />
                        )}
                        {(c.content?.web?.videoUrl || c.content?.mobile?.videoUrl) && (
                          <Chip size="small" icon={<Videocam sx={{ fontSize: 14 }} />} label="Video" variant="outlined" color="secondary" sx={{ height: 26, borderRadius: '8px', fontWeight: 600, fontSize: '0.72rem' }} />
                        )}
                        {(c.content?.web?.externalUrl || c.content?.mobile?.externalUrl) && (
                          <Chip size="small" icon={<LinkIcon sx={{ fontSize: 14 }} />} label="Link" variant="outlined" color="info" sx={{ height: 26, borderRadius: '8px', fontWeight: 600, fontSize: '0.72rem' }} />
                        )}
                      </Stack>

                      <Box sx={{ mt: 2 }}>
                        <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                          <Typography sx={{ fontSize: '0.72rem', fontWeight: 800, letterSpacing: 0.5, textTransform: 'uppercase', color: 'text.secondary' }}>Priority</Typography>
                          <Typography sx={{ fontSize: '0.78rem', fontWeight: 800 }}>{pr}/10</Typography>
                        </Stack>
                        <LinearProgress variant="determinate" value={pr * 10} sx={{ height: 6, borderRadius: 3, bgcolor: `${color}22`, '& .MuiLinearProgress-bar': { bgcolor: color, borderRadius: 3 } }} />
                      </Box>

                      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', mt: 1.75, py: 1, borderTop: '1px dashed', borderBottom: '1px dashed', borderColor: 'divider' }}>
                        {[
                          { k: 'Target', v: (m?.targetCount ?? (m as any)?.target_count) != null && Number(m?.targetCount ?? (m as any)?.target_count) > 0 ? Number(m?.targetCount ?? (m as any)?.target_count).toLocaleString() : '—' },
                          { k: 'Delivered', v: Number(m?.deliveredCount ?? (m as any)?.delivered_count ?? m?.impressionCount ?? (m as any)?.impression_count ?? 0).toLocaleString() },
                          { k: 'Revenue', v: `$${Number(m?.attributedRevenue ?? (m as any)?.attributed_revenue ?? 0).toLocaleString()}` },
                        ].map((x) => (
                          <Box key={x.k} sx={{ textAlign: 'center' }}>
                            <Typography sx={{ fontWeight: 800, fontSize: '0.95rem', color: x.k === 'Revenue' && x.v !== '$0' ? '#10B981' : (x.v === '—' ? 'text.secondary' : 'text.primary') }}>{x.v}</Typography>
                            <Typography color="text.secondary" sx={{ fontSize: '0.66rem', fontWeight: 700, textTransform: 'uppercase' }}>{x.k}</Typography>
                          </Box>
                        ))}
                      </Box>

                      <Box sx={{ flexGrow: 1 }} />
                      <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1} sx={{ mt: 1.75 }}>
                        <Typography noWrap color="text.secondary" sx={{ fontSize: '0.74rem', minWidth: 0 }}>
                          {[c.createdAt ? shortDate(c.createdAt) : '', niceRole(c.creatorUserRole)].filter(Boolean).join(' · ')}
                        </Typography>
                        <Stack direction="row" spacing={0.75} sx={{ flexShrink: 0 }}>
                          {c.status === 'DRAFT' && <Button size="small" variant="outlined" onClick={() => handleSubmitForApproval(c.id)} sx={{ fontWeight: 700 }}>Send for approval</Button>}
                          {(c.status === 'PENDING_APPROVAL' || c.status === 'SUBMITTED') && <Button size="small" variant="contained" color="success" startIcon={<CheckCircle />} onClick={() => handleApprove(c.id)} sx={{ fontWeight: 700 }}>Approve</Button>}
                          {(c.status === 'APPROVED' || c.status === 'PAUSED') && <Button size="small" variant="contained" startIcon={<PlayArrow />} onClick={() => handleActivate(c.id)} sx={{ fontWeight: 700 }}>{c.status === 'PAUSED' ? 'Resume' : 'Launch'}</Button>}
                          {c.status === 'ACTIVE' && (
                            <>
                              <Button
                                size="small" variant="contained" startIcon={<Send />}
                                disabled={broadcastingId === c.id}
                                onClick={() => handleBroadcast(c.id)}
                                sx={{ fontWeight: 800, background: 'linear-gradient(135deg,#7C3AED,#6366F1)', boxShadow: '0 6px 16px -6px #7C3AED' }}
                              >
                                {broadcastingId === c.id ? 'Sending…' : 'Broadcast'}
                              </Button>
                              <Tooltip title="Pause campaign">
                                <IconButton size="small" color="warning" onClick={() => handlePause(c.id)} sx={{ border: '1px solid', borderColor: 'warning.main', borderRadius: '8px' }}>
                                  <PauseCircle fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            </>
                          )}
                        </Stack>
                      </Stack>
                    </Box>
                  );
                })}
              </Box>
            )}
          </Box>
        )}

        {/* Tab 1: AI Opportunities */}
        {activeTab === 1 && (
          <Box sx={{ p: 2.5 }}>
            {opportunities.length === 0 ? (
              <EmptyState title="No AI opportunities right now" description="When the engine spots a promising audience or destination, its recommended campaign draft will appear here." />
            ) : (
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: 'repeat(2, 1fr)' }, gap: 2.5 }}>
                {opportunities.map((opp, i) => {
                  const conf = Math.round((opp.confidenceScore || 0) * 100);
                  return (
                    <Box key={opp.id} sx={{ display: 'flex', flexDirection: 'column', p: 2.5, borderRadius: '18px', border: '1px solid', borderColor: 'divider', borderTop: '4px solid #EC4899', animation: `${campFade} .5s ${i * 0.07}s ease-out both`, transition: 'all .25s', '&:hover': { transform: 'translateY(-4px)', boxShadow: '0 18px 36px -18px rgba(236,72,153,.55)' } }}>
                      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={2}>
                        <Typography sx={{ fontWeight: 800, fontSize: '1.05rem', lineHeight: 1.35 }}>{opp.title}</Typography>
                        <Chip label={`${conf}% confidence`} size="small" color="secondary" sx={{ fontWeight: 700, flexShrink: 0 }} />
                      </Stack>
                      <LinearProgress variant="determinate" value={conf} color="secondary" sx={{ height: 5, borderRadius: 4, my: 1.5 }} />
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 2, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden', minHeight: 63 }}>{opp.rationale}</Typography>
                      <Box sx={{ bgcolor: 'action.hover', p: 2, borderRadius: '14px', mb: 2, flexGrow: 1 }}>
                        <Typography variant="caption" sx={{ fontWeight: 800, display: 'block', mb: 0.5, letterSpacing: '0.06em' }}>RECOMMENDED CREATIVE DRAFT</Typography>
                        <Typography sx={{ fontWeight: 700, fontSize: '0.92rem' }}>{opp.recommendedContent?.title}</Typography>
                        <Typography variant="body2" color="text.secondary">{opp.recommendedContent?.subtitle}</Typography>
                      </Box>
                      <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1}>
                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>~{opp.estimatedAudienceSize} users · {scopeLabel(opp.audienceScope)}</Typography>
                        <Button variant="contained" color="secondary" size="small" startIcon={<AutoAwesome />} onClick={() => handleConvertOpportunity(opp.id)} sx={{ flexShrink: 0 }}>Convert to draft</Button>
                      </Stack>
                    </Box>
                  );
                })}
              </Box>
            )}
          </Box>
        )}

        {/* Tab 2: 360 Analytics */}
        {activeTab === 2 && (
          <Box sx={{ p: 2.5 }}>
            {selectedAnalytics ? (
              <>
                <Typography variant="h6" sx={{ fontWeight: 800 }}>Conversion funnel</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>{selectedAnalytics.campaignName}</Typography>
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' }, gap: 2, mb: 3.5 }}>
                  {[
                    { l: 'Target audience', v: Number(selectedAnalytics.targetCount ?? 0).toLocaleString(), c: '#7C3AED' },
                    { l: 'Delivered', v: Number(selectedAnalytics.deliveredCount ?? 0).toLocaleString(), c: '#3B82F6' },
                    { l: `Impressions (CTR ${selectedAnalytics.ctrPercent}%)`, v: Number(selectedAnalytics.impressionCount ?? 0).toLocaleString(), c: '#F59E0B' },
                    { l: 'Conversions & revenue', v: `${selectedAnalytics.conversionCount} · $${Number(selectedAnalytics.attributedRevenue || 0).toLocaleString()}`, c: '#10B981' },
                  ].map((t) => (
                    <Box key={t.l} sx={{ p: 2, height: 96, borderRadius: '16px', border: '1px solid', borderColor: 'divider', borderLeft: `4px solid ${t.c}`, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                      <Typography variant="caption" color="text.secondary" noWrap sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{t.l}</Typography>
                      <Typography noWrap sx={{ fontWeight: 800, fontSize: '1.4rem', color: t.c }}>{t.v}</Typography>
                    </Box>
                  ))}
                </Box>
                <Stack spacing={2.25}>
                  {funnel.map((f) => (
                    <Box key={f.label}>
                      <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                        <Typography sx={{ fontWeight: 700, fontSize: '0.9rem' }}>{f.label}</Typography>
                        <Typography sx={{ fontWeight: 800, fontSize: '0.9rem', color: f.color }}>{f.raw}</Typography>
                      </Stack>
                      <LinearProgress variant="determinate" value={Math.min(100, f.value)} sx={{ height: 10, borderRadius: 5, bgcolor: `${f.color}22`, '& .MuiLinearProgress-bar': { bgcolor: f.color, borderRadius: 5 } }} />
                    </Box>
                  ))}
                </Stack>
              </>
            ) : (
              <EmptyState title="No analytics yet" description="Analytics appear once a campaign has been delivered to its audience." />
            )}
          </Box>
        )}
      </GlassCard>

      {/* Campaign create / edit dialog */}
      <Dialog
        open={openCreateDialog}
        onClose={handleCloseCampaignDialog}
        maxWidth="lg"
        fullWidth
        PaperProps={{ sx: { borderRadius: '24px', overflow: 'hidden', m: { xs: 1, sm: 3 }, maxHeight: 'calc(100% - 48px)', display: 'flex', flexDirection: 'column' } }}
      >
        {/* Header */}
        <Box sx={{ position: 'relative', overflow: 'hidden', flexShrink: 0, minHeight: 104, display: 'flex', alignItems: 'center', px: 3.5, py: 2.5, color: '#fff', background: 'linear-gradient(120deg, #5B21B6 0%, #7C3AED 50%, #6366F1 100%)' }}>
          <TravelHeroArt sx={{ position: 'absolute', right: 70, top: '50%', transform: 'translateY(-50%)', width: 230, height: 140, opacity: 0.9, display: { xs: 'none', md: 'block' } }} />
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ position: 'relative', width: '100%' }}>
            <Stack direction="row" spacing={2} alignItems="center">
              <Box sx={{ width: 48, height: 48, borderRadius: '15px', bgcolor: 'rgba(255,255,255,.2)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {editingCampaignId ? <Edit /> : <CampaignIcon />}
              </Box>
              <Box>
                <Typography sx={{ fontWeight: 800, fontSize: '1.35rem', letterSpacing: '-0.01em', lineHeight: 1.3, color: '#fff' }}>
                  {editingCampaignId ? 'Edit campaign' : 'Create campaign'}
                </Typography>
                <Typography sx={{ fontSize: '0.85rem', lineHeight: 1.4, opacity: 0.85, color: '#fff' }}>
                  {editingCampaignId ? 'Update campaign details, priority, audience targeting, or creative message.' : 'Set the basics, choose who sees it, then write the message.'}
                </Typography>
              </Box>
            </Stack>
            <IconButton onClick={handleCloseCampaignDialog} sx={{ color: '#fff' }} aria-label="Close"><Close /></IconButton>
          </Stack>
        </Box>

        <DialogContent sx={{ p: 0, bgcolor: 'background.default', flex: '1 1 auto', overflowY: 'auto' }}>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1fr 360px' }, gap: 3, p: { xs: 2, sm: 3.5 } }}>
            {/* ───── Left: form sections ───── */}
            <Stack spacing={3} sx={{ minWidth: 0 }}>
              {/* 1 · Basics */}
              <Box sx={{ p: 3, borderRadius: '20px', bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider' }}>
                <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 2.5 }}>
                  <Box sx={{ width: 30, height: 30, borderRadius: '10px', bgcolor: 'primary.main', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.9rem' }}>1</Box>
                  <Box><Typography sx={{ fontWeight: 800, lineHeight: 1.3 }}>Basics</Typography><Typography sx={{ fontSize: '0.78rem', lineHeight: 1.3 }} color="text.secondary">Name it and choose how it is triggered</Typography></Box>
                </Stack>
                <TextField
                  fullWidth required
                  label="Campaign name"
                  value={newCampaign.name || ''}
                  onChange={(e) => setNewCampaign({ ...newCampaign, name: e.target.value })}
                  placeholder="e.g. Summer European Getaways"
                  sx={{ mb: 2 }}
                />
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '2fr 1fr' }, gap: 2, mb: 2.5 }}>
                  <TextField
                    select
                    fullWidth
                    label="Objective"
                    value={newCampaign.objective || 'DESTINATION_PROMOTION'}
                    onChange={(e) => setNewCampaign({ ...newCampaign, objective: e.target.value })}
                  >
                    <MenuItem value="DESTINATION_PROMOTION">Destination Promotion</MenuItem>
                    <MenuItem value="ABANDONED_ITINERARY_RECOVERY">Abandoned Itinerary Recovery</MenuItem>
                    <MenuItem value="B2B_UPSELL">B2B Upsell</MenuItem>
                    <MenuItem value="CONVERSION">Conversion</MenuItem>
                    <MenuItem value="ENGAGEMENT">Engagement</MenuItem>
                    <MenuItem value="RETENTION">Retention</MenuItem>
                    {newCampaign.objective &&
                      !['DESTINATION_PROMOTION', 'ABANDONED_ITINERARY_RECOVERY', 'B2B_UPSELL', 'CONVERSION', 'ENGAGEMENT', 'RETENTION'].includes(newCampaign.objective) && (
                        <MenuItem value={newCampaign.objective}>{newCampaign.objective.replace(/_/g, ' ')}</MenuItem>
                      )}
                  </TextField>
                  <TextField
                    type="number"
                    fullWidth
                    label="Priority (1–10)"
                    inputProps={{ min: 1, max: 10 }}
                    value={newCampaign.priority ?? 8}
                    onChange={(e) => {
                      const val = Math.max(1, Math.min(10, Number(e.target.value) || 1));
                      setNewCampaign({ ...newCampaign, priority: val });
                    }}
                  />
                </Box>
                <Typography variant="caption" sx={{ fontWeight: 800, letterSpacing: '0.06em', color: 'text.secondary' }}>HOW IS IT SENT?</Typography>
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.5, mt: 1 }}>
                  {[
                    { v: 'DYNAMIC', icon: <FlashOn />, t: 'Dynamic', d: 'Triggered by a traveler action (ICCEE real-time)', c: '#7C3AED' },
                    { v: 'STATIC', icon: <CampaignIcon />, t: 'Static', d: 'Admin broadcast or scheduled push', c: '#3B82F6' },
                  ].map((o) => {
                    const on = newCampaign.paradigm === o.v;
                    return (
                      <Box
                        key={o.v}
                        role="button" tabIndex={0}
                        onClick={() => setNewCampaign({ ...newCampaign, paradigm: o.v as any })}
                        onKeyDown={(e) => e.key === 'Enter' && setNewCampaign({ ...newCampaign, paradigm: o.v as any })}
                        sx={{ p: 2, borderRadius: '16px', cursor: 'pointer', border: '2px solid', borderColor: on ? o.c : 'divider', bgcolor: on ? `${o.c}12` : 'transparent', display: 'flex', gap: 1.5, alignItems: 'center', transition: 'all .2s', '&:hover': { borderColor: o.c, transform: 'translateY(-2px)' } }}
                      >
                        <Box sx={{ width: 40, height: 40, borderRadius: '12px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', background: `linear-gradient(135deg, ${o.c}, ${o.c}bb)` }}>{o.icon}</Box>
                        <Box sx={{ minWidth: 0 }}>
                          <Typography sx={{ fontWeight: 800, fontSize: '0.95rem', lineHeight: 1.35 }}>{o.t}</Typography>
                          <Typography sx={{ fontSize: '0.78rem', lineHeight: 1.35, color: 'text.secondary' }}>{o.d}</Typography>
                        </Box>
                        {on && <CheckCircle sx={{ color: o.c, ml: 'auto', flexShrink: 0 }} />}
                      </Box>
                    );
                  })}
                </Box>
              </Box>

              {/* 2 · Audience */}
              <Box sx={{ p: 3, borderRadius: '20px', bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider' }}>
                <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 2.5 }}>
                  <Box sx={{ width: 30, height: 30, borderRadius: '10px', bgcolor: 'primary.main', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.9rem' }}>2</Box>
                  <Box><Typography sx={{ fontWeight: 800, lineHeight: 1.3 }}>Audience</Typography><Typography sx={{ fontSize: '0.78rem', lineHeight: 1.3 }} color="text.secondary">Who should receive this campaign?</Typography></Box>
                </Stack>
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' }, gap: 1.5, mb: 2.5 }}>
                  {[
                    { v: 'MASS_SEGMENT_AUDIENCE', icon: <Public />, t: 'All travelers', d: 'Every registered user', c: '#3B82F6' },
                    { v: 'DYNAMIC_SEGMENT', icon: <FlashOn />, t: 'Behavioral segment', d: 'Rule-based targeting', c: '#F59E0B' },
                    { v: 'MULTI_USER_BATCH', icon: <People />, t: 'Custom batch', d: 'Pick users or upload CSV', c: '#EC4899' },
                    { v: 'INDIVIDUAL_APP_USER', icon: <Person />, t: '1-to-1 user', d: 'VIP, direct reach, QA', c: '#10B981' },
                    { v: 'B2B_ENTERPRISE_ACCOUNT', icon: <BusinessCenter />, t: 'B2B accounts', d: 'Agencies & corporate portals', c: '#6366F1' },
                  ].map((o) => {
                    const on = newCampaign.audienceScope === o.v;
                    const pick = () => {
                      const updated = { ...newCampaign, audienceScope: o.v as any };
                      setNewCampaign(updated);
                      updateAudienceEstimate(updated);
                    };
                    return (
                      <Box
                        key={o.v}
                        role="button" tabIndex={0}
                        onClick={pick}
                        onKeyDown={(e) => e.key === 'Enter' && pick()}
                        sx={{ gridColumn: { sm: o.v === 'B2B_ENTERPRISE_ACCOUNT' ? 'span 2' : 'auto' }, p: 1.75, height: 76, borderRadius: '16px', cursor: 'pointer', border: '2px solid', borderColor: on ? o.c : 'divider', bgcolor: on ? `${o.c}12` : 'transparent', display: 'flex', gap: 1.5, alignItems: 'center', transition: 'all .2s', '&:hover': { borderColor: o.c, transform: 'translateY(-2px)' } }}
                      >
                        <Box sx={{ width: 38, height: 38, borderRadius: '12px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', background: `linear-gradient(135deg, ${o.c}, ${o.c}bb)` }}>{o.icon}</Box>
                        <Box sx={{ minWidth: 0 }}>
                          <Typography noWrap sx={{ fontWeight: 800, fontSize: '0.9rem', lineHeight: 1.35 }}>{o.t}</Typography>
                          <Typography noWrap sx={{ fontSize: '0.78rem', lineHeight: 1.35, color: 'text.secondary' }}>{o.d}</Typography>
                        </Box>
                        {on && <CheckCircle sx={{ color: o.c, ml: 'auto', flexShrink: 0 }} />}
                      </Box>
                    );
                  })}
                </Box>

                <Grid container spacing={2}>
            {/* Dynamic Rule Builder Section */}
            {newCampaign.audienceScope === 'DYNAMIC_SEGMENT' && (
              <Grid item xs={12}>
                <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, bgcolor: 'background.default' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <FilterAlt color="secondary" />
                      <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                        Dynamic Audience Rules (Cohort Filters)
                      </Typography>
                    </Box>
                    <Button size="small" variant="outlined" startIcon={<Add />} onClick={handleAddCondition}>
                      Add Filter Condition
                    </Button>
                  </Box>

                  <Stack spacing={1.5}>
                    {newCampaign.audienceRule?.conditions.map((cond, idx) => {
                      const attrConfig = TARGET_ATTRIBUTE_CONFIG[cond.field] || TARGET_ATTRIBUTE_CONFIG.destinationInterest;
                      return (
                        <Box
                          key={idx}
                          sx={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            alignItems: 'center',
                            gap: 1.5,
                            p: 1.5,
                            borderRadius: 1.5,
                            bgcolor: 'background.paper',
                            boxShadow: 1,
                          }}
                        >
                          <Chip label={`Rule ${idx + 1}`} size="small" color="primary" variant="outlined" />

                          {/* Field Selector with Grouped Categories */}
                          <TextField
                            select
                            size="small"
                            label="Target Attribute"
                            value={cond.field}
                            onChange={(e) => handleConditionChange(idx, 'field', e.target.value)}
                            sx={{ minWidth: 230 }}
                          >
                            <ListSubheader sx={{ fontWeight: 800, bgcolor: 'action.hover', lineHeight: '32px' }}>
                              👤 DEMOGRAPHICS & PROFILE
                            </ListSubheader>
                            {Object.entries(TARGET_ATTRIBUTE_CONFIG)
                              .filter(([_, config]) => config.category === 'Demographics & Profile')
                              .map(([key, config]) => (
                                <MenuItem key={key} value={key}>
                                  {config.label}
                                </MenuItem>
                              ))}

                            <ListSubheader sx={{ fontWeight: 800, bgcolor: 'action.hover', lineHeight: '32px' }}>
                              ✈️ TRAVEL & LIFESTYLE
                            </ListSubheader>
                            {Object.entries(TARGET_ATTRIBUTE_CONFIG)
                              .filter(([_, config]) => config.category === 'Travel & Lifestyle')
                              .map(([key, config]) => (
                                <MenuItem key={key} value={key}>
                                  {config.label}
                                </MenuItem>
                              ))}

                            <ListSubheader sx={{ fontWeight: 800, bgcolor: 'action.hover', lineHeight: '32px' }}>
                              📊 ACTIVITY & TELEMETRY
                            </ListSubheader>
                            {Object.entries(TARGET_ATTRIBUTE_CONFIG)
                              .filter(([_, config]) => config.category === 'Activity & Telemetry')
                              .map(([key, config]) => (
                                <MenuItem key={key} value={key}>
                                  {config.label}
                                </MenuItem>
                              ))}
                          </TextField>

                          {/* Context-Aware Operator Selector */}
                          <TextField
                            select
                            size="small"
                            label="Condition"
                            value={cond.operator}
                            onChange={(e) => handleConditionChange(idx, 'operator', e.target.value as any)}
                            sx={{ minWidth: 170 }}
                          >
                            {attrConfig.validOperators.map((op) => (
                              <MenuItem key={op.value} value={op.value}>
                                {op.label}
                              </MenuItem>
                            ))}
                          </TextField>

                          {/* Context-Aware Value Input */}
                          {attrConfig.type === 'enum' ? (
                            <TextField
                              select
                              size="small"
                              label="Filter Value"
                              value={cond.value || (attrConfig.options ? attrConfig.options[0].value : '')}
                              onChange={(e) => handleConditionChange(idx, 'value', e.target.value)}
                              sx={{ flexGrow: 1 }}
                            >
                              {attrConfig.options?.map((opt) => (
                                <MenuItem key={opt.value} value={opt.value}>
                                  {opt.label}
                                </MenuItem>
                              ))}
                            </TextField>
                          ) : attrConfig.type === 'number' ? (
                            <TextField
                              type="number"
                              inputProps={{ min: 0 }}
                              size="small"
                              label="Filter Value"
                              value={cond.value}
                              onChange={(e) => handleConditionChange(idx, 'value', e.target.value)}
                              placeholder={attrConfig.placeholder}
                              sx={{ flexGrow: 1 }}
                            />
                          ) : (
                            <TextField
                              size="small"
                              label="Filter Value"
                              value={cond.value}
                              onChange={(e) => handleConditionChange(idx, 'value', e.target.value)}
                              placeholder={attrConfig.placeholder}
                              sx={{ flexGrow: 1 }}
                            />
                          )}

                          {/* Remove button */}
                          <IconButton size="small" color="error" onClick={() => handleRemoveCondition(idx)}>
                            <Delete fontSize="small" />
                          </IconButton>
                        </Box>
                      );
                    })}

                    {(!newCampaign.audienceRule?.conditions || newCampaign.audienceRule.conditions.length === 0) && (
                      <Alert severity="info" sx={{ py: 0.5 }}>
                        No filters configured. All active platform users will qualify for this campaign.
                      </Alert>
                    )}
                  </Stack>
                </Paper>
              </Grid>
            )}

            {/* Individual App User: Search & Autocomplete */}
            {newCampaign.audienceScope === 'INDIVIDUAL_APP_USER' && (
              <Grid item xs={12}>
                <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Person color="primary" /> Select Target Individual User
                  </Typography>

                  <Autocomplete
                    options={userSearchResults}
                    getOptionLabel={(opt) => `${opt.name} (${opt.email || opt.id})`}
                    loading={userSearchLoading}
                    onInputChange={(_, val) => handleUserSearch(val)}
                    onChange={(_, val) => {
                      const updated = {
                        ...newCampaign,
                        targetUserId: val ? val.id : '',
                      };
                      setNewCampaign(updated);
                      updateAudienceEstimate(updated);
                    }}
                    renderOption={(props, opt) => (
                      <li {...props} key={opt.id}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, width: '100%' }}>
                          <Avatar src={opt.picture} sx={{ width: 32, height: 32 }}>
                            {opt.name.charAt(0)}
                          </Avatar>
                          <Box sx={{ flexGrow: 1 }}>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              {opt.name}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {opt.email} • ID: {opt.id}
                            </Typography>
                          </Box>
                        </Box>
                      </li>
                    )}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Search User by Name, Email, or ID..."
                        placeholder="Type to search travelers..."
                        InputProps={{
                          ...params.InputProps,
                          startAdornment: (
                            <InputAdornment position="start">
                              <Search />
                            </InputAdornment>
                          ),
                          endAdornment: (
                            <>
                              {userSearchLoading ? <CircularProgress color="inherit" size={20} /> : null}
                              {params.InputProps.endAdornment}
                            </>
                          ),
                        }}
                      />
                    )}
                  />

                  {newCampaign.targetUserId && (
                    <Box sx={{ mt: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="caption" color="text.secondary">
                        Selected Target User ID:
                      </Typography>
                      <Chip label={newCampaign.targetUserId} size="small" color="primary" />
                    </Box>
                  )}
                </Paper>
              </Grid>
            )}

            {/* Multi-User Batch / CSV Upload Targeting */}
            {newCampaign.audienceScope === 'MULTI_USER_BATCH' && (
              <Grid item xs={12}>
                <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 1 }}>
                      <GroupAdd color="secondary" /> Select Multiple Target Users or Upload CSV
                    </Typography>

                    <Button variant="outlined" component="label" size="small" startIcon={<UploadFile />}>
                      Upload User IDs (.CSV / .TXT)
                      <input type="file" hidden accept=".csv,.txt" onChange={handleCsvFileUpload} />
                    </Button>
                  </Box>

                  {csvUploadInfo && (
                    <Alert severity="success" sx={{ mb: 1.5, py: 0.5 }}>
                      {csvUploadInfo}
                    </Alert>
                  )}

                  {/* Autocomplete Multi-select */}
                  <Autocomplete
                    multiple
                    options={userSearchResults}
                    getOptionLabel={(opt) => opt.name || opt.email}
                    loading={userSearchLoading}
                    onInputChange={(_, val) => handleUserSearch(val)}
                    onChange={(_, val) => {
                      setSelectedUsers(val);
                      const ids = val.map((u) => u.id);
                      const updated = {
                        ...newCampaign,
                        targetUserIds: ids,
                      };
                      setNewCampaign(updated);
                      updateAudienceEstimate(updated);
                    }}
                    renderTags={(value, getTagProps) =>
                      value.map((option, index) => (
                        <Chip
                          avatar={<Avatar src={option.picture}>{option.name.charAt(0)}</Avatar>}
                          label={`${option.name} (${option.email})`}
                          size="small"
                          {...getTagProps({ index })}
                          key={option.id}
                        />
                      ))
                    }
                    renderOption={(props, opt) => (
                      <li {...props} key={opt.id}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, width: '100%' }}>
                          <Avatar src={opt.picture} sx={{ width: 32, height: 32 }}>
                            {opt.name.charAt(0)}
                          </Avatar>
                          <Box sx={{ flexGrow: 1 }}>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              {opt.name}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {opt.email} • ID: {opt.id}
                            </Typography>
                          </Box>
                        </Box>
                      </li>
                    )}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Add Individual Users to Batch"
                        placeholder="Search by Name or Email..."
                      />
                    )}
                  />

                  {newCampaign.targetUserIds && newCampaign.targetUserIds.length > 0 && (
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                      Total Selected Users: <strong>{newCampaign.targetUserIds.length}</strong>
                    </Typography>
                  )}
                </Paper>
              </Grid>
            )}

            {/* B2B Enterprise Account */}
            {newCampaign.audienceScope === 'B2B_ENTERPRISE_ACCOUNT' && (
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Target Corporate Account ID / Partner Code"
                  placeholder="e.g. CORP_AMADEUS_GLOBAL or AGENCY_APAC_01"
                  value={newCampaign.targetCorporateAccountId || ''}
                  onChange={(e) => {
                    const updated = { ...newCampaign, targetCorporateAccountId: e.target.value };
                    setNewCampaign(updated);
                    updateAudienceEstimate(updated);
                  }}
                />
              </Grid>
            )}

                </Grid>
              </Box>

              {/* 3 · Creative, Media & External Link */}
              <Box sx={{ p: 3, borderRadius: '20px', bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider' }}>
                <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 2.5 }}>
                  <Box sx={{ width: 30, height: 30, borderRadius: '10px', bgcolor: 'primary.main', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.9rem' }}>3</Box>
                  <Box>
                    <Typography sx={{ fontWeight: 800, lineHeight: 1.3 }}>Message, Media & Link</Typography>
                    <Typography sx={{ fontSize: '0.78rem', lineHeight: 1.3 }} color="text.secondary">Write the offer, attach an image or video, and add any site or form URL</Typography>
                  </Box>
                </Stack>
                <Stack spacing={2.25}>
                  <TextField
                    fullWidth
                    label="Title"
                    placeholder="e.g. Hi {{firstName}}, your {{destination}} trip is waiting!"
                    value={newCampaign.content?.web?.title || ''}
                    onChange={(e) => updateWebContent({ title: e.target.value })}
                    helperText="Tip: use {{firstName}} and {{destination}} to personalise for each traveler"
                  />
                  <TextField
                    fullWidth multiline rows={3}
                    label="Subtitle / promotional offer"
                    placeholder="Discover tailored travel deals and save 15% on your booking this week."
                    value={newCampaign.content?.web?.subtitle || ''}
                    onChange={(e) => updateWebContent({ subtitle: e.target.value })}
                  />

                  {/* Image & Video Upload / URL Section */}
                  <Paper variant="outlined" sx={{ p: 2, borderRadius: '16px', bgcolor: 'background.default' }}>
                    <Typography variant="caption" sx={{ fontWeight: 800, letterSpacing: '0.06em', color: 'text.secondary', display: 'block', mb: 1.5 }}>
                      CAMPAIGN MEDIA (IMAGE & VIDEO)
                    </Typography>
                    <Stack spacing={2}>
                      {/* Image Upload */}
                      <Box>
                        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25} alignItems={{ sm: 'center' }}>
                          <Button
                            variant="outlined"
                            component="label"
                            startIcon={uploadingMediaType === 'IMAGE' ? <CircularProgress size={16} /> : <ImageIcon />}
                            disabled={uploadingMediaType !== null}
                            sx={{ flexShrink: 0, fontWeight: 700, height: 40 }}
                          >
                            {uploadingMediaType === 'IMAGE' ? 'Uploading…' : 'Upload Image'}
                            <input type="file" hidden accept="image/jpeg,image/png,image/webp,image/gif" onChange={(e) => handleMediaFileUpload(e, 'IMAGE')} />
                          </Button>
                          <TextField
                            fullWidth
                            size="small"
                            label="Image URL (auto-filled on upload or paste link)"
                            placeholder="https://..."
                            value={newCampaign.content?.web?.imageUrl || ''}
                            onChange={(e) => updateWebContent({ imageUrl: e.target.value })}
                          />
                          {newCampaign.content?.web?.imageUrl && (
                            <Tooltip title="Remove image">
                              <IconButton size="small" color="error" onClick={() => updateWebContent({ imageUrl: '' })}>
                                <Close fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                        </Stack>
                        {newCampaign.content?.web?.imageUrl && (
                          <Box sx={{ mt: 1.25, borderRadius: '12px', overflow: 'hidden', border: '1px solid', borderColor: 'divider', maxHeight: 160, display: 'inline-block' }}>
                            <Box component="img" src={newCampaign.content.web.imageUrl} alt="Campaign banner preview" sx={{ display: 'block', maxHeight: 160, maxWidth: '100%', objectFit: 'cover' }} />
                          </Box>
                        )}
                      </Box>

                      {/* Video Upload */}
                      <Box>
                        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25} alignItems={{ sm: 'center' }}>
                          <Button
                            variant="outlined"
                            color="secondary"
                            component="label"
                            startIcon={uploadingMediaType === 'VIDEO' ? <CircularProgress size={16} /> : <Videocam />}
                            disabled={uploadingMediaType !== null}
                            sx={{ flexShrink: 0, fontWeight: 700, height: 40 }}
                          >
                            {uploadingMediaType === 'VIDEO' ? 'Uploading…' : 'Upload Video'}
                            <input type="file" hidden accept="video/mp4,video/webm,video/quicktime,video/ogg" onChange={(e) => handleMediaFileUpload(e, 'VIDEO')} />
                          </Button>
                          <TextField
                            fullWidth
                            size="small"
                            label="Video URL (MP4/WebM/MOV — auto-filled on upload or paste link)"
                            placeholder="https://..."
                            value={newCampaign.content?.web?.videoUrl || ''}
                            onChange={(e) => updateWebContent({ videoUrl: e.target.value })}
                          />
                          {newCampaign.content?.web?.videoUrl && (
                            <Tooltip title="Remove video">
                              <IconButton size="small" color="error" onClick={() => updateWebContent({ videoUrl: '' })}>
                                <Close fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                        </Stack>
                        {newCampaign.content?.web?.videoUrl && (
                          <Box sx={{ mt: 1.25, borderRadius: '12px', overflow: 'hidden', border: '1px solid', borderColor: 'divider', maxWidth: 320 }}>
                            <Box component="video" src={newCampaign.content.web.videoUrl} controls muted playsInline sx={{ display: 'block', width: '100%', maxHeight: 180, bgcolor: '#000' }} />
                          </Box>
                        )}
                      </Box>
                    </Stack>
                  </Paper>

                  {/* External Shareable URL (Website / Google Form / Survey / Landing Page) */}
                  <TextField
                    fullWidth
                    label="Shareable Link / External URL (Website, Google Form, Survey, etc.)"
                    placeholder="https://forms.gle/... or https://your-site.com/promo"
                    value={newCampaign.content?.web?.externalUrl || ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      const prevExt = newCampaign.content?.web?.externalUrl || '';
                      const prevCta = newCampaign.content?.web?.ctaLink || '';
                      const shouldSyncCta = !prevCta || prevCta === '/itinerary/create' || prevCta === prevExt;
                      updateWebContent(shouldSyncCta ? { externalUrl: val, ctaLink: val || '/itinerary/create' } : { externalUrl: val });
                    }}
                    helperText="Paste any external site, Google Form, Typeform, or booking page URL to share in this campaign"
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <LinkIcon fontSize="small" color="primary" />
                        </InputAdornment>
                      ),
                      endAdornment: newCampaign.content?.web?.externalUrl?.trim() ? (
                        <InputAdornment position="end">
                          <Tooltip title="Open link in new tab">
                            <IconButton
                              size="small"
                              component="a"
                              href={newCampaign.content.web.externalUrl.startsWith('http') ? newCampaign.content.web.externalUrl : `https://${newCampaign.content.web.externalUrl}`}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <OpenInNew fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </InputAdornment>
                      ) : undefined,
                    }}
                  />

                  <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 1fr' }, gap: 2 }}>
                    <TextField
                      fullWidth
                      label="Button text"
                      value={newCampaign.content?.web?.ctaText ?? ''}
                      placeholder="Explore Deals"
                      onChange={(e) => updateWebContent({ ctaText: e.target.value })}
                    />
                    <TextField
                      fullWidth
                      label="Button link (URL or app route)"
                      value={newCampaign.content?.web?.ctaLink ?? ''}
                      placeholder="https://... or /itinerary/create"
                      onChange={(e) => updateWebContent({ ctaLink: e.target.value })}
                    />
                    <TextField
                      fullWidth
                      label="Coupon code (optional)"
                      value={newCampaign.content?.web?.couponCode ?? ''}
                      placeholder="e.g. EUROPE15"
                      onChange={(e) => updateWebContent({ couponCode: e.target.value })}
                    />
                  </Box>
                </Stack>
              </Box>
            </Stack>

            {/* ───── Right: sticky forecast + live preview ───── */}
            <Box sx={{ position: { lg: 'sticky' }, top: { lg: 28 }, alignSelf: 'start' }}>
              <Stack spacing={2.5}>
                <Box sx={{ p: 2.5, borderRadius: '20px', color: '#fff', background: 'linear-gradient(135deg, #7C3AED 0%, #6366F1 100%)', boxShadow: '0 18px 36px -18px rgba(124,58,237,.8)' }}>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1, opacity: 0.9 }}>
                    <AutoAwesome sx={{ fontSize: 18 }} />
                    <Typography sx={{ fontWeight: 700, fontSize: '0.8rem', letterSpacing: '0.06em', color: '#fff' }}>AUDIENCE FORECAST</Typography>
                  </Stack>
                  <Typography sx={{ fontWeight: 800, fontSize: '2.3rem', lineHeight: 1.1, letterSpacing: '-0.02em', color: '#fff' }}>
                    {estimatingAudience ? <CircularProgress size={26} sx={{ color: '#fff' }} /> : `~${(audienceEstimate?.estimatedAudienceSize || 0).toLocaleString()}`}
                  </Typography>
                  <Typography sx={{ fontSize: '0.85rem', opacity: 0.9, mt: 0.5, color: '#fff' }}>
                    {audienceEstimate?.percentageOfTotal || 0}% of {(audienceEstimate?.totalUsers ?? 0).toLocaleString()} total users
                  </Typography>
                  <LinearProgress variant="determinate" value={Math.min(100, Number(audienceEstimate?.percentageOfTotal) || 0)} sx={{ mt: 1.5, height: 6, borderRadius: 4, bgcolor: 'rgba(255,255,255,.25)', '& .MuiLinearProgress-bar': { bgcolor: '#fff', borderRadius: 4 } }} />
                  <Typography sx={{ fontSize: '0.78rem', opacity: 0.85, mt: 1.5, lineHeight: 1.4, color: '#fff' }}>
                    {newCampaign.audienceScope === 'MASS_SEGMENT_AUDIENCE' && 'Delivering across all active travelers registered on the platform.'}
                    {newCampaign.audienceScope === 'DYNAMIC_SEGMENT' && 'Users matched dynamically against your behavioral & travel-intent rules.'}
                    {newCampaign.audienceScope === 'MULTI_USER_BATCH' && `Targeting a custom list of ${newCampaign.targetUserIds?.length || 0} designated users.`}
                    {newCampaign.audienceScope === 'INDIVIDUAL_APP_USER' && '1-to-1 personal campaign delivered only to the selected user.'}
                    {newCampaign.audienceScope === 'B2B_ENTERPRISE_ACCOUNT' && 'Delivered to corporate traveler accounts and partner travel desks.'}
                  </Typography>
                </Box>

                <Box sx={{ borderRadius: '20px', overflow: 'hidden', border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
                  <Box sx={{ px: 2, py: 1.25, borderBottom: '1px solid', borderColor: 'divider' }}>
                    <Typography sx={{ fontWeight: 800, fontSize: '0.8rem', letterSpacing: '0.06em', color: 'text.secondary' }}>LIVE PREVIEW</Typography>
                  </Box>
                  <Box sx={{ p: 2 }}>
                    <Box sx={{ borderRadius: '16px', overflow: 'hidden', boxShadow: '0 14px 30px -14px rgba(0,0,0,.35)' }}>
                      {newCampaign.content?.web?.videoUrl ? (
                        <Box component="video" src={newCampaign.content.web.videoUrl} controls muted playsInline sx={{ display: 'block', width: '100%', height: 150, objectFit: 'cover', bgcolor: '#000' }} />
                      ) : newCampaign.content?.web?.imageUrl ? (
                        <Box component="img" src={newCampaign.content.web.imageUrl} alt="Campaign preview" sx={{ display: 'block', width: '100%', height: 140, objectFit: 'cover' }} />
                      ) : (
                        <Box sx={{ position: 'relative', height: 92, background: 'linear-gradient(135deg, #8B5CF6, #6366F1)' }}>
                          <TravelHeroArt sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.9 }} />
                        </Box>
                      )}
                      <Box sx={{ p: 2, bgcolor: 'background.default' }}>
                        <Typography sx={{ fontWeight: 800, fontSize: '1rem', lineHeight: 1.3, wordBreak: 'break-word' }}>
                          {(newCampaign.content?.web?.title || 'Your campaign title appears here').replace(/{{\s*firstName\s*}}/g, 'Alex').replace(/{{\s*destination\s*}}/g, 'Tokyo')}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75, wordBreak: 'break-word' }}>
                          {(newCampaign.content?.web?.subtitle || 'Your subtitle or offer appears here.').replace(/{{\s*firstName\s*}}/g, 'Alex').replace(/{{\s*destination\s*}}/g, 'Tokyo')}
                        </Typography>
                        <Box sx={{ mt: 1.75, display: 'inline-block', px: 2.25, py: 0.9, borderRadius: '10px', color: '#fff', fontWeight: 700, fontSize: '0.85rem', background: 'linear-gradient(135deg, #8B5CF6, #7C3AED)' }}>
                          {newCampaign.content?.web?.ctaText || 'Explore Deals'}
                        </Box>
                        {(newCampaign.content?.web?.externalUrl || (newCampaign.content?.web?.ctaLink && newCampaign.content.web.ctaLink.startsWith('http'))) && (
                          <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mt: 1.25 }}>
                            <LinkIcon sx={{ fontSize: 14, color: 'primary.main', flexShrink: 0 }} />
                            <Typography variant="caption" color="primary.main" noWrap sx={{ fontWeight: 600 }}>
                              {newCampaign.content?.web?.externalUrl || newCampaign.content?.web?.ctaLink}
                            </Typography>
                          </Stack>
                        )}
                      </Box>
                    </Box>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1.5 }}>
                      Sample values ("Alex", "Tokyo") are shown for personalisation tokens.
                    </Typography>
                  </Box>
                </Box>
              </Stack>
            </Box>
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 3.5, py: 2, flexShrink: 0, bgcolor: 'background.paper', borderTop: '1px solid', borderColor: 'divider', justifyContent: 'space-between' }}>
          <Typography variant="caption" color="text.secondary">
            {uploadingMediaType
              ? `Uploading ${uploadingMediaType.toLowerCase()}… please wait before saving.`
              : editingCampaignId
                ? 'Changes are saved directly to this campaign without changing its lifecycle status.'
                : (newCampaign.name?.trim() ? 'Saved as a draft — you can submit it for approval afterwards.' : 'Give your campaign a name to save it.')}
          </Typography>
          <Stack direction="row" spacing={1.5}>
            <Button onClick={handleCloseCampaignDialog} disabled={savingCampaign || uploadingMediaType !== null} sx={{ fontWeight: 700 }}>Cancel</Button>
            <Button variant="contained" size="large" onClick={handleSaveCampaign} disabled={!newCampaign.name?.trim() || savingCampaign || uploadingMediaType !== null} sx={{ px: 3.5, fontWeight: 800 }}>
              {savingCampaign ? 'Saving…' : (editingCampaignId ? 'Save changes' : 'Save campaign draft')}
            </Button>
          </Stack>
        </DialogActions>
      </Dialog>

      {/* Single Campaign Delete Confirm Dialog */}
      <ConfirmDialog
        open={Boolean(deleteCampaignDialog)}
        title="Permanently Delete Campaign?"
        message={deleteCampaignDialog ? `Are you sure you want to permanently delete campaign "${deleteCampaignDialog.name}"? All associated targeting parameters and metrics will be erased.` : ''}
        confirmText="Delete Campaign"
        onConfirm={handleDeleteCampaign}
        onClose={() => setDeleteCampaignDialog(null)}
      />

      {/* Bulk Delete Campaigns Confirm Dialog */}
      <ConfirmDialog
        open={bulkDeleteCampaignsOpen}
        title="Permanently Delete Selected Campaigns?"
        message={`Are you sure you want to permanently delete ${selectedCampaignIds.length} selected campaigns? This action cannot be undone.`}
        confirmText={`Delete ${selectedCampaignIds.length} Campaigns`}
        onConfirm={handleBulkDeleteCampaigns}
        onClose={() => setBulkDeleteCampaignsOpen(false)}
      />

      {/* Clear All Campaigns Danger Confirm Dialog */}
      <DangerConfirmDialog
        open={clearAllCampaignsOpen}
        title="Purge All Marketing Campaigns?"
        message={`Are you sure you want to permanently delete all ${campaigns.length} campaigns across the entire platform? All active broadcasts, drafts, and metrics will be wiped.`}
        expectedWord="DELETE"
        confirmText="Purge All Campaigns"
        onConfirm={handleClearAllCampaigns}
        onClose={() => setClearAllCampaignsOpen(false)}
      />
    </Box>
  );
};
