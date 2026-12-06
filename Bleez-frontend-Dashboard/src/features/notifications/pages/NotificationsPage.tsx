import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Box, Button, Chip, CircularProgress, IconButton, InputAdornment, Stack, TextField, ToggleButton, ToggleButtonGroup,
  Tooltip, Typography, keyframes,
} from '@mui/material';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import MarkEmailReadIcon from '@mui/icons-material/MarkEmailRead';
import RefreshIcon from '@mui/icons-material/Refresh';
import CampaignIcon from '@mui/icons-material/Campaign';
import SearchIcon from '@mui/icons-material/Search';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import ScheduleIcon from '@mui/icons-material/Schedule';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import SendIcon from '@mui/icons-material/Send';
import UndoIcon from '@mui/icons-material/Undo';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import MessageOutlinedIcon from '@mui/icons-material/MessageOutlined';
import LocalOfferOutlinedIcon from '@mui/icons-material/LocalOfferOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import TouchAppOutlinedIcon from '@mui/icons-material/TouchAppOutlined';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import { useNavigate } from 'react-router-dom';
import { useSnackbar } from 'notistack';

import { PageHeader } from '@/components/PageHeader';
import { GlassCard } from '@/components/GlassCard';
import { EmptyState } from '@/components/EmptyState';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { DangerConfirmDialog } from '@/components/DangerConfirmDialog';
import { apiClient } from '@/services/apiClient';
import { adminNotificationService, AdminNotificationItem } from '../services/adminNotification.service';
import { promotionalOfferService, PromotionalOfferItem } from '../services/promotionalOffer.service';
import { SendNotificationModal } from '../components/SendNotificationModal';
import { ShareOfferModal } from '../components/ShareOfferModal';

type Kind = 'IN_APP' | 'OFFER' | 'CAMPAIGN' | 'SMTP_SOS' | 'ADVISORY';
type Filter = 'ALL' | Kind;

interface Dispatch {
  id: string;
  kind: Kind;
  title: string;
  subtitle?: string;
  message?: string;
  recipients: number;
  readCount?: number;
  clickCount?: number;
  acknowledgedCount?: number;
  displayMode?: string;
  contacts: any[];
  location?: string | null;
  createdAt?: string | null;
  status?: string;
  rawAdminNotif?: AdminNotificationItem;
  rawOffer?: PromotionalOfferItem;
}

const KIND: Record<Kind, { label: string; color: string; grad: string; icon: React.ReactElement }> = {
  IN_APP: { label: 'In-App Message', color: '#0EA5E9', grad: 'linear-gradient(135deg,#0EA5E9,#6366F1)', icon: <MessageOutlinedIcon /> },
  OFFER: { label: 'Offer', color: '#10B981', grad: 'linear-gradient(135deg,#10B981,#0D9488)', icon: <LocalOfferOutlinedIcon /> },
  CAMPAIGN: { label: 'Campaign', color: '#7C3AED', grad: 'linear-gradient(135deg,#7C3AED,#6366F1)', icon: <CampaignIcon /> },
  SMTP_SOS: { label: 'Emergency SOS', color: '#EF4444', grad: 'linear-gradient(135deg,#EF4444,#F97316)', icon: <MarkEmailReadIcon /> },
  ADVISORY: { label: 'Travel advisory', color: '#F59E0B', grad: 'linear-gradient(135deg,#F59E0B,#FBBF24)', icon: <WarningAmberIcon /> },
};

const fadeUp = keyframes`from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}`;

const timeAgo = (iso?: string | null) => {
  if (!iso) return '';
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 86400 * 30) return `${Math.floor(s / 86400)} d ago`;
  return new Date(iso).toLocaleDateString();
};

const dayLabel = (iso?: string | null) => {
  if (!iso) return 'Undated';
  const d = new Date(iso);
  const start = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((start(new Date()) - start(d)) / 86400000);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  if (diff < 7) return 'This week';
  return d.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
};

export const NotificationsPage: React.FC = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState<Dispatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Filter>('ALL');
  const [query, setQuery] = useState('');
  const { enqueueSnackbar } = useSnackbar();
  const [deleteDialogItem, setDeleteDialogItem] = useState<Dispatch | null>(null);
  const [clearAllOpen, setClearAllOpen] = useState(false);
  const [sendModalOpen, setSendModalOpen] = useState(false);
  const [offerModalOpen, setOfferModalOpen] = useState(false);
  const [editingOffer, setEditingOffer] = useState<PromotionalOfferItem | null>(null);

  const handleDeleteItem = async () => {
    if (!deleteDialogItem) return;
    try {
      if (deleteDialogItem.kind === 'IN_APP') {
        await adminNotificationService.delete(deleteDialogItem.id);
      } else if (deleteDialogItem.kind === 'OFFER') {
        await promotionalOfferService.delete(deleteDialogItem.id);
      } else if (deleteDialogItem.kind === 'SMTP_SOS') {
        await apiClient.delete(`/emergency/panic-events/${deleteDialogItem.id}`);
      } else {
        await apiClient.delete(`/intelligence/notifications/${deleteDialogItem.id}`);
      }
      enqueueSnackbar('Dispatch record deleted successfully.', { variant: 'success' });
      setItems((prev) => prev.filter((d) => !(d.id === deleteDialogItem.id && d.kind === deleteDialogItem.kind)));
      setDeleteDialogItem(null);
    } catch (e: any) {
      enqueueSnackbar(e?.response?.data?.message || 'Failed to delete dispatch log', { variant: 'error' });
    }
  };

  const handleRecallOffer = async (id: string) => {
    try {
      await promotionalOfferService.recall(id);
      enqueueSnackbar('Offer recalled from users’ devices.', { variant: 'info' });
      load();
    } catch (e: any) {
      enqueueSnackbar(e?.response?.data?.error || 'Failed to recall offer', { variant: 'error' });
    }
  };

  const handlePublishOfferNow = async (id: string) => {
    try {
      const pub = await promotionalOfferService.publishNow(id);
      enqueueSnackbar(`Offer published to ${pub.deliveredCount} traveler(s).`, { variant: 'success' });
      load();
    } catch (e: any) {
      enqueueSnackbar(e?.response?.data?.error || 'Failed to publish offer', { variant: 'error' });
    }
  };

  const handleRecallInApp = async (id: string) => {
    try {
      await adminNotificationService.recall(id);
      enqueueSnackbar('Notification recalled from users’ inboxes.', { variant: 'info' });
      load();
    } catch (e: any) {
      enqueueSnackbar(e?.response?.data?.error || 'Failed to recall notification', { variant: 'error' });
    }
  };

  const handleSendScheduledNow = async (id: string) => {
    try {
      const sent = await adminNotificationService.sendNow(id);
      enqueueSnackbar(`Sent immediately to ${sent.deliveredCount} user(s).`, { variant: 'success' });
      load();
    } catch (e: any) {
      enqueueSnackbar(e?.response?.data?.error || 'Failed to send notification', { variant: 'error' });
    }
  };

  const handleClearAll = async () => {
    try {
      await Promise.allSettled([
        apiClient.delete('/emergency/panic-events/all'),
        apiClient.delete('/intelligence/notifications/all'),
      ]);
      enqueueSnackbar('All dispatch and notification logs cleared.', { variant: 'success' });
      setItems([]);
      setClearAllOpen(false);
    } catch (e: any) {
      enqueueSnackbar(e?.response?.data?.message || 'Failed to clear notifications', { variant: 'error' });
    }
  };

  const formatTargetSummary = (n: AdminNotificationItem) => {
    if (n.targetType === 'ALL') return 'All users';
    if (n.targetType === 'USERS') return `${n.targetUserIds?.length || 0} specific user(s)`;
    const parts: string[] = [];
    if (n.segmentFilters?.countries?.length) parts.push(`Country: ${n.segmentFilters.countries.join(', ')}`);
    if (n.segmentFilters?.currentLocations?.length) parts.push(`Located in: ${n.segmentFilters.currentLocations.join(', ')}`);
    if (n.segmentFilters?.subscriptionPlans?.length) parts.push(`Plan: ${n.segmentFilters.subscriptionPlans.join(', ')}`);
    return parts.length ? parts.join(' · ') : 'Filtered segment';
  };

  const formatOfferTargetSummary = (o: PromotionalOfferItem) => {
    if (o.targetType === 'ALL') return 'All travelers';
    if (o.targetType === 'USERS') return `${o.targetUserIds?.length || 0} specific user(s)`;
    const parts: string[] = [];
    if (o.segmentFilters?.tripDestinations?.length) parts.push(`Trip to: ${o.segmentFilters.tripDestinations.join(', ')}`);
    if (o.segmentFilters?.countries?.length) parts.push(`Country: ${o.segmentFilters.countries.join(', ')}`);
    if (o.segmentFilters?.currentLocations?.length) parts.push(`Located in: ${o.segmentFilters.currentLocations.join(', ')}`);
    if (o.segmentFilters?.subscriptionPlans?.length) parts.push(`Plan: ${o.segmentFilters.subscriptionPlans.join(', ')}`);
    return parts.length ? parts.join(' · ') : 'Filtered segment';
  };

  const load = useCallback(() => {
    setLoading(true);
    Promise.allSettled([
      adminNotificationService.list(),
      promotionalOfferService.list(),
      apiClient.get('/emergency/panic-events'),
      apiClient.get('/alerts/all'),
      apiClient.get('/admin/campaigns'),
    ])
      .then(([inAppRes, offersRes, panicRes, alertsRes, campaignsRes]) => {
        const inApp: Dispatch[] =
          inAppRes.status === 'fulfilled' && Array.isArray(inAppRes.value)
            ? inAppRes.value.map((n) => ({
                id: n.id,
                kind: 'IN_APP' as Kind,
                title: n.title,
                subtitle: `${n.category.replace(/_/g, ' ')} · ${n.priority} · ${n.displayMode === 'MODAL' ? 'Popup Modal' : n.displayMode === 'BANNER' ? 'Top Banner' : 'Notification Bell'}`,
                message: n.message,
                recipients: n.status === 'SENT' ? n.deliveredCount : n.targetCount,
                readCount: n.readCount,
                acknowledgedCount: n.acknowledgedCount,
                displayMode: n.displayMode,
                contacts: [],
                location: formatTargetSummary(n),
                createdAt: n.sentAt || n.scheduledAt || n.createdAt,
                status: n.status,
                rawAdminNotif: n,
              }))
            : [];

        const offers: Dispatch[] =
          offersRes.status === 'fulfilled' && Array.isArray(offersRes.value)
            ? offersRes.value.map((o) => ({
                id: o.id,
                kind: 'OFFER' as Kind,
                title: o.title,
                subtitle: [o.discountBadge, o.partnerName, o.destination, o.offerType.replace(/_/g, ' ')].filter(Boolean).join(' · '),
                message: o.description,
                recipients: o.status === 'ACTIVE' || o.status === 'EXPIRED' ? o.deliveredCount : o.targetCount,
                readCount: o.readCount,
                clickCount: o.clickCount,
                contacts: [],
                location: formatOfferTargetSummary(o),
                createdAt: o.publishedAt || o.createdAt,
                status: o.status,
                rawOffer: o,
              }))
            : [];

        const sos: Dispatch[] =
          panicRes.status === 'fulfilled' && Array.isArray(panicRes.value.data)
            ? panicRes.value.data.map((ev: any) => ({
                id: String(ev.id),
                kind: 'SMTP_SOS' as Kind,
                title: `SOS from ${ev.senderName || 'Traveler'}`,
                subtitle: ev.senderEmail || '',
                message: ev.note || 'Emergency assistance signal dispatched to trusted contacts.',
                recipients: Number(ev.recipientCount ?? 0),
                contacts: ev.emergencyContacts || [],
                location: ev.locationLabel || (ev.latitude != null && ev.longitude != null ? `${ev.latitude}, ${ev.longitude}` : null),
                createdAt: ev.createdAt,
              }))
            : [];

        const advisories: Dispatch[] =
          alertsRes.status === 'fulfilled'
            ? (Array.isArray(alertsRes.value.data) ? alertsRes.value.data : alertsRes.value.data?.alerts || []).map((a: any, i: number) => ({
                id: String(a.id || `alert-${i}`),
                kind: 'ADVISORY' as Kind,
                title: a.title || a.type || 'Travel advisory',
                subtitle: a.country || '',
                message: a.description || a.message || '',
                recipients: 0,
                contacts: [],
                location: a.country || null,
                createdAt: a.timestamp || a.createdAt || null,
              }))
            : [];

        const campaigns: Dispatch[] =
          campaignsRes.status === 'fulfilled' && Array.isArray(campaignsRes.value.data)
            ? campaignsRes.value.data.map((c: any) => ({
                id: String(c.id),
                kind: 'CAMPAIGN' as Kind,
                title: c.name || 'Untitled campaign',
                subtitle: `${String(c.audienceScope || 'ALL_USERS').replace(/_/g, ' ').toLowerCase()} · priority ${c.priority ?? 8}/10`,
                message: c.objective || (c.messageTemplate ? `“${c.messageTemplate}”` : 'Campaign announcement for travellers.'),
                recipients: Number(c.metrics?.deliveredCount ?? c.metrics?.delivered_count ?? c.targetEstimate ?? 0),
                contacts: [],
                location: c.targetCountries?.length ? c.targetCountries.join(', ') : 'Global',
                createdAt: c.createdAt || c.updatedAt,
                status: c.status,
              }))
            : [];

        setItems(
          [...inApp, ...offers, ...sos, ...campaigns, ...advisories].sort(
            (a, b) => (b.createdAt ? new Date(b.createdAt).getTime() : 0) - (a.createdAt ? new Date(a.createdAt).getTime() : 0)
          )
        );
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const count = (k: Kind) => items.filter((i) => i.kind === k).length;
  const delivered = items.filter((i) => i.kind === 'CAMPAIGN' || i.kind === 'IN_APP' || i.kind === 'OFFER').reduce((n, i) => n + i.recipients, 0);

  const kpis = [
    { label: 'All notifications', value: items.length, color: '#6366F1', icon: <NotificationsActiveIcon />, f: 'ALL' as Filter },
    { label: 'In-App Messages', value: count('IN_APP'), color: KIND.IN_APP.color, icon: KIND.IN_APP.icon, f: 'IN_APP' as Filter },
    { label: 'Offers', value: count('OFFER'), color: KIND.OFFER.color, icon: KIND.OFFER.icon, f: 'OFFER' as Filter },
    { label: 'Campaigns', value: count('CAMPAIGN'), color: KIND.CAMPAIGN.color, icon: KIND.CAMPAIGN.icon, f: 'CAMPAIGN' as Filter },
    { label: 'Emergency SOS', value: count('SMTP_SOS'), color: KIND.SMTP_SOS.color, icon: KIND.SMTP_SOS.icon, f: 'SMTP_SOS' as Filter },
    { label: 'Advisories', value: count('ADVISORY'), color: KIND.ADVISORY.color, icon: KIND.ADVISORY.icon, f: 'ADVISORY' as Filter },
  ];

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((i) => (filter === 'ALL' || i.kind === filter) && (!q || [i.title, i.subtitle, i.message, i.location].some((v) => (v || '').toLowerCase().includes(q))));
  }, [items, filter, query]);

  const groups = useMemo(() => {
    const m = new Map<string, Dispatch[]>();
    shown.forEach((i) => { const k = dayLabel(i.createdAt); m.set(k, [...(m.get(k) || []), i]); });
    return Array.from(m.entries());
  }, [shown]);

  return (
    <Box>
      <PageHeader
        title="Notification Center"
        subtitle="Send targeted in-app messages, share time-bound offers & packages, and monitor campaigns, SOS & advisories."
        breadcrumbs={[{ label: 'Notification Center' }]}
        action={
          <Stack direction="row" spacing={1.25} flexWrap="wrap" useFlexGap>
            <Button
              variant="contained"
              startIcon={<LocalOfferOutlinedIcon />}
              onClick={() => { setEditingOffer(null); setOfferModalOpen(true); }}
              sx={{ fontWeight: 700, background: 'linear-gradient(135deg,#10B981,#0D9488)' }}
            >
              Share Offer
            </Button>
            <Button
              variant="contained"
              startIcon={<SendIcon />}
              onClick={() => setSendModalOpen(true)}
              sx={{ fontWeight: 700, background: 'linear-gradient(135deg,#6366F1,#8B5CF6)' }}
            >
              Send In-App Message
            </Button>
            <Button variant="outlined" startIcon={<CampaignIcon />} onClick={() => navigate('/campaigns')} sx={{ fontWeight: 700 }}>Open campaigns</Button>
            <Button variant="outlined" startIcon={<RefreshIcon />} onClick={load} disabled={loading} sx={{ fontWeight: 700 }}>Refresh</Button>
            <Button variant="contained" color="error" startIcon={<DeleteForeverIcon />} onClick={() => setClearAllOpen(true)} disabled={items.length === 0} sx={{ fontWeight: 700 }}>Purge All Logs</Button>
          </Stack>
        }
      />

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(3, 1fr)', lg: 'repeat(6, 1fr)' }, gap: 2, mb: 3 }}>
        {kpis.map((k, i) => {
          const on = filter === k.f && k.f !== 'ALL';
          return (
            <GlassCard
              key={k.label}
              onClick={() => setFilter(k.f)}
              sx={{
                p: 2, height: 112, cursor: 'pointer', position: 'relative', overflow: 'hidden',
                display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
                animation: `${fadeUp} .5s ${i * 0.07}s ease-out both`,
                borderColor: on ? k.color : undefined,
                '&::before': { content: '""', position: 'absolute', left: 0, top: 0, bottom: 0, width: 4, background: k.color },
                '&:hover': { transform: 'translateY(-4px)', borderColor: k.color },
              }}
            >
              <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', pt: 0.5 }}>{k.label}</Typography>
                <Box sx={{ width: 36, height: 36, borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', background: `linear-gradient(135deg, ${k.color}, ${k.color}bb)`, '& svg': { fontSize: 20 } }}>{k.icon}</Box>
              </Stack>
              <Typography sx={{ fontWeight: 800, fontSize: '1.8rem', lineHeight: 1, letterSpacing: '-0.02em' }}>{loading ? '…' : k.value.toLocaleString()}</Typography>
            </GlassCard>
          );
        })}
      </Box>

      <GlassCard sx={{ p: 2.5, animation: `${fadeUp} .6s .3s ease-out both` }}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} alignItems={{ md: 'center' }} sx={{ mb: 2.5 }}>
          <TextField
            size="small" placeholder="Search title, message or location…" value={query} onChange={(e) => setQuery(e.target.value)}
            sx={{ width: { xs: '100%', md: 320 } }}
            InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }}
          />
          <ToggleButtonGroup size="small" exclusive value={filter} onChange={(_e: React.MouseEvent<HTMLElement>, v: Filter | null) => v && setFilter(v)} color="primary">
            <ToggleButton value="ALL" sx={{ px: 2, fontWeight: 700 }}>All</ToggleButton>
            <ToggleButton value="IN_APP" sx={{ px: 2, fontWeight: 700 }}>In-App</ToggleButton>
            <ToggleButton value="OFFER" sx={{ px: 2, fontWeight: 700 }}>Offers</ToggleButton>
            <ToggleButton value="CAMPAIGN" sx={{ px: 2, fontWeight: 700 }}>Campaigns</ToggleButton>
            <ToggleButton value="SMTP_SOS" sx={{ px: 2, fontWeight: 700 }}>SOS</ToggleButton>
            <ToggleButton value="ADVISORY" sx={{ px: 2, fontWeight: 700 }}>Advisories</ToggleButton>
          </ToggleButtonGroup>
          <Box sx={{ flexGrow: 1 }} />
          <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
            {shown.length} shown{delivered > 0 ? ` · ${delivered.toLocaleString()} campaign deliveries` : ''}
          </Typography>
        </Stack>

        {loading && items.length === 0 ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}><CircularProgress /></Box>
        ) : shown.length === 0 ? (
          <EmptyState
            title={filter === 'OFFER' ? 'No offers created yet' : 'Nothing here yet'}
            description={
              filter === 'OFFER'
                ? 'Click "Share Offer" to publish partner hotel tie-ups, discounts, or travel packages with an auto-expiry timeline.'
                : items.length
                ? 'No notification matches the current filter.'
                : 'Campaign broadcasts, offers, SOS dispatches and advisories will stream here.'
            }
          />
        ) : filter === 'OFFER' ? (
          /* Campaign-style 3-column Offer Card Grid */
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)', xl: 'repeat(3, 1fr)' }, gap: 2.5 }}>
            {shown.map((item) => {
              const o = item.rawOffer;
              if (!o) return null;
              const statusColor =
                o.status === 'ACTIVE'
                  ? '#10B981'
                  : o.status === 'SCHEDULED'
                  ? '#0EA5E9'
                  : o.status === 'EXPIRED'
                  ? '#64748B'
                  : o.status === 'RECALLED'
                  ? '#EF4444'
                  : '#F59E0B';

              return (
                <Box
                  key={o.id}
                  sx={{
                    borderRadius: '18px',
                    border: '1px solid',
                    borderColor: 'divider',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    bgcolor: 'background.paper',
                    transition: 'all .2s',
                    '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 14px 32px rgba(15,23,42,0.09)', borderColor: '#10B981' },
                  }}
                >
                  {/* Card Banner */}
                  <Box
                    sx={{
                      height: 120,
                      position: 'relative',
                      background: o.imageUrl ? undefined : 'linear-gradient(135deg, #10B981 0%, #0D9488 60%, #0EA5E9 100%)',
                      p: 1.5,
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                    }}
                  >
                    {o.imageUrl && (
                      <Box component="img" src={o.imageUrl} alt={o.title} sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
                    )}
                    <Stack direction="row" spacing={0.75} sx={{ position: 'relative', zIndex: 1 }}>
                      {o.discountBadge && (
                        <Chip size="small" label={o.discountBadge} sx={{ bgcolor: '#10B981', color: '#fff', fontWeight: 800, fontSize: '0.72rem' }} />
                      )}
                      {o.destination && (
                        <Chip size="small" label={o.destination} sx={{ bgcolor: 'rgba(15,23,42,0.72)', color: '#fff', fontWeight: 700, fontSize: '0.7rem' }} />
                      )}
                    </Stack>
                    <Chip
                      size="small"
                      label={o.status}
                      sx={{ position: 'relative', zIndex: 1, bgcolor: `${statusColor}`, color: '#fff', fontWeight: 800, fontSize: '0.68rem' }}
                    />
                  </Box>

                  {/* Card Body */}
                  <Box sx={{ p: 2, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1}>
                      <Box sx={{ minWidth: 0 }}>
                        {o.partnerName && (
                          <Typography variant="caption" sx={{ color: '#059669', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                            {o.partnerName}
                          </Typography>
                        )}
                        <Typography sx={{ fontWeight: 800, fontSize: '1.02rem', lineHeight: 1.3 }}>{o.title}</Typography>
                      </Box>
                      <Stack direction="row" spacing={0.25} sx={{ flexShrink: 0 }}>
                        <Tooltip title="Edit Offer">
                          <IconButton size="small" color="primary" onClick={() => { setEditingOffer(o); setOfferModalOpen(true); }}>
                            <EditOutlinedIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        {(o.status === 'DRAFT' || o.status === 'SCHEDULED') && (
                          <Tooltip title="Publish Now">
                            <IconButton size="small" color="success" onClick={() => handlePublishOfferNow(o.id)}>
                              <PlayArrowIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        )}
                        {o.status === 'ACTIVE' && (
                          <Tooltip title="Recall from Users' Devices">
                            <IconButton size="small" color="warning" onClick={() => handleRecallOffer(o.id)}>
                              <UndoIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        )}
                        <Tooltip title="Delete Offer">
                          <IconButton size="small" color="error" onClick={() => setDeleteDialogItem(item)}>
                            <DeleteOutlineIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    </Stack>

                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {o.description}
                    </Typography>

                    {o.packageHighlights.length > 0 && (
                      <Stack spacing={0.4} sx={{ mt: 1.25 }}>
                        {o.packageHighlights.slice(0, 3).map((h, idx) => (
                          <Stack key={idx} direction="row" spacing={0.6} alignItems="center">
                            <CheckCircleOutlineIcon sx={{ fontSize: 14, color: '#10B981' }} />
                            <Typography variant="caption" sx={{ fontWeight: 600 }}>{h}</Typography>
                          </Stack>
                        ))}
                      </Stack>
                    )}

                    <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mt: 1.25 }}>
                      <Chip size="small" variant="outlined" label={o.offerType.replace(/_/g, ' ')} sx={{ fontSize: '0.68rem', fontWeight: 700 }} />
                      {o.promoCode && (
                        <Chip size="small" label={`CODE: ${o.promoCode.toUpperCase()}`} sx={{ fontSize: '0.68rem', fontWeight: 800, fontFamily: 'monospace', bgcolor: 'rgba(16,185,129,0.12)', color: '#059669' }} />
                      )}
                    </Stack>

                    <Box sx={{ flexGrow: 1 }} />

                    {/* Target & Validity Timeline */}
                    <Stack spacing={0.5} sx={{ mt: 1.5, pt: 1.25, borderTop: '1px solid', borderColor: 'divider', color: 'text.secondary' }}>
                      <Stack direction="row" spacing={0.5} alignItems="center">
                        <PlaceOutlinedIcon sx={{ fontSize: 14 }} />
                        <Typography variant="caption" noWrap sx={{ fontWeight: 600 }}>{item.location}</Typography>
                      </Stack>
                      {o.validUntil && (
                        <Stack direction="row" spacing={0.5} alignItems="center">
                          <ScheduleIcon sx={{ fontSize: 14 }} />
                          <Typography variant="caption" sx={{ fontWeight: 600 }}>
                            Auto-expires: {new Date(o.validUntil).toLocaleString()}
                          </Typography>
                        </Stack>
                      )}
                    </Stack>

                    {/* Metrics Footer */}
                    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1, mt: 1.5, pt: 1.25, borderTop: '1px solid', borderColor: 'divider', textAlign: 'center' }}>
                      <Box>
                        <Typography sx={{ fontWeight: 800, fontSize: '0.95rem' }}>{(o.status === 'ACTIVE' || o.status === 'EXPIRED' ? o.deliveredCount : o.targetCount).toLocaleString()}</Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.66rem', fontWeight: 700 }}>
                          {o.status === 'ACTIVE' || o.status === 'EXPIRED' ? 'DELIVERED' : 'TARGET'}
                        </Typography>
                      </Box>
                      <Box>
                        <Typography sx={{ fontWeight: 800, fontSize: '0.95rem' }}>{o.readCount.toLocaleString()}</Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.66rem', fontWeight: 700 }}>READ</Typography>
                      </Box>
                      <Box>
                        <Stack direction="row" justifyContent="center" alignItems="center" spacing={0.25}>
                          <TouchAppOutlinedIcon sx={{ fontSize: 14, color: '#10B981' }} />
                          <Typography sx={{ fontWeight: 800, fontSize: '0.95rem', color: '#059669' }}>{o.clickCount.toLocaleString()}</Typography>
                        </Stack>
                        <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.66rem', fontWeight: 700 }}>CLICKS</Typography>
                      </Box>
                    </Box>
                  </Box>
                </Box>
              );
            })}
          </Box>
        ) : (
          <Stack spacing={3}>
            {groups.map(([day, list]) => (
              <Box key={day}>
                <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1.5 }}>
                  <Typography sx={{ fontWeight: 800, fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'text.secondary' }}>{day}</Typography>
                  <Box sx={{ flexGrow: 1, height: '1px', bgcolor: 'divider' }} />
                </Stack>
                <Stack spacing={1.5}>
                  {list.map((n) => {
                    const k = KIND[n.kind];
                    return (
                      <Box
                        key={`${n.kind}-${n.id}`}
                        onClick={n.kind === 'CAMPAIGN' ? () => navigate('/campaigns') : undefined}
                        sx={{
                          display: 'flex', gap: 2, p: 2, borderRadius: '14px', border: '1px solid', borderColor: 'divider',
                          borderLeft: `4px solid ${k.color}`, cursor: n.kind === 'CAMPAIGN' ? 'pointer' : 'default', transition: 'all .2s',
                          '&:hover': { transform: 'translateX(4px)', bgcolor: 'action.hover' },
                        }}
                      >
                        <Box sx={{ width: 44, height: 44, flexShrink: 0, borderRadius: '13px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', background: k.grad, boxShadow: `0 8px 18px -8px ${k.color}` }}>{k.icon}</Box>
                        <Box sx={{ minWidth: 0, flexGrow: 1 }}>
                          <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1}>
                            <Box sx={{ minWidth: 0 }}>
                              <Typography noWrap sx={{ fontWeight: 800, fontSize: '0.98rem', lineHeight: 1.3 }}>{n.title}</Typography>
                              {n.subtitle && <Typography noWrap variant="caption" color="text.secondary">{n.subtitle}</Typography>}
                            </Box>
                            <Chip
                              size="small"
                              label={(n.kind === 'CAMPAIGN' || n.kind === 'IN_APP') ? `${k.label}${n.status ? ` · ${n.status}` : ''}` : k.label}
                              sx={{ flexShrink: 0, height: 24, fontWeight: 800, fontSize: '0.68rem', color: k.color, bgcolor: `${k.color}1f`, border: `1px solid ${k.color}55` }}
                            />
                            {n.kind === 'IN_APP' && (n.status === 'DRAFT' || n.status === 'SCHEDULED') && (
                              <Tooltip title="Send Now">
                                <IconButton
                                  size="small"
                                  color="primary"
                                  onClick={(e) => { e.stopPropagation(); handleSendScheduledNow(n.id); }}
                                >
                                  <PlayArrowIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            )}
                            {n.kind === 'IN_APP' && n.status === 'SENT' && (
                              <Tooltip title="Recall from Users' Inboxes">
                                <IconButton
                                  size="small"
                                  color="warning"
                                  onClick={(e) => { e.stopPropagation(); handleRecallInApp(n.id); }}
                                >
                                  <UndoIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            )}
                            <Tooltip title="Delete Log">
                              <IconButton
                                size="small"
                                color="error"
                                aria-label="Delete Log"
                                onClick={(e) => { e.stopPropagation(); setDeleteDialogItem(n); }}
                              >
                                <DeleteOutlineIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </Stack>
                          {n.message && (
                            <Typography variant="body2" sx={{ mt: 0.75, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{n.message}</Typography>
                          )}
                          <Stack direction="row" flexWrap="wrap" useFlexGap spacing={2} sx={{ mt: 1.25, color: 'text.secondary' }}>
                            {n.location && (
                              <Stack direction="row" spacing={0.5} alignItems="center"><PlaceOutlinedIcon sx={{ fontSize: 15 }} /><Typography variant="caption" sx={{ fontWeight: 600 }}>{n.location}</Typography></Stack>
                            )}
                            {n.recipients > 0 && (
                              <Stack direction="row" spacing={0.5} alignItems="center"><GroupsOutlinedIcon sx={{ fontSize: 15 }} /><Typography variant="caption" sx={{ fontWeight: 600 }}>{n.recipients.toLocaleString()} {n.kind === 'SMTP_SOS' ? 'email(s) delivered' : n.status === 'SCHEDULED' || n.status === 'DRAFT' ? 'targeted' : 'delivered'}</Typography></Stack>
                            )}
                            {n.kind === 'IN_APP' && n.status === 'SENT' && (
                              <Stack direction="row" spacing={0.5} alignItems="center">
                                <VisibilityOutlinedIcon sx={{ fontSize: 15 }} />
                                <Typography variant="caption" sx={{ fontWeight: 600 }}>
                                  {(n.readCount ?? 0).toLocaleString()} read ({n.recipients > 0 ? Math.round(((n.readCount ?? 0) / n.recipients) * 100) : 0}%)
                                </Typography>
                              </Stack>
                            )}
                            {n.createdAt && (
                              <Stack direction="row" spacing={0.5} alignItems="center" title={new Date(n.createdAt).toLocaleString()}><ScheduleIcon sx={{ fontSize: 15 }} /><Typography variant="caption" sx={{ fontWeight: 600 }}>{timeAgo(n.createdAt)}</Typography></Stack>
                            )}
                          </Stack>
                          {n.contacts.length > 0 && (
                            <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.75 }} noWrap>
                              To: {n.contacts.map((c: any) => c.name || c.email || c.phone).filter(Boolean).join(', ')}
                            </Typography>
                          )}
                        </Box>
                      </Box>
                    );
                  })}
                </Stack>
              </Box>
            ))}
          </Stack>
        )}
      </GlassCard>

      {/* Send In-App Notification Composer */}
      <SendNotificationModal
        open={sendModalOpen}
        onClose={() => setSendModalOpen(false)}
        onSent={load}
      />

      {/* Create / Edit Offer Modal */}
      <ShareOfferModal
        open={offerModalOpen}
        editingOffer={editingOffer}
        onClose={() => { setOfferModalOpen(false); setEditingOffer(null); }}
        onSaved={load}
      />

      {/* Delete Single Confirm */}
      <ConfirmDialog
        open={Boolean(deleteDialogItem)}
        title="Delete Notification Log?"
        message={deleteDialogItem ? `Are you sure you want to delete dispatch record "${deleteDialogItem.title}"?` : ''}
        confirmText="Delete Log"
        onConfirm={handleDeleteItem}
        onClose={() => setDeleteDialogItem(null)}
      />

      {/* Clear All Logs Danger Confirm */}
      <DangerConfirmDialog
        open={clearAllOpen}
        title="Purge All Notification Dispatches?"
        message={`Are you sure you want to permanently clear all ${items.length} notification and emergency dispatch records across the platform?`}
        expectedWord="DELETE"
        confirmText="Purge All Dispatches"
        onConfirm={handleClearAll}
        onClose={() => setClearAllOpen(false)}
      />
    </Box>
  );
};
