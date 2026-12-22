export const studioUrl = process.env.NEXT_PUBLIC_STUDIO_URL?.trim();

function studioEndpoint(path: string): string {
  if (!studioUrl) return "";
  const base = studioUrl.endsWith("/") ? studioUrl : `${studioUrl}/`;
  return new URL(path.replace(/^\//, ""), base).toString();
}

export const studioSignInUrl = studioEndpoint("signin?reauth=1");
export const studioCheckoutApiUrl = studioEndpoint("api/checkout");
export const studioSendOtpApiUrl = studioEndpoint("api/checkout/send-otp");
export const studioVerifyOtpApiUrl = studioEndpoint("api/checkout/verify-otp");
export const studioRegisterPendingApiUrl = studioEndpoint("api/checkout/register");
