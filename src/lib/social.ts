export type SocialNetwork =
  | 'instagram'
  | 'behance'
  | 'linkedin'
  | 'tiktok'
  | 'x'
  | 'github'
  | 'facebook'
  | 'youtube'
  | 'dribbble'
  | 'pinterest'
  | 'web';

export interface Social {
  network: SocialNetwork;
  handle: string;
  url?: string;
}

const META: Record<SocialNetwork, { label: string; base?: string; at?: boolean }> = {
  instagram: { label: 'Instagram', base: 'https://instagram.com/', at: true },
  behance: { label: 'Behance', base: 'https://behance.net/' },
  linkedin: { label: 'LinkedIn', base: 'https://linkedin.com/in/' },
  tiktok: { label: 'TikTok', base: 'https://tiktok.com/@', at: true },
  x: { label: 'X', base: 'https://x.com/', at: true },
  github: { label: 'GitHub', base: 'https://github.com/' },
  facebook: { label: 'Facebook', base: 'https://facebook.com/' },
  youtube: { label: 'YouTube', base: 'https://youtube.com/@', at: true },
  dribbble: { label: 'Dribbble', base: 'https://dribbble.com/' },
  pinterest: { label: 'Pinterest', base: 'https://pinterest.com/', at: true },
  web: { label: 'Web' },
};

export function socialLink(social?: Social) {
  if (!social?.handle) return null;
  const meta = META[social.network];
  const clean = social.handle.trim().replace(/^@/, '');
  return {
    label: meta.label,
    text: meta.at ? `@${clean}` : clean,
    href: social.url ?? (meta.base ? meta.base + clean : undefined),
  };
}