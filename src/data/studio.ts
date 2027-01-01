import type { LucideIcon } from 'lucide-react';
import {
  BadgeCheck,
  Cpu,
  Eye,
  GraduationCap,
  Handshake,
  HeartHandshake,
  Lightbulb,
  Sprout,
} from 'lucide-react';

export interface CulturePillar {
  key:
    | 'creativeFreedom'
    | 'quality'
    | 'learning'
    | 'craft'
    | 'playerRespect'
    | 'sustainability'
    | 'transparency'
    | 'teamwork';
  icon: LucideIcon;
}

/** Eight culture pillars (studio culture section). */
export const studioCulturePillars: readonly CulturePillar[] = [
  { key: 'creativeFreedom', icon: Lightbulb },
  { key: 'quality', icon: BadgeCheck },
  { key: 'learning', icon: GraduationCap },
  { key: 'craft', icon: Cpu },
  { key: 'playerRespect', icon: HeartHandshake },
  { key: 'sustainability', icon: Sprout },
  { key: 'transparency', icon: Eye },
  { key: 'teamwork', icon: Handshake },
];
