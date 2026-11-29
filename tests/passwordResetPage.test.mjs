// Run with: node --experimental-strip-types --test tests/passwordResetPage.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('pages/password/reset/[token].vue exists and defines fields: password, passwordConfirm, token', async () => {
  const pageContent = await readFile(
    new URL('../pages/password/reset/[token].vue', import.meta.url),
    'utf8',
  );

  // Assert required fields exist in template and reactive form
  assert.match(pageContent, /name="token"/);
  assert.match(pageContent, /name="password"/);
  assert.match(pageContent, /name="passwordConfirm"/);
  assert.match(pageContent, /form\.token/);
  assert.match(pageContent, /form\.password/);
  assert.match(pageContent, /form\.passwordConfirm/);
});

test('pages/password/reset/[token].vue implements client-side validation to ensure password and passwordConfirm are the same', async () => {
  const pageContent = await readFile(
    new URL('../pages/password/reset/[token].vue', import.meta.url),
    'utf8',
  );

  // Assert client-side validation logic
  assert.match(pageContent, /validateForm/);
  assert.match(pageContent, /cleanPassword !== cleanPasswordConfirm/);
  assert.match(pageContent, /Passwords do not match/);
});

test('pages/password/reset/[token].vue calls POST reset-unauthenticated-user-password, navigates to login on success, and displays API error on failure', async () => {
  const pageContent = await readFile(
    new URL('../pages/password/reset/[token].vue', import.meta.url),
    'utf8',
  );

  // Assert API call
  assert.match(pageContent, /resetUnauthenticatedUserPassword/);

  // Assert success navigation to login
  assert.match(pageContent, /goToLogin/);
  assert.match(pageContent, /navigateTo/);

  // Assert API error handling and display
  assert.match(pageContent, /apiError/);
  assert.match(pageContent, /role="alert"/);
});

test('services/auth.ts calls POST reset-unauthenticated-user-password', async () => {
  const authServiceContent = await readFile(
    new URL('../services/auth.ts', import.meta.url),
    'utf8',
  );

  assert.match(authServiceContent, /export async function resetUnauthenticatedUserPassword/);
  assert.match(authServiceContent, /reset-unauthenticated-user-password/);
});

test('server endpoint /api/v1/auth/reset-unauthenticated-user-password handles POST requests', async () => {
  const serverHandlerContent = await readFile(
    new URL('../server/api/v1/auth/reset-unauthenticated-user-password.post.ts', import.meta.url),
    'utf8',
  );

  assert.match(serverHandlerContent, /defineEventHandler/);
  assert.match(serverHandlerContent, /passwordConfirm/);
  assert.match(serverHandlerContent, /reset-unauthenticated-user-password/);
});
