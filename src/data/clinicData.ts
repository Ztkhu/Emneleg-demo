import {
  Appointment,
  Doctor,
  MedicalService,
  Promotion,
  ServiceCategory,
} from '../types';
import { toLocalDateString } from '../utils/dateUtils';

export const CLINIC_HERO_IMAGE =
  '/src/assets/images/clinic_hero_interior_1796732750500.jpg';

export const CLINIC_BACKDROP_IMAGE =
  '/src/assets/images/clinic_clean_backdrop_1797156057544.jpg';

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  'Ерөнхий үзлэг',
  'Шүдний эмчилгээ',
  'Дотрын эмч',
  'ЭХО / Оношилгоо',
  'Уламжлалт ба сэргээн засах',
];

export const TIME_SLOTS: string[] = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '13:30',
  '14:00',
  '14:30',
  '15:00',
  '15:30',
  '16:00',
  '16:30',
];

export const DOCTORS: Doctor[] = [
  {
    id: 'doc-temuulen',
    name: 'Др. Б. Тэмүүлэн',
    title: 'Дотрын болон Ерөнхий үзлэгийн ахлах эмч',
    specialty: 'Дотрын эмч',
    secondarySpecialty: 'Ерөнхий үзлэг',
    experienceYears: 12,
    workingDaysLabel: 'Даваа – Бямба',
    room: 'Өрөө 201',
    bio: 'Зүрх судас, хоол боловсруулах эрхтэн болон архаг өвчлөлийн урьдчилан сэргийлэх үзлэг, эмчилгээгээр мэргэшсэн.',
    imageUrl: '/src/assets/images/doctor_temuulen_1796732750554.jpg',
    workingWeekdays: [1, 2, 3, 4, 5, 6],
  },
  {
    id: 'doc-nomin',
    name: 'Др. С. Номин',
    title: 'Шүдний эмчилгээ, гажиг заслын их эмч',
    specialty: 'Шүдний эмчилгээ',
    experienceYears: 8,
    workingDaysLabel: 'Даваа – Баасан',
    room: 'Өрөө 104',
    bio: 'Өвдөлтгүй сувгийн эмчилгээ, гоо сайхны ломбо болон шүдний чулуу цэвэрлэгээг орчин үеийн багажаар хийдэг.',
    imageUrl: '/src/assets/images/doctor_nomin_1796732749070.jpg',
    workingWeekdays: [0, 1, 2, 3, 4, 5, 6],
  },
  {
    id: 'doc-amarsanaa',
    name: 'Др. Г. Амарсанаа',
    title: 'ЭХО ба Дүрс оношилгооны эмч',
    specialty: 'ЭХО / Оношилгоо',
    secondarySpecialty: 'Ерөнхий үзлэг',
    experienceYears: 10,
    workingDaysLabel: 'Даваа – Ням',
    room: 'Өрөө 205',
    bio: 'Хэвлийн хөндий, бамбай булчирхай, зүрх болон судасны өнгөт допплер хэт авиан нарийн оношилгоог гүйцэтгэнэ.',
    imageUrl: '/src/assets/images/doctor_amarsanaa_1796732751700.jpg',
    workingWeekdays: [0, 1, 2, 3, 4, 5, 6],
  },
  {
    id: 'doc-enkhtuya',
    name: 'Др. О. Энхтуяа',
    title: 'Уламжлалт ба Сэргээн засах эмчилгээний эмч',
    specialty: 'Уламжлалт ба сэргээн засах',
    experienceYears: 14,
    workingDaysLabel: 'Даваа – Бямба',
    room: 'Өрөө 108',
    bio: 'Зүү төөнүүр, бариа засал болон нуруу, үе мөчний хөдөлгөөн сэргээх физик эмчилгээг хослуулан эмчилдэг.',
    imageUrl: '/src/assets/images/doctor_enkhtuya_1796732751791.jpg',
    workingWeekdays: [0, 1, 2, 3, 4, 5, 6],
  },
];

export const MEDICAL_SERVICES: MedicalService[] = [
  {
    id: 'srv-general-checkup',
    category: 'Ерөнхий үзлэг',
    name: 'Насанд хүрэгчдийн ерөнхий үзлэг, зөвлөгөө',
    description:
      'Биеийн ерөнхий байдал, амин үзүүлэлт шалгах, анхан шатны оношилгоо ба эрүүл мэндийн зөвлөгөө.',
    durationMin: 30,
    priceMnt: 45000,
    doctorIds: ['doc-temuulen', 'doc-amarsanaa'],
  },
  {
    id: 'srv-annual-preventive',
    category: 'Ерөнхий үзлэг',
    name: 'Урьдчилан сэргийлэх цогц үзлэг',
    description:
      'Жил тутмын эрүүл мэндийн хяналт, шинжилгээний дүгнэлт болон амьдралын хэв маягийн төлөвлөгөө.',
    durationMin: 45,
    priceMnt: 75000,
    doctorIds: ['doc-temuulen'],
  },
  {
    id: 'srv-dental-cleaning',
    category: 'Шүдний эмчилгээ',
    name: 'Шүдний чулуу цэвэрлэгээ ба урьдчилан сэргийлэлт',
    description:
      'Хэт авиан аппаратаар чулуу, өнгөр арилгаж, пааланг бэхжүүлэх фтор түрхлэг хийнэ.',
    durationMin: 45,
    priceMnt: 85000,
    doctorIds: ['doc-nomin'],
  },
  {
    id: 'srv-dental-filling',
    category: 'Шүдний эмчилгээ',
    name: 'Шүдний цоорол эмчилгээ, ломбо тавих',
    description:
      'Өвдөлт намдаах тарилгатай, байгалийн өнгөтэй япон композит ломбоор шүдийг сэргээнэ.',
    durationMin: 45,
    priceMnt: 110000,
    doctorIds: ['doc-nomin'],
  },
  {
    id: 'srv-internal-consult',
    category: 'Дотрын эмч',
    name: 'Дотрын эмчийн нарийн мэргэжлийн үзлэг',
    description:
      'Ходоод гэдэс, элэг цөс, амьсгалын зам болон зүрх судасны эмгэгийн оношилгоо, эмчилгээ.',
    durationMin: 30,
    priceMnt: 55000,
    doctorIds: ['doc-temuulen'],
  },
  {
    id: 'srv-cardio-check',
    category: 'Дотрын эмч',
    name: 'Даралт ба зүрхний цахилгаан бичлэг (ЭКГ)',
    description:
      'Зүрхний хэм алдагдал, цусны даралт тогтворжуулах үзлэг ба ЭКГ дүгнэлт.',
    durationMin: 30,
    priceMnt: 65000,
    doctorIds: ['doc-temuulen'],
  },
  {
    id: 'srv-echo-abdomen',
    category: 'ЭХО / Оношилгоо',
    name: 'Хэвлийн хөндийн цогц ЭХО оношилгоо',
    description:
      'Элэг, цөс, нойр булчирхай, дэлүү, бөөрний өнгөт хэт авиан нарийн шинжилгээ.',
    durationMin: 30,
    priceMnt: 60000,
    doctorIds: ['doc-amarsanaa'],
  },
  {
    id: 'srv-echo-thyroid',
    category: 'ЭХО / Оношилгоо',
    name: 'Бамбай булчирхай болон хүзүүний судасны ЭХО',
    description:
      'Бамбай булчирхайн бүтэц, зангилаа болон гүрээний артерийн урсгалын допплер шинжилгээ.',
    durationMin: 30,
    priceMnt: 55000,
    doctorIds: ['doc-amarsanaa'],
  },
  {
    id: 'srv-rehab-acupuncture',
    category: 'Уламжлалт ба сэргээн засах',
    name: 'Зүү төөнүүр ба уламжлалт оношилгоо',
    description:
      'Судас барьж оношлох, мэдрэл ба үе мөчний өвдөлт намдаах зүү төөнүүр эмчилгээ.',
    durationMin: 45,
    priceMnt: 70000,
    doctorIds: ['doc-enkhtuya'],
  },
  {
    id: 'srv-rehab-physio',
    category: 'Уламжлалт ба сэргээн засах',
    name: 'Нуруу, хүзүүний сэргээн засах бариа эмчилгээ',
    description:
      'Хөшингө арилгах эмчилгээний бариа, соронзон физик эмчилгээ болон дасгалын заавар.',
    durationMin: 60,
    priceMnt: 90000,
    doctorIds: ['doc-enkhtuya'],
  },
];

export function createInitialAppointments(): Appointment[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  const dayAfter = new Date(today);
  dayAfter.setDate(today.getDate() + 2);

  const todayStr = toLocalDateString(today);
  const tomorrowStr = toLocalDateString(tomorrow);
  const dayAfterStr = toLocalDateString(dayAfter);

  return [
    {
      id: 'apt-101',
      code: 'TK-2026-101',
      serviceId: 'srv-internal-consult',
      doctorId: 'doc-temuulen',
      date: todayStr,
      time: '09:30',
      patientName: 'Б. Энхжин',
      patientPhone: '99114520',
      notes: 'Ходоод орчмоор эвгүйрч байгаа тул үзүүлэх хүсэлтэй.',
      status: 'Ирсэн',
      source: 'Онлайн',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: 'apt-102',
      code: 'TK-2026-102',
      serviceId: 'srv-cardio-check',
      doctorId: 'doc-temuulen',
      date: todayStr,
      time: '11:00',
      patientName: 'Д. Мөнх-Эрдэнэ',
      patientPhone: '88057312',
      notes: 'Өглөөгүүр даралт ихсэх хандлагатай.',
      status: 'Баталгаажсан',
      source: 'Онлайн',
      createdAt: new Date(Date.now() - 72000000).toISOString(),
    },
    {
      id: 'apt-103',
      code: 'TK-2026-103',
      serviceId: 'srv-general-checkup',
      doctorId: 'doc-temuulen',
      date: todayStr,
      time: '14:30',
      patientName: 'С. Ариунзаяа',
      patientPhone: '99883410',
      notes: 'Шинжилгээний хариу тайлбарлуулж зөвлөгөө авна.',
      status: 'Хүлээгдэж буй',
      source: 'Утас / Хүлээн авах',
      createdAt: new Date(Date.now() - 36000000).toISOString(),
    },
    {
      id: 'apt-104',
      code: 'TK-2026-104',
      serviceId: 'srv-dental-cleaning',
      doctorId: 'doc-nomin',
      date: todayStr,
      time: '10:00',
      patientName: 'Г. Төгөлдөр',
      patientPhone: '91916204',
      notes: '6 сар тутмын шүд цэвэрлэгээ.',
      status: 'Баталгаажсан',
      source: 'Онлайн',
      createdAt: new Date(Date.now() - 60000000).toISOString(),
    },
    {
      id: 'apt-105',
      code: 'TK-2026-105',
      serviceId: 'srv-dental-filling',
      doctorId: 'doc-nomin',
      date: todayStr,
      time: '13:30',
      patientName: 'Н. Хулан',
      patientPhone: '89125508',
      notes: 'Баруун доод араа шүд халуун хүйтэнд янгинаж байна.',
      status: 'Баталгаажсан',
      source: 'Онлайн',
      createdAt: new Date(Date.now() - 40000000).toISOString(),
    },
    {
      id: 'apt-106',
      code: 'TK-2026-106',
      serviceId: 'srv-echo-abdomen',
      doctorId: 'doc-amarsanaa',
      date: todayStr,
      time: '09:00',
      patientName: 'О. Билгүүн',
      patientPhone: '95108844',
      notes: 'Өлөн элгэн дээрээ хэвлийн ЭХО хийлгэнэ.',
      status: 'Ирсэн',
      source: 'Онлайн',
      createdAt: new Date(Date.now() - 80000000).toISOString(),
    },
    {
      id: 'apt-107',
      code: 'TK-2026-107',
      serviceId: 'srv-echo-thyroid',
      doctorId: 'doc-amarsanaa',
      date: todayStr,
      time: '15:00',
      patientName: 'Ц. Солонго',
      patientPhone: '99041278',
      notes: 'Бамбай булчирхайн хяналтын ЭХО.',
      status: 'Хүлээгдэж буй',
      source: 'Онлайн',
      createdAt: new Date(Date.now() - 18000000).toISOString(),
    },
    {
      id: 'apt-108',
      code: 'TK-2026-108',
      serviceId: 'srv-rehab-physio',
      doctorId: 'doc-enkhtuya',
      date: todayStr,
      time: '10:30',
      patientName: 'Т. Наранбаатар',
      patientPhone: '88119033',
      notes: 'Хүзүү, мөр хөшсөн тул сэргээн засах бариа.',
      status: 'Баталгаажсан',
      source: 'Утас / Хүлээн авах',
      createdAt: new Date(Date.now() - 50000000).toISOString(),
    },
    {
      id: 'apt-109',
      code: 'TK-2026-109',
      serviceId: 'srv-rehab-acupuncture',
      doctorId: 'doc-enkhtuya',
      date: todayStr,
      time: '16:00',
      patientName: 'Э. Мишээл',
      patientPhone: '94002219',
      notes: 'Нойр хулжих, ядаргааны зүү эмчилгээ.',
      status: 'Баталгаажсан',
      source: 'Онлайн',
      createdAt: new Date(Date.now() - 25000000).toISOString(),
    },
    {
      id: 'apt-110',
      code: 'TK-2026-110',
      serviceId: 'srv-annual-preventive',
      doctorId: 'doc-temuulen',
      date: tomorrowStr,
      time: '10:00',
      patientName: 'А. Золбоо',
      patientPhone: '99771122',
      notes: 'Жил тутмын урьдчилан сэргийлэх үзлэг.',
      status: 'Баталгаажсан',
      source: 'Онлайн',
      createdAt: new Date(Date.now() - 15000000).toISOString(),
    },
    {
      id: 'apt-111',
      code: 'TK-2026-111',
      serviceId: 'srv-dental-cleaning',
      doctorId: 'doc-nomin',
      date: tomorrowStr,
      time: '11:30',
      patientName: 'Б. Саруул',
      patientPhone: '80154499',
      notes: 'Шүдний цэвэрлэгээ болон зөвлөгөө.',
      status: 'Хүлээгдэж буй',
      source: 'Онлайн',
      createdAt: new Date(Date.now() - 10000000).toISOString(),
    },
    {
      id: 'apt-112',
      code: 'TK-2026-112',
      serviceId: 'srv-echo-abdomen',
      doctorId: 'doc-amarsanaa',
      date: dayAfterStr,
      time: '09:30',
      patientName: 'Ч. Гантулга',
      patientPhone: '99238765',
      notes: 'Хэвлийн ЭХО давтан шинжилгээ.',
      status: 'Баталгаажсан',
      source: 'Онлайн',
      createdAt: new Date(Date.now() - 5000000).toISOString(),
    },
  ];
}

export function createInitialPromotions(): Promotion[] {
  const nextWeek = new Date();
  nextWeek.setDate(nextWeek.getDate() + 10);
  const nextMonth = new Date();
  nextMonth.setDate(nextMonth.getDate() + 21);

  return [
    {
      id: 'promo-weekend-20',
      title: 'Амралтын өдрийн 20% хөнгөлөлт',
      type: 'Хөнгөлөлт',
      message:
        'Бямба, Ням гарагт шүдний чулуу цэвэрлэгээ болон урьдчилан сэргийлэх цогц үзлэгт 20% хөнгөлөлттэй хамрагдаарай.',
      promoCode: 'VIP20',
      expiresAt: toLocalDateString(nextWeek),
      isActive: true,
      createdAt: new Date(Date.now() - 3600000 * 6).toISOString(),
    },
    {
      id: 'promo-echo-service',
      title: 'Өнгөт допплер ЭХО оношилгоо шинэчлэгдлээ',
      type: 'Шинэ үйлчилгээ',
      message:
        'Хэвлийн хөндий болон бамбай булчирхайн өнгөт допплер ЭХО шинжилгээг өдөр бүр 09:00–17:00 цагийн хооронд хүлээлтгүй хийж байна.',
      expiresAt: toLocalDateString(nextMonth),
      isActive: true,
      createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    },
  ];
}
