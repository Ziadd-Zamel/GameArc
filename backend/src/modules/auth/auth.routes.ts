import { Router } from 'express';
import { doc } from '../../docs/openapi';
import { authenticate } from '../../middlewares/auth';
import {
  authLimiter,
  emailLimiter,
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
  resetPasswordBody,
  sendRegisterOtpBody,
} from './auth.schema';

const router = Router();
const tag = 'Auth';

router.use(authLimiter);

doc({
  method: 'post',
  path: '/auth/register/send-otp',
  tag,
  summary: 'Sign-up step 1: check the details and text a 6-digit code to the phone (saves no account data)',
  body: sendRegisterOtpBody,
});
router.post('/register/send-otp', otpLimiter, auth.sendRegisterOtp);

doc({
  method: 'post',
  path: '/auth/register',
  tag,
  summary:
    'Sign up in one step: checks the details (email and phone not used yet) and creates the account, then signs in. When the SMS code is switched on, call send-otp first and add the code',
  body: registerBody,
  status: 201,
});
router.post('/register', registerLimiter, auth.register);

doc({ method: 'post', path: '/auth/login', tag, summary: 'Log in', body: loginBody });
router.post('/login', loginLimiter, auth.login);

doc({
  method: 'post',
  path: '/auth/admin/login',
  tag,
  summary: 'Dashboard log in (staff only)',
  body: loginBody,
});
router.post('/admin/login', loginLimiter, auth.adminLogin);

doc({ method: 'post', path: '/auth/refresh', tag, summary: 'Rotate tokens', body: refreshTokenBody });
router.post('/refresh', auth.refresh);

doc({
  method: 'post',
  path: '/auth/logout',
  tag,
  summary: 'Log out this session',
  body: refreshTokenBody,
  status: 204,
});
router.post('/logout', auth.logout);

doc({
  method: 'post',
  path: '/auth/logout-all',
  tag,
  summary: 'Log out every session',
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
  summary: 'Set a new password',
  body: resetPasswordBody,
  status: 204,
});
router.post('/reset-password', auth.resetPassword);

export default router;
