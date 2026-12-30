/* =========================================================
   SITE CONTENT: edit this file to change teams, leaders,
   social links and past retreats.
   Text can be a plain string, or { en: "...", am: "..." }.
   ========================================================= */

export const SOCIAL = {
  instagram: { url: "https://www.instagram.com/jga.ministry/", handle: "@jga.ministry" },
  tiktok: { url: "https://www.tiktok.com/@jga_youngadultsministry", handle: "@jga_youngadultsministry" },
};

export const CONTACT = {
  address: "[Church street address], Toronto, ON [Postal code]", // TODO
  email: "youth@example.com",                                      // TODO
  phone: "+1 (000) 000-0000",                                      // TODO
};

/* ---------- Teams (teams.html) ---------- */
export const TEAMS = [
  {
    id: "worship", icon: "🎤", color: "c-navy",
    name: { en: "Worship Team", am: "የአምልኮ ቡድን" },
    tagline: { en: "Leading our generation into God’s presence", am: "ትውልዳችንን ወደ እግዚአብሔር ሀልዎት መምራት" },
    about: "Singers and musicians who lead worship at Saturday programs, retreats and special events, in English and Amharic.",
    does: ["Lead worship every Saturday", "Weekly rehearsal & prayer", "Write and learn new songs together"],
    meets: "Rehearsal · Fridays 7 PM",
    verse: "John 4:24",
  },
  {
    id: "prayer", icon: "🙏", color: "c-red",
    name: { en: "Prayer Team", am: "የጸሎት ቡድን" },
    tagline: { en: "United through prayer", am: "በጸሎት አንድ መሆን" },
    about: "The heartbeat of the ministry. We pray for every program, every event and every prayer request that comes in.",
    does: ["Pray before every program", "Follow up on prayer requests", "Lead monthly prayer nights"],
    meets: "Before every Saturday program",
    verse: "Matthew 7:7",
  },
  {
    id: "media", icon: "🎬", color: "c-gold",
    name: { en: "Media Team", am: "የሚዲያ ቡድን" },
    tagline: { en: "Telling the story with creativity", am: "ታሪኩን በፈጠራ መንገር" },
    about: "Photographers, videographers, designers and editors who run our Instagram and TikTok, capture retreats and handle sound and slides.",
    does: ["Photos & videos at events", "Instagram & TikTok content", "Slides, sound and livestream"],
    meets: "Planning · first Sunday of the month",
    verse: "Colossians 3:23",
  },
  {
    // TODO: choose the final name for this team (deacons / serving team)
    id: "serving", icon: "🤝", color: "c-green",
    name: { en: "Serving Team", am: "የአገልግሎት ቡድን" },
    tagline: { en: "Serving with our hands and hearts", am: "በእጃችንና በልባችን ማገልገል" },
    about: "Like the deacons in Acts 6, this team makes everything run: setting up, welcoming, serving food and caring for every detail.",
    does: ["Set up and clean up programs", "Welcome and usher guests", "Food and logistics for events and retreats"],
    meets: "30 minutes before every program",
    verse: "Acts 6:3",
  },
  {
    id: "outreach", icon: "🌍", color: "c-purple",
    name: { en: "Outreach Team", am: "የወንጌል ሥርጭት ቡድን" },
    tagline: { en: "Sharing God’s love in our city", am: "የእግዚአብሔርን ፍቅር በከተማችን ማካፈል" },
    about: "Taking the gospel beyond our walls: inviting friends, serving in the GTA and planning outreach events.",
    does: ["Community service days", "Evangelism & invitation nights", "Christmas & Easter outreach"],
    meets: "Monthly",
    verse: "Matthew 28:19",
  },
  {
    id: "bible", icon: "📖", color: "c-teal",
    name: { en: "Bible Study Team", am: "የመጽሐፍ ቅዱስ ጥናት ቡድን" },
    tagline: { en: "Growing deeper in the Word", am: "በቃሉ ጠልቆ ማደግ" },
    about: "Leaders who prepare and lead small-group Bible studies, and walk with new believers.",
    does: ["Lead small groups", "Prepare study guides", "Mentor new believers"],
    meets: "Every 2nd Wednesday",
    verse: "2 Timothy 3:16",
  },
];

/* ---------- Leaders (about.html) ---------- */
export const LEADERS = [
  { name: "Pastor Name", role: "Youth Pastor", photo: "" },
  { name: "Leader Name", role: "Youth Coordinator", photo: "" },
  { name: "Leader Name", role: "Young Adults Lead", photo: "" },
  { name: "Leader Name", role: "Worship Leader", photo: "" },
];

/* ---------- Sample past retreats (DEMO MODE ONLY) ----------
   Real retreats are added by leaders in the Leaders Dashboard
   (admin.html → "Past retreats"), with photo uploads and video links.
   These two samples only fill the demo so you can see the page. */
export const SAMPLE_RETREATS = [
  {
    year: 2026,
    title: "Summer Retreat 2026",
    theme: "Rooted",
    verse: "“So then, just as you received Christ Jesus as Lord, continue to live your lives in him, rooted and built up in him.” Colossians 2:6–7",
    dates: "July 24 – 26, 2026",
    location: "Camp name, Ontario",
    attendees: 85,
    summary: "Three days by the lake with worship under the stars, powerful teaching on being rooted in Christ, small groups, sports and a lot of laughter. Twelve young people gave their lives to Jesus and nine were baptized on the last morning.",
    guests: [
      { name: "Guest Speaker", role: "Main speaker", photo: "" },
      { name: "Guest Worship Leader", role: "Worship", photo: "" },
      { name: "Guest Pastor", role: "Q&A panel", photo: "" },
    ],
    highlights: ["Lakeside worship night", "12 salvations & 9 baptisms", "Youth vs. leaders soccer match", "Testimony night"],
    testimonies: [
      { quote: "I came not knowing anyone and left with a family. The worship night changed something in me.", name: "Retreat attendee" },
      { quote: "The teaching on being rooted helped me understand what it really means to follow Jesus.", name: "Retreat attendee" },
    ],
    photos: [
      { src: "", caption: "Worship night" }, { src: "", caption: "Group photo" }, { src: "", caption: "Baptisms" },
      { src: "", caption: "Small groups" }, { src: "", caption: "Soccer match" }, { src: "", caption: "Campfire" },
    ],
    videos: [{ youtube: "", title: "Retreat recap video" }],
  },
  {
    year: 2025,
    title: "Winter Retreat 2025",
    theme: "Set Apart",
    verse: "“But you are a chosen people, a royal priesthood, a holy nation, God’s special possession.” 1 Peter 2:9",
    dates: "February 14 – 16, 2025",
    location: "Retreat centre, Ontario",
    attendees: 60,
    summary: "A weekend in the snow focused on identity in Christ and living set apart in school, work and online. Late-night prayer, skating, and our first retreat with a full Amharic worship night.",
    guests: [
      { name: "Guest Speaker", role: "Main speaker", photo: "" },
      { name: "Guest Speaker", role: "Workshop: faith & social media", photo: "" },
    ],
    highlights: ["Amharic worship night", "Workshop on faith & social media", "Skating & snow games"],
    testimonies: [{ quote: "I finally understood that my identity is in Christ, not in what people think of me.", name: "Retreat attendee" }],
    photos: [{ src: "", caption: "Worship" }, { src: "", caption: "Snow games" }, { src: "", caption: "Group photo" }, { src: "", caption: "Prayer night" }],
    videos: [{ youtube: "", title: "Highlights" }],
  },
];
