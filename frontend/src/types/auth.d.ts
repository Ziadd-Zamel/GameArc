/* Auth payloads. */

declare type LoginCredentials = { email: string; password: string };

declare type AuthTokens = { accessToken: string; refreshToken: string };

declare type AdminLoginResponse = AuthTokens & { user: ApiUser };
