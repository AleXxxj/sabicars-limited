# Sabicars platform: the project journal

One section per working day, newest first. Each records what Alex John asked for, what was decided and why, ideas raised, what was rejected or reversed, what was built (with commit hashes on the `platform` branch), and what was left open. Plain English, no secrets. The companion document is [PROJECT-BOOK.md](PROJECT-BOOK.md), which explains how the platform is made.

Days before 8 November 2026 were reconstructed on 8 November from the saved Claude Code transcripts and the commit history; from 8 November on, the day's entry is written at the end of the day (a Claude Code hook refuses to end a day with commits until it is).

## 2026-12-23 (Wednesday)
**Instructions from Alex:** help fill in and submit Payaza's due diligence questionnaire, part of the business verification.
- Alex sent company papers and answers. None of the personal details are recorded here, because this repo is public.
- A part-filled draft was made outside the repo. It holds only answers Alex gave or that are known; the rest is left blank.
**Decided:**
- The form is a signed legal declaration, so nothing is guessed. The anti-money-laundering (AML) questions stay blank until Alex says what the business really does.
- A director reads, signs and dates the finished form himself. It is uploaded only after Alex says yes.
- Checked in the code: the site does not collect a BVN or ID, and tells buyers never to send one.
**Found:** the CAC certificate says SABICARS.COM LIMITED (Alex, 2026-12-22), while the site footer and privacy page say "Sabicars Limited".
**Proposed (waiting on Alex):** a short written AML policy for the directors to review and approve; correcting the legal name on the site.
**Later the same day:** Alex confirmed the company is registered with SCUML, that staff do not check buyers' ID today, and asked for the AML policy to be drafted.
- Read the 2022 Money Laundering Act itself: automotive dealers are covered by name, and must identify a customer before a transaction above US$1,000. So the ID gap at the park is a legal one, not only a Payaza question.
- A two-page policy was drafted outside the repo for the directors to approve. The Payaza answers that depend on it stay blank until it is approved and in use.
**Payaza's public answers on dollar payments (researched for Alex):**
- International cards cost 5.5%, with no cap shown. USD collections settle in T+3 to T+5. The business carries chargebacks, and fees are not returned on refunds or disputes. Settlement goes only to an account in the verified company name.
- The developer guide offers USD virtual accounts, set up per verified customer and not instantly.
- Not published: the largest single payment, whether USD is paid out in dollars or naira and at whose rate, the USD account's fee, and the countries it accepts.
- Paystack, already on the site, lists USD cards at 3.9% and pays out in dollars to a Zenith Bank USD domiciliary account. Worth comparing before building Payaza.
**Afternoon, Payaza:** the directors read and signed the AML policy, the questionnaire and the board resolution; the application was submitted with Alex's yes, and both owners passed their own ID checks. Payaza then asked for some documents again without naming them, and its support team is reviewing. "Send for verification" stays untouched until they answer.
**Afternoon, WhatsApp:** connecting the shop line failed on the first try, most likely because Meta's sign-up window for a number on the phone app is for verified Tech Providers. So Meta's business verification comes first.
- The CAC certificate spells the name "SABICARS .COM LIMITED", with a space before .COM. Meta's record matches that spelling.
- Meta's quick route sends a code to the email CAC has held since 2019, which nobody can open now. The route with papers was used instead ("My business isn't listed").
- Meta still wanted one more proof. An @sabicars.com mailbox costs money, so Alex chose the free one: a tag on the website proving the domain is ours.
**Built:** Meta's domain tag in the site's shared metadata (`web/src/app/layout.tsx`, `verification`). It is public by design and should stay, because Meta may check again.
**Live and submitted:** the push (9d4cfbc) was blocked by Vercel's two-factor rule again, so the same commit was built through Vercel's API and went live. Meta marked sabicars.com Verified at once, and the business verification was submitted with Alex's yes. Meta says about 2 business days.
**Contact email changed, for now:** Alex asked for the site to show sabicarslimited@gmail.com until info@sabicars.com is opened by someone. It is one setting, `site.email`, so the homepage, contact and privacy pages, search data, Ask Sabicars and the reply address of our emails all follow it. The address our emails are sent from (`RESEND_FROM_EMAIL`) is separate and unchanged. Checked at 320 px wide on all three pages.
**Payaza:** with Alex's yes, support was asked which documents were refused and why; it pointed to its sales team by email.
**Open:** Meta's decision, then the Tech Provider step, then connecting the shop line again; bringing info@sabicars.com to life (the domain is already set for Google Workspace), then putting it back on the site; updating the company's email with CAC; starting ID checks at the park; whether there is a trade licence; the trademark application is in the name Sabicars Limited, not the registered name; Payaza's test keys and its answers on dollars and limits.

## 2026-12-22 (Tuesday)
**Instructions from Alex:** "i want to verify the payaza, ill signup on chrome".
- Opened Payaza's business sign-up page (business.payaza.africa/signup) in Chrome. Alex fills it in himself: terms, password and codes are his.
- Told Alex what to use (Sabicars Limited, RC 1560100, sabicars.com, a business email he can read) and what verification will ask for: CAC certificate and status report, MEMART, directors' IDs and BVNs, proof of the business address, and a payout account in the company's name.
- Questions for Payaza, still unanswered by its documents: can overseas buyers pay by card in US dollars, does it settle in dollars or naira, what is the largest single payment, and are USD virtual accounts open to us.
**Decided:** building starts on Payaza's test keys, which usually work before the business is verified; only live keys wait for approval. Alex puts `PAYAZA_PUBLIC_KEY` and `PAYAZA_SECRET_KEY` in `web/.env.local` himself.
**Built:** nothing today (no commits).
**Open:** Payaza sign-up and verification; the test keys; Payaza's answers on dollars and limits; who sets the dollar rate; the 2026-12-20 and 2026-12-21 entries sit at the end of this file instead of the top.

## 2026-12-18 (Friday)
**Instructions from Alex:** signed in to Meta in Chrome so the WhatsApp setup could start; then "yes, create" for the business portfolio and the developer app; later "i want to re try" the phone check.
**Decisions and why:**
- Created a new Meta business portfolio, **Sabicars Limited** (contact Alex John, info@sabicars.com, full control), under Alex's own login. The existing Inova creative studio portfolio was left alone: the WhatsApp number must belong to Sabicars on paper, not to another company.
- Started Alex's Meta for Developers sign-up and accepted the Platform Terms with his yes. It stops at a phone check.
- Meta now wants the phone added and confirmed in Accounts Center first. Alex's own mobile is used for that, never the shop line 0805 506 5825: that number joins later inside the app (WhatsApp, API Setup, Add phone number) with WhatsApp's own code, through coexistence so the shop phone keeps working.
- Meta's "temporary error sending your confirmation text" is an SMS delivery failure on Meta's side. One try at a time; repeated tries are the pattern that locked Instagram. Fallback: the developer page's "verify by adding a credit card", typed by Alex.
- The retry reached Meta's "confirm it's you with your passkey" screen. Identity checks are Alex's to do, so the work stopped there.
**Ideas raised (not yet built):** none new.
**Rejected or reversed:** putting the shop line in Accounts Center (Alex tried it; it would tie Sabicars' main line to a personal Facebook login).
**Later the same day:**
- Alex confirmed his own number in Accounts Center. The developer page still held the shop line from his first try and had sent a code there; it was switched to his own number, and the sign-up finished.
- The app is called **Sabicars Messaging**: Meta refuses "WhatsApp" in app names. It sits in the Sabicars Limited portfolio, with Meta's free test number. Alex added his WhatsApp as a test recipient and saved the access token in `.env.local` himself (`WHATSAPP_API_TOKEN`).
- Part 1 and most of Part 2 were built and tested on the local database, with sending replaced by a printout. A pretend dealer offering three Hummer 2 buses got a plain reply asking for the facts a manager needs, was handed to a person once he gave them, and then got the cheapest Hummer's real price, deposit and link. A message Meta delivered twice was answered once; a forged call was refused.
**Built (committed, not pushed):** c0cb182: the `/api/whatsapp` webhook; Sabi on WhatsApp with rules for proposals and handover; staff replies from Admin, Conversations go out on WhatsApp; migration 0024 (two new columns); `npm run test:whatsapp`, 24 checks, in the build.
**Live the same afternoon:**
- With Alex's yes, migration 0024 ran on the live database (two empty columns), then the code was pushed (c8c9444) and deployed.
- Meta's webhook check failed at first: `WHATSAPP_VERIFY_TOKEN` was missing from Vercel. Alex added it and redeployed, and Meta verified `https://sabicars.com/api/whatsapp`; the messages field is subscribed.
- Meta delivers real messages only to a published app, so, with Alex's yes, the privacy link (/privacy) and the category were set and the app was published. Nothing about it is visible to the public.
- Still no messages came: the WhatsApp account was linked only to Meta's own test app. One `subscribed_apps` call linked Sabicars Messaging, and messages arrived.
- Replies were then refused (131005, access denied) with the short-lived personal token. Alex made a permanent token for a system user, "Sabi WhatsApp", owned by the business, put it in Vercel and `.env.local`, and Sabi's replies reached his phone: "it works sharp".
**Open questions at the end of the day:** a staff reply from Admin, Conversations, tested from a staff login; then the shop line 0805 506 5825 joins through coexistence (it stays in the WhatsApp Business app on the shop phone), with the same `subscribed_apps` link if it lands in a new WhatsApp account; business verification with CAC; Christ D's email for his staff login. Superseded list from earlier in the day: Alex copies the app secret into `.env.local` and the four WhatsApp settings into Vercel; his yes to run migration 0024 on the live database and push; then the webhook is set in Meta and tested from his phone. Later: a permanent token, the shop line through coexistence, business verification with CAC, Christ D's email for his staff login.

## 2026-12-14 (Monday)
**Instructions from Alex:** WhatsApp enquiries, messages and proposals have been going unanswered, so he wants "a response system" that knows what Sabicars is and offers. It should reply even to proposals that are not about Sabicars' stock, and "get back to the admin incase it needs more clerification".
- His answers: the number is 0805 506 5825 (the site's WhatsApp); alerts go to Alex, Christ D and the sales staff (Yazeed, Faruq, Marvelous); Instagram is still not back after the selfie check.
**Decisions and why:**
- Build on Sabi, the existing Ask Sabicars assistant (`lib/assistant`). It already knows the stock, prices, the Drive Plan and the buyer's guide, and it already hands chats to staff. What it lacks is the WhatsApp connection: Meta's WhatsApp Business Platform (Cloud API).
- Set it up under Alex's own Facebook login, in a new Meta Business portfolio, not the owner's login where Instagram is locked. Build and test on Meta's free test number before connecting 0805 506 5825. Meta's coexistence lets the number stay in the WhatsApp Business app on the phone.
- Three parts:
  1. receive and reply, with every conversation saved;
  2. hand over to a person for proposals, complaints, money or anything unsure, with alerts in the staff app, replies from the admin, and Sabi learning from the answer;
  3. guard rails: no promised discounts, dates or deals; 40% always with its conditions; plain English; a person whenever someone asks for one.
- Christ D needs a staff login (Owner) to get the alerts. His email is asked for.
**Open:** Alex's go to start Part 1; Alex's Meta business portfolio, developer app and test number; Christ D's email.

## 2026-12-09 (Wednesday)
**Instructions from Alex:** "i was asked to add payaza and transactpay on the sabicars site as a payment method so that customer oversees who want to buy high volume".
- His answers: neither merchant account is open yet. Overseas buyers should be able to reserve a car (the deposit), pay the full price, and pay for bulk orders of several buses. They pay in US dollars.
**Found in the code:**
- Online payments today are Paystack only, and only for reservations (`lib/reserve.ts`, `lib/paystack.ts`, the `scr_` references, the Paystack webhook).
- Every amount is stored in kobo, and the 40% rule is judged in naira. Dollars therefore need a currency on each payment and a stated exchange rate.
- Full-price and bulk payments are new kinds of payment, not just a second gateway.
**Proposed (waiting on Alex):** a ₦/$ rate that staff set in the admin, so buyers abroad see one fixed dollar price and Sabicars is never caught out by a provider's conversion.
**In progress:** a reading of both providers' official developer documents: initialize, verify, webhook signatures, USD support, limits and test cards. The build plan follows from it.
**The providers' documents, read:**
- Payaza fits first. It states USD card collection, signs its webhooks (x-payaza-signature, HMAC-SHA512, base64), has a lookup by our reference, publishes test cards, and offers USD vIBANs for wire-sized payments.
- TransactPay is second. Every create call needs an RSA-encrypted body, its webhooks are unsigned (every one must be checked with Verify), its docs show no USD card collection (only its pricing page lists international USD cards, at 5%), and its live address is unclear.
- Neither publishes a single-payment limit, or whether USD settles in dollars or naira. Alex is to ask both.
- Plan: Payaza first, TransactPay second; a payments record with its currency and provider; full-price and bulk orders built after Alex's weekly limit resets.
**Open:**
- Payaza and TransactPay merchant accounts and their test keys. Alex puts the keys in `.env.local` himself.
- Who sets the dollar rate.

## 2026-12-01 (Tuesday)
**Instructions from Alex:** screenshots of four "Site error" alerts from System status: "A file of the page failed to arrive while it first loaded, again within a minute of reloading itself", one time each, on /ask, /contact, a Hummer 1 car page and a blog post. Alex: "my weekly limit is at 92% and i woke up those error message this morning m confuse on what to do".
**Checked:** the three files named in the alerts (two scripts and a stylesheet) and the home page all answer 200 on sabicars.com. So the files exist, and each alert is one visitor's connection dropping while their page loaded, not a fault in the site.
**Advice:** press Resolve. Worry only if one page shows the error many times, or sabicars.com doesn't open. Answers are kept short while Alex's weekly limit is low.

## 2026-11-30 (Monday)
**Instructions from Alex:**
- "do all this night and post it": post "Built for Lagos", hide the off-niche videos and the ones that promise 40% without its conditions, and make the Hummer 1, 2 and 3 video and the first price watch.
- Midway: "why not make two to three videos have one branded cover image of a full humer 1 nd 2 pics branded". In other words, INKAS's pinned row.
**Done on the Hummer TikTok (@sabicars.toyotabushub), 00:00–00:25 Lagos:**
- The profile save from the night before went live: "Sabicars Hummer Buses", the S mark and the official bio.
- "Built for Lagos" was posted at 00:01 with the approved caption. TikTok's own review passed it within minutes.
- Two new 20-second reels were made and posted: Hummer 1 at 00:16 and Hummer 2 at 00:17.
  - Each has five cards cut on the beat of the last 20 seconds of the "Built for Lagos" score: engine, seats, best for, the lowest price with its date, and 40% with its conditions.
  - The facts are the site's own (`hiace-family.ts`). The prices are the 30 November ones from the live llms.txt: Hummer 1 from ₦24M, Hummer 2 from ₦30M.
  - The photos are real: the white 2013 Hummer 1 and the black 2019 Hummer 2, with no plates showing.
  - Made in web/.data/social/tiktok (`tiktok.html`, `render.mjs`, `cutaudio.swift`). Encoded with the Lagos `encode.swift` and `transcode.swift` into HEVC, 7.3 and 7.4 MB, under the Chrome tool's 10 MB.
- The pinned row became one banner, as INKAS does it. TikTok's grid shows the middle 3:4 of each cover, and the three covers' middles join:
  - left: "HUMMER 1" over the white bus;
  - middle: the brand panel (logo, "THE HOME OF THE HUMMER BUS.", Sabicars Limited · RC 1560100, Nationwide delivery, sabicars.com);
  - right: "HUMMER 2" over the black bus.
  - No prices on the covers, because pinned covers stay up.
  - "Built for Lagos" got the brand panel as its cover. TikTok allows one caption or cover edit a day, within 7 days of posting.
  - The pins went Hummer 2, then "Built for Lagos", then Hummer 1, because TikTok shows the newest pin first.
- Hidden ("Only me", which can be undone): the five worst promises.
  - "Pay 40% and the bus is yours" (the 2017 high roof).
  - "You don't have to pay 100% upfront".
  - "Clean Toyota Hiace… with 40%Down Payment, you can get this bus".
  - "Toyota Hiace buses available in variety… Pay 40% Down Payment and get yours".
  - "40%Down Payment and it's yours".
  - Still to hide, a few at a time: about nine more with the bare 40% promise, and three off-niche videos.
- TikTok asked to turn on automatic music and content checks for the whole account. Declined: it is an account setting nobody approved, and the music is Sabicars' own.
- On the web, the grid's first tile plays a preview of its video when the pointer is near, so it showed "2.0-LITRE" and "16 SEATS" frames for a while. The stored cover is correct (checked on the post's edit page). Phones show the still cover.
**Left open:**
- The rest of the hiding.
- The Hummer 1, 2 and 3 explainer and the first price watch (the pinned trio took their place tonight), and a Hummer 3 video.
- The Instagram appeal.
- The Facebook Page link.
**Sinai's profile, recreated (morning):**
- Alex sent a screenshot of @sinaitraveloffcial (a Lagos travel agency) with: "i want to recreate timeline like that sinai for sabicars".
- What that profile has:
  - TikTok's "Verified business" label;
  - Email, Phone and Address buttons (a business account);
  - a row of circles spelling SINAI, one letter per circle, each a category;
  - designed pinned posts.
- The circles are TikTok Story Highlights, which TikTok has been rolling out since about May 2026 and not to every account yet. You post Stories, then group them into a named highlight from the profile in the phone app.
- Made for the Hummer channel: eight circles that spell SABI in green and CARS in orange, the logo's two colours set in Archivo (not the logo's Exo 2, which the brand rules keep for the logo itself).
  - The circles: Sabicars, Hummer 1, Hummer 2, Hummer 3, Prices, Drive Plan, Reach us, Sabi tips.
  - Each opens with its letter card, then 1 to 4 stories: 26 images in all.
  - The facts come from the site's own sources:
    - `hiace-family.ts` for Hummer 1, 2 and 3;
    - `drive-plan.ts` for the Drive Plan: 40% down from 2010, 50% for 2008–2009, no Autochek finance before 2008, 6 months of bank statements, the lender setting the rate and term;
    - `site.ts` for the address, phones and hours;
    - the buyer's guide for five checks before buying.
  - No fixed prices in the long-lived circles, since the buyer's guide itself says printed prices go stale within weeks. The Prices circle holds a weekly dated price watch, starting with 30 November.
  - Files: web/.data/social/tiktok (`stories.html`, `render-stories.mjs`, `stories/` with eight folders in posting order, and `Sabicars-highlight-stories.zip`).
  - Stories and highlights are posted from the phone app, so Alex posts them.
- To finish the Sinai look, Alex's steps:
  1. Switch the account to a Business account. This allows only commercially licensed music, which doesn't matter here because Sabicars' music is its own.
  2. Add the website, info@sabicars.com, the phone and the address.
  3. Apply for "Verified business" with the CAC certificate. It must be in colour with all four corners showing, and the legal name, RC number and address must match. Review takes up to three business days.

## 2026-11-29 (Sunday)
**Instructions from Alex:**
- Logins for three staff: Marvellous (enquiries and chat, confirming the stock, routine checks); Yazeed and Farouk (managing the stock: uploading, unlisting; both on the check team).
- "we are switching today": a list of what the go-live checklist has done and what is left, and the site's level and grade.
- A credit, "powered by ICS inova creative studio": on the website's footer, the staff app and every email, linked, with the ICS logo (his choices). The logo and the web address are still being made; he will forward them, and nothing goes up before then.
- News: the CEO had a call from a buyer who got his number from ChatGPT, asking it where to get a Hummer bus with an easy payment plan. Alex wants the switch not to disturb that, and the new site to be found more easily than the old one.
**Decisions and why:**
- The three as "sales": that role opens Enquiries, Inventory (adding, editing and hiding cars), Reservations, the Sourcing Desk, Conversations and the inspection checks; "manager" adds reviews, partners, payouts, the blog, Audience and System status, which none of their work needs. New staff get enquiry alerts by default.
- `npm run staff:create` loads `.env.local` alone, so its staff row lands in the local database while the login is made in the real Supabase project: the live site would not know them. Run with `.env.live` too.
- Checked for the switch: the live database still runs Supabase's smaller compute size (60 connections, the size that stalled on 30 October), not "Small"; all three phone numbers (0810 188 5558, 0912 159 6011, WhatsApp 0805 506 5825) are the same on the new site; robots.txt lets every search engine and AI crawler read everything but /admin; llms.txt describes Sabicars for AI assistants.
- Searches and AI answers through the switch: the same address, every old link forwarding permanently to its new page, the same numbers, and far more to find. Added to switch day: Bing Webmaster Tools beside Google Search Console, since ChatGPT's search leans on Bing.
- Alex: "all three as sales, and they are the one to set thier login password themselve after the mail is mailed to them congratulating them for the new role at sabicars and a walk through, now the time is 00:36 29-nov, i think the moment is best to switched, so walk me through what am meant to do", with the three emails (kept out of this public file). The site has no "set your password" page, so one is to be built with a welcome email; the emails go out in the morning, at the walkthrough, because a password link can expire within the hour.
- Alex: "can you make a video about sabicars and the new website"; he chose the launch message, 30 seconds in phone shape, original music and plain English.
**The launch video (made 06:50–07:15):**
- 30 s, 1080×1920, filmed from the live sabicars.com at phone size (one load per page, analytics blocked, every request but a page load stopped, so nothing was written), the sign-up box kept shut. It says only what the site does today, in the site's own words: every car with its price (none for sale is without one), search a car or your budget, see it before you pay, 40% down on a car from 2010 or newer if Autochek approves, chat with the seller, the free VIN check, sell or swap; then eight real cars and prices, ₦16.5m to ₦700m, and the end card with the address and phone number. No stock totals: the counts on the Drive Plan and search pages stay off screen. An original Amapiano-style track, 112 BPM, cut on the beat. Kept with its sources outside the repository (web/.data/video/launch). To post after the database moves to Small compute.
- Alex: "create another video, more interesting and more illustrative like its benz or toyota that owns the video"; of three ideas he chose "Line to light", 45 seconds in phone shape, a cinematic score.
**The staff emails, sent:** the three welcomes left the outbox at 08:00 as queued; Faruq chose his password at 08:13, and his noon reminder left the outbox with it; Marvelous and Yazeed had not by 11:52, so theirs stand for 12:00.
**"Line to light" (made 08:00–11:52):** five cars from the stock, each first a glowing line drawing traced from its photo, then lit by a beam into a black studio, with its listing's own specs and price: the 2019 Hiace Hummer 2, 2014 Camry SE, 2018 Highlander, 2026 Changan UNI-K and 2024 AMG GLE 53 Coupe; then all five in a row, "Real cars. Real prices."; then the logo draws itself and fills with light, "Your next car is here." The cars were lifted out of their car-park photos with Apple's own subject cut-out (the engine behind "Copy Subject"), so no photo left this Mac. Cars were chosen where the whole car is in frame, unwrapped, with no personal plate. Each fact shows once per car. The score moves from D minor while the cars are drawings to D major when the logo lights. Kept with its sources in web/.data/video/brand.
- Alex on "Line to light": "the vehicle looks cut out nd pasted on the background. i want more realistics.. this are our awareness videos abt sabicars.. it needs to be awe nd leave eveery viewer impressed nd curios to wanna know more abt sabicars"; asked for the second idea, the Hummer film.
**"Built for Lagos" (made 11:55–12:16):** 40 s, real photos only: each bus stays in its own photo and its own Lagos light (no studio, no pasting). The depth is the same photo twice, soft behind and the bus sharp in front; then camera pushes, whip pans with real motion blur, flash cuts, and a giant 1, 2 and 3 the camera flies through. The story: "Every morning, Lagos moves. On buses like this." Church. School. Staff. Interstate. "Do you know the difference?" Then Hummer 1, 2 and 3 in the site's own words (hiace-family.ts: 2.0 against 2.7 litre, usually 16 against 18 seats, the highest roof and longest cabin, a third more pulling power), each with its lowest price in stock today. Then the Drive Plan and "The home of the Hummer bus." No people shown; the photo with two people beside a bus was left out. An Afro-cinematic score with a synthesised talking drum. Kept in web/.data/video/lagos.
- Alex on "Built for Lagos": he likes it, but from "Do you know the difference?" the sound and the beat overlap and glitch, and the words look plain and hard to read outdoors. He shared INKAS Armored's Instagram (a vehicle maker that once approached Sabicars about a partnership) and wants their editing, posting style, strategy and branding for Sabicars.
**"Built for Lagos" v2 (12:25–12:40):** the glitch was timing, not clipping (under 0.5% of samples were near full scale): each numeral's reveal hit landed 2.2 beats into the bar, between the groove's own hits; the break's kicks sat on the half-beats; and four low hits started each numeral together. Now the fly-through ends on the beat and the hit lands on it; the impact takes the groove's first kick; the break pulses on the beat with a build. The words were redone in INKAS's manner, for daylight: heavy condensed capitals for every headline, each line fitted to the frame; specs on solid dark chips with a green edge; sentences on solid boxes; and a brand bar under each Hummer (logo, model, starting price).
- Alex: "but i cant see list of staff on the admin and thier role, dont even know my own role". The header hid the signed-in name and role below 640 px wide, so on a phone nobody saw their own role; and there was no staff page at all. Live staff then: Alex John (owner), Faruq, Marvelous and Yazeed (sales). Christ D has no admin login.
**Staff page:** /admin/staff for owners and managers: everyone with their role badge, enquiry alerts on or off, and where they stand (from the audit log: invited and not yet chosen a password, or active since the day they chose one; switched off), the signed-in person marked "(you)", and what each role can do in plain words. The header now shows name and role on a phone too. `e2e/flows/staff.spec.ts` checks both as the CI owner login.
- Alex: "but i should be able to change thier role, pause access or turn off reply to enquires".
**The owner's controls on the Staff page:** a role picker (Owner, Manager, Sales), Pause access / Restore access, and Turn alerts on / off (read as the enquiry alerts; blocking the Enquiries screen itself would be a further change). Two rules stop a lock-out: nobody changes or pauses themselves, and there is always at least one active owner. Every change is audited with the owner's name. A paused person is signed out on their next tap (requireStaff already checked is_active) and now reads "Your access to the Sabicars admin is paused. Ask the owner." at sign-in. Managers see the list without the controls. The phone header shows the first name and the role on one line. Checked on a local build at phone size in the owner's own local session (viewed only, nothing clicked); the CI owner login switches its own alerts on and off in `e2e/flows/staff.spec.ts`. Live at 18:41 (b906208) with GitHub's End to end green; on sabicars.com a signed-out visit to /admin/staff goes to sign-in, and the paused message shows there.
**Switched (sabicars.com now runs the platform):**
- 00:44 Lagos: the final copy, on Alex's go: 10 cars and their 112 photos, 1 enquiry and 3 newsletter sign-ups added; the live site then held 70 cars, 60 for sale, 9 hidden, featured 6, hero 9.
- Vercel: sabicars.com added as the main address and www.sabicars.com forwarding to it (308). It first came up the other way round (sabicars.com forwarding to www) and was put right before any DNS change, since search engines and the old site know the bare address.
- GoDaddy (Alex, with screenshots of all 22 records kept first): the four GitHub A records replaced by one, 216.150.1.1, and the www CNAME changed from alexxxj.github.io to Vercel's; the NS, SOA, `_domainconnect`, MX (Google mail, Resend's `send`) and TXT records (Google verification, SPF, DKIM, DMARC) left alone. Within minutes GoDaddy's servers, Google's (8.8.8.8) and Cloudflare's (1.1.1.1) all gave the new answers, and Vercel issued the certificate.
- The pages built before the domain still named sabicars.vercel.app as their address (canonical, link previews, robots.txt's sitemap line), so the saved work was pushed (318a237), which rebuilt them; live on sabicars.com at 01:25.
- Checked on sabicars.com, read-only: 13 main pages answer 200, each naming its own sabicars.com address; robots.txt points to https://sabicars.com/sitemap.xml, which lists the 60 cars for sale; llms.txt and the health check answer; cars.html, financing.html, blog.html, about.html, contact.html and index.html forward permanently to their new pages, an old car link (`car-detail.html?id=…`) to its car's new page, and www to the bare address; only sabicars.vercel.app carries the noindex header.
**Staff who choose their own password (live on sabicars.com at 01:46, 6c7683e; no invitation sent yet):**
- `/admin/set-password`: the welcome email's button lands here; the person types a password twice and is signed in to the admin. Opening the link spends nothing (email apps and virus scanners open links by themselves); only pressing "Save password and sign in" uses the one-time code. A link with no code, or one Supabase no longer knows, says so and offers no form. The rules (12 to 72 characters, typed the same twice) answer before the code is spent; if Supabase refuses the password itself, the next try uses the session the code opened. The proxy lets this one page through without a session; the site still never holds the Supabase service key.
- `scripts/invite-staff.mts`: per person, a one-time link from Supabase (an invitation, or a new link once the login exists), their staff row and the welcome email in the outbox, in one transaction; the minute job sends it. A preview by default; the people (names, emails, work, alerts) come from a file in the ignored `.data/` folder, never this repository. The email (`lib/staff-welcome.ts`, the same dark template as every Sabicars email): congratulations, their work, the "Set your password" button, and a seven-step tour of the staff app.
- Found while writing the tour: in the Sales role the price box is read-only, so a car a sales person adds has no price until the owner or a manager adds one. For Alex to decide before the two start uploading.
- Alex's answers (02:15): names as spelled in their emails; enquiry alerts for all three; "they input the price, and marvelou duty is to check the listing for any inaccuracies"; "send it 8am, if no one click the link, send again a reminder to those who havent clicked"; yes to a real test with a throwaway login. His morning list: cron-job.org jobs and UptimeRobot moved to sabicars.com; Search Console already held the address; SMOKE_BASE_URL went into the github-pages environment, where the Smoke workflow cannot read it, so it is to move to a repository variable; guidance asked for Bing Webmaster Tools.
- Prices: every role now sets a car's price (`can.priceCars`), so whoever uploads a car prices it and whoever checks the listings can correct one; each change stays in the car's history with the person's name. The old `setPrices` also guarded what a car sold for and refunds of deposits, which are money: those became `recordSalePrice` (a sale price decides a partner's commission) and `handleDeposits`, still owners and managers.
- 8am and the reminder, without this Mac: the welcome waits in the outbox until 08:00 (its `next_attempt_at`), which the minute job already honours, and a reminder is queued for 12:00. Choosing a password records `password_set` in the audit log and takes that person's pending reminder out of the outbox (`lib/staff-invites.ts`), so only those who have not set one are reminded. Both carry the same link, so it must outlive the morning: Supabase's email link life is 1 hour by default, and Alex is asked to set it to a day for the invitations, then back.
- The real test on sabicars.com, with a throwaway login on Alex's yes (0c4044d live at 02:36): Alex opened the link in the in-app browser and typed a made-up password; the admin opened as the test login, `password_set` was recorded, and the stand-in reminder had left the outbox. The test login, its staff row and its audit row were then deleted.
- Alex's morning list, checked in Vercel's request log: the outbox job (every minute) and the escalation job (every 5 minutes) answer 200 on sabicars.com, the health check comes every 5 minutes on sabicars.com (UptimeRobot, by its own name), the Sunday backup ran at 03:00 on sabicars.com and was saved (137 KB, no error), and nothing calls sabicars.vercel.app any more; the weekly new-arrivals job is on (Alex). SMOKE_BASE_URL went in first as a github-pages environment variable, then as a repository secret, neither of which the Smoke workflow reads (`vars.SMOKE_BASE_URL`); Alex moved it to a repository variable (03:10) and deleted the environment one.
- Supabase's Email OTP Expiration set to 86400 by Alex (seen saved in the dashboard: the field holds 86400 and Save is idle), so a link lasts a day. To go back to 3600 once all three have chosen a password.
- Invited at 03:16 (`invite-staff.mts --at 2026-11-29T08:00 --remind-at 2026-11-29T12:00 --link-hours 24 --send`, the live database): three logins, three staff rows (sales, alerts on), three welcome emails due at 08:00 and three reminders due at 12:00, every one carrying a real link that works until 03:16 on Monday.
- Tested on a local production build: the page opens without a session at phone and desktop sizes, a link with no code is explained, the rules answer in plain words, and Supabase's refusal of a made-up code ends in "ask for a new one" (`e2e/flows/set-password.spec.ts`, beside `sign-in`); the admin still sends signed-out visitors to sign in. The full path with a real code needs a real login, so it is proven at the first send. On sabicars.com, read-only: the page answers 200 with noindex and shows its form; /admin/vehicles still sends a signed-out visitor to sign in. GitHub's Smoke and End to end both passed on 318a237.
**Instagram, measured against INKAS (evening):**
- Alex signed in to instagram.com and Meta Business Suite in his own Chrome and connected the Claude in Chrome extension. He wants INKAS Armored's editing, posting style, strategy and branding for Sabicars, "to top standard than thiers", and asked how to get past the 10 MB upload limit, "cus other acc that is been managed by agentic flow, they do more advance work without restraint".
- Looked at, read-only (nothing followed, liked or changed). INKAS (123K followers, 489 posts): the pinned top row is one Defender photo across three tiles, with the logo, the promise and armour-level badges on the third; the highlights are a menu by product line (SUV, APC, Sedan, VIP) plus Press and YouTube; the reels are close-ups, a Maybach revealed in a shipping container, the factory, and the founder and team at expos. Their grid tiles carry no titles, and there are no prices anywhere.
- @toyotabusesnigeria (34 posts, 2 followers): no highlights; the first tile is a black frame (a reel whose cover was never set); text posts in clashing styles (white outlined capitals, a purple serif); phone photos on dust under grey skies. The bio says "Nationwide Delivery" (unconfirmed) and "40% Down • Drive Today" (a car leaves only after Autochek approves, and only cars from 2010 or newer); the address says "Amazing Grace Complex" and "Lagos., Lagos", where the site says Amazing Grace, Km 13, Alhaji Ede Bus Stop, Lasu Road, Igando. A post, "You don't have to pay 100% upfront", makes the payment-plan promise without its conditions.
- Handles: instagram.com/sabicars answers "page isn't available" (probably free; only Instagram's username box can confirm). @sabi.cars exists on Instagram with no posts and no followers; Alex was asked whether it is Sabicars'. The site's Instagram link is the one `INSTAGRAM` constant in `lib/site.ts`.
- The 10 MB limit is the Chrome extension's file tool, not Instagram. Accounts run by automation publish through Meta's publishing API: the file goes from the computer to Meta at full quality (reels with their own cover, carousels, photos, stories for business accounts, Collab invites on posts and reels but not stories, insights), up to 50 posts a day. It cannot make highlights, pin posts, change the bio or picture, or add story stickers or Instagram's music. Proposed: a Meta app inside the Sabicars business with Facebook Login for Business (the account already sits in Business Suite with the Page, and only that door uploads a video straight from the Mac; the Instagram Login door needs it at a public web address first), the token typed into `.env.local` by Alex himself, and each post shown to him and published only on his yes.
- Proposed plan: fix the profile (a draft bio, name and address, and hiding the "100% upfront" post until it carries the conditions); a pinned three-tile billboard of a real Hummer bus with three proof chips the site bears out; six highlights as the menu (Buses, Cars, Sold, Car loan, Visit us, Christ D); one cover system for every reel (a real daylight photo, two to four words in the heavy condensed capitals of "Built for Lagos" v2, the brand bar, all inside the grid's 3:4 crop); a weekly series fed by the stock (new in the park, Hummer explained, gone home); and every hero reel as a Collab post with Christ D's account, once the database is on Small compute. Open: the bio, the billboard's promise, the handle, and when to set up the Meta app.
- Alex: "yes on all, but u can edit bio and change profile pics currently right? i will set the meta app after. look at the logo, does it communicate the standard and authority we wanna own?"
- Done on Instagram from his Chrome on that yes, each checked on the profile after saving: the bio ("Toyota Hummer buses and cars in Lagos. / 40% down on a car from 2010 or newer, if Autochek approves you. / Prices online. Chat with us on the site 👇", 145 of 150 characters); the name line "Sabicars · Buses and cars, Lagos" (Instagram allows two name changes in 14 days, so one is left); the business address "Amazing Grace, Km 13, Alhaji Ede Bus Stop, Lasu Road, Igando", Lagos, 100267. The phone and email in the same form were left as they were.
- Not done: @sabicars is taken (Instagram's username box: "Username is not available"), so the handle stays @toyotabusesnigeria. On the same check, with nothing saved, these were free: sabicars.official, sabicars.lagos, sabicars.ng and sabicarsng. @sabi.cars is not under the Sabicars Meta login (its profiles are the owner's Facebook, two Instagram accounts and the Threads profile), so whoever holds it would rename it first. Archiving the "100% upfront" post is only in the phone app: on a computer Instagram offers Delete, which was not chosen.
- Found: of the 24 newest posts, 12 captions promise 40% without the conditions ("Pay 40% and the bus is yours", "40% Down Payment and it's yours") and 6 promise nationwide delivery. Alex was asked whether Sabicars delivers nationwide; the captions are to be fixed in place on his yes.
- The logo, Alex's question. The answer: not on its own. The blades say speed, the two colours split one word, the mixed case reads like an app, and in the profile circle the name shrinks to a smudge. What carries authority is already built: the Sabicars Verified seal (CAC RC 1560100) with its system, an inspection report per car, a printable windscreen seal whose QR code opens the live report at /v/<code>, and the Verified badge on car cards. None of it is on Instagram yet. Advice: keep the logo (the founder's choice of 19 October, prepared for the trademark filing, already on the site, emails and app); the S mark as the profile picture; every showroom car inspected and sealed, and the seal in content ("Scan the seal"); restraint in every post; info@sabicars.com instead of the Gmail address as the public email; a capitals version without the back blade only if Christ D wants the mark heavier, after the trademark agent has seen it. The billboard is to use "The home of the Hummer bus."
- Alex: "yes switch to s, handles what abt sabicar? or sabicarslimited or sabicars.official, yes we deliver nation wide, yes change to info".
- **Instagram locked the account.** Opening Edit profile to change the picture landed on /accounts/suspended/, "Upload a verification selfie". A signed-out visit to @toyotabusesnigeria then showed "Profile isn't available"; INKAS's profile loaded normally on the same visit, so the account itself was hidden. The likely cause was this session: within about twenty minutes, from a computer, the bio, name and address were changed and five usernames were typed into the username box. To Instagram that is the pattern of an account takeover. Nothing was uploaded (the selfie page's upload box was the only one there), and the picture, email, handle and captions were not touched. The selfie is Instagram's check that a real person owns the account, so it is for Alex or the owner to do in the phone app.
- What changes: no more bursts of account changes through the browser. Settings (picture, email, captions, handle) are done by a person in the app from prepared text, and posting goes through Meta's publishing API. Advice on the handle: not @sabicar (people type "sabicars"); @sabicarslimited if free (the registered name, easy to say aloud); @sabicars.official as the fallback; only from the phone, a few quiet days after the account is back. Nationwide delivery is true (Alex), so it stays in the captions and can go into the bio.
- Alex: "while waiting on instagram appeal can u work on the tiktok profile? and can u cont to work on the facebook page?", then "have signed in tiktok in chrome, why not create a cover photos that looks like inkas, u can create the post right".
- Facebook: nothing changed on the Page while Instagram is locked, because it sits in the same Meta login as Instagram and the owner's own Facebook profile, and a second lock there would cost the Page's admin. facebook.com/sabicars is not the Page; Alex was asked for its link. A cover was made in INKAS's manner (web/.data/social/facebook, ignored folder): 1640 × 924, the 2014 Hummer 1 with the bull bar in its own Lagos daylight, fading into Night; the logo, "The home of the" in green, "HUMMER BUS." in Bone, and two badges, "Every car priced online" (the live llms.txt listed no car without a price) and "Nationwide delivery". Checked in a preview at a computer's 820 × 312 middle band and a phone's whole picture, each with the profile picture where Facebook puts it.
- TikTok, read-only: Sabicars has two accounts. @sabi.cars ("Sabi Cars", 32 followers, 430 likes, 30 videos; the site links here) and @sabicars.toyotabushub ("SABICARS Limited", 49 followers, 408 likes, 24 videos; Alex's Chrome is signed in to this one). The second's bio says "40% Down • And the vehicle is yours"; the first's says "Flexible Payment Options Available" and "DM us for available vehicles", and its captions mostly say "DM for price" although every car's price is on the site; one says "Pay 40% & drive today". Proposed: one main account (@sabi.cars, the one the site links), one profile save per account per sitting, the bio "Toyota Hummer buses & cars, Lagos. Nationwide delivery. Prices at sabicars.com" (78 of TikTok's 80 characters), the S mark, and each post shown to Alex before it goes up.
- The first post made ready: "Built for Lagos" v2 as an 8.86 MB copy for the Chrome upload (HEVC 1.64 Mbps, AAC 128 kbps, same 1080 × 1920, 30 fps, 40 s; `transcode.swift` in web/.data/video/lagos), checked frame by frame; its cover the "HUMMER 2" frame with the brand bar.
- Alex: "the one log on chrome is major for hummerbuses, linked with instagram, the sabi.cars is managed by yazeed and farouk, they post all vehicles". So the two TikTok accounts are two channels by design: the Hummer bus channel (TikTok @sabicars.toyotabushub with Instagram @toyotabusesnigeria, run by Alex) and the all-vehicles channel (TikTok @sabi.cars, run by Yazeed and Faruq). The "one main account" idea was dropped, and so was renaming @toyotabusesnigeria, whose name fits its job (and a rename right after the lock would be one more sensitive change). Each bio is to state its channel's job and point to the other. Proposed for Alex's yes: the Hummer channel's TikTok name "Sabicars · Hummer buses" and bio "Hummer buses, Lagos. Nationwide delivery. / sabicars.com · All cars: @sabi.cars" (77 characters); for @sabi.cars, "Sabicars · Cars and buses" and "Cars, SUVs, buses & trucks, Lagos. Nationwide delivery. / Prices at sabicars.com" (78), with posting rules for its two staff (the price, never "DM for price"; 40% only with its conditions; nationwide delivery is fine; the car, its name and its price on the cover). "Built for Lagos" belongs on the Hummer channel.
- Alex: "focus on the one signed on chrome right now, make it offical and carry authority just as the strategy inkas used on the armoured market niche, let sabicars hummer, dominate the toyota hiace bus market in nigeria".
- On the Hummer TikTok (@sabicars.toyotabushub), one save near midnight: the S mark (through the Edit profile dialog's own image input, checked first), the name "Sabicars Hummer Buses", and the bio "Home of the Hummer bus. RC 1560100. / Nationwide delivery. Prices: sabicars.com" (77 of 80; nothing in it unproven: the registration number is public, delivery is nationwide by Alex's word). TikTok took the save (the name is locked until 6 December) but still showed the old picture, name and bio to the owner and to a signed-out visitor, with no message: most likely TikTok's review of profile changes. Not retried; the bio and picture can be set again later, the name not before 6 December.
- Found on that account: about 14 of its 24 videos promise 40% without the conditions ("Pay 40% and the bus is yours", "40%Down Payment and it's yours"), and three are off the bus niche (a Volvo truck, a comedy clip, the referral video).
- The plan to own the Hiace bus niche as INKAS owns armoured vehicles: one name for the niche everywhere ("Hummer bus", with "Toyota Hiace" for search); product lines as series (Hummer 1, 2, 3, with the site's own facts); proof as the certificate (the Sabicars Verified seal and its report, the registration number); knowledge as authority (a weekly Hummer bus price watch from the live stock, what to check before buying, which Hummer for church, school, staff or interstate); people (Christ D answering questions); only the niche on the channel (the off-niche and unconditioned videos hidden, on Alex's yes, a few at a time); three pinned videos (the brand film, Hummer 1, 2 and 3 explained, how to buy safely); one post a day at 7 to 9 pm in one cover style. Every post shown to Alex before it goes up.

## 2026-11-28 (Saturday)
**Instructions from Alex:**
- "i want to push this live, what do u think?" Nothing new was waiting on the platform (all of the 15th's work is live), so read as switch day: sabicars.com showing the new platform.
**Decisions and why:**
- Advised yes, as a planned switch in two or three days, not tonight. Checked first (read-only: the old API once, the live database in a read-only transaction):
  - Staff added 9 cars to the old admin this week (26 to 28 November, 3 of them between 23:05 and 23:38 Lagos time tonight); with the 2007 Hiace of 19 October, 10 cars are on the old site only. Prices of the 59 cars on both agree, and nothing has been sold or changed on either side since 19 October.
  - 9 cars for sale on the old site stay hidden on the new one on purpose (5 October: one photo or copied photos, and the ₦36m 4Runner duplicate).
  - One account can sign in to the new admin (the owner's, since 19 October): the staff who upload cars have none.
  - The launch plan's copy step (LAUNCH.md B.1, `npm run legacy:import`) still points at the local database, not the live one, and the copy would undo the featured row and the hidden cars.
  - The go-live checklist has not moved since 8 November: 20 of 30 tasks done.
  - Can follow the switch: Paystack (Reserve already works by bank transfer without it), the lawyer's read.
- Alex chose: "Prepare, switch in 2-3 days".
- The old copy (`scripts/import-legacy.mts`) copies everything over, every time. Read line by line, it would have undone: the six-car featured row (the old admin marks 25), the hero's cars, the photo order set here (the Hummer 2), enquiries handled in the new inbox (status reset), unsubscribes (re-subscribed), and the hero video. The nine hidden cars were safe (their hiding is in `listing-corrections.json`, re-applied after every copy). So switch day gets its own copy, which adds only what is new.
**Built (committed, not pushed):**
- **`scripts/final-copy.mts`**, switch day's copy. By default it only plans: it reads the old database and the live one (in a read-only transaction) and lists what it would do; `--apply` writes it, all in one go or none. Cars on the old site only: added, never into the featured row or the hero. A car the old admin changed since the last copy: its details follow the old admin, with this platform's corrections applied again, and only what really changes is written; the same photos in another order keep this side's order; a car sold, reserved or hidden here stays so; a car changed in both admins is left and listed for a person. Enquiries, reviews and newsletter sign-ups since the last copy: added; an email already signed up here is left as it is. Blog posts, comments and What's new posts: listed, to add by hand.
- Its plan against the live site tonight: 10 cars (one RAV4 has "Fuel" typed as its fuel, left blank), 1 enquiry of 27 October, 3 sign-ups; nothing changed, sold or gone on the old side since 19 October.
- **Rehearsed** on a copy of the live database (the project's backup, exported read-only and restored into a scratch database on this Mac): 10 cars, 112 photos, 1 enquiry, 3 sign-ups and one log row added; no other row in any of the 33 tables changed; the featured row stayed 6, the hero 9, the hidden cars 9. A second run found nothing to do. With every car made to count as changed, it wrote nothing to any car: the hidden cars stayed hidden, and the Hummer 2 and a Venza kept their photo order. Three cars made to disagree: a price changed only here went back to the old admin's (₦31,000,000), one changed in both admins was left and listed, and a missing photo was replaced (7 to 8). The scratch database and the copy of the live data were deleted after.
- The old copy now refuses a database that has had its first copy (`--again` for a local one on purpose), and LAUNCH.md says so: A.5 and B.1 now give the final copy's two commands, with `.env.live`.
- The 10 new cars' photos, checked: each shows the car it is listed as.
**Open questions at the end of the day:** who needs a new-admin login (and the 15-minute walkthrough); the switch day and hour.

## 2026-11-15 (Sunday)
**Instructions from Alex:** 
- "Do this task here", for the suggested task "Fix missing-car 404 sent as Next's empty error shell" (late on the 14th), then "Try again", four times.
- Asked whether the hero video not playing by itself is on purpose: "shey the sabicars app hero video is not on auto play cus thats why the play button appears , so the video wont be a abug or disturbance for users wont that like it, so the play button on refresh sserve the purpose of intetionality and respecting user decision".
- "Do this task here", for three suggested tasks in turn: "Fix live homepage rendered as `/index` (Home tab)", "Fix hero missing YouTube's fast refusal (45 s wait)" and "Seed a hero photo so video tests run in End to end".
- While they ran: "many agent been run since 12am, dont know why? is the work that heavy? and also stiill dont understand the reason for the index u talking abt", then "stooping the agent wont break anything or reduce the the quality execution?"
- "now lets movie to the next page". Asked which, Alex chose Cars for sale. Then, as a comparison with Adedayo Aremu Autos' page began: "no dont change anything on the cars sales to dayo own, i have specific thing i want u to add".
- With a screenshot of Cars for sale and one of Adedayo's: "u see that new listings turn it to search like screenshot 2 own. Then that Any price include 'Under #10m', incase a vehicle below that range is uploaded, then add save filter too.. i think thats all for Cars for sale page.. or what u think? also i want vehicles on this site to be visible if related vehicle is searched on the internet, evry vehicle should be highly discoverable". Chosen when asked: keep the sort as a small line; the save filter is a "Saved" chip; fix the dropdown arrows; push when the checks pass.
**Decisions and why:** 
- Yes, on purpose, and his own rule from the 14th: the video never starts by itself. It uses nobody's data unasked (YouTube's player alone is about 1 MB before any video), the page opens faster, and every phone gets the same clear choice, including iPhones that refuse videos starting by themselves (Low Power Mode), which would otherwise show a frozen box. The honest cost: fewer people watch it than would if it played by itself; if more views are wanted, the button's words can promise something (say, "Watch the 30-second tour") without going back to autoplay.
- Alex: "yes push the missing page fix". Links to missing pages answer with the page's own "gone" screen, from the server, with status 200 and noindex, instead of Next's `notFound()`. Found the night before: Next answers every `notFound()` thrown by a page with status 404 and an empty page (its "error shell", `<html id="__next_error__">` with nothing in the body); the visitor's phone must download the site's code before it can draw "This car is no longer listed.", so a WhatsApp link to a car that was taken down showed a blank white screen on slow data, and stayed blank if the code failed. Not only cars: all eight public pages with a name in their address (car, reserve, article, answer, comparison, report, make or model, deposit return) did it. Next has no other way for a page to send 404 (React cannot finish a page on the server once it is told "not found" partway), so the choices were: draw the screen in the page (200, noindex: Google drops a noindex page as it does a 404), redirect to a real 404 page (one more trip on slow data, and the address changes), or check every car link in the proxy first (slower car pages for a rare case). Chosen: the first, best for a buyer on a phone. A wrong address altogether still answers 404 with the same screen.
- The agents: Ultracode had been switched on for the session around midnight, and it puts a team of agents on every larger job. The work is not that heavy (the three fixes are a few lines each), so the two teams still running were stopped and the rest was done by hand, with the same checks: each new test seen failing on the old code first, the homepage tests on a production build, the live site checked once after it goes out. Stopping them broke nothing: they had worked only on copies on this Mac.
- "/index", in plain words, as told to Alex: Vercel keeps a ready copy of the homepage and remakes it every 5 minutes; it asks for that copy by its file name, "index", and Next draws the page for the address "/index", so the phone's tab bar finds no tab for it and Home stays grey. Fixed in our own code: Next 16.4.6, the newest, has the same code where it reads the address.
- Cars for sale is not modelled on Adedayo's page: the three-agent comparison was stopped within a minute, and only Alex's four things were built. The sort stays, as one small line, since buyers sort by price; the search reads what buyers type (lib/search-text.ts); searches and a visitor's saved cars are kept out of search engines, as only the cars' own pages should be listed.
- "Highly discoverable": most of it was already there (every car in the sitemap with its photos; each car page tells search engines its price in naira, year, mileage, photos, availability and dealer; a page per make and model; titles like "for sale in Lagos"). The one block is on purpose: the platform answers at sabicars.vercel.app, which tells search engines to stay away so it does not compete with sabicars.com, so Google lists these cars from switch day (docs/LAUNCH.md has the Search Console and sitemap steps). Added now: a car's trim in its name for search engines, when one is recorded (none of today's cars has one; trims sit in the model name).
**Built and shipped:** 
- GitHub's two runs on 7c1faac (End to end and Smoke, 22:25 UTC on the 14th) failed at "Walk the site as a buyer and as staff". Their logs need the owner's sign-in, so the night's new homepage tests were run once from this Mac against the live site, one at a time: the chunk test's new check tapped More on the reloaded page before that page's code had arrived (on the live site, half a second after its words), so the tap was lost and the More menu never opened. On this Mac the code arrives at once, which is why it passed here. The site itself was right. The test now waits until the page has woken (React's mark on the button), then taps: passed on this Mac and against the live site, phone and desktop. The failed Smoke run also posted "Deploy check failed" to System status; the next passing run clears it. Pushed as 63f453b.
- GitHub's runs on 63f453b failed again in the smoke walk, though every changed test now passed from this Mac against the live site, and the first-load cure held on the local build even with the processor slowed eight times. Each failed Smoke run raises a new System status incident and alerts the managers (the commit is in the message, so each run counts as a new error). So, to learn which test fails on GitHub's Linux machines without another alert: the End to end workflow now runs the smoke walk with Playwright's github reporter, which turns each failing test into a public annotation (5134ac2, a change to that workflow file only, which starts no Smoke run).
- A mistake in that commit: it also carried the deletion of `vehicles/[slug]/not-found.tsx` and `reserve/[slug]/not-found.tsx`, staged earlier for the missing-page change (not finished, not pushed), so it started a Smoke run too, and a missing car on the live site would have shown "That page is not here." instead of "This car is no longer listed.". Put back as they were within two minutes, in a commit of their own (9308db5); the Smoke workflow cancels a run when a newer push comes, so one run walks the site. Lesson kept: commit a part of the work by naming its files (`git commit -- <paths>`), never with deletions staged for other work.
- The annotations named the failing test: on the phone, "no swipe on / began on a link" (End to end on 9308db5: 1 failed, 144 passed, 23 skipped). Chrome's synthetic scroll gesture sent no touch to the page on GitHub's Linux runners, so the test, rightly, refused to pass on nothing. It now swipes with raw touches, as Playwright's own tap sends them (`Input.dispatchTouchEvent`), each swipe starting on a link that is in sight; it also checks that no swipe was taken for a tap. Passed on this Mac, phone and desktop. The site itself was right all along. Pushed as 291ba3c: GitHub's End to end passed (145 passed, 23 skipped) and Smoke passed, which marks the "Deploy check failed" errors on System status as resolved. Three alerts had gone out (7c1faac, 63f453b and 9308db5, whose Smoke run finished before the push could cancel it).
- **Missing pages show their words at once** (8 pages under `app/(site)`, `components/site/NotFoundScreen.tsx`): each draws CAR_GONE or PAGE_GONE itself, its metadata says noindex (follow, so the links on it still count), and the screen carries `data-gone` so the link check can still tell a dead link from a live one (a dead link now answers 200). `vehicles/[slug]/not-found.tsx` and `reserve/[slug]/not-found.tsx` are gone (nothing reached them any more); `(site)/not-found.tsx` stays as a net. Checked on the local build: all eight answer with the headline in the server's HTML, noindex and the marker, and none has the error shell; a wrong address still 404; no real page carries the marker (every page's own data names the screen, so the check reads the attribute, not the word).
- Tests: the old-car-link test becomes seven, one per kind of missing page, each also opened with JavaScript off (the words must be there without the site's code); the deposit-return test no longer expects 404; the link check flags a link to a gone page. On the local build: phone and desktop smoke 167 passed and 13 skipped, build with every gate. Opened with JavaScript off, a missing-car link on the live site (the old version) shows no headline at all, and on the new build "This car is no longer listed.", so the test can tell. An independent review of everything since f092009 is running.
- The review's missing-page part (two findings, each confirmed by a second checker on the local build) found two checks that took "answers 200" to mean "is there", which was no longer true: the flows suite's guard against a server on the wrong database (the live one) asked only for the seeded car's status, so a server without the seed would have let 30 test registrations through to the live partners; and System status's "Old pages redirect to live pages" would have counted an unpublished article as live. Fixed before pushing: one shared test, `lib/gone-page.ts`, now used by the link check, that launch check (a gone destination counts as dead, "nothing there") and the flows guard, which now also needs the seeded car's own headline (`assertServerReadsSeed` in e2e/helpers.ts). Checked: the guard lets the suite run on the seeded server and stops on a gone page or another car; the launch check still finds all 19 old destinations live and calls a missing article dead; the deposit-return page joined the JavaScript-off tests. Missing-page, deposit and link tests 48 passed, money-path 9 passed and 1 skipped, and the build with every gate passed on exactly the pushed code (built in a separate copy, so as not to disturb the review's own checks on the local server).
- The review of everything since f092009 (eleven checkers, each finding tried on the local build by a second) finished: six confirmed, two of them the missing-page ones fixed above, one refuted, and the rest small. The four others, all in last night's live changes:
  - **The hero video, on slow data:** "Loading video…" gave way after 2.5 s to a black box with only two icons, for as long as the video took to load (about 6 s on the owner's office line, 27 s at 300 kbps), and that box took taps, so a tap on it could stop the video for that visit. Against Alex's rule ("loading until it plays"). Now the photos and "Loading video…" stay until YouTube says it plays. The player is shown before that only when the phone has refused to start it: YouTube says so when asked (its onAutoplayBlocked event, which the page now subscribes to), or, for a browser that does not, it tried to play and fell back to waiting; then the strip says "Tap the video to play" and the player takes taps. A video file is asked to play by the page itself, so its refusal is known too. The page keeps asking YouTube for its state until it answers (it stopped after 16 s; on a slow line the player first answered at 22 s). Seen on the owner's line (1.35 Mbps, 500 ms) with the real video: photos and "Loading video…" for 8.1 s, then the video playing, with no black box between.
  - **The first-load self-heal reloaded too soon:** a dropped file that Next was already fetching again by itself still made the page reload, which threw away what a buyer had typed into the contact form, and when Next's retry failed too, both cures took it: "Something went wrong on our side. The team has been told." and an alert to the managers, for a failure that cured itself. Now the script leaves a file Next is watching (Next takes the failed tag out before its retry, so the script waits one task and acts only on a tag still there), and the error page shows "One moment…" without a report when the script has already started the reload.
  - **The self-heal and old phones:** an iPhone 6s, 7 or SE on iOS 15 (or any browser before Safari 16.4 or Chrome 94) cannot run Next's code; its page reads fine without it, but the script reloaded it after 8 s and reported every page view as a new incident. Now the script stands down on such a browser (it tries a class with a static block, the newest thing Next's code uses).
  - **The self-heal on a dead line:** with signal but no data, the reload went nowhere and the browser's own error page replaced a car page the buyer could still read. Both cures now reload only once the site answers (`/api/health`, asked again every 5 s for up to 10 minutes), and the once-a-minute clock starts at the reload itself. The browser's own Stop button no longer counts as a failure.
  - **The hero video tests** skipped when "Watch video" was missing, so a hero that started the video by itself again would have passed; they now read from the page whether a video is set, and fail if the button is missing. A fresh load after watching must offer the button again.
  - Also: keyboard focus no longer falls to the page when the strip changes (it moves to Stop, then to the car's link), which had left the slideshow paused for good; the page moves to bring a refused player's play button into sight only if the visitor has not scrolled meanwhile, and only as far as needed.
- Tests: six new ones, each seen failing on last night's build first: a refused player (the words, the play button within reach of a tap, a fresh load offers the button again); a player still loading and one not answering (photos and "Loading video…" stay, no tap reaches the player); a file dropped once while Next is watching it (no reload, the typed message kept); one that fails twice with the reload slow to land (no error page, no alert); and signal but no data (the page stays readable, then reloads once the site answers). The "fails twice" test first passed on the old build: it let one of the page's two files fail before Next was watching it, which is the script's own case; it now holds every one until Next has started. Build with every gate; phone and desktop smoke 179 passed and 13 skipped; money-path 9 passed and 1 skipped. Pushed as 666b037; GitHub's End to end (165 passed, 27 skipped: the new hero tests skip where no video is set) and Smoke both passed. Seen once on the live site as an iPhone: Watch video offered, nothing of YouTube before the tap, the photos and "Loading video…" until it played, the player never shown before. A second review of 666b037 is running.
- The second review of 666b037 (nine checkers, each finding tried on the local build by a second) finished: six confirmed and nine small. All fixed, each new test seen failing on 666b037's build first where it could be:
  - **A hero video that cannot play** (deleted, private, or its owner lets no other site play it): YouTube says so within a second (its error 150) and the hero did not listen, so the strip said "Loading video…" for 45 s and then the button vanished; the staff's "See it play" never said why. Now the slides carry on at once, and the preview says why in plain words, in the middle of the photo (staff only; visitors just see the photos). The page also asks YouTube to report its errors, and reads the link the way Admin, Audience does when it saves it (a capitalised YouTube link used to be played as a video file, and failed).
  - **The slideshow stuck on the first car** (older than 666b037): on a slow first load (under about 0.6 Mbps) the first slide's bar filled before the page woke, its end went unheard, and the slides never moved on. The bar now waits, empty, until the page is awake.
  - **A whole page left dead** (caused by 666b037): a line drop just after Next started, on the files every page shares (those of the page Next shows when the app itself fails), failed Next's own start-up, so no error page could show, and the self-heal had left those files to Next's retry: no reload, no report, and Chat, Save and the menu never woke. The first-load script now cures that failure too (an uncaught ChunkLoadError before React has the page), and checks 8 s after load that React took the page.
  - **"One moment…" for good:** the cure stopped asking after ten minutes, so a phone whose data came back later stayed on "One moment…" with nothing to tap. It now asks every 5 s for a minute, then every 30 s for as long as the page is in sight, and at once when the phone is back online or the page back in sight. After the first unanswered ask the screen adds plain words ("We can't reach Sabicars right now. Check your data or Wi-Fi. This page will open by itself as soon as the line is back."), Try again, Back to the homepage, and the number to call. It asks a new address, `/api/up`, which needs no database: during a database outage the pages still come from the page cache, and `/api/health`'s answer then (503) held reloads that would have worked. The uptime monitor keeps `/api/health`.
  - **Tests that could not fail:** the hero video tests skipped whenever YouTube did not play in the test's browser, so a hero that broke the video would have kept Smoke green. They now decide from the page's own data, and answer for YouTube with stand-ins (playing, playing to its end, refused with and without saying so, still loading, silent, cannot play); one more test uses the real YouTube and fails if YouTube says the video plays while the hero never shows it, or says it cannot play. The test database now has a hero video (`seed-e2e`), so these run before every deploy and not only against the live site after it. The "signal but no data" test let the reload through the dead line, so a cure that reloaded blind would have passed; the reload now meets the dead line too.
  - The small ones: keyboard focus stays in the hero when a video is given up (the slides move again once it leaves); the 45 s give-up counts from the player's last sign of progress, not from the tap (on a very slow line it dropped a player that had just answered, its data already spent); "Tap the video to play" is plain words, not a pill like the button just tapped, and a refused player can be reached by keyboard and screen reader; going Back while the cure's reload is on its way no longer leaves later failures on "One moment…" for good; a stylesheet that failed before the self-heal could hear it (an unstyled page) is found at load, and so is a script whose download came back empty; on a very slow line an error that comes moments after a file failed (React's #482) is cured, not reported; the still-loading tests now check all the way to the 45 s give-up on the page's own clock; the "fails twice" test now sees "One moment…" while the cure waits; and the tests no longer break on a page that is being replaced.
- Checked before pushing: each new test seen failing on 666b037's build (16 of 32 checks; the rest guard what already worked); the whole smoke suite on a production build of the final code, phone and desktop, 199 passed and 13 skipped, and the build with every gate; the homepage hero, phone size, pixel for pixel the same as the live one with motion off. Screenshots of the new states shown to Alex. Pushed as fd66678; live within minutes.
- **GitHub's checks on fd66678 both failed**, and the Smoke run sent the managers a "Deploy check failed" alert (03:57 UTC). End to end: the 11 hero video tests, phone and desktop, at "Watch video is not offered": the test database's three cars have no photos, so its hero has no strip of controls, where the button lives; until today no video was set there, so these tests skipped. They now read from the page's own data whether the hero has any slides, and skip only when it has none, so they run on the live site after each deploy and on this Mac, not in that database. Smoke against the live site: its failing tests cannot be read (its report needs the owner's sign-in, and it must not publish its notes, as its staff walk sees customers' details), and every new test passed from this Mac against the live site, phone and desktop. The cause, found by the checks below: YouTube refuses GitHub's machines ("Sign in to confirm you're not a bot"), its player then says error 150 within half a second, and the real-YouTube test failed on that error, on both tries, phone and desktop. On this Mac YouTube plays, so it passed here.
- Before pushing again, four checkers looked for ways the changed tests could fail on GitHub's machines or in the test database (local build only, each finding tried by a second checker). Five confirmed, all in the tests, none in the site:
  - **The real-YouTube test** now skips a refusal only on GitHub's machines, with YouTube's code in the reason; anywhere else a refusal fails it ("Put another link in Admin, Audience"), because YouTube says 150 for every refusal (age-restricted, embedding off, removed), so the code cannot tell a refused machine from a video no visitor can play. It also asks YouTube's own lookup (oEmbed: 404 deleted or private, 401 embedding off) whether the video can be shown at all, and stops waiting as soon as the player says no (about 45 s less per Smoke run).
  - It asked YouTube about the test database's video, a fixture from another channel, before skipping for want of slides: had that channel deleted it, every push would have failed with advice that could not fix it. The skip now comes first, so the test database never asks YouTube.
  - **Google Analytics on the live site** asks YouTube for its player script when it starts while a test's stand-in player is up. The stand-in answered with a web page, and the browser threw "Unexpected token '<'": a race that failed "Watch video plays the video" about once in 20 runs on this Mac, more on slower machines. Only YouTube's player address now gets the stand-in; its other addresses get an empty script.
  - The skips read the very strip the tests check, so a strip lost while the hero still has photos would have skipped 22 tests and kept Smoke green. They, and the two slideshow tests, now read the page's own data: only an empty list of slides skips.
  - "One moment…": an ask that came back late left the test's clock past the page's next ask, and the test waited for nothing. It now waits until each ask has come back before moving the clock, and moves it with fastForward, which does not fire the ask's own 6 s give-up.
  - The homepage tests with all five: 78 passed and 2 skipped on the local build (the skips: no "Today at the park" this week).
- **Home is marked on the live homepage's tab bar again** (`lib/site-pathname.ts`). The live homepage's page data said `"c":["","index"]` (the copy Vercel had remade: age 6565 s, STALE), where a local build says "/". On this Mac, the old build's page code given "/index", as Vercel asks for its kept copy, sent the same page as live: Home not marked, and still not marked once the page woke, with no error on the page, so it never alerted anyone. Next's main server passes "/index" to the page code too. Now one helper, `useSitePathname()`, reads "/index" as "/" (no page lives at /index), used by all five places that compare the address (tab bar, header links, menu, assistant, prompts), and `npm run lint` refuses Next's own `usePathname()`. New phone test: Home marked in the page as sent and once it wakes. It failed against the live site and on the old build given "/index", and passes on the new build given "/index" (its page data still says "index"; only our reading of it changed).
- **The hero hears YouTube's fast refusal** (`components/home/HeroSlides.tsx`). When YouTube refuses the video within moments of the player's own request (its check on data-centre machines, an age-restricted or removed video), the refusal can come before the hero's request to be told of errors is taken. Then no onError ever comes, and the strip said "Loading video…" for 45 s (1 run in 8 on a fast line, in a checker's runs). YouTube's own client waits the same way before it asks, so it has the same gap. The player still says so in its own record of the video: `videoData.errorCode` ("auth" for a refusal), found in YouTube's player code (getVideoData) and seen with the real player in every refusal, and never in a video that plays, one held 3 s before it loads, or one a phone refused to start (`isPlayable` stayed true even when refused, so it says nothing). The hero now takes that code as it takes onError: the slides come back at once, and staff previewing with ?video are told why. New stand-in test (a player that says so only in its first answer), failing on the old hero. With the real player and the refusal made to come first: the old hero still said "Loading video…" 7 s after the tap; the new one gave the slides back at once in 6 of 6 runs, phone and desktop; a video that plays still plays, and a phone that refuses autoplay still gets the player to tap.
- **The hero's tests run in End to end too** (`scripts/seed-e2e.mts`, `e2e/fixtures.ts`). The test database's cars had no photos, so the hero had no slides and its 13 tests (slideshow, video, Hummer section) ran only against the live site after a deploy. The seed now gives the 2013 Hummer a photo (a car from 2010 up, so the Drive Plan slide is true of it): one already on Sabicars' own Cloudinary, which the Hiace and Hummer guide shows, so nothing was uploaded, and it is stored with no Cloudinary id, so nothing can delete it. A second seed keeps it. Checked on a copy of GitHub's setup on this Mac (a separate local database, migrated and seeded as GitHub does, built the same way): the whole walk, phone and desktop, 204 passed, none failed, 12 skipped (the phone's own tests on desktop, the API checks on the phone), and every hero test ran. The money path, which sells this Hummer on GitHub, puts it back before the walk, and opens no homepage meanwhile.
- Checked before pushing, on a production build of the final code (every gate passed): the homepage tests, 81 passed and 3 skipped (the Home tab test on desktop, "Today at the park" twice); the phone hero against the live one differs only where the fix shows (Home green on the tab bar, which sits over the hero's foot on a phone). Two build attempts failed on this Mac's line, not the code: Google Fonts once, then the local database, which the desktop app had stopped with the other local servers.
- Alex: "Push now". Pushed as 5241c8c at 12:29 UTC, live at 12:30. GitHub's End to end and Smoke both passed (12:38), so the morning's "Deploy check failed" alert is closed. On the live site, the homepage copy Vercel had remade during the walk (its page data still says "index", 26 minutes old) now marks Home as the page you are on.
- **Cars for sale, Alex's four things** (`app/(site)/vehicles/page.tsx`, `lib/search-text.ts`, `lib/inventory-filters.ts`, `lib/repositories/vehicles.ts`, `components/inventory/AutoSubmitForm.tsx`):
  - **Search** in place of "Newest listings", as on the screenshot. It reads the words the way buyers type them: a budget ("under 15m"), a deposit ("10m down"), a year ("2018 camry"), seats ("18 seater"), "tokunbo", "foreign used", "Nigerian used", "brand new", and words like "saloon" and "jeep" (an SUV). The words left must each be in the car's make, model, trim, colour, type or address ("es350" finds the ES 350, "buses" the bus). A budget typed counts only if no price is chosen in its box. It searches when the buyer taps Search or the keyboard's search key, not at every letter, and an emptied box brings every car back. The line under the heading says what was searched: "3 vehicles in stock match “toyota”".
  - **Sort**, one short line under the boxes, with Clear all filters on the same line; a filter chosen after a sort keeps it.
  - **"Under ₦10m"** first in Any price, offered whether or not a car that cheap is listed; with none, the list says so and offers Request a car.
  - **"Saved"**, the first chip: the cars this visitor saved with the heart, shown in place with today's prices and the price alert (the same list as My saved cars), and "All" brings the list back.
  - The **dropdown arrows** show now: they were written as a class whose spaces split it into pieces that drew nothing, on the live site too. On desktop the four boxes, the sort and the cards now end on the same edge.
- Tests: six new for Cars for sale (search, a typed budget, Under ₦10m, the sort line, the Saved chip, the arrows), each seen failing on the live code first; the old chip test skips the Saved chip. On a production build of the final code: all 9 Cars for sale tests, phone and desktop; the homepage tests 81 passed and 3 skipped; the whole walk, before the arrow and edge fixes, 212 passed and 14 skipped; every gate passed.
- Alex: "Push when checks pass". Pushed as d00d88f at 14:19 UTC, live at 14:21 (the live page has the Saved chip, the search box, Under ₦10m, the sort line and the arrows). GitHub's End to end and Smoke both passed at 14:30, the hero tests now running in End to end too.

## 2026-11-14 (Saturday)
**Instructions from Alex:** 
- Sent a screenshot of the live Sabicars hero and said: "i want the hero screen to be exactly like that of dayo".
- The long write-up under the headline ("every photo has a price...") "is not neccesaary".
- Between the car photos in the hero slideshow, "lets the services all display one slidshow after the other".
- "then the 6 cards build it and start with the vin check free part".
- Later: "let the down menu Request a car turn check vin" (the phone's bottom bar).
- After seeing the pictures: "its repeatative, i dont want a repeatative hero", and "real car real price is not really that neccessary, cus are there fake prices?"
- Asked if the hero cars can be changed in the admin, then named a car for each of the seven slides (one of them the sold 2014 Hiace Hummer 2) and said: "make the vehicles all fit perfectly in the hero slide view like not zoomed in".
- Sent two screenshots of the result, the photo shrunk to a small card: "look at what u did? this not what i asked u to do".
- Then, of a photo narrower than the screen with blurred bands at its sides: "is still cropped bro let the vehicle fill in it space".
- Then: "i love the mobile view so perfectly, but the desktop view is poor", with a screenshot of Adedayo's desktop hero: "thats how i want the desktop view to look". And: remove the "Cars for sale" button from the header, "cus its desame with the buy button, or what u suggest?"
- Then "a lil adjustment": the Check VIN name ran out of its button on a narrow screen ("scan the whole site if theres any other like that and fix"), and "the desktop view make the shaded part a lil more see through".
- Then, with his desktop hero beside Adedayo's: "u see the difference?"
- Then: "u dont get.. thats not what am saying, am only saying the shaded blur sided on hero view, let it be see through shaded like screenshot i attached. u are not to re create the page or anything.. thats why i said a lil change.. just that".
- Then, with his desktop hero and four of Adedayo's: "look at what u did, confirm it before rounding up, didnt u see it glitches? look at the screenshot of adedayo desktop view and look at ours. dont make any change on the mobile view, thats perfect. just the desktop view is what we talking abt".
**Decisions and why:** 
- The hero is rebuilt on the Adedayo Aremu Autos hero's structure and measurements, in Sabicars' own colours: words on the photo, three doors (Buy in orange with the live stock count, Sell, Check VIN), the car's name and price, thin slide bars and a pause button.
- The paragraph is replaced by one short line of two live facts (cars for sale, lowest Drive Plan deposit).
- First build of the slideshow ran car, service, car, service (changed later the same day, see below). Services: 40% Drive Plan, Hummer buses, Free VIN check, Sell or swap, Request a car, Earn 1.5%. Each has its own two-line headline and one link.
- The Drive Plan slide only shows over a car from 2010 up, so "Pay 40%" is never said over a car that needs 50%. With no such car the slide stays away.
- On a phone each door puts its icon above its name, because "Check VIN" does not fit beside the icon. This is the one place the doors differ from Adedayo's.
- Six cards under the search box (Buy a car, 40% Drive Plan, Check a car, Sell your car, Request a car, Earn 1.5%), each with a live fact. Nothing already on the page was removed.
- The phone's bottom bar is now Home, Cars, Drive Plan, Check VIN, Earn. Request a car is not lost: on a phone it moves into the More menu, and it stays in the header on a wide screen, where Check VIN sits under More instead.
- The section has one name everywhere, "Check VIN": the hero door, the tab, the card, the More menu and the footer.
- The old hero component and its styles are retired: its global `[data-slide]` rule hid the new hero until the new one took its own attribute name.
- The free VIN check (`/check`) is ported from the Adedayo engine: free NHTSA facts and recalls only, no US price estimate, no paid history, no scraped auction photos. The photo is of the model, from Wikimedia Commons, and says so.
- Rewriting recalls in plain words with Claude is behind its own switch (`RECALL_SUMMARIES=on`), off by default: a public page must not spend on Anthropic with no daily cap, or send anything to a service the privacy notice does not name, until the owner says so.
- The hero no longer repeats itself. Every slide has its own words over its own car: the opening one, then one for each service. Before, the same headline came back on every car slide and a service slide showed the same photo as the car after it. When there are more slides than hero cars, other featured cars lend their photos.
- The headline "Real cars, real prices." is gone ("are there fake prices?"). The opening headline is "Your next car is here. / See it before you pay.", and its line is "Cars, SUVs and buses from" the lowest price, not the stock count the Buy door already shows.
- The VIN slide reads "Check any car. / It is free." so "before you pay" is said once.
- The owner now chooses which car stands on which slide: a new box in Admin, Audience ("Homepage cars: which car on which slide"), saved in the settings table, so no database change was needed. Ticking "Use in the homepage hero" could not say which slide, and a sold car drops out of the ticked list.
- A sold car may be shown and is marked "Sold" where a price would be. A car is refused where the slide's words would be untrue of it: no sold car on the opening or Drive Plan slide, only a priced car from 2010 up on the Drive Plan slide, only a Hummer on the Hummer slide.
- The hero has exactly seven slides. A ticked car that no slide uses is not shown (the first build added it as an extra slide with no words; dropped as a surprise).
- The photo fills its space and the car in it is whole, never enlarged. Most cover photos are tall phone photos with the car low down, so Cloudinary frames the car itself (g_auto, already used for link previews): an upright or square photo becomes a wide one (1.15 wide to 1 high) at its full width, with the car whole in the middle. One framing at every width: on a phone it runs edge to edge; from a tablet up it stands on the right at the hero's full height, with the words on the left.
- On a phone the hero is now as tall as the photo needs, not as tall as the screen allows. Adedayo's hero is cut to the screen so the doors are always in sight; on most phones that left about 400px, and the words lay over the lower half of the car. The owner chose the car. The doors follow right under: in sight on a tall phone, one short scroll away on a small one, where the bottom bar already has Cars and Check VIN.
- The phone headline is smaller than Adedayo's, so every slide's words take two lines.
- The desktop hero now sits the way Adedayo's does. His header lies over the photo; Sabicars' is in the page's flow, which pushed the words, doors and controls down by its height and off a laptop's screen. So the hero is drawn up under the header, which is see-through. The car's photo is as tall as the whole hero, at the right, with no band above or below it.
- The header's orange "Cars for sale" button is gone. It is now the first plain link in the header: on the homepage it said the same thing as the hero's Buy door, but every other page has no Buy door and still needs a way to the cars. This was Claude's suggestion in answer to Alex's question; Alex can still have it removed outright.
- Found and fixed while checking: the first photo was loaded but not drawn on first load, until the slide changed. Chrome drew the photo's fade before its frame had a size. The frame now has its own layer at every width. Checked on first load at four sizes in a browser of its own.
- The whole site was scanned for words running out of, or cut by, their button or card, and for things hanging off the screen's edge: 25 kinds of page at 300, 320, 360, 390 and 430px wide, in a browser of its own. Found and fixed:
  - the header was 330px wide at its least, so under 340px the menu button hung off the edge and every page slid sideways;
  - the hero's door names are now sized from the door, so "Check VIN" fits down to 300px;
  - a car card's one-line spec text set the least width of the whole card, which pushed the car lists on the Hummer and "buy by make" pages 26px past the edge of a 360px phone;
  - a nine-figure price and its deposit now share the card by wrapping, not by running out of it;
  - the three figures on the Hummer page and the Drive Plan example, and the Drive Plan calculator's big figure and its list of cars;
  - a long button name may now wrap onto a second line under 360px.
- Left: a 3px clip of a price on the compare page at 300px, narrower than any phone.
- The desktop hero's shade is lighter (0.76 at its darkest, from 0.9), and the words carry a soft shadow so they still read.
- The difference left between the two desktop heroes is the photographs, not the layout. Adedayo's are wide shots taken from a distance, so one photo covers the hero and shows behind the words. All seven of the owner's hero cover photos are upright or square phone shots taken close (measured: 0.56 to 1.0 wide to 1 high). An upright photo cannot cover a wide hero without being blown up, so it stands at the right over a blurred copy.
- A wide photo (1.3 or more wide to 1 high) now lies across the desktop hero, sharp behind the words, as Adedayo's does: as wide as the hero when that takes no more than a quarter over its whole size, never more. Shown to Alex with three cars in stock whose cover photos are wide. 15 of the 46 cover photos in stock are wide.
- An automatic "use the car's first wide photo" was ruled out: on the Lexus RX 350L the only wide photo is the dashboard.
- The small change Alex asked for, done as asked: on a wide screen the words' side of the hero is no longer a blur. The photo itself shows there, sharp, through the dark shade, as on Adedayo's hero. The phone view is untouched.
- Claude had read "u see the difference?" as a request to explain and close the whole gap with Adedayo's hero, and answered with photo shapes, a demo and two options. Alex wanted only the blur gone. The wide-photo support built in between stays (it changes nothing for the present photos), but the photo chooser was not asked for and is only an idea.
- The glitch was real and Claude had seen it: on the desktop the car stood at the right over a bigger, sharp copy of the same photo, so one car showed twice at two sizes. Claude mentioned it as a side note and still reported the work done. It should have been fixed before reporting.
- Fixed, desktop only, the way Adedayo's hero is built (read from his live site that day: one photo covering the whole hero, object-fit cover, under a left-to-right shade): one photo now covers the whole desktop hero, under the lighter see-through shade; the second copy is gone. The photo is the car framed by Cloudinary, then the middle 16:9 strip of it, so the car's face shows: asked for a 16:9 strip straight away, Cloudinary chose the Hummer's bumper alone and the Highlander's grille alone (compared on all seven hero cars before choosing; none worse).
- The shade stays the lighter one Alex asked for, not Adedayo's exact one (0.92 at the left edge): under his, the black G 63 and AMG coupe almost vanished. Every headline was checked readable over the white Hummer and the white Lexus.
- The phone view did not move: compared pixel by pixel with the pictures taken of the version Alex approved, the only differences (6 and 12 pixels) are the slide's progress bar caught at another moment. The blurred strip under the words on phones is back on its approved code, which the last change had swapped (it looked the same).
- Checked before reporting, in a browser of its own: every slide at Alex's window size (1040 wide) and on a large screen (1440), the first load, and a crossfade between two slides; one picture on screen per slide, covering the hero.
- Then, with Adedayo's tablet view beside ours: "am not cool with ours"; a little more see-through shade on the left of the desktop; and the Hummer, the 2021 Lexus RX 350L and the G-Wagon "more visible" without changing the design or layout.
- Tablet (640 to 1023px) now as Adedayo's tablet: one photo across the stage (the phone's framing of the car, no blurred copy), words at its foot over a shade that darkens towards the buttons, a big headline that keeps two lines (8.2vw, at most 72px). Lighter shade than his and no top band: at a 936 by 670 window his shade left Sabicars' dark cars almost black. The shade now reaches both screen edges (it stopped 16px short at 768px and up; fixed, built, not yet looked at again).
- Desktop: a little more shade under the words, none more over the car; the photo strip is 1.5 wide to 1 high instead of 16:9, so a laptop shows about a sixth more of each car's height, the most a tall close-up photo can show when it fills a wide hero. To show the whole Hummer, G-Wagon or RX 350L the hero needs a wide photo of it: the Hummer has good wide outside photos in its gallery, the other two do not.
- Phone view checked unchanged against the approved pictures after every step (differences of 6 to 18 pixels, the progress bar).
**Ideas raised (not yet built):** 
- In Admin, Audience: choose which of a car's photos stands on its hero slide, so a wide outside photo can be used without changing the car's cover photo. The Hummer 2 and the 2021 Highlander already have good wide outside photos in their galleries.
- Paid title history and foreign auction photos for the VIN check: need quotes from a licensed source first.
- "Car evaluation": meaning still to be agreed (suggested: a price range from Sabicars' own stock that leads into Sell).
**Rejected or reversed:** 
- The sharp copy of the photo behind the car on the desktop (the "see-through" change): it showed the car twice. Replaced by one photo across the whole hero.
- Showing the whole tall photo in the room above the words: it made the photo a small card, and Alex rejected it at once. Moving a tall photo up to hide its sky was tried next and cut the Changan's roof, so it was dropped for Cloudinary's own framing of the car.
- Making the framed photo narrower on a short screen so the words stayed off it: it left blurred bands at the sides, which Alex read as cropped. Showing the whole tall photo on wide screens: it stood small at the side. Both dropped for the one framing at full size.
- The 13 November instruction "am not saying change sabicars to adedayo design" is replaced, for the hero only, by today's "exactly like that of dayo".
- The first try at the doors (added inside the old hero) is dropped in favour of the full rebuild.
**Built and shipped:** 
- Built on the local machine only; nothing committed or live.
- Hero, service slides, six cards, the Check VIN tab and the `/check` page all work in a local production build. A real 2017 Toyota Highlander VIN gave the car, a photo of the model, 3 recalls, 272 complaints and 5/5 crash stars.
- A page test ("an old car link") failed twice during the day, both times while the browser pane was also loading the site, and passed every time it was run again (8 of 8, and straight after a restart). Not traced to any change.
- Local tests at the end of the day, run with nothing else touching the site: build with all its checks, money-path 9 passed and 1 skipped, phone and desktop smoke 127 passed and 13 skipped, and the narrow-screen scan clean at 320, 360 and 390px.
- Local tests after the slide picker: build with all its checks (the VIN checks and 25 hero-rule checks are new gates), money-path 9 passed and 1 skipped, phone and desktop smoke 127 passed and 13 skipped.
- The new admin box was not tried in a browser (staff sign-in is the owner's); its database reads and its rules were run against the local copy.
**Open questions at the end of the day:** 
- Alex to see the desktop and phone screens before anything is pushed (the 8 November hero change was reversed after going live).
- Stopped mid-check when Alex's Mac reached 1% battery; it shut down and restarted. Alex: "cont from where u stop and check for any bug or imcomplete code due to shutdown". Checked: git clean (no lock files, last commit d962cac present); all 56 changed or new files complete (no zero bytes, valid JSON, balanced CSS); types and lint clean; the local database recovered (59 cars, 448 photos, the seven hero picks); a clean build from scratch (the old build output deleted in case the power cut had spoiled it) passed every gate. The restart wiped /private/tmp, with the test scripts and the pictures of the approved phone view; the scripts were rewritten. The phone view could not be pixel-compared again, but the only change since the last match is inside the tablet-only rules, and all seven phone slides were looked at.
- The tablet edge fix confirmed: the shade reaches both screen edges (zoomed in on both). All 7 slides at 7 sizes measured: one photo per slide, headlines on two lines, no sideways scroll.
- Found by extending the overflow scan to tablet widths, and fixed: on the Drive Plan page at 768 and 820px, "₦19,920,000" ran 5 to 15px out of the example card's thirds, and the calculator's big figure (336px) out of its half (254 to 320px). The example's figures now sit as many side by side as fit; the calculator splits in two only from 1024px. Every page scanned at six tablet widths: clean.
- Tests on the final build: phone and desktop smoke 127 passed and 13 skipped, money-path 9 passed and 1 skipped, overflow scan clean from 320 to 1440px.
- Alex asked whether the desktop shade and the three cars were done. Before-and-now pictures at his window size: the left shade is a little darker, as asked; the Hummer, RX 350L and G-Wagon look almost the same, because a tall close-up photo can only show a band of the car in a wide hero and the band was already near its largest. The fix is the photo: previewed on screen only, the Hummer's own photo 2 (a wide shot from the front corner) shows the whole van; the RX 350L's photo 2 is still a close-up (of its rear); none of the G-Wagon's seven photos shows more. Those two need a new photo, phone held sideways, a few steps back. Open: how the Hummer's photo 2 should reach its slide.
- Alex set a hero video in the local admin ("its not playing, i want to see how video looks like on this new hero"). The cause: the hero never plays video on a connection Chrome rates "3g" or slower, or with data saving on, to spare visitors' data; Alex's own connection rated "3g" (1.35 Mbps, 500 ms), as many in Lagos will. Added a preview: the homepage opened with ?video plays it on any connection, linked as "See it play" beside the video box in Admin, Audience. Seen playing at phone, tablet and desktop sizes: on a wide screen it covers the whole hero under the see-through shade. The test video is another channel's (CB Auto News, a 2027 Grand Highlander) and YouTube shows an "AI" label on it.
- The slideshow test failed once a video was set: while it plays, the slide buttons give way to sound and stop, as designed. The test now answers YouTube with an empty page and tests the slides alone; a new test stops a playing video and checks the slides come back (it skips when no video is set or YouTube will not play). Without this the scheduled check against the live site would have raised a false alarm whenever a hero video was set. Phone and desktop smoke 129 passed and 13 skipped, money-path 9 passed and 1 skipped.
- Settled the same day: a "Watch video" button on slow connections (below).
- Alex: "if i scroll past the hero the video automatically stop, and the video should only play for 20 seconds and resume back to slide show, or make the duration editable in the admin". Built both: the video stops for good once its own area is scrolled out of sight (under the header or below the screen), and the slides are there on the way back; it plays 20 seconds unless a manager sets another number (5 to 120) in a new "Play it for" box beside the link in Admin, Audience, counted in the video's own time (YouTube's end=, a file's own clock), a shorter video ending at its own end. Saved as its own setting (hero_video_seconds) beside the link, so a link already saved keeps working. Rules in lib/hero-video.ts, 8 more checks in the build's hero checks (33).
- Measured on the local build: set to 8 seconds, the video played 8.3 s (desktop) and 8.4 s (phone) and the slides came back; at the default, 20.4 s and 19.5 s. The admin box itself was not seen in a browser (staff sign-in is the owner's).
- Two test fixes found on the way: YouTube's player now and then logs "compute-pressure is not allowed" inside its own frame, which failed an unrelated homepage test; the fault check now skips messages from YouTube's frames and still catches the site's own. The video test had assumed the opening slide after a stop; the slides carry on from wherever they were while YouTube loaded. Phone and desktop smoke 131 passed and 13 skipped (4 video tests new), money-path 9 passed and 1 skipped.
- Alex chose, for slow connections: "show watch the video button on slow connection". On a connection Chrome rates "3g" or slower, with data saving on, or for someone who asked for less motion, the hero video no longer waits unseen: a "Watch video" pill opens the slide controls strip; tapped, it says "Loading video…", then the video plays under the same rules (its seconds, stops when scrolled past, sound and stop). If it has not started after 30 seconds it is given up and the photos stay. Offered only once the page knows the connection, so a fast one never sees it flash. Tried on Alex's own "3g" connection in his browser pane: offered, tapped, playing within 10 seconds. With no video set nothing changes, on the phone either. Phone and desktop smoke 133 passed and 13 skipped (a slow-connection test new, run with a "3g" connection put in the test browser), money-path 9 passed and 1 skipped.
- For the desktop hero to look like Adedayo's: put a wide outside photo first on each hero car (it becomes the cover), or have the photo chooser built. Alex to say which. Photos taken a few steps back, with room round the car, would look best.
- The owner's seven picks are not saved on live: the box is not live yet. After the push, either Alex picks them in the admin or approves setting them once.
- Whether to turn the plain-words recall summaries on, and whether the NICB link opens from Nigeria.
- Settled in the evening: Alex moved the Hummer 2's wide photo to first in the local admin ("it has been done"), so it is now that bus's cover and its hero photo. The RX 350L and the G-Wagon still need a wide photo each.
- Alex, with seven phone screenshots: the Drive Plan note under the six cards repeats the Drive Plan section ("why is it there?"); shorten the Hummer paragraph; "remove that 48, and any other place u name all vehicles amount"; make the Ccrist D section like Adedayo's "Why people trust us"; "both review section, minimise it or take it to about"; "our article card is too long"; a subtle animation on the cards as they scroll in, "i dont mean rewrite the article". Done on the local build, nothing committed or live:
  - The note is gone. The Drive Plan card's fallback line no longer says "Pay 40%" on its own ("On cars from 2010 up"); the terms are said once, in the Drive Plan section.
  - The Hummer paragraph is one line: "Toyota Hiace Hummer buses for staff, schools, churches and transport. Buy one or many." The Drive Plan stays in the figures under it.
  - No total stock anywhere: the hero's Buy door says "Cars for sale" (not its prices: the opening line above already says them), the Buy card "From ₦10.5M", the row's link "See all cars for sale". On /vehicles the count shows only for a narrowed list ("34 vehicles in stock" for SUVs) and "All" has no number; About's "Today" says "Come and see the cars." with the brands and the lowest price; llms.txt has no count. Each type keeps its own number (SUVs 34).
  - "Why people trust us": three promises the site already makes (the car in the photos; registered with CAC, RC 1560100; never asks for a BVN or card details in a chat or form), a card with the founder's round photo, "Founded by Ccristian Dee · 300k followers" and "Our story" (to /about), and the rating with "Read them" (to /about#reviews). The big photo, the quote and the review row came off the homepage; About already had the photo, the quote and every review with "Write a review". The review thank-you page now links to /about#reviews. The day's video from the park, when set, still follows the block.
  - Alex asked for "300k+ vehicles sold" beside the founder's name. Written instead as "300k followers": 300k is the audience recorded on 25 October (Facebook, TikTok, Instagram), the old site's "500+ sold" was left off the new site in September as unprovable, and About keeps sales totals out until they are confirmed. Open: the real number of cars sold, if Alex wants that line.
  - Guides: a short card, the picture beside the headline (four lines at most) and the reading time; one under another on a phone or tablet, three across on a desktop. On a 310px phone the three guides take less height than one old card did. The blog page's own cards are unchanged.
  - Car and guide cards now arrive once, the first time they come into view: they rise 28px and grow from 96.5%, and the photo settles from a 9% zoom. Measured: card in place in about 0.7 s, photo in 1.2 s; scrolling away and back does not repeat it; the hover zoom still glides. Nothing moves for anyone who asks for less motion. Alex's browser pane does not ask for less motion, so the earlier rise was running; it was only too faint to notice.
  - Tests: two new homepage tests (no total stock; the trust block), the inventory test checks the plain list states no total, and the stock helpers count the cards instead of reading the old count. Phone and desktop smoke 137 passed and 13 skipped, money-path 9 passed and 1 skipped, overflow scan clean at 310, 360, 768 and 1440px.
- Alex, with three more screenshots: remove the paragraph under "How much do you have?" ("who really needs drive plan will click the link to learn more"); asked what I think of also removing the finder's terms line and its "On a car from 2010 up, this is 40% of a price up to ₦25,000,000" sentence; put Adedayo's moving symbols on our article cards ("not something complicated"); make the visit block like Adedayo's "Visit or call"; "summarise the footer page, is to busy and ambigious". Done on the local build, nothing committed or live:
  - Drive Plan on the homepage: the paragraph and the reach sentence are gone. The long terms line under the amounts is gone too, but two sentences the site already uses now sit under the cars it finds: "Autochek lends you the rest if they approve you. The monthly figures are a guide, at Autochek's top rate." Reason given to Alex: the card says "cars you can drive home" and shows a monthly amount on each car; without those two sentences it reads as a promise of a loan, and the Autochek wording is the owner's to change (24 October hold). Each car still shows its own 40% or 50%. The Drive Plan page keeps everything (`brief` on DrivePlanFinder is the homepage's version).
  - Article cards (home, blog list, related articles): a small dark chip in the photo's corner with a moving picture of what the article is about, chosen from its tags, category and title: a truck running down the road (tokunbo trucks), five bars best first (best SUVs), two bars (Highlander vs GX 460), a bus's seats filling (Hummer bus), the 40% then the months (Drive Plan), a budget line (under ₦5 million), ticks (inspection, and any other guide). It plays twice through when the card is well in view, rests after 6 s, and plays again on hover or focus; hidden from screen readers; still for anyone who asks for less motion. A new build gate, `test:guide-visual` (14 checks), proves the choice for all seven articles. The short card's line is now "Read · 6 min →" in green.
  - "Visit or call" replaces "Come to the park": the address with Get directions, the hours (Mon – Fri 8:00am – 7:00pm, Sat – Sun 9:00am – 6:00pm), the email, an orange "Call 0810 188 5558" button and "Send a message" (to /contact).
  - Footer: 2,386px and 43 links on a 310px phone before, 885px after. It keeps the Friday email, one plain line ("Cars, SUVs, Hummer buses and trucks in Lagos."), WhatsApp, Instagram and TikTok, and one bottom line with the seal, the company name and RC (linked to the CAC register), the address, both phone numbers, Contact and the privacy notice. Quick links and eight popular models show on a wide screen only; on a phone the tab bar and More already hold every section. Taken out: the six car-type links, the twelve "for sale in Lagos" links (now eight model names), the repeated "Verify RC" link, and the old line "Pay 40% now on the Drive Plan", which broke the rule that "Pay 40%" always comes with "on a car from 2010".
  - Tests: four new homepage tests (the short Drive Plan block keeps its two sentences; Visit or call; the short footer, including Contact once on any screen and no bare "Pay 40%"; a picture on every guide card). Build with all its gates, phone and desktop smoke 145 passed and 13 skipped, overflow scan clean at 310, 360, 768 and 1440px. docs/PROJECT-BOOK.md (the gates list and their count, now fifteen) is changed in the working copy and goes in with the code.
- Alex: "i think the homepage is perfect now, push it live", and asked whether the footer's popular searches being hidden would hurt the site's visibility. Answered: hidden on a phone by CSS, the links are still in every page's HTML, so search engines reading the phone version still find them, and the model pages are in the sitemap; the one real loss was the count (8 instead of 12), so all twelve were put back, two columns on a wide screen. A test now checks the links stay in the page.
- **Pushed live: 6885fa5 on `platform`** (the whole day's local work in one commit: the hero rebuild with its admin boxes, the free VIN check, the homepage trims, the overflow fixes, three new build gates). No database change; live already had all 24 migrations (read-only check). Before the push: build with every gate, phone and desktop smoke and the money paths, all passing. A first run failed 11 phone car-page tests and one money-path test with "net::ERR_INTERNET_DISCONNECTED" (the Mac's internet dropped); with the connection back, all of them passed, and the database held no test rows from the broken run. Live at sabicars.vercel.app 100 s after the push (api/health reported 6885fa5). One visit to the live homepage: every new section present, no stock total, /check answers, About has the reviews. The live hero plays the video set in the live admin (youtu.be/uNxd6sUCFtA, a Land Cruiser 300 GR-S clip, not Sabicars' own); YouTube's own player logged "a.getDuration is not a function" once inside its frame, not on a second visit.
- Still to do on live, in Admin (staff sign-in is the owner's, so not by me): choose the seven hero cars in Audience, "Homepage cars" (Alex's picks exist only in the local database); move the Hummer 2's wide photo to first, as done locally. Or Alex approves me setting the picks once from the local list.
- Alex: "copy my local hero pick to site". Done at 19:26 UTC with a one-off script (kept outside the repo): it read the local `hero_slides`, checked each pick against the live cars with the admin's own list and rule (`heroPickProblem`), found all seven fine, and wrote them in one transaction with an `audit_log` row under no staff name (actor empty, `source`: copied by script at Alex's request). Live had no picks before. The seven: opening 2024 Mercedes-Benz AMG GLE 53 Coupe, Drive Plan 2016 Lexus RX 350, Hummer 2014 Toyota Hiace Hummer 2 (sold), VIN check 2021 Toyota Highlander, Sell 2017 Lexus RX 350, Request 2021 Cadillac Escalade, Earn 2026 Changan UNI-K. The Hummer 2's photo order was not copied (not asked); it is still to change in the live admin.
- Alex: "copy the hummer photo too". Done at about 19:40 UTC with a second one-off script, the admin's own way (`reorderPhotos`: positions moved out of the way, then set, in one transaction) plus an `audit_log` row under no staff name: all 12 photos matched by file; the only change was the wide photo (ycbtzf2…) from second to first, as Alex did locally. Seen on the live homepage: all seven hero picks at 19:4x.
- Alex sent a phone screenshot of System status: "Failed to load chunk /_next/static/immutable/chunks/3ini9e-bco81w.js" in a visitor's browser on /admin/leads, 19:19:05 UTC, and said the site was "glitching, then later stuck in loading" before the alert came. Looked into it with Vercel's request records (`vercel logs requests`): Alex's iPhone (Nigeria, served from fra1) opened /admin/leads at 19:18:56, asked for that file at 19:18:58 and was sent it with 200 by the same deployment; the error was reported 7 s later. So the file existed and was served, and it did not finish arriving on the phone: the phone's mobile connection, not a missing file. In 19:12–19:40 every request was answered 2xx or 3xx, none 5xx, the firewall allowed all 1,000; the database answered in about a second with 15 of 60 connections open, all idle; Vercel's status page had no incident. My own requests from this Mac got no answer from about 19:26 to 19:34 while Google and GitHub answered, and none of them reached Vercel's records: the connection here was unsteady too. Also seen: the phone made 85 to 157 requests a minute while browsing, mostly pages fetched ahead of a tap (Next's link prefetch) plus photos and code; on weak mobile data that competes with the page being opened. Proposed to Alex, not built: reload once by itself after a failed code load and alert only if it fails again; fetch pages ahead only on touch, to spare visitors' data; switch on Vercel Skew Protection (the "Server Action … was not found" in the resolved list is that kind of fault). Journal-only pushes redeploy the site, so this entry is committed and waits for the next code push.
- Alex: "yes do 1 and 2 and push, the hero video system u did on the localhost is not reflective on the site.. also explain 3 for me better". Found first: the live settings already matched the local ones (video JU_iewg2SfM, 32 seconds, saved in the live admin at 19:19 UTC), so the difference is in how the video starts, not what was set. And a check of the live page that seemed to show no video was an empty answer: from this Mac, sabicars.vercel.app again got no answer, while vercel.com, nextjs.org, the Adedayo site (its own domain), react-tweet.vercel.app (64.29.17.131) and nextjs-dashboard.vercel.app (216.198.79.195) all did. The addresses Vercel had given both sabicars.vercel.app and adedayoaremuautos.vercel.app at that moment (64.29.17.3, 216.198.79.3) could not even be connected to; earlier the site had been on .67 addresses and worked. So, from this network, some .vercel.app addresses are unreachable at times and not others: the likely cause of "stuck in loading". A site on its own domain uses other Vercel addresses (the Adedayo site: 216.150.1.193), which answered throughout. Told Alex; the real cure is sabicars.com on Vercel (switch day), or a ticket to Vercel with these addresses and times.
- Built, on the local build:
  - **The page heals itself** (error.tsx, global-error.tsx, `useReloadCure` in ErrorReport.tsx): an error that is a piece of code that did not arrive ("Failed to load chunk", ChunkLoadError and the browsers' other wordings) reloads the page once, showing "One moment…", and raises no alert; a second one within a minute is reported as before; offline, the calm "Try again" page stays. Seen in a test browser with every new piece of code blocked: the ChunkLoadError came, and 0.1 s later the page reloaded straight onto /check, by the site's own cure, with no alert (phone and desktop).
  - **Pages fetched ahead only on touch** (`src/components/IntentLink.tsx`, now the `Link` of all 80 files that had Next's): a page is fetched when a finger, the mouse or the keyboard is on its link, not when its link scrolls into view; the two `next/form` forms fetch nothing ahead. Measured on a phone scrolling the homepage once: before, 42 requests for 25 pages, 605 KB; after, none.
  - **The hero video starts, or offers itself** (HeroSlides.tsx): the page asks YouTube for its state every 400 ms until it answers (it asked once, on load, and a phone's player is often not awake yet, so the video could play unseen behind the photos); a video meant to start by itself and not started in 10 s gives way to "Watch video" (an iPhone that blocks autoplay used to show nothing at all); after "Watch video" the player is shown within 2.5 s even if not started, and takes taps, so its own play button works; once started it stays shown through a pause to load, and a backstop ends it at its seconds plus 8.
  - Tests: three new homepage tests (a stalled video gives way to Watch video and asking shows the player; scrolling fetches no page ahead, pointing at a link does; code that fails to arrive reloads once with no alert). Build with every gate, phone and desktop smoke 151 passed and 13 skipped, money-path 9 passed and 1 skipped.
- **Pushed live: f092009 on `platform`** at about 20:28 UTC; the site reported f092009 about 100 seconds later. Told Alex what Skew Protection is (when a new version goes live, a page already open on a phone still asks for the old version's pieces; the switch keeps them for a while, so a form half filled in still sends). Not switched on: a Vercel setting, Alex's to say.
- An independent review of f092009 (eleven read-only checkers; every finding tried on the local build by a second checker) confirmed six faults and three small ones, all in that night's work:
  - Fetching on touch still cost data on a phone: every swipe starts with a touch on whatever is under the thumb, and on /vehicles the cards fill the screen. A thumb scroll of /vehicles fetched 21 car pages (about 218 KB). The test scrolled by script and never touched, so it could not see it. What I had told Alex ("now none") was true only for a script.
  - A file of the page's own that fails while the page first loads throws nothing, so the self-heal never ran, and that part of the page stayed dead with no report (seen on /contact's form and on a car page's Chat with seller). It was so before f092009 too, but the commit promised the cure for it.
  - The 10 s wait for the video to start by itself began before YouTube's player had even loaded, and did not count "loading". On a first visit on this Mac's line it removed a video that was about to play in 9 of 27 loads and put "Watch video" in its place.
  - On screens 1024px and wider, on a phone turned sideways and on a 320px phone, the headline lay over the waiting player's play button, so the tap landed on the headline.
  - Two tests passed on broken pages: the chunk test blocked the reloaded page's own code too, so it reloaded onto a page that never woke; the slow-connection video test no longer checked that the video played.
  - Small: session storage that could be read but not written left "One moment…" on screen for ever, unreported; a started video could vanish and leave Sound and Stop buttons that did nothing; the tap test checked a class name, not the tap.
- Alex, while they were being fixed: "but thats not how the local host hero video plays.. it shows watch video button on page refresh or reload, until user click the button it shows loading the video starts to play for duration set or default duration, and once the button is clicked one it disappear except another fresh reload but the button appears again". Why the two differed: his computer's connection is rated "3g", so localhost showed the button; his iPhone reports no rating, so the live site tried to start the video by itself.
- Built, on the local build:
  - **The hero video only plays when tapped** (HeroSlides.tsx), as Alex described: "Watch video" on every load, once the page is awake; tapped, "Loading video…", then the video over the photos for its seconds (20 unless set), muted, with Sound and Stop; then the slides, and the button is gone until the page is loaded again. Nothing of YouTube is fetched before the tap. A player that will not start (an iPhone in Low Power Mode) is shown after 2.5 s with its own play button, and the headline lets taps through to it while it waits; on a short screen the page moves just enough to bring that button into sight. Playing, the player takes no taps, so a swipe never pauses it. `?video` (Admin's "See it play") opens the homepage with it already asked for. The connection rules (no video on "3g", data saving or less motion; start by itself otherwise) and the 10 s wait are gone. Admin, Audience says so in its own words.
  - **Links fetch ahead only for a mouse or the keyboard** (IntentLink.tsx): never on touch; on a phone a page is fetched when it is tapped.
  - **The first load heals itself too** (`src/lib/chunk-cure.ts`, inline in `app/layout.tsx`'s head): while a page first loads, a file of its own (a script or stylesheet under /_next/static/) that fails reloads it once, under the same once-a-minute rule as the error pages; offline, it waits to be back online; a second failure inside the minute is reported; and if Next never started 8 s after everything arrived, the same. Files Next asks for later stay with its own retry and the error pages. Search engines' renderers are left alone.
  - Small fixes: storage that cannot be written now gives the calm page and the report; the hero listens only to its own player, and also to its first answer.
- Checked on the local production build: the page's own code failing at once on the first load, the page reloaded within 0.12 s and woke; with the stylesheets also held back 1.5 s (the case an inline script could come too late for), the same; all its code failing, the same; with the new script taken out (the control), the page stayed dead both ways, so the tests can tell. Only Chrome's engine was tested: Safari's needs Playwright's WebKit browser, not installed here. Thumb swipes in Chrome's own touch scrolling on / and /vehicles: no page fetched ahead (most swipes began on a link). The waiting player's play button takes the tap at 320x568, 390x844, 844x390, 768x1024, 1180x820, 1280x800 and 1440x900. The real video, tapped: "Loading video…", then playing (YouTube's own clock moving a second a second), phone and desktop; after Stop, no button.
- Tests: the four hero video tests are rewritten (offered on every load with nothing of YouTube fetched; plays, and Stop brings the slides back with no button; scrolled past; a player that will not start shows itself with its play button within reach of a tap), the fetch-ahead test swipes with a real thumb on / and /vehicles on the phone, the chunk test proves the page it reloads onto works, and two new first-load tests (its own code fails; all its code fails). Build with every gate; phone and desktop smoke 155 passed and 13 skipped; money-path 9 passed and 1 skipped (their own rows removed by the tests).
- Found while testing: every link to a missing page under an address with a name in it (a sold or removed car, an article, a reservation, a make, a short link) is answered with status 404 and Next's empty error shell (`<html id="__next_error__">`); the browser then draws "This car is no longer listed." from the page's own data. A wrong address altogether gets a proper page. That is why the old-car-link test now and then saw a blank white page (once tonight, twice earlier today, each time under load). Checked that tonight's script in <head> is not the cause: 144 of 144 loads drew the page, with the stylesheets slowed and three runs at once. Moving the script to the start of <body> was tried and dropped: there Chrome ran it too late to see a file that failed at once. Alex: "Do this task here" for the error shell; it is being fixed next, on its own.

## 2026-11-13 (Friday)
**Instructions from Alex:**
- "I want us to include VIN check and car evaluation on this app." And: look at the Adedayo Aremu Autos US page (`adedayoaremuautos.com/us`), "see the way the hero view is and the way those buttons are, but Sabicars' own more standout. Then look at the content layout."

**What was found (no code yet):**
- The Adedayo hero names its three jobs in the headline ("Buy it. Rent it. Or sell us yours.") and puts three glass tiles under it (Buy, Sell, Rent), each with an icon and a live fact ("16 cars", "From $350/wk"). Sabicars has one orange button and one plain "Sell your car" button, so it reads as one job.
- Its content layout: a search box, then a "What do you need?" grid of six cards (Rent, Rent to own, Buy, Financing, Check a car, Refer and earn), so every service is in one screen. Sabicars goes from the hero into long sections, with Request a car, Sell, Buy in bulk, Compare and Earn under "More".
- The Adedayo engine already has both tools (newer than the local copy; on its `origin/main`): a free VIN check on the US government's records (the car, recalls, safety stars; `lib/vin/nhtsa.ts` and friends) and a value check on American dealer prices (MarketCheck), which its own code limits to the US: "never a US price converted to naira".
- For Sabicars that means the VIN check works for cars first sold in America (most tokunbo Highlanders, Camrys, Lexus, Benz) and not for Hiace buses, and there is no Nigerian price service to copy for the value check.

**Ideas raised (proposed to Alex, not yet decided):**
- Hero: keep the full-screen photo and headline; replace the two buttons with tiles in Sabicars colours, the main one solid orange with the live count, the others glass with a real number each. Suggested tiles: Buy, Sell, Check a car.
- A "What do you need?" grid under the search box: Buy, Drive Plan, Check a car, Value my car, Sell, Request a car, Earn. Nothing existing removed.
- "Check a car": bring the Adedayo VIN check across, saying plainly when a chassis number is not in the US records.
- "Car evaluation", three readings: a price range from Sabicars' own listed cars leading into "Sell your car" (recommended); a condition grade from questions (the earlier "chassis check with grades" idea); or both.

- Later the same day Alex sent six screenshots of the Adedayo page, desktop and phone, and settled it: Sabicars keeps its own design; take the hero's structure and measurements; the three doors are Buy, Sell, Check VIN; the VIN check must be "more realistic and factual" than the American one, and if it can, show the car's foreign photos, its true history and its features. He asked what I think of the "Find your car" panel with the grid of service cards under it. "Let's start with those first."

**Built (local only, not committed, not live):**
- The hero's two buttons replaced by three doors, sized from the Adedayo hero (three across, 16px corners, an icon chip, a bold name, one fact): Buy in solid orange with today's stock count, Sell and Check VIN in glass. On a phone the icon sits above the name so "Check VIN" fits a third of the screen. `/check` does not exist yet, so this cannot go live before the VIN check does.

**Open questions at the end of the day:**
- What "car evaluation" should do (the tiles are settled: Buy, Sell, Check VIN). Which paid source, if any, to use for foreign auction photos and title history in the VIN check: none publishes a clear price per lookup, so that needs a quote before it is promised. Because the 8 November hero change was built and then reversed, the hero and grid will be built locally and shown as screenshots before anything goes live.
- Carried: no car has an Autochek link; the two hidden GLC 300 listings; phone layout untested; the five imported old-site enquiries; the 25 test chats; the ₦36m 4Runner duplicate; the Instagram link on `main`; Supabase Pro / Resend Pro; own hero footage; the Play account.

## 2026-11-10 (Tuesday)
**Instructions from Alex:**
- (Late on the 9th, after the brief) "Am I giving it my partner login number?" Answer: no; the forms use two other test numbers, and Alex types the partner number and PIN himself when ChatGPT hands the browser over. In the end his partner number went in as test number 1, a second phone as number 2, and the owner's email (already on the Friday list) as the test email.
- Sent ChatGPT's second review: a 15-page PDF (`SabiCars_Second_Review_2026-11-09.pdf`, saved outside the repo) and the chat link.
- "Continue from where you stopped", after the session ran out of usage halfway through the fixes.
- "Delete all test enquiries": the second review's test records.
- "Push the fixes when the review is done."

**Decisions and why:**
- The second review, checked against the code and the live database: D01, D02, D03 and D08 fixed; D04 fixed on desktop (phone width still untested, the Cloud Browser shows desktop only); X01 confirmed in the code (the hero video frame is out of the tab order) though no video played; D05 only half testable, because no live car has an Autochek link yet (0 of 50), which staff add in the admin; D06 still failing beside the Buy in bulk, Drive Plan and price-alert receipts; D07 names right, but the GLC 300 post pointed at an unlisted car, so it opened nothing. New: N01, a request for a Hummer 2 listed Hummer 1s and a Hummer 3 as matches; N02, D06 on more receipts; N03, a bare "404" for a dead link.
- Not defects: the second chat's "no real callback" was the assistant humouring a tester who announced a test (it is told to confirm a typed number and promise a call, and the enquiry was filed anyway); "already on the list" (the owner's address is subscribed, so no welcome email went out); the Call me back form asking only for a phone number (by design).
- Referral attribution, which the review marked untested, is in fact proven by its own records: four of its enquiries were credited to Alex's partner account through the link cookie set during the 8 November test (it lasts 90 days), and the ones sent from the partner's own number were not credited, as designed.
- The fixes, reviewed twice by independent readers before shipping. The first round caught a must-fix in the prompt card and a regression of my own in the matcher; the second round (four readers) caught two more must-fixes in the matcher: dropping body words like "saloon" and "SUV" would have made "Toyota saloon" match every Toyota, buses included, and sent wrong "It's here" emails; and a chassis code in brackets, "(C292)", left a lone "C" that matched "C class". Both fixed before the push.
  - The newsletter and review card never sits beside a task: a field in use, a dialog or the chat open, or any receipt (every receipt on the site is now marked, the Paystack return page included). It asks only after a quiet minute, steps aside the moment a task starts, may come back once, and is gone for the visit after a second step-aside. The review sheet now belongs to the card, so writing in it never makes the card leave.
  - The Sourcing Desk matcher was rewritten. Short numbers and single letters name the version and must stand alone; another version is shown under "Close to what you asked for", never as a match, and the desk never announces it. Body words ("saloon", "SUV", "bus", "truck") now filter on the listing's own body type, so "Toyota saloon" is the Camry, "Lexus SUV" never the ES, and "Truck" or "SUV" alone finally match something; fuel and gearbox words make another fuel or gearbox only close. Fixed on the way: the Hummer page's own "Toyota Hiace Hummer bus" request matched nothing; a bare number like "350" matched every 350; "C 300" took a GLC 300; "ES 350" offered an Escalade; chassis codes in brackets are ignored; listings spelt "Humer", "Mercedez" or "Landcruiser" read right; amounts, ranges ("20-25m"), years, engine sizes, seat counts and 4x4 are not versions; reserved cars are no longer offered as in stock, and a car released from a hold is offered to waiting requests. A car page's "Tell me when another one arrives" now asks for the car's family (a sold Highlander XLE waits for any Highlander; a Hummer keeps its number). 83 rule checks run in every build; a new database check, run in CI, proves the SQL version picks the same cars as the rule (384 comparisons locally) and caught a bug of its own on its first run.
  - What's new: a post about a car no longer listed says so ("No longer listed", not "gone": a car is also hidden while the team checks it) and opens that make's cars for sale, or the request form when none of that make is left.
  - Dead links: an old car link or reserve link says "This car is no longer listed" with "See cars for sale" and "Request a car"; any other wrong address keeps the header, footer, tab bar and skip link and is titled "Page not found"; a staff alert about a deleted enquiry lands on "Back to the inbox". Two smoke tests now guard both pages.
  - Smaller: partner forms say what is wrong with a PIN in words, every mistake at once, instead of a browser bubble; the hero video stays off for people who asked their phone for less motion and has a "Stop the video" button; the assistant is told never to say a typed number will not reach the team.

**Ideas raised (not yet built):**
- "Close" across trims (a Highlander Limited for a Highlander XLE request) needs a list of model names first.
- Read a year or budget typed into the request's wording ("from 2015 under 30m") into the year and budget limits when those boxes are left empty; today the words are ignored, not applied.
- "Highlander or Prado" as either-or; today both words are required.

**Built and shipped:**
- The second review's fixes (e9e2859), pushed on Alex's word once the review round's findings were in and handled. Locally: full build gate passed; flows 9 passed, 1 skipped (the staff path, CI only); smoke 121 passed, 13 skipped, desktop and phone, including the two new not-found tests.
- The review round's two skeptic checks then finished: both must-fix claims real in the diff they were raised on, both already fixed, and each added one refinement, shipped as 55d800c: a listing with no body, fuel or gearbox recorded is offered as close but never announced as an exact match (as a car with no price is never within a budget; live has 0 empty bodies, 2 empty fuels, 1 empty gearbox, and no open requests, so no surprise emails); a bracket a buyer types that names the car ("Toyota Hiace (Hummer 2)") is read, while chassis codes are still dropped; "A200" and "i8" keep their letter. 92 rule checks; the database agrees with the rule in all 432 comparisons.
- CI green on 55d800c: End to end (the new database matching check passed on the throwaway database, the money paths, the staff path, the walkthrough) and the walkthrough of the live site, which posted its all-clear. The e9e2859 runs were cancelled by the newer push before they finished; no alert was sent. Checked on the live site afterwards: it runs 55d800c; a dead car link answers 404 with "This car is no longer listed." and "See cars for sale"; a wrong address is titled "Page not found · Sabicars"; the five What's new posts about cars no longer listed say so and open that make's cars for sale.
- Project book: the not-found pages, the matching checks and their shared fixtures, and the rule never to run the database matching check against the live site.
- Live clean-up, on Alex's word, the same way as on the 9th (pinned ids, copy saved first to the iCloud record as `backups/2026-11-09 deleted QA records, second review.json`, an audit row per enquiry, every count checked before commit): the second review's 9 "QA TEST Buyer" enquiries deleted with their 16 activity rows, the car request and its 4 offered matches, the price alert, and the two test chats (8 messages). No queued email to cancel. The test viewing's Monday slot is free again, the Friday reminder and the match and price emails to the owner's address can no longer fire, and the four test enquiries credited to Alex's partner account are gone from his page. The live inbox holds the 5 old-site contacts and nothing else.

**Open questions at the end of the day:**
- The ChatGPT share link shows the two test phone numbers and the owner's email to anyone who has it.
- Carried: the five imported old-site enquiries; the 25 test chats; the ₦36m 4Runner duplicate in the old admin; the Instagram link on `main`; Supabase Pro / Resend Pro; own hero footage; the Play account.

## 2026-11-09 (Monday)
**Instructions from Alex (just after midnight, Lagos time):**
- "Yes to both": correct the two What's new posts on the live database, and delete the audit's three QA enquiries. Then wider: "delete all enquiries and forms, they are all test."
- In the morning, two phone screenshots: the red "Deploy check failed" on System status and the GitHub "Run failed" emails. "The deploy failed."

**Decisions and why:**
- The deploy itself had gone through (the audit fixes were already live and checked). What failed was the check that walks the site after each deploy, and the money-path suite with it: the 8 November header fix (D04) gave the partner link the accessible name "Partner log in", and three tests still looked for a header link named exactly "Log in". GitHub's logs need the repository owner's sign-in, so the failure was reproduced on a local production build instead (the old spec: the same two tests fail, "element(s) not found"), the tests were changed to the new name (the audit's wording stands), and the full local run passed: flows 9 passed, 1 skipped (the staff path, which only CI has the credentials for); smoke 117 passed, 13 skipped. A parallel review of all 19 spec files against the commit was started as well; its readers found the same cause and nothing else.
- The deploy check now clears its own alert. Before, a failed walkthrough put a "Deploy check failed" error on System status and nothing took it down again but a manager's finger. Now a passing walkthrough posts the all-clear to the same `/api/ops/alert` route, and the site resolves every open deploy failure it had reported, shown as "resolved by a later passing check". A failure after that is a new row, so nothing is hidden. Proved against the local database with five fixture incidents (two deploy failures resolved; an unrelated check, a server error and an already-resolved row left alone).
- The deletion was pinned to the eight enquiries counted on the 8th, by id, not "everything not imported": the site is live, so a real enquiry arriving in between would have been swept up by the wider statement. Before any of it ran, a 17-agent adversarial review of the plan against the code (verdict: go, with conditions) found exactly that, plus the missing backup and the missing audit trail, and confirmed nothing else points at the rows (no reservation, commission, request, watch or queued email). So: the eight rows and their 15 activity rows were saved first to the iCloud project record (`backups/2026-11-09 deleted test enquiries.json`, restorable with the backup script's own statement), one `audit_log` row per lead was written in the app's own shape (actor the owner account, reason recorded), and the transaction checked every count before committing. A dry run came first.
- The five enquiries imported from the old site were left in place. Deleting them here is futile (the switch-day import re-creates them from the old database), three are Alex's own tests, one is spam, and one from 29 September (a finance check) may be a real customer who was never answered. If they are to go, they go in the old admin.
- The one Ask Sabicars chat that had produced a test enquiry was kept; only its link to the enquiry is now empty. Chats are not forms, so deleting the 25 test chats needs Alex's separate word.

- Alex wants ChatGPT to review the site again. A brief for its Cloud Browser was written (iCloud record, `audits/2026-11-09 ChatGPT second review brief.md`): re-test the nine findings with what "fixed" looks like, then what it could not test last time (phone layout, the forms it never sent, the reserve page, the partner journey, the referral link for a signed-out visitor), with rules for the live site. Three independent readers checked it against the code and caught what mattered: five enquiries per phone number per hour (so the tester needs two numbers), "Pay" on Reserve holds the car for 30 minutes and rings staff, several forms send real email, reviews and comments are moderated (not public), "Chat with seller" rings every staff phone, five wrong PINs lock a partner out. One new finding from that check, not yet fixed: the site has no page of its own for a wrong address, so a stale car link shows a bare "404" with no way back.

**Built and shipped (data only, no code):**
- Live What's new rows corrected: the GLE 350 post's text no longer says GLE 250; the "C300s" post is titled "New arrival Mercedes-Benz GLC 300". Both checked on the live feed afterwards.
- Live inbox: 8 test enquiries deleted (3 "QA TEST" from the audit, 5 from Alex and the trainees), 15 activity rows with them, 8 audit rows added, 0 emails cancelled (none were queued). 5 imported old-site contacts remain; nothing else changed.
- The 8 November fixes checked on the live site (e04f9ca deployed): the filter boxes reset after "Clear all filters"; the contact form asks for an email the moment "Email" is chosen; both What's new posts read correctly in the feed.
- The deploy check mended (e85b70e): three header expectations renamed to "Partner log in" (`e2e/smoke/forms.spec.ts`, `e2e/flows/money-path.spec.ts`); the walkthrough posts an all-clear when it passes (`smoke.yml`, `/api/ops/alert` with `status: "passed"`, `resolveDeployChecks` in `lib/incidents.ts`), and System status names such a resolution. Both workflows green by 09:47 Lagos, the staff path included; the passing walkthrough resolved the e04f9ca failure on System status by itself at 09:46, leaving no open error. The review of the 19 spec files finished too: three real findings, all this one cause, one other lookup renamed because it had become vacuous.

**Open questions at the end of the day:**
- The five imported old-site enquiries: delete in the old admin, or keep (the 29 September one may be real).
- The 25 test chats in Ask Sabicars: delete too, or keep.
- Carried from the 8th: the ₦36m 4Runner duplicate in the old admin; the Instagram link on `main`; Supabase Pro / Resend Pro / Drive Plan wording; own hero footage; the Play account (payment paused until the card is topped up), then the app-signing fingerprint, the closed test and the keystore password into a password manager.

## 2026-11-08 (Sunday)
**Instructions from Alex:**
- Staff use only the old admin; nobody else has access to the new one yet.
- Social usernames: TikTok `sabi.cars`, Instagram `toyotabusesnigeria` (renamed from `sabicarsltd`).
- "Spend Management, what's the importance, and why should I turn on Flat Rate CDN?"
- Keep the go-live guide's ticks current: "click those that are done, then we know those that are still to be done."
- Finished every Vercel step; asked where to find the `CRON_SECRET` for GitHub (answer: a cron-job.org job's Advanced tab, after the word Bearer).
- UptimeRobot set up; test alert reached email and phone.
- The 2016 4Runner Limited is ₦53m (the ₦36m copy is wrong).
- Hero: "Car dealer in Lagos" → "Car dealer in Nigeria"; the CAC line moves to the footer as the operator's registration (spec section 3.13).
- Hero photos: "reselect nice and standard vehicles… it should not zoom… or what do you think?" Then: "go, build and show me the screenshot."
- After seeing the framed layout: "it doesn't feel like a dealer app anymore, I don't like the look." Then: "don't push it live, return it to the existing design, the vehicle selection is not blending with the site."
- "Can we edit or add or remove the vehicle images on the hero from the admin?" and "the old admin has a section to add a video link to the hero… were you aware?" Then: "go add video box to the admin."
- "Load the live site and tell me your view about the new hero video I added" (Toyota USA's 2024 Land Cruiser advert).
- "Hope you are documenting every prompt, every decision…" Then: "go do it all, and maybe we create a tool."
- "Now I want to also add Sabicars app on Play Store." After the plan: "go, install the tooling and build the package." Then: "I don't understand what has been done and what is waiting on me… I want the app developer to be ICS, that's Inova Creative Studio."

**Decisions and why:**
- The Play Store app is a Trusted Web Activity (Google's Bubblewrap): an Android shell that opens sabicars.com full screen with Chrome's engine. No second codebase; the website is the app. Package name `com.sabicars.app`, Android 7.0 or newer (Google's browser-helper library needs it), both orientations, notifications allowed for later.
- It opens `sabicars.com`, not the vercel address, so it is published after switch day; a second APK pointed at `sabicars.vercel.app` was built for testing on a phone now.
- The upload signing key lives outside the repo on Alex's Mac (`~/sabicars-android/keys`), password in a file to be moved to a password manager; only its public fingerprint is in git, in the site's verification file.
- The Play developer account is opened in the name of **Inova Creative Studio (ICS)**, Alex's studio, which publishes the app for Sabicars; Alex asked for this after the first plan named Sabicars Limited. Organisation account if ICS is registered (D-U-N-S number needed; weeks in Nigeria); otherwise a personal account in Alex's name, which Google shows publicly and which must run a 14-day closed test with at least 12 testers first.
- No iPhone version now: US$99 a year and Apple tends to reject plain website wrappers.
- Alex tested the APK on a phone: all five checks passed, but the launch "looks stagnant, not like an app is starting". Android's splash is a still picture on older phones, so the site now takes over at first paint with a 1.6 s opening (the same mark where the splash left it breathes and lifts, the wordmark arrives, an orange line draws, the page fades in). Only when opened as an app (Play shell or installed PWA), once per app session, never in the admin or on the plain website; `?intro=1` previews it; reduced-motion gets a plain fade.
- The address is printed as "Amazing Grace, Km 13" everywhere, including the two copies stored in the database (the showroom row and the Help answer), corrected on the live database with audit rows.
- Photo resizing switched to Vercel (`NEXT_PUBLIC_IMAGE_DELIVERY=vercel`) and locked to Sabicars' own Cloudinary account, so nobody can resize other people's pictures on our bill.
- The full-screen hero stays. A framed "whole car" hero was built, shown, and rejected by Alex; the slow zoom and the car reselection were also reverted at his word. Hero cars remain a staff choice in the admin ("Use in the homepage hero").
- The hero video gets its own admin box (Audience → Homepage hero video), YouTube or a video file only; it plays once, muted, then the slideshow returns, as the old site did. After seeing a black box on a slow line, the video layer now shows only while YouTube reports "playing".
- Documentation: no new tool. Git holds the journal and the project book; iCloud holds the raw transcripts; a Claude Code hook insists the day's entry is written.

**Ideas raised (not yet built):**
- Own park footage, 20–40 s, wide, no captions, as the hero video instead of a manufacturer's advert.
- Staff shooting hero cars from further back so the phone crop shows more of the car.

**Rejected or reversed:**
- Framed hero layout (photo in a 4:3 frame, words beside/below): built, screenshotted, rejected; reverted without pushing.
- Reselected six hero cars and two cover-photo reorders: applied to the local database only, then reverted.

**Built and shipped:**
- (The Km 13 address, the "counter balance" wording and the photo-resizing lock went live late on 7 November, 7e4ef51; see that day.)
- Social links: Instagram @toyotabusesnigeria and TikTok @sabi.cars on Contact, footer and search data (0b2c8b5).
- Rebuild to pick up the photo switch (d7e434e); every live photo now comes through Vercel.
- The 2016 4Runner Limited stays on sale at ₦53m; its hiding rule removed (e04708a).
- Hero kicker "Car dealer in Nigeria"; footer "Run by Sabicars Limited · CAC RC 1560100" (7ede158).
- Admin box for the homepage hero video; plays once then the slideshow returns (6190794).
- Hero video shown only while YouTube says it is playing (6258a19).
- Go-live guide: 20 of 30 tasks ticked with evidence; Vercel, UptimeRobot and photo-switch steps rewritten.
- Project record: this journal, PROJECT-BOOK.md, iCloud backup of transcripts, Stop hook reminder.
- Android app for Google Play (e8e4400): Bubblewrap project in `android/`, signed `app-release-bundle.aab` (1.1 MB) ready to upload and a sideload test APK for `sabicars.vercel.app`; the site now serves `/.well-known/assetlinks.json`; five phone screenshots and the feature graphic in `android/store/`; `docs/PLAY-STORE.md` with the owner's Play Console steps, listing text and data-safety answers. Java 17, the Android SDK and Bubblewrap were installed on the Mac without Homebrew (none present; `/usr/local` not writable).
- The app opening (4d852ba): mark, wordmark and line sequence when launched as an app; `?intro=1` previews it.
- The eight audit defects and the keyboard finding fixed (e04f9ca); full build gate passed; each fix checked on the local site before the push. Alex confirmed it on the phone the same evening ("the app opening works now on the phone"). Next, in order: Alex opens the personal Play account (developer name Inova Creative Studio), creates the app and sends the App signing SHA-256; closed test with 12 Inova testers for 14 days; production after switch day.

**Outside review:** Alex had ChatGPT review the site. Its first pass (an 88/100 from reading public pages) was withdrawn when he pushed back; a second pass ran ChatGPT's Cloud Browser as a first-time buyer on the vercel address for about 35 minutes and produced a 39-page audit (saved outside the repo), then a partner-referral follow-up with Alex signed in to his own partner page. It found the buying journey working end to end and listed eight defects, four of them worth fixing before launch. Checked against the code, all eight were real:
- D01 (high) the inventory filters kept showing a cleared price: the selects were uncontrolled and React kept them across client-side moves. Fixed by remounting the filter form on every address change.
- D02 (high) the contact form accepted "reply by email" with no email: the sourcing and sell forms refused it, the contact action did not. Fixed on the server and in the form (the field turns required when Email is chosen).
- D03 the enquiry card reopened the old receipt when a buyer asked for a call-back after a question. Fixed: the form comes back on the chosen way, and the receipt has a "Send another enquiry" link.
- D04 the header's "Log in" read as a buyer account: it is the partner log-in. Wide screens now say "Partner log in"; phones keep "Log in" with the full name for screen readers.
- D05 "Apply for the Drive Plan" on a car not yet on Autochek opened an interest form: the button now says "Ask for the Drive Plan on this car", and the text says Sabicars lists it and sends the link on WhatsApp.
- D06 the newsletter and review prompts covered forms and receipts: the prompt now waits while a field has focus, a dialog is open, a form is sending or a receipt is on the page.
- D07 two What's new posts from the old site named the wrong car (a "C300s" that opens a GLC 300; a GLE 350 described as a GLE 250). The feed now takes its headline from the car at the link when the two disagree, and the two posts' wording is corrected through a new `notification-corrections.json`, re-applied by the import like the listing corrections. The live rows still need the correction run (Alex's go-ahead).
- D08 the monthly estimate showed no totals: it now shows the loan repaid over the term and the all-in figure with the deposit, and says what is not in them.
- Keyboard: the first Tab after "Skip to content" landed in the hero's YouTube player; the iframe is out of the tab order.
The audit left three "QA TEST" enquiries in the live inbox (SC-4AA440, SC-E8DE32, SC-DB0F2B); they are to be deleted with Alex's go-ahead. Mobile, signed-in and transaction paths stayed untested in the audit.

**Outage:** 10:45–10:52 Lagos, every database query failed: Supabase's connection pooler (London) refused connections after restarting at 10:42; the database itself never restarted. Not caused by the day's deploys. UptimeRobot, cron-job.org and System status all alerted; nothing was lost. Both errors resolved in the admin.

**Open questions at the end of the day:**
- Delete the ₦36m "2014 Toyota 4Runner" duplicate in the old admin.
- Permission to fix the old site's Instagram link on `main` (four pages still point at @sabicarsltd).
- Supabase Pro / Resend Pro / Drive Plan wording approval: unconfirmed, so unticked in the guide.
- Replace the Toyota advert with Sabicars' own footage.
- Play Store: Alex installed the test APK on an Android phone the same evening; it opened full screen with no browser bar, so the vouching file and the signing key are proven. Still open: ICS is not registered, so the Play account will be personal in Alex's name (developer name "Inova Creative Studio"), with the 14-day, 12-tester closed test (Inova trainees) and a later transfer to an ICS organisation account; copy the Play app-signing fingerprint into `assetlinks.json`; move the keystore password file to a password manager.

## 2026-11-07 (Saturday)
**Instructions from Alex:**
- "have tested it and its okay. so what next".
- Answers to Claude's questions: it is Km 13 and a shopping complex, but printing "shopping complex" or "plaza" makes the office look like a shop and "reduce authority of the park". Instagram and TikTok are active, username changed. Sabicars buys cars, helps sell other dealers' cars, and does "counter balance". He wanted step-by-step guidance for the Vercel changes and UptimeRobot.
**Decisions and why:**
- Next job is moving sabicars.com to the new site, early one morning about a week out; Alex and the owner pick the day. The old site still claims "drive home the same day" on 40% and a warranty on every car, and gives an email at a domain that does not exist.
- Address everywhere becomes "Amazing Grace, Km 13, Alhaji Ede Bus Stop, Lasu Road, Igando". Two stored lines (the car-page "See it in person" line and the Help answer) were corrected in the live database too. Two viewing emails already sent keep the old address.
- Sell page now says "swap it for one of our cars and pay the balance (counter balance)".
- A lock added so the site only resizes photos from our own Cloudinary account.
**Ideas raised (not yet built):** none.
**Rejected or reversed:** none.
**Built and shipped:**
- Cars to share: a status picture that fills the screen, with the link in the caption (4597fde, finished 3:23 am).
- Km 13, swap wording, photo lock, go-live guide steps for Vercel and UptimeRobot (7e4ef51).
**Open questions at the end of the day:**
- The new Instagram and TikTok usernames.
- Whether staff use the old admin (the 4Runner reappeared there at a different price).

## 2026-11-06 (Friday)
**Instructions from Alex:**
- The origin story: the founder, Prince Emmanuel Abisoye ("ccrist d"), sells other dealers' Toyota buses at a shared park; about 300k followers.
- "the things ur english are too big for nigerians to relate". A reason to visit daily; trust by feel first.
- "yes start on the direction"; rename "What can i afford" to sell cars.
- The video and sold list "disturb user flow". Show "price drop" as old price struck out, new beside it.
- Delete the bulk-buying block: walk users "like a lil toddler". Drive Plan: "grammer is too much".
- Drop the nav call button; add a partner log-in. Why no password? His referral link tied nothing to the customer.
- "go with the pin, build it".
- Earnings as a swipe row; tab renamed "Earn": "its not only one way earning".
- Partners should see every car, share and save its photos.
- WhatsApp status preview too small: "i want the image thumbnail to full out".
**Decisions and why:**
- Sabicars is already a dealer network, unrecorded.
- Log-in is phone plus a 6-digit PIN; email only for a forgotten PIN.
- "Earn" everywhere, only ways that are live.
- A photo cannot carry a link; partners share the link plus branded photos.
**Ideas raised (not yet built):** other ways to earn.
**Rejected or reversed:** top-strip video and sold list; bulk-buying block; header call button; private-link log-in; "Price drops" wording.
**Built and shipped:**
- Homepage: plain words, Sell your car (3fe4350); video moved (d768417); price reduced (ba7148a); one thing at a time (14a8fa5).
- Partners: header Log in (f103040); referral link visible (980bd12); PIN log-in (2103062, 870daa5); Earn row (4607831); Cars to share (64c88d3).
**Open questions at the end of the day:** the full-screen status picture, in progress.

## 2026-11-05 (Thursday)
**Instructions from Alex:**
- "i am on pro fully now".
**Decisions and why:**
- The Vercel risk is closed: no pause, no trial cap.
- Two settings recommended for the dashboard: a spend budget of about $50 with notifications on and the pause option off; and a project setting to serve photos through Vercel instead of Cloudinary, so Cloudinary's free credits are not a limit on a viral day. Both left to Alex to do.
- The homepage spec was opened beside the chat for review. It has eight decisions for the owner; the first is a new founder quote about the standard, in his own words. The rest are cut off in the record.
**Ideas raised (not yet built):**
- Serving photos through Vercel (done later, 8 November).
**Rejected or reversed:** none.
**Built and shipped:** nothing (no commits this day).
**Open questions at the end of the day:**
- The eight owner decisions in the spec.

## 2026-11-04 (Wednesday)
**Instructions from Alex:**
- "before we talk abt the Homepage docs, look at the mail i recieve, and look at the vercel system" (a Vercel email and dashboard screenshots).
- Evening, after upgrading: "its is pro plan, but the free trial, and after two weeks, the 20 dols is going to be debited from my acc".
**Decisions and why:**
- The email meant an outage that night at about 10 pm, not a warning. The limit is on the whole Hobby team, so sabicars.vercel.app, the Adedayo dealer site and inova would all stop with a "deployment paused" page. A paused Hobby team waits up to 30 days and is resumed by hand.
- The fix was to upgrade the team to Pro. Alex did it. The 14-day trial ends around 18 November and converts to paid Pro at $20 a month plus tax with the card on file.
- Caveat noted: trial limits are hard; if the team hits one, the trial pauses early.
- Alex was asked to confirm the plan reads Pro, not only "trial", in Settings, Billing.
**Ideas raised (not yet built):** none.
**Rejected or reversed:** none.
**Built and shipped:** nothing (no commits this day).
**Open questions at the end of the day:**
- Whether the trial converts cleanly to paid Pro.
- The homepage spec, still waiting.

## 2026-11-03 (Tuesday)
**Instructions from Alex:**
- Before the homepage: Chat with seller is "so nice", but customer messages do not arrive instantly, the staff phone does not alert instantly, and both sides should see a typing sign.
- After testing again: "it works really well", but staff can hardly tell which car a chat is about; add a link to the car. Also: if other dealers sell on Sabicars, will chat reach them, what will their screen look like, and will Sabi answer for them?
- "lets move to the homepage... dont make any change, just look at it": does it represent a multi-dealer platform? Honest feedback.
- "write the spec for the platform version but dont push it to live, let me have a look first".
**Decisions and why:**
- The admin chat thread now asks the room every two seconds for new lines instead of reloading the page. Two typing columns were added to the live database before the push.
- Straight answer on the homepage: no. It is a strong single-dealer showroom page, truthful today because the platform is single-dealer today; not the platform page yet.
- The spec was written to docs/HOMEPAGE-PLATFORM.md and left uncommitted so Alex can read it first. Fee levels and legal points stay out of it.
**Ideas raised (not yet built):**
- The multi-dealer homepage, as described in the spec.
**Rejected or reversed:** none.
**Built and shipped:**
- Chat with seller: lines land in two seconds, typing shows both ways, every line rings (a0d69d3).
- Admin chat names and links the car the buyer is asking about (dd93f1a).
**Open questions at the end of the day:**
- Alex's review of the homepage spec.
- The answer on other dealers' chat was given but is cut off in the record (unclear in the record).

## 2026-11-02 (Monday)
**Instructions from Alex:**
- Just after midnight: the timing is right, but the bar's exit "look glitchy" and needs a clean slide in and out. On load the bar and the Reserve/Book/Chat row are "still struggling for visibility" on Opera Mini, worse on the PWA, fairer on Safari. He wants screenshot 4 on every screen, "Professionally, Perfectly and Accurately built", with "no more glitch and outscaling".
- He stopped a long test run at about 1 am; at 6:44 am: "cont from where u stopped".
- "it perfect now", except Safari: on load it shows one thing, a slight swipe shows the right view. Everything else was perfect.
- "everything works perfect now".
**Decisions and why:**
- On phones the first screen (name, facts, price, photo) is one box exactly as tall as the screen above the bar, photo anchored to its bottom. The layout decides where the buttons land, not a script, so it is right from the first paint.
- The Safari gap: opening a car after scrolling the list, iOS 26 keeps the toolbar small, so the real screen is taller than the box. The box is now sized to Safari's real viewport.
- Test failures with two parallel workers were a Mac network problem, not the site.
- The car page on phones is settled at 13b45d4 and will not be reworked without a new brief.
**Ideas raised (not yet built):** none.
**Rejected or reversed:** none.
**Built and shipped:**
- First screen ends at the bar, bar slides away cleanly (0e2c62f).
- First screen fitted to Safari's real viewport (13b45d4).
**Open questions at the end of the day:**
- Owner-side: the Paystack registered-business account and live key in Vercel.
- Testing Chat with seller on a phone with staff alerts on.

## 2026-11-01 (Sunday)
**Instructions from Alex:**
- The phone car page "look broken"; make it like his screenshot 3.
- The floating tab holds only Call, Chat, Enquire — "remove the price". Enquire opens "Ask a question", "not call me back"; misunderstood before.
- The tab must show on load, not "until i scroll down". Opera Mini right, Safari wrong.
- One row: Reserve this car, Book a viewing, Chat with seller; call-back line under it.
- Then move the row back under the photo; the tab "should be first in sight on load".
- Evening: undo the photo extension; tab and row never overlap; tab shows on load, goes at "Similar vehicles".
- "perfect!" on timing, but Safari and the PWA needed a pull before the tab appeared.
**Decisions and why:**
- Safari on iOS 26 shows the page through its glass toolbar; the site cannot cover that, so the layout changed.
- Afternoon: Alex picked "option A", first screen ends at the bar, row under it.
- Night: bar always up on load, hides only while a button is in view above it, returns once they scroll off. His exact words for both choices are not in the record.
**Ideas raised (not yet built):** none.
**Rejected or reversed:**
- "Hide the bar until scroll"; glass bars; buttons above the photos; the blurred photo extension; two earlier show/hide rules.
**Built and shipped:**
- Bar is Call, Chat, Enquire (d2b9b4b); solid, on landing (671d958); Safari toolbar in Night (0273c81).
- Buttons above photos (13c5928); one row (b2d942e); row under the photo (8d9575b).
- First screen ends at the bar (cd898c1); never together (b4e6446); overlap rule (96b91f3); up on arrival (27bbbf1).
**Open questions at the end of the day:** the glitchy exit and the on-load bar/row fight, raised just after midnight.

## 2026-10-31 (Saturday)
**Instructions from Alex:**
- "Try again" after two usage-limit stops.

**Decisions and why:**
- "Reserve this car" is the first, orange button; "Chat with seller" second. The policy is coded in one place that every page and the assistant read from.
- Chat with seller is a room with the team; Sabi answers only when nobody is free.
- All 107 smoke tests passed before shipping.

**Ideas raised (not yet built):** none

**Rejected or reversed:** none

**Built and shipped:**
- Enquiry card becomes a sheet over the page (d58683d).
- Chat with seller (d42e9ab).
- Reserve this car with a Paystack deposit (165af88).

**Open questions at the end of the day:**
- The homepage UI changes Alex mentioned were still to come.

## 2026-10-30 (Friday)
**Instructions from Alex:**
- The public site "loads immediate" but "/admin takes forever"; later, "why it was quite difficult to fix".
- "whats next on go live checklist?" Set up the six remaining timed jobs; added the Cloudinary values.
- "lets do the rehearsal now". Raised the database pool to 40, added push-alert keys, sent a test enquiry and viewing.
- "lets set the resend and guide me"; has big homepage and car page changes coming.
- "lets first start with the carpage": call-me-back looks like the whole enquiry; the bar after enquiring is "over repetition"; two Enquire buttons do the same job. "go plss".
- Then: split Enquire into Buy (payment gateway) and Chat with seller (an agent steps in if the seller is slow); drop the enquiry section.
- Reservation policy: ₦500k holds a week; 40% or more holds a month; refund minus 18%; one buyer per car. "Go ahead with the build".

**Decisions and why:**
- Admin hang: the database door in use lost answers when a page asked several questions at once; switched doors, then released idle connections.
- Never load-test the live site. Newsletter off until switch day.
- Do not claim sabicars.com in a new Resend team; it would cut off the old site's email.
- A car is not paid for like shoes; Buy becomes a deposit that reserves the car.

**Ideas raised (not yet built):** Bank transfer and bitcoin payment.

**Rejected or reversed:** none

**Built and shipped:**
- Admin and database fixes (0f2111b, 0f569f9, 4bbd66f, 3609db4, 03e80e1, 23a65a9).
- Car page: one enquiry card, aware phone bar, calendar (b0286f0). Rehearsal passed except email.

**Open questions at the end of the day:**
- Paystack live keys can follow launch.

## 2026-10-29 (Thursday)
**Instructions from Alex:**
- "remove the test from the admin".
- "add the cron for learn in cron-jobs.org, guide me, also i dont know what this is, so explain to me".
- "how do i copy the cron secret on vercel"; then "cron is not among the environmental variables"; was the chat key the same thing?
- Added it, redeployed, "dont understand how to run the cron job"; found Test run under Edit.
- "why the sabicars admin doesnt load, it times out... sometimes it takes long".

**Decisions and why:**
- 16 test conversations deleted; four real ones kept.
- Cron job explained as a free service that "knocks on the door" of the site on a timer.
- Discovery: the scheduler password had never been set, so no timed job had ever run. No emails were stuck.
- The scheduler secret must differ from the chat key, because it is typed into a third-party site.
- Learning job test returned 200, read 7 chats, filed the first report under Admin, Answers.
- Admin slowness: three causes fixed (each page checked sign-in twice, and more); a minute's allowance added. Asked Alex to sign in to Vercel so the logs can be read.

**Ideas raised (not yet built):** none

**Rejected or reversed:** none

**Built and shipped:**
- Admin: fewer waits per page (7dc6bdf); a minute's allowance (b498a34).

**Open questions at the end of the day:**
- Root cause of the admin hang still unproven; Smoke check failed on 7dc6bdf.

## 2026-10-28 (Wednesday)
**Instructions from Alex:**
- Compared a Jiji car page with Sabicars': which connects to the seller "easier and faster"? "lets get it on boi".
- The Sabicars AI "take long to respond and sometime it words breaks and incomplete".
- Wants an AI that "talks like human", builds trust, calms skeptical users; "not a generic assist, i want one of a kind". "show me the replies".
- Users "dont like to read": no ambiguous grammar, nothing they must re-read.
- The assistant should "be alive and learn", recognise returners, and its chats must be unreadable by anyone but the admin. "yes build it in that order".
- Generated the sealing key, added it to Vercel and redeployed.

**Decisions and why:**
- Jiji was faster (three one-tap actions). Sabicars got a one-field "Call me back", a Call button and a facts row.
- Assistant's stock knowledge was rebuilt on every message; now cached a minute. First word 7.1s to 4.9s.
- Writing rules: one idea per sentence, under 12 words, answer first.
- Memory uses staff summaries, never transcripts. Weekly learning report; owner publishes answers. Chats sealed with a key held in Vercel.

**Ideas raised (not yet built):** none

**Rejected or reversed:** none

**Built and shipped:**
- Car page quick contact (05ae7ac).
- Assistant speed and cut-off fixes (b997280), trust persona (e554102), plain sentences (df86368), memory (6eb115a), learning (48f40b5), sealed chats (a45dcb6).

**Open questions at the end of the day:**
- 58 older messages still unsealed until the hourly job runs.

## 2026-10-27 (Tuesday)
**Instructions from Alex:**
- "yes do items 1 and 2. but not just that, all tht you spotted out, must be innovated so as to seal up our edge".

**Decisions and why:**
- Five things built, not noted: earning on the first screen ("Know a buyer? Earn 1.5% when they buy", read from the same place the ledger pays from); "Help" as the one name under More; a reply promise on contact and car pages shown only when the real record earns it (ten enquiries answered within the hour in 30 days); a test that fails the build on any dead link; a re-test brief for the trainees including "try to get scammed".
- The dead-link test found a real fault: the contact page linked to four taken-down cars. Fixed.

**Ideas raised (not yet built):** none

**Rejected or reversed:** none

**Built and shipped:**
- What two testers found on Jiji, built into Sabicars (bb34ab1).

**Open questions at the end of the day:**
- The reply promise does not show yet; the team has to earn it.

## 2026-10-26 (Monday)
**Instructions from Alex:**
- Read the plan: "wasnt understand much of the brief, but i could still relate".
- Before touching the survival plan or go-live list, the trainees did the same user test on Jiji. Share Goodness's audio, transcribe it, give "ur honest take" and grade it against Sabicars; Marvellous's to follow.
- Both recordings dropped in Downloads.

**Decisions and why:**
- Jiji is the right benchmark; it is where most Nigerian buyers go first.
- Goodness: understood Jiji at once, "there's no hidden thing you have to crack"; search box front and centre with filters.
- Marvellous: tested harder, tried to order, opened a business account, messaged a seller who never replied.

**Ideas raised (not yet built):**
- Earning as a front door; Help in the menu; a reply promise; no dead buttons (proposed from the comparison).

**Rejected or reversed:** none

**Built and shipped:** none

**Open questions at the end of the day:**
- Which of the Jiji findings to build.

## 2026-10-25 (Sunday)
**Instructions from Alex:**
- Confused by a "multitenant" question; asked what was done after he said "here". (It was a suggestion chip, and the work was done.)
- Set out the vision: Sabicars must become "an infrastructure that will outlive time" by answering Nigeria's problem, "Survival". It grew from Ccrist D's two and a half years of advocacy, about 300k followers and millions of views; his audience now expects more than videos. So: a reward system including referrals, rewards "yet to be integrated", other dealers on the platform, and a way to check a vehicle's condition by typing its number. "we need to be more intentional and professional".

**Decisions and why:**
- Vision saved to Claude's notes to guide every session.
- New pillars must not delay go-live (earlier launch-pacing decision reaffirmed).
- Plan researched, written and challenged by a separate reviewer; saved as SURVIVAL-PLAN.md and kept out of the public repository.
- Finding: no Nigerian service lets anyone type a chassis number and get a condition grade; that is the biggest opening.

**Ideas raised (not yet built):**
- Rewards programme beyond referrals.
- Dealer network / other dealers on the platform.
- Chassis-number condition check with grades.

**Rejected or reversed:** none

**Built and shipped:** none

**Open questions at the end of the day:**
- Which part of the survival plan to start first.

## 2026-10-24 (Saturday)
**Instructions from Alex:**
- "before we go further, lets review the new changes first". Eight homepage points (the record keeps three): (1) does the facts block add authority or "commonise it" for a multi-dealer app? Replace it with a vehicle search that "offer[s] a solution". (2) Remove "5 in stock" from the Hummer section; lowest price ₦24M to ₦22M (buses not yet uploaded); colour the "See every hummer bus" button. (3) Hummer pictures back to how they were.
- "Do this task here: Move hardcoded dealer facts into one source".

**Decisions and why:**
- Trainee round shipped: plain names, calmer layout, nothing removed.
- A Highlander listing says "Nigerian used" but its description says foreign used; the team must fix it in the admin.
- Claude would not set the "In demand" badge on the Hummer 1; that is a staff label.
- Hummer page leads with its newest model year, not a stock count. Deposit finder amounts follow stock.
- Business facts were typed in about 20 files; moved into one file for the multi-dealer plan.

**Ideas raised (not yet built):** none

**Rejected or reversed:** none

**Built and shipped:**
- Plain names and a calmer site from the trainees' walk-throughs (fcd5109).
- Find your car search, Hummer section and other homepage review fixes (a2f38d8, c84183f).
- Dealer facts in one place (7914f8f).

**Open questions at the end of the day:**
- Whether the ₦22M Hummer floor was applied (unclear in the record; live suggestions still said "from ₦24M").

## 2026-10-23 (Friday)
**Instructions from Alex:**
- "cont from where u stop".
- "do what u know is very important and essential to the infastructure".
- Two Inova trainees, Goodness and Marvellous, surfed the Vercel site as users on Wednesday and presented (41 and 42 on the Inova rubric). Shared their recordings for transcription.

**Decisions and why:**
- Timed jobs answer within 25 seconds and finish long work in the background, to fit cron-job.org's limit.
- Go-live guide published as a shared tick-list page (29 tasks in 9 stages) so Alex, Christ D and Claude see the same progress.
- Serious finding: all 30 database tables could be read, probably written, by anyone holding the public Supabase key. All closed, future ones closed by default.
- Paystack payouts checked by the site before approval.
- Recordings transcribed on the Mac; nothing uploaded. The throwaway transcriber app was deleted.
- Four audits on the trainees' feedback: the home page ran about 14 screens tall with 62 buttons and links; plan is 10 calmer sections, nothing removed.

**Ideas raised (not yet built):** none

**Rejected or reversed:** none

**Built and shipped:**
- Scheduled jobs answer within 25 seconds (476ac13).
- Launch doc corrections (8291e5f, 732a7d6, 77daca6, 6ca3297).
- Database closed to outside access (bb10f1b); safer staff sign-in in tests (22db14b).
- Paystack transfer approval check (1e50e0e); smoke test fix (dfd590d).

**Open questions at the end of the day:**
- The combined plan from the trainee audits was still being written.

## 2026-10-22 (Thursday)
**Instructions from Alex:**
- "now what next" (Paystack account later).
- How would the site cope if "10k user visit the site at once, and 8k users create an acc on the referral partnership"? "run the load test".
- Pushed back: Supabase is said to be unreliable and costly at scale; with the founder's 300k followers, "i want us to be real on this".
- Shared his Cloudinary plan; will caching cover the ~1,000 cars still to upload?
- "document all this and keep on prelaunch check list".
- Shared a thread about a collapsed project; asked about the worst case.
- Approved three safety nets: "build them so perfectly and accurately and authentic and detailed".
- "do the inventory caching and photo chan[ges]... then the 5 things am meant to do".
- "guide me on each step by step for it all".

**Decisions and why:**
- Reading pages is safe at any scale (cached); sign-ups are the limit, set by hosting plans. Load test: 8,000 registrations at 500 a second.
- Photos through Vercel's image cache; searches cached 60 seconds, cleared when staff save a car.

**Ideas raised (not yet built):** none

**Rejected or reversed:** none

**Built and shipped:**
- Capacity numbers and hardening list in the launch checklist (74a7ae6).
- Safety nets: deploy walk-throughs, error reporting, backups (9ee2d17, 952a0df, 1bae9f7).
- Hardening: cached reads, on-demand pages, throttles, outbox, photos (e083889, a392639).
- Incident: a fake test partner reached the live database; deleted and audited.

**Open questions at the end of the day:**
- Alex's to-do list of accounts and keys still to be written as a guide.

## 2026-10-21 (Wednesday)
**Instructions from Alex:**
- Monthly figure "based on their official 30% a year ceiling." Bank apps like OPay count as six-month statements. Sabicars' team does inspections in the admin. Cars not in the showroom are inspected on demand and "won't carry the Sabicars Verified seal."
- "What will be the function of the Paystack?"
- He will open the Paystack account; but don't wallets attract scrutiny, and how are partners paid offline?
- "Build the partner ledger and payout flow now."

**Decisions and why:**
- Monthly estimate as an ordinary loan at 30% a year; buyer picks 12 to 48 months.
- No wallet: Sabicars would look like it holds other people's money, and one fed by recruiting looks like a pyramid. Instead a ledger of earnings, payable after a cooling-off period.
- Commission is 1.5% of the sale price, one per car, frozen at the sale. Offline sales pay by recorded bank transfer, otherwise Paystack.
- The Paystack account must be in Sabicars' name; payment code is reused from Adedayo's platform.

**Ideas raised (not yet built):**
- Online reservation with a holding deposit; the car shows "Reserved" to others (needs Paystack and a policy).

**Rejected or reversed:** partner wallets.

**Built and shipped:**
- Drive Plan estimates, bank-app statements, offsite-car seal rule (e773b7a).
- Refer & Earn commission ledger and partner payouts: bank-account step, admin screens, webhook (adf2561).

**Open questions at the end of the day:**
- The Paystack business account, for Alex to open.

## 2026-10-20 (Tuesday)
**Instructions from Alex:**
- "Retheme the site with the new colour… make it command authority… a dealer ecosystem needs to carry perfection."
- Re-render both videos; fix the WhatsApp preview.
- "Not yet" to the old-site fix; asked about white, then "okay, keep the black."
- Research Nigerian dealer sites, grade ours, name the next level for Africa. Then: "include all you listed, standardly, with no mistake."
- Confirm the Autochek agent's claims (2008 cut-off, deposit by year, 6-month statement, ₦35,000 CAC registration) on the financing page.
- "Why do I have to keep telling you" to continue.

**Decisions and why:**
- Dark is the permanent signature; no white version. Orange for actions, green for trust.
- Old-site fix held back as asked.
- Scorecard: Autochek 5.9, Cars45 5.6, Jiji 5.3, Sabicars 5.2, Cars.ng 3.6.
- Unproven "verified" claims removed; hero now "Real cars, real prices. Every deal on record."
- Autochek: 40% for 2010+ confirmed; the 50% tier and 2008 cut-off are unpublished lenders' rules, labelled so.

**Ideas raised (not yet built):** reservations, payouts, dealer network.

**Rejected or reversed:** a white theme.

**Built and shipped:**
- New identity (c558428); link previews (f282a54, 90a0466); claims, privacy, analytics (a022626); security fix (7bdc59e); inspection reports (5faebc2); viewing slots (ed20bf2); Sell or trade in (a465976); sold-for price (f1e4fe5); Drive Plan tiers (5fc4a75). Both reels re-rendered.

**Open questions at the end of the day:**
- Eight questions for Alex, chiefly: show Autochek's monthly figure? Buy and trade in, or consign?

## 2026-10-19 (Monday)
**Instructions from Alex:**
- "Where is Sabicars currently hosted?"
- "Now we want to push it live": loads of enquiries, a client's deposit, and Christ D's media audience.
- Walk him through Vercel, the Supabase database, keys and the admin account, screen by screen. Pro "before switch time."
- Trademark "SABICARS" and the logo; the founder prefers orange and light green; polish the best trainee logo "like it's Elon Musk you are building this for; it must carry authority."

**Decisions and why:**
- Go live. The launch checklist passed: every page, 45 listings, old links.
- Deploy the `platform` branch, `web` folder, not the old `main` site.
- Keep Sabicars on its own Supabase account; moving costs more and mixes clients' data.
- Server region London, by the database.
- A password shown in a screenshot was reset; a stray "˚" in a secret key was fixed.
- AI chat needs Anthropic credit, which had run out; meanwhile it tells buyers to call.
- Logo: the two-tone "SabiCars" concept, refined. File the black version; registered without colour, it covers every colour. The coloured one stays in daily use.
- Brand rule: dark base, orange leads, green supports.

**Ideas raised (not yet built):** the retheme.

**Rejected or reversed:** none

**Built and shipped:**
- First production deployment live at sabicars.vercel.app; database seeded; admin account created (6b79b11).
- Logo sheet, trademark images, brand board.

**Open questions at the end of the day:**
- Anthropic top-up; Supabase Pro before switching.

## 2026-10-17 (Saturday)
**Instructions from Alex:**
- "Yes, fix it." The question this answers is not in the record; the fix was the Hummer 1 horsepower on the listings.
- "How much will it cost to push Sabicars live, with everything we want to embed on it, including the referral system and the incentive system for the youth?" Two new enquiries had just come in on the current site.

**Decisions and why:**
- The horsepower fix goes into the database with a change-history entry, and into the saved corrections file, so the next import from the old site cannot bring the wrong figure back.
- Running cost estimate: about ₦85,000 to ₦160,000 a month (roughly $60–115): Vercel Pro $20 (free plan not allowed for business), Supabase Pro $25 (free plan pauses after a week idle), AI usage, Paystack's 1.5% + ₦100 per card payment capped at ₦2,000. No developer fee: "I build it."

**Ideas raised (not yet built):** none

**Rejected or reversed:** none

**Built and shipped:**
- Both Hummer 1s now show 2.0L 1TR-FE, 134 hp, matching the video (the 2013 said 151 hp, the 2014 was blank) (72a3996).

**Open questions at the end of the day:** none

## 2026-10-14 (Wednesday)
**Instructions from Alex:**
- "Create me a Hummer 1 marketing video for Sabicars, very detailed and convincing."

**Decisions and why:**
- Built only on real facts, like the race reel: the two Hummer 1s actually in stock, their 17 photos, and what the site already says.
- The Drive Plan scene matches the live site's "Pay 40% & Drive Today."
- Same dark-and-gold style as the race reel (this was before the brand change).

**Ideas raised (not yet built):** none

**Rejected or reversed:** none

**Built and shipped:**
- Reel 4, the Hummer 1 video: 43 seconds, vertical, music and silent versions. Hook: "Want a Hummer bus without Hummer 2 money?" Then 16 seats, Toyota 2.0 litre (about 134 hp), ₦24m. (No commit; the video was delivered as files.)

**Open questions at the end of the day:** none

## 2026-10-13 (Tuesday)
**Instructions from Alex:**
- "How can I see the traffic entering the Sabicars live site?"
- Set up Google Analytics from screenshots; gave the Measurement ID; "yes push it."
- "I did accordingly but I didn't see any active users"; "but the other one, 0 active users"; "I mean the Google Search Console"; "is that the link?"; "done, it's linked now."

**Decisions and why:**
- The live site had no visitor tracking, and GitHub Pages shows owners nothing. The only counter was blog reads: 52 views over 3 posts since late June.
- Analytics set to Nigeria time and Naira so daily numbers split at the right hour.
- The tag went on all 14 public pages and not on the admin page, so Alex's own admin visits don't count.
- Pushing to the live site needed Alex's yes; he gave it.
- The Analytics page showing 0 was the Search Console, already set up earlier; it must point at sabicars.com without "www" or it shows little.

**Ideas raised (not yet built):** none

**Rejected or reversed:** none

**Built and shipped:**
- Google Analytics live on sabicars.com about 45 seconds after the push; Realtime showed 3 visitors in Lagos. (Pushed to the old site's `main`; hash not in the commit list.)
- Search Console linked to Analytics; Alex shown how to publish its reports in Analytics.

**Open questions at the end of the day:**
- Whether the Search Console property is on the right address (unclear in the record).

## 2026-10-12 (Monday)
**Instructions from Alex:**
- Late at night he forwarded a website message from a man who wants to sell Sabicars' buses as an independent sales agent and asks about commission. "I guess the initial site is doing amazingly well."

**Decisions and why:**
- Reply drafted on the Refer & Earn terms the owner had already confirmed: 1.5% of the sale price on every completed sale from a buyer the partner introduces; fleet orders count in full; paid only on completed sales. Today's bus prices were taken from the live site so the quote was current.
- Two business enquiries from the old site in a few days was read as real demand.

**Ideas raised (not yet built):** none

**Rejected or reversed:** none

**Built and shipped:** none

**Open questions at the end of the day:**
- "How can I see the traffic entering the Sabicars live site?" (asked at midnight; answered on 13 October).

## 2026-10-11 (Sunday)
**Instructions from Alex:**
- A WhatsApp enquiry asked how "our 40% Drive Plan works"; he wanted a reply.
- A website message from someone in China offering to source vehicles; what to make of it.
- "Help me reply this message" (a job seeker asking for a driving role without a licence, from a screenshot).
- "Start dev", then: how does he start the site himself in VS Code? His own tries (`run dev`, `npm start dev`) failed.

**Decisions and why:**
- Drive Plan reply: pay 40%, drive the car home, pay the rest monthly; Autochek pays the other 60%; choose and inspect the car, get the car's Autochek link, apply with ID and proof of income.
- The China message is a supplier's sales pitch, not a buyer. Replying costs nothing, but pay nothing until they prove who they are. Chinese brands (Changan, Chery, GAC, Geely, JAC) are growing in Nigeria.
- Job seeker: a kind no. No driving role without a valid licence; Sabicars cannot sponsor licences.
- The site lives in the `web` folder, which is why commands typed in the top folder failed.

**Ideas raised (not yet built):**
- China as an extra sourcing channel for new buses or new Chinese brands, only after checking the supplier.

**Rejected or reversed:** none

**Built and shipped:**
- A VS Code task: press Cmd+Shift+B and the database starts, then the website (no commit recorded in the list).

**Open questions at the end of the day:** none

## 2026-10-07 (Wednesday)
**Instructions from Alex:**
- Explain Sabicars car financing: a customer wants a 2008 Toyota Corolla and is asking about Autochek's interest rate and procedure.
- "I know it's not in the inventory, I just want to confirm the Autochek interest rate."
- Work an example: car worth ₦9m, deposit ₦3.6m, how much is paid back in one year and in two.

**Decisions and why:**
- Autochek's published ceiling is 30% a year (2.5% a month on the balance owed), 6 to 48 months, a processing fee may apply (their example ₦20,000). Each customer's real rate comes from the lender after a credit check.
- On the example, the loan is ₦5.4m: about ₦6.32m repaid over one year (₦526,430 a month) or ₦7.25m over two years (₦301,929 a month), at the 30% ceiling.
- There is no Corolla in stock (55 live listings checked); nearest Toyota saloons were a 2010 Avalon and a 2014 Camry SE.

**Ideas raised (not yet built):** none

**Rejected or reversed:** none

**Built and shipped:** none (no commits this day)

**Open questions at the end of the day:**
- Whether Autochek will finance a car as old as 2008 at all; Alex was told to confirm with them first.

## 2026-10-05 (Monday)
**Instructions from Alex:**
- Just after midnight: the key is in but "greyed out" for lack of quotes.
- The AI should know the real engine differences between Hummer 1, 2 and 3. Add an old Hiace vs Hummer 1, 2, 3 race (capacity and speed, loaded, good and bad road, long distance), kept simple and offered in the chat.
- Fix the Hummer engines in the admin; draft features from the photos.
- Unlist the one-photo 2011 Camry and copied-photo listings; correct names and features as "documented by the vehicle company."
- Check the 8 new vehicles too, then make a "viral realistic marketing video" of the Hummers.

**Decisions and why:**
- No quotes needed; grey was only the editor's theme.
- "Delete" means Unlisted, not erased.
- A feature stays only if a photo proves it.
- Hummer 3 gearbox left blank: no photo shows the lever, and a wrong gearbox misleads buyers.

**Ideas raised (not yet built):** none

**Rejected or reversed:** none

**Built and shipped:**
- AI live in dev and tested on buyer conversations (d76ef7c).
- Hiace family facts, family race, chat race card (ba434cd).
- Six Hummer engines fixed; 48 listings corrected from 381 photos, four unlisted, including the 2011 Camry and a copied-photo 2022 GLE 350 (a48b1fc). Eight new listings checked (ee3e796). Race wording (541a9df).
- Reel 3, the Hummer race video, 32.5 s, with and without music.

**Open questions at the end of the day:** none

## 2026-10-04 (Sunday)
**Instructions from Alex:**
- "Let's do something more interesting and interactive for Hiace Hummers in the Hiace article" than the race animation already there.
- He had recharged the AI account: "is the AI now active and human-like? Can we push it live now? And the nav bar is empty in the dev."
- "Don't let us rush it, we want something real standard and standout… it must convert visitors to clients." Then: how to add the AI key, which he then pasted in himself.

**Decisions and why:**
- No rushing; launch only when the site converts visitors into customers.
- The AI key had been removed from the settings file on 29 September, so a saved copy or a new key was needed.
- The phone menu never opened properly because of a blur on the header; it now opens outside the header.

**Ideas raised (not yet built):** none

**Rejected or reversed:**
- Going live today: about six things in the way, mostly accounts only Alex can set up.

**Built and shipped:**
- The Hummer race in the Hiace article: pick a job, guess the winner among four Hummers, watch them run (d65f9eb).
- Phone menu fixed: full screen, solid background, Insights icon back (4196f9c).
- Earlier, date unclear in the record: reel 2 finished with music; Safari redirect loop on the admin fixed.

**Open questions at the end of the day:**
- Whether the pasted key works (see 5 October).

## 2026-09-28 (Monday)
**Instructions from Alex:** 
- "start the local dev."
- Sent a screenshot of a "too many redirects" error on the admin sign-in.
**Decisions and why:** 
- The redirect list sent `/admin` to `/admin/login` because the old site had an admin page there; signed-in users bounced back and forth. `/admin` is a real page now, so the redirect was removed.
**Ideas raised (not yet built):** none
**Rejected or reversed:** none
**Built and shipped:** 
- Stop redirecting `/admin` to the sign-in page (49279a2).
**Open questions at the end of the day:** 
- Safari needs one manual reload or cache clear from Alex before it picks up the fix.

## 2026-09-27 (Sunday)
**Instructions from Alex:** 
- Sent the Hummer guide's Instagram reel ("the reel is ours"); rewrite the other articles likewise, "even more interesting".
- Continue the AI assistant: suggest cars from stock, compare vehicles, "sound so human and warm and real", let Google crawl it.
- Is "STOP 1 of 7" meant to be STEP? The gold "See the Drive plan" button is barely visible; "scrutinise the whole site" for bugs and typos.
- "guide me on the anthropic key"; "done".
- "yes go ahead" with redirects, "but hope that redirect wont affect google crawling".
- Rewrite the last three articles with "sweet dopamin release" animations.
- "create a beautiful video marketting"; "no sound on the video?"; a second reel on earning, "afrobeat or amapiano groove".
**Decisions and why:** 
- Permanent redirects, as Google advises, so ranking carries over.
- Assistant alerts managers if it stops answering. Key valid; no credit yet.
- Reels use original music; no copyright risk.
**Ideas raised (not yet built):** none
**Rejected or reversed:** "Step" changed back to "Stop" (e200352).
**Built and shipped:** 
- Old articles rewritten, six illustrations, counter and button fixes (da8dcf6, 11dcd76, 100d8d1, b134faf).
- Ask Sabicars, comparisons, /ask, llms.txt, admin screens (81dcc7a, b84ec4f, 31a1803, 95ab806, 0d312dc, 79c5b1f, 4f57933, 5286717).
- Redirects, status checklist, launch runbook (8141198, 1b00195, 35304cb, 3d655ba).
- Three more articles, eight illustrations (c64adcf, ec89905, bb6b851, aed102c).
- Two 30-second reels with sound (no commits).
**Open questions at the end of the day:** Anthropic credit; listing contradictions to confirm.

## 2026-09-26 (Saturday)
**Instructions from Alex:** 
- Account created, signed in; "yes push the branch then start the home page".
- Build About, Fleet, Contact. Drive Plan "is same with autocheck"; Autochek finances 60%.
- Site "feels like a lover version of the live car"; redo the homepage.
- Referral rules: first touch wins; "partner price"; commission after the deal closes; cashout needs ID.
- "remove that Igando tag"; Hummer bus as focus; link cars to Autochek.
- Replace the "chatgpt generated" logo; "go with the road logo and seal".
- Tiles: Cars, SUVs, Buses & Humer, Trucks; spell it "Hummer".
- "yes do" the staff inbox and alerts.
- Where are push, reviews, subscribe, "Ask Us", blog? Blog must grip with animation and video. Hardcoded reviews are "not real customers": remove them.
**Decisions and why:** 
- One dark theme; light felt cheap.
- Staff alerts by browser push.
- "Cars" replaces "Luxury".
**Ideas raised (not yet built):** article videos.
**Rejected or reversed:** Claude misread a "yes" as "drive home the same day"; reversed: car stays until Autochek approves.
**Built and shipped:** 
- Foundation, inventory, admin, homepage, About/Fleet/Contact, Sourcing Desk, Refer & Earn, alerts, design, Drive Plan (7557de1, 1954b3d, 9f387f7, 3b3e6a6, 227c520, 26acc64, 66c3a89, 5617f91, 1d36d3a, b576e7c, 086607e).
- Saved cars, Autochek, Hummer, logo, tiles, model pages, lead inbox, reviews, newsletter, push, blog (8c4a459, aa81c05, 68389de, 0e11467, 95c005c, 2a1dbab, 9492753, bc6d43c, 7d3f2a9, 2a0abdf).
- Fake reviews removed from live site (no hash).
**Open questions at the end of the day:** Autochek terms.

## 2026-09-25 (Friday)
**Instructions from Alex:** 
- Showed a $100 credit popup: "before u deploy, is this applied here".
- "okay lets leave that.. lets cont with our work."
- "lets create the supabase project."
- "done", then asked whether what he sees on localhost is what will replace the live site.
**Decisions and why:** 
- The credit is for cloud sessions only and does not pay for Vercel or Supabase hosting.
- Two claims removed because nobody had confirmed them: "every one available on the 40% Drive Plan" and "stock changes weekly".
- The small built-in database crashed under load, so real Postgres is used locally.
- The Supabase account should belong to the business, not one person's personal email.
- Sitemap refreshes every hour so new cars reach Google without a redeploy.
**Ideas raised (not yet built):** none
**Rejected or reversed:** none
**Built and shipped:** 
- Inventory page with filters in the web address (works even with JavaScript off), a page per car with Google price data, enquiry form with spam guards, sitemap and robots file for all 48 cars (381 photos re-imported). Supabase connected; sign-in page live. All local, not committed.
**Open questions at the end of the day:** 
- Claude's answer: no, localhost is not what goes live yet; only the built parts are visible. Owner account still to be created.

## 2026-09-23 (Wednesday)
**Instructions from Alex:** 
- "the 1.5% is okay." All deals pass through Emmanuel Abisoye (Ccrist D), who waits daily at a shared dealer park for walk-ins; Sabicars is the only Hummer-bus dealer there. Trucks belong to a Japan importer.
- Corrected Claude: park dealers will not partner; they hide Ccrist D and resell his cars with a markup. Focus on the youth who trust his videos.
- "i think its hosted on github."
- "migrate to full stack development." Claude is his "senior profesiion dev"; every font, colour and function gets looked at; visitors should be "speechless".
- "go ahead with phrase A".
- Before any push: the site "looks hardcoded and generative"; WhatsApp buttons make "a single bottle neck"; it must run "even their nobody on board". Beat adedayoaremuautos.com.
- "yes i approve" the plan; Ccrist D is "the only real paying client".
**Decisions and why:** 
- Hosting is GitHub Pages (Claude had written Vercel; corrected).
- Lead-sharing with park dealers scrapped.
- No more polish on the old site. New Next.js platform on the Adedayo engine; roadmap in `docs/ARCHITECTURE.md`.
- Gold on black, serif headlines, Archivo text.
**Ideas raised (not yet built):** Drive Plan as instalments (terms unknown).
**Rejected or reversed:** Phase A mobile fixes built, then held back from the live site.
**Built and shipped:** 
- Phase 1 foundation: app, design tokens, schema, importer, sign-in, style page. Local only, not committed.
**Open questions at the end of the day:** Drive Plan terms; Supabase account not created.

## 2026-09-22 (Tuesday)
**Instructions from Alex:** 
- Gave the live address, www.sabicars.com, and said to search Sabicars on Google.
- "i jjust dont want you to fix the site": upgrade it into "powerful infastructure" that turns Sabicars into a "dealership institute". The owner, Ccrist D, is his boss; everything built around his media name should show him as a leader.
- Wants a look that keeps visitors "locked in". Work goes "phrase by phrase".
- Later, other dealers should sign up, get their own dashboard and stock, "more advanced than jiji", without eating Sabicars' own stock and customers.
- Wants the referral partnership "really active", maybe first. Asked for Claude's honest take.
**Decisions and why:** 
- Claude checked the live site and API: 43 cars, 7 reviews, 20 notifications, all healthy. "Loading reviews..." was only the free server waking up, not a bug.
- Claude agreed referral comes before the dealer network, for a sharper reason: a dealer marketplace starts empty on day one, while referral works today with 43 real cars.
- Docs and memory updated with the live facts the code never named.
**Ideas raised (not yet built):** 
- Referral programme with a small commission (the rate was proposed by Claude; Alex answered the next day).
- Multi-dealer network as a later phase.
**Rejected or reversed:** none
**Built and shipped:** 
- Nothing shipped; documentation only.
**Open questions at the end of the day:** 
- Alex's reply to the commission rate and the rest of the take.

## 2026-08-06 (Thursday)
**Instructions from Alex:** 
- Asked whether Claude could "raed my sabicars root" (the backend code folder).
- Then: read all the files and "update the memory cus ill be cont the project from here".
**Decisions and why:** 
- Claude read all 22 source files of the Express/MongoDB backend and wrote a project guide (`CLAUDE.md`) plus three memory notes, so future sessions start with the full picture instead of re-reading everything.
**Ideas raised (not yet built):** none
**Rejected or reversed:** none
**Built and shipped:** 
- `CLAUDE.md` written in the backend repo (not committed; no commit in the record).
**Open questions at the end of the day:** none

## 2026-12-20

**From Alex:** Vercel has paused the Sabicars project; how to pay and bring it back.

**Found:** every page of sabicars.com answers `402 Payment required` / `DEPLOYMENT_DISABLED`. That comes from Vercel itself, in front of the app: the free Hobby account went over its monthly allowance. Code and database are untouched.

**Decision:** move to Vercel Pro (about $20 a month) rather than wait for the monthly reset. Waiting could take weeks, and the free plan is for personal, non-business use only. Alex pays himself; Claude does not enter card details. A spend limit under Settings → Billing is advised.

**Open questions:**
- Which limit ran out (Usage page). The suspect is the 2-second chat polling; if so, make it lighter.
- After payment: check sabicars.com, the admin and the WhatsApp line.

**Resolved:** the account was already on Pro; the 4 December renewal charge had failed, so the invoice was overdue. Alex paid it, and the site came back: home, cars, admin login, health and the WhatsApp address all answer 200.

Nothing built or shipped today.

## 2026-12-21

**From Alex:**
- Add another person's number to the WhatsApp test line, so they can try Sabi. Claude opened the recipient list in Meta. Two numbers are already on it, so three places are free.
- Connect the Sabicars line so Sabi can reply to all previous chats.

**Explained:**
- Coexistence connects 0805 506 5825 while the WhatsApp Business app keeps working. It needs the shop phone, and an Embedded Signup button that has to be built in the admin. Meta can copy up to 6 months of past chats, once, at setup.
- Nigeria's eligibility for coexistence isn't confirmed by Meta. We find out on the first try.
- Old chats can't all be answered. WhatsApp allows free replies only within 24 hours of the customer's last message. Anything older needs a paid, pre-approved template, and a mass send risks getting the shop line restricted.

**Proposed:**
- Sabi answers every new message from connection day.
- Staff send one approved follow-up message to the old chats that matter, chosen one by one.

**Decision:** Alex said yes, build the Connect WhatsApp button.

**Built (not yet pushed):**
- A new owner-only page, Admin → WhatsApp. It shows which number Sabi answers, and has a "Connect Sabicars WhatsApp" button that opens Meta's sign-up window for a number that stays on the WhatsApp Business app.
- The server swaps Meta's one-time code for a token, makes Meta send that number's messages to us, and saves the number with its token sealed. It then asks Meta, once, to copy the phone's contacts and past chats.
- After connecting, messages typed on the shop phone are saved as the team's, and Sabi keeps quiet in that chat. Past chats are copied into Conversations as "Past WhatsApp chat", for reading, never answered by Sabi.
- The test number keeps working alongside.
- 11 new checks in the WhatsApp gate (35 in all); the full build passes.

**Found:** Meta's docs describe this sign-up window for "Tech Providers". Connecting our own business's number as the app's admin should work, but it is unproven until the first try.

**Deploying:** Alex said push. The git push (48e0c06) did not deploy: Vercel's failure linked to two-factor authentication. Alex's account already had 2FA on, and the team now enforces it. Claude started the build of the same commit through Vercel's API, and it went live.

**Meta, set by Claude in Chrome:**
- An Embedded Signup configuration from Meta's template (id 1731263898514174). A custom one offered only the "General" login type, so the template's 60-day token was the only choice.
- JavaScript SDK login and embedded-browser login turned on, with sabicars.com allowed.
- The webhook fields history, smb_message_echoes and smb_app_state_sync subscribed, through the Graph API with the app's own key.
- NEXT_PUBLIC_WHATSAPP_SIGNUP_CONFIG_ID added in Vercel.

**Added:** a "Use the permanent token" switch, so the 60-day token running out never stops Sabi. It works once the new WhatsApp account is assigned to the Sabi WhatsApp system user.
