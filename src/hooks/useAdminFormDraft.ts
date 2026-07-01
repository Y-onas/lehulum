import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import {
  draftsMatch,
  hasAdminFormDraft,
  readAdminFormDraft,
  removeAdminFormDraft,
  writeAdminFormDraft,
} from '@/lib/admin-form-draft';

type UseAdminFormDraftOptions<T> = {
  draftId: string;
  data: T;
  setData: (value: T) => void;
  baseline: T | null;
  ready?: boolean;
  debounceMs?: number;
};

export function useAdminFormDraft<T>({
  draftId,
  data,
  setData,
  baseline,
  ready = true,
  debounceMs = 800,
}: UseAdminFormDraftOptions<T>) {
  const [draftSavedAt, setDraftSavedAt] = useState<string | null>(null);
  const lastRestoreKeyRef = useRef<string | null>(null);
  const baselineRef = useRef(baseline);
  baselineRef.current = baseline;

  useEffect(() => {
    if (!ready || baseline === null) return;

    const restoreKey = `${draftId}:${JSON.stringify(baseline)}`;
    if (lastRestoreKeyRef.current === restoreKey) return;
    lastRestoreKeyRef.current = restoreKey;

    const stored = readAdminFormDraft<T>(draftId);
    if (stored && !draftsMatch(stored.data, baseline)) {
      setData(stored.data);
      setDraftSavedAt(stored.savedAt);
      toast.message('Unsaved draft restored', {
        description: 'Your previous edits were recovered. Discard if you want to start over.',
      });
    } else if (stored && draftsMatch(stored.data, baseline)) {
      removeAdminFormDraft(draftId);
      setDraftSavedAt(null);
    }
  }, [draftId, ready, baseline, setData]);

  useEffect(() => {
    if (!ready || baseline === null) return;

    const timer = window.setTimeout(() => {
      if (baselineRef.current === null) return;
      if (draftsMatch(data, baselineRef.current)) {
        removeAdminFormDraft(draftId);
        setDraftSavedAt(null);
        return;
      }
      const savedAt = writeAdminFormDraft(draftId, data);
      setDraftSavedAt(savedAt);
    }, debounceMs);

    return () => window.clearTimeout(timer);
  }, [data, ready, baseline, draftId, debounceMs]);

  const discardDraft = useCallback(() => {
    if (baselineRef.current === null) return;
    removeAdminFormDraft(draftId);
    setDraftSavedAt(null);
    lastRestoreKeyRef.current = null;
    setData(baselineRef.current);
    toast.success('Draft discarded');
  }, [draftId, setData]);

  const clearDraft = useCallback(() => {
    removeAdminFormDraft(draftId);
    setDraftSavedAt(null);
    lastRestoreKeyRef.current = null;
  }, [draftId]);

  return {
    draftSavedAt,
    hasDraft: Boolean(draftSavedAt) || hasAdminFormDraft(draftId),
    discardDraft,
    clearDraft,
  };
}
