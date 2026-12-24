// What a visitor can ask about one project after the first answer: what was hard, how it was done, what came out of it and what
// it taught her. Everything here is also told in the case studies (components/world/case/stories.tsx), in her own words.
type Lang = "fa" | "en";
export type Facet = "hard" | "how" | "result" | "learn";
type Told = Partial<Record<Facet, Record<Lang, string>>>;

export const projectNames: Record<string, Record<Lang, string>> = {
  iaps: { en: "IAPS", fa: "آیپس" },
  atlas: { en: "Atlas", fa: "اطلس" },
  investment: { en: "Investment Advisor", fa: "مشاور سرمایه‌گذاری" },
  tamdid: { en: "Tamdid", fa: "تمدید" },
  kudos: { en: "Kudos", fa: "کودوس" },
  remeet: { en: "Remeet", fa: "ریمیت" },
  azman: { en: "AzMan", fa: "ازمان" },
  azmanErp: { en: "AzMan ERP", fa: "ERP ازمان" },
  hamgam: { en: "Hamgam Saz", fa: "همگام‌ساز" },
  novinhost: { en: "Novin Host", fa: "نوین هاست" },
  kaaryar: { en: "Kaaryar Studio", fa: "کاریار استودیو" },
  nanvanamak: { en: "Nan va Namak", fa: "نان و نمک" },
};

export const told: Record<string, Told> = {
  iaps: {
    hard: {
      en: "It’s one decision with a lot of numbers: the start, the border, the days, the price of a tonne and how the load is shared. The hard part was the order. So you choose the goods first, then you see every way in, and only then you compare.",
      fa: "یک تصمیم بود با کلی عدد: مبدأ، مرز، تعداد روزها، هزینه هر تن و سهم هر مسیر از بار. سختی کار پیدا کردن ترتیب بود. برای همین اول کالا را انتخاب می‌کنید، بعد همه راه‌ها را می‌بینید و آخر سر کنار هم مقایسه‌شان می‌کنید.",
    },
    how: {
      en: "I designed it in code. I described an idea, AI wrote it, and I judged the result on a live screen. That’s how I could decide early how fast the globe should turn, and how bright a line can be before the map gets loud.",
      fa: "مستقیم در کد طراحی‌اش کردم. ایده را توضیح می‌دادم، هوش مصنوعی می‌نوشت و من نتیجه را روی صفحه زنده قضاوت می‌کردم. این‌طوری خیلی زود فهمیدم کره با چه سرعتی بچرخد و هر خط چقدر روشن باشد که نقشه شلوغ نشود.",
    },
    learn: {
      en: "Next, I’d sit with the people who plan these routes and see which number they look for first. That number should be the largest one on the card.",
      fa: "قدم بعدی این است که کنار کسانی بنشینم که این مسیرها را برنامه‌ریزی می‌کنند و ببینم اول دنبال کدام عدد می‌گردند. همان عدد باید بزرگ‌ترین عدد کارت باشد.",
    },
  },
  atlas: {
    hard: {
      en: "A real company has hundreds of paths, and if you draw them all, you get a knot. So you start with one question and see one path. And because nobody changes how they work just because a machine said so, every shorter way stands next to the one it replaces.",
      fa: "یک شرکت واقعی صدها مسیر کاری دارد و اگر همه را با هم بکشید، یک گره کور می‌شود. برای همین با یک سؤال شروع می‌کنید و فقط یک مسیر را می‌بینید. و چون کسی فقط با حرف یک ماشین روش کارش را عوض نمی‌کند، هر مسیر کوتاه‌تر کنار مسیر قبلی‌اش نشان داده می‌شود.",
    },
    how: {
      en: "With AI in every step, and design and engineering side by side. The first version was live in two to three days, and it has grown one improvement at a time since.",
      fa: "با کمک هوش مصنوعی در همه مرحله‌ها، و طراحی و فنی کنار هم. نسخه اول در دو سه روز لایو شد و از آن موقع قدم‌به‌قدم بهتر شده.",
    },
    learn: {
      en: "One rule: Atlas suggests, and people decide. It helps me with almost every screen.",
      fa: "یک قانون: اطلس پیشنهاد می‌دهد و آدم‌ها تصمیم می‌گیرند. این قانون تقریباً در طراحی همه صفحه‌ها کمکم می‌کند.",
    },
  },
  investment: {
    hard: {
      en: "The first demo asked for 15 to 25 fields before it showed a single project. I made the form shorter, and then I made it one sentence. Both still stood in the way, so I took the form out.",
      fa: "دموی اول قبل از نشان دادن حتی یک پروژه، ۱۵ تا ۲۵ فیلد می‌خواست. اول فرم را کوتاه‌تر کردم، بعد تبدیلش کردم به یک جمله. هر دو هنوز سر راه بودند، پس فرم را کلاً برداشتم.",
    },
    how: {
      en: "It took seven days and 27 rounds. I wrote the brief and the limits, read each round on the live page and said what was wrong and why. AI reviewed the old demo, offered other ways and wrote the code.",
      fa: "هفت روز و ۲۷ دور کار. بریف و محدودیت‌ها را من نوشتم، هر دور را روی صفحه زنده بررسی کردم و گفتم کجا اشکال دارد و چرا. هوش مصنوعی دموی قبلی را بررسی می‌کرد، راه‌های دیگر پیشنهاد می‌داد و کد می‌نوشت.",
    },
    result: {
      en: "It’s a live demo with sample data, so there are no numbers from real people yet. What I can show you is how each decision was made.",
      fa: "الان یک دموی زنده با داده نمونه است، پس هنوز عددی از کاربر واقعی ندارم. چیزی که می‌توانم نشان بدهم، دلیل پشت هر تصمیم است.",
    },
    learn: {
      en: "When something is unknown, say so. Every match lists what fits, what doesn’t and what nobody knows yet, and an unknown never counts as a zero.",
      fa: "وقتی چیزی را نمی‌دانیم، باید همین را بگوییم. هر پیشنهاد نشان می‌دهد چه چیزی جور است، چه چیزی نیست و چه چیزی هنوز معلوم نیست؛ و نامعلوم هیچ‌وقت صفر حساب نمی‌شود.",
    },
  },
  tamdid: {
    hard: {
      en: "Two kinds of people share one app: someone who buys the same package again and again, and someone who pays for a whole group and has to remember who owes what. I didn’t split it into two apps. The manager’s tools live where the money already is.",
      fa: "دو جور آدم از یک اپ استفاده می‌کنند: کسی که مدام همان بسته را می‌خرد، و کسی که برای یک گروه پول می‌دهد و باید یادش بماند کی چقدر بدهکار است. دو تا اپ نساختم؛ ابزارهای مدیر همان‌جایی هستند که پول هست.",
    },
    how: {
      en: "I designed the second purchase first, because most purchases are repeats. Your last ones come first with a Renew button, you see which wallet pays, and you can top up without leaving the purchase.",
      fa: "اول خرید دوم را طراحی کردم، چون بیشتر خریدها تکراری‌اند. خریدهای قبلی با دکمه تمدید بالای صفحه‌اند، معلوم است از کدام کیف پول کم می‌شود و بدون بیرون رفتن از خرید می‌توانید کیف پول را شارژ کنید.",
    },
    result: {
      en: "It’s being built now, so there are no numbers yet. When it opens, I’ll watch one thing first: how many people renew from the list, and how many still go looking.",
      fa: "الان در مرحله ساخت است و هنوز عددی ندارم. وقتی باز شود، اول یک چیز را نگاه می‌کنم: چند نفر از همان فهرست تمدید می‌کنند و چند نفر هنوز دنبالش می‌گردند.",
    },
    learn: {
      en: "One designer can’t draw every size, theme and language, and doesn’t have to. I wrote down the rules, so engineers can build the rest without waiting for me.",
      fa: "یک طراح نمی‌تواند همه اندازه‌ها، تم‌ها و زبان‌ها را بکشد و لازم هم نیست. قانون‌ها را نوشتم تا تیم فنی بقیه را بدون معطل ماندن برای من بسازد.",
    },
  },
  kudos: {
    hard: {
      en: "Thanking someone is social, but the home opened on widgets. Changing a page people open every day at work is a risk, though. So I tested the new home before we built it.",
      fa: "تشکر کردن یک کار جمعی است، ولی صفحه اصلی با چند ویجت باز می‌شد. از طرفی، عوض کردن صفحه‌ای که آدم‌ها هر روز سر کار بازش می‌کنند ریسک دارد. برای همین قبل از ساختن، تستش کردم.",
    },
    how: {
      en: "I compared eight recognition products in seven areas, and every one of them had a public feed. Then I made a prototype and ran an A/B test against the old dashboard. The result agreed with the research, and we built the feed.",
      fa: "هشت محصول قدردانی را در هفت بخش مقایسه کردم و همه‌شان یک فید عمومی داشتند. بعد پروتوتایپ ساختم و با داشبورد قبلی تست A/B گرفتم. نتیجه با تحقیق جور بود و فید را ساختیم.",
    },
    result: {
      en: "It’s live with real companies, and about 500 people use it at ArvanCloud alone. I can’t tell you which single change did it, and I’d rather say that than invent a number.",
      fa: "در شرکت‌های واقعی استفاده می‌شود و فقط در ابرآروان حدود ۵۰۰ نفر کاربرش هستند. نمی‌توانم بگویم کدام تغییر دقیقاً اثر گذاشت، و گفتن همین را به ساختن یک عدد ترجیح می‌دهم.",
    },
    learn: {
      en: "A screen isn’t finished until its rules are written down. I made six kinds of notes in the design file, so engineers and QA could find the answer without asking me.",
      fa: "یک صفحه تا قانون‌هایش نوشته نشود، تمام نشده. شش جور یادداشت در فایل طراحی ساختم تا تیم فنی و QA جوابشان را بدون پرسیدن از من پیدا کنند.",
    },
  },
  remeet: {
    hard: {
      en: "The calendar says the room is taken, and nobody is inside. The calendar knows the plan, and the door knows what really happens. Remeet puts the two together, in step with Outlook.",
      fa: "تقویم می‌گوید اتاق پر است و کسی داخلش نیست. تقویم برنامه را می‌داند و در، واقعیت را. ریمیت این دو را کنار هم می‌گذارد، هماهنگ با Outlook.",
    },
    how: {
      en: "We studied other access and booking systems, made one list of features, agreed on what the first version needs and ran usability tests. A screen on a wall behaves differently from a screen on a desk.",
      fa: "سیستم‌های دسترسی و رزرو دیگر را بررسی کردیم، یک فهرست از قابلیت‌ها ساختیم، سر نیازهای نسخه اول به توافق رسیدیم و تست یوزبیلیتی گرفتیم. صفحه‌ای که روی دیوار است با صفحه روی میز فرق دارد.",
    },
    result: {
      en: "In December 2025, the Remeet team won at Tehran Design Week with this design.",
      fa: "دسامبر ۲۰۲۵ تیم ریمیت با همین طراحی در هفته دیزاین تهران برنده شد.",
    },
    learn: {
      en: "On a wall, nobody leans in to read. If it needs explaining, it’s too late.",
      fa: "کسی برای خواندن به دیوار نزدیک نمی‌شود. اگر صفحه توضیح بخواهد، دیگر دیر شده.",
    },
  },
  azman: {
    hard: {
      en: "Most marketplaces let a seller say yes or no. Here they can also say “almost”: another amount, another price, or both. So a deal goes back and forth, and both sides always have to know whose turn it is.",
      fa: "در بیشتر مارکت‌پلیس‌ها فروشنده فقط می‌گوید بله یا نه. اینجا می‌تواند بگوید «تقریباً»: یک تعداد دیگر، یک قیمت دیگر، یا هر دو. پس معامله رفت‌وبرگشت دارد و هر دو طرف باید همیشه بدانند نوبت کیست.",
    },
    how: {
      en: "I put two questions where a long form could have been, a search that finds the category by itself, and buttons that know what you can’t do yet. If there isn’t enough in your wallet, the pay button becomes a top-up button with the right amount in it.",
      fa: "به‌جای یک فرم طولانی، دو سؤال گذاشتم؛ جست‌وجویی که خودش دسته‌بندی را پیدا می‌کند؛ و دکمه‌هایی که می‌دانند الان چه کاری ممکن نیست. اگر موجودی کیف پول کم باشد، دکمه پرداخت تبدیل می‌شود به شارژ، با همان مبلغ لازم.",
    },
    learn: {
      en: "People don’t think in requests, offers and invoices. They think: did someone answer, and is it my turn?",
      fa: "آدم‌ها به درخواست و پیشنهاد و فاکتور فکر نمی‌کنند. به این فکر می‌کنند: کسی جواب داد؟ الان نوبت من است؟",
    },
  },
  azmanErp: {
    hard: {
      en: "A permission table is easy to fill in wrong. So “View” comes first: until it’s on, the rest of the row sleeps, and that part isn’t even in the person’s menu.",
      fa: "جدول دسترسی‌ها را خیلی راحت می‌شود اشتباه پر کرد. برای همین «مشاهده» اول می‌آید: تا روشن نشود، بقیه ردیف خاموش است و آن بخش اصلاً در منوی آن آدم نیست.",
    },
    how: {
      en: "First the role, then the person. The role says what everyone in a job may do, and one switch covers what is different for one person. You can always see which is which.",
      fa: "اول نقش، بعد آدم. نقش می‌گوید همه آدم‌های یک سمت چه کارهایی می‌توانند بکنند و یک کلید، تفاوت یک نفر را مشخص می‌کند. همیشه هم معلوم است کدام از کجا آمده.",
    },
    learn: {
      en: "A system like this is never exciting, and it shouldn’t be. If people close it knowing that nothing is waiting for them, it did its job.",
      fa: "چنین سیستمی هیچ‌وقت هیجان‌انگیز نیست و نباید هم باشد. اگر آدم‌ها با خیال راحت ببندندش و بدانند چیزی منتظرشان نیست، کارش را کرده.",
    },
  },
  hamgam: {
    hard: {
      en: "A field expert opens the app to folders, requests and referrals, and has to start somewhere. It took me many tries to find the answer: one name, one time and one reason for the most important call of the day.",
      fa: "کارشناس اپ را باز می‌کند و با کلی پرونده، درخواست و ارجاع روبه‌رو است و باید از یک جا شروع کند. بارها امتحان کردم تا به جواب رسیدم: یک اسم، یک ساعت و یک دلیل برای مهم‌ترین تماس امروز.",
    },
    how: {
      en: "First what to do now, then what needs an answer, then the day, and only at the end the month. The phone and the desk keep the same order, so you learn it once.",
      fa: "اول کاری که همین الان باید انجام شود، بعد چیزهایی که جواب می‌خواهند، بعد برنامه روز و آخر سر وضعیت ماه. موبایل و دسکتاپ همین ترتیب را دارند، پس یک بار یاد می‌گیرید.",
    },
    learn: {
      en: "Nobody likes to write reports. So the app fills in who, when and how long, and you add a note only if there is something to say.",
      fa: "کسی گزارش نوشتن را دوست ندارد. برای همین اپ خودش می‌نویسد با کی، کی و چند دقیقه؛ شما فقط اگر حرفی مانده باشد یادداشت می‌گذارید.",
    },
  },
  novinhost: {
    hard: {
      en: "The brief was to make it modern without customers feeling it changed. Nothing was broken. It was fifteen years of good reasons, one on top of the other, and new visitors had to dig through them.",
      fa: "بریف این بود: سایت مدرن شود، ولی مشتری‌ها حس نکنند عوض شده. چیزی خراب نبود؛ پانزده سال دلیل خوب روی هم جمع شده بود و بازدیدکننده تازه باید از لای همه‌شان رد می‌شد.",
    },
    how: {
      en: "I walked through the old site like a customer, and then I wrote a contract with it: what stays, and what may change. If a change wasn’t on that list, I didn’t make it.",
      fa: "سایت قبلی را مثل یک مشتری گشتم و بعد با آن قرارداد نوشتم: چه چیزی می‌ماند و چه چیزی می‌تواند عوض شود. هر تغییری که در آن فهرست نبود، انجامش ندادم.",
    },
    result: {
      en: "I delivered the redesigned pages in November 2026: eleven kinds of pages, each one for desktop and phone, and a new customer dashboard.",
      fa: "صفحه‌های جدید را آذر ۱۴۰۵ تحویل دادم: یازده نوع صفحه، هرکدام برای دسکتاپ و موبایل، به‌علاوه یک داشبورد تازه برای مشتری‌ها.",
    },
    learn: {
      en: "I’d like to sit with someone who has been a customer for ten years, and say nothing. If they find their server without asking what happened to the site, the contract worked.",
      fa: "دوست دارم کنار کسی بنشینم که ده سال مشتری بوده و هیچ نگویم. اگر سرورش را پیدا کند و نپرسد چه بلایی سر سایت آمده، قرارداد جواب داده.",
    },
  },
  kaaryar: {
    hard: {
      en: "It’s a new kind of offer, not an agency and not a hire, and that’s hard to sell in one line. The client also wanted a small, safe redesign. So I started with what you get.",
      fa: "یک پیشنهاد تازه بود، نه آژانس و نه استخدام، و گفتنش در یک خط سخت است. کارفرما هم یک ریدیزاین کوچک و کم‌ریسک می‌خواست. برای همین از این شروع کردم که مشتری چه چیزی به دست می‌آورد.",
    },
    how: {
      en: "I looked at how three other studios explain themselves, then went from rough wireframes to the final pages. There was little room to experiment, so I put the work into the order and the words.",
      fa: "نگاه کردم سه استودیوی دیگر چطور خودشان را معرفی می‌کنند، بعد از وایرفریم ساده رسیدم به صفحه‌های نهایی. جای زیادی برای آزمایش نبود، پس وقتم را گذاشتم روی ترتیب و کلمه‌ها.",
    },
    result: {
      en: "It’s live at studio.kaaryar.ir, very close to my final design.",
      fa: "روی studio.kaaryar.ir لایو است و خیلی نزدیک به طراحی نهایی من.",
    },
    learn: {
      en: "Every project that comes in through this site is a first real job for someone. That’s a good reason to make a contact form easy.",
      fa: "هر پروژه‌ای که از این سایت می‌آید، اولین کار واقعی یک نفر است. همین دلیل خوبی است که فرم تماس آسان باشد.",
    },
  },
  nanvanamak: {
    hard: {
      en: "We wanted the whole kitchen at once: recipes, plans, shopping lists, a magazine. Each idea was good. Together they were too much for a few friends and one summer.",
      fa: "کل آشپزخانه را یک‌جا می‌خواستیم: دستور پخت، برنامه غذایی، لیست خرید، مجله. هر ایده خوب بود. با هم برای چند تا دوست و یک تابستان زیاد بودند.",
    },
    how: {
      en: "We started with one question: what shall I cook today? Every page began as plain boxes, a search, kinds of food and then recipes. The pictures came last.",
      fa: "با یک سؤال شروع کردیم: امروز چی بپزم؟ هر صفحه اول فقط چند جعبه ساده بود: جست‌وجو، دسته‌های غذا و بعد دستورها. عکس‌ها آخر آمدند.",
    },
    result: {
      en: "It didn’t launch, and I was sad about it. But it made me a product designer.",
      fa: "لانچ نشد و بابتش ناراحت شدم. ولی همین پروژه من را پروداکت دیزاینر کرد.",
    },
    learn: {
      en: "I’d start with one idea and let people ask for the rest. And I learned to look after a whole product and the people making it, not only its screens.",
      fa: "اگر دوباره شروع کنم، یک ایده را می‌سازم و می‌گذارم آدم‌ها بقیه را بخواهند. یاد گرفتم مراقب کل محصول و آدم‌هایی باشم که می‌سازندش، نه فقط صفحه‌هایش.",
    },
  },
};

/** Which side of a project a question is about. The text is already normalised (see `normalize` in assistant.ts). */
const ASKS: [Facet, RegExp][] = [
  ["learn", /\b(learn(ed|t|ing)?|lessons?|differently|next time|takeaways?|would you change)\b|یاد گرفت|چی یاد|درسی|درس |دوباره بساز|تغییر میداد/],
  ["result", /\b(results?|outcomes?|impact|metrics?|numbers?|users?|success(ful)?|did it work|launched?)\b|نتیجه|نتایج|دستاورد|چند کاربر|موفق|لانچ/],
  ["hard", /\b(hard(est)?|difficult(y|ies)?|challeng(e|es|ing)|problems?|tricky|struggles?)\b|چالش|سخت|مشکل|مساله|مسئله/],
  ["how", /\b(how did|how was|process|approach|solved?|solution|research(ed)?|decisions?|decide(d)?)\b|چطور|چجوری|چگونه|روند|راه حل|تحقیق|تصمیم/],
];
export const facetOf = (text: string) => ASKS.find(([, r]) => r.test(text))?.[0] ?? null;

const NEXT: Record<Facet, Record<Lang, (name: string) => string>> = {
  hard: { en: (n) => `What was hard about ${n}?`, fa: (n) => `سختی ${n} چی بود؟` },
  how: { en: (n) => `How did you solve it in ${n}?`, fa: (n) => `در ${n} چطور حلش کردید؟` },
  result: { en: (n) => `What was the result of ${n}?`, fa: (n) => `نتیجه ${n} چی شد؟` },
  learn: { en: (n) => `What did you learn from ${n}?`, fa: (n) => `از ${n} چی یاد گرفتید؟` },
};
/** The next thing to ask about the project that was just talked about. `asked` holds entries like "tamdid:hard". */
export function nextFacet(id: string, asked: string[], lang: Lang): string | null {
  const f = (["hard", "how", "result", "learn"] as Facet[]).find((x) => told[id]?.[x] && !asked.includes(`${id}:${x}`));
  return f ? NEXT[f][lang](projectNames[id][lang]) : null;
}
