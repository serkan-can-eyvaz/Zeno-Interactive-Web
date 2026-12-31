export type SocialId = 'steam' | 'youtube' | 'discord' | 'instagram' | 'x';

export interface SocialLink {
  id: SocialId;
  href: string;
}

const candidates: { id: SocialId; href: string | undefined }[] = [
  { id: 'steam', href: process.env.NEXT_PUBLIC_SOCIAL_STEAM_URL },
  { id: 'youtube', href: process.env.NEXT_PUBLIC_SOCIAL_YOUTUBE_URL },
  { id: 'discord', href: process.env.NEXT_PUBLIC_SOCIAL_DISCORD_URL },
  { id: 'instagram', href: process.env.NEXT_PUBLIC_SOCIAL_INSTAGRAM_URL },
  { id: 'x', href: process.env.NEXT_PUBLIC_SOCIAL_X_URL },
];

/**
 * Only configured, well-formed https URLs are exposed. Unconfigured channels are simply
 * not rendered — we never ship placeholder or fabricated social profiles.
 */
export const socialConfig: readonly SocialLink[] = candidates
  .map(({ id, href }) => ({ id, href: href?.trim() ?? '' }))
  .filter(({ href }) => /^https:\/\/[^\s]+$/i.test(href));
