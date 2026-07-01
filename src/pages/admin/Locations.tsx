import { useState, useEffect, useMemo } from 'react';
import { Plus, Edit2, Trash2, MapPin, Star } from 'lucide-react';
import { useAdminAPI } from '@/lib/api-client';
import { toast } from 'sonner';
import PageHeader from '@/components/admin/shared/PageHeader';
import FormErrorSummary from '@/components/admin/shared/FormErrorSummary';
import FormField, { fieldInputClass } from '@/components/admin/shared/FormField';
import AdminFormDraftBanner from '@/components/admin/shared/AdminFormDraftBanner';
import { useAdminFormErrors } from '@/hooks/useAdminFormErrors';
import { useAdminFormDraft } from '@/hooks/useAdminFormDraft';
import { coordinateField, requiredField } from '@/lib/admin-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface Location {
  id: string;
  name: string;
  slug: string;
  region?: string;
  description?: string;
  latitude?: number;
  longitude?: number;
  featured: boolean;
  article_count?: number;
  story_count?: number;
}

const EMPTY_LOCATION_FORM = {
  name: '',
  region: '',
  description: '',
  latitude: '',
  longitude: '',
  featured: false,
};

function locationToForm(location: Location) {
  return {
    name: location.name,
    region: location.region || '',
    description: location.description || '',
    latitude: location.latitude?.toString() || '',
    longitude: location.longitude?.toString() || '',
    featured: location.featured || false,
  };
}

export default function Locations() {
  const api = useAdminAPI();
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingLocation, setEditingLocation] = useState<Location | null>(null);
  const [deletingLocation, setDeletingLocation] = useState<Location | null>(null);
  const [saving, setSaving] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const [form, setForm] = useState({
    name: '',
    region: '',
    description: '',
    latitude: '',
    longitude: '',
    featured: false,
  });
  const {
    fieldErrors,
    clearFieldError,
    clearAllErrors,
    setErrors,
    reportSaveError,
  } = useAdminFormErrors();

  const dialogBaseline = useMemo(() => {
    if (!dialogOpen) return null;
    return editingLocation ? locationToForm(editingLocation) : { ...EMPTY_LOCATION_FORM };
  }, [dialogOpen, editingLocation]);

  const { draftSavedAt, hasDraft, discardDraft, clearDraft } = useAdminFormDraft({
    draftId: editingLocation ? `location:${editingLocation.id}` : 'location:new',
    data: form,
    setData: setForm,
    baseline: dialogBaseline,
    ready: dialogOpen && dialogBaseline !== null,
  });

  useEffect(() => {
    loadLocations();
  }, []);

  const loadLocations = async () => {
    try {
      setLoading(true);
      const response = await api.get<any>('/locations');
      setLocations(response.data?.items || []);
    } catch (error: any) {
      toast.error('Failed to load locations: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingLocation(null);
    setForm({
      name: '',
      region: '',
      description: '',
      latitude: '',
      longitude: '',
      featured: false,
    });
    clearAllErrors();
    setShowAdvanced(false);
    setDialogOpen(true);
  };

  const handleEdit = (location: Location) => {
    setEditingLocation(location);
    setForm({
      name: location.name,
      region: location.region || '',
      description: location.description || '',
      latitude: location.latitude?.toString() || '',
      longitude: location.longitude?.toString() || '',
      featured: location.featured || false,
    });
    // Auto-expand advanced section if coordinates exist
    setShowAdvanced(Boolean(location.latitude || location.longitude));
    setDialogOpen(true);
  };

  const handleSave = async () => {
    const errors: Record<string, string> = {};
    const nameError = requiredField(form.name, 'Location name');
    if (nameError) errors.name = nameError;
    const latError = coordinateField(form.latitude, 'Latitude');
    if (latError) errors.latitude = latError;
    const lngError = coordinateField(form.longitude, 'Longitude');
    if (lngError) errors.longitude = lngError;

    if (Object.keys(errors).length > 0) {
      setErrors(errors);
      toast.error('Please fix the highlighted fields before saving.');
      return;
    }

    try {
      setSaving(true);
      clearAllErrors();
      const payload = {
        name: form.name,
        region: form.region || undefined,
        description: form.description || undefined,
        latitude: form.latitude ? parseFloat(form.latitude) : undefined,
        longitude: form.longitude ? parseFloat(form.longitude) : undefined,
        featured: form.featured,
      };

      if (editingLocation) {
        await api.put<any>(`/locations/${editingLocation.id}`, payload);
        toast.success('Location updated successfully');
      } else {
        await api.post<any>('/locations', payload);
        toast.success('Location created successfully');
      }
      setDialogOpen(false);
      clearDraft();
      loadLocations();
    } catch (error: unknown) {
      reportSaveError(error, 'Failed to save location. Please review the form and try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingLocation) return;

    try {
      await api.delete<any>(`/locations/${deletingLocation.id}`);
      toast.success('Location deleted successfully');
      setDeleteDialogOpen(false);
      setDeletingLocation(null);
      loadLocations();
    } catch (error: any) {
      toast.error('Failed to delete: ' + error.message);
    }
  };

  const openDeleteDialog = (location: Location) => {
    setDeletingLocation(location);
    setDeleteDialogOpen(true);
  };

  const filteredLocations = locations.filter((l) =>
    !search || 
    l.name.toLowerCase().includes(search.toLowerCase()) ||
    (l.region && l.region.toLowerCase().includes(search.toLowerCase()))
  );

  const totalUsage = (location: Location) => (location.article_count || 0) + (location.story_count || 0);

  if (loading) {
    return (
      <div className="p-8 text-center">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-brand-yellow"></div>
        <p className="mt-2 text-sm text-gray-500">Loading locations...</p>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 max-w-6xl">
      <PageHeader
        title="Locations"
        subtitle="Manage geographic locations for articles and stories"
        action={
          <Button onClick={handleCreate} size="sm" className="bg-brand-yellow hover:bg-[#E0B000]">
            <Plus size={16} className="mr-1" />
            Create Location
          </Button>
        }
      />

      <div className="relative mb-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search locations..."
          className="w-full max-w-sm px-3 py-2 bg-white border border-gray-200 rounded-md text-sm outline-none focus:border-brand-yellow"
        />
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              <th className="text-left px-4 py-3 font-semibold text-gray-700">Location</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-700">Region</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-700">Usage</th>
              <th className="text-center px-4 py-3 font-semibold text-gray-700">Featured</th>
              <th className="text-right px-4 py-3 font-semibold text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredLocations.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-12 text-center text-gray-400">
                  <MapPin size={48} className="mx-auto mb-2 opacity-20" />
                  <p>No locations found</p>
                  {search && <p className="text-xs mt-1">Try adjusting your search</p>}
                </td>
              </tr>
            ) : (
              filteredLocations.map((location) => (
                <tr key={location.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <MapPin size={16} className="text-gray-400" />
                      <span className="font-medium text-gray-800">{location.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-500">
                    {location.region || <span className="text-gray-300 italic">No region</span>}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col gap-1">
                      {location.article_count! > 0 && (
                        <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded text-xs inline-block w-fit">
                          {location.article_count} articles
                        </span>
                      )}
                      {location.story_count! > 0 && (
                        <span className="bg-brand-yellow/10 text-brand-black px-2 py-0.5 rounded text-xs inline-block w-fit">
                          {location.story_count} stories
                        </span>
                      )}
                      {totalUsage(location) === 0 && (
                        <span className="text-gray-400 text-xs">Unused</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-center">
                    {location.featured && <Star size={16} className="text-yellow-500 mx-auto" fill="currentColor" />}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleEdit(location)}
                        className="p-2 text-gray-600 hover:text-brand-yellow hover:bg-brand-yellow/10 rounded transition-colors"
                        title="Edit location"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={() => openDeleteDialog(location)}
                        className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                        title="Delete location"
                        disabled={totalUsage(location) > 0}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingLocation ? 'Edit Location' : 'Create Location'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <AdminFormDraftBanner
              draftSavedAt={draftSavedAt}
              hasDraft={hasDraft}
              onDiscard={discardDraft}
            />
            <FormErrorSummary errors={fieldErrors} />
            <div className="grid grid-cols-2 gap-4">
              <FormField label="Name" htmlFor="name" required error={fieldErrors.name}>
                <Input
                  id="name"
                  value={form.name}
                  onChange={(e) => {
                    setForm({ ...form, name: e.target.value });
                    clearFieldError('name');
                  }}
                  placeholder="e.g., Hawassa"
                  className={fieldInputClass(Boolean(fieldErrors.name), 'mt-0')}
                />
              </FormField>
              <FormField label="Region" htmlFor="region" optional>
                <Input
                  id="region"
                  value={form.region}
                  onChange={(e) => setForm({ ...form, region: e.target.value })}
                  placeholder="e.g., East Africa"
                  className="mt-0"
                />
              </FormField>
            </div>
            <FormField label="Description" htmlFor="description" optional>
              <Textarea
                id="description"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Brief description of this location"
                rows={3}
                className="mt-0"
              />
            </FormField>
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="featured">Featured Location</Label>
                <p className="text-xs text-gray-500 mt-1">Show prominently on location pages</p>
              </div>
              <Switch
                id="featured"
                checked={form.featured}
                onCheckedChange={(checked) => setForm({ ...form, featured: checked })}
              />
            </div>

            {/* Advanced Options - Collapsible */}
            <div className="border-t border-gray-200 pt-4">
              <button
                type="button"
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-brand-yellow transition-colors"
              >
                <span>{showAdvanced ? '▼' : '▶'}</span>
                <span>Advanced Options (Coordinates for Maps)</span>
              </button>
              
              {showAdvanced && (
                <div className="mt-4 p-4 bg-gray-50 rounded-lg space-y-4">
                  <p className="text-xs text-gray-500">
                    Add coordinates to enable map features in the future (optional)
                  </p>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="latitude">Latitude</Label>
                      <Input
                        id="latitude"
                        type="number"
                        step="any"
                        value={form.latitude}
                        onChange={(e) => setForm({ ...form, latitude: e.target.value })}
                        placeholder="e.g., 7.0625"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="longitude">Longitude</Label>
                      <Input
                        id="longitude"
                        type="number"
                        step="any"
                        value={form.longitude}
                        onChange={(e) => setForm({ ...form, longitude: e.target.value })}
                        placeholder="e.g., 38.4692"
                        className="mt-1"
                      />
                    </div>
                  </div>
                  <p className="text-xs text-gray-400 italic">
                    Tip: Right-click on Google Maps and select "What's here?" to get coordinates
                  </p>
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={saving} className="bg-brand-yellow hover:bg-[#E0B000]">
              {saving ? 'Saving...' : editingLocation ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Location</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{deletingLocation?.name}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
