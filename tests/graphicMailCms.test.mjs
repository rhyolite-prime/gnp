// Run with: node --experimental-strip-types --test tests/graphicMailCms.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { validateGraphicMailCmsPayload } from '../utils/graphicMailCms.ts';
import {
  createGraphicMailCmsMessage,
  deleteGraphicMailCmsMessage,
  listGraphicMailCms,
  listPublishedGraphicMailMessages,
  resetGraphicMailCmsStore,
  setGraphicMailCmsStatus,
  updateGraphicMailCmsMessage,
} from '../server/utils/graphicMailCmsStore.ts';

const validPayload = {
  subject: 'Tender for sample road works',
  preview: 'Inviting bids from qualified contractors.',
  bodyText: 'This is the full, illustrative tender notice.',
  categoryIds: ['tender'],
  sourceName: 'Sample Public Works Authority',
  sourceUrl: 'https://example.gov.gh/tenders/123',
};

test('Graphic Mail CMS validation requires details and premium categories and rejects unsafe source URLs', () => {
  assert.ok(validateGraphicMailCmsPayload({ ...validPayload, bodyText: '' }).errors.includes('Add the full notice details.'));
  assert.ok(validateGraphicMailCmsPayload({ ...validPayload, categoryIds: ['sports'] }).errors.includes('Select at least one premium category.'));
  assert.ok(validateGraphicMailCmsPayload({ ...validPayload, sourceUrl: 'javascript:alert(1)' }).errors.includes('Source link must use HTTP or HTTPS.'));

  const valid = validateGraphicMailCmsPayload(validPayload);
  assert.equal(valid.errors.length, 0);
  assert.equal(valid.data?.categoryIds[0], 'tender');
});

test('Graphic Mail CMS supports draft, edit, scheduled, publish/feed filtering and delete lifecycle', () => {
  resetGraphicMailCmsStore();
  const draft = createGraphicMailCmsMessage(validPayload);
  assert.equal(draft.status, 'draft');
  assert.equal(listPublishedGraphicMailMessages(['tender']).length, 0);

  const updated = updateGraphicMailCmsMessage(draft.id, { ...validPayload, subject: 'Updated tender notice' });
  assert.equal(updated.subject, 'Updated tender notice');

  const published = setGraphicMailCmsStatus(draft.id, 'published');
  assert.ok(published.publishedAt);
  assert.equal(listPublishedGraphicMailMessages(['vacancy']).length, 0);
  assert.equal(listPublishedGraphicMailMessages(['tender']).length, 1);

  const scheduled = createGraphicMailCmsMessage({
    ...validPayload,
    subject: 'Scheduled vacancy sample',
    categoryIds: ['vacancy'],
    status: 'scheduled',
    scheduledAt: new Date(Date.now() + 60_000).toISOString(),
  });
  assert.equal(scheduled.status, 'scheduled');
  assert.equal(listGraphicMailCms().stats.scheduled, 1);
  assert.equal(listPublishedGraphicMailMessages(['vacancy']).length, 0);
  assert.equal(deleteGraphicMailCmsMessage(scheduled.id), true);
  assert.equal(deleteGraphicMailCmsMessage(scheduled.id), false);
});
