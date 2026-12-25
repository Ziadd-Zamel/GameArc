import { Router } from 'express';
import { doc } from '../../docs/openapi';
import { authenticate } from '../../middlewares/auth';
import {
  authLimiter,
  codeCheckLimiter,
  emailCodeLimiter,
  emailLimiter,
  adminLoginEmailLimiter,
  loginEmailLimiter,
  loginLimiter,
  otpLimiter,
  registerLimiter,
} from '../../middlewares/rate-limit';
import * as auth from './auth.controller';
import {
  forgotPasswordBody,
  loginBody,
  refreshTokenBody,
  registerBody,
  recoverAccountBody,
  resetPasswordBody,
  sendEmailCodeBody,
  sendRecoveryCodeBody,
  sendRegisterOtpBody,
  verifyEmailBody,
} from './auth.schema';

const router = Router();
const tag = 'Auth';

router.use(authLimiter);

doc({
  method: 'post',
  path: '/auth/register/send-otp',
  tag,
  summary:
    'Sign-up step 1: check the details and email a 6-digit code to the address, plus an SMS code when the store asks for one ' +
    '(saves no account data). Answers { email, emailCode: { expiresInSeconds, resendInSeconds }, phone, otpRequired }. ' +
    '409 { details: { code: ACCOUNT_EXISTS } } when the email or phone has an account',
  body: sendRegisterOtpBody,
});
router.post('/register/send-otp', otpLimiter, auth.sendRegisterOtp);

doc({
  method: 'post',
  path: '/auth/register',
  tag,
  summary:
    'Sign-up step 2: the details again with the emailed code (emailCode, required) and the SMS code when the store asks for one. ' +
    'Creates the account with the email verified and signs in at once: answers { user (emailVerified: true), accessToken, refreshToken } like login. ' +
    '400 Invalid or expired code; 409 { details: { code: ACCOUNT_EXISTS } } when the email or phone has an account',
  body: registerBody,
  status: 201,
});
router.post('/register', registerLimiter, auth.register);

doc({ method: 'post', path: '/auth/login', tag, summary: 'Log in', body: loginBody });
router.post('/login', loginLimiter, loginEmailLimiter, auth.login);

doc({
  method: 'post',
  path: '/auth/admin/login',
  tag,
  summary: 'Dashboard log in (staff only)',
  body: loginBody,
});
router.post('/admin/login', loginLimiter, adminLoginEmailLimiter, auth.adminLogin);

doc({
  method: 'post',
  path: '/auth/refresh',
  tag,
  summary:
    'Rotate tokens: the old refresh token stops working, a new pair comes back with full lifetimes ' +
    '(customers: 7-day access, 15-day refresh; staff: shorter). Reusing an old refresh token ends every session',
  body: refreshTokenBody,
});
router.post('/refresh', auth.refresh);

doc({
  method: 'post',
  path: '/auth/logout',
  tag,
  summary: 'Log out this device: its refresh token and its access tokens stop working at once',
  body: refreshTokenBody,
  status: 204,
});
router.post('/logout', auth.logout);

doc({
  method: 'post',
  path: '/auth/logout-all',
  tag,
  summary: 'Log out every device of the account (access tokens included)',
  auth: true,
  status: 204,
});
router.post('/logout-all', authenticate, auth.logoutAll);

doc({
  method: 'post',
  path: '/auth/forgot-password',
  tag,
  summary: 'Email a reset link',
  body: forgotPasswordBody,
  status: 204,
});
router.post('/forgot-password', emailLimiter, auth.forgotPassword);

doc({
  method: 'post',
  path: '/auth/reset-password',
  tag,
  summary:
    'Set a new password from the emailed link. Proves the email: marks it verified and ends every session',
  body: resetPasswordBody,
  status: 204,
});
router.post('/reset-password', auth.resetPassword);

// ── Email verification (signed in) ──

doc({
  method: 'post',
  path: '/auth/email/send-code',
  tag,
  summary:
    'Email a 6-digit code to verify the signed-in account email (10 min, 5 tries, one use; a new one every 60 s). ' +
    'Only this session can use it',
  auth: true,
  body: sendEmailCodeBody,
});
router.post('/email/send-code', authenticate, emailCodeLimiter, auth.sendEmailCode);

doc({
  method: 'post',
  path: '/auth/email/verify',
  tag,
  summary:
    'Verify the email with the code (same session that asked). Every other session of the account is ended. Answers { user }',
  auth: true,
  body: verifyEmailBody,
});
router.post('/email/verify', authenticate, codeCheckLimiter, auth.verifyEmail);

// ── Account recovery by email code (stays on the checkout page) ──

doc({
  method: 'post',
  path: '/auth/recover/send-code',
  tag,
  summary: 'Email a recovery code if the account exists. Always 204, whether it exists or not',
  body: sendRecoveryCodeBody,
  status: 204,
});
router.post('/recover/send-code', emailCodeLimiter, auth.sendRecoveryCode);

doc({
  method: 'post',
  path: '/auth/recover/verify',
  tag,
  summary:
    'The recovery code and a new password: the email owner takes the account (every other session ends, the ' +
    'email is verified) and is signed in at once: { user, accessToken, refreshToken }',
  body: recoverAccountBody,
});
router.post('/recover/verify', codeCheckLimiter, auth.recoverAccount);

export default router;
