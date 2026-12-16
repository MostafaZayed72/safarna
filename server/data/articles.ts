export interface ArticleSection {
  id: string
  heading: { ar: string; en: string }
  paragraphs: { ar: string[]; en: string[] }
  bullets?: { ar: string[]; en: string[] }
  tip?: { ar: string; en: string }
}

export interface ArticleFaq {
  question: { ar: string; en: string }
  answer: { ar: string; en: string }
}

export interface ArticleRecord {
  id: string
  slug: string
  category: 'corporate' | 'vip' | 'fleet'
  categoryLabel: { ar: string; en: string }
  title: { ar: string; en: string }
  excerpt: { ar: string; en: string }
  seoTitle: { ar: string; en: string }
  seoDescription: { ar: string; en: string }
  keywords: { ar: string[]; en: string[] }
  image: string
  imageAlt: { ar: string; en: string }
  author: { ar: string; en: string }
  readingTimeMinutes: number
  publishedAt: string // ISO 8601 with timezone offset (+02:00 Cairo)
  sections: ArticleSection[]
  faqs: ArticleFaq[]
}

export const ARTICLES: ArticleRecord[] = [
  {
    id: 'art-01',
    slug: 'employee-shuttle-contracts-guide-egypt',
    category: 'corporate',
    categoryLabel: {
      ar: 'نقل الموظفين والشركات',
      en: 'Corporate Shuttles'
    },
    title: {
      ar: 'دليل الشركات والمصانع لاختيار أفضل شركة نقل موظفين في مصر 2027',
      en: 'The Complete Guide for Egyptian Companies to Choosing an Employee Shuttle Partner in 2027'
    },
    excerpt: {
      ar: 'تعرف على أهم معايير التعاقد مع شركة نقل موظفين محترفة في القاهرة والجيزة والمدن الصناعية، وكيف تختار بين الهاي إيس والكوستر وأتوبيس 50 راكب لتقليل التكلفة وضمان انضباط الورديات.',
      en: 'Discover the key criteria for contracting a professional employee shuttle company in Cairo, Giza, and industrial zones—and how to choose between HiAce, Coaster, and 50-passenger coaches.'
    },
    seoTitle: {
      ar: 'أفضل شركة نقل موظفين في مصر | دليل تعاقدات الشركات والمصانع - سفرنا',
      en: 'Best Employee Shuttle Service in Egypt | Corporate & Factory Contracts - Safarna'
    },
    seoDescription: {
      ar: 'دليل شامل لتعاقدات نقل الموظفين والعمال للشركات والمصانع في مصر. أسطول حديث (هاي إيس، كوستر، أتوبيس 50 راكب)، التزام بالمواعيد، وتتبع GPS مع شركة سفرنا للنقل السياحي.',
      en: 'Comprehensive guide to corporate and factory employee shuttle contracts in Egypt. Modern fleet (HiAce, Coaster, 50-seat coaches), strict punctuality, and GPS tracking by Safarna.'
    },
    keywords: {
      ar: [
        'شركة نقل موظفين',
        'تعاقدات نقل موظفين في مصر',
        'تأجير أتوبيسات للشركات والمصانع',
        'خطوط سير موظفين القاهرة والجيزة',
        'أتوبيسات نقل عمال مكيفة',
        'نقل موظفين العاشر من رمضان وأكتوبر',
        'سفرنا للنقل السياحي'
      ],
      en: [
        'employee shuttle service Egypt',
        'corporate transportation contracts Cairo',
        'factory staff bus rental Egypt',
        'staff commute solutions New Cairo',
        'Safarna Transportation'
      ]
    },
    image: '/images/articles/employee-shuttle-contracts-egypt.jpg',
    imageAlt: {
      ar: 'أسطول شركة سفرنا لنقل الموظفين أمام مقر شركة حديث في القاهرة الجديدة',
      en: 'Safarna modern corporate shuttle coach and HiAce van parked in front of a modern business park in New Cairo'
    },
    author: {
      ar: 'فريق التحرير – سفرنا للنقل السياحي',
      en: 'Editorial Team – Safarna Transportation'
    },
    readingTimeMinutes: 6,
    publishedAt: '2026-12-15T15:00:00+02:00',
    sections: [
      {
        id: 'why-shuttle-matters',
        heading: {
          ar: 'لماذا أصبح نقل الموظفين المنظم استثماراً أساسياً للشركات والمصانع؟',
          en: 'Why Structured Employee Transportation Is a Strategic Investment'
        },
        paragraphs: {
          ar: [
            'في بيئة العمل التنافسية داخل مصر—سواء في المناطق الإدارية بالتجمع الخامس والقرية الذكية والعاصمة الإدارية، أو في المدن الصناعية مثل العاشر من رمضان والسادس من أكتوبر والسادات وبدر—يمثل انتظام وصول الموظفين في مواعيدهم عاملاً حاسماً في استقرار الإنتاجية.',
            'الاعتماد على المواصلات العشوائية يعرض الموظفين للإجهاد والتأخير، ويرفع معدل دوران العمالة. في المقابل، يوفر التعاقد مع شركة نقل موظفين متخصصة مثل «سفرنا للنقل السياحي» راحة يومية للفريق، وتقليلاً مباشراً في نسب التأخير والغياب.'
          ],
          en: [
            'Across Egypt’s fast-growing business districts—such as New Cairo, Smart Village, and the New Administrative Capital—as well as major industrial zones like 10th of Ramadan, 6th of October, Sadat City, and Badr, punctual employee arrival is critical to operational continuity.',
            'Relying on fragmented public transit increases employee fatigue and turnover. Partnering with a dedicated corporate shuttle provider like Safarna Transportation ensures daily comfort, higher retention, and measurable punctuality.'
          ]
        },
        tip: {
          ar: 'نصيحة لإدارة الموارد البشرية: تقليل زمن التنقل اليومي للموظف بمقدار 30 دقيقة يرفع الرضا الوظيفي بنسبة تتجاوز 25% في الشركات والمصانع.',
          en: 'HR Tip: Reducing an employee’s daily commute stress by just 30 minutes significantly boosts job satisfaction and shift attendance.'
        }
      },
      {
        id: 'fleet-selection',
        heading: {
          ar: 'كيف تختار المركبة المناسبة لعدد الموظفين وخط السير؟',
          en: 'How to Choose the Right Vehicle Class for Your Workforce'
        },
        paragraphs: {
          ar: [
            'اختيار الفئة الصحيحة من الأسطول يضمن لك أعلى كفاءة تشغيلية بدون دفع تكاليف إضافية لمقاعد شاغرة:'
          ],
          en: [
            'Selecting the right vehicle category optimizes your monthly budget without paying for unused capacity:'
          ]
        },
        bullets: {
          ar: [
            'تويوتا هاي إيس (13 – 14 راكب): مثالية للفرق الإدارية، الورديات الصغيرة، والمناطق السكنية ذات الشوارع المتوسطة.',
            'تويوتا كوستر (24 – 28 راكب): الخيار الأمثل للشركات المتوسطة وخطوط التجمع الرئيسية داخل القاهرة الكبرى والجيزة.',
            'أتوبيس سياحي 50 راكب: مصمم للمصانع الكبرى والجامعات ومراكز الأعمال ذات الكثافة العالية وخطوط المحافظات.',
            'سيارات ملاكي لاموزين VIP: مخصصة لتنقلات المديرين التنفيذيين والوفود الزائرة بين الفروع والمطارات.'
          ],
          en: [
            'Toyota HiAce (13–14 Passengers): Ideal for administrative teams, smaller shifts, and residential pickup routes.',
            'Toyota Coaster (24–28 Passengers): The balanced choice for mid-sized offices and main commuter corridors across Greater Cairo.',
            '50-Passenger Coach: Built for large factories, universities, and high-density inter-governorate routes.',
            'VIP Executive Limousine: Dedicated for C-level executives, visiting partners, and airport-to-office transfers.'
          ]
        }
      },
      {
        id: 'contract-standards',
        heading: {
          ar: '5 معايير أساسية يجب توافرها قبل توقيع عقد نقل الموظفين',
          en: '5 Essential Standards to Verify Before Signing a Shuttle Contract'
        },
        paragraphs: {
          ar: [
            'قبل اختيار شركة نقل الموظفين، تأكد من وجود بنود واضحة تضمن استمرارية الخدمة طوال العام دون أعطال مفاجئة:'
          ],
          en: [
            'Before finalizing your corporate shuttle agreement, verify these operational guarantees to avoid service disruptions:'
          ]
        },
        bullets: {
          ar: [
            'توفير مركبة بديلة فورية (Backup Fleet) خلال دقائق في حال حدوث أي طارئ فني.',
            'صيانة وقائية دورية وتكييف قوي يعمل بكفاءة طوال أشهر الصيف.',
            'سائقون محترفون مرخصون ذوو خبرة طويلة بالطرق السريعة والمناطق الصناعية.',
            'مرونة تعديل خطوط السير ونقاط التجمع بناءً على تغييرات الموارد البشرية.',
            'متابعة تشغيلية على مدار 24 ساعة وتقارير التزام دورية للإدارة.'
          ],
          en: [
            'Immediate standby backup vehicles to guarantee zero missed shifts.',
            'Scheduled preventive maintenance and heavy-duty air conditioning year-round.',
            'Licensed, vetted professional captains experienced in highway and industrial routes.',
            'Flexible route optimization as your workforce expands or shifts change.',
            '24/7 dispatch support and transparent punctuality reporting.'
          ]
        }
      },
      {
        id: 'why-safarna',
        heading: {
          ar: 'كيف تدير «سفرنا» تعاقدات الشركات والمصانع باحترافية؟',
          en: 'How Safarna Delivers Reliable Corporate Shuttle Contracts'
        },
        paragraphs: {
          ar: [
            'في شركة سفرنا للنقل السياحي، نضع خطة تشغيل مخصصة لكل شركة أو مصنع تبدأ بدراسة خريطة سكن الموظفين، وتحديد أسرع نقاط التجمع، ثم تخصيص المركبات والسائقين الثابتين لكل خط سير.',
            'نخدم كافة محافظات مصر بخطوط يومية منتظمة، مع فواتير ضريبية رسمية، وعقود شهرية وسنوية مرنة تناسب الشركات الناشئة والمصانع الكبرى على حد سواء.'
          ],
          en: [
            'At Safarna Transportation, every corporate contract starts with route mapping based on employee residential clusters, selecting optimal pickup points, and assigning dedicated vehicles and captains.',
            'We operate daily across all Egyptian governorates with official invoicing and flexible monthly or annual terms tailored for startups and large industrial enterprises alike.'
          ]
        }
      }
    ],
    faqs: [
      {
        question: {
          ar: 'هل توفر شركة سفرنا تعاقدات نقل موظفين للمصانع بنظام الورديات؟',
          en: 'Does Safarna provide multi-shift shuttle contracts for factories?'
        },
        answer: {
          ar: 'نعم، نوفر خطوط سير منتظمة على مدار 24 ساعة تغطي جميع الورديات الصباحية والمسائية والليلية للمصانع والشركات في كافة المناطق الصناعية بمصر.',
          en: 'Yes, we operate 24/7 covering morning, evening, and night shifts for factories and corporate campuses across all Egyptian industrial zones.'
        }
      },
      {
        question: {
          ar: 'ما أقل عدد مركبات لبدء تعاقد شركة؟',
          en: 'What is the minimum fleet size to start a corporate contract?'
        },
        answer: {
          ar: 'يمكنك بدء التعاقد بداية من مركبة واحدة (هاي إيس أو كوستر أو أتوبيس 50 راكب) مع إمكانية التوسع وإضافة خطوط جديدة في أي وقت.',
          en: 'You can start with as little as a single vehicle (HiAce, Coaster, or 50-seat Coach) and scale up seamlessly as your team grows.'
        }
      }
    ]
  },
  {
    id: 'art-02',
    slug: 'cairo-airport-vip-limousine-service',
    category: 'vip',
    categoryLabel: {
      ar: 'رحلات VIP وليموزين',
      en: 'VIP & Limousine'
    },
    title: {
      ar: 'ليموزين مطار القاهرة وتأجير سيارات VIP: دليلك لتنقلات رجال الأعمال والخصوصية',
      en: 'Cairo Airport VIP Limousine & Executive Car Rental: The Complete Business Travel Guide'
    },
    excerpt: {
      ar: 'كل ما تحتاج معرفته عن خدمة ليموزين مطار القاهرة ومطار سفنكس وبرج العرب: استقبال فوري، متابعة مواعيد الرحلات، وتوصيل VIP لجميع محافظات مصر بأعلى درجات الراحة والأمان.',
      en: 'Everything you need to know about VIP limousine transfers from Cairo, Sphinx, and Borg El Arab airports—flight tracking, executive comfort, and nationwide intercity rides.'
    },
    seoTitle: {
      ar: 'ليموزين مطار القاهرة VIP | حجز سيارة بسائق لجميع المحافظات - سفرنا',
      en: 'Cairo Airport VIP Limousine | Executive Chauffeur Across Egypt - Safarna'
    },
    seoDescription: {
      ar: 'احجز ليموزين مطار القاهرة ومطار سفنكس بأحدث السيارات الملاكي VIP بسائق خاص محترف. توصيل مباشر إلى الإسكندرية، العاصمة الإدارية، وجميع المحافظات على مدار 24 ساعة.',
      en: 'Book Cairo & Sphinx Airport VIP limousine transfers with professional chauffeurs. Direct luxury rides to Alexandria, New Capital, and all Egyptian governorates 24/7.'
    },
    keywords: {
      ar: [
        'ليموزين مطار القاهرة',
        'تأجير سيارات VIP في مصر',
        'توصيل من مطار القاهرة للمحافظات',
        'سيارة بسائق لرجال الأعمال',
        'ليموزين مطار سفنكس',
        'أسعار ليموزين مطار القاهرة',
        'سفرنا للنقل السياحي'
      ],
      en: [
        'Cairo airport limousine service',
        'VIP car rental with driver Egypt',
        'executive chauffeur Cairo',
        'Sphinx airport transfer',
        'private limousine Egypt'
      ]
    },
    image: '/images/articles/cairo-airport-vip-limousine.jpg',
    imageAlt: {
      ar: 'سيارة ليموزين سوداء فاخرة من أسطول سفرنا أمام صالة كبار الزوار في المطار',
      en: 'Sleek black executive VIP limousine parked outside a modern international airport terminal at dusk'
    },
    author: {
      ar: 'فريق التحرير – سفرنا للنقل السياحي',
      en: 'Editorial Team – Safarna Transportation'
    },
    readingTimeMinutes: 5,
    publishedAt: '2026-12-17T17:00:00+02:00',
    sections: [
      {
        id: 'vip-airport-experience',
        heading: {
          ar: 'ما الذي يميز خدمة ليموزين مطار القاهرة الاحترافية عن التاكسي العادي؟',
          en: 'What Sets Professional Airport Limousine Service Apart?'
        },
        paragraphs: {
          ar: [
            'بعد رحلة طيران طويلة، آخر ما يتمناه المسافر أو رجل الأعمال هو الانتظار في زحام المطار أو التفاوض على الأجرة. خدمة «ليموزين مطار القاهرة» من سفرنا تضمن لك سيارة حديثة مجهزة بالكامل تنتظرك قبل موعد هبوط الطائرة.',
            'يقوم فريق التشغيل بمتابعة رقم الرحلة الجوية لحظة بلحظة، بحيث يتم تعديل موعد الاستقبال تلقائياً إذا تأخرت الطائرة أو وصلت مبكراً بدون أي رسوم انتظار إضافية غير متوقعة.'
          ],
          en: [
            'After a long flight, the last thing an executive or family wants is waiting in airport queues or negotiating fares. Safarna’s Cairo Airport Limousine service guarantees a modern, climate-controlled sedan waiting for you before touchdown.',
            'Our dispatch team monitors your flight number in real time, automatically adjusting pickup times for early arrivals or delays.'
          ]
        },
        tip: {
          ar: 'معلومة مهمة: احجز سيارتك قبل موعد السفر بـ 24 ساعة على الأقل لضمان تخصيص الفئة المطلوبة وتأكيد بيانات الكابتن.',
          en: 'Pro Tip: Reserve your airport transfer at least 24 hours ahead to guarantee your preferred executive vehicle class and captain details.'
        }
      },
      {
        id: 'executive-features',
        heading: {
          ar: 'تجهيزات أسطول الملاكي اللاموزين لرجال الأعمال والوفود',
          en: 'Executive Amenities Inside Safarna’s VIP Sedans'
        },
        paragraphs: {
          ar: [
            'تم تصميم فئة الملاكي اللاموزين في سفرنا لتكون بمثابة مكتب متنقل مريح وهادئ أثناء تنقلاتك بين الاجتماعات أو المحافظات:'
          ],
          en: [
            'Safarna’s VIP limousine fleet is curated to serve as a quiet, comfortable mobile workspace between meetings and governorates:'
          ]
        },
        bullets: {
          ar: [
            'مقاعد جلد فاخرة ومساحة أرجل واسعة لرحلات المسافات الطويلة.',
            'تكييف مركزي فائق الكفاءة وعزل صوتي ممتاز داخل المقصورة.',
            'شواحن سريعة وخدمة واي فاي لإنجاز أعمالك أثناء الطريق.',
            'سائقون محترفون بزي رسمي والتزام تام بالخصوصية وآداب الضيافة.'
          ],
          en: [
            'Premium leather seating with generous legroom for intercity comfort.',
            'Dual-zone climate control and superior cabin acoustic insulation.',
            'Fast charging ports and onboard Wi-Fi to stay productive on the move.',
            'Uniformed, vetted VIP captains committed to discretion and punctuality.'
          ]
        }
      },
      {
        id: 'intercity-routes',
        heading: {
          ar: 'تغطية شاملة من المطارات إلى جميع محافظات مصر',
          en: 'Direct Airport Transfers to Every Egyptian Governorate'
        },
        paragraphs: {
          ar: [
            'لا تقتصر خدماتنا على داخل القاهرة الكبرى فقط، بل نوفر توصيل VIP مباشر من مطار القاهرة الدولي، مطار سفنكس، ومطار برج العرب إلى الإسكندرية، الساحل الشمالي، العين السخنة، العاصمة الإدارية، مدن الدلتا، ومدن الصعيد.',
            'كما يمكنك حجز السيارة بنظام الذهاب فقط أو الذهاب والعودة أو التفرغ اليومي لحضور المؤتمرات والمعارض الدولية.'
          ],
          en: [
            'Beyond Greater Cairo, we provide direct VIP transfers from Cairo International, Sphinx, and Borg El Arab airports to Alexandria, the North Coast, Ain Sokhna, the New Administrative Capital, Delta cities, and Upper Egypt.',
            'Choose between one-way transfers, round-trip bookings, or full-day chauffeur standby for conferences and corporate roadshows.'
          ]
        }
      }
    ],
    faqs: [
      {
        question: {
          ar: 'هل تشمل خدمة ليموزين مطار القاهرة الانتظار في حال تأخر الطائرة؟',
          en: 'Does Cairo Airport limousine service include flight delay waiting?'
        },
        answer: {
          ar: 'نعم، نتابع رقم رحلتك الجوية بشكل مباشر ونضبط موعد تحرك الكابتن تلقائياً بما يتناسب مع وقت الهبوط الفعلي.',
          en: 'Yes, we track your flight number in real time and automatically adjust your captain’s arrival to match your actual landing time.'
        }
      },
      {
        question: {
          ar: 'كم عدد الركاب والحقائب المسموح به في فئة الملاكي اللاموزين؟',
          en: 'How many passengers and bags fit in a VIP limousine?'
        },
        answer: {
          ar: 'تتسع السيارة الملاكي اللاموزين لـ 1 إلى 3 ركاب مع حقيبتين كبيرتين وحقيبة يد بكل راحة. للمجموعات الأكبر نرشح فئة تويوتا هاي إيس.',
          en: 'Our executive sedans comfortably accommodate 1 to 3 passengers with 2 large suitcases and carry-on bags. For larger groups, we recommend our Toyota HiAce.'
        }
      }
    ]
  },
  {
    id: 'art-03',
    slug: 'best-tourist-buses-vans-egypt-comparison',
    category: 'fleet',
    categoryLabel: {
      ar: 'الأسطول والرحلات السياحية',
      en: 'Fleet & Tourism'
    },
    title: {
      ar: 'أفضل أتوبيسات وفانات الرحلات السياحية في مصر: مقارنة بين هاي إيس وكوستر وأتوبيس 50 راكب',
      en: 'Best Tourist Buses & Vans in Egypt: HiAce vs. Coaster vs. 50-Passenger Coach'
    },
    excerpt: {
      ar: 'هل تخطط لرحلة عائلية، مصيف، أو رحلة جامعية؟ تعرف على الفروق العملية بين تويوتا هاي إيس وكوستر وأتوبيس 50 راكب من حيث السعة، التجهيزات، والتكلفة لكل راكب.',
      en: 'Planning a family getaway, coastal vacation, or university excursion? Compare Toyota HiAce, Toyota Coaster, and 50-passenger coaches across capacity, comfort, and value.'
    },
    seoTitle: {
      ar: 'تأجير أتوبيسات سياحية وهاي إيس وكوستر في مصر | مقارنة شاملة - سفرنا',
      en: 'Tourist Bus, HiAce & Coaster Rental in Egypt | Full Comparison - Safarna'
    },
    seoDescription: {
      ar: 'مقارنة شاملة لأفضل مركبات الرحلات السياحية في مصر: إيجار هاي إيس بالسائق، تأجير كوستر 28 راكب، وأتوبيس 50 راكب للرحلات والمصايف بين المحافظات مع سفرنا.',
      en: 'Compare Egypt’s top tourist transport options: Toyota HiAce with driver, 28-seat Coaster, and 50-passenger VIP coaches for intercity trips with Safarna.'
    },
    keywords: {
      ar: [
        'تأجير أتوبيسات سياحية في مصر',
        'إيجار هاي إيس بالسائق',
        'تأجير كوستر رحلات',
        'أتوبيس 50 راكب للرحلات',
        'رحلات سياحية بين المحافظات',
        'تأجير ميني باص سياحي',
        'سفرنا للنقل السياحي'
      ],
      en: [
        'tourist bus rental Egypt',
        'Toyota HiAce with driver Egypt',
        'Toyota Coaster rental Cairo',
        '50 passenger coach hire Egypt',
        'intercity group travel Egypt'
      ]
    },
    image: '/images/articles/tourist-buses-vans-egypt.jpg',
    imageAlt: {
      ar: 'أتوبيس سياحي حديث 50 راكب من أسطول سفرنا على طريق ساحلي في مصر',
      en: 'Modern luxury 50-passenger tourist coach driving along a scenic Egyptian coastal highway at sunset'
    },
    author: {
      ar: 'فريق التحرير – سفرنا للنقل السياحي',
      en: 'Editorial Team – Safarna Transportation'
    },
    readingTimeMinutes: 6,
    publishedAt: '2026-12-19T17:00:00+02:00',
    sections: [
      {
        id: 'choosing-tourist-vehicle',
        heading: {
          ar: 'كيف تختار وسيلة النقل المثالية لرحلتك السياحية في مصر؟',
          en: 'How to Choose the Ideal Vehicle for Your Egyptian Tour'
        },
        paragraphs: {
          ar: [
            'نجاح أي رحلة سياحية أو عائلية بين المحافظات—سواء إلى شرم الشيخ، الغردقة، دهب، الساحل الشمالي، الإسكندرية، أو الأقصر وأسوان—يعتمد بشكل رئيسي على راحة الطريق وجودة المركبة.',
            'اختيار الحجم المناسب لا يوفر لك المال فحسب، بل يضمن مساحة كافية للحقائب، وتكييفاً قوياً يتحمل درجات الحرارة، وثباتاً عالياً على الطرق السريعة.'
          ],
          en: [
            'The success of any intercity trip across Egypt—whether to Sharm El Sheikh, Hurghada, Dahab, the North Coast, Alexandria, or Luxor and Aswan—depends heavily on road comfort and vehicle reliability.',
            'Choosing the right vehicle size saves budget while ensuring ample luggage space, powerful AC, and smooth highway stability.'
          ]
        }
      },
      {
        id: 'hiace-vs-coaster-vs-coach',
        heading: {
          ar: 'مقارنة تفصيلية: هاي إيس vs كوستر vs أتوبيس 50 راكب',
          en: 'Detailed Comparison: HiAce vs. Coaster vs. 50-Passenger Coach'
        },
        paragraphs: {
          ar: [
            'إليك الفروق الجوهرية بين الفئات الثلاث الأكثر طلباً في الرحلات السياحية والجماعية:'
          ],
          en: [
            'Here is how our three most popular group travel categories compare:'
          ]
        },
        bullets: {
          ar: [
            'تويوتا هاي إيس (13 – 14 راكب): الأفضل للعائلات الكبيرة والمجموعات الصغيرة. يتميز بسقف عالٍ مريح، تكييف أمامي وخلفي، وسهولة الدخول إلى المناطق السياحية والفنادق.',
            'تويوتا كوستر (24 – 28 راكب): الخيار الذهبي لرحلات الجامعات والمدارس والشركات. مزود بمقاعد طيران قابلة للإمالة، شاشات عرض، ستائر بانورامية، وتكييف مركزي قوي.',
            'أتوبيس سياحي 50 راكب: مصمم للأفواج السياحية الكبرى والمؤتمرات. يوفر 50 مقعد VIP، مخازن حقائب سفلية ضخمة، حمام داخلي في الموديلات الطويلة، وأنظمة أمان أوروبية.'
          ],
          en: [
            'Toyota HiAce (13–14 Pax): Best for extended families and small groups. Features a high roof, dual AC, and agile access to hotels and resorts.',
            'Toyota Coaster (24–28 Pax): The gold standard for university trips and corporate retreats, with reclining airline seats, HD screens, and heavy-duty AC.',
            '50-Passenger VIP Coach: Built for large tour delegations and conferences, offering 50 reclining seats, massive under-floor luggage bays, onboard restroom, and European safety specs.'
          ]
        },
        tip: {
          ar: 'نصيحة لتوفير التكلفة: إذا كان عدد مجموعتك 18 شخصاً مع حقائب سفر كبيرة للمصايف، فإن حجز «كوستر 28 راكب» أريح وأوفر من حجز سيارتي هاي إيس.',
          en: 'Budget Tip: For groups of 16–22 travelers carrying large vacation luggage, booking one 28-seat Coaster is often more comfortable and economical than two separate vans.'
        }
      },
      {
        id: 'safety-and-booking',
        heading: {
          ar: 'لماذا يثق المسافرون في أسطول سفرنا للرحلات الطويلة؟',
          en: 'Why Travelers Trust Safarna for Long-Distance Egyptian Routes'
        },
        paragraphs: {
          ar: [
            'تخضع جميع مركبات سفرنا لفحص فني شامل قبل كل رحلة طويلة يشمل الإطارات، الفرامل، دورة التبريد، ونظافة المقصورة، مع التزام الكابتن بالسرعات القانونية وفترات الراحة الآمنة.',
            'يمكنك حجز رحلتك أونلاين خلال دقيقة واحدة عبر نموذج الحجز الفوري في الموقع لتصلك التسعيرة الرسمية وتأكيد الحجز فوراً.'
          ],
          en: [
            'Every Safarna vehicle undergoes a pre-trip technical inspection covering tires, brakes, cooling systems, and cabin sanitization, with captains strictly adhering to highway safety standards.',
            'You can book your trip online in under a minute via our instant booking form to receive fast confirmation and transparent pricing.'
          ]
        }
      }
    ],
    faqs: [
      {
        question: {
          ar: 'هل الأسعار تشمل السائق والوقود ورسوم الطرق؟',
          en: 'Do Safarna rental quotes include the driver, fuel, and highway tolls?'
        },
        answer: {
          ar: 'نعم، جميع رحلاتنا تشمل السائق المحترف، والوقود، وتصاريح الطريق، بحيث تعرف التكلفة الإجمالية بوضوح قبل التحرك بدون مصاريف خفية.',
          en: 'Yes, our trip quotes include a professional captain, fuel, and route fees—giving you clear, all-inclusive pricing with zero hidden charges.'
        }
      },
      {
        question: {
          ar: 'هل يمكن حجز أتوبيس سياحي لرحلة ذهاب وعودة مع المبيت؟',
          en: 'Can we book a tourist coach for multi-day round trips?'
        },
        answer: {
          ar: 'بالتأكيد، نوفر برامج ذهاب فقط، أو ذهاب وعودة في نفس اليوم، أو رحلات متعددة الأيام (شرم الشيخ، الغردقة، الأقصر وأسوان، الساحل الشمالي).',
          en: 'Absolutely. We support one-way transfers, same-day round trips, and multi-day tour itineraries across Egypt.'
        }
      }
    ]
  }
]
