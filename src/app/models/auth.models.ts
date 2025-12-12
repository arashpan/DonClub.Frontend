export interface RequestOtpResponse {
    phoneNumber: string;
    expiresAtUtc: string;
}

export interface AuthTokens {
    accessToken: string;
    refreshToken: string;
    accessTokenExpiresAtUtc: string;
    refreshTokenExpiresAtUtc: string;
}

export interface AuthUser {
    id: number;
    phoneNumber: string;
    displayName?: string | null;
    roles: string[];
}

export interface AuthResult {
    user: AuthUser;
    tokens: AuthTokens;
}
