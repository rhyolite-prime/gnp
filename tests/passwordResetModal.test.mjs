// Run with: node --experimental-strip-types --test tests/passwordResetModal.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('SignInModal contains reset password button below continue button on step 1', async () => {
  const modalContent = await readFile(
    new URL('../components/SignInModal.vue', import.meta.url),
    'utf8',
  );

  // Assert Continue button exists followed by Reset Password button
  const continueIndex = modalContent.indexOf('Continue');
  const resetBtnIndex = modalContent.indexOf('Reset Password', continueIndex);
  assert.ok(continueIndex > 0, 'Continue button should exist in modal');
  assert.ok(resetBtnIndex > continueIndex, 'Reset Password button must appear below the Continue button');

  // Assert click handler is wired up to handleRequestPasswordReset
  assert.match(modalContent, /@click="handleRequestPasswordReset"/);

  // Assert state variables and handler exist
  assert.match(modalContent, /const resetPasswordLoading = ref\(false\)/);
  assert.match(modalContent, /const resetEmailSent = ref\(false\)/);
  assert.match(modalContent, /handleRequestPasswordReset/);
  assert.match(modalContent, /sendPasswordResetInstructions/);
  assert.match(modalContent, /resolveIdentifierType/);
});

test('SignInModal calls sendPasswordResetInstructions with identifier and identifierType', async () => {
  const modalContent = await readFile(
    new URL('../components/SignInModal.vue', import.meta.url),
    'utf8',
  );

  // Verify parameters passed to service
  assert.match(modalContent, /sendPasswordResetInstructions\(\s*\{\s*identifier:\s*value,\s*identifierType,?\s*\}\s*\)/);
});

test('SignInModal informs the user that password reset initiation was successful and email was sent', async () => {
  const modalContent = await readFile(
    new URL('../components/SignInModal.vue', import.meta.url),
    'utf8',
  );

  // Confirmation message checks
  assert.match(modalContent, /Password reset initiation was successful/i);
  assert.match(modalContent, /An email has been sent to/i);
  assert.match(modalContent, /Please check your mail and continue the process/i);

  // Provides Back to Sign In button
  assert.match(modalContent, /Back to Sign In/);
  assert.match(modalContent, /resetToInitialStep/);
});

test('services/auth.ts calls send-password-reset-instructions with identifier and identifierType params', async () => {
  const authServiceContent = await readFile(
    new URL('../services/auth.ts', import.meta.url),
    'utf8',
  );

  assert.match(authServiceContent, /export async function sendPasswordResetInstructions/);
  assert.match(authServiceContent, /send-password-reset-instructions/);
  assert.match(authServiceContent, /identifier/);
  assert.match(authServiceContent, /identifierType/);
});

test('server endpoint validates identifier and identifierType parameters', async () => {
  const serverHandlerContent = await readFile(
    new URL('../server/api/v1/auth/send-password-reset-instructions.post.ts', import.meta.url),
    'utf8',
  );

  assert.match(serverHandlerContent, /defineEventHandler/);
  assert.match(serverHandlerContent, /identifier/);
  assert.match(serverHandlerContent, /identifierType/);
  assert.match(serverHandlerContent, /Password reset initiation was successful/);
});
