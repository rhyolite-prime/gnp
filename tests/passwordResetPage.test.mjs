// Run with: node --experimental-strip-types --test tests/passwordResetPage.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('pages/password/reset/[token].vue stores token behind the scenes and does not show token field to the user', async () => {
  const pageContent = await readFile(
    new URL('../pages/password/reset/[token].vue', import.meta.url),
    'utf8',
  );

  // Assert no visible label or visible text input for Reset Token
  assert.doesNotMatch(pageContent, /<label[^>]*>\s*Reset Token/i);
  assert.doesNotMatch(pageContent, /type="text"[^>]*name="token"/);

  // Assert token is hidden in template and stored behind the scenes in reactive state
  assert.match(pageContent, /type="hidden"[^>]*name="token"/);
  assert.match(pageContent, /form\.token/);
  assert.match(pageContent, /rawToken/);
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

test('services/auth.ts calls POST auth/reset-unauthenticated-user-password directly without loop', async () => {
  const authServiceContent = await readFile(
    new URL('../services/auth.ts', import.meta.url),
    'utf8',
  );

  assert.match(authServiceContent, /export async function resetUnauthenticatedUserPassword/);
  assert.match(authServiceContent, /httpClient<BaseApiResponse<any>>\(\s*['"]auth\/reset-unauthenticated-user-password['"]/);
  assert.doesNotMatch(authServiceContent, /endpoints\s*=\s*\[[^\]]*reset-unauthenticated-user-password/);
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
