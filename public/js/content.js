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

/* ---------- Background videos (silent, looping) ----------
   To use your own: upload an MP4 to DigitalOcean Spaces, put its link in src, and delete the credit line.
   Best: 10 to 30 seconds, 1280×720, no sound, under 8 MB. For the round one, keep people in the middle. */
export const VIDEOS = {
  home: {
    src: "https://upload.wikimedia.org/wikipedia/commons/transcoded/6/62/Toronto_Skyline2.webm/Toronto_Skyline2.webm.720p.vp9.webm", // TODO: placeholder
    credit: { text: "Video: LeoTor, CC BY 4.0", url: "https://commons.wikimedia.org/wiki/File:Toronto_Skyline2.webm" },
  },
  about: {
    src: "https://upload.wikimedia.org/wikipedia/commons/transcoded/b/b2/CN_Tower_Skywalk_in_Toronto.webm/CN_Tower_Skywalk_in_Toronto.webm.480p.vp9.webm", // TODO: placeholder
    credit: { text: "Video: Lucastphotography, CC BY 4.0", url: "https://commons.wikimedia.org/wiki/File:CN_Tower_Skywalk_in_Toronto.webm" },
  },
};

/* ---------- Teams (teams.html) ---------- */
export const TEAMS = [
  {
    id: "prayer", icon: "🙏",
    name: { en: "Prayer Team", am: "የጸሎት ቡድን" },
    tagline: { en: "United through prayer", am: "በጸሎት አንድ መሆን" },
    about: "The heartbeat of the ministry. We pray for every program, every event and every prayer request that comes in.",
    does: ["Pray for every program and event", "Pray for the requests people send us", "Lead the ministry in prayer"],
    verse: "Matthew 7:7",
  },
  {
    id: "worship", icon: "🎤",
    name: { en: "Worship Team", am: "የአምልኮ ቡድን" },
    tagline: { en: "Leading our generation into God’s presence", am: "ትውልዳችንን ወደ እግዚአብሔር ሀልዎት መምራት" },
    about: "Singers and musicians who lead worship at Saturday programs, retreats and special events.",
    does: ["Lead worship on Saturdays", "Rehearse and pray together", "Lead worship at retreats and events"],
    verse: "John 4:24",
  },
  {
    id: "media", icon: "🎬",
    name: { en: "Media Team", am: "የሚዲያ ቡድን" },
    tagline: { en: "Telling the story with creativity", am: "ታሪኩን በፈጠራ መንገር" },
    about: "Photographers, videographers, designers and editors who run our Instagram and TikTok, capture retreats and handle sound and slides.",
    does: ["Photos & videos at events", "Instagram & TikTok content", "Slides and sound"],
    verse: "Colossians 3:23",
  },
  {
    id: "deacon", icon: "🤝",
    name: { en: "Deacon Team", am: "የዲያቆናት ቡድን" },
    tagline: { en: "Serving with our hands and hearts", am: "በእጃችንና በልባችን ማገልገል" },
    about: "Like the deacons in Acts 6, this team makes everything run: setting up, welcoming, serving food and caring for every detail.",
    does: ["Set up and clean up programs", "Welcome and usher guests", "Food and logistics for events and retreats"],
    verse: "Acts 6:3",
  },
];

/* ---------- Leaders (about.html) ----------
   role is optional, for example role: "Worship leader". photo is a link to a square picture. */
export const LEADERS = [
  { name: "Birukti", role: "", photo: "" },
  { name: "Nathnael", role: "", photo: "" },
  { name: "Beka", role: "", photo: "" },
  { name: "Kuka", role: "", photo: "" },
  { name: "Mafi", role: "", photo: "" },
  { name: "Nahom", role: "", photo: "" },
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
