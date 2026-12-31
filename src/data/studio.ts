import type { LucideIcon } from 'lucide-react';
import {
  BadgeCheck,
  Cpu,
  Eye,
  Gamepad2,
  GraduationCap,
  Handshake,
  HeartHandshake,
  Infinity as InfinityIcon,
  Layers,
  Lightbulb,
  Sprout,
  Users,
} from 'lucide-react';

export interface Principle {
  key: 'creativeGames' | 'deepGameplay' | 'playerFirst' | 'lastingWorlds';
  icon: LucideIcon;
}

/** Four studio principles (reference: lower section of the homepage). */
export const studioPrinciples: readonly Principle[] = [
  { key: 'creativeGames', icon: Gamepad2 },
  { key: 'deepGameplay', icon: Layers },
  { key: 'playerFirst', icon: Users },
  { key: 'lastingWorlds', icon: InfinityIcon },
];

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
