import { CONTENT_ALERTS_STORAGE_KEY, normalizeContentSelection, type ContentCategoryId } from '~/utils/contentCategories';

export type ContentAlertSubscriptionRecord = {
  reference: string;
  categoryIds: ContentCategoryId[];
  channels: string[];
  email: string;
  phoneNumber: string;
  fullName: string;
  amountGhs: number;
  status: 'pending_payment' | 'active';
  createdAt: string;
};

const STORAGE_KEY = CONTENT_ALERTS_STORAGE_KEY;

function readLocal(): ContentAlertSubscriptionRecord | null {
  if (!import.meta.client) return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed as ContentAlertSubscriptionRecord;
  } catch {
    return null;
  }
}

function writeLocal(record: ContentAlertSubscriptionRecord) {
  if (!import.meta.client) return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
  } catch {
    /* ignore */
  }
}

export function useContentAlerts() {
  const isOpen = useState<boolean>('content-alerts-modal-open', () => false);
  const initialCategoryIds = useState<ContentCategoryId[]>('content-alerts-modal-categories', () => []);
  const record = useState<ContentAlertSubscriptionRecord | null>('content-alerts-record', () => null);

  function hydrate() {
    if (record.value) return;
    const saved = readLocal();
    if (saved) {
      saved.categoryIds = normalizeContentSelection(saved.categoryIds);
      record.value = saved;
    }
  }

  function open(categoryIds?: ContentCategoryId[] | unknown) {
    hydrate();
    const ids = Array.isArray(categoryIds) ? (categoryIds as string[]) : [];
    initialCategoryIds.value = normalizeContentSelection(ids);
    isOpen.value = true;
  }

  function close() {
    isOpen.value = false;
  }

  function saveRecord(next: ContentAlertSubscriptionRecord) {
    next.categoryIds = normalizeContentSelection(next.categoryIds);
    record.value = next;
    writeLocal(next);
  }

  const subscribedCategoryIds = computed(() => record.value?.categoryIds || []);
  const hasActiveRequest = computed(() => !!record.value?.reference);

  return {
    isOpen,
    initialCategoryIds,
    record,
    subscribedCategoryIds,
    hasActiveRequest,
    hydrate,
    open,
    close,
    saveRecord,
  };
}
