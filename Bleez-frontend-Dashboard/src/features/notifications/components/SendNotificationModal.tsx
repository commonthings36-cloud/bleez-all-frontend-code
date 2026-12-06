import React, { useEffect, useState } from 'react';
import {
  Autocomplete,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  Divider,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Switch,
  FormControlLabel,
  TextField,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import SendIcon from '@mui/icons-material/Send';
import ScheduleSendIcon from '@mui/icons-material/ScheduleSend';
import DraftsOutlinedIcon from '@mui/icons-material/DraftsOutlined';
import PublicIcon from '@mui/icons-material/Public';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import FilterAltOutlinedIcon from '@mui/icons-material/FilterAltOutlined';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import { useSnackbar } from 'notistack';

import {
  adminNotificationService,
  AudiencePreview,
  DisplayMode,
  FilterOptions,
  NotificationCategory,
  NotificationPriority,
  TargetType,
  UserSearchItem,
} from '../services/adminNotification.service';

interface Props {
  open: boolean;
  onClose: () => void;
  onSent: () => void;
}

const TARGET_CARDS: Array<{ value: TargetType; title: string; subtitle: string; icon: React.ReactElement }> = [
  { value: 'ALL', title: 'All Users', subtitle: 'Every active app user', icon: <PublicIcon /> },
  { value: 'USERS', title: 'Specific Users', subtitle: 'Pick 1 or more users', icon: <PersonOutlineIcon /> },
  { value: 'SEGMENT', title: 'Filtered Segment', subtitle: 'Country, live location & plan', icon: <FilterAltOutlinedIcon /> },
];

const PRIORITY_COLOR: Record<NotificationPriority, string> = {
  LOW: '#64748B',
  NORMAL: '#6366F1',
  HIGH: '#F59E0B',
  URGENT: '#EF4444',
};

export const SendNotificationModal: React.FC<Props> = ({ open, onClose, onSent }) => {
  const { enqueueSnackbar } = useSnackbar();

  const [targetType, setTargetType] = useState<TargetType>('ALL');
  const [selectedUsers, setSelectedUsers] = useState<UserSearchItem[]>([]);
  const [userOptions, setUserOptions] = useState<UserSearchItem[]>([]);
  const [userSearchText, setUserSearchText] = useState('');
  const [searchingUsers, setSearchingUsers] = useState(false);

  const [filterOptions, setFilterOptions] = useState<FilterOptions>({
    countries: [],
    currentLocations: [],
    subscriptionPlans: ['FREE'],
  });
  const [countries, setCountries] = useState<string[]>([]);
  const [currentLocations, setCurrentLocations] = useState<string[]>([]);
  const [subscriptionPlans, setSubscriptionPlans] = useState<string[]>([]);

  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [category, setCategory] = useState<NotificationCategory>('ANNOUNCEMENT');
  const [priority, setPriority] = useState<NotificationPriority>('NORMAL');
  const [displayMode, setDisplayMode] = useState<DisplayMode>('INBOX_ONLY');
  const [imageUrl, setImageUrl] = useState('');
  const [actionText, setActionText] = useState('');
  const [actionUrl, setActionUrl] = useState('');

  const [isScheduled, setIsScheduled] = useState(false);
  const [scheduledAt, setScheduledAt] = useState('');
  const [expiresAt, setExpiresAt] = useState('');

  const [uploadingImage, setUploadingImage] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [preview, setPreview] = useState<AudiencePreview | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);

  useEffect(() => {
    if (!open) return;
    adminNotificationService
      .getFilterOptions()
      .then(setFilterOptions)
      .catch(() => {});
    adminNotificationService
      .searchUsers('')
      .then(setUserOptions)
      .catch(() => {});
  }, [open]);

  useEffect(() => {
    if (!open || targetType !== 'USERS') return;
    const timer = setTimeout(() => {
      setSearchingUsers(true);
      adminNotificationService
        .searchUsers(userSearchText)
        .then(setUserOptions)
        .catch(() => {})
        .finally(() => setSearchingUsers(false));
    }, 250);
    return () => clearTimeout(timer);
  }, [open, targetType, userSearchText]);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => {
      setLoadingPreview(true);
      adminNotificationService
        .previewAudience({
          targetType,
          targetUserIds: selectedUsers.map((u) => u.id),
          segmentFilters:
            targetType === 'SEGMENT'
              ? { countries, currentLocations, subscriptionPlans }
              : undefined,
        })
        .then(setPreview)
        .catch(() => setPreview(null))
        .finally(() => setLoadingPreview(false));
    }, 250);
    return () => clearTimeout(timer);
  }, [open, targetType, selectedUsers, countries, currentLocations, subscriptionPlans]);

  const resetForm = () => {
    setTargetType('ALL');
    setSelectedUsers([]);
    setCountries([]);
    setCurrentLocations([]);
    setSubscriptionPlans([]);
    setTitle('');
    setMessage('');
    setCategory('ANNOUNCEMENT');
    setPriority('NORMAL');
    setDisplayMode('INBOX_ONLY');
    setImageUrl('');
    setActionText('');
    setActionUrl('');
    setIsScheduled(false);
    setScheduledAt('');
    setExpiresAt('');
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const url = await adminNotificationService.uploadImage(file);
      if (url) {
        setImageUrl(url);
        enqueueSnackbar('Image uploaded', { variant: 'success' });
      }
    } catch (err: any) {
      enqueueSnackbar(err?.response?.data?.error || 'Image upload failed', { variant: 'error' });
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (saveAsDraft: boolean) => {
    if (!title.trim() || !message.trim()) {
      enqueueSnackbar('Title and message are required', { variant: 'warning' });
      return;
    }
    if (targetType === 'USERS' && selectedUsers.length === 0) {
      enqueueSnackbar('Please select at least one user', { variant: 'warning' });
      return;
    }
    if (!saveAsDraft && isScheduled && !scheduledAt) {
      enqueueSnackbar('Please choose a schedule date & time', { variant: 'warning' });
      return;
    }

    setSubmitting(true);
    try {
      const res = await adminNotificationService.create({
        title: title.trim(),
        message: message.trim(),
        category,
        priority,
        displayMode,
        imageUrl: imageUrl.trim() || undefined,
        actionText: actionText.trim() || undefined,
        actionUrl: actionUrl.trim() || undefined,
        targetType,
        targetUserIds: targetType === 'USERS' ? selectedUsers.map((u) => u.id) : undefined,
        segmentFilters:
          targetType === 'SEGMENT'
            ? { countries, currentLocations, subscriptionPlans }
            : undefined,
        saveAsDraft,
        scheduledAt: !saveAsDraft && isScheduled && scheduledAt ? `${scheduledAt}:00` : null,
        expiresAt: expiresAt ? `${expiresAt}:00` : null,
      });

      const msg = saveAsDraft
        ? 'Notification saved as draft'
        : res.status === 'SCHEDULED'
        ? `Scheduled for ${res.targetCount} user(s)`
        : `Sent in-app notification to ${res.deliveredCount} user(s)`;
      enqueueSnackbar(msg, { variant: 'success' });
      resetForm();
      onSent();
      onClose();
    } catch (err: any) {
      enqueueSnackbar(err?.response?.data?.error || 'Failed to send notification', { variant: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  const previewTitle = (title || 'Your notification title appears here').replace(/\{\{firstName\}\}|\{\{first_name\}\}|\{\{name\}\}/g, 'Alex');
  const previewMessage = (message || 'Write a concise in-app message for your travelers.').replace(/\{\{firstName\}\}|\{\{first_name\}\}|\{\{name\}\}/g, 'Alex');

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth PaperProps={{ sx: { borderRadius: '20px', overflow: 'hidden' } }}>
      {/* Gradient Header */}
      <Box
        sx={{
          px: 3,
          py: 2.25,
          background: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 60%, #7C3AED 100%)',
          color: '#fff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Box sx={{ width: 40, height: 40, borderRadius: '12px', bgcolor: 'rgba(255,255,255,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <NotificationsActiveIcon />
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 800, lineHeight: 1.2 }}>
              Send In-App Notification
            </Typography>
            <Typography variant="caption" sx={{ opacity: 0.9 }}>
              Deliver announcements, updates, banners, or popups directly inside the Bleez app.
            </Typography>
          </Box>
        </Stack>
        <IconButton onClick={onClose} sx={{ color: '#fff' }}>
          <CloseIcon />
        </IconButton>
      </Box>

      <DialogContent sx={{ p: 3, bgcolor: 'background.default' }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1.55fr 1fr' }, gap: 3, alignItems: 'start' }}>
          {/* Left Form */}
          <Stack spacing={2.5}>
            {/* Step 1: Audience */}
            <Box sx={{ p: 2.5, borderRadius: '16px', bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider' }}>
              <Typography sx={{ fontWeight: 800, mb: 1.5 }}>1. Target Audience</Typography>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' }, gap: 1.25, mb: 2 }}>
                {TARGET_CARDS.map((card) => {
                  const active = targetType === card.value;
                  return (
                    <Box
                      key={card.value}
                      onClick={() => setTargetType(card.value)}
                      sx={{
                        p: 1.5,
                        borderRadius: '12px',
                        cursor: 'pointer',
                        border: '1.5px solid',
                        borderColor: active ? 'primary.main' : 'divider',
                        bgcolor: active ? 'rgba(99, 102, 241, 0.08)' : 'transparent',
                        transition: 'all .15s',
                      }}
                    >
                      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5, color: active ? 'primary.main' : 'text.secondary' }}>
                        {card.icon}
                        <Typography sx={{ fontWeight: 700, fontSize: '0.88rem', color: 'text.primary' }}>{card.title}</Typography>
                      </Stack>
                      <Typography variant="caption" color="text.secondary">{card.subtitle}</Typography>
                    </Box>
                  );
                })}
              </Box>

              {targetType === 'USERS' && (
                <Autocomplete
                  multiple
                  options={userOptions}
                  loading={searchingUsers}
                  value={selectedUsers}
                  onChange={(_e, val) => setSelectedUsers(val)}
                  inputValue={userSearchText}
                  onInputChange={(_e, val) => setUserSearchText(val)}
                  isOptionEqualToValue={(opt, val) => opt.id === val.id}
                  getOptionLabel={(opt) => `${opt.name}${opt.email ? ` (${opt.email})` : ''}`}
                  renderOption={(props, option) => (
                    <li {...props} key={option.id}>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>{option.name}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {[option.email, option.country, option.currentLocation ? `Now in ${option.currentLocation}` : null, option.subscriptionPlan]
                            .filter(Boolean)
                            .join(' · ')}
                        </Typography>
                      </Box>
                    </li>
                  )}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      size="small"
                      label="Search & select users"
                      placeholder="Type name, email, or phone..."
                    />
                  )}
                />
              )}

              {targetType === 'SEGMENT' && (
                <Stack spacing={1.5}>
                  <Autocomplete
                    multiple
                    freeSolo
                    options={filterOptions.countries}
                    value={countries}
                    onChange={(_e, val) => setCountries(val)}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        size="small"
                        label="Country (User's Home / Profile Country)"
                        placeholder="e.g. India, United States, United Kingdom"
                      />
                    )}
                  />
                  <Autocomplete
                    multiple
                    freeSolo
                    options={filterOptions.currentLocations}
                    value={currentLocations}
                    onChange={(_e, val) => setCurrentLocations(val)}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        size="small"
                        label="Currently Located At (Live City / Country)"
                        placeholder="e.g. Paris, Dubai, Mumbai, Japan"
                      />
                    )}
                  />
                  <Autocomplete
                    multiple
                    freeSolo
                    options={filterOptions.subscriptionPlans}
                    value={subscriptionPlans}
                    onChange={(_e, val) => setSubscriptionPlans(val)}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        size="small"
                        label="Subscription Plan"
                        placeholder="e.g. FREE, PRO, EXPLORER, BUSINESS"
                      />
                    )}
                  />
                  <Typography variant="caption" color="text.secondary">
                    Leave a filter blank to include everyone for that attribute. Multiple filters combine with AND.
                  </Typography>
                </Stack>
              )}
            </Box>

            {/* Step 2: Content & Display Mode */}
            <Box sx={{ p: 2.5, borderRadius: '16px', bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider' }}>
              <Typography sx={{ fontWeight: 800, mb: 1.5 }}>2. Message, Display Mode & Media</Typography>
              <Stack spacing={2}>
                <TextField
                  label="Notification Title *"
                  size="small"
                  fullWidth
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  helperText="Tip: Use {{firstName}} to personalize for each traveler"
                />
                <TextField
                  label="Message *"
                  size="small"
                  fullWidth
                  multiline
                  minRows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />

                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' }, gap: 1.5 }}>
                  <FormControl size="small" fullWidth>
                    <InputLabel>Category</InputLabel>
                    <Select value={category} label="Category" onChange={(e) => setCategory(e.target.value as NotificationCategory)}>
                      <MenuItem value="ANNOUNCEMENT">Announcement</MenuItem>
                      <MenuItem value="SYSTEM_UPDATE">System Update</MenuItem>
                      <MenuItem value="SUPPORT">Support</MenuItem>
                      <MenuItem value="ACCOUNT">Account</MenuItem>
                      <MenuItem value="ALERT">Alert</MenuItem>
                    </Select>
                  </FormControl>

                  <FormControl size="small" fullWidth>
                    <InputLabel>Priority</InputLabel>
                    <Select value={priority} label="Priority" onChange={(e) => setPriority(e.target.value as NotificationPriority)}>
                      <MenuItem value="LOW">Low</MenuItem>
                      <MenuItem value="NORMAL">Normal</MenuItem>
                      <MenuItem value="HIGH">High</MenuItem>
                      <MenuItem value="URGENT">Urgent</MenuItem>
                    </Select>
                  </FormControl>

                  <FormControl size="small" fullWidth>
                    <InputLabel>In-App Display</InputLabel>
                    <Select value={displayMode} label="In-App Display" onChange={(e) => setDisplayMode(e.target.value as DisplayMode)}>
                      <MenuItem value="INBOX_ONLY">Notification Bell Only</MenuItem>
                      <MenuItem value="BANNER">Top In-App Banner + Bell</MenuItem>
                      <MenuItem value="MODAL">Popup Modal + Bell</MenuItem>
                    </Select>
                  </FormControl>
                </Box>

                {/* Optional Image Upload */}
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25} alignItems={{ sm: 'center' }}>
                  <Button
                    component="label"
                    variant="outlined"
                    size="small"
                    startIcon={uploadingImage ? <CircularProgress size={14} /> : <ImageOutlinedIcon />}
                    disabled={uploadingImage}
                    sx={{ flexShrink: 0, fontWeight: 700 }}
                  >
                    {uploadingImage ? 'Uploading…' : 'Upload Image'}
                    <input hidden type="file" accept="image/*" onChange={handleImageUpload} />
                  </Button>
                  <TextField
                    size="small"
                    fullWidth
                    label="Image URL (optional)"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                  />
                </Stack>

                {/* Optional Action Button */}
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1.6fr' }, gap: 1.5 }}>
                  <TextField
                    size="small"
                    label="Action Button Text (optional)"
                    placeholder="e.g. View Update"
                    value={actionText}
                    onChange={(e) => setActionText(e.target.value)}
                  />
                  <TextField
                    size="small"
                    label="Action Link / App Route (optional)"
                    placeholder="e.g. /trips or https://..."
                    value={actionUrl}
                    onChange={(e) => setActionUrl(e.target.value)}
                  />
                </Box>
              </Stack>
            </Box>

            {/* Step 3: Schedule & Expiry */}
            <Box sx={{ p: 2.5, borderRadius: '16px', bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider' }}>
              <Typography sx={{ fontWeight: 800, mb: 1 }}>3. Timing & Expiry</Typography>
              <FormControlLabel
                control={<Switch checked={isScheduled} onChange={(e) => setIsScheduled(e.target.checked)} />}
                label="Schedule for a future date & time"
              />
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.5, mt: 1 }}>
                {isScheduled && (
                  <TextField
                    size="small"
                    type="datetime-local"
                    label="Send At *"
                    InputLabelProps={{ shrink: true }}
                    value={scheduledAt}
                    onChange={(e) => setScheduledAt(e.target.value)}
                  />
                )}
                <TextField
                  size="small"
                  type="datetime-local"
                  label="Auto-Expire At (optional)"
                  InputLabelProps={{ shrink: true }}
                  value={expiresAt}
                  onChange={(e) => setExpiresAt(e.target.value)}
                  helperText="Hides banner/popup after this time"
                />
              </Box>
            </Box>
          </Stack>

          {/* Right Sticky Preview */}
          <Stack spacing={2.5} sx={{ position: { md: 'sticky' }, top: 0 }}>
            {/* Audience Forecast */}
            <Box
              sx={{
                p: 2.5,
                borderRadius: '16px',
                background: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)',
                color: '#fff',
              }}
            >
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.75 }}>
                <AutoAwesomeIcon fontSize="small" />
                <Typography variant="caption" sx={{ fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                  Audience Forecast
                </Typography>
              </Stack>
              <Typography sx={{ fontWeight: 800, fontSize: '2.1rem', lineHeight: 1.1 }}>
                {loadingPreview ? '…' : `~${(preview?.count ?? 0).toLocaleString()}`}
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.9, display: 'block', mb: 1.25 }}>
                {targetType === 'ALL'
                  ? 'All active app users will receive this in-app message.'
                  : targetType === 'USERS'
                  ? 'Selected specific users will receive this in-app message.'
                  : 'Users matching all selected country, location & subscription filters.'}
              </Typography>
              {preview && preview.sampleUsers.length > 0 && (
                <Stack direction="row" flexWrap="wrap" useFlexGap spacing={0.75}>
                  {preview.sampleUsers.slice(0, 5).map((u) => (
                    <Chip
                      key={u.id}
                      size="small"
                      label={u.name}
                      sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff', fontWeight: 600, fontSize: '0.72rem' }}
                    />
                  ))}
                  {preview.count > 5 && (
                    <Chip
                      size="small"
                      label={`+${preview.count - 5} more`}
                      sx={{ bgcolor: 'rgba(255,255,255,0.14)', color: '#fff', fontWeight: 700, fontSize: '0.72rem' }}
                    />
                  )}
                </Stack>
              )}
            </Box>

            {/* Live Mobile Preview */}
            <Box sx={{ p: 2.5, borderRadius: '16px', bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider' }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                <Typography variant="caption" sx={{ fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'text.secondary' }}>
                  Live App Preview
                </Typography>
                <Chip
                  size="small"
                  label={displayMode === 'MODAL' ? 'Popup Modal' : displayMode === 'BANNER' ? 'Top Banner' : 'Notification Bell'}
                  sx={{ fontWeight: 700, fontSize: '0.7rem' }}
                />
              </Stack>

              <Box
                sx={{
                  borderRadius: '14px',
                  border: '1px solid',
                  borderColor: 'divider',
                  overflow: 'hidden',
                  borderLeft: displayMode === 'BANNER' ? `4px solid ${PRIORITY_COLOR[priority]}` : undefined,
                  boxShadow: displayMode === 'MODAL' ? '0 14px 32px rgba(15, 23, 42, 0.14)' : 'none',
                }}
              >
                {imageUrl && (
                  <Box
                    component="img"
                    src={imageUrl}
                    alt="Preview"
                    sx={{ width: '100%', height: 130, objectFit: 'cover', display: 'block' }}
                  />
                )}
                <Box sx={{ p: 2 }}>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.75 }}>
                    <Chip
                      size="small"
                      label={category.replace(/_/g, ' ')}
                      sx={{
                        height: 20,
                        fontSize: '0.65rem',
                        fontWeight: 800,
                        bgcolor: `${PRIORITY_COLOR[priority]}1f`,
                        color: PRIORITY_COLOR[priority],
                      }}
                    />
                    <Typography variant="caption" color="text.secondary">just now</Typography>
                  </Stack>
                  <Typography sx={{ fontWeight: 800, fontSize: '0.95rem', mb: 0.5 }}>{previewTitle}</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'pre-line' }}>
                    {previewMessage}
                  </Typography>
                  {(actionText || displayMode === 'MODAL') && (
                    <Stack direction="row" spacing={1} sx={{ mt: 1.5 }}>
                      {actionText && (
                        <Button size="small" variant="contained" sx={{ fontWeight: 700, borderRadius: '8px' }}>
                          {actionText}
                        </Button>
                      )}
                      {displayMode === 'MODAL' && (
                        <Button size="small" variant="text" color="inherit">
                          Dismiss
                        </Button>
                      )}
                    </Stack>
                  )}
                </Box>
              </Box>
            </Box>
          </Stack>
        </Box>
      </DialogContent>

      <Divider />
      <DialogActions sx={{ px: 3, py: 2, justifyContent: 'space-between' }}>
        <Button onClick={onClose} color="inherit" disabled={submitting}>
          Cancel
        </Button>
        <Stack direction="row" spacing={1.25}>
          <Button
            variant="outlined"
            startIcon={<DraftsOutlinedIcon />}
            disabled={submitting}
            onClick={() => handleSubmit(true)}
            sx={{ fontWeight: 700 }}
          >
            Save Draft
          </Button>
          <Button
            variant="contained"
            startIcon={
              submitting ? (
                <CircularProgress size={16} color="inherit" />
              ) : isScheduled ? (
                <ScheduleSendIcon />
              ) : (
                <SendIcon />
              )
            }
            disabled={submitting}
            onClick={() => handleSubmit(false)}
            sx={{ fontWeight: 700, px: 2.5 }}
          >
            {isScheduled ? 'Schedule Notification' : 'Send Now'}
          </Button>
        </Stack>
      </DialogActions>
    </Dialog>
  );
};
