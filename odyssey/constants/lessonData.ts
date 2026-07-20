// ─── Lesson Content ────────────────────────────────────────────────────────
// Bilingual (ENG / AR) lesson packs for all 4 activity types.
// Each lesson has 5 items; each item has a word, emoji visual, and
// 4 multiple-choice options (correct index 0 before shuffle).
// The lesson screen shuffles options on mount.

export type LessonItem = {
  word: string;
  emoji: string;
  sentence?: string;   // used for Speaking / Reading sentence mode
  options: string[];   // [correct, wrong, wrong, wrong]
  hint?: string;       // phonetic hint for Pronunciation
};

export type LessonPack = {
  id: string;
  subject: Subject;
  level: 1 | 2 | 3;
  lang: 'ENG' | 'AR';
  title: string;
  items: LessonItem[];
  xpReward: number;
};

// ─── READING ───────────────────────────────────────────────────────────────

const readingENG_L1: LessonPack = {
  id: 'reading-eng-1',
  subject: 'reading',
  level: 1,
  lang: 'ENG',
  title: 'First Words',
  xpReward: 10,
  items: [
    { word: 'Cat', emoji: '🐱', options: ['Cat', 'Car', 'Bat', 'Hat'] },
    { word: 'Dog', emoji: '🐶', options: ['Dog', 'Fog', 'Log', 'Bog'] },
    { word: 'Sun', emoji: '☀️', options: ['Sun', 'Fun', 'Run', 'Bun'] },
    { word: 'Tree', emoji: '🌳', options: ['Tree', 'Free', 'Bee', 'Sea'] },
    { word: 'Fish', emoji: '🐟', options: ['Fish', 'Dish', 'Wish', 'Rich'] },
  ],
};

const readingENG_L2: LessonPack = {
  id: 'reading-eng-2',
  subject: 'reading',
  level: 2,
  lang: 'ENG',
  title: 'Action Words',
  xpReward: 15,
  items: [
    { word: 'Jump', emoji: '🏃', options: ['Jump', 'Dump', 'Bump', 'Pump'] },
    { word: 'Read', emoji: '📖', options: ['Read', 'Lead', 'Bead', 'Feed'] },
    { word: 'Play', emoji: '⚽', options: ['Play', 'Clay', 'Pray', 'Stay'] },
    { word: 'Swim', emoji: '🏊', options: ['Swim', 'Slim', 'Trim', 'Brim'] },
    { word: 'Draw', emoji: '🎨', options: ['Draw', 'Claw', 'Straw', 'Thaw'] },
  ],
};

const readingENG_L3: LessonPack = {
  id: 'reading-eng-3',
  subject: 'reading',
  level: 3,
  lang: 'ENG',
  title: 'Sentences',
  xpReward: 20,
  items: [
    { word: 'Beautiful', emoji: '🌸', sentence: 'The flower is beautiful.', options: ['Beautiful', 'Bountiful', 'Plentiful', 'Colorful'] },
    { word: 'Adventure', emoji: '🗺️', sentence: 'We went on an adventure.', options: ['Adventure', 'Invention', 'Attention', 'Intention'] },
    { word: 'Discover', emoji: '🔭', sentence: 'Let us discover new things.', options: ['Discover', 'Recover', 'Uncover', 'Deliver'] },
    { word: 'Friendly', emoji: '🤝', sentence: 'She is very friendly.', options: ['Friendly', 'Greedily', 'Readily', 'Speedily'] },
    { word: 'Wonderful', emoji: '✨', sentence: 'What a wonderful day!', options: ['Wonderful', 'Wandering', 'Watering', 'Wanderful'] },
  ],
};

const readingAR_L1: LessonPack = {
  id: 'reading-ar-1',
  subject: 'reading',
  level: 1,
  lang: 'AR',
  title: 'أول كلمات',
  xpReward: 10,
  items: [
    { word: 'قطة', emoji: '🐱', options: ['قطة', 'قطر', 'قترة', 'قبة'] },
    { word: 'كلب', emoji: '🐶', options: ['كلب', 'كتب', 'كلف', 'قلب'] },
    { word: 'شمس', emoji: '☀️', options: ['شمس', 'شمع', 'شمال', 'شهر'] },
    { word: 'شجرة', emoji: '🌳', options: ['شجرة', 'شحرة', 'شجرات', 'حجرة'] },
    { word: 'سمكة', emoji: '🐟', options: ['سمكة', 'سماء', 'سمعة', 'سفرة'] },
  ],
};

const readingAR_L2: LessonPack = {
  id: 'reading-ar-2',
  subject: 'reading',
  level: 2,
  lang: 'AR',
  title: 'كلمات النشاط',
  xpReward: 15,
  items: [
    { word: 'يقفز', emoji: '🏃', options: ['يقفز', 'يجلس', 'يأكل', 'يكتب'] },
    { word: 'يقرأ', emoji: '📖', options: ['يقرأ', 'يكتب', 'يرسم', 'يلعب'] },
    { word: 'يلعب', emoji: '⚽', options: ['يلعب', 'يعمل', 'يسبح', 'يرقص'] },
    { word: 'يسبح', emoji: '🏊', options: ['يسبح', 'يطير', 'يجري', 'يقفز'] },
    { word: 'يرسم', emoji: '🎨', options: ['يرسم', 'يكتب', 'يمشي', 'يتكلم'] },
  ],
};

const readingAR_L3: LessonPack = {
  id: 'reading-ar-3',
  subject: 'reading',
  level: 3,
  lang: 'AR',
  title: 'جمل كاملة',
  xpReward: 20,
  items: [
    { word: 'جميلة', emoji: '🌸', sentence: 'الوردة جميلة جداً.', options: ['جميلة', 'جيدة', 'كبيرة', 'صغيرة'] },
    { word: 'مغامرة', emoji: '🗺️', sentence: 'ذهبنا في مغامرة.', options: ['مغامرة', 'مشاورة', 'محاضرة', 'مغادرة'] },
    { word: 'اكتشف', emoji: '🔭', sentence: 'نريد أن نكتشف أشياء جديدة.', options: ['اكتشف', 'أكمل', 'ارتكب', 'اختار'] },
    { word: 'ودود', emoji: '🤝', sentence: 'هي شخص ودود.', options: ['ودود', 'وحيد', 'جديد', 'بعيد'] },
    { word: 'رائع', emoji: '✨', sentence: 'يا له من يوم رائع!', options: ['رائع', 'راكب', 'راغب', 'رابح'] },
  ],
};

// ─── PRONUNCIATION ─────────────────────────────────────────────────────────

const pronunciationENG_L1: LessonPack = {
  id: 'pronunciation-eng-1',
  subject: 'pronunciation',
  level: 1,
  lang: 'ENG',
  title: 'Letter Sounds',
  xpReward: 10,
  items: [
    { word: 'Apple', emoji: '🍎', hint: '/æp·əl/', options: ['Apple', 'Able', 'Ample', 'Ankle'] },
    { word: 'Ball', emoji: '⚽', hint: '/bɔːl/', options: ['Ball', 'Bell', 'Bull', 'Bill'] },
    { word: 'Cup', emoji: '☕', hint: '/kʌp/', options: ['Cup', 'Cap', 'Cop', 'Cub'] },
    { word: 'Duck', emoji: '🦆', hint: '/dʌk/', options: ['Duck', 'Dark', 'Deck', 'Dick'] },
    { word: 'Egg', emoji: '🥚', hint: '/ɛɡ/', options: ['Egg', 'Age', 'Bag', 'Flag'] },
  ],
};

const pronunciationENG_L2: LessonPack = {
  id: 'pronunciation-eng-2',
  subject: 'pronunciation',
  level: 2,
  lang: 'ENG',
  title: 'Blended Sounds',
  xpReward: 15,
  items: [
    { word: 'Frog', emoji: '🐸', hint: '/frɒɡ/', options: ['Frog', 'Fog', 'Flog', 'Grog'] },
    { word: 'Star', emoji: '⭐', hint: '/stɑːr/', options: ['Star', 'Scar', 'Stir', 'Spar'] },
    { word: 'Bread', emoji: '🍞', hint: '/brɛd/', options: ['Bread', 'Bead', 'Brad', 'Bred'] },
    { word: 'Clap', emoji: '👏', hint: '/klæp/', options: ['Clap', 'Clip', 'Clop', 'Clup'] },
    { word: 'Snow', emoji: '❄️', hint: '/snəʊ/', options: ['Snow', 'Show', 'Slow', 'Snob'] },
  ],
};

const pronunciationAR_L1: LessonPack = {
  id: 'pronunciation-ar-1',
  subject: 'pronunciation',
  level: 1,
  lang: 'AR',
  title: 'أصوات الحروف',
  xpReward: 10,
  items: [
    { word: 'أسد', emoji: '🦁', hint: 'أ - سَ - د', options: ['أسد', 'أسر', 'أسف', 'أسم'] },
    { word: 'باب', emoji: '🚪', hint: 'بَ - ا - ب', options: ['باب', 'ناب', 'تاب', 'جاب'] },
    { word: 'تاج', emoji: '👑', hint: 'تَ - ا - ج', options: ['تاج', 'تار', 'تاب', 'تان'] },
    { word: 'جمل', emoji: '🐪', hint: 'جَ - مَ - ل', options: ['جمل', 'حمل', 'رمل', 'عمل'] },
    { word: 'دار', emoji: '🏠', hint: 'دَ - ا - ر', options: ['دار', 'نار', 'جار', 'فار'] },
  ],
};

const pronunciationAR_L2: LessonPack = {
  id: 'pronunciation-ar-2',
  subject: 'pronunciation',
  level: 2,
  lang: 'AR',
  title: 'كلمات مركبة',
  xpReward: 15,
  items: [
    { word: 'فراشة', emoji: '🦋', hint: 'فَ - رَ - ا - شَة', options: ['فراشة', 'فراسة', 'فراقة', 'قراشة'] },
    { word: 'نجمة', emoji: '⭐', hint: 'نَج - مة', options: ['نجمة', 'نغمة', 'لحمة', 'وجمة'] },
    { word: 'خبز', emoji: '🍞', hint: 'خُب - ز', options: ['خبز', 'خبر', 'حبز', 'خبس'] },
    { word: 'صخرة', emoji: '🪨', hint: 'صَخ - رة', options: ['صخرة', 'سخرة', 'فخرة', 'ذخرة'] },
    { word: 'برتقال', emoji: '🍊', hint: 'بُر - تُ - قَال', options: ['برتقال', 'برتكال', 'بربقال', 'برتعال'] },
  ],
};

// ─── SPEAKING ──────────────────────────────────────────────────────────────

const speakingENG_L1: LessonPack = {
  id: 'speaking-eng-1',
  subject: 'speaking',
  level: 1,
  lang: 'ENG',
  title: 'Greetings',
  xpReward: 10,
  items: [
    { word: 'Hello', emoji: '👋', sentence: 'Say: Hello, my name is…', options: ['Hello', 'Goodbye', 'Thank you', 'Sorry'] },
    { word: 'Please', emoji: '🙏', sentence: 'Say: Can I have one, please?', options: ['Please', 'Because', 'Maybe', 'Always'] },
    { word: 'Thank you', emoji: '😊', sentence: 'Say: Thank you very much!', options: ['Thank you', 'Excuse me', 'You\'re right', 'Good job'] },
    { word: 'Sorry', emoji: '😔', sentence: 'Say: I am sorry for that.', options: ['Sorry', 'Happy', 'Angry', 'Tired'] },
    { word: 'Goodbye', emoji: '👋', sentence: 'Say: Goodbye, see you soon!', options: ['Goodbye', 'Hello', 'Welcome', 'Come here'] },
  ],
};

const speakingENG_L2: LessonPack = {
  id: 'speaking-eng-2',
  subject: 'speaking',
  level: 2,
  lang: 'ENG',
  title: 'My World',
  xpReward: 15,
  items: [
    { word: 'Family', emoji: '👨‍👩‍👧‍👦', sentence: 'My family is special to me.', options: ['Family', 'Factory', 'Fantasy', 'Facility'] },
    { word: 'School', emoji: '🏫', sentence: 'I love going to school.', options: ['School', 'Stool', 'Pool', 'Fool'] },
    { word: 'Friend', emoji: '🤝', sentence: 'She is my best friend.', options: ['Friend', 'Fiend', 'Trend', 'Blend'] },
    { word: 'Happy', emoji: '😄', sentence: 'I feel happy today.', options: ['Happy', 'Happy', 'Hippy', 'Hoppy'] },
    { word: 'Dream', emoji: '💭', sentence: 'I have a big dream.', options: ['Dream', 'Cream', 'Scream', 'Steam'] },
  ],
};

const speakingAR_L1: LessonPack = {
  id: 'speaking-ar-1',
  subject: 'speaking',
  level: 1,
  lang: 'AR',
  title: 'التحيات',
  xpReward: 10,
  items: [
    { word: 'مرحبا', emoji: '👋', sentence: 'قل: مرحبا، اسمي…', options: ['مرحبا', 'وداعا', 'شكرا', 'آسف'] },
    { word: 'من فضلك', emoji: '🙏', sentence: 'قل: هل يمكنني أخذ واحدة، من فضلك؟', options: ['من فضلك', 'بالتأكيد', 'ربما', 'دائما'] },
    { word: 'شكراً', emoji: '😊', sentence: 'قل: شكراً جزيلاً!', options: ['شكراً', 'عفواً', 'أهلاً', 'بكل سرور'] },
    { word: 'آسف', emoji: '😔', sentence: 'قل: أنا آسف على ذلك.', options: ['آسف', 'سعيد', 'غاضب', 'متعب'] },
    { word: 'وداعاً', emoji: '👋', sentence: 'قل: وداعاً، أراك قريباً!', options: ['وداعاً', 'مرحباً', 'أهلاً', 'تعال'] },
  ],
};

const speakingAR_L2: LessonPack = {
  id: 'speaking-ar-2',
  subject: 'speaking',
  level: 2,
  lang: 'AR',
  title: 'عالمي',
  xpReward: 15,
  items: [
    { word: 'عائلة', emoji: '👨‍👩‍👧‍👦', sentence: 'عائلتي مميزة بالنسبة لي.', options: ['عائلة', 'عاملة', 'عادلة', 'عاقلة'] },
    { word: 'مدرسة', emoji: '🏫', sentence: 'أحب الذهاب إلى المدرسة.', options: ['مدرسة', 'مدينة', 'ممرضة', 'مكتبة'] },
    { word: 'صديق', emoji: '🤝', sentence: 'هو صديقي المفضل.', options: ['صديق', 'فريق', 'طريق', 'دقيق'] },
    { word: 'سعيد', emoji: '😄', sentence: 'أشعر بالسعادة اليوم.', options: ['سعيد', 'بعيد', 'جديد', 'وحيد'] },
    { word: 'حلم', emoji: '💭', sentence: 'لدي حلم كبير.', options: ['حلم', 'حكم', 'حمل', 'حرم'] },
  ],
};

// ─── WRITING ───────────────────────────────────────────────────────────────

const writingENG_L1: LessonPack = {
  id: 'writing-eng-1',
  subject: 'writing',
  level: 1,
  lang: 'ENG',
  title: 'Spell It!',
  xpReward: 10,
  items: [
    { word: 'CAT', emoji: '🐱', options: ['CAT', 'BAT', 'HAT', 'MAT'] },
    { word: 'DOG', emoji: '🐶', options: ['DOG', 'HOG', 'LOG', 'FOG'] },
    { word: 'RED', emoji: '🔴', options: ['RED', 'BED', 'FED', 'LED'] },
    { word: 'BIG', emoji: '🐘', options: ['BIG', 'DIG', 'FIG', 'WIG'] },
    { word: 'RUN', emoji: '🏃', options: ['RUN', 'FUN', 'SUN', 'BUN'] },
  ],
};

const writingENG_L2: LessonPack = {
  id: 'writing-eng-2',
  subject: 'writing',
  level: 2,
  lang: 'ENG',
  title: 'Missing Letters',
  xpReward: 15,
  items: [
    { word: 'BIRD', emoji: '🐦', sentence: 'B _ R D', options: ['BIRD', 'BARD', 'BORE', 'BARN'] },
    { word: 'MOON', emoji: '🌙', sentence: 'M _ _ N', options: ['MOON', 'MOAN', 'MEAN', 'MAIN'] },
    { word: 'BOAT', emoji: '⛵', sentence: 'B _ A T', options: ['BOAT', 'BEAT', 'BRAT', 'BRAT'] },
    { word: 'FROG', emoji: '🐸', sentence: 'F R _ G', options: ['FROG', 'FRUG', 'FRIG', 'FRAG'] },
    { word: 'STAR', emoji: '⭐', sentence: 'S T _ R', options: ['STAR', 'STIR', 'STUR', 'STER'] },
  ],
};

const writingAR_L1: LessonPack = {
  id: 'writing-ar-1',
  subject: 'writing',
  level: 1,
  lang: 'AR',
  title: 'تهجئة الكلمات',
  xpReward: 10,
  items: [
    { word: 'قطة', emoji: '🐱', options: ['قطة', 'بطة', 'حطة', 'فطة'] },
    { word: 'كلب', emoji: '🐶', options: ['كلب', 'كتب', 'كعب', 'كلف'] },
    { word: 'نار', emoji: '🔥', options: ['نار', 'دار', 'بار', 'سار'] },
    { word: 'بيت', emoji: '🏠', options: ['بيت', 'ليت', 'ميت', 'ديت'] },
    { word: 'ماء', emoji: '💧', options: ['ماء', 'سماء', 'هواء', 'ضياء'] },
  ],
};

const writingAR_L2: LessonPack = {
  id: 'writing-ar-2',
  subject: 'writing',
  level: 2,
  lang: 'AR',
  title: 'أكمل الكلمة',
  xpReward: 15,
  items: [
    { word: 'طائر', emoji: '🐦', sentence: 'طَـ _ _ ر', options: ['طائر', 'طاهر', 'طابر', 'طانر'] },
    { word: 'قمر', emoji: '🌙', sentence: 'قَـ _ ر', options: ['قمر', 'قبر', 'قفر', 'قطر'] },
    { word: 'قارب', emoji: '⛵', sentence: 'قَا _ ب', options: ['قارب', 'قاعب', 'قافب', 'قاصب'] },
    { word: 'ضفدع', emoji: '🐸', sentence: 'ضِف _ ع', options: ['ضفدع', 'ضفمع', 'ضفرع', 'ضفبع'] },
    { word: 'نجمة', emoji: '⭐', sentence: 'نَج _ ة', options: ['نجمة', 'نجبة', 'نجرة', 'نجفة'] },
  ],
};

// ─── VOCABULARY ────────────────────────────────────────────────────────────

const vocabularyENG_L1: LessonPack = {
  id: 'vocabulary-eng-1',
  subject: 'vocabulary',
  level: 1,
  lang: 'ENG',
  title: 'Forest Friends',
  xpReward: 10,
  items: [
    { word: 'Rabbit', emoji: '🐰', options: ['Rabbit', 'Fox', 'Bear', 'Owl'] },
    { word: 'Butterfly', emoji: '🦋', options: ['Butterfly', 'Bee', 'Bird', 'Bat'] },
    { word: 'Mushroom', emoji: '🍄', options: ['Mushroom', 'Flower', 'Tree', 'Grass'] },
    { word: 'Squirrel', emoji: '🐿️', options: ['Squirrel', 'Mouse', 'Cat', 'Dog'] },
    { word: 'Flower', emoji: '🌸', options: ['Flower', 'Leaf', 'Stone', 'Cloud'] },
  ],
};

const vocabularyENG_L2: LessonPack = {
  id: 'vocabulary-eng-2',
  subject: 'vocabulary',
  level: 2,
  lang: 'ENG',
  title: 'Yummy Words',
  xpReward: 15,
  items: [
    { word: 'Sandwich', emoji: '🥪', options: ['Sandwich', 'Pizza', 'Burger', 'Salad'] },
    { word: 'Strawberry', emoji: '🍓', options: ['Strawberry', 'Cherry', 'Apple', 'Grape'] },
    { word: 'Carrot', emoji: '🥕', options: ['Carrot', 'Potato', 'Tomato', 'Corn'] },
    { word: 'Banana', emoji: '🍌', options: ['Banana', 'Lemon', 'Mango', 'Pear'] },
    { word: 'Cookie', emoji: '🍪', options: ['Cookie', 'Cake', 'Candy', 'Bread'] },
  ],
};

const vocabularyAR_L1: LessonPack = {
  id: 'vocabulary-ar-1',
  subject: 'vocabulary',
  level: 1,
  lang: 'AR',
  title: 'أصدقاء الغابة',
  xpReward: 10,
  items: [
    { word: 'أرنب', emoji: '🐰', options: ['أرنب', 'ثعلب', 'دب', 'بومة'] },
    { word: 'فراشة', emoji: '🦋', options: ['فراشة', 'نحلة', 'طائر', 'خفاش'] },
    { word: 'فطر', emoji: '🍄', options: ['فطر', 'زهرة', 'شجرة', 'عشب'] },
    { word: 'سنجاب', emoji: '🐿️', options: ['سنجاب', 'فأر', 'قطة', 'كلب'] },
    { word: 'زهرة', emoji: '🌸', options: ['زهرة', 'ورقة', 'حجر', 'غيمة'] },
  ],
};

const vocabularyAR_L2: LessonPack = {
  id: 'vocabulary-ar-2',
  subject: 'vocabulary',
  level: 2,
  lang: 'AR',
  title: 'كلمات لذيذة',
  xpReward: 15,
  items: [
    { word: 'شطيرة', emoji: '🥪', options: ['شطيرة', 'بيتزا', 'برغر', 'سلطة'] },
    { word: 'فراولة', emoji: '🍓', options: ['فراولة', 'كرز', 'تفاح', 'عنب'] },
    { word: 'جزرة', emoji: '🥕', options: ['جزرة', 'بطاطا', 'طماطم', 'ذرة'] },
    { word: 'موزة', emoji: '🍌', options: ['موزة', 'ليمون', 'مانجو', 'كمثرى'] },
    { word: 'بسكويتة', emoji: '🍪', options: ['بسكويتة', 'كعكة', 'حلوى', 'خبز'] },
  ],
};

// ─── LISTENING ─────────────────────────────────────────────────────────────
// `sentence` is the spoken story line used by Story Listener / Follow the Voice.

const listeningENG_L1: LessonPack = {
  id: 'listening-eng-1',
  subject: 'listening',
  level: 1,
  lang: 'ENG',
  title: 'Ocean Sounds',
  xpReward: 10,
  items: [
    { word: 'Fish', emoji: '🐟', sentence: 'The little fish swims in the blue sea.', options: ['Fish', 'Shark', 'Crab', 'Whale'] },
    { word: 'Boat', emoji: '⛵', sentence: 'The boat sails over the big waves.', options: ['Boat', 'Car', 'Plane', 'Train'] },
    { word: 'Shell', emoji: '🐚', sentence: 'I found a pretty shell on the beach.', options: ['Shell', 'Rock', 'Star', 'Sand'] },
    { word: 'Turtle', emoji: '🐢', sentence: 'The turtle walks slowly on the sand.', options: ['Turtle', 'Frog', 'Snake', 'Lizard'] },
    { word: 'Dolphin', emoji: '🐬', sentence: 'The dolphin jumps high out of the water.', options: ['Dolphin', 'Whale', 'Seal', 'Octopus'] },
  ],
};

const listeningENG_L2: LessonPack = {
  id: 'listening-eng-2',
  subject: 'listening',
  level: 2,
  lang: 'ENG',
  title: 'Careful Ears',
  xpReward: 15,
  items: [
    { word: 'Umbrella', emoji: '☂️', sentence: 'Take your umbrella because it is raining.', options: ['Umbrella', 'Jacket', 'Hat', 'Boots'] },
    { word: 'Library', emoji: '📚', sentence: 'We read quietly inside the library.', options: ['Library', 'Kitchen', 'Garden', 'School'] },
    { word: 'Breakfast', emoji: '🍳', sentence: 'I eat breakfast every morning at seven.', options: ['Breakfast', 'Dinner', 'Lunch', 'Snack'] },
    { word: 'Bicycle', emoji: '🚲', sentence: 'My bicycle has a small silver bell.', options: ['Bicycle', 'Scooter', 'Skateboard', 'Bus'] },
    { word: 'Rainbow', emoji: '🌈', sentence: 'A rainbow appeared after the rain stopped.', options: ['Rainbow', 'Cloud', 'Sun', 'Moon'] },
  ],
};

const listeningAR_L1: LessonPack = {
  id: 'listening-ar-1',
  subject: 'listening',
  level: 1,
  lang: 'AR',
  title: 'أصوات المحيط',
  xpReward: 10,
  items: [
    { word: 'سمكة', emoji: '🐟', sentence: 'السمكة الصغيرة تسبح في البحر الأزرق.', options: ['سمكة', 'قرش', 'سلطعون', 'حوت'] },
    { word: 'قارب', emoji: '⛵', sentence: 'القارب يبحر فوق الأمواج الكبيرة.', options: ['قارب', 'سيارة', 'طائرة', 'قطار'] },
    { word: 'صدفة', emoji: '🐚', sentence: 'وجدت صدفة جميلة على الشاطئ.', options: ['صدفة', 'صخرة', 'نجمة', 'رمل'] },
    { word: 'سلحفاة', emoji: '🐢', sentence: 'السلحفاة تمشي ببطء على الرمل.', options: ['سلحفاة', 'ضفدع', 'ثعبان', 'سحلية'] },
    { word: 'دولفين', emoji: '🐬', sentence: 'الدولفين يقفز عالياً فوق الماء.', options: ['دولفين', 'حوت', 'فقمة', 'أخطبوط'] },
  ],
};

const listeningAR_L2: LessonPack = {
  id: 'listening-ar-2',
  subject: 'listening',
  level: 2,
  lang: 'AR',
  title: 'آذان مصغية',
  xpReward: 15,
  items: [
    { word: 'مظلة', emoji: '☂️', sentence: 'خذ مظلتك لأن السماء تمطر.', options: ['مظلة', 'معطف', 'قبعة', 'حذاء'] },
    { word: 'مكتبة', emoji: '📚', sentence: 'نقرأ بهدوء داخل المكتبة.', options: ['مكتبة', 'مطبخ', 'حديقة', 'مدرسة'] },
    { word: 'فطور', emoji: '🍳', sentence: 'أتناول الفطور كل صباح في السابعة.', options: ['فطور', 'عشاء', 'غداء', 'وجبة خفيفة'] },
    { word: 'دراجة', emoji: '🚲', sentence: 'دراجتي لها جرس فضي صغير.', options: ['دراجة', 'سكوتر', 'لوح تزلج', 'حافلة'] },
    { word: 'قوس قزح', emoji: '🌈', sentence: 'ظهر قوس قزح بعد توقف المطر.', options: ['قوس قزح', 'غيمة', 'شمس', 'قمر'] },
  ],
};

// ─── GRAMMAR ───────────────────────────────────────────────────────────────
// Grammar items reuse LessonItem fields:
//   word     = the full CORRECT sentence
//   sentence = the sentence with a blank ("___")
//   options  = words that could fill the blank (correct first)
//   hint     = the INCORRECT version (used by Fix the Sentence)

const grammarENG_L1: LessonPack = {
  id: 'grammar-eng-1',
  subject: 'grammar',
  level: 1,
  lang: 'ENG',
  title: 'Little Builders',
  xpReward: 10,
  items: [
    { word: 'The cat is small.', emoji: '🐱', sentence: 'The cat ___ small.', options: ['is', 'are', 'am', 'be'], hint: 'The cat are small.' },
    { word: 'I have an apple.', emoji: '🍎', sentence: 'I have ___ apple.', options: ['an', 'a', 'two', 'the'], hint: 'I have a apple.' },
    { word: 'We are happy today.', emoji: '😄', sentence: 'We ___ happy today.', options: ['are', 'is', 'am', 'be'], hint: 'We is happy today.' },
    { word: 'She likes red flowers.', emoji: '🌹', sentence: 'She ___ red flowers.', options: ['likes', 'like', 'liking', 'liked'], hint: 'She like red flowers.' },
    { word: 'The dogs run fast.', emoji: '🐕', sentence: 'The dogs ___ fast.', options: ['run', 'runs', 'running', 'ran'], hint: 'The dogs runs fast.' },
  ],
};

const grammarENG_L2: LessonPack = {
  id: 'grammar-eng-2',
  subject: 'grammar',
  level: 2,
  lang: 'ENG',
  title: 'Sentence Architects',
  xpReward: 15,
  items: [
    { word: 'He is playing in the park.', emoji: '⚽', sentence: 'He is ___ in the park.', options: ['playing', 'plays', 'play', 'played'], hint: 'He is plays in the park.' },
    { word: 'There are three birds.', emoji: '🐦', sentence: 'There ___ three birds.', options: ['are', 'is', 'am', 'be'], hint: 'There is three birds.' },
    { word: 'I went to school yesterday.', emoji: '🏫', sentence: 'I ___ to school yesterday.', options: ['went', 'go', 'goes', 'going'], hint: 'I goed to school yesterday.' },
    { word: 'She has two little brothers.', emoji: '👦', sentence: 'She ___ two little brothers.', options: ['has', 'have', 'having', 'had'], hint: 'She have two little brothers.' },
    { word: 'They will visit us tomorrow.', emoji: '🏠', sentence: 'They ___ visit us tomorrow.', options: ['will', 'was', 'were', 'is'], hint: 'They was visit us tomorrow.' },
  ],
};

const grammarAR_L1: LessonPack = {
  id: 'grammar-ar-1',
  subject: 'grammar',
  level: 1,
  lang: 'AR',
  title: 'البناؤون الصغار',
  xpReward: 10,
  items: [
    { word: 'هذا ولد سعيد.', emoji: '👦', sentence: '___ ولد سعيد.', options: ['هذا', 'هذه', 'هؤلاء', 'ذلك'], hint: 'هذه ولد سعيد.' },
    { word: 'هذه بنت ذكية.', emoji: '👧', sentence: '___ بنت ذكية.', options: ['هذه', 'هذا', 'هؤلاء', 'ذلك'], hint: 'هذا بنت ذكية.' },
    { word: 'القطة تشرب الحليب.', emoji: '🐱', sentence: 'القطة ___ الحليب.', options: ['تشرب', 'يشرب', 'نشرب', 'أشرب'], hint: 'القطة يشرب الحليب.' },
    { word: 'الأولاد يلعبون في الحديقة.', emoji: '⚽', sentence: 'الأولاد ___ في الحديقة.', options: ['يلعبون', 'تلعب', 'يلعب', 'ألعب'], hint: 'الأولاد يلعب في الحديقة.' },
    { word: 'أنا أحب التفاح.', emoji: '🍎', sentence: 'أنا ___ التفاح.', options: ['أحب', 'يحب', 'تحب', 'نحب'], hint: 'أنا يحب التفاح.' },
  ],
};

const grammarAR_L2: LessonPack = {
  id: 'grammar-ar-2',
  subject: 'grammar',
  level: 2,
  lang: 'AR',
  title: 'مهندسو الجمل',
  xpReward: 15,
  items: [
    { word: 'ذهبتُ إلى المدرسة صباحاً.', emoji: '🏫', sentence: 'ذهبتُ ___ المدرسة صباحاً.', options: ['إلى', 'من', 'في', 'عن'], hint: 'ذهبتُ في المدرسة صباحاً.' },
    { word: 'الكتاب فوق الطاولة.', emoji: '📖', sentence: 'الكتاب ___ الطاولة.', options: ['فوق', 'تحت', 'بجانب', 'خلف'], hint: 'الكتاب في الطاولة.' },
    { word: 'نحن نقرأ كل مساء.', emoji: '🌙', sentence: 'نحن ___ كل مساء.', options: ['نقرأ', 'أقرأ', 'يقرأ', 'تقرأ'], hint: 'نحن يقرأ كل مساء.' },
    { word: 'عندي ثلاثة أقلام.', emoji: '✏️', sentence: 'عندي ___ أقلام.', options: ['ثلاثة', 'ثلاث', 'الثالث', 'ثالثاً'], hint: 'عندي ثلاث أقلام.' },
    { word: 'السماء زرقاء وجميلة.', emoji: '☁️', sentence: 'السماء ___ وجميلة.', options: ['زرقاء', 'أزرق', 'زرق', 'مزرقة'], hint: 'السماء أزرق وجميلة.' },
  ],
};

// ─── LESSON PACK REGISTRY ──────────────────────────────────────────────────

export const ALL_LESSON_PACKS: LessonPack[] = [
  readingENG_L1, readingENG_L2, readingENG_L3,
  readingAR_L1, readingAR_L2, readingAR_L3,
  pronunciationENG_L1, pronunciationENG_L2,
  pronunciationAR_L1, pronunciationAR_L2,
  speakingENG_L1, speakingENG_L2,
  speakingAR_L1, speakingAR_L2,
  writingENG_L1, writingENG_L2,
  writingAR_L1, writingAR_L2,
  vocabularyENG_L1, vocabularyENG_L2,
  vocabularyAR_L1, vocabularyAR_L2,
  listeningENG_L1, listeningENG_L2,
  listeningAR_L1, listeningAR_L2,
  grammarENG_L1, grammarENG_L2,
  grammarAR_L1, grammarAR_L2,
];

export type Subject =
  | 'reading'
  | 'pronunciation'
  | 'speaking'
  | 'writing' // legacy — kept so old saved progress still resolves
  | 'vocabulary'
  | 'listening'
  | 'grammar';

/**
 * Pick the best lesson pack for the given subject, language, and child level.
 * Falls back to level 1 if no exact match exists.
 */
export function getLessonPack(
  subject: Subject,
  lang: 'ENG' | 'AR',
  level: number,
): LessonPack {
  const clamped = Math.min(Math.max(level, 1), 3) as 1 | 2 | 3;
  const exact = ALL_LESSON_PACKS.find(
    (p) => p.subject === subject && p.lang === lang && p.level === clamped,
  );
  if (exact) return exact;
  // Fallback: same subject + lang, lowest level
  const fallback = ALL_LESSON_PACKS.find(
    (p) => p.subject === subject && p.lang === lang,
  );
  return fallback ?? ALL_LESSON_PACKS[0];
}

export const SUBJECT_META: Record<
  Subject,
  { emoji: string; gradient: [string, string] }
> = {
  reading: { emoji: '📖', gradient: ['#7BCFF6', '#4A90D9'] },
  pronunciation: { emoji: '🎙️', gradient: ['#A78BFA', '#7C3AED'] },
  speaking: { emoji: '💬', gradient: ['#F6C445', '#F59E0B'] },
  writing: { emoji: '✏️', gradient: ['#6EE7B7', '#059669'] },
  vocabulary: { emoji: '🌳', gradient: ['#6EE7B7', '#059669'] },
  listening: { emoji: '👂', gradient: ['#7DD3FC', '#0284C7'] },
  grammar: { emoji: '🏗️', gradient: ['#FBBF24', '#D97706'] },
};
