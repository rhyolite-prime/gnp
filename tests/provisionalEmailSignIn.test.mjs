import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');

test('account status model includes the provisional-email flag returned by the API', async () => {
  const models = await read('../models/index.ts');
  assert.match(models, /export interface AccountStatusResponseModel[\s\S]*?hasProvisionalEmail:\s*boolean/);
});

test('successful password sign-in opens the forced personal-email modal when required', async () => {
  const signIn = await read('../components/SignInModal.vue');
  assert.match(signIn, /hasProvisionalEmail\.value\s*=\s*response\.hasProvisionalEmail\s*===\s*true/);
  assert.match(signIn, /if\s*\(hasProvisionalEmail\.value\)[\s\S]*?showSetPersonalEmailModal\.value\s*=\s*true/);
  assert.match(signIn, /<SetPersonalEmailModal[\s\S]*?@cancel="handlePersonalEmailCancel"[\s\S]*?@saved="handlePersonalEmailSaved"/);
});

test('forced personal-email backdrop has no outside-click, Escape, or close-button dismissal', async () => {
  const modal = await read('../components/SetPersonalEmailModal.vue');
  assert.match(modal, /fixed inset-0[\s\S]*?role="dialog"[\s\S]*?aria-modal="true"/);
  assert.doesNotMatch(modal, /@click\.self|@keydown\.esc|@keyup\.esc|@click="\$emit\(['"]close/);
  assert.match(modal, /@click="\$emit\(['"]cancel['"]\)"/);
  assert.match(modal, /@submit\.prevent="handleSubmit"/);
  assert.match(modal, /emit\(['"]saved['"]\)/);
});

test('cancel aborts the sign-in session, while a successful email update closes sign-in', async () => {
  const signIn = await read('../components/SignInModal.vue');
  assert.match(signIn, /const handlePersonalEmailCancel\s*=\s*\(\)\s*=>\s*\{[\s\S]*?authStore\.clearUser\(\)[\s\S]*?emit\(['"]close['"]\)/);
  assert.match(signIn, /const handlePersonalEmailSaved\s*=\s*\(\)\s*=>\s*\{[\s\S]*?emit\(['"]close['"]\)/);
});

test('personal-email form saves through the dedicated provisional-email endpoint', async () => {
  const users = await read('../services/users.ts');
  const modal = await read('../components/SetPersonalEmailModal.vue');
  assert.match(users, /export async function setPersonalEmail[\s\S]*?users\/update-provisional-email/);
  assert.match(users, /users\/update-provisional-email[\s\S]*?method:\s*["']post["']/);
  assert.match(users, /users\/update-provisional-email[\s\S]*?body:\s*\{\s*email:/);
  assert.match(modal, /setPersonalEmail\(\{ email \}\)/);
  assert.doesNotMatch(modal, /getUserAccountMetaData|fullname|phoneNumber/);
});
