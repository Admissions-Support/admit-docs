# Writing style for the Admit Knowledge Base

Read this before you write or edit any page. It applies to people and agents alike.

## Who reads this

The Knowledge Base is for staff: only the staff site links to it. But the parent pages are written for parents, so councils can send them to families as they are or copy them into their own messages. Write them to that standard.

- **Parents and carers** (through their council). A very mixed group. Many read English as an additional language, some find reading hard, most are on a phone, and some read through a translation tool or a screen reader. Write so that someone tired, on a small screen, reading in their second language, gets it first time.
- **Council staff.** Admissions officers and administrators who use Admit every day. They know the work but not every screen.
- **Nursery and partner provider staff.** They use a small part of Admit (funding requests, their nursery's details) and rarely.

Each page is for one of these groups. Say which at the top of the page if it isn't obvious from the section.

## Plain English, UK spelling

- Use UK spelling: organisation, colour, enrol, programme, licence (noun).
- Keep sentences short. Aim for under 15 words on parent pages and under 20 on staff pages. One idea per sentence.
- Use common words: "use" not "utilise", "help" not "facilitate", "start" not "commence", "about" not "regarding", "check" not "verify" (unless the screen says "verify").
- Talk to the reader as "you". Call the council "your council" on parent pages and "the council" on staff pages.
- Use the active voice: "The council checks your address", not "Your address will be checked".
- No idioms or jokes. They don't translate.
- Explain a term the first time a page uses it: "early learning and childcare (ELC)".
- Write numbers as digits ("3 choices"), dates as "19 November 2026", and times as the screen shows them.
- Use "select" for clicking or tapping. Use "tap" only for something that only happens on a phone.

## Getting help

Admit's support address is **help@admit.app**, the same one the app gives. Use it everywhere; never support@ or bugs@ (Josh, 30 November 2026).

## Words we use

Use the same word for the same thing everywhere. When the screen uses a different word, use the screen's word and explain it once.

| Use | Not |
| --- | --- |
| parent or carer, parents and carers | parent/carer, guardian, user |
| council | local authority, LA |
| nursery, or nursery or childminder | ELC setting, establishment, provider |
| partner provider | partner nursery, private provider |
| extra hours | BENH, Buy Extra Nursery Hours |
| trusted contact (parent pages). On staff pages: trusted contact, which staff screens call a trustee | delegate |
| application | ticket, form submission |
| message, conversation | ticket |
| choice (a nursery or school the parent picked) | preference, option |
| school year | academic year, session |
| two-factor authentication, then "a code" | 2FA, MFA, OTP |

The platform's glossary is the authority for domain terms: `CONTEXT.md` in admit-web and `apps/admit-service/CONTEXT.md` in admit-backend.

## On-screen labels

- Put every button, link, tab, menu and field name in **bold**, spelled and cased exactly as the screen shows it: select **Make a payment**.
- Admit's labels are in sentence case. Page titles, the sidebar and tabs are in Title Case. If you see Title Case anywhere else, check you are looking at the new version of Admit.
- Never describe a control by its colour or position alone ("the green button", "top right"). Name it.

## Shape of a page

Most pages are a task: how to do one thing. Use this order:

1. **Title:** the task, in sentence case, starting with a verb: "Book extra hours", "Change a choice's status".
2. **What it's for:** one or two sentences.
3. **Before you start:** what you need (a role or permission, a granted place, a document). Leave it out if nothing is needed.
4. **Steps:** a numbered list, one action per step. A screenshot only where it helps someone find something.
5. **What happens next:** what the person sees, who gets emailed, what changes.
6. **Rules:** the limits that apply, such as deadlines, who can do it and what can't be undone. Where the council decides, say so: "Your council decides how long you have to cancel."
7. **If something goes wrong:** the messages people actually see, in bold, and what to do.

Reference pages (statuses, settings, reports) use a short intro and then one heading per item.

Headings are in sentence case. Don't skip levels.

## Rules and behaviours

The docs must cover the rules, not only the buttons. For each rule:

- Say what happens, when, and to whom. "After the application deadline, you can't withdraw an application. Send the council a message instead."
- Say who sets it: Admit always does this, or the council chooses in **Settings**. Link to the setting's page from staff docs.
- Only write a rule you have seen in the app or read in the code. If you could only infer it, don't publish it: list it as unconfirmed (see `AGENTS.md`).

## Screenshots and videos

- Show only demo data. Never a real child, parent, address or council record, not even anonymised.
- Light theme, desktop at 1280 × 800 unless the page is about phones (390 × 844).
- Crop to the part that matters. A whole-screen shot is only for "where to find it".
- Every image has alt text that says what it shows: `![The Book extra hours list with 3 sessions chosen and a total of £24.50](./img/book-extra-hours-chosen.png)`.
- Don't rely on an image to carry an instruction. The text must work without it.
- Videos are short (under 15 seconds), silent and looped, and show one action. Text on the page still explains the steps.

## Words and habits to drop

- Em dashes. Use a full stop, comma or colon.
- Exclamation marks, "simply", "just", "easy", "please" in a routine step.
- "Click here" and bare "learn more". Link text names where it goes: "Read how to book extra hours".
- Warm-up sentences ("In this guide you'll learn…", "We're excited to…"). Start with the point.
- AI tells: "seamless", "robust", "leverage", "delve", "it's not just X, it's Y", sentences that end "…, ensuring a smooth experience", triples added for rhythm.
- Hedging stacks ("may potentially"). One qualifier at most.

## Check before you finish

1. Does the first sentence say what the page is for?
2. Would a parent reading on a phone in their second language understand each sentence first time?
3. Does every bold label match the screen exactly?
4. Is every rule one you have seen or read in the code?
5. Does every image have alt text, and is all its data made up?
6. Any em dashes, exclamation marks or banned words?
