// Run with: node --experimental-strip-types --test tests/graphicMailCms.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { validateGraphicMailCmsPayload } from '../utils/graphicMailCms.ts';
import { generatePremiumContentDraft } from '../utils/premiumContentGeneration.ts';
import {
  createGraphicMailCmsMessage,
  deleteGraphicMailCmsMessage,
  listGraphicMailCms,
  listPublishedGraphicMailMessages,
  getPublishedGraphicMailMessage,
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

test('Graphic Mail CMS accepts uploaded PDF/image metadata and preserves it through edits and publishing', () => {
  const pdfPayload = {
    ...validPayload,
    bodyText: '',
    contentType: 'pdf',
    assetUrl: '/api/v1/cms/premium-content/assets/123e4567-e89b-12d3-a456-426614174000.pdf',
    assetName: 'tender-pack.pdf',
    assetMimeType: 'application/pdf',
    assetSize: 2048,
  };
  const pdfValidation = validateGraphicMailCmsPayload(pdfPayload);
  assert.equal(pdfValidation.errors.length, 0);
  assert.equal(pdfValidation.data?.contentType, 'pdf');

  const validImage = validateGraphicMailCmsPayload({
    ...pdfPayload,
    contentType: 'image',
    assetUrl: '/api/v1/cms/premium-content/assets/123e4567-e89b-12d3-a456-426614174000.png',
    assetName: 'notice.png',
    assetMimeType: 'image/png',
  });
  assert.equal(validImage.errors.length, 0);
  assert.equal(validImage.data?.contentType, 'image');

  const invalidImage = validateGraphicMailCmsPayload({
    ...pdfPayload,
    contentType: 'image',
    assetMimeType: 'application/pdf',
  });
  assert.ok(invalidImage.errors.includes('Upload a JPEG, PNG, or WebP image.'));

  resetGraphicMailCmsStore();
  const created = createGraphicMailCmsMessage(pdfPayload);
  const edited = updateGraphicMailCmsMessage(created.id, { ...pdfPayload, subject: 'Updated PDF notice' });
  assert.equal(edited.assetUrl, pdfPayload.assetUrl);
  assert.equal(setGraphicMailCmsStatus(created.id, 'published').contentType, 'pdf');
  assert.equal(listPublishedGraphicMailMessages(['tender'])[0]?.assetName, 'tender-pack.pdf');
});

test('selected premium categories generate an edition- and page-aware headline, summary, and reader guidance', () => {
  assert.equal(generatePremiumContentDraft([], 'Daily Graphic', [2]), null);
  const draft = generatePremiumContentDraft(['tender', 'vacancy'], 'Daily Graphic · 15 Dec 2026', [6, 2]);
  assert.match(draft.subject, /Vacancy opportunity \+ Tender opportunity/);
  assert.match(draft.subject, /Daily Graphic/);
  assert.match(draft.preview, /Categories: Vacancy and Tender/);
  assert.match(draft.preview, /pages 2, 6/);
  assert.match(draft.notes, /pages 2, 6/);
  assert.match(draft.notes, /submission method and deadline/);
  assert.match(draft.notes, /application method and closing date/);
});

test('newspaper premium content requires an edition, pages, and reader notes, then exposes only published reader items', () => {
  const newspaperPayload = {
    ...validPayload,
    bodyText: '',
    contentType: 'newspaper',
    editionId: 'edition-42',
    editionUniqueId: 'edition-public-42',
    editionTitle: 'Daily Graphic — Morning Edition',
    publicationName: 'Daily Graphic',
    publicationDate: '2026-12-12',
    pageNumbers: [2, 6, 9],
    notes: 'Read the procurement notice on page 6 and check the submission deadline.',
  };
  assert.equal(validateGraphicMailCmsPayload(newspaperPayload).errors.length, 0);
  assert.ok(validateGraphicMailCmsPayload({ ...newspaperPayload, pageNumbers: [], notes: '' }).errors.includes('Select at least one page in the newspaper edition.'));
  assert.ok(validateGraphicMailCmsPayload({ ...newspaperPayload, pageNumbers: [0, -1] }).errors.includes('Select at least one page in the newspaper edition.'));

  resetGraphicMailCmsStore();
  const item = createGraphicMailCmsMessage(newspaperPayload);
  assert.deepEqual(item.pageNumbers, [2, 6, 9]);
  assert.equal(getPublishedGraphicMailMessage(item.id), null);
  const updated = updateGraphicMailCmsMessage(item.id, { ...newspaperPayload, pageNumbers: [6, 9] });
  assert.deepEqual(updated.pageNumbers, [6, 9]);
  setGraphicMailCmsStatus(item.id, 'published');
  assert.deepEqual(getPublishedGraphicMailMessage(item.id)?.pageNumbers, [6, 9]);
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
