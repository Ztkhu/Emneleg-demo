import { CLINIC_HERO_IMAGE } from './clinicData';

export type HeroSlideType = 'card-motion' | 'ambient-motion' | 'photo-or-fallback';

export interface HeroSlide {
  id: string;
  type: HeroSlideType;
  eyebrow: string;
  title: string;
  subtitle: string;
  badge?: string;
  /**
   * Optional media slots for `type: 'photo-or-fallback'`.
   * Swap in real Asian/Mongolian doctor portraits or `.mp4` clinic clips here.
   * Leave empty or if loading fails (`onError`), it gracefully renders a procedural clinic visual.
   */
  imageUrl?: string;
  videoUrl?: string;
  posterUrl?: string;
  imageAlt?: string;
  /** CSS object-position class — defaults to `object-top` for doctor portraits */
  objectPositionClass?: string;
  /** Optional card-specific metadata for `type: 'card-motion'` */
  cardMeta?: {
    memberLabel: string;
    cardNumber: string;
    locationLabel: string;
    validLabel: string;
  };
}

/**
 * Centralized Hero Media Carousel configuration.
 * To swap Slide 3 with a real clinic video or doctor portrait later, update `videoUrl` / `imageUrl` below.
 */
export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'care-card-membership',
    type: 'card-motion',
    eyebrow: 'Онлайн цаг захиалга · 09:00–17:00',
    title: 'Таны эрүүл мэндийг эрхэмлэх эмнэлэг',
    subtitle: 'Дараалалгүй, хэдхэн товшилтоор цагаа захиалж, эмчилгээний түүхээ нэг дороос удирдаарай.',
    badge: 'CARE PASS',
    cardMeta: {
      memberLabel: 'CARE MEMBERSHIP',
      cardNumber: '••••  ••••  ••••  2026',
      locationLabel: 'УЛААНБААТАР · СБД',
      validLabel: '09:00–17:00',
    },
  },
  {
    id: 'clinical-ambient-scene',
    type: 'ambient-motion',
    eyebrow: 'Орчин үеийн оношилгоо',
    title: 'Тайван орчин, нарийн үзлэг зөвлөгөө',
    subtitle: 'Туршлагатай эмч нарын баг танд болон танай гэр бүлд найдвартай тусламж үзүүлнэ.',
    badge: 'LIVE SCHEDULE',
  },
  {
    id: 'clinic-media-showcase',
    type: 'photo-or-fallback',
    eyebrow: 'Сүхбаатар дүүрэг · 1-р хороо',
    title: 'Энхтайваны өргөн чөлөө 24',
    subtitle: 'Цэвэр, гэрэлтэй хүлээн авах танхимд таныг угтан авахад бэлэн байна.',
    imageUrl: CLINIC_HERO_IMAGE,
    // videoUrl: '/videos/clinic-tour.mp4',
    posterUrl: CLINIC_HERO_IMAGE,
    imageAlt: 'Таны эмнэлгийн гэрэлтэй, тохилог хүлээн авах танхим',
    objectPositionClass: 'object-center',
  },
];
