import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { cover } from "../projects";
import { Beat, Close, type Pic, pic, Shot } from "./parts";
import { Choose, Lens, Pins, Road, Shorter, Switches, Versus } from "./play";

export type Story = {
  /** One line that makes you want to know the rest. */
  hook: string;
  lead: string;
  facts: { name: string; is: string }[];
  links?: { label: string; href: string }[];
  /** The whole story in three sentences: the problem, what I decided, and how it ended. */
  short: [string, string, string];
  /** What you see first, next to the name. It is different for every project, because the projects are. */
  scene: ReactNode;
  body: ReactNode;
};

/* ---------- Kudos ---------- */
const kudosFeed = pic("kudos/feed", 2684, 2140, "The new Kudos home: a feed of thank-yous in the middle, with balances, moods and birthdays around it");
/* ---------- Tamdid ---------- */
const phone = (n: string, alt: string) => pic(`tamdid/${n}`, 750, 1624, alt);
const buy = phone("f-buy", "Buying internet: the last purchases come first, each with a Renew button"), pay = phone("f-pay", "Paying from more than one wallet, in order"), low = phone("f-low", "Topping up the wallet without leaving the payment"), receipt = phone("f-receipt", "The receipt, with the account between two people");

/** A list of the products that work together, with the one you are reading lit. */
const Family = ({ at }: { at: string }) => (
  <ul className="family">
    {[["azman", "AzMan", "Where customers ask"], ["hamgam", "Hamgam Saz", "Where experts follow up"], ["azman-erp", "AzMan ERP", "Where the company runs it all"]].map(([slug, name, say]) => (
      <li data-on={slug === at || undefined} key={slug}>
        {slug === at ? <div><Image alt="" height={720} sizes="(max-width: 760px) 90vw, 28vw" src={cover(slug)} width={960} /><strong>{name}</strong><span>You are here</span></div> : <Link href={`/work/${slug}`}><Image alt="" height={720} sizes="(max-width: 760px) 90vw, 28vw" src={cover(slug)} width={960} /><strong>{name}</strong><span>{say}</span></Link>}
      </li>
    ))}
  </ul>
);

/** A few moments of one app. Each has the problem on top, the screen, and what I did about it. */
const Moments = ({ label, of }: { label: string; of: [string, Pic, string][] }) => (
  <div aria-label={label} className="strip moments" role="group" tabIndex={0}>
    {of.map(([problem, screen, answer]) => <figure key={problem}><h3>{problem}</h3><Shot as="phone" of={screen} /><figcaption>{answer}</figcaption></figure>)}
  </div>
);

const me = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/world/sorry.webp`;

export const stories: Record<string, Story> = {
  iaps: {
    short: ["One shipment has twelve ways in, and every way has its own time, price and route.","Goods first, then the ways in, then a comparison. One small step at a time.","A live demo you can open now. It’s a demo, so there are no numbers from real people yet."],
    hook: "Twelve ways to bring in one shipment. Which one is right?",
    lead: "IAPS is a map of routes for basic goods, from feed corn to rice. You choose what you need, and it shows you every way to bring it in, with the time and the price of each.",
    facts: [{ name: "My part", is: "Product design, and vibe coding it with AI" }, { name: "Where", is: "Algonet, 2026" }, { name: "Made for", is: "Web, in dark and light" }, { name: "Now", is: "Live demo, in Persian" }],
    links: [{ label: "Open the live demo", href: "https://iaps-claude-git-automation-flow-sudabehazolfikhorram-5594.vercel.app/" }],
    scene: <Shot as="bare" first of={pic("iaps/globe", 1100, 1100, "The IAPS globe: sea and land routes, drawn as lines of light")} />,
    body: (
      <>
        <Beat as="wide" title="The fastest road is not always the cheapest" show={
          <div className="pair">
            <div><h3>What people ask</h3><p>We need feed corn. Where should it come from, and which border should it cross?</p></div>
            <div><h3>What the answer needs</h3><p>The start, the way in, the days, the price of a tonne, and how the load is shared between the roads. For every route, at once.</p></div>
          </div>}>
          <p>One shipment comes with a lot of numbers. My job was to put them in an order, so people think about the choice and not about the screen.</p>
        </Beat>
        <Beat as="wide" title="Follow ten thousand tonnes of feed corn" show={<Road stops={[
          { name: "First, the goods", say: "Eleven goods sit above the globe. Choose one and its routes light up. There is no form to fill in before you see something.", pic: pic("iaps/corn", 1800, 1125, "Feed corn is chosen and its routes light up on the globe") },
          { name: "Then, every way in", say: "Each route is one card: where it starts, where it enters, how many days it takes and what a tonne costs. The coloured bar shows how the load is shared between the roads.", pic: pic("iaps/route", 1800, 1125, "The list of routes, with the details of the first one open") },
          { name: "Last, side by side", say: "Put up to four routes next to each other. The cheapest, the fastest and the slowest are marked, so nobody has to hunt for them.", pic: pic("iaps/compare", 1800, 1125, "Three routes compared: the best one, and the slowest one, are marked") },
        ]} />} />
        <Beat title="Why a globe, and not a table" show={<Choose as="window" items={[
          { name: "By day", say: "The light one is for bright offices and shared screens.", pic: pic("iaps/light", 1440, 900, "One route in the light theme") },
          { name: "At night", say: "The dark map keeps the eyes on the routes.", pic: pic("iaps/route", 1800, 1125, "The same route in the dark theme") },
        ]} label="Theme" look="switch" />}>
          <p>The same facts fit in a table, and there is one, a click away. But a route is a place before it is a number. On the map you see at once that one road crosses a sea and another crosses three borders.</p>
        </Beat>
        <Beat as="wide" title="What keeps it calm" show={
          <ol className="three">
            <li><h3>Silence first</h3><p>The routes stay dark until you choose something. Then only yours light up.</p></li>
            <li><h3>One card open</h3><p>Every route shows the same few facts in the same place. The rest opens when you ask for it.</p></li>
            <li><h3>Words on the winners</h3><p>The cheapest and the fastest are named, not only coloured, so nobody has to guess what a colour means.</p></li>
          </ol>} />
        <Beat as="flip" title="I designed it in code" show={<Shot as="phone" of={pic("iaps/mobile", 600, 1298, "The globe on a phone")} />}>
          <p>IAPS is vibe coded. I describe an idea, AI writes it, and I judge the result on a live screen, not on a picture of one.</p>
          <p>It changes what you can decide early. How fast should the globe turn? How much light can a line have before the map gets loud? You only know when it moves.</p>
          <p>The phone came from the same code. The goods stay on top, the tools stand at the side, and the globe keeps the whole screen.</p>
        </Beat>
        <Close title="What I would do next">
          <p>Sit next to the people who plan these routes and watch which number they look for first. Then that number should be the largest one on the card.</p>
        </Close>
      </>
    ),
  },

  atlas: {
    short: ["In a large company, nobody can see the whole path of a simple request.","Start with one question and show one path. Put every shorter way next to the one it replaces.","The first version was live in two to three days. It’s still growing."],
    hook: "Nobody designs a slow company. It grows that way, one approval at a time.",
    lead: "Atlas analyses a company’s emails, chats and workflows to map how work actually moves. Then its AI points out a better way. I design it at Algonet.",
    facts: [{ name: "My part", is: "Product design" }, { name: "Where", is: "Algonet, since April 2026" }, { name: "Made for", is: "Web dashboard" }, { name: "Now", is: "In development" }],
    scene: <Shorter better={["Request", "Auto-approved under budget", "Purchase"]} note="An illustrative example of the idea, not real company data." today={["Request", "Manager OK", "Finance OK", "Purchase"]} />,
    body: (
      <>
        <Beat title="A marker, and three people to ask">
          <p>Someone needs a marker. A manager says yes, finance says yes, and then someone buys it. Each of these steps made sense on the day it was added. Together, they cost more than the marker.</p>
          <p>Every company has paths like this one. Nobody sees them, because everyone only knows their own part. Showing the whole path is the first job of Atlas.</p>
        </Beat>
        <Beat as="wide" title="What Atlas does" show={
          <ol className="three">
            <li><h3>Read</h3><p>Emails, chats and every workflow a company runs on become one map of how work really moves.</p></li>
            <li><h3>Compare</h3><p>The AI compares each process with best practice and finds the extra steps, loops and waits.</p></li>
            <li><h3>Simplify</h3><p>It suggests the shorter path, so a three-step purchase can become a two-step one.</p></li>
          </ol>} />
        <Beat title="Days, not months" show={<dl className="big"><div><dt>2–3 days</dt><dd>From brief to a live first version</dd></div><div><dt>AI</dt><dd>In every step, from research to build</dd></div><div><dt>1 team</dt><dd>Design and engineering, side by side</dd></div></dl>}>
          <p>Algonet needed Atlas up and running fast, with no room for a long design phase. We built it with AI end to end, so ideas went from a sketch to working screens in hours.</p>
          <p>The first version was live in two to three days. Since then it keeps growing, one improvement at a time.</p>
        </Beat>
        <Beat as="wide" title="The hard part is not the map" show={
          <div className="pair">
            <div><h3>It has to be easy to read</h3><p>A real company has hundreds of paths. If you draw them all, you have a knot. So you start with one question, and see one path.</p></div>
            <div><h3>It has to be easy to trust</h3><p>Nobody changes how they work because a machine said so. Next to every shorter way, people need to see the way it replaces.</p></div>
          </div>} />
        <Beat as="flip" title="Not ready for the spotlight. A small peek is fine." show={
          <Lens label="A blurred map of how work moves, with a small lens that makes part of it clear">
            <Image alt="" height={720} loading="lazy" sizes="(max-width: 760px) 94vw, 50vw" src={cover("atlas-ground")} width={960} />
            <svg aria-hidden viewBox="0 0 400 300"><g fill="none" stroke="#a9cbf0" strokeOpacity=".6"><path d="M52 214 118 132 196 172 262 92 338 128" /><path d="M118 132 92 62 182 48 262 92" /><path d="M196 172 172 246 268 232 338 128" /><path d="M52 214 172 246" /></g>{[[52, 214, "Request"], [118, 132, "Email"], [92, 62, "Chat"], [182, 48, "Approval"], [196, 172, "Waiting"], [262, 92, "Finance"], [172, 246, "Invoice"], [268, 232, "Report"], [338, 128, "Purchase"]].map(([x, y, t]) => <g key={t}><circle cx={x} cy={y} fill="#fff" r="4" /><text fill="#fff" fontSize="11" textAnchor="middle" x={x} y={Number(y) + 18}>{t}</text></g>)}</svg>
          </Lens>}>
          <p>Atlas is live for the teams using it, behind a login. Here it stays out of focus: bring the lens over it to see a little.</p>
          <p>I’m happy to talk about how we built it. <Link href="/contact">Write to me</Link>, and I’ll tell you more in person.</p>
        </Beat>
        <Close title="The rule I keep">
          <p>Atlas suggests, and people decide. That one rule helps me with almost every screen.</p>
        </Close>
      </>
    ),
  },

  "investment-advisor": {
    short: ["People had to fill in 15 to 25 fields before they saw a single project.","Take the form out. Show every project first, and let the filters do the work.","From brief to live demo in seven days and 27 rounds. It hasn’t met real users yet."],
    hook: "Four steps stood between people and a project.",
    lead: "Algonet’s investment advisor helps you find a project that fits your money and your plans. The first demo asked a lot and showed nothing. I redesigned it and vibe coded it, from brief to live demo in seven days.",
    facts: [{ name: "My part", is: "Product design, and vibe coding it with AI" }, { name: "Where", is: "Algonet, November 2026" }, { name: "Made for", is: "Landing page, in Persian" }, { name: "Now", is: "Live demo" }],
    links: [{ label: "Open the live demo", href: "https://sudabehzolfikhorram.github.io/Investment_Advisor/" }],
    scene: (
      <div className="gates">
        <Shot first of={pic("advisor/after-hero", 1440, 900, "The new first screen: say what you want, and see projects on the map")} />
        {[4, 3, 2, 1].map((n) => <div aria-hidden key={n} style={{ "--g": n } as React.CSSProperties}><Image alt="" height={546} loading="eager" sizes="40vw" src={pic("advisor/filters/old-step", 1280, 546, "").src} width={1280} /></div>)}
      </div>
    ),
    body: (
      <>
        <Beat title="It asked before it gave" show={<Shot of={pic("advisor/before-hero", 1440, 900, "The first screen of the demo I started from")} />}>
          <p>The demo worked, but in the order of an office. First tell us your route, your amount, your area and your plans. Then, maybe, we’ll show you something.</p>
          <p>Someone who is only curious has no reason to finish a form like that. And at first, everyone is only curious.</p>
        </Beat>
        <Beat as="wide" title="The best first step was no step" show={
          <div className="then">
            <figure><Shot of={pic("advisor/filters/old-step", 1280, 546, "The old form: four dropdowns and a next button")} /><figcaption><strong>Then</strong> 15 to 25 fields before the first project.</figcaption></figure>
            <figure><Shot of={pic("advisor/filters/new-results", 1440, 810, "The new page: 248 projects, with the filters above them")} /><figcaption><strong>Now</strong> Projects first. Every filter changes them at once.</figcaption></figure>
          </div>}>
          <p>I first made the form shorter. Then I made it one sentence. Both were better, and both still stood in the way. So I took the form out.</p>
        </Beat>
        <Beat title="Nothing was thrown away" show={<Shot of={pic("advisor/filters/new-type", 770, 650, "Eleven groups of projects on one side, and their types on the other")} />}>
          <p>Eleven groups and 78 kinds of projects make a long list. I merged some to make it shorter. That cost people real choices, so I put them all back.</p>
          <p>Now you point at a group to look inside, or search for a word like “hotel”.</p>
        </Beat>
        <Beat as="flip" title="A price needs something to stand next to" show={<Shot of={pic("advisor/filters/new-budget", 1000, 430, "The budget filter: a small chart of all projects above the slider")} />}>
          <p>An empty box asks “how much?” and gives no hint. The small chart shows where the projects are, so you can see what your number leaves you with before you choose it.</p>
        </Beat>
        <Beat as="wide" title="Then help people think" show={<Choose items={[
          { name: "Ask in your own words", say: "The assistant sits next to the projects and answers from their data.", pic: pic("advisor/assistant", 1440, 900, "The assistant of the investment advisor") },
          { name: "Put four side by side", say: "Up to four projects on one page, with the questions people usually ask next to them.", pic: pic("advisor/compare", 1440, 1209, "Choosing up to four projects to compare") },
          { name: "Read the whole story", say: "What fits you, what doesn’t, what is still unknown, and the person to call.", pic: pic("advisor/detail", 1440, 5855, "The page of one project") },
        ]} label="Ways to decide" tall />}>
          <p>Finding a project is only half of it. You can look around, ask and compare without an account. It asks you to sign in only when there is something to save.</p>
        </Beat>
        <Beat as="wide" title="Twenty-seven rounds in one week" show={<Choose items={[
          { name: "Round 1", say: "Green words, green buttons, green everything. It looked like a template.", pic: pic("advisor/versions/r01-hero", 1200, 750, "Round 1 of the first screen") },
          { name: "Round 11", say: "Darker and richer, and much too heavy for people who want to read numbers.", pic: pic("advisor/versions/r11-hero", 1200, 750, "Round 11 of the first screen") },
          { name: "Round 20", say: "The map becomes a compass, and the page finally gets some air.", pic: pic("advisor/versions/r20-hero", 1200, 750, "Round 20 of the first screen") },
          { name: "Round 27", say: "White space, one clear button, and colour only where it means something.", pic: pic("advisor/versions/r27-hero", 1200, 750, "Round 27, the final first screen") },
        ]} label="Round" look="track" />}>
          <p>Slide through them. Each round changed only what the last review named.</p>
        </Beat>
        <Beat as="wide" title="Who did what, me or the AI?" show={
          <div className="pair">
            <div><h3>Me</h3><p>The brief, the limits, and every decision. I read each round on the live page and said what was wrong and why.</p></div>
            <div><h3>The AI</h3><p>A review of the old demo, other ways to solve a problem, and the code. Fast, tireless, and in need of a clear direction.</p></div>
          </div>}>
          <p>It’s a demo with sample data, so I have no numbers from real people yet. What I can show is how each decision was made.</p>
        </Beat>
        <Close title="What I took from it">
          <p>When something is unknown, say so. Every match lists what fits, what doesn’t and what nobody knows yet. An unknown never counts as a zero. A number that admits what it doesn’t know is easier to believe.</p>
        </Close>
      </>
    ),
  },

  tamdid: {
    short: ["People buy the same package for the same number, again and again.","Design the second purchase first: your last ones on top, with one button to renew.","Designed for phone, tablet and web, in two themes. It’s being built now."],
    hook: "Nobody tops up only once.",
    lead: "Tamdid sells phone top-ups, data packages and game credit, for you or for people you look after, paid from one wallet. I was its only designer, from the first idea to development.",
    facts: [{ name: "My part", is: "The only product designer" }, { name: "When", is: "August 2025 to June 2026" }, { name: "Made for", is: "Mobile first, then web and tablet" }, { name: "Now", is: "In development" }],
    scene: <div className="fan"><Shot as="phone" first of={low} /><Shot as="phone" first of={buy} /><Shot as="phone" first of={receipt} /></div>,
    body: (
      <>
        <Beat as="wide" title="Two people share one app" show={
          <div className="pair">
            <div><h3>The one who renews</h3><p>Same number, same package, often for a parent or a friend. They want it done before the kettle boils.</p></div>
            <div><h3>The one who manages</h3><p>Fills other people’s wallets, says yes or no to requests, and has to remember who owes what.</p></div>
          </div>} />
        <Beat as="wide" title="So I designed the second purchase first" show={<Choose as="phone" items={[
          { name: "Your last ones come first", say: "The same number and the same package, with one button: Renew.", pic: buy },
          { name: "Pay from where the money is", say: "Tick more than one wallet. The app says which one it uses first.", pic: pay },
          { name: "Not enough? Stay here", say: "Top up on the same screen. The purchase waits for you.", pic: low },
          { name: "The receipt settles it", say: "It also updates the account between the two of you, so nobody has to ask.", pic: receipt },
        ]} label="Steps of a purchase" press />}>
          <p>Press the phone to walk through a purchase.</p>
        </Beat>
        <Beat as="flip" title="Managers didn’t need a second app" show={<Shot of={pic("tamdid/d-wallet", 1440, 1133, "The wallet of a manager: requests from others, next to the balance")} />}>
          <p>The easy answer was a separate panel for people who manage others. But they buy for themselves too, and two apps would mean two places to look for the same money.</p>
          <p>So their tools live where the money already is: requests in the wallet, debts next to the person, and the account on the receipt.</p>
        </Beat>
        <Beat title="The game only rewards the real job" show={<Shot as="phone" of={pic("tamdid/m-league", 750, 2164, "The Tamdid League: points, a daily challenge and missions")} tall />}>
          <p>Paying for data is a chore, and people put chores off. A league, one challenge a day and a small robot make it lighter.</p>
          <p>But there are no points for just opening the app. They come from what you came to do: buying, paying, keeping the accounts clean.</p>
        </Beat>
        <Beat as="flip" title="One system, day and night" show={<Choose items={[
          { name: "Light", pic: pic("tamdid/web-light", 1440, 1133, "The Tamdid dashboard in light mode") },
          { name: "Dark", pic: pic("tamdid/web-dark", 1440, 1133, "The Tamdid dashboard in dark mode") },
        ]} label="Theme" look="switch" />}>
          <p>I built the design system while I built the app. When web, tablet and English came, the parts were already there.</p>
        </Beat>
        <Beat as="wide" title="Rules, so nobody has to wait for me" show={
          <ol className="three">
            <li><h3>From phone to desk</h3><p>The web came second and uses the same parts. More room means more at one glance, not more to learn.</p></li>
            <li><h3>From Persian to English</h3><p>Turn around only what has a direction, like an arrow. The structure stays where it is.</p></li>
            <li><h3>Meaning, not words</h3><p>Labels are translated by what they do. A button has to sound like a button in both languages.</p></li>
          </ol>}>
          <p>Twelve parts of the app, two themes, three sizes and two languages. One designer can’t draw every combination, and doesn’t have to. I wrote down the rules, so engineers could build the rest.</p>
        </Beat>
        <Close title="What I will watch first">
          <p>It’s being built now. When it opens, I want to know one thing: how many people renew from the list, and how many still go looking.</p>
        </Close>
      </>
    ),
  },

  kudos: {
    short: ["The home was a page of widgets, and saying thank you was one row among four.","Turn the home into a feed, after comparing eight products and testing a prototype.","The test agreed, and we built it. About 500 people use Kudos at ArvanCloud alone."],
    hook: "Nobody opens a dashboard to say thank you.",
    lead: "Kudos is where colleagues thank each other, and where HR sees how the team feels. At Novaday I turned its home from a dashboard into a social feed.",
    facts: [{ name: "My part", is: "Product design, with a PM, QA and engineers" }, { name: "Where", is: "Novaday, September 2024 to June 2025" }, { name: "Made for", is: "Dashboard and mobile" }, { name: "Now", is: "Live. About 500 people use it at ArvanCloud alone" }],
    links: [{ label: "Visit kudos.ir", href: "https://kudos.ir/" }],
    scene: <Versus after={pic("kudos/ba-v2", 2560, 1800, "The new home: a feed of thank-yous")} before={pic("kudos/ba-v1", 2560, 1800, "The old home: rows of widgets")} first names={["Widgets", "A feed"]} />,
    body: (
      <>
        <Beat title="Eight products, one habit" show={
          <dl className="tally">{[["Had a public feed", 8], ["Had group events", 3]].map(([t, n]) => <div key={t}><dt>{t}</dt><dd aria-label={`${n} of 8`}>{Array.from({ length: 8 }, (_, i) => <i data-on={i < Number(n) || undefined} key={i} />)}<b>{n} of 8</b></dd></div>)}</dl>}>
          <p>Before drawing anything, I compared eight recognition products in seven areas. Every one of them had a public feed. Ours opened on widgets.</p>
          <p>Recognition is social. So the home had to be social too.</p>
        </Beat>
        <Beat title="I tested it before we built it">
          <p>A feed is a big change for a product people open at work. So I made a prototype and tested it against the old dashboard. The result agreed with the research, and we built the feed.</p>
          <p>It gave the team something better than my opinion to stand on.</p>
        </Beat>
        <Beat as="wide" title="Everything around the feed earns its place" show={<Pins notes={[
          { x: 50, y: 13, name: "Thank someone, first", say: "Appreciation is the first button on the page. It used to be one row among four." },
          { x: 50, y: 58, name: "The feed", say: "Thank-yous, congratulations and posts, with likes and comments." },
          { x: 14, y: 22, name: "How are you today?", say: "One small face a day. A month of them is a story HR can listen to." },
          { x: 14, y: 80, name: "Someone you forgot", say: "It suggests the colleagues you have thanked least, so quiet people are seen too." },
          { x: 14, y: 66, name: "Coins earned, not kept", say: "The list counts what you have earned. Spending your coins never costs you your place." },
          { x: 86, y: 66, name: "Birthdays and new people", say: "On a day with nothing to celebrate, this card hides itself." },
          { x: 93, y: 5, name: "Your company, not ours", say: "Each company sees its own name and logo here." },
        ]} of={kudosFeed} />}>
          <p>Choose a star to see why it’s there.</p>
        </Beat>
        <Beat as="wide" title="A thank-you can become a coffee" show={
          <div className="strip" tabIndex={0} role="group" aria-label="Screens of Kudos">
            {[["gift-cards", "Send a gift card, with a reason in your own words."], ["surveys", "Vote, and see the result live."], ["events", "Join with one button."], ["market", "Spend your coins in the company’s shop."]].map(([n, t]) => <figure key={n}><Shot of={pic(`kudos/${n}`, 2560, 1800, t)} /><figcaption>{t}</figcaption></figure>)}
          </div>} />
        <Beat as="wide" title="For HR, one small face becomes a picture" show={<Choose items={[
          { name: "How is today?", say: "Today next to yesterday, how many people answered, and what they wrote. HR can reply right there.", pic: pic("kudos/admin-thermometer", 2684, 2172, "The mood of the company today, and the answers behind it") },
          { name: "How was the month?", say: "One line for the mood of the whole team. A bad day is a point. A bad week is something to talk about.", pic: pic("kudos/reports", 2560, 1800, "The mood of the company over a month") },
          { name: "Who can do what?", say: "You give rights to a group once, and not to every person again and again.", pic: pic("kudos/admin-groups", 2684, 1800, "Groups of people and what each group can do") },
        ]} label="Pages for HR" />}>
          <p>Employees see a feed. HR needs the other side of it: is it working, and does someone need us?</p>
        </Beat>
        <Beat as="flip" title="A first day needs a list" show={<Shot of={pic("kudos/onboarding", 2560, 2658, "The checklist for a new colleague")} tall />}>
          <p>Documents, accounts, the first week, who to meet. HR prepares it once, and a new colleague walks through it step by step. At the end there are a few coins and a welcome.</p>
          <p>The company gets the same care. A short guide in five steps helps it start without a call to support.</p>
        </Beat>
        <Beat title="A screen isn’t finished until its rules are written down" show={
          <ul className="notes">{[["Rule", "Only managers see this icon."], ["Exact words", "The text of every tooltip and message."], ["Context", "For whoever opens this page next."], ["This works", "What we agreed on in a review."], ["This doesn’t", "What we did not."], ["Don’t miss this", "The one thing nobody should skip."]].map(([t, s]) => <li key={t}><strong>{t}</strong><span>{s}</span></li>)}</ul>}>
          <p>Kudos has dozens of pages, and each has its own exceptions. I made six kinds of notes in the design file, so engineers and QA could find the answer without asking me.</p>
        </Beat>
        <Close title="What I can and can’t say">
          <p>About 500 people use Kudos at ArvanCloud alone. I can’t tell you which one of these changes did it, and I would rather say that than invent a number.</p>
        </Close>
      </>
    ),
  },

  remeet: {
    short: ["The calendar says the room is taken. The room is empty.","Put the answer on the door, in a colour you can read from the end of the hall.","The team won at Tehran Design Week with this design."],
    hook: "Is this room free? The door should know.",
    lead: "Remeet opens doors and books meeting rooms, with a finger or a card, in step with your Outlook. It started life with another name: Access.",
    facts: [{ name: "My part", is: "Product design, one of two designers" }, { name: "Where", is: "Novaday, September 2024 to June 2025" }, { name: "Made for", is: "Web, mobile and a screen on the wall" }, { name: "Now", is: "Won at Tehran Design Week, December 2025" }],
    links: [{ label: "Visit remeet.ir", href: "https://remeet.ir/" }],
    scene: <Choose as="bare" items={[
      { name: "Free", say: "Blue. It’s yours for the next 45 minutes.", pic: pic("remeet/room-free", 496, 793, "The screen at the door: a blue ring, the room can be booked for 45 minutes") },
      { name: "In a meeting", say: "Green, with who is inside and until when.", pic: pic("remeet/room-busy", 496, 793, "The screen at the door: a green ring, a meeting is in progress") },
    ]} label="The room is" look="switch" />,
    body: (
      <>
        <Beat title="The room is booked, and empty" >
          <p>Every office knows it. The calendar says the room is taken, and nobody is inside. Or two teams stand at the same door, and both are right.</p>
          <p>The calendar knows the plan, and the door knows what really happens. Remeet puts the two together.</p>
        </Beat>
        <Beat as="wide" title="You read it from the end of the hall" show={
          <ol className="three">
            <li><h3>From far away, a colour</h3><p>You don’t need the words yet. The ring tells you whether to keep walking.</p></li>
            <li><h3>From a few steps, a time</h3><p>The ring is one hour. The white part is taken, and the blue part is yours.</p></li>
            <li><h3>At the door, the details</h3><p>Who booked it, for how long, and one round button to book it yourself.</p></li>
          </ol>} />
        <Beat title="A finger, and a good morning" show={<Shot of={pic("remeet/hello", 1176, 735, "The welcome screen: your fingerprint has been recorded")} />}>
          <p>Checking in takes a second, so the screen has a second to be kind. It says your name, says that it worked, and lets you go.</p>
          <p>A card gets the same welcome. And guests have a screen of their own, because it’s their first time at this door.</p>
        </Beat>
        <Beat as="wide" title="A room has four kinds of day" show={
          <ul className="days">{[
            ["Nothing booked", "Just say so: free all day.", []],
            ["A few meetings", "Show how long it’s free, not only that it’s free.", [[22, 14], [58, 20]]],
            ["A meeting right now", "Who is inside, and when they finish.", [[36, 22]]],
            ["Full until the evening", "Say it clearly, so nobody waits at the door.", [[0, 34], [35, 30], [66, 34]]],
          ].map(([name, say, busy], i) => (
            <li key={name as string}>
              <h3>{name as string}</h3>
              <i aria-hidden data-now={i === 2 || undefined}>{(busy as number[][]).map(([from, long]) => <b key={from} style={{ left: `${from}%`, width: `${long}%` }} />)}</i>
              <p>{say as string}</p>
            </li>
          ))}</ul>}>
          <p>It’s easy to draw the nice day: one meeting, one free hour. The screen on the wall has to be right on the other days too, so each of them got its own screen.</p>
        </Beat>
        <Beat as="flip" title="One booking, everywhere" show={<ul className="orbit"><li>Outlook</li><li>The web app</li><li>Your phone</li><li>The screen at the door</li></ul>}>
          <p>Nobody wants a second calendar. Remeet and Outlook stay in step, so a booking is the same wherever you look.</p>
          <p>You can connect your own calendar, or the company can connect everyone’s at once. Two different people do that, so they got two different paths.</p>
        </Beat>
        <Beat as="wide" title="How we got there" show={
          <ol className="three">
            <li><h3>Look around</h3><p>We studied other access and booking systems first, to see what people already know how to use.</p></li>
            <li><h3>Draw it three times</h3><p>One screen lying down and two standing up, each with another answer to “what do you see first?”</p></li>
            <li><h3>Watch</h3><p>Usability tests, because a screen on a wall behaves differently from a screen on a desk.</p></li>
          </ol>}>
          <p>We were two designers, a PM, three developers and an engineer who built the device itself.</p>
        </Beat>
        <Beat title="Two products, one set of parts" show={<div className="pair"><div><h3>Remeet</h3><p>Doors, rooms, cards and fingerprints, in more than one language, light or dark.</p></div><div><h3>Kudos</h3><p>Thank-yous, gifts and surveys. <Link href="/work/kudos">Read its story</Link></p></div></div>}>
          <p>I was working on both at Novaday, so they share one design system, built on Tailwind. A button that was tested once worked twice.</p>
        </Beat>
        <Close title="How it ended">
          <p>In December 2025 the team won at Tehran Design Week with this design. What I kept from it is smaller: on a wall, nobody leans in to read. If it needs explaining, it’s too late.</p>
        </Close>
      </>
    ),
  },

  azman: {
    short: ["A real deal is rarely a simple yes or no.","Let sellers say “almost”, and always show whose turn it is.","A marketplace for web and mobile, connected to the two tools that run it."],
    hook: "You ask once. The answers come to you.",
    lead: "AzMan is a marketplace for goods and services. You say what you need, people answer with a price, and you follow it to the end from your phone.",
    facts: [{ name: "My part", is: "Product design" }, { name: "When", is: "October 2025 to November 2026" }, { name: "Made for", is: "Web app and mobile" }, { name: "Belongs to", is: "Three products that work as one" }],
    scene: <div className="fan two"><Shot as="phone" first of={pic("azman/home", 600, 1968, "The AzMan home: one line to ask for anything")} tall /><Shot as="phone" first of={pic("azman/ask", 375, 812, "What do you need, goods or a service?")} /></div>,
    body: (
      <>
        <Beat as="wide" title="A deal is a conversation" show={
          <div className="talk-two">
            <p className="who">The one who asks</p><p className="who">The one who answers</p>
            <p>I need twenty chairs, as soon as possible.</p>
            <p>I have fifteen today. Same price for each?</p>
            <p>Fifteen is fine. Yes.</p>
            <p>Here is the invoice. Pay when you’re ready.</p>
            <small>An example, in plain words.</small>
          </div>}>
          <p>Most marketplaces let sellers say yes or no. Here they can also say “almost”: another amount, another price, or both. Then the one who asked decides.</p>
          <p>That small word changed the whole product. A deal is no longer one step. It goes back and forth, and both sides always have to know whose turn it is.</p>
        </Beat>
        <Beat title="Two questions, not a long form" show={<Shot as="phone" of={pic("azman/title", 750, 1624, "Writing the name of a product: the app suggests similar things")} />}>
          <p>Goods or a service? What is it? You write “laptop”, and the app shows what others called the same thing. If nothing fits, “none of these” is an answer too.</p>
          <p>It finds the category by itself, and asks for more only when that kind of thing really needs it. The bar at the top never leaves, so you always know how far you are.</p>
        </Beat>
        <Beat as="wide" title="Every screen began with a problem" show={<Moments label="Screens of AzMan and the problem behind each" of={[
          ["“I don’t know what it should cost.”", pic("azman/price", 750, 1624, "The price range: the suggested price is ticked and the two fields are off"), "The app suggests a price. Take it, and the price fields switch off, so you can’t say two things at once."],
          ["Ten offers, and which one is good?", pic("azman/offers", 750, 1624, "The list of offers, the best one with a star"), "The best one has a star. An offer that ends soon shows its time in red. Enough? Stop the offers."],
          ["“Almost” is not a no.", pic("azman/counter", 750, 1624, "A new offer from the seller, to accept or refuse"), "The seller can change the amount or the price. You see the new offer next to what you asked for."],
          ["Seven things for one house.", pic("azman/set", 750, 1624, "Requests, with a set of seven that has two finished"), "Put them in one set. It moves as one, and tells you that two of seven are done."],
          ["“Not approved.” But why?", pic("azman/state", 750, 1624, "A product that was not approved, with the reason and two ways out"), "The reason is always there, in one sentence, with two ways out: change it, or delete it."],
          ["The first product is the hardest.", pic("azman/guide", 750, 1624, "The picture guide for adding a product"), "A short picture guide shows where to press. You can skip it, and find it again later."],
        ]} />}>
          <p>Move sideways to see them.</p>
        </Beat>
        <Beat as="flip" title="The button knows what you can’t do yet" show={<Shot as="phone" of={pic("azman/pay", 375, 812, "The payment: the way to pay, the invoice and one button")} />}>
          <p>Not enough in your wallet? The pay button turns into a top-up button, with the right amount already in it. No error, no dead end.</p>
          <p>I looked for moments like this in every flow: where does someone get stuck, and what can the screen do for them right there?</p>
        </Beat>
        <Close title="What stayed with me">
          <p>People don’t think in requests, offers and invoices. They think: did someone answer, and is it my turn? When a screen says only that, the rest of the system can stay in the background.</p>
        </Close>
        <Beat as="wide" title="Behind this app are two more" show={<Family at="azman" />} />
      </>
    ),
  },

  "azman-erp": {
    short: ["A permission table is easy to fill in wrong, and a late letter is easy to miss.","Ask what people should see before you ask what they can do.","Letters, people, contracts and ads live in one system, on desktop and mobile."],
    hook: "Before you ask what people can do, ask what they should see.",
    lead: "This is the system that runs AzMan from the inside: people and their roles, letters, contracts and ads. I was its only designer.",
    facts: [{ name: "My part", is: "The only product designer" }, { name: "When", is: "October 2025 to November 2026" }, { name: "Made for", is: "Dashboard and mobile" }, { name: "Belongs to", is: "Three products that work as one" }],
    scene: <Shot first of={pic("erp/cartable", 1800, 1415, "The inbox: letters in folders, with the urgent and late ones marked")} />,
    body: (
      <>
        <Beat title="The first letter is rarely the important one" show={<Shot of={pic("erp/inbox", 1440, 816, "The top of the inbox: 125 letters, three of them waiting, and the urgent and late ones marked")} />}>
          <p>There are 125 letters in this inbox, and three of them wait for an answer. That small number is what people came for, so it stands on top, before the list.</p>
          <p>In the list, an urgent letter says so, and a late one says how late: two days. A small lock means only a few people may read it. You can choose without opening anything.</p>
        </Beat>
        <Beat as="wide" title="“Did you see my letter?”" show={<Pins notes={[
          { x: 10, y: 74, name: "Who has seen it", say: "Everyone who received it, and what they did: answered, seen, or not seen yet. Nobody has to call and ask." },
          { x: 60, y: 11, name: "Where you are", say: "The path stays on top, so you can go back to the folder you came from." },
          { x: 10, y: 32, name: "What it waits for", say: "The state and the last day to answer, in one place." },
          { x: 60, y: 58, name: "What you can do", say: "Answer, pass it on, or send a copy. The most common one is the strongest button." },
          { x: 50, y: 67, name: "What happened before", say: "One letter is a page of a longer story. This opens all of it, in order." },
        ]} of={pic("erp/letter", 1800, 1329, "One letter, with its sender, its receivers and its state")} />}>
          <p>In an office, this is asked all day. So the letter answers it. Choose a star to see how.</p>
        </Beat>
        <Beat as="wide" title="One switch comes before all the others" show={<Switches parts={["Requests", "Contracts", "Ads", "Settings", "Reports"]} rights={["View", "Create", "Edit", "Approve"]} start={{ Requests: ["View", "Create"], Contracts: ["View"], Ads: ["View", "Create", "Edit"] }} />}>
          <p>A permission table is easy to fill in wrong. So “View” leads: until it’s on, the rest of the row sleeps, and that part doesn’t even appear in the person’s menu. Try it.</p>
        </Beat>
        <Beat as="flip" title="And this is the real one" show={<Shot of={pic("erp/roles", 1440, 1112, "The access table: every part of the system, and what a role may do with it")} />}>
          <p>Every part of the system is a row, and every right is a column. Giving someone access to everything is one press, so it asks you once more before it does it.</p>
          <p>Most people fit their role. When someone doesn’t, you change one switch for them and leave the role alone.</p>
        </Beat>
        <Beat as="wide" title="A new colleague, in four steps" show={<Road stops={[
          { name: "Who, and as what", say: "Name, role and area. Choose the role first, and the page only asks what that role needs.", pic: pic("erp/person-1", 1800, 1675, "Step one: information and role") },
          { name: "The papers", say: "Each document is checked on its own. One bad photo doesn’t send everything back: only that one gets a note that says what to fix.", pic: pic("erp/person-2", 1800, 1535, "Step two: checking the documents one by one") },
          { name: "The contract", say: "This step stays locked until every document is approved. The guide on the side says what happens next, so waiting never feels like a mistake.", pic: pic("erp/person-3", 1800, 1280, "Step three: contract and guarantees") },
          { name: "The place", say: "Only now do they get their level and their access. Before this, the system doesn’t know them.", pic: pic("erp/person-4", 1800, 1422, "Step four: level and access") },
        ]} />}>
          <p>Some roles need only three steps. The page leaves out the fourth by itself, and doesn’t show it as a door you can’t open.</p>
        </Beat>
        <Beat title="Everyone, at one glance" show={<Shot of={pic("erp/people", 1800, 1199, "The list of people, with their role, their area and their state")} />}>
          <p>Role, area and state are in the same place for everyone. A colour helps, but the word is always there. The small crown marks people with full access, because you should never forget who they are.</p>
        </Beat>
        <Beat as="wide" title="One ad, many places" show={<Choose items={[
          { name: "Where should it go?", say: "The platforms stand in groups: general, social, jobs, stays. Choose as many as you like.", pic: pic("erp/ad-where", 1800, 1579, "Choosing where an ad is published") },
          { name: "What came back?", say: "Each platform answers for itself. One is live, one waits for a payment, one needs a change.", pic: pic("erp/ad", 1800, 1785, "One ad and its result on every platform") },
          { name: "The money ran out", say: "It says how much is missing and gives two ways on: another card, or “I’ve topped it up”.", pic: pic("erp/ad-short", 1800, 1652, "A payment that stopped because the balance was too low") },
        ]} label="Steps of an ad" />}>
          <p>An ad often has to appear on many websites. Here you write it once, choose the places, and see what each of them says.</p>
        </Beat>
        <Close title="What I took from it">
          <p>A system like this is never exciting, and it shouldn’t be. If people close it at four o’clock knowing that nothing is waiting for them, it did its job.</p>
        </Close>
        <Beat as="wide" title="It holds the other two together" show={<Family at="azman-erp" />} />
      </>
    ),
  },

  hamgam: {
    short: ["A day full of calls, folders and requests, and no clear place to start.","Open the app with one sentence: who to call, when, and why.","The same order on the phone and at the desk, so you learn it only once."],
    hook: "An expert’s day should start with one sentence.",
    lead: "Hamgam Saz is the tool AzMan’s field experts live in: calls, follow-ups and everything a customer ever said. I was its only designer.",
    facts: [{ name: "My part", is: "The only product designer" }, { name: "When", is: "October 2025 to November 2026" }, { name: "Made for", is: "Mobile, web app and dashboard" }, { name: "Belongs to", is: "Three products that work as one" }],
    scene: <div className="fan"><Shot as="phone" first of={pic("hamgam/where", 750, 2160, "One ad, and its state on every platform")} /><Shot as="phone" first of={pic("hamgam/home", 750, 2928, "The final home: the next thing to do comes first")} /><Shot as="phone" first of={pic("hamgam/call", 750, 2022, "Writing down a call: subject, result and what it belongs to")} /></div>,
    body: (
      <>
        <Beat as="wide" title="“Your call with Ali Asadi at three is the most important thing today. His documents have been waiting for two days.”">
          <p>That is the sentence I was looking for. Not sixteen folders, five requests and twelve referrals. One name, one time and one reason.</p>
        </Beat>
        <Beat as="wide" title="It took many tries to find it" show={<Choose as="phone" items={[
          { name: "The day", say: "Every job of the day in one long line. Honest, but you had to read all of it to know where to start.", pic: pic("hamgam/idea-1", 375, 1369, "An idea for the home: a week on top and all jobs of the day below") },
          { name: "One card", say: "The next call, large and green. Much better. But what about the call that was already late?", pic: pic("hamgam/idea-2", 375, 812, "An idea for the home: one large card with the next follow-up") },
          { name: "Charts", say: "It looked good in a presentation. At nine in the morning, a chart doesn’t tell you who to call.", pic: pic("hamgam/idea-3", 375, 812, "An idea for the home: cards and small charts") },
          { name: "Tiles", say: "Everything has its own box, so everything is equally important. That means nothing is.", pic: pic("hamgam/idea-5", 375, 812, "An idea for the home: a grid of tiles") },
          { name: "A sentence", say: "One late job, three follow-ups and two missed calls. Read it, and you know your day. This one stayed.", pic: pic("hamgam/idea-4", 375, 812, "An idea for the home: one sentence about the day, and the next call under it") },
        ]} label="Idea" look="track" />}>
          <p>These are five of them. Some looked great and told you nothing. The one that stayed answers a single question: what now?</p>
        </Beat>
        <Beat title="The numbers wait their turn" show={<Shot as="phone" of={pic("hamgam/home", 750, 2928, "The final home, from the next thing to do down to this month’s results")} tall />}>
          <p>First, what to do now. Then, what needs an answer. Then the day, and only at the end how the month is going.</p>
          <p>At the very top is one switch: available, or not. When it’s off, nobody expects you to pick up.</p>
        </Beat>
        <Beat as="flip" title="At the desk, more room for the same order" show={<Shot of={pic("hamgam/web", 1440, 1054, "Hamgam Saz on the web: what needs action first, then the last calls")} />}>
          <p>What needs you, then the last calls, then the results. You learn it once and know it on both screens.</p>
        </Beat>
        <Beat title="A call isn’t over when you hang up" show={<Shot as="phone" of={pic("hamgam/call", 750, 2022, "Writing down a call: subject, result and what it belongs to")} tall />}>
          <p>What was it about? What came out of it? If you don’t write it down now, it’s gone. But nobody likes to write reports.</p>
          <p>So the app fills in who, when and how long. You choose a result, connect the call to an ad or a letter, and add a note only if there is something to say.</p>
        </Beat>
        <Beat as="flip" title="Every place says how it’s going" show={<Shot as="phone" of={pic("hamgam/where", 750, 2160, "One ad, and its state on every platform")} tall />}>
          <p>The office sends an ad, and the expert publishes it on four websites. Each one has its own state: paid, waiting for payment, needs a change, or payment failed.</p>
          <p>The text is ready to copy, and the button under each place is always the next step for that place.</p>
        </Beat>
        <Beat as="wide" title="Every call leaves a trace" show={<Family at="hamgam" />}>
          <p>Requests arrive from AzMan, and the ERP knows what happened to them. Nobody has to tell the same story twice. The tool remembers, so the expert can listen.</p>
        </Beat>
      </>
    ),
  },

  novinhost: {
    short: ["The old site needed to look modern, without losing the people who know it by heart.","Agree first on what stays. Then change only the rest.","Eleven kinds of pages and a customer dashboard, delivered in November 2026."],
    hook: "“Make it modern. But don’t let our customers feel that we’ve changed.”",
    lead: "That was the whole brief. Novin Host has sold servers and hosting for more than fifteen years, and its customers know every corner of the old site.",
    facts: [{ name: "My part", is: "The only product designer" }, { name: "When", is: "June to November 2026" }, { name: "Made for", is: "Website and customer dashboard, desktop and mobile" }, { name: "Now", is: "Delivered" }],
    links: [{ label: "See the site before the redesign", href: "https://www.novinhost.org/" }],
    scene: <Versus after={pic("novinhost/after-hero", 1440, 900, "The new first screen")} before={pic("novinhost/before-hero", 1440, 900, "The old first screen")} first />,
    body: (
      <>
        <Beat title="First, I walked through it like a customer" show={
          <ul className="notes">{[["Before hello", "Pop-ups covered the first screen."], ["Too early", "A table of prices, before you knew what you needed."], ["Only a map", "Server locations were pins, with no help to choose."], ["Too late", "Banks and universities trust them, and you found that out at the very end."]].map(([t, s]) => <li key={t}><strong>{t}</strong><span>{s}</span></li>)}</ul>}>
          <p>Nothing here was broken. It was fifteen years of good reasons, one on top of the other. New visitors had to dig through them.</p>
        </Beat>
        <Beat as="wide" title="So I wrote a contract with the old site" show={
          <div className="pair pact">
            <div><h3>This stays</h3><ul><li>The logo, in the same corner</li><li>The navy, a little deeper</li><li>Every word customers search for</li><li>The menu in the same order</li></ul></div>
            <div><h3>This may change</h3><ul><li>A clear promise instead of a slogan</li><li>Prices move to the page of each product</li><li>One kind of card, button and icon</li><li>No pop-ups on the first screen</li></ul></div>
          </div>}>
          <p>If a change wasn’t on the right side, I didn’t make it.</p>
        </Beat>
        <Beat title="Pins on a map don’t help you choose" show={<Shot of={pic("novinhost/locations", 1440, 1019, "Server locations as a list, with filters and a short guide")} />}>
          <p>The old page showed where the servers are. The new one helps you decide: a list you can filter, and a short guide called “Which location suits me?”</p>
        </Beat>
        <Beat as="wide" title="Every product got its own front door" show={<Choose items={[
          { name: "Virtual servers", say: "One table compares all the plans, with a tab for each country. No more jumping between pages.", pic: pic("novinhost/vps", 1440, 2304, "The page for virtual servers") },
          { name: "Dedicated servers", say: "The same table, with filters for people who already know what they want.", pic: pic("novinhost/dedicated", 1440, 1559, "The page for dedicated servers") },
          { name: "Domains", say: "Here you start with a name. So the page starts with the search field.", pic: pic("novinhost/domains", 1440, 1299, "The page for domains, with a search field on top") },
          { name: "Novin Plus", say: "For loyal customers. A little gold, and the same parts as everywhere else.", pic: pic("novinhost/novinplus", 1440, 1240, "The page for Novin Plus members") },
        ]} label="Pages of the website" tall />}>
          <p>Prices moved from the home page to the page of each product, where they mean something. One set of colours, type and corners holds all the pages together.</p>
        </Beat>
        <Beat as="flip" title="The same story on a phone" show={<div className="slim"><Versus after={pic("novinhost/after-mobile", 750, 1624, "The new site on a phone")} before={pic("novinhost/before-mobile", 780, 1688, "The old site on a phone")} /></div>}>
          <p>Eleven kinds of pages, each designed twice: once for a desk and once for a thumb.</p>
          <p>On the phone, the menu is not a shorter list. It’s the same families in the same order, so an old customer still finds their way.</p>
        </Beat>
        <Beat as="wide" title="Then we opened the door to the dashboard" show={<Choose items={[
          { name: "What needs you", say: "A server that ends in three days comes before the ones that are fine.", pic: pic("novinhost/dashboard", 1440, 1604, "The customer dashboard: what needs action comes first") },
          { name: "Your services", say: "Trouble on top, everything else below it.", pic: pic("novinhost/my-services", 1440, 860, "The list of services, with the ones that need attention on top") },
          { name: "Whose turn is it?", say: "Support tickets stand in three columns: waiting for you, waiting for us, closed.", pic: pic("novinhost/tickets", 1440, 830, "Support tickets in three columns") },
          { name: "A little gold", say: "Gold is only for Novin Plus members, so it still means something.", pic: pic("novinhost/dashboard-plus", 1440, 1721, "The dashboard of a Novin Plus member, with touches of gold") },
        ]} label="Pages of the dashboard" tall />}>
          <p>The website makes a promise, and the dashboard has to keep it. It answers three questions, in this order: is something wrong, what do I have, and who is working on it?</p>
        </Beat>
        <Close title="What I would do next">
          <p>Sit with someone who has been a customer for ten years and say nothing. If they find their server without asking what happened to the site, the contract worked.</p>
        </Close>
      </>
    ),
  },

  kaaryar: {
    short: ["Clients didn’t know this kind of studio, and the old site left their questions open.","Four pages, and one question for each of them.","The new site is live, with a small design system of its own."],
    hook: "Four pages. Each one has a single job.",
    lead: "Kaaryar teaches young people from all over Iran to code and design. At Kaaryar Studio they build real products for clients, with experienced mentors. I redesigned the site that explains it.",
    facts: [{ name: "My part", is: "Product design and a small design system" }, { name: "When", is: "September 2025 to January 2026" }, { name: "Made for", is: "Website, desktop and mobile" }, { name: "Now", is: "Live" }],
    links: [{ label: "Visit studio.kaaryar.ir", href: "https://studio.kaaryar.ir/" }],
    scene: <div className="layers">{[["lofi", 5045], ["wireframe", 3483], ["home", 3722]].map(([n, h], i) => <div key={n} style={{ "--l": i } as React.CSSProperties}><Image alt={i === 2 ? "The home page of Kaaryar Studio" : ""} height={Number(h)} loading="eager" sizes="40vw" src={pic(`kaaryar/${n}`, 1280, Number(h), "").src} width={1280} /></div>)}</div>,
    body: (
      <>
        <Beat as="wide" title="Not an agency, and not a hire" show={
          <div className="pair">
            <div><h3>What clients know</h3><p>You pay an agency and wait. Or you hire someone, and look after everything yourself.</p></div>
            <div><h3>What this is</h3><p>A small team of graduates that is managed for you, with experienced people checking the work.</p></div>
          </div>}>
          <p>A new kind of offer is hard to sell in one line. I looked at how four other studios explain themselves, one of them from abroad, and then started somewhere else: with what you get.</p>
        </Beat>
        <Beat title="The old site left four questions open" show={
          <ul className="notes">{[["Who are you?", "Some of the text was unfinished, so it was hard to see how the studio works."], ["What have you made?", "There was no finished work to look at."], ["Where do I go now?", "Nothing told you what to press next."], ["And on my phone?", "Some parts fell out of place on a small screen."]].map(([t, s]) => <li key={t}><strong>{t}</strong><span>{s}</span></li>)}</ul>}>
          <p>Before I drew anything, I wrote down what a client needs before they trust you with a project: to see your work, to know how it goes, and to know what happens next.</p>
          <p>That list became the plan for the new pages.</p>
        </Beat>
        <Beat as="wide" title="The same page, three times" show={<Choose items={[
          { name: "Only boxes", say: "What do we say, and in which order? With no colour to like or dislike, people talk about the words.", pic: pic("kaaryar/lofi", 1280, 5045, "The home page as grey boxes") },
          { name: "Real sizes", say: "Every part had to answer one question a visitor has. If it didn’t, it was cut, and the page got shorter.", pic: pic("kaaryar/wireframe", 1280, 3483, "The home page with real sizes and shorter content") },
          { name: "In colour", say: "The same bones, now with the studio’s green, its people and its clients.", pic: pic("kaaryar/home", 1280, 3722, "The finished home page") },
        ]} label="Stage" look="track" tall />} />
        <Beat as="wide" title="Four pages, four answers" show={
          <ul className="four">{[["home", 3722, "Why should I care?"], ["services", 5149, "What can you do for me?"], ["about", 3201, "Can I trust you?"], ["contact", 1574, "How do we start?"]].map(([n, h, q]) => <li key={n}><h3>{q}</h3><Shot of={pic(`kaaryar/${n}`, 1280, Number(h), `The ${n} page of Kaaryar Studio`)} tall /></li>)}</ul>} />
        <Beat as="wide" title="Trust comes from small, clear answers" show={<Choose items={[
          { name: "How will it go?", say: "A team is formed, the work moves in weekly rounds, and after the first version it keeps getting better.", pic: pic("kaaryar/steps", 1280, 500, "Three steps: forming the team, weekly rounds, and carrying on") },
          { name: "Who will do it?", say: "Faces, names and what each person does. You’re not sending your idea to an empty address.", pic: pic("kaaryar/people", 1280, 500, "The people of Kaaryar Studio, with their names and roles") },
          { name: "What happens after I write?", say: "First a short call. Then a proposal with the scope and the time. The work starts only when you say yes.", pic: pic("kaaryar/answers", 1280, 500, "Questions and answers: how it starts, the cost, the time and the support") },
        ]} label="What a client wants to know" />}>
          <p>Nobody hands over a project because of a nice picture. So each worry got its own place on the page, close to the button that says “Let’s start”.</p>
        </Beat>
        <Beat title="Simple was the brief" show={<Shot as="phone" of={pic("kaaryar/home-mobile", 375, 3852, "The home page on a phone")} tall />}>
          <p>The client wanted a small, safe redesign with little room to experiment. So I put the work where the room was: in the order, and in the words.</p>
          <p>On a phone, the services stack, the projects move sideways, and the way to get in touch is never far from your thumb.</p>
          <p>Even four pages got their own small design system. The next page they add will still look like theirs.</p>
        </Beat>
        <Close title="What it’s really about">
          <p>Every project that comes in through this site is a first real job for someone. That’s a good reason to make a contact form easy.</p>
        </Close>
      </>
    ),
  },

  nanvanamak: {
    short: ["“What shall I cook today?” is a small question that comes back every day.","Help one step before the recipe: plan the week, then the shopping.","We never launched. It still made me a product designer."],
    hook: "We set the table, but we never opened the door.",
    lead: "Nan va Namak means bread and salt. It was a cooking platform that a few friends and I wanted to build ourselves. It never launched, and it made me a product designer.",
    facts: [{ name: "My part", is: "Co-founder, and one of two designers" }, { name: "When", is: "June to September 2024" }, { name: "Made for", is: "Web, tablet and mobile" }, { name: "Now", is: "It didn’t launch" }],
    links: [{ label: "See it on Dribbble", href: "https://dribbble.com/shots/26277570-Cooking-Platform-Desktop-Experience" }],
    scene: (
      <div className="sorry">
        <Shot first of={pic("nanvanamak/soon", 1440, 1024, "The page that was meant to be temporary: set the table, we’re on our way")} />
        <Image alt="Me on the floor with my laptop, chin on my hand, sad" className="sorry-me" height={1264} loading="eager" sizes="(max-width: 760px) 54vw, 28vw" src={me} width={1143} />
        <p>I’m still a little sad about this one.</p>
      </div>
    ),
    body: (
      <>
        <Beat title="“What shall I cook today?”">
          <p>It’s a small question, and it comes back every single day. You have to think of who’s at the table, what’s in the fridge, what you ate yesterday, and what nobody likes.</p>
          <p>Recipe websites answer another question: how do I cook this? We wanted to help one step earlier.</p>
        </Beat>
        <section className="recipe">
          <div className="recipe-card">
            <div><h2>You will need</h2><ul><li>A few friends</li><li>Two designers</li><li>One real question: what shall I cook today?</li><li>No client, and nobody to say no</li></ul></div>
            <div><h2>How we made it</h2><ol>
              <li>Collect recipes from anywhere, even from a link on Instagram.</li>
              <li>Plan the week around what you like, and what you can’t eat.</li>
              <li>Turn the plan into a shopping list, with “must buy” and “only if you see it”.</li>
              <li>Let one person say “I’ll buy it”, and the others relax.</li>
            </ol></div>
          </div>
        </section>
        <Beat title="People eat with their eyes" show={<Shot of={pic("nanvanamak/recipes", 1200, 1583, "The recipes page: large pictures, short names, simple filters")} tall />}>
          <p>So the pictures are large, the names are short, and the filters stay out of the way. You should get hungry first and choose second.</p>
        </Beat>
        <Beat as="wide" title="First the boxes, then the taste" show={<Versus after={pic("nanvanamak/page", 1200, 940, "The finished recipes page")} before={pic("nanvanamak/boxes", 1200, 940, "The same page as grey boxes")} names={["Boxes", "Finished"]} />}>
          <p>Every page began like this: a search, a row of kinds of food, and then the recipes. Without pictures you can’t hide a bad order. Pull the line to see the same page, before and after.</p>
        </Beat>
        <Beat title="A card has to answer before you ask" show={
          <ul className="notes">{[["How long?", "The cooking time is on the card, because dinner has a deadline."], ["Can I do this?", "So is the level: easy, or not for tonight."], ["Can I keep it?", "One press puts it in your own cookbook."], ["Who made it?", "A face next to the dish. It feels like a friend’s kitchen, not a catalogue."]].map(([t, s]) => <li key={t}><strong>{t}</strong><span>{s}</span></li>)}</ul>}>
          <p>Nobody opens ten recipes to compare them. If the card says enough, you open only one.</p>
        </Beat>
        <Beat as="wide" title="One recipe, three moments" show={
          <ol className="three">
            <li><h3>Before: do I have everything?</h3><p>The first tab is only what you need, one line for each thing.</p></li>
            <li><h3>During: what now?</h3><p>First a video, then the steps. Each step has its own picture, so you can look up for a second and still know where you are.</p></li>
            <li><h3>After: did it work?</h3><p>Stars and comments from people who cooked it, right where you finish.</p></li>
          </ol>}>
          <p>You read a recipe differently in the shop, at the stove and at the table. So we didn’t put it all on one long page. We gave each moment its own tab.</p>
        </Beat>
        <Beat title="We wanted the whole kitchen at once">
          <p>Recipes, plans, shopping lists, a magazine, even a way to become a chef. Each idea was good. Together they were too much for a few friends and one summer.</p>
          <p>Today I would start with one of them, and let people ask for the rest.</p>
        </Beat>
        <Close title="What burned, and what I kept">
          <p>We never launched, and I was sad about it. But I learned to look after a whole product and the people making it, not only its screens. That is the job I wanted from then on.</p>
        </Close>
      </>
    ),
  },
};
