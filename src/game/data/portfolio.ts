// All portfolio content lives here. Edit freely. Anything marked [placeholder] still needs real info.
export const profile = {
  name: "Anandhu Krishnan",
  title: "B.Tech CSE student · Full-stack builder · Open-source & community leader",
  college: "MBCCET, Peermade, Kerala",
  about: [
    "Anandhu Krishnan is a B.Tech Computer Science student at MBCCET, Peermade, Kerala.",
    "He builds full-stack web apps, leads open-source and student communities, and loves turning ideas into things people can use.",
  ],
  funFact: "[placeholder] Add a fun fact about Anandhu here.",
  portrait: "av_2",
};

export const techStack = [
  "JavaScript", "React", "Next.js", "HTML5/CSS3", "Supabase", "PostgreSQL/Neon",
  "Python", "C", "Linux Arch/Garuda", "Git", "Vercel", "Figma",
];

export type Project = {
  id: string; name: string; summary: string; stack: string[]; features: string[];
  role: string; liveUrl: string; repoUrl: string; images: string[];
  npc: { name: string; portrait: string; lines: string[] }; color: string;
};

export const projects: Project[] = [
  { id: "automata", name: "AutomatA", color: "#3a7bd5",
    summary: "Connected vehicle health monitoring and emergency breakdown dispatch web platform with an interactive 3D vehicle viewer and doorstep service booking.",
    stack: ["[placeholder] tech stack"], features: ["Vehicle health monitoring", "Emergency breakdown dispatch", "Interactive 3D vehicle viewer", "Doorstep service booking"],
    role: "[placeholder] Anandhu's role", liveUrl: "", repoUrl: "https://github.com/Anandhu0724",
    images: ["assets/projects/automata-1.jpg", "assets/projects/automata-2.jpg"],
    npc: { name: "Mechanic Mira", portrait: "av_14", lines: ["Welcome to the AutomatA garage!", "AutomatA watches over vehicle health and sends help fast when a breakdown happens.", "Check the terminal to see the live site and the code."] } },
  { id: "spotsafe", name: "SpotSafe (MBCCET PACE)", color: "#e94f37",
    summary: "Crowdsourced Kerala road safety black-spot mapping web app.",
    stack: ["Leaflet", "OpenStreetMap", "Supabase"], features: ["Crowdsourced black-spot reports", "Map of Kerala road danger zones"],
    role: "[placeholder] Anandhu's role", liveUrl: "", repoUrl: "https://github.com/Anandhu0724",
    images: ["assets/projects/spotsafe-1.jpg"],
    npc: { name: "Officer Ravi", portrait: "av_20", lines: ["Drive safe, {name}!", "SpotSafe lets people mark dangerous road black-spots across Kerala on a shared map.", "It's built with Leaflet, OpenStreetMap and Supabase."] } },
  { id: "lokantar", name: "Lokantar", color: "#c48b2c",
    summary: "Cultural heritage and tourism exchange platform built for YIP 9.0.",
    stack: ["[placeholder] tech stack"], features: ["Cultural heritage exchange", "Tourism discovery"],
    role: "[placeholder] Anandhu's role", liveUrl: "", repoUrl: "https://github.com/Anandhu0724",
    images: ["assets/projects/lokantar-1.jpg"],
    npc: { name: "Guide Lakshmi", portrait: "av_35", lines: ["Namaskaram! Welcome to Lokantar.", "It connects people with cultural heritage and tourism. It was built for YIP 9.0."] } },
  { id: "snehakoodu", name: "Project Snehakoodu", color: "#d36ba6",
    summary: "3D glassmorphic community donation drive portal for clothes, books, and toys.",
    stack: ["[placeholder] tech stack"], features: ["Donation drives for clothes, books and toys", "3D glassmorphic interface"],
    role: "[placeholder] Anandhu's role", liveUrl: "", repoUrl: "https://github.com/Anandhu0724",
    images: ["assets/projects/snehakoodu-1.jpg"],
    npc: { name: "Volunteer Anu", portrait: "av_12", lines: ["Snehakoodu means 'nest of love'.", "This portal runs community donation drives for clothes, books and toys."] } },
  { id: "elamsahayi", name: "Elam Sahayi", color: "#3f9b4a",
    summary: "AI-vision-assisted smart cardamom harvesting and plantation monitoring rover concept.",
    stack: ["[placeholder] tech stack"], features: ["AI vision for cardamom harvesting", "Plantation monitoring rover"],
    role: "[placeholder] Anandhu's role", liveUrl: "", repoUrl: "https://github.com/Anandhu0724",
    images: ["assets/projects/elamsahayi-1.jpg"],
    npc: { name: "Farmer Joseph", portrait: "av_13", lines: ["Cardamom grows all over these Idukki hills.", "Elam Sahayi is a rover concept that uses AI vision to help harvest and monitor plantations."] } },
  { id: "rudhirasena", name: "MBCCET Rudhirasena & TreeTag", color: "#b3242f",
    summary: "Campus blood donor directory web app and scroll-storytelling sapling plantation tracker.",
    stack: ["[placeholder] tech stack"], features: ["Campus blood donor directory", "Scroll-storytelling sapling tracker (TreeTag)"],
    role: "[placeholder] Anandhu's role", liveUrl: "", repoUrl: "https://github.com/Anandhu0724",
    images: ["assets/projects/rudhirasena-1.jpg", "assets/projects/treetag-1.jpg"],
    npc: { name: "Nurse Sara", portrait: "av_36", lines: ["Every drop counts!", "Rudhirasena is a campus blood donor directory. TreeTag tracks the saplings we plant, told as a scroll story."] } },
];

export type Club = { id: string; name: string; role: string; period: string; description: string; events: string[]; photos: string[]; npc: { name: string; portrait: string }; color: string };
export const clubs: Club[] = [
  { id: "nss", name: "NSS Unit 180 MBCCET", role: "Volunteer Secretary", period: "[placeholder] period", description: "National Service Scheme unit of MBCCET.", events: ["Saptadina Sahvasa Camp", "Raksha blood donation camps", "RUN FREE anti-substance-abuse campaign"], photos: ["assets/clubs/nss-1.jpg"], npc: { name: "NSS Officer", portrait: "av_29" }, color: "#2b4c9b" },
  { id: "iic", name: "IIC", role: "Student Convenor and Innovation Ambassador", period: "[placeholder] period", description: "Institution's Innovation Council.", events: ["[placeholder] events"], photos: [], npc: { name: "IIC Mentor", portrait: "av_33" }, color: "#f29e1b" },
  { id: "iedc", name: "EDC & Helios IEDC", role: "Lead; Quality and Operation Sub Lead", period: "[placeholder] period", description: "Entrepreneurship Development Cell and Helios IEDC.", events: ["[placeholder] events"], photos: [], npc: { name: "IEDC Coordinator", portrait: "av_37" }, color: "#e3562a" },
  { id: "nest", name: "KSUM IEDC NEST (Idukki) & WINGS", role: "District Member", period: "[placeholder] period", description: "Kerala Startup Mission's IEDC NEST for Idukki district, and WINGS.", events: ["[placeholder] events"], photos: [], npc: { name: "NEST Member", portrait: "av_30" }, color: "#7a3fb0" },
  { id: "foss", name: "FOSS MBCCET", role: "Media Coordinator and community lead", period: "[placeholder] period", description: "Free and Open Source Software community of MBCCET.", events: ["[placeholder] events"], photos: [], npc: { name: "Tux Fan Nikhil", portrait: "av_11" }, color: "#2f8f5b" },
  { id: "tourism", name: "Tourism Club", role: "Lead", period: "[placeholder] period", description: "Tourism club of MBCCET.", events: ["[placeholder] events"], photos: [], npc: { name: "Traveller Devika", portrait: "av_34" }, color: "#1f9bb3" },
  { id: "mulearn", name: "µLearn MBCCET (MBC:80)", role: "Past lead", period: "[placeholder] period", description: "µLearn campus chapter.", events: ["[placeholder] events"], photos: [], npc: { name: "µLearn Buddy", portrait: "av_7" }, color: "#4a63d8" },
  { id: "campusclubs", name: "Campus Space, Editorial & AI clubs", role: "Volunteer", period: "[placeholder] period", description: "Space, Editorial and AI clubs on campus.", events: ["[placeholder] events"], photos: [], npc: { name: "Club Volunteer", portrait: "av_40" }, color: "#3b3f58" },
  { id: "pastroles", name: "Rudhirasena, BridgeGap & Magazine", role: "Past coordinator (Rudhirasena), past representative (BridgeGap), past editor (college magazine)", period: "[placeholder] period", description: "Blood donor unit, BridgeGap and the college magazine.", events: ["[placeholder] events"], photos: [], npc: { name: "Editor Meera", portrait: "av_39" }, color: "#8c2f39" },
];

export type Memory = { id: string; title: string; year: string; caption: string; image: string };
export const memories: Memory[] = [
  { id: "m1", title: "Saptadina Sahvasa Camp", year: "[placeholder] year", caption: "NSS seven-day camp. [placeholder] story", image: "assets/memories/nss-camp.jpg" },
  { id: "m2", title: "Raksha Blood Donation Camp", year: "[placeholder] year", caption: "[placeholder] story", image: "assets/memories/raksha.jpg" },
  { id: "m3", title: "RUN FREE Campaign", year: "[placeholder] year", caption: "Anti-substance-abuse run. [placeholder] story", image: "assets/memories/runfree.jpg" },
  { id: "m4", title: "NASA Space Apps Challenge 2026", year: "2026", caption: "Participant. [placeholder] story", image: "assets/memories/spaceapps.jpg" },
  { id: "m5", title: "Hack Till Dawn", year: "[placeholder] year", caption: "Co-organizer. [placeholder] story", image: "assets/memories/htd.jpg" },
  { id: "m6", title: "µQuest Entrepreneurship Sprint", year: "[placeholder] year", caption: "Top winner. [placeholder] story", image: "assets/memories/muquest.jpg" },
];
export const hiddenMemories: Memory[] = [
  { id: "h1", title: "Time Capsule memory", year: "[placeholder]", caption: "[placeholder] A hidden memory goes here.", image: "assets/memories/capsule.jpg" },
];

export type Badge = { id: string; name: string; color: string; items: string[]; photos: string[] };
export const badges: Badge[] = [
  { id: "oss", name: "Open-Source Badge", color: "#2f8f5b", items: ["Lead, FOSS Club MBCCET"], photos: [] },
  { id: "service", name: "Service Badge", color: "#2b4c9b", items: ["NSS Unit 180 MBCCET"], photos: [] },
  { id: "innovation", name: "Innovation Badge", color: "#f29e1b", items: ["IIC", "EDC", "Helios IEDC", "KSUM IEDC NEST"], photos: [] },
  { id: "hackathon", name: "Hackathon Badge", color: "#c0392b", items: ["NASA International Space Apps Challenge 2026 participant", "Co-organizer of Hack Till Dawn", "Co-organizer of DECENDA CTF", "Top winner at µQuest Entrepreneurship Sprint", "KSUM INNOVISA selectee"], photos: [] },
];

export const hackathons = [
  { name: "NASA International Space Apps Challenge 2026", role: "Participant" },
  { name: "Hack Till Dawn", role: "Co-organizer" },
  { name: "DECENDA CTF", role: "Co-organizer" },
  { name: "µQuest Entrepreneurship Sprint", role: "Top winner" },
  { name: "KSUM INNOVISA", role: "Selectee" },
];

export type Friend = { id: string; name: string; role: string; howTheyHelped: string; dialogue: string[]; portrait: string };
export const friends: Friend[] = [1, 2, 3, 4, 5].map((i) => ({
  id: `f${i}`, name: `[Friend ${i} name]`, role: "[placeholder] mentor / teammate / friend",
  howTheyHelped: "[placeholder] how they helped Anandhu",
  dialogue: [`Hi {name}! I'm [Friend ${i} name].`, "[placeholder] Tell the story of how I helped Anandhu here."],
  portrait: ["av_1", "av_15", "av_38", "av_27", "av_49"][i - 1] ?? "av_1",
}));

export const contact = {
  email: "ananthuk012@gmail.com",
  github: "https://github.com/Anandhu0724",
  linkedin: "https://linkedin.com/in/Anandhu0724",
  medium: "https://medium.com/@ananthuk012",
  resume: "", // [placeholder] add a resume URL
  whatsapp: "https://wa.me/" + ["91", "9994", "420724"].join("") + "?text=" + encodeURIComponent("Hi Anandhu, I explored your world and would like to talk!"),
  classic: "https://anandhu0724.vercel.app",
};

export const npcLines = {
  welcome: "Welcome, {name}! This world was created by Anandhu Krishnan. Explore it to learn about him.",
  lab: ["I study full-stack apps here.", "Anandhu ships full-stack apps with Supabase and deploys them on Vercel."],
  pond: ["Ever tried Linux?", "Anandhu dual-boots Arch and Garuda Linux, and loves lightweight systems."],
  gym: ["Training hard?", "Anandhu trains at campus hackathons, open source, and community building!"],
  diver: ["Blub! Nice suit, {name}.", "There's a treasure chest and a time capsule somewhere down here."],
  summit: ["You made it to the top!", "Anandhu says: the view is always worth the climb."],
};

export const guideIntro = [
  "Hi {name}! I'm the guide of this world.",
  "This is Anandhu's house. He's a B.Tech CSE student at MBCCET, Peermade, Kerala.",
  "He's a full-stack builder and an open-source and community leader.",
];

export const fallbackRepos = [
  { name: "GitHub profile", description: "Couldn't load repositories right now. Visit the profile to see them all.", language: "", stars: 0, url: "https://github.com/Anandhu0724" },
];

// Photos you have actually added under public/ (e.g. "assets/projects/automata-1.jpg").
// Paths not listed here show a "Screenshot coming soon" placeholder instead of a broken image.
export const availableImages = new Set<string>([]);
