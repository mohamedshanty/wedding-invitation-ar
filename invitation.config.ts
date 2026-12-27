/**
 * ملف الدعوة الوحيد: كل النصوص والتواريخ والألوان ومسارات الوسائط.
 * ⚠️ كل البيانات هنا تجريبية (الأسماء، المكان، العنوان، الروابط). ابحث عن "تجريبي" واستبدلها قبل النشر.
 */
export const invitation = {
  isDemo: true,

  couple: {
    groom: { ar: "يزن", en: "Yazan", initialAr: "ي", initialEn: "Y" },
    bride: { ar: "ليان", en: "Layan", initialAr: "ل", initialEn: "L" },
    first: "groom" as "groom" | "bride",
    joinerAr: "و",
    joinerEn: "&",
  },

  event: {
    typeAr: "حفل زفاف",
    // الجمعة 18 حزيران 2027
    startLocal: "2027-06-18T19:00:00",
    endLocal: "2027-06-18T23:00:00",
    timeZone: "Asia/Hebron",
    weekStartsOn: 6, // 6 = السبت، 0 = الأحد
    calendarMonthsBefore: 3, // التقويم يبدأ من آذار 2027
  },

  venue: {
    nameAr: "قاعة بيت الياسمين",
    addressAr: "شارع تجريبي، حي تجريبي، غزة",
    // رابط تجريبي على مستوى المدينة فقط، وليس موقع قاعة حقيقية
    mapUrl: "https://www.google.com/maps/search/?api=1&query=%D8%BA%D8%B2%D8%A9",
    // ضع هنا رابط src من: Google Maps ← مشاركة ← تضمين خريطة. القيمة null تخفي الخريطة المضمّنة
    mapEmbedUrl: null as string | null,
    notes: [
      { title: "المواقف", body: "المواقف متاحة للضيوف بجانب المدخل الرئيسي." },
      { title: "الوصول", body: "تُفتح الأبواب قبل بداية الحفل بنصف ساعة." },
    ],
  },

  copy: {
    cover: {
      line: "دعوة مخبّأة تحت اللمعة",
      blow: "انفخ على الشاشة",
      orTap: "أو اضغط",
      desktop: "اضغط على اللمعة",
      skip: "تخطي",
      listening: "نسمعك… انفخ الآن",
      ariaLabel: "افتح دعوة الزفاف",
      blowThreshold: 0.16, // حساسية النفخ (RMS) — ارفعها إن فتحت الدعوة بالضجيج
      blowFrames: 6,
    },
    hero: {
      line: "بحضور عائلتيهما",
      invite: "يتشرفان بدعوتكم لحفل زفافهما",
      scroll: "مرّر للأسفل",
    },
    letter: {
      greeting: "أهلنا وأحبّتنا،",
      paragraphs: [
        "لكل حكاية ليلة تُروى بعدها طويلًا، وليلتنا اقتربت.",
        "نجتمع فيها بمن علّمونا المحبة، وبمن رافقوا خطانا حتى وصلنا إلى هذا الباب. ولا نتخيّل أن نعبره إلا وأنتم معنا.",
        "شاركونا الدعاء والفرح، ودعوا لنا صورة تجمعنا بكم نعود إليها كلما اشتقنا إلى هذا المساء.",
      ],
      closing: "بكم يكتمل فرحنا.",
      // التوقيع يُشتق من couple
    },
    saveTheDate: { title: "احفظوا الموعد", button: "أضف للتقويم" },
    schedule: { title: "برنامج الأمسية" },
    venue: { title: "مكان الحفل", button: "افتح الخريطة" },
    dressCode: { title: "قواعد اللباس" },
    wishes: { title: "أمنيات صغيرة" },
    faq: { title: "أسئلة قد تخطر لكم" },
    countdown: {
      title: "حتى نلتقي",
      days: "يوم",
      hours: "ساعة",
      minutes: "دقيقة",
      today: "الليلة ليلتنا، وننتظركم بكل الحب.",
      after: "شكرًا لأنكم كنتم جزءًا من أجمل ليالينا.",
    },
    closing: { line: "نلقاكم على خير، والقلوب عامرة بالفرح." },
  },

  schedule: [
    { time: "19:00", title: "استقبال الضيوف", description: "قهوة عربية وتمر عند المدخل، ومتّسع للسلام قبل أن تبدأ الأمسية." },
    { time: "19:45", title: "زفّة العروسين", description: "ندخل معًا على وقع الدفوف. نحب أن نراكم واقفين حولنا." },
    { time: "20:30", title: "العشاء", description: "مائدة من أطباق البيت الفلسطيني." },
    { time: "21:30", title: "الدبكة", description: "الحلقة مفتوحة للجميع، لمن يتقنها ولمن يتعلّمها الليلة." },
    { time: "22:30", title: "قطع الكعكة", description: "لحظة حلوة وصورة جماعية قبل الوداع." },
  ],

  dressCode: {
    enabled: true,
    description: "لباس رسمي بألوان دافئة تنسجم مع أجواء المساء. هذه الأقمشة والألوان للاستلهام، والأهم أن ترتاحوا بما تلبسون.",
    fabrics: [
      { image: "/media/fabrics/wine-velvet.jpg", captionAr: "مخمل عنابي", alt: "قماش مخمل عنابي بطيّات ناعمة" },
      { image: "/media/fabrics/olive-satin.jpg", captionAr: "ساتان زيتي", alt: "قماش ساتان بلون زيتي" },
      { image: "/media/fabrics/champagne-satin.jpg", captionAr: "ساتان شامبين", alt: "قماش ساتان بلون الشامبين" },
      { image: "/media/fabrics/black-wool.jpg", captionAr: "صوف أسود", alt: "قماش صوف أسود لبدلة رسمية" },
    ],
    colors: [
      { nameAr: "عنابي", hex: "#6b1226" },
      { nameAr: "زيتي", hex: "#56582f" },
      { nameAr: "شامبين", hex: "#cfae84" },
      { nameAr: "وردي ترابي", hex: "#b98379" },
      { nameAr: "أسود", hex: "#17141a" },
    ],
    rows: [
      { label: "للنساء", text: "فساتين سهرة أو أثواب مطرّزة بالألوان الدافئة." },
      { label: "للرجال", text: "بدلة داكنة، وربطة العنق اختيارية." },
      { label: "يُرجى تجنب", text: "الأبيض والعاجي، فهما للعروس، والملابس الرياضية." },
    ],
  },

  wishes: {
    enabled: true,
    items: [
      { title: "الهدايا", body: "حضوركم هو الهدية التي ننتظرها." },
      { title: "الأطفال", body: "نحب أطفالكم، وقد خصّصنا هذه الأمسية للكبار." },
      { title: "الهواتف", body: "نرجو إبقاءها صامتة أثناء الزفّة. سنشارككم الصور بعدها." },
    ],
  },

  rsvp: {
    enabled: true,
    storage: "demo" as "neon" | "google-sheet" | "demo",
    deadline: "2027-06-04",
    askGuestsCount: true,
    maxGuests: 4,
    copy: {
      title: "تأكيد الحضور",
      intro: "يسعدنا أن نعرف ردّكم قبل {deadline}.",
      name: "الاسم الكامل",
      attendance: "هل ستحضرون؟",
      options: [
        { value: "yes", label: "سأحضر بكل سرور" },
        { value: "maybe", label: "لم أتأكد بعد" },
        { value: "no", label: "أعتذر عن الحضور" },
      ],
      guests: "عدد الحضور، وأنت منهم",
      note: "رسالة للعروسين (اختياري)",
      submit: "أرسل الرد",
      sending: "جارٍ إرسال ردّك…",
      successYes: "وصلنا ردّك. ننتظرك بفرح.",
      successMaybe: "وصلنا ردّك. يمكنك إرسال رد جديد حين تتأكد.",
      successNo: "وصلنا ردّك. سنفتقدك في هذه الليلة.",
      error: "لم يصل ردّك. تحقّق من الاتصال ثم أعد الإرسال، وما كتبته محفوظ.",
      retry: "أعد الإرسال",
      nameRequired: "اكتب اسمك الكامل.",
      attendanceRequired: "اختر إجابة واحدة.",
      demoNotice: "نموذج تجريبي: لا تُحفظ الردود بعد.",
      floatingButton: "أكّد حضورك",
      closed: "انتهى موعد الرد. تواصلوا مع العائلة مباشرة.",
    },
  },

  faq: {
    enabled: true,
    items: [
      { q: "متى يُفضَّل الوصول؟", a: "عند السابعة مساءً، لتكونوا معنا قبل الزفّة." },
      { q: "هل يمكنني إحضار مرافق؟", a: "نعم، اكتب عدد الحضور معك في نموذج تأكيد الحضور." },
      { q: "لديّ طلب خاص للطعام، ماذا أفعل؟", a: "اكتبه في خانة الرسالة عند تأكيد الحضور." },
      { q: "هل المكان مناسب للكراسي المتحركة؟", a: "إجابة تجريبية: تأكدوا من القاعة ثم اكتبوا التفاصيل هنا." },
    ],
  },

  /**
   * قصة الخاتمين ثلاثية الأبعاد: بتتحرك مع السكرول بعد الرسالة.
   * كل سطر بيبين بمرحلة: الخاتمين بعاد، بيتشابكوا، المشهد بيلف. آخر سطر بيبين تحته التاريخ.
   * غيّر الأسماء بآخر سطر لما تغيّر أسماء العروسين.
   */
  rings: {
    enabled: true,
    lines: [
      { title: "خاتمان", body: "لكلٍّ منّا طريقه، حتى التقينا." },
      { title: "ووعدٌ واحد", body: "يتشابك الدربان، ولا يفترقان." },
      { title: "يزن و ليان", body: "نبدأ الحكاية معًا." },
    ],
  },

  /**
   * لقطات متحركة داخل الأقسام (مثل الريل). كل لقطة: صورة أولى + فيديو طولي للجوال + فيديو عرضي للشاشات الكبيرة.
   * الملفات بمجلد public/media/moments، وطريقة تجهيزها بملف docs/moments.md.
   * enabled: false بتخفي اللقطة لحد ما تحط ملفاتها.
   */
  moments: {
    // دخول القاعة: بيحل محل صورة القاعة بقسم «مكان الحفل». بيشتغل مرة وبيوقف على آخر لقطة
    venueEntrance: {
      enabled: true,
      poster: "/media/venue.jpg",
      mobile: "/media/moments/venue-entrance-mobile.mp4",
      desktop: "/media/moments/venue-entrance-desktop.mp4",
      loop: false,
    },
    // الرقصة الأولى: لقطة بعرض الشاشة بعد البرنامج. فعّلها بعد ما تحط الملفات الثلاثة
    firstDance: {
      enabled: false,
      titleAr: "رقصتنا الأولى",
      captionAr: "على أنغام الدفوف، بين أهلنا وأحبّتنا",
      poster: "/media/moments/first-dance-poster.jpg",
      mobile: "/media/moments/first-dance-mobile.mp4",
      desktop: "/media/moments/first-dance-desktop.mp4",
      alt: "العروسان يرقصان رقصتهما الأولى تحت أضواء القاعة",
      loop: true,
      /**
       * بديل أحلى من الفيديو: سلسلة صور بتتحرك مع الماوس (وبالسحب على الجوال).
       * لما تكون enabled بتاخد مكان الفيديو. الصور: 001.webp لـ048.webp بكل مجلد. التفاصيل بملف docs/moments.md.
       */
      frames: {
        enabled: false,
        count: 48,
        mobile: "/media/moments/dance/mobile/{n}.webp",
        desktop: "/media/moments/dance/desktop/{n}.webp",
        hintDesktop: "حرّكوا الماوس… ويرقصان",
        hintTouch: "اسحبوا بإصبعكم… ويرقصان",
      },
    },
  },

  music: { enabled: false, src: null as string | null, title: "" },

  theme: {
    wine: "#1a0207",
    velvet: "#4a0915",
    ruby: "#8f1426",
    gold: "#d9b47c",
    ivory: "#f7eee6",
  },

  media: {
    cover: "/media/cover.jpg",
    coverDesktop: "/media/cover-desktop.jpg",
    openingMobile: "/media/opening-mobile.mp4",
    openingDesktop: "/media/opening-desktop.mp4",
    heroMobile: "/media/hero-mobile.jpg",
    heroDesktop: "/media/hero-desktop.jpg",
    seal: "/media/seal.webp",
    letterBgMobile: "/media/letter-bg-mobile.jpg",
    letterBgDesktop: "/media/letter-bg-desktop.jpg",
    envelope: {
      back: "/media/envelope/envelope-back.webp",
      front: "/media/envelope/envelope-front.webp",
      flapOpen: "/media/envelope/envelope-flap-open.webp",
      flapClosed: "/media/envelope/envelope-flap-closed.webp",
      card: "/media/envelope/letter-card.webp",
    },
    textures: {
      paper: "/media/textures/paper-ivory.jpg",
      calendarPaper: "/media/textures/paper-calendar.jpg",
      embossed: "/media/textures/paper-embossed-9slice.jpg",
      grain: "/media/textures/grain.png",
    },
    svg: {
      laceEdge: "/media/svg/lace-edge.svg",
      laceEdgeDark: "/media/svg/lace-edge-dark.svg",
      divider: "/media/svg/divider.svg",
      ovalFrame: "/media/svg/oval-frame.svg",
      dayRing: "/media/svg/day-ring.svg",
      calendarRing: "/media/svg/calendar-ring.svg",
    },
    venue: "/media/venue.jpg",
    venueAlt: "قاعة حجرية بأقواس، وشموع على جانبي ممر عنابي",
    og: "/media/og.jpg",
  },

  seo: {
    title: "دعوة زفاف يزن وليان",
    description: "الجمعة 18 حزيران 2027. افتحوا الدعوة، ففيها ليلة ننتظركم فيها.",
  },
} as const;

export type Invitation = typeof invitation;
