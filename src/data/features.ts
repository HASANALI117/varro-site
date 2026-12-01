import type { StaticImageData } from 'next/image';

import backup from '@/assets/art/backup.jpg';
import downloads from '@/assets/art/downloads.jpg';
import parental from '@/assets/art/parental.jpg';
import remote from '@/assets/art/remote.jpg';

export interface Feature {
  tag: string;
  title: string;
  text: string;
  image: StaticImageData;
}

/** What Varro Remote and Varro Pass add, one card each on the homepage. */
export const FEATURES: Feature[] = [
  {
    tag: 'Remote or Pass',
    title: 'Remote access',
    text: 'Stream your library when you are away from home, from anywhere with an internet connection.',
    image: remote,
  },
  {
    tag: 'Pass',
    title: 'Offline downloads',
    text: 'Save movies and shows to your devices and watch them on a plane or with no signal.',
    image: downloads,
  },
  {
    tag: 'Pass',
    title: 'Parental controls',
    text: "Set rating limits and viewing schedules for each child's profile.",
    image: parental,
  },
  {
    tag: 'Pass',
    title: 'Automatic backup',
    text: 'Your library settings, watch history and profiles are backed up automatically.',
    image: backup,
  },
];
