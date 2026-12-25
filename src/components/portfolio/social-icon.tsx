import type { IconType } from "react-icons";
import { FaLinkedin } from "react-icons/fa6";
import {
  SiBluesky,
  SiDevdotto,
  SiDribbble,
  SiGithub,
  SiLeetcode,
  SiMastodon,
  SiMedium,
  SiStackoverflow,
  SiX,
  SiYoutube
} from "react-icons/si";
import { TbWorld } from "react-icons/tb";

const icons: Record<string, IconType> = {
  github: SiGithub,
  linkedin: FaLinkedin,
  twitter: SiX,
  mastodon: SiMastodon,
  bluesky: SiBluesky,
  youtube: SiYoutube,
  devto: SiDevdotto,
  medium: SiMedium,
  stackoverflow: SiStackoverflow,
  leetcode: SiLeetcode,
  dribbble: SiDribbble
};

export function SocialIcon({ name, className }: { name: string; className?: string }) {
  const Icon = icons[name] ?? TbWorld;
  return <Icon className={className} aria-hidden />;
}
