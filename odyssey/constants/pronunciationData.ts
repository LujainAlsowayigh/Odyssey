// ─── Pronunciation Curriculum ──────────────────────────────────────────────
//
// Three games — all require speaking:
//
//   Game 1 · Sound Drill      – isolated phoneme practice (train the sound itself)
//   Game 2 · Echo Hero        – repeat words that contain difficult sounds
//   Game 3 · Phrase Coach     – produce complete phrases, assessed for fluency/rhythm

// ─── Game 1: Sound Drill ─────────────────────────────────────────────────────
// One round = one difficult phoneme. Child listens to the target sound,
// records themselves producing a practice word, and gets AI phoneme coaching.

export type SoundDrill = {
  id: string;
  soundLabel: string;       // e.g. "TH" — shown large in the UI
  soundEmoji: string;       // decorative emoji
  descEN: string;           // "as in THINK, THREE, THROW"
  descAR: string;
  ttsDemo: string;          // TTS says this to demonstrate the sound
  ttsDemoAR: string;
  practiceWord: string;     // what the child says (EN)
  practiceWordAR: string;   // what the child says (AR)
  practiceEmoji: string;
  targetPhoneme: string;    // sent to AI: "TH (voiceless dental fricative)"
  targetPhonemeAR: string;
  tipEN: string;            // how to produce this sound
  tipAR: string;
};

export const SOUND_DRILLS_EN: SoundDrill[] = [
  {
    id: 'th_voiceless',
    soundLabel: 'TH',
    soundEmoji: '👅',
    descEN: 'as in THINK, THREE, THROW',
    descAR: 'كما في think, three',
    ttsDemo: 'The TH sound... think... three... throw',
    ttsDemoAR: 'صوت TH... think... three',
    practiceWord: 'Think',
    practiceWordAR: 'Think',
    practiceEmoji: '💭',
    targetPhoneme: 'TH voiceless (as in think, three)',
    targetPhonemeAR: 'TH الصامتة',
    tipEN: 'Put your tongue between your teeth and blow air out gently.',
    tipAR: 'ضع لسانك بين أسنانك ونفّث الهواء برفق.',
  },
  {
    id: 'r_initial',
    soundLabel: 'R',
    soundEmoji: '🌈',
    descEN: 'as in RAINBOW, RED, RABBIT',
    descAR: 'كما في rainbow, red',
    ttsDemo: 'The R sound... rainbow... red... rabbit',
    ttsDemoAR: 'صوت R... rainbow... red',
    practiceWord: 'Rainbow',
    practiceWordAR: 'Rainbow',
    practiceEmoji: '🌈',
    targetPhoneme: 'R (English approximant, as in rainbow)',
    targetPhonemeAR: 'R الإنجليزية',
    tipEN: 'Curl the tip of your tongue back — don\'t let it touch anything!',
    tipAR: 'اثنِ طرف لسانك للخلف دون أن تلمس شيئاً.',
  },
  {
    id: 'sh_sound',
    soundLabel: 'SH',
    soundEmoji: '🤫',
    descEN: 'as in SHOE, SHIP, SHEEP',
    descAR: 'كما في shoe, ship',
    ttsDemo: 'The SH sound... shoe... ship... sheep',
    ttsDemoAR: 'صوت SH... shoe... ship',
    practiceWord: 'Shoe',
    practiceWordAR: 'Shoe',
    practiceEmoji: '👟',
    targetPhoneme: 'SH (palato-alveolar fricative)',
    targetPhonemeAR: 'SH',
    tipEN: 'Round your lips and push air through — like telling someone to be quiet!',
    tipAR: 'استدر شفتيك وادفع الهواء — كأنك تطلب الصمت!',
  },
  {
    id: 'l_sound',
    soundLabel: 'L',
    soundEmoji: '🦁',
    descEN: 'as in LION, LIGHT, LOVE',
    descAR: 'كما في lion, light',
    ttsDemo: 'The L sound... lion... light... love',
    ttsDemoAR: 'صوت L... lion... light',
    practiceWord: 'Lion',
    practiceWordAR: 'Lion',
    practiceEmoji: '🦁',
    targetPhoneme: 'L (alveolar lateral approximant)',
    targetPhonemeAR: 'L',
    tipEN: 'Touch the tip of your tongue to the ridge just behind your top teeth.',
    tipAR: 'المس طرف لسانك بالحافة خلف أسنانك العلوية مباشرة.',
  },
  {
    id: 'v_sound',
    soundLabel: 'V',
    soundEmoji: '🎻',
    descEN: 'as in VAN, VINE, VERY',
    descAR: 'كما في van, very',
    ttsDemo: 'The V sound... van... vine... very',
    ttsDemoAR: 'صوت V... van... vine',
    practiceWord: 'Very',
    practiceWordAR: 'Very',
    practiceEmoji: '✅',
    targetPhoneme: 'V (labiodental fricative)',
    targetPhonemeAR: 'V',
    tipEN: 'Touch your top teeth to your bottom lip and hum — your throat should vibrate!',
    tipAR: 'المس أسنانك العلوية بشفتك السفلى واُهمهم — يجب أن تشعر بالاهتزاز!',
  },
  {
    id: 'ch_sound',
    soundLabel: 'CH',
    soundEmoji: '🧀',
    descEN: 'as in CHEESE, CHAIR, CHICKEN',
    descAR: 'كما في cheese, chair',
    ttsDemo: 'The CH sound... cheese... chair... chicken',
    ttsDemoAR: 'صوت CH... cheese... chair',
    practiceWord: 'Cheese',
    practiceWordAR: 'Cheese',
    practiceEmoji: '🧀',
    targetPhoneme: 'CH (palato-alveolar affricate)',
    targetPhonemeAR: 'CH',
    tipEN: 'Start with your tongue touching the roof of your mouth, then let air burst through.',
    tipAR: 'ابدأ بلسانك ملامساً سقف فمك، ثم اترك الهواء يندفع.',
  },
  {
    id: 'w_sound',
    soundLabel: 'W',
    soundEmoji: '🌊',
    descEN: 'as in WATER, WORLD, WISH',
    descAR: 'كما في water, world',
    ttsDemo: 'The W sound... water... world... wish',
    ttsDemoAR: 'صوت W... water... world',
    practiceWord: 'Water',
    practiceWordAR: 'Water',
    practiceEmoji: '💧',
    targetPhoneme: 'W (labio-velar approximant)',
    targetPhonemeAR: 'W',
    tipEN: 'Round your lips tightly — like you\'re about to whistle — then say the word.',
    tipAR: 'استدر شفتيك بإحكام — كأنك على وشك الصفير — ثم قل الكلمة.',
  },
  {
    id: 'th_voiced',
    soundLabel: 'TH (soft)',
    soundEmoji: '🫧',
    descEN: 'as in THE, THIS, THERE',
    descAR: 'كما في the, this',
    ttsDemo: 'The voiced TH sound... the... this... there',
    ttsDemoAR: 'صوت TH الناعم... the... this',
    practiceWord: 'There',
    practiceWordAR: 'There',
    practiceEmoji: '👉',
    targetPhoneme: 'TH voiced (as in the, this, there)',
    targetPhonemeAR: 'TH الناعمة',
    tipEN: 'Same tongue position as TH — but this time, make your throat hum at the same time.',
    tipAR: 'نفس وضع اللسان في TH — لكن هذه المرة اجعل حنجرتك تُهمهم في نفس الوقت.',
  },
];

export const SOUND_DRILLS_AR: SoundDrill[] = [
  {
    id: 'ar_ain',
    soundLabel: 'ع',
    soundEmoji: '👁️',
    descEN: 'The ʕAYN sound — as in عَيْن, عِلْم',
    descAR: 'صوت العين — كما في عَيْن، عِلْم',
    ttsDemo: 'صوت العين... عين... علم... عمل',
    ttsDemoAR: 'صوت العين... عين... علم',
    practiceWord: 'عين',
    practiceWordAR: 'عين',
    practiceEmoji: '👁️',
    targetPhoneme: 'ع (pharyngeal approximant)',
    targetPhonemeAR: 'حرف العين',
    tipEN: 'Contract the back of your throat — like a gentle squeeze deep in your throat.',
    tipAR: 'اضغط مؤخرة حلقك بلطف — كأنك تعصر بلطف في عمق حلقك.',
  },
  {
    id: 'ar_qaf',
    soundLabel: 'ق',
    soundEmoji: '❤️',
    descEN: 'The QAF sound — as in قَلْب, قَمَر',
    descAR: 'صوت القاف — كما في قَلْب، قَمَر',
    ttsDemo: 'صوت القاف... قلب... قمر... قلم',
    ttsDemoAR: 'صوت القاف... قلب... قمر',
    practiceWord: 'قلب',
    practiceWordAR: 'قلب',
    practiceEmoji: '❤️',
    targetPhoneme: 'ق (uvular stop)',
    targetPhonemeAR: 'حرف القاف',
    tipEN: 'Make a K sound but from further back in your throat — near your uvula.',
    tipAR: 'انطق صوت K لكن من أعمق في حلقك — قرب اللهاة.',
  },
  {
    id: 'ar_ha',
    soundLabel: 'ح',
    soundEmoji: '😤',
    descEN: 'The ḤAʾ sound — as in حَقّ, حُب',
    descAR: 'صوت الحاء — كما في حَقّ، حُب',
    ttsDemo: 'صوت الحاء... حق... حب... حرية',
    ttsDemoAR: 'صوت الحاء... حق... حب',
    practiceWord: 'حب',
    practiceWordAR: 'حب',
    practiceEmoji: '💗',
    targetPhoneme: 'ح (pharyngeal fricative)',
    targetPhonemeAR: 'حرف الحاء',
    tipEN: 'Breathe out from deep in the throat — like you\'re fogging up a mirror.',
    tipAR: 'انفخ الهواء من عمق حلقك — كأنك تُبخّر مرآة.',
  },
  {
    id: 'ar_ghain',
    soundLabel: 'غ',
    soundEmoji: '🎭',
    descEN: 'The GHAYHN sound — as in غَنِيّ, غَيْر',
    descAR: 'صوت الغين — كما في غَنِيّ، غَيْر',
    ttsDemo: 'صوت الغين... غني... غير... غرفة',
    ttsDemoAR: 'صوت الغين... غني... غير',
    practiceWord: 'غرفة',
    practiceWordAR: 'غرفة',
    practiceEmoji: '🚪',
    targetPhoneme: 'غ (uvular fricative)',
    targetPhonemeAR: 'حرف الغين',
    tipEN: 'Like a French "R" — vibrate the back of your throat while breathing out.',
    tipAR: 'مثل الـ R الفرنسية — اجعل مؤخرة حلقك تهتز أثناء الزفير.',
  },
  {
    id: 'ar_dad',
    soundLabel: 'ض',
    soundEmoji: '💡',
    descEN: 'The ḌAAD sound — as in ضَوء, ضَرورة',
    descAR: 'صوت الضاد — كما في ضَوء، ضَرورة',
    ttsDemo: 'صوت الضاد... ضوء... ضرورة... ضيف',
    ttsDemoAR: 'صوت الضاد... ضوء... ضرورة',
    practiceWord: 'ضوء',
    practiceWordAR: 'ضوء',
    practiceEmoji: '💡',
    targetPhoneme: 'ض (emphatic lateral)',
    targetPhonemeAR: 'حرف الضاد',
    tipEN: 'Like a D sound but heavier — press the sides of your tongue against your upper teeth.',
    tipAR: 'مثل صوت D لكن أثقل — اضغط جانبي لسانك على أسنانك العلوية.',
  },
  {
    id: 'ar_thal',
    soundLabel: 'ذ',
    soundEmoji: '🔤',
    descEN: 'The DHAL sound — as in ذَهَب, ذَاكَ',
    descAR: 'صوت الذال — كما في ذَهَب، ذَاكَ',
    ttsDemo: 'صوت الذال... ذهب... ذاك... ذكي',
    ttsDemoAR: 'صوت الذال... ذهب... ذاك',
    practiceWord: 'ذهب',
    practiceWordAR: 'ذهب',
    practiceEmoji: '🥇',
    targetPhoneme: 'ذ (interdental fricative voiced)',
    targetPhonemeAR: 'حرف الذال',
    tipEN: 'Place your tongue between your teeth and hum — same as the English "TH" in "the".',
    tipAR: 'ضع لسانك بين أسنانك وأهمهم — نفس صوت TH في "the" الإنجليزية.',
  },
  {
    id: 'ar_kha',
    soundLabel: 'خ',
    soundEmoji: '✨',
    descEN: 'The KHAAH sound — as in خَيْر, خُبز',
    descAR: 'صوت الخاء — كما في خَيْر، خُبز',
    ttsDemo: 'صوت الخاء... خير... خبز... خريف',
    ttsDemoAR: 'صوت الخاء... خير... خبز',
    practiceWord: 'خير',
    practiceWordAR: 'خير',
    practiceEmoji: '☀️',
    targetPhoneme: 'خ (velar fricative voiceless)',
    targetPhonemeAR: 'حرف الخاء',
    tipEN: 'Make the sound you\'d make when clearing your throat — gently.',
    tipAR: 'انطق الصوت الذي تنطقه عند تنظيف حلقك — بلطف.',
  },
  {
    id: 'ar_sad',
    soundLabel: 'ص',
    soundEmoji: '🎯',
    descEN: 'The SAAD sound — as in صَبَاح, صَوت',
    descAR: 'صوت الصاد — كما في صَبَاح، صَوت',
    ttsDemo: 'صوت الصاد... صباح... صوت... صديق',
    ttsDemoAR: 'صوت الصاد... صباح... صوت',
    practiceWord: 'صباح',
    practiceWordAR: 'صباح',
    practiceEmoji: '🌅',
    targetPhoneme: 'ص (emphatic sibilant)',
    targetPhonemeAR: 'حرف الصاد',
    tipEN: 'Like an S sound but with your tongue pressing firmly on the bottom of your mouth.',
    tipAR: 'مثل صوت S لكن مع ضغط لسانك بقوة على قاع فمك.',
  },
];

// ─── Game 2: Echo Hero ────────────────────────────────────────────────────────
// Words that contain the difficult sounds from Game 1.
// Each word has a `targetSound` and `highlightPattern` so the UI can
// visually emphasize the tricky part.

export type EchoWord = {
  id: string;
  word: string;
  emoji: string;
  hint: string;            // phonetic guide
  targetSound: string;     // e.g. "TH"
  targetSoundAR: string;
  // Indices of characters that form the target sound (for highlighting)
  highlightStart: number;
  highlightEnd: number;
};

export const ECHO_WORDS_EN: EchoWord[] = [
  // TH sounds
  { id: 'think',    word: 'Think',    emoji: '💭', hint: 'THINK',    targetSound: 'TH',  targetSoundAR: 'TH',  highlightStart: 0, highlightEnd: 2 },
  { id: 'three',    word: 'Three',    emoji: '3️⃣', hint: 'THREE',    targetSound: 'TH',  targetSoundAR: 'TH',  highlightStart: 0, highlightEnd: 2 },
  { id: 'thunder',  word: 'Thunder',  emoji: '⛈️', hint: 'THUN-der', targetSound: 'TH',  targetSoundAR: 'TH',  highlightStart: 0, highlightEnd: 2 },
  // R sounds
  { id: 'rabbit',   word: 'Rabbit',   emoji: '🐰', hint: 'RAB-it',   targetSound: 'R',   targetSoundAR: 'R',   highlightStart: 0, highlightEnd: 1 },
  { id: 'rainbow',  word: 'Rainbow',  emoji: '🌈', hint: 'RAYN-bow', targetSound: 'R',   targetSoundAR: 'R',   highlightStart: 0, highlightEnd: 1 },
  { id: 'purple',   word: 'Purple',   emoji: '💜', hint: 'PUR-pul',  targetSound: 'R',   targetSoundAR: 'R',   highlightStart: 2, highlightEnd: 3 },
  // SH sounds
  { id: 'sheep',    word: 'Sheep',    emoji: '🐑', hint: 'SHEEP',    targetSound: 'SH',  targetSoundAR: 'SH',  highlightStart: 0, highlightEnd: 2 },
  { id: 'shoulder', word: 'Shoulder', emoji: '💪', hint: 'SHOHL-der',targetSound: 'SH',  targetSoundAR: 'SH',  highlightStart: 0, highlightEnd: 2 },
  { id: 'mushroom', word: 'Mushroom', emoji: '🍄', hint: 'MUSH-room',targetSound: 'SH',  targetSoundAR: 'SH',  highlightStart: 2, highlightEnd: 4 },
  // L sounds
  { id: 'light',    word: 'Light',    emoji: '💡', hint: 'LYTE',     targetSound: 'L',   targetSoundAR: 'L',   highlightStart: 0, highlightEnd: 1 },
  { id: 'lemon',    word: 'Lemon',    emoji: '🍋', hint: 'LEM-un',   targetSound: 'L',   targetSoundAR: 'L',   highlightStart: 0, highlightEnd: 1 },
  { id: 'world',    word: 'World',    emoji: '🌍', hint: 'WURLD',    targetSound: 'L',   targetSoundAR: 'L',   highlightStart: 3, highlightEnd: 4 },
  // V sounds
  { id: 'village',  word: 'Village',  emoji: '🏡', hint: 'VIL-ij',   targetSound: 'V',   targetSoundAR: 'V',   highlightStart: 0, highlightEnd: 1 },
  { id: 'violin',   word: 'Violin',   emoji: '🎻', hint: 'vy-uh-LIN',targetSound: 'V',   targetSoundAR: 'V',   highlightStart: 0, highlightEnd: 1 },
  // CH sounds
  { id: 'chair',    word: 'Chair',    emoji: '🪑', hint: 'CHAIR',    targetSound: 'CH',  targetSoundAR: 'CH',  highlightStart: 0, highlightEnd: 2 },
  { id: 'cherry',   word: 'Cherry',   emoji: '🍒', hint: 'CHER-ee',  targetSound: 'CH',  targetSoundAR: 'CH',  highlightStart: 0, highlightEnd: 2 },
  // W sounds
  { id: 'window',   word: 'Window',   emoji: '🪟', hint: 'WIN-doh',  targetSound: 'W',   targetSoundAR: 'W',   highlightStart: 0, highlightEnd: 1 },
  { id: 'wonder',   word: 'Wonder',   emoji: '✨', hint: 'WUN-der',  targetSound: 'W',   targetSoundAR: 'W',   highlightStart: 0, highlightEnd: 1 },
];

export const ECHO_WORDS_AR: EchoWord[] = [
  // ع
  { id: 'ar_ayn',    word: 'عَيْن',    emoji: '👁️', hint: 'ʕAYN',      targetSound: 'ع',   targetSoundAR: 'حرف العين',   highlightStart: 0, highlightEnd: 1 },
  { id: 'ar_elm',    word: 'عِلْم',    emoji: '📚', hint: 'ʕILM',      targetSound: 'ع',   targetSoundAR: 'حرف العين',   highlightStart: 0, highlightEnd: 1 },
  // ق
  { id: 'ar_qalb',   word: 'قَلْب',   emoji: '❤️', hint: 'QALB',      targetSound: 'ق',   targetSoundAR: 'حرف القاف',   highlightStart: 0, highlightEnd: 1 },
  { id: 'ar_qamar',  word: 'قَمَر',   emoji: '🌙', hint: 'QA-mar',    targetSound: 'ق',   targetSoundAR: 'حرف القاف',   highlightStart: 0, highlightEnd: 1 },
  // ح
  { id: 'ar_hub',    word: 'حُبّ',    emoji: '💗', hint: 'ḤUBB',      targetSound: 'ح',   targetSoundAR: 'حرف الحاء',   highlightStart: 0, highlightEnd: 1 },
  { id: 'ar_haqq',   word: 'حَقّ',    emoji: '⚖️', hint: 'ḤAQQ',      targetSound: 'ح',   targetSoundAR: 'حرف الحاء',   highlightStart: 0, highlightEnd: 1 },
  // غ
  { id: 'ar_ghurfa', word: 'غُرْفَة', emoji: '🚪', hint: 'GHUR-fa',   targetSound: 'غ',   targetSoundAR: 'حرف الغين',   highlightStart: 0, highlightEnd: 1 },
  { id: 'ar_ghadan', word: 'غَدَاً',  emoji: '📅', hint: 'GHA-dan',   targetSound: 'غ',   targetSoundAR: 'حرف الغين',   highlightStart: 0, highlightEnd: 1 },
  // ض
  { id: 'ar_dawu',   word: 'ضَوء',    emoji: '💡', hint: 'DAWʔ',      targetSound: 'ض',   targetSoundAR: 'حرف الضاد',   highlightStart: 0, highlightEnd: 1 },
  { id: 'ar_daif',   word: 'ضَيْف',   emoji: '🤝', hint: 'ḌAYF',      targetSound: 'ض',   targetSoundAR: 'حرف الضاد',   highlightStart: 0, highlightEnd: 1 },
  // خ
  { id: 'ar_khabz',  word: 'خُبْز',   emoji: '🥖', hint: 'KHUBZ',     targetSound: 'خ',   targetSoundAR: 'حرف الخاء',   highlightStart: 0, highlightEnd: 1 },
  { id: 'ar_khayr',  word: 'خَيْر',   emoji: '☀️', hint: 'KHAYR',     targetSound: 'خ',   targetSoundAR: 'حرف الخاء',   highlightStart: 0, highlightEnd: 1 },
];

// ─── Game 3: Phrase Coach ──────────────────────────────────────────────────────
// Complete phrases. AI evaluates pronunciation + fluency + rhythm + confidence.

export type PhraseItem = {
  id: string;
  phrase: string;         // display + TTS text
  emoji: string;
  targetSoundsEN: string[];  // sounds to watch for
  targetSoundsAR: string[];
  tipEN: string;
  tipAR: string;
};

export const PHRASES_EN: PhraseItem[] = [
  {
    id: 'good_morning',
    phrase: 'Good morning!',
    emoji: '🌅',
    targetSoundsEN: ['G', 'R'],
    targetSoundsAR: ['G', 'R'],
    tipEN: 'Two clear syllables: GOOD MOHR-ning. Don\'t drop the G!',
    tipAR: 'مقطعان واضحان: GOOD MOHR-ning.',
  },
  {
    id: 'thank_you',
    phrase: 'Thank you very much.',
    emoji: '🙏',
    targetSoundsEN: ['TH', 'V'],
    targetSoundsAR: ['TH', 'V'],
    tipEN: 'The TH at the start is special — tongue between teeth. Then feel the V vibrate!',
    tipAR: 'TH في البداية مميزة — اللسان بين الأسنان. ثم اشعر بذبذبة V!',
  },
  {
    id: 'how_are_you',
    phrase: 'How are you?',
    emoji: '😊',
    targetSoundsEN: ['W', 'R'],
    targetSoundsAR: ['W', 'R'],
    tipEN: 'Say it like a melody — HOW are YOU? Stress rises at the end!',
    tipAR: 'قلها كلحن — HOW are YOU? الصوت يرتفع في النهاية!',
  },
  {
    id: 'i_love_school',
    phrase: 'I love school.',
    emoji: '🏫',
    targetSoundsEN: ['L', 'SH'],
    targetSoundsAR: ['L', 'SH'],
    tipEN: 'Feel the L in LOVE, then the SH in SCHOOL — two different sounds!',
    tipAR: 'اشعر بـ L في LOVE، ثم SH في SCHOOL — صوتان مختلفان!',
  },
  {
    id: 'beautiful_day',
    phrase: 'What a beautiful day!',
    emoji: '☀️',
    targetSoundsEN: ['W', 'TH', 'L'],
    targetSoundsAR: ['W', 'TH', 'L'],
    tipEN: 'BYOO-tee-ful — three syllables. Let the L at the end ring!',
    tipAR: 'BYOO-tee-ful — ثلاثة مقاطع. دع الـ L في النهاية تُرنّ!',
  },
  {
    id: 'can_i_play',
    phrase: 'Can I play with you?',
    emoji: '🎮',
    targetSoundsEN: ['L', 'W', 'TH'],
    targetSoundsAR: ['L', 'W', 'TH'],
    tipEN: 'This is a question — your voice rises at "you"!',
    tipAR: 'هذا سؤال — صوتك يرتفع عند "you"!',
  },
  {
    id: 'see_you_tomorrow',
    phrase: 'See you tomorrow!',
    emoji: '👋',
    targetSoundsEN: ['R'],
    targetSoundsAR: ['R'],
    tipEN: 'to-MOR-row — stress the middle. The R is a gentle curl!',
    tipAR: 'to-MOR-row — الضغط على الوسط. الـ R لفّة لطيفة!',
  },
  {
    id: 'very_well',
    phrase: 'I am very well, thank you.',
    emoji: '🌟',
    targetSoundsEN: ['V', 'TH'],
    targetSoundsAR: ['V', 'TH'],
    tipEN: 'VER-ree... WELL... THANK-yoo. Keep each word crisp!',
    tipAR: 'VER-ree... WELL... THANK-yoo. اجعل كل كلمة واضحة!',
  },
];

export const PHRASES_AR: PhraseItem[] = [
  {
    id: 'ar_salam',
    phrase: 'السَّلَامُ عَلَيْكُم',
    emoji: '🕌',
    targetSoundsEN: ['ع'],
    targetSoundsAR: ['حرف العين'],
    tipEN: 'The ع in عَلَيْكُم needs a deep throat sound.',
    tipAR: 'العين في عَلَيْكُم تحتاج صوتاً عميقاً من الحلق.',
  },
  {
    id: 'ar_sabah',
    phrase: 'صَبَاحُ الخَيْر',
    emoji: '🌅',
    targetSoundsEN: ['ص', 'خ'],
    targetSoundsAR: ['حرف الصاد', 'حرف الخاء'],
    tipEN: 'Ṣ at the start then KH at the end — two heavy sounds!',
    tipAR: 'صاد في البداية وخاء في النهاية — صوتان ثقيلان!',
  },
  {
    id: 'ar_kayfahalek',
    phrase: 'كَيْفَ حَالُك؟',
    emoji: '😊',
    targetSoundsEN: ['ح'],
    targetSoundsAR: ['حرف الحاء'],
    tipEN: 'The ح in حَالُك is a deep breath from the throat.',
    tipAR: 'الحاء في حَالُك نَفَس عميق من الحلق.',
  },
  {
    id: 'ar_shukran',
    phrase: 'شُكْرَاً جَزِيلاً',
    emoji: '🙏',
    targetSoundsEN: ['ج'],
    targetSoundsAR: ['حرف الجيم'],
    tipEN: 'SHUK-ran ja-ZEE-lan. The J in جَزِيلاً is clear!',
    tipAR: 'شُكْراً جَزِيلاً — الجيم في جزيلاً واضحة!',
  },
  {
    id: 'ar_ana_saeid',
    phrase: 'أَنَا سَعِيدٌ اليَوم',
    emoji: '😄',
    targetSoundsEN: ['ع'],
    targetSoundsAR: ['حرف العين'],
    tipEN: 'The ع in سَعِيدٌ is the key sound — deep throat vibration!',
    tipAR: 'العين في سَعِيدٌ هي الصوت الأساسي — اهتزاز عميق في الحلق!',
  },
  {
    id: 'ar_maasalama',
    phrase: 'مَعَ السَّلَامَة',
    emoji: '👋',
    targetSoundsEN: ['ع'],
    targetSoundsAR: ['حرف العين'],
    tipEN: 'مَعَ = with, and the ع must be clear. Three clean syllables!',
    tipAR: 'مَعَ تعني "with" والعين يجب أن تكون واضحة. ثلاثة مقاطع واضحة!',
  },
  {
    id: 'ar_bahib_alqiraa',
    phrase: 'أُحِبُّ القِرَاءَة',
    emoji: '📚',
    targetSoundsEN: ['ح', 'ق'],
    targetSoundsAR: ['حرف الحاء', 'حرف القاف'],
    tipEN: 'Two tricky sounds — ح and ق. Take your time with each!',
    tipAR: 'صوتان صعبان — الحاء والقاف. خذ وقتك مع كل منهما!',
  },
  {
    id: 'ar_khayr',
    phrase: 'إِن شَاءَ اللَّه',
    emoji: '🤲',
    targetSoundsEN: ['ش', 'ء'],
    targetSoundsAR: ['حرف الشين', 'الهمزة'],
    tipEN: 'in-SHA-al-LAH. The SH is soft, the ء is a small glottal stop.',
    tipAR: 'إِن شَاءَ اللَّه — الشين ناعمة والهمزة وقفة لطيفة.',
  },
];

// ─── Collectibles ─────────────────────────────────────────────────────────────

export type Collectible = {
  id: string;
  emoji: string;
  nameEN: string;
  nameAR: string;
  descEN: string;
  descAR: string;
  condition: (lessonsCompleted: number, streak: number) => boolean;
};

export const COLLECTIBLES: Collectible[] = [
  {
    id: 'star',
    emoji: '⭐',
    nameEN: 'First Star',
    nameAR: 'أول نجمة',
    descEN: 'Complete your first lesson',
    descAR: 'أكمل درسك الأول',
    condition: (l) => l >= 1,
  },
  {
    id: 'moon',
    emoji: '🌙',
    nameEN: 'Moon',
    nameAR: 'القمر',
    descEN: 'Complete 3 lessons',
    descAR: 'أكمل 3 دروس',
    condition: (l) => l >= 3,
  },
  {
    id: 'sun',
    emoji: '☀️',
    nameEN: 'Sunshine',
    nameAR: 'الشمس',
    descEN: 'Complete 5 lessons',
    descAR: 'أكمل 5 دروس',
    condition: (l) => l >= 5,
  },
  {
    id: 'rainbow',
    emoji: '🌈',
    nameEN: 'Rainbow',
    nameAR: 'قوس قزح',
    descEN: 'Complete 10 lessons',
    descAR: 'أكمل 10 دروس',
    condition: (l) => l >= 10,
  },
  {
    id: 'gem',
    emoji: '💎',
    nameEN: 'Gem',
    nameAR: 'الجوهرة',
    descEN: 'Complete 15 lessons',
    descAR: 'أكمل 15 درساً',
    condition: (l) => l >= 15,
  },
  {
    id: 'trophy',
    emoji: '🏆',
    nameEN: 'Trophy',
    nameAR: 'الكأس',
    descEN: 'Complete 20 lessons',
    descAR: 'أكمل 20 درساً',
    condition: (l) => l >= 20,
  },
  {
    id: 'balloon',
    emoji: '🎈',
    nameEN: 'Balloon',
    nameAR: 'البالون',
    descEN: 'Keep a 7-day streak',
    descAR: 'احتفظ بـ 7 أيام متتالية',
    condition: (_l, streak) => streak >= 7,
  },
];

// ─── Age-based difficulty helpers ────────────────────────────────────────────

/**
 * Number of drill rounds to play based on the child's age.
 * Younger children get shorter sessions with simpler items (earlier in each
 * array, which tend to be the most common / most practised sounds).
 */
export function getDrillCount(age: number): number {
  if (age <= 6) return 3;
  if (age <= 9) return 5;
  return 6;
}

export type AgeGroup = 'young' | 'mid' | 'mature';

export function getAgeGroup(age: number): AgeGroup {
  if (age <= 6) return 'young';
  if (age <= 9) return 'mid';
  return 'mature';
}
