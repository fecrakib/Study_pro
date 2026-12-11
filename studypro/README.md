# StudyPro – ইনস্টল গাইড (ধাপে ধাপে)

GitHub নিজে APK বানিয়ে দেয়, ডাউনলোড করে ফোনে ইনস্টল করবে। Android Studio লাগে না।

## ধাপ ১: GitHub রিপোজিটরি বানাও
1. github.com এ লগইন করে **New repository** চাপো।
2. নাম দাও `studypro`, **Public** রাখো, **Create repository** চাপো।
3. **uploading an existing file** লিংকে ক্লিক করো।
4. এই জিপের ভেতরের সব ফাইল ও ফোল্ডার (`www`, `signing`, `.github`, `apps-script`, `package.json`, `capacitor.config.json`, `.gitignore`) টেনে আনো। জিপ ফাইল নিজে আপলোড করো না, আগে ফোনে/পিসিতে Extract করো।
5. `.github` ফোল্ডার ফোনের ফাইল ম্যানেজারে লুকানো থাকতে পারে। না দেখা গেলে "Show hidden files" অন করো, অথবা GitHub-এ **Add file → Create new file** দিয়ে নাম লেখো `.github/workflows/build-apk.yml` এবং ভেতরের লেখা কপি-পেস্ট করো।
6. নিচে **Commit changes** চাপো।

## ধাপ ২: APK ডাউনলোড করো
1. **Actions** ট্যাবে `Build APK` খোলো। প্রথমবার ৫–১০ মিনিট লাগে।
2. সবুজ টিক এলে ওই রানে ক্লিক করো, নিচে **Artifacts → StudyPro-APK** ডাউনলোড করো (জিপ আকারে আসবে, Extract করলে `app-debug.apk`)।
3. রান না হলে: **Actions → Build APK → Run workflow**।

## ধাপ ৩: ফোনে ইনস্টল
ফাইলে ট্যাপ করো, "Install unknown apps" এ অনুমতি দাও, তারপর Install।

## আপডেট দেওয়ার নিয়ম
`www/index.html` বদলে Commit করলে APK নতুন করে তৈরি হয়। APK আগের অ্যাপের ওপরেই ইনস্টল হবে এবং ডাটা থাকবে, কারণ `signing/debug.keystore` সবসময় একই। এই ফাইল ডিলিট বা বদলাবে না।

## Google Sheet সিঙ্ক (ডাটা ইনপুট ও ব্যাকআপ)
কাজ করে এভাবে: Sheet-এ `Subjects`, `Questions`, `Notes`, `Exams` ট্যাব তৈরি হয়। অ্যাপে যা যোগ করবে Sheet-এ যাবে, আর Sheet-এ যা পেস্ট করবে অ্যাপে আসবে। অ্যাপ আনইনস্টল করলেও Sheet থেকে সব ফিরে পাবে।

**একবারের সেটআপ**
1. sheets.google.com এ একটি **ফাঁকা Sheet** বানাও (নাম যেকোনো)। উপরের ব্রাউজার লিংকটি কপি করে রাখো।
2. script.google.com → **New project**। `apps-script/Code.gs` এর পুরো লেখা কপি করে পেস্ট করো।
3. `CHANGE_ME_TO_A_SECRET` এর জায়গায় নিজের গোপন শব্দ বসাও। **Save** করো। Sheet একই Google অ্যাকাউন্টের হতে হবে।
4. **Deploy → New deployment → Web app**। Execute as: **Me**, Who has access: **Anyone**। **Deploy** চাপো।
5. অনুমতি চাইলে **Authorize access → Advanced → Go to project (unsafe) → Allow** (এটা তোমার নিজের স্ক্রিপ্ট)।
6. **Web app URL** কপি করো।
7. StudyPro → **More → Google Sheet sync** এ তিনটি ঘর পূরণ করো: Sheet লিংক, Web app URL, গোপন শব্দ।
8. প্রথমে **More → Load sample data** চাপো, তারপর **Sync now**। Sheet-এ সব টেবিল ও কলাম তৈরি হয়ে যাবে, `Guide` ট্যাবে নিয়ম লেখা থাকবে।
9. অ্যাপের sample প্রশ্ন ও নোট (ডামি) চাইলে মুছে ফেলো, Sync করো।

**প্রতিদিনের ব্যবহার**
- অ্যাপে প্রশ্ন বা নোট যোগ করলে ২০ সেকেন্ড পর নিজে সিঙ্ক হয় (অনলাইনে থাকলে)। চাইলে **Sync now** চাপো।
- বড় সংখ্যায় প্রশ্ন দিতে Sheet-এর `Questions` ট্যাবে নিচের খালি সারিতে পেস্ট করো। `id` ঘর ফাঁকা রাখো। তারপর অ্যাপে **Sync now**।
- `answer` ঘরে A/B/C/D, `type` ঘরে MCQ বা Written, `difficulty` ঘরে Easy/Medium/Hard লেখো।
- Sheet-এ নতুন subject নাম লিখলে অ্যাপে নিজে থেকে নতুন subject হয়।
- দুই জায়গায় একই প্রশ্ন বদলালে Sheet-এর বদলানো সংস্করণ জেতে। Sheet-এ না বদলালে অ্যাপের সংস্করণ জেতে।
- অ্যাপে কিছু মুছলে সিঙ্কে Sheet থেকেও মুছে যায়। Sheet থেকে সারি মুছলে অ্যাপ আবার ফিরিয়ে দেবে। তাই মুছতে চাইলে অ্যাপ থেকে মোছো।
- **Load from Sheet** অ্যাপের সব ডাটা Sheet দিয়ে বদলে দেয় (নতুন ফোনে প্রথমবার এটা ব্যবহার করো)। **Send to Sheet** Sheet-এর সব ডাটা অ্যাপ দিয়ে বদলে দেয়।

**গুরুত্বপূর্ণ**
- ChatGPT থেকে কপি করা টেবিল, রঙ ও ছবি Sheet-এর ঘরে সাধারণ লেখা হয়ে যায়। তাই এগুলো অ্যাপের Explanation বা Notes বক্সে পেস্ট করো, তাহলে হুবহু থাকবে এবং HTML হয়ে Sheet-এ জমা হবে।
- Sheet-এ লেখা `**বোল্ড**` অ্যাপে বোল্ড হয়। নতুন লাইন আলাদা লাইন হয়। চাইলে ঘরে সরাসরি HTML (টেবিলসহ) লিখতে পারো।
- অ্যাপ-তৈরি সারির `question` ও `explanation` ঘরে HTML ট্যাগ দেখা যাবে, এটা স্বাভাবিক।
- একটি ঘরে ৫০,০০০ অক্ষরের সীমা আছে। বেশি বড় লেখা (ছবিসহ) Google Drive-এ জমা হয়, সমস্যা নেই।
- Code.gs বদলালে **Deploy → Manage deployments → Edit → New version** করে আবার Deploy করো।
- তবুও মাঝে মাঝে **More → Export JSON backup** করে রেখো।

## সীমাবদ্ধতা
- APK ডিবাগ সাইনড, Play Store এর জন্য নয়। ব্যক্তিগত ব্যবহারে সমস্যা নেই।
- Sheet লিংক ও Web app URL/token কাউকে দিও না। Sheet-এ তোমার সব প্রশ্ন থাকে।
