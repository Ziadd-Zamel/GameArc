import type { Request, Response } from 'express';
import * as authService from './auth.service';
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

export async function sendRegisterOtp(req: Request, res: Response) {
  res.json(await authService.sendRegisterOtp(sendRegisterOtpBody.parse(req.body)));
}

export async function register(req: Request, res: Response) {
  res.status(201).json(await authService.register(registerBody.parse(req.body)));
}

export async function login(req: Request, res: Response) {
  res.json(await authService.login(loginBody.parse(req.body)));
}

export async function adminLogin(req: Request, res: Response) {
  res.json(await authService.adminLogin(loginBody.parse(req.body)));
}

export async function refresh(req: Request, res: Response) {
  res.json(await authService.refresh(refreshTokenBody.parse(req.body).refreshToken));
}

export async function logout(req: Request, res: Response) {
  await authService.logout(refreshTokenBody.parse(req.body).refreshToken);
  res.status(204).end();
}

export async function logoutAll(req: Request, res: Response) {
  await authService.revokeAllSessions(req.user!.id);
  res.status(204).end();
}

export async function forgotPassword(req: Request, res: Response) {
  const { email, locale } = forgotPasswordBody.parse(req.body);
  await authService.forgotPassword(email, locale);
  res.status(204).end();
}

export async function resetPassword(req: Request, res: Response) {
  const { token, password } = resetPasswordBody.parse(req.body);
  await authService.resetPassword(token, password);
  res.status(204).end();
}

export async function sendEmailCode(req: Request, res: Response) {
  res.json(await authService.sendVerificationCode(req.user!, sendEmailCodeBody.parse(req.body ?? {}).locale));
}

export async function verifyEmail(req: Request, res: Response) {
  res.json(await authService.verifyEmail(req.user!, verifyEmailBody.parse(req.body).code));
}

export async function sendRecoveryCode(req: Request, res: Response) {
  const { email, locale } = sendRecoveryCodeBody.parse(req.body);
  await authService.sendRecoveryCode(email, locale);
  res.status(204).end();
}

export async function recoverAccount(req: Request, res: Response) {
  res.json(await authService.recoverAccount(recoverAccountBody.parse(req.body)));
}
