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
  TextField,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import LocalOfferOutlinedIcon from '@mui/icons-material/LocalOfferOutlined';
import PublicIcon from '@mui/icons-material/Public';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import FilterAltOutlinedIcon from '@mui/icons-material/FilterAltOutlined';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';
import AddIcon from '@mui/icons-material/Add';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import ScheduleIcon from '@mui/icons-material/Schedule';
import DraftsOutlinedIcon from '@mui/icons-material/DraftsOutlined';
import SendIcon from '@mui/icons-material/Send';
import SaveIcon from '@mui/icons-material/Save';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import { useSnackbar } from 'notistack';

import {
  adminNotificationService,
  TargetType,
  UserSearchItem,
} from '../services/adminNotification.service';
import {
  DiscountType,
  OfferAudiencePreview,
  OfferFilterOptions,
  OfferType,
  PromotionalOfferItem,
  promotionalOfferService,
} from '../services/promotionalOffer.service';

interface Props {
  open: boolean;
  editingOffer?: PromotionalOfferItem | null;
  onClose: () => void;
  onSaved: () => void;
}

const TARGET_CARDS: Array<{ value: TargetType; title: string; subtitle: string; icon: React.ReactElement }> = [
  { value: 'ALL', title: 'All Users', subtitle: 'Every active traveler', icon: <PublicIcon /> },
  { value: 'USERS', title: 'Specific Users', subtitle: 'Pick individual users', icon: <PersonOutlineIcon /> },
  { value: 'SEGMENT', title: 'Filtered Segment', subtitle: 'Country, location, plan & trip', icon: <FilterAltOutlinedIcon /> },
];

const toLocalInputValue = (iso?: string | null) => {
  if (!iso) return '';
  return iso.slice(0, 16);
};

export const ShareOfferModal: React.FC<Props> = ({ open, editingOffer, onClose, onSaved }) => {
  const { enqueueSnackbar } = useSnackbar();
  const isEditing = Boolean(editingOffer);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [offerType, setOfferType] = useState<OfferType>('HOTEL_DEAL');
  const [partnerName, setPartnerName] = useState('');
  const [destination, setDestination] = useState('');
  const [discountType, setDiscountType] = useState<DiscountType>('PERCENTAGE');
  const [discountValue, setDiscountValue] = useState<string>('');
  const [currency, setCurrency] = useState('USD');
  const [discountBadge, setDiscountBadge] = useState('');
  const [promoCode, setPromoCode] = useState('');
  const [highlightInput, setHighlightInput] = useState('');
  const [packageHighlights, setPackageHighlights] = useState<string[]>([]);
  const [termsAndConditions, setTermsAndConditions] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [ctaText, setCtaText] = useState('View Offer');
  const [ctaUrl, setCtaUrl] = useState('');
  const [validFrom, setValidFrom] = useState('');
  const [validUntil, setValidUntil] = useState('');

  const [targetType, setTargetType] = useState<TargetType>('ALL');
  const [selectedUsers, setSelectedUsers] = useState<UserSearchItem[]>([]);
  const [userOptions, setUserOptions] = useState<UserSearchItem[]>([]);
  const [userSearchText, setUserSearchText] = useState('');
  const [searchingUsers, setSearchingUsers] = useState(false);

  const [filterOptions, setFilterOptions] = useState<OfferFilterOptions>({
    countries: [],
    currentLocations: [],
    subscriptionPlans: ['FREE'],
    tripDestinations: [],
  });
  const [countries, setCountries] = useState<string[]>([]);
  const [currentLocations, setCurrentLocations] = useState<string[]>([]);
  const [subscriptionPlans, setSubscriptionPlans] = useState<string[]>([]);
  const [tripDestinations, setTripDestinations] = useState<string[]>([]);

  const [uploadingImage, setUploadingImage] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [preview, setPreview] = useState<OfferAudiencePreview | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);

  useEffect(() => {
    if (!open) return;
    promotionalOfferService.getFilterOptions().then(setFilterOptions).catch(() => {});
    adminNotificationService.searchUsers('').then(setUserOptions).catch(() => {});

    if (editingOffer) {
      setTitle(editingOffer.title || '');
      setDescription(editingOffer.description || '');
      setOfferType(editingOffer.offerType || 'PACKAGE');
      setPartnerName(editingOffer.partnerName || '');
      setDestination(editingOffer.destination || '');
      setDiscountType(editingOffer.discountType || 'PERCENTAGE');
      setDiscountValue(editingOffer.discountValue != null ? String(editingOffer.discountValue) : '');
      setCurrency(editingOffer.currency || 'USD');
      setDiscountBadge(editingOffer.discountBadge || '');
      setPromoCode(editingOffer.promoCode || '');
      setPackageHighlights(editingOffer.packageHighlights || []);
      setTermsAndConditions(editingOffer.termsAndConditions || '');
      setImageUrl(editingOffer.imageUrl || '');
      setCtaText(editingOffer.ctaText || 'View Offer');
      setCtaUrl(editingOffer.ctaUrl || '');
      setValidFrom(toLocalInputValue(editingOffer.validFrom));
      setValidUntil(toLocalInputValue(editingOffer.validUntil));
      setTargetType(editingOffer.targetType || 'ALL');
      setCountries(editingOffer.segmentFilters?.countries || []);
      setCurrentLocations(editingOffer.segmentFilters?.currentLocations || []);
      setSubscriptionPlans(editingOffer.segmentFilters?.subscriptionPlans || []);
      setTripDestinations(editingOffer.segmentFilters?.tripDestinations || []);
      setSelectedUsers([]);
    } else {
      setTitle('');
      setDescription('');
      setOfferType('HOTEL_DEAL');
      setPartnerName('');
      setDestination('');
      setDiscountType('PERCENTAGE');
      setDiscountValue('');
      setCurrency('USD');
      setDiscountBadge('');
      setPromoCode('');
      setPackageHighlights([]);
      setTermsAndConditions('');
      setImageUrl('');
      setCtaText('View Offer');
      setCtaUrl('');
      setValidFrom('');
      // Default expiry: +7 days from now
      const def = new Date(Date.now() + 7 * 86400000);
      setValidUntil(new Date(def.getTime() - def.getTimezoneOffset() * 60000).toISOString().slice(0, 16));
      setTargetType('ALL');
      setSelectedUsers([]);
      setCountries([]);
      setCurrentLocations([]);
      setSubscriptionPlans([]);
      setTripDestinations([]);
    }
  }, [open, editingOffer]);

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
      promotionalOfferService
        .previewAudience({
          targetType,
          targetUserIds: selectedUsers.map((u) => u.id),
          segmentFilters:
            targetType === 'SEGMENT'
              ? { countries, currentLocations, subscriptionPlans, tripDestinations }
              : undefined,
        })
        .then(setPreview)
        .catch(() => setPreview(null))
        .finally(() => setLoadingPreview(false));
    }, 250);
    return () => clearTimeout(timer);
  }, [open, targetType, selectedUsers, countries, currentLocations, subscriptionPlans, tripDestinations]);

  const handleAddHighlight = () => {
    const trimmed = highlightInput.trim();
    if (!trimmed) return;
    setPackageHighlights((prev) => [...prev, trimmed]);
    setHighlightInput('');
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const url = await promotionalOfferService.uploadImage(file);
      if (url) {
        setImageUrl(url);
        enqueueSnackbar('Offer image uploaded', { variant: 'success' });
      }
    } catch (err: any) {
      enqueueSnackbar(err?.response?.data?.error || 'Image upload failed', { variant: 'error' });
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (saveAsDraft: boolean) => {
    if (!title.trim() || !description.trim()) {
      enqueueSnackbar('Offer title and description are required', { variant: 'warning' });
      return;
    }
    if (!validUntil) {
      enqueueSnackbar('Validity end date/time (Valid Until) is required', { variant: 'warning' });
      return;
    }
    if (targetType === 'USERS' && selectedUsers.length === 0 && !(isEditing && editingOffer?.targetUserIds?.length)) {
      enqueueSnackbar('Please select at least one user', { variant: 'warning' });
      return;
    }

    const payload = {
      title: title.trim(),
      description: description.trim(),
      offerType,
      partnerName: partnerName.trim() || undefined,
      destination: destination.trim() || undefined,
      discountType,
      discountValue: discountValue ? Number(discountValue) : null,
      currency: currency.trim() || 'USD',
      discountBadge: discountBadge.trim() || undefined,
      promoCode: promoCode.trim() || undefined,
      packageHighlights,
      termsAndConditions: termsAndConditions.trim() || undefined,
      imageUrl: imageUrl.trim() || undefined,
      ctaText: ctaText.trim() || 'View Offer',
      ctaUrl: ctaUrl.trim() || undefined,
      validFrom: validFrom ? `${validFrom}:00` : null,
      validUntil: `${validUntil}:00`,
      targetType,
      targetUserIds:
        targetType === 'USERS'
          ? selectedUsers.length > 0
            ? selectedUsers.map((u) => u.id)
            : editingOffer?.targetUserIds || []
          : undefined,
      segmentFilters:
        targetType === 'SEGMENT'
          ? { countries, currentLocations, subscriptionPlans, tripDestinations }
          : undefined,
      saveAsDraft,
    };

    setSubmitting(true);
    try {
      if (isEditing && editingOffer) {
        await promotionalOfferService.update(editingOffer.id, payload);
        enqueueSnackbar('Offer updated successfully', { variant: 'success' });
      } else {
        const res = await promotionalOfferService.create(payload);
        const msg = saveAsDraft
          ? 'Offer saved as draft'
          : res.status === 'SCHEDULED'
          ? `Offer scheduled for ${res.targetCount} traveler(s)`
          : `Offer shared to ${res.deliveredCount} traveler(s)`;
        enqueueSnackbar(msg, { variant: 'success' });
      }
      onSaved();
      onClose();
    } catch (err: any) {
      enqueueSnackbar(err?.response?.data?.error || 'Failed to save offer', { variant: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  const computedBadge =
    discountBadge.trim() ||
    (discountValue
      ? discountType === 'PERCENTAGE'
        ? `${discountValue}% OFF`
        : discountType === 'FLAT_AMOUNT'
        ? `FLAT ${currency} ${discountValue} OFF`
        : discountType === 'PACKAGE_PRICE'
        ? `${currency} ${discountValue} PACKAGE`
        : discountValue
      : '');

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth PaperProps={{ sx: { borderRadius: '20px', overflow: 'hidden' } }}>
      <Box
        sx={{
          px: 3,
          py: 2.25,
          background: 'linear-gradient(135deg, #10B981 0%, #059669 55%, #0D9488 100%)',
          color: '#fff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Box sx={{ width: 40, height: 40, borderRadius: '12px', bgcolor: 'rgba(255,255,255,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <LocalOfferOutlinedIcon />
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 800, lineHeight: 1.2 }}>
              {isEditing ? 'Edit Offer' : 'Create & Share Offer'}
            </Typography>
            <Typography variant="caption" sx={{ opacity: 0.92 }}>
              Share hotel tie-ups, discounts & packages. Offers auto-disappear from users’ phones after the validity timeline.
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
            {/* 1. Offer Details */}
            <Box sx={{ p: 2.5, borderRadius: '16px', bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider' }}>
              <Typography sx={{ fontWeight: 800, mb: 1.5 }}>1. Offer & Package Details</Typography>
              <Stack spacing={1.75}>
                <TextField
                  label="Offer Title *"
                  size="small"
                  fullWidth
                  placeholder="e.g. Exclusive Partner Hotel Discount Package"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  helperText="Supports {{firstName}} personalization"
                />
                <TextField
                  label="Offer Description *"
                  size="small"
                  fullWidth
                  multiline
                  minRows={2}
                  placeholder="Describe the discount, tie-up, or package benefits..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />

                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' }, gap: 1.5 }}>
                  <FormControl size="small" fullWidth>
                    <InputLabel>Offer Type</InputLabel>
                    <Select value={offerType} label="Offer Type" onChange={(e) => setOfferType(e.target.value as OfferType)}>
                      <MenuItem value="HOTEL_DEAL">Hotel Deal / Tie-Up</MenuItem>
                      <MenuItem value="PACKAGE">Travel Package</MenuItem>
                      <MenuItem value="DISCOUNT">General Discount</MenuItem>
                      <MenuItem value="PARTNER_TIEUP">Partner Tie-Up</MenuItem>
                      <MenuItem value="FLIGHT_DEAL">Flight Deal</MenuItem>
                      <MenuItem value="DINING_DEAL">Dining Deal</MenuItem>
                      <MenuItem value="EXPERIENCE_DEAL">Experience Deal</MenuItem>
                    </Select>
                  </FormControl>
                  <TextField size="small" label="Partner Name (optional)" value={partnerName} onChange={(e) => setPartnerName(e.target.value)} />
                  <TextField size="small" label="Destination (optional)" placeholder="e.g. Malaysia, Dubai" value={destination} onChange={(e) => setDestination(e.target.value)} />
                </Box>

                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1.2fr 1fr 0.8fr 1.2fr' }, gap: 1.25 }}>
                  <FormControl size="small" fullWidth>
                    <InputLabel>Discount Type</InputLabel>
                    <Select value={discountType} label="Discount Type" onChange={(e) => setDiscountType(e.target.value as DiscountType)}>
                      <MenuItem value="PERCENTAGE">% Off</MenuItem>
                      <MenuItem value="FLAT_AMOUNT">Flat Amount Off</MenuItem>
                      <MenuItem value="PACKAGE_PRICE">Package Price</MenuItem>
                      <MenuItem value="CUSTOM">Custom Badge</MenuItem>
                    </Select>
                  </FormControl>
                  <TextField
                    size="small"
                    type="number"
                    label="Value"
                    placeholder="e.g. 25"
                    value={discountValue}
                    onChange={(e) => setDiscountValue(e.target.value)}
                  />
                  <TextField size="small" label="Currency" value={currency} onChange={(e) => setCurrency(e.target.value)} />
                  <TextField
                    size="small"
                    label="Custom Badge (optional)"
                    placeholder="Auto if empty"
                    value={discountBadge}
                    onChange={(e) => setDiscountBadge(e.target.value)}
                  />
                </Box>

                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 1.4fr' }, gap: 1.25 }}>
                  <TextField size="small" label="Promo Code (optional)" placeholder="e.g. STAY25" value={promoCode} onChange={(e) => setPromoCode(e.target.value)} />
                  <TextField size="small" label="Button Text" value={ctaText} onChange={(e) => setCtaText(e.target.value)} />
                  <TextField size="small" label="Offer Link / URL (optional)" placeholder="https://... or /route" value={ctaUrl} onChange={(e) => setCtaUrl(e.target.value)} />
                </Box>

                {/* Dynamic Package Highlights */}
                <Box>
                  <Stack direction="row" spacing={1}>
                    <TextField
                      size="small"
                      fullWidth
                      label="Package Highlights (press Add to include bullet points)"
                      placeholder="e.g. Valid across 4 partner hotels"
                      value={highlightInput}
                      onChange={(e) => setHighlightInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddHighlight();
                        }
                      }}
                    />
                    <Button variant="outlined" startIcon={<AddIcon />} onClick={handleAddHighlight} sx={{ flexShrink: 0, fontWeight: 700 }}>
                      Add
                    </Button>
                  </Stack>
                  {packageHighlights.length > 0 && (
                    <Stack direction="row" flexWrap="wrap" useFlexGap spacing={0.75} sx={{ mt: 1 }}>
                      {packageHighlights.map((h, idx) => (
                        <Chip
                          key={`${h}-${idx}`}
                          size="small"
                          label={h}
                          onDelete={() => setPackageHighlights((prev) => prev.filter((_, i) => i !== idx))}
                        />
                      ))}
                    </Stack>
                  )}
                </Box>

                {/* Image Upload */}
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25} alignItems={{ sm: 'center' }}>
                  <Button
                    component="label"
                    variant="outlined"
                    size="small"
                    startIcon={uploadingImage ? <CircularProgress size={14} /> : <ImageOutlinedIcon />}
                    disabled={uploadingImage}
                    sx={{ flexShrink: 0, fontWeight: 700 }}
                  >
                    {uploadingImage ? 'Uploading…' : 'Upload Offer Banner'}
                    <input hidden type="file" accept="image/*" onChange={handleImageUpload} />
                  </Button>
                  <TextField size="small" fullWidth label="Banner Image URL (optional)" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} />
                </Stack>

                <TextField
                  size="small"
                  fullWidth
                  label="Terms & Conditions (optional)"
                  value={termsAndConditions}
                  onChange={(e) => setTermsAndConditions(e.target.value)}
                />
              </Stack>
            </Box>

            {/* 2. Validity Timeline */}
            <Box sx={{ p: 2.5, borderRadius: '16px', bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider' }}>
              <Typography sx={{ fontWeight: 800, mb: 0.5 }}>2. Offer Timeline (Auto-Disappears After Expiry)</Typography>
              <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 1.5 }}>
                Users cannot delete offers manually. Once the Valid Until time passes, this offer automatically disappears from every user’s device.
              </Typography>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.5 }}>
                <TextField
                  size="small"
                  type="datetime-local"
                  label="Valid From (optional — leave blank for Now)"
                  InputLabelProps={{ shrink: true }}
                  value={validFrom}
                  onChange={(e) => setValidFrom(e.target.value)}
                />
                <TextField
                  size="small"
                  type="datetime-local"
                  label="Valid Until (Auto-Expiry) *"
                  InputLabelProps={{ shrink: true }}
                  value={validUntil}
                  onChange={(e) => setValidUntil(e.target.value)}
                />
              </Box>
            </Box>

            {/* 3. Target Audience */}
            <Box sx={{ p: 2.5, borderRadius: '16px', bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider' }}>
              <Typography sx={{ fontWeight: 800, mb: 1.5 }}>3. Target Audience</Typography>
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
                        borderColor: active ? '#10B981' : 'divider',
                        bgcolor: active ? 'rgba(16, 185, 129, 0.08)' : 'transparent',
                      }}
                    >
                      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5, color: active ? '#10B981' : 'text.secondary' }}>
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
                  renderInput={(params) => <TextField {...params} size="small" label="Search & select users" />}
                />
              )}

              {targetType === 'SEGMENT' && (
                <Stack spacing={1.5}>
                  <Autocomplete
                    multiple
                    freeSolo
                    options={filterOptions.tripDestinations}
                    value={tripDestinations}
                    onChange={(_e, val) => setTripDestinations(val)}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        size="small"
                        label="Upcoming Trip Destination (Users traveling to...)"
                        placeholder="e.g. Malaysia, Kuala Lumpur, Paris"
                      />
                    )}
                  />
                  <Autocomplete
                    multiple
                    freeSolo
                    options={filterOptions.countries}
                    value={countries}
                    onChange={(_e, val) => setCountries(val)}
                    renderInput={(params) => <TextField {...params} size="small" label="User Home Country" />}
                  />
                  <Autocomplete
                    multiple
                    freeSolo
                    options={filterOptions.currentLocations}
                    value={currentLocations}
                    onChange={(_e, val) => setCurrentLocations(val)}
                    renderInput={(params) => <TextField {...params} size="small" label="Currently Located At (Live City / Country)" />}
                  />
                  <Autocomplete
                    multiple
                    freeSolo
                    options={filterOptions.subscriptionPlans}
                    value={subscriptionPlans}
                    onChange={(_e, val) => setSubscriptionPlans(val)}
                    renderInput={(params) => <TextField {...params} size="small" label="Subscription Plan" />}
                  />
                </Stack>
              )}
            </Box>
          </Stack>

          {/* Right Sticky Preview */}
          <Stack spacing={2.5} sx={{ position: { md: 'sticky' }, top: 0 }}>
            <Box
              sx={{
                p: 2.5,
                borderRadius: '16px',
                background: 'linear-gradient(135deg, #10B981 0%, #0D9488 100%)',
                color: '#fff',
              }}
            >
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
                <AutoAwesomeIcon fontSize="small" />
                <Typography variant="caption" sx={{ fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                  Audience Forecast
                </Typography>
              </Stack>
              <Typography sx={{ fontWeight: 800, fontSize: '2.1rem', lineHeight: 1.1 }}>
                {loadingPreview ? '…' : `~${(preview?.count ?? 0).toLocaleString()}`}
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.92, display: 'block' }}>
                travelers will see this offer in their Notifications → Offers tab
              </Typography>
            </Box>

            {/* Live Mobile Offer Card Preview */}
            <Box sx={{ p: 2.5, borderRadius: '16px', bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider' }}>
              <Typography variant="caption" sx={{ fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'text.secondary', display: 'block', mb: 1.5 }}>
                Live Offer Card Preview
              </Typography>

              <Box sx={{ borderRadius: '16px', border: '1px solid', borderColor: 'divider', overflow: 'hidden', boxShadow: '0 10px 26px rgba(15,23,42,0.08)' }}>
                <Box
                  sx={{
                    height: 120,
                    position: 'relative',
                    background: imageUrl ? undefined : 'linear-gradient(135deg, #10B981 0%, #0EA5E9 100%)',
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    p: 1.5,
                  }}
                >
                  {imageUrl && (
                    <Box component="img" src={imageUrl} alt="Offer" sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
                  )}
                  <Stack direction="row" spacing={0.75} sx={{ position: 'relative', zIndex: 1 }}>
                    {computedBadge && (
                      <Chip size="small" label={computedBadge} sx={{ bgcolor: '#10B981', color: '#fff', fontWeight: 800, fontSize: '0.72rem' }} />
                    )}
                    {destination && (
                      <Chip size="small" label={destination} sx={{ bgcolor: 'rgba(15,23,42,0.72)', color: '#fff', fontWeight: 700, fontSize: '0.7rem' }} />
                    )}
                  </Stack>
                </Box>

                <Box sx={{ p: 2 }}>
                  {partnerName && (
                    <Typography variant="caption" sx={{ color: '#059669', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      {partnerName}
                    </Typography>
                  )}
                  <Typography sx={{ fontWeight: 800, fontSize: '1rem', mb: 0.5 }}>
                    {(title || 'Your offer headline appears here').replace(/\{\{firstName\}\}/g, 'Alex')}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1.25 }}>
                    {(description || 'Offer details and package perks appear here.').replace(/\{\{firstName\}\}/g, 'Alex')}
                  </Typography>

                  {packageHighlights.length > 0 && (
                    <Stack spacing={0.5} sx={{ mb: 1.5 }}>
                      {packageHighlights.slice(0, 4).map((h, i) => (
                        <Stack key={i} direction="row" spacing={0.75} alignItems="center">
                          <CheckCircleOutlineIcon sx={{ fontSize: 15, color: '#10B981' }} />
                          <Typography variant="caption" sx={{ fontWeight: 600 }}>{h}</Typography>
                        </Stack>
                      ))}
                    </Stack>
                  )}

                  <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between" flexWrap="wrap" useFlexGap>
                    {promoCode && (
                      <Chip size="small" label={`CODE: ${promoCode.toUpperCase()}`} variant="outlined" sx={{ fontWeight: 800, fontFamily: 'monospace', borderStyle: 'dashed' }} />
                    )}
                    <Button size="small" variant="contained" sx={{ fontWeight: 700, borderRadius: '8px', bgcolor: '#10B981', '&:hover': { bgcolor: '#059669' } }}>
                      {ctaText || 'View Offer'}
                    </Button>
                  </Stack>

                  {validUntil && (
                    <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mt: 1.25, color: 'text.secondary' }}>
                      <ScheduleIcon sx={{ fontSize: 14 }} />
                      <Typography variant="caption" sx={{ fontWeight: 600 }}>
                        Valid until {new Date(validUntil).toLocaleString()}
                      </Typography>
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
        <Button onClick={onClose} color="inherit" disabled={submitting}>Cancel</Button>
        <Stack direction="row" spacing={1.25}>
          {!isEditing && (
            <Button variant="outlined" startIcon={<DraftsOutlinedIcon />} disabled={submitting} onClick={() => handleSubmit(true)} sx={{ fontWeight: 700 }}>
              Save Draft
            </Button>
          )}
          <Button
            variant="contained"
            startIcon={submitting ? <CircularProgress size={16} color="inherit" /> : isEditing ? <SaveIcon /> : <SendIcon />}
            disabled={submitting}
            onClick={() => handleSubmit(false)}
            sx={{ fontWeight: 700, px: 2.5, bgcolor: '#10B981', '&:hover': { bgcolor: '#059669' } }}
          >
            {isEditing ? 'Save Changes' : 'Share Offer'}
          </Button>
        </Stack>
      </DialogActions>
    </Dialog>
  );
};
