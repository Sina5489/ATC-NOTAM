export const NOTAM_CATEGORIES = [
  { id: 'RUNWAY_CLOSURE', en: 'Runway closures', fa: 'بسته شدن باند' },
  { id: 'RUNWAY_RESTRICTION', en: 'Runway restrictions', fa: 'محدودیت باند' },
  { id: 'TAXIWAY_CLOSURE', en: 'Taxiway closures', fa: 'بسته شدن تاکسی‌وی' },
  { id: 'AERODROME_RESTRICTION', en: 'Aerodrome restrictions', fa: 'محدودیت فرودگاهی' },
  { id: 'NAVAID_OUTAGE', en: 'Navigation aid outages', fa: 'خرابی ناوبری' },
  { id: 'ILS_APPROACH_RESTRICTION', en: 'ILS & approach restrictions', fa: 'محدودیت ILS و تقرب' },
  { id: 'AIRSPACE_RESTRICTION', en: 'Airspace restrictions', fa: 'محدودیت فضای پروازی' },
  { id: 'RESTRICTED_PROHIBITED_AREA', en: 'Restricted & prohibited areas', fa: 'مناطق محدود و ممنوعه' },
  { id: 'MILITARY_ACTIVITY', en: 'Military activities', fa: 'فعالیت نظامی' },
  { id: 'OBSTACLE_CRANE', en: 'Obstacles & cranes', fa: 'موانع و جرثقیل‌ها' },
  { id: 'LIGHTING_OUTAGE', en: 'Lighting system outages', fa: 'خرابی روشنایی' },
  { id: 'COMMUNICATION_FAILURE', en: 'Communication failures', fa: 'اختلال ارتباطات' },
  { id: 'SURVEILLANCE_RADAR', en: 'Surveillance & radar restrictions', fa: 'محدودیت رادار و نظارت' },
  { id: 'FUEL_SERVICE_RESTRICTION', en: 'Fuel & service restrictions', fa: 'محدودیت سوخت و خدمات' },
  { id: 'WILDLIFE_HAZARD', en: 'Bird & wildlife hazards', fa: 'خطر پرندگان و حیات وحش' },
  { id: 'WEATHER_WARNING', en: 'Weather-related warnings', fa: 'هشدارهای عملیاتی جوی' },
  { id: 'SNOWTAM', en: 'SNOWTAM', fa: 'اسنوتم (SNOWTAM)' },
  { id: 'ASHTAM', en: 'ASHTAM', fa: 'اشتم (ASHTAM)' }
];

const SUBJECT_MAP = {
  MR: ['Runway', 'باند فرودگاه'],
  MX: ['Taxiway', 'تاکسی‌وی'],
  FA: ['Aerodrome / apron / services', 'فرودگاه / اپرون / خدمات فرودگاهی'],
  FF: ['Aerodrome / apron / services', 'فرودگاه / اپرون / خدمات فرودگاهی'],
  FM: ['Aerodrome / apron / services', 'فرودگاه / اپرون / خدمات فرودگاهی'],
  FP: ['Aerodrome / apron / services', 'فرودگاه / اپرون / خدمات فرودگاهی'],
  IC: ['ILS / Instrument approach aid', 'سامانه تقرب ابزاری / ILS'],
  IL: ['ILS / Instrument approach aid', 'سامانه تقرب ابزاری / ILS'],
  IG: ['ILS / Instrument approach aid', 'سامانه تقرب ابزاری / ILS'],
  IM: ['ILS / Instrument approach aid', 'سامانه تقرب ابزاری / ILS'],
  IS: ['ILS / Instrument approach aid', 'سامانه تقرب ابزاری / ILS'],
  IT: ['ILS / Instrument approach aid', 'سامانه تقرب ابزاری / ILS'],
  NV: ['Navigation aid (VOR/DME/NDB/TACAN)', 'کمک‌ناوبری (VOR/DME/NDB)'],
  ND: ['Navigation aid (VOR/DME/NDB/TACAN)', 'کمک‌ناوبری (VOR/DME/NDB)'],
  NB: ['Navigation aid (VOR/DME/NDB/TACAN)', 'کمک‌ناوبری (VOR/DME/NDB)'],
  NM: ['Navigation aid (VOR/DME/NDB/TACAN)', 'کمک‌ناوبری (VOR/DME/NDB)'],
  NT: ['Navigation aid (VOR/DME/NDB/TACAN)', 'کمک‌ناوبری (VOR/DME/NDB)'],
  LA: ['Visual / runway / approach lighting', 'سامانه روشنایی باند و تقرب'],
  LB: ['Visual / runway / approach lighting', 'سامانه روشنایی باند و تقرب'],
  LC: ['Visual / runway / approach lighting', 'سامانه روشنایی باند و تقرب'],
  LE: ['Visual / runway / approach lighting', 'سامانه روشنایی باند و تقرب'],
  LI: ['Visual / runway / approach lighting', 'سامانه روشنایی باند و تقرب'],
  LJ: ['Visual / runway / approach lighting', 'سامانه روشنایی باند و تقرب'],
  LR: ['Visual / runway / approach lighting', 'سامانه روشنایی باند و تقرب'],
  LS: ['Visual / runway / approach lighting', 'سامانه روشنایی باند و تقرب'],
  LT: ['Visual / runway / approach lighting', 'سامانه روشنایی باند و تقرب'],
  LW: ['Visual / runway / approach lighting', 'سامانه روشنایی باند و تقرب'],
  LX: ['Visual / runway / approach lighting', 'سامانه روشنایی باند و تقرب'],
  LY: ['Visual / runway / approach lighting', 'سامانه روشنایی باند و تقرب'],
  LZ: ['Visual / runway / approach lighting', 'سامانه روشنایی باند و تقرب'],
  OB: ['Obstacle / crane', 'مانع پروازی / جرثقیل'],
  OL: ['Obstacle / crane', 'مانع پروازی / جرثقیل'],
  RA: ['Airspace / restricted or prohibited area', 'فضای پروازی / منطقه محدود یا ممنوعه'],
  RD: ['Airspace / restricted or prohibited area', 'فضای پروازی / منطقه محدود یا ممنوعه'],
  RM: ['Airspace / restricted or prohibited area', 'فضای پروازی / منطقه محدود یا ممنوعه'],
  RO: ['Airspace / restricted or prohibited area', 'فضای پروازی / منطقه محدود یا ممنوعه'],
  RP: ['Airspace / restricted or prohibited area', 'فضای پروازی / منطقه محدود یا ممنوعه'],
  RR: ['Airspace / restricted or prohibited area', 'فضای پروازی / منطقه محدود یا ممنوعه'],
  RT: ['Airspace / restricted or prohibited area', 'فضای پروازی / منطقه محدود یا ممنوعه'],
  WM: ['Military / exercise activity', 'فعالیت نظامی / رزمایش'],
  WE: ['Military / exercise activity', 'فعالیت نظامی / رزمایش'],
  WJ: ['Military / exercise activity', 'فعالیت نظامی / رزمایش'],
  WZ: ['Military / exercise activity', 'فعالیت نظامی / رزمایش'],
  CA: ['ATS communication facility', 'تجهیزات ارتباطی مراقبت پرواز'],
  CB: ['ATS communication facility', 'تجهیزات ارتباطی مراقبت پرواز'],
  CC: ['ATS communication facility', 'تجهیزات ارتباطی مراقبت پرواز'],
  CD: ['ATS communication facility', 'تجهیزات ارتباطی مراقبت پرواز'],
  CE: ['ATS communication facility', 'تجهیزات ارتباطی مراقبت پرواز'],
  CM: ['ATS communication facility', 'تجهیزات ارتباطی مراقبت پرواز'],
  CO: ['ATS communication facility', 'تجهیزات ارتباطی مراقبت پرواز'],
  CP: ['ATS communication facility', 'تجهیزات ارتباطی مراقبت پرواز'],
  CS: ['Surveillance / radar system', 'سامانه رادار و نظارت'],
  CR: ['Surveillance / radar system', 'سامانه رادار و نظارت'],
  SA: ['Surveillance / radar system', 'سامانه رادار و نظارت'],
  SC: ['Surveillance / radar system', 'سامانه رادار و نظارت'],
  SR: ['Surveillance / radar system', 'سامانه رادار و نظارت'],
  SS: ['Surveillance / radar system', 'سامانه رادار و نظارت'],
  FU: ['Aviation fuel supply', 'سوخت‌رسانی هوانوردی'],
  WB: ['Bird / wildlife hazard', 'خطر پرندگان و حیات وحش'],
  WX: ['Bird / wildlife hazard', 'خطر پرندگان و حیات وحش'],
  WW: ['Weather / surface condition', 'شرایط جوی / سطح باند'],
  WS: ['Weather / surface condition', 'شرایط جوی / سطح باند'],
  WT: ['Weather / surface condition', 'شرایط جوی / سطح باند']
};

const COND_MAP = {
  LC: ['Closed', 'بسته شده است', 'CRITICAL'],
  LT: ['Limited / restricted', 'دارای محدودیت عملیاتی است', 'CAUTION'],
  AS: ['Unserviceable (U/S)', 'خارج از سرویس (U/S) است', 'CAUTION'],
  AU: ['Not available', 'در دسترس نیست', 'CAUTION'],
  AC: ['Withdrawn / suspended', 'تعلیق یا حذف شده است', 'CAUTION'],
  AW: ['Withdrawn / suspended', 'تعلیق یا حذف شده است', 'CAUTION'],
  CA: ['Activated', 'فعال شده است', 'CRITICAL'],
  CD: ['Deactivated / cancelled', 'غیرفعال یا لغو شده است', 'INFO'],
  CN: ['Deactivated / cancelled', 'غیرفعال یا لغو شده است', 'INFO'],
  HW: ['Work in progress (WIP)', 'عملیات عمرانی یا تعمیراتی در حال انجام است', 'ADVISORY'],
  AH: ['Hours of service changed', 'ساعات سرویس‌دهی تغییر کرده است', 'ADVISORY'],
  AO: ['Operational', 'عملیاتی و فعال است', 'INFO'],
  CH: ['Changed', 'تغییر یافته است', 'ADVISORY'],
  HX: ['Hazard / concentration reported', 'هشدار خطر گزارش شده است', 'ADVISORY'],
  OB: ['Erected / obstacle present', 'مانع جدید ایجاد شده است', 'ADVISORY'],
  CE: ['Erected', 'ایجاد شده است', 'ADVISORY']
};

function extractFacilityHint(rawText) {
  const upper = (rawText || '').toUpperCase();
  const patterns = [
    /RWY\s+[0-9]{2}[LCR]?(\/[0-9]{2}[LCR]?)?/,
    /TWY\s+[A-Z0-9]+/,
    /ILS\s+(RWY\s+[0-9]{2}[LCR]?|LOC|GP|DME)/,
    /VOR(\/DME)?\s+[A-Z]{2,4}/,
    /(RESTRICTED|PROHIBITED|DANGER)\s+AREA\s+[A-Z0-9-]+/
  ];
  for (const re of patterns) {
    const m = upper.match(re);
    if (m) return m[0];
  }
  return null;
}

export function interpretNotam(item) {
  if (item.snowtam) {
    return {
      reliable: true,
      whatEn: `SNOWTAM runway surface condition report for RWY ${item.snowtam.runwayId}: ${item.snowtam.conditionDescription}.`,
      whatFa: `گزارش وضعیت سطح باند (SNOWTAM) برای باند ${item.snowtam.runwayId}: ${item.snowtam.conditionDescription}.`,
      whereEn: `${item.locationIndicator} (${item.fir} FIR) — Runway ${item.snowtam.runwayId}`,
      whereFa: `${item.locationIndicator} (منطقه ${item.fir}) — باند ${item.snowtam.runwayId}`,
      facilityEn: `RWY ${item.snowtam.runwayId}`,
      facilityFa: `باند ${item.snowtam.runwayId}`,
      impactEn: `Evaluate landing distance and crosswind limits. RWYCC: ${item.snowtam.rwycc || 'Not Reported'}. Braking: ${item.snowtam.brakingAction || 'NR'}.`,
      impactFa: `مسافت فرود و محدودیت باد جانبی بررسی شود. کد وضعیت باند (RWYCC): ${item.snowtam.rwycc || 'گزارش نشده'}.`
    };
  }
  if (item.ashtam) {
    return {
      reliable: true,
      whatEn: `ASHTAM volcanic activity advisory for ${item.ashtam.volcanoName} (Alert: ${item.ashtam.alertLevel}). ${item.ashtam.ashCloudInfo}`,
      whatFa: `هشدار آتشفشانی (ASHTAM) برای ${item.ashtam.volcanoName} (سطح هشدار: ${item.ashtam.alertLevel}). ${item.ashtam.ashCloudInfo}`,
      whereEn: `${item.ashtam.affectedFir} FIR — Flight Levels ${item.ashtam.flightLevels}`,
      whereFa: `منطقه پرواز ${item.ashtam.affectedFir} — سطوح پروازی ${item.ashtam.flightLevels}`,
      facilityEn: `${item.ashtam.affectedFir} Airspace (${item.ashtam.flightLevels})`,
      facilityFa: `فضای پروازی ${item.ashtam.affectedFir} (${item.ashtam.flightLevels})`,
      impactEn: 'Avoid forecast volcanic ash cloud; verify rerouting and SIGMET updates.',
      impactFa: 'از ورود به ابر خاکستر آتشفشانی خودداری کرده و مسیر جایگزین و SIGMET بررسی شود.'
    };
  }

  const q = (item.qCode || '').toUpperCase();
  if (q.length >= 5 && q.startsWith('Q')) {
    const subj = SUBJECT_MAP[q.slice(1, 3)];
    const cond = COND_MAP[q.slice(3, 5)];
    if (subj && cond) {
      const sev = cond[2];
      const facility = extractFacilityHint(item.originalText);
      const altEn = (item.lowerLimit && item.upperLimit) ? ` (Vertical limits: ${item.lowerLimit} to ${item.upperLimit})` : '';
      const altFa = (item.lowerLimit && item.upperLimit) ? ` (محدوده ارتفاعی: ${item.lowerLimit} تا ${item.upperLimit})` : '';
      const impactMap = {
        CRITICAL: [
          'High operational impact: verify alternate runways, airspace avoidance, or flight plan rerouting prior to dispatch.',
          'تاثیر عملیاتی بالا: پیش از اعزام پرواز، باند جایگزین، دوری از فضای محدود یا تغییر مسیر بررسی شود.'
        ],
        CAUTION: [
          'Moderate operational impact: confirm minima, equipment redundancy, and ATC clearances.',
          'تاثیر عملیاتی متوسط: حداقل‌های پروازی، تجهیزات جایگزین و مجوزهای ATC کنترل شود.'
        ],
        ADVISORY: [
          'Advisory awareness: brief crew on local restrictions, obstacles, or schedule constraints.',
          'هشدار آگاهی‌بخش: خدمه پروازی از محدودیت‌ها، موانع یا ساعات کاری مطلع شوند.'
        ],
        INFO: [
          'Informational status update: verify alignment with current AIP and flight plan.',
          'به‌روزرسانی اطلاعاتی: تطابق با AIP جاری و طرح پرواز بررسی شود.'
        ]
      };
      const [impactEn, impactFa] = impactMap[sev] || impactMap.ADVISORY;
      return {
        reliable: true,
        whatEn: `${subj[0]}: ${cond[0]}.`,
        whatFa: `${subj[1]}: ${cond[1]}.`,
        whereEn: `${item.locationIndicator} (${item.fir} FIR)${altEn}`,
        whereFa: `${item.locationIndicator} (منطقه پرواز ${item.fir})${altFa}`,
        facilityEn: facility || subj[0],
        facilityFa: facility || subj[1],
        impactEn,
        impactFa
      };
    }
  }

  return {
    reliable: false,
    whatEn: 'Interpretation unavailable — consult original NOTAM.',
    whatFa: 'تفسیر خودکار در دسترس نیست — به متن اصلی نوتم مراجعه کنید.',
    whereEn: `${item.locationIndicator} (${item.fir} FIR)`,
    whereFa: `${item.locationIndicator} (منطقه پرواز ${item.fir})`,
    facilityEn: 'See original NOTAM',
    facilityFa: 'مطابق متن اصلی نوتم',
    impactEn: 'Interpretation unavailable — consult original NOTAM.',
    impactFa: 'تفسیر خودکار در دسترس نیست — به متن اصلی نوتم مراجعه کنید.'
  };
}
