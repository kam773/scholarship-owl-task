export function useProfileId() {
  return useCookie<string | null>("profileId", {
    default: () => null,
    maxAge: 60 * 60 * 24 * 7, // 7 days expiry
  });
}
