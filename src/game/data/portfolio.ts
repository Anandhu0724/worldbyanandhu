// TODO: all [placeholder] fields require owner input. Never invent missing facts.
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
  portrait: "/game-assets/anandhu-official-profile.jpeg",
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
    role: "Creator & Full-Stack Developer", liveUrl: "https://spotsafe1.vercel.app", repoUrl: "https://github.com/Anandhu0724/SpotSafe",
    images: ["/assets/projects/spotsafe.png"],
    npc: { name: "Officer Ravi", portrait: "av_20", lines: ["Drive safe, {name}!", "SpotSafe lets people mark dangerous road black-spots across Kerala on a shared map.", "It's built with Leaflet, OpenStreetMap and Supabase."] } },
  { id: "lokantar", name: "Lokantar", color: "#c48b2c",
    summary: "Cultural heritage and tourism exchange platform built for YIP 9.0.",
    stack: ["[placeholder] tech stack"], features: ["Cultural heritage exchange", "Tourism discovery"],
    role: "[placeholder] Anandhu's role", liveUrl: "", repoUrl: "https://github.com/Anandhu0724",
    images: ["assets/projects/lokantar-1.jpg"],
    npc: { name: "Guide Lakshmi", portrait: "av_35", lines: ["Namaskaram! Welcome to Lokantar.", "It connects people with cultural heritage and tourism. It was built for YIP 9.0."] } },
  { id: "snehakoodu", name: "Project Snehakoodu", color: "#d36ba6",
    summary: "3D glassmorphic community donation drive portal for clothes, books, and toys.",
    stack: ["TypeScript", "Vercel"], features: ["Donation drives for clothes, books and toys", "3D glassmorphic interface"],
    role: "Creator & Full-Stack Developer", liveUrl: "https://snehakoodu-3d.vercel.app", repoUrl: "https://github.com/Anandhu0724/snehakoodu",
    images: ["/assets/projects/snehakoodu.jpg"],
    npc: { name: "Volunteer Anu", portrait: "av_12", lines: ["Snehakoodu means 'nest of love'.", "This portal runs community donation drives for clothes, books and toys."] } },
  { id: "elamsahayi", name: "Elam Sahayi", color: "#3f9b4a",
    summary: "AI-vision-assisted smart cardamom harvesting and plantation monitoring rover concept.",
    stack: ["[placeholder] tech stack"], features: ["AI vision for cardamom harvesting", "Plantation monitoring rover"],
    role: "[placeholder] Anandhu's role", liveUrl: "", repoUrl: "https://github.com/Anandhu0724",
    images: ["assets/projects/elamsahayi-1.jpg"],
    npc: { name: "Farmer Joseph", portrait: "av_13", lines: ["Cardamom grows all over these Idukki hills.", "Elam Sahayi is a rover concept that uses AI vision to help harvest and monitor plantations."] } },
  { id: "rudhirasena", name: "MBCCET Rudhirasena & TreeTag", color: "#b3242f",
    summary: "Campus blood donor directory web app and scroll-storytelling sapling plantation tracker (Oru Thai).",
    stack: ["TypeScript", "CSS", "Vercel"], features: ["Campus blood donor directory", "Scroll-storytelling sapling tracker (TreeTag / Oru Thai)"],
    role: "Creator & Developer", liveUrl: "https://nrpf-mbccet.vercel.app", repoUrl: "https://github.com/Anandhu0724/nrpf-mbccet",
    images: ["/assets/projects/oru-thai-nrpf.jpg"],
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

export type Memory = { id: string; title: string; year: string; caption: string; image: string; consent: boolean; photoCredit: string };
export const memories: Memory[] = [
  { id: "m1", title: "Saptadina Sahvasa Camp", year: "[placeholder] year", caption: "NSS seven-day camp. [placeholder] story", image: "assets/memories/nss-camp.jpg" },
  { id: "m2", title: "Raksha Blood Donation Camp", year: "[placeholder] year", caption: "[placeholder] story", image: "assets/memories/raksha.jpg" },
  { id: "m3", title: "RUN FREE Campaign", year: "2026", caption: "Anti-substance-abuse run. Anandhu also built the RUN FREE Marathon website (runfree2027.vercel.app).", image: "/assets/projects/runfree.jpg" },
  { id: "m4", title: "NASA Space Apps Challenge 2026", year: "2026", caption: "Participant — Into The Remnants interactive space story.", image: "/assets/projects/into-the-remnants.jpg" },
  { id: "m5", title: "Hack Till Dawn", year: "[placeholder] year", caption: "Co-organizer. [placeholder] story", image: "assets/memories/htd.jpg" },
  { id: "m6", title: "µQuest Entrepreneurship Sprint", year: "[placeholder] year", caption: "Top winner. [placeholder] story", image: "assets/memories/muquest.jpg" },
].map((m) => ({ ...m, consent: false, photoCredit: "[placeholder] Photo credits and permissions" }));
export const hiddenMemories: Memory[] = [
  { id: "h1", title: "Time Capsule memory", year: "[placeholder]", caption: "[placeholder] A hidden memory goes here.", image: "assets/memories/capsule.jpg" },
].map((m) => ({ ...m, consent: false, photoCredit: "[placeholder] Photo credits and permissions" }));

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

export type Friend = { id: string; name: string; role: string; howTheyHelped: string; dialogue: string[]; portrait: string; image: string; consent: boolean; photoCredit: string };
export const friends: Friend[] = [
  { id: "f1", name: "Alen Shince", role: "Designing friend", howTheyHelped: "[placeholder] how they helped Anandhu", dialogue: ["Hi {name}! I'm Alen Shince \u2014 designing friend of Anandhu."], portrait: "av_1" },
  { id: "f2", name: "Ashvel Ipe", role: "OS friend \u00b7 teammate in Team Kalamadamzz (Useless Project 3.0)", howTheyHelped: "[placeholder] how they helped Anandhu", dialogue: ["Hi {name}! I'm Ashvel Ipe \u2014 os friend of Anandhu."], portrait: "av_15" },
  { id: "f3", name: "Muthappa", role: "NSS friend", howTheyHelped: "[placeholder] how they helped Anandhu", dialogue: ["Hi {name}! I'm Muthappa \u2014 nss friend of Anandhu."], portrait: "av_38" },
  { id: "f4", name: "Mohil C", role: "Mentor senior", howTheyHelped: "[placeholder] how they helped Anandhu", dialogue: ["Hi {name}! I'm Mohil C \u2014 mentor senior of Anandhu."], portrait: "av_27" },
  { id: "f5", name: "Rebeen Thomas", role: "Mentor senior", howTheyHelped: "[placeholder] how they helped Anandhu", dialogue: ["Hi {name}! I'm Rebeen Thomas \u2014 mentor senior of Anandhu."], portrait: "av_49" },
  { id: "f6", name: "Safin M", role: "Mentor senior", howTheyHelped: "[placeholder] how they helped Anandhu", dialogue: ["Hi {name}! I'm Safin M \u2014 mentor senior of Anandhu."], portrait: "av_3" },
  { id: "f7", name: "Justin Biju", role: "Mentor senior", howTheyHelped: "[placeholder] how they helped Anandhu", dialogue: ["Hi {name}! I'm Justin Biju \u2014 mentor senior of Anandhu."], portrait: "av_5" },
  { id: "f8", name: "Goury Prince", role: "Mentor senior", howTheyHelped: "[placeholder] how they helped Anandhu", dialogue: ["Hi {name}! I'm Goury Prince \u2014 mentor senior of Anandhu."], portrait: "av_16" },
  { id: "f9", name: "Sneha Biju", role: "Mentor senior", howTheyHelped: "[placeholder] how they helped Anandhu", dialogue: ["Hi {name}! I'm Sneha Biju \u2014 mentor senior of Anandhu."], portrait: "av_17" },
  { id: "f10", name: "Jiss M Scaria", role: "Mentor senior", howTheyHelped: "[placeholder] how they helped Anandhu", dialogue: ["Hi {name}! I'm Jiss M Scaria \u2014 mentor senior of Anandhu."], portrait: "av_9" },
  { id: "f11", name: "Mevin Aby Manu", role: "Friend", howTheyHelped: "[placeholder] how they helped Anandhu", dialogue: ["Hi {name}! I'm Mevin Aby Manu \u2014 friend of Anandhu."], portrait: "av_21" },
  { id: "f12", name: "Jaya Neeraja S", role: "Friend", howTheyHelped: "[placeholder] how they helped Anandhu", dialogue: ["Hi {name}! I'm Jaya Neeraja S \u2014 friend of Anandhu."], portrait: "av_18" },
  { id: "f13", name: "Alan Jose", role: "Friend \u00b7 partner of Goury Prakash", howTheyHelped: "[placeholder] how they helped Anandhu", dialogue: ["Hi {name}! I'm Alan Jose \u2014 friend of Anandhu."], portrait: "av_22" },
  { id: "f14", name: "Goury Prakash", role: "Friend \u00b7 partner of Alan Jose", howTheyHelped: "[placeholder] how they helped Anandhu", dialogue: ["Hi {name}! I'm Goury Prakash \u2014 friend of Anandhu."], portrait: "av_19" },
  { id: "f15", name: "Christy Rony", role: "Friend", howTheyHelped: "[placeholder] how they helped Anandhu", dialogue: ["Hi {name}! I'm Christy Rony \u2014 friend of Anandhu."], portrait: "av_24" },
  { id: "f16", name: "Abhirami Achary", role: "Friend", howTheyHelped: "[placeholder] how they helped Anandhu", dialogue: ["Hi {name}! I'm Abhirami Achary \u2014 friend of Anandhu."], portrait: "av_25" },
].map((f) => ({ ...f, image: "", consent: false, photoCredit: "[placeholder] Photo credits and permissions" }));

export type VillageFriend = { id: string; name: string; gender: "male" | "female"; linkedin: string; role: string; about: string; portrait: string };
export const villageFriends: VillageFriend[] = [
  { id: "vf1", name: "Jaya Neeraja S", gender: "female", linkedin: "https://www.linkedin.com/in/jaya0neeraja/", role: "Team Strategist & Innovator", about: "Always ready for the next big hackathon or innovation challenge. She turns wild ideas into structured plans—just don't challenge her on project deadlines!", portrait: "av_18" },
  { id: "vf2", name: "Alen Shince", gender: "male", linkedin: "https://www.linkedin.com/in/alen-shince-0a31a52ba/", role: "Full-Stack Co-Builder", about: "From campus blood-donor platforms to late-night debugging sessions, Alen is the reliable co-builder you want in your party when shipping real-world web apps.", portrait: "av_27" },
  { id: "vf3", name: "Muthapa (Alan K John)", gender: "male", linkedin: "https://www.linkedin.com/in/alan-k-john-9b6717451/", role: "The Village Legend", about: "Known across the village simply as 'Muthapa.' Brings unmatched energy, spontaneous plans, and comic relief whenever the squad's stamina bar runs low.", portrait: "av_13" },
  { id: "vf4", name: "Alan Jose", gender: "male", linkedin: "https://www.linkedin.com/in/alan-jose-4691b5451/", role: "Steady Squad Anchor", about: "Calm under pressure and always down to back up the crew. Whether it's a campus event or a last-minute sprint, Alan keeps the momentum moving.", portrait: "av_15" },
  { id: "vf5", name: "Goury Prakash", gender: "female", linkedin: "https://www.linkedin.com/in/gouryprakash/", role: "Creative Spark", about: "Brings sharp perspective and creative flair to every project she touches. Speak to her if your quest needs fresh ideas and solid execution.", portrait: "av_19" },
  { id: "vf6", name: "Mohil C", gender: "male", linkedin: "https://www.linkedin.com/in/mohil-c-469955292/", role: "Tech Explorer", about: "Always experimenting with new tools, systems, and builds. Mohil is the go-to villager for troubleshooting tricky bugs and debating the best tech stack.", portrait: "av_27" },
  { id: "vf7", name: "Rebeen Thomas George", gender: "male", linkedin: "https://www.linkedin.com/in/rebeen-thomas-george/", role: "Community Builder", about: "A natural connector who keeps campus initiatives and tech communities thriving. Rebeen knows everyone in the map and always opens doors for collaboration.", portrait: "av_15" },
  { id: "vf8", name: "Saffin M Varughese", gender: "male", linkedin: "https://www.linkedin.com/in/saffin-m-varughese/", role: "Systems & Ops Specialist", about: "Detail-oriented and dependable when things get chaotic. Saffin makes sure the behind-the-scenes logistics run smoothly while everyone else panics.", portrait: "av_20" },
  { id: "vf9", name: "Mevin Aby Manu", gender: "male", linkedin: "https://www.linkedin.com/in/mevin-aby-manu-979a0632b/", role: "Code & Coffee Enthusiast", about: "Powered by curiosity and late-night builds. Mevin loves diving deep into new frameworks and turning concepts into clean, working prototypes.", portrait: "av_21" },
  { id: "vf10", name: "Ashvel Ipe", gender: "male", linkedin: "https://www.linkedin.com/in/ashvel-ipe-960a38348/", role: "OS & Kernel Tinkerer", about: "The resident Linux and dual-boot wizard who sparked the OS-tinkering rabbit hole. Talk to Ashvel if you're ready to distro-hop or break your bootloader.", portrait: "av_15" },
  { id: "vf11", name: "Goury Prince", gender: "female", linkedin: "https://www.linkedin.com/in/gowri-prince-88231b342/", role: "Campus Collaborator", about: "Enthusiastic, sharp, and always ready to jump into team challenges. Goury brings positive energy and focus to every squad mission.", portrait: "av_16" },
  { id: "vf12", name: "Beena Antony", gender: "female", linkedin: "https://www.linkedin.com/in/beena-antony/", role: "Organizing Force", about: "Keeps teams aligned and ideas moving forward. Whether coordinating events or tackling projects, Beena turns plans into real outcomes.", portrait: "av_18" },
  { id: "vf13", name: "Jiss M Skaria", gender: "male", linkedin: "https://www.linkedin.com/in/jiss-m-skaria-01613928b/", role: "Tech & Innovation Ally", about: "Always up for building, learning, and exploring what's next in tech. Jiss is a solid teammate to have along for any coding sprint or campus quest.", portrait: "av_9" },
  { id: "vf14", name: "Alan Jacob", gender: "male", linkedin: "", role: "Anandhu's Buddy", about: "A buddy of Anandhu. Good friends keep each other moving: even when a plan hits a rough patch, take a breath, learn from it, and try the next idea together.", portrait: "av_31" },
  { id: "vf15", name: "Advaith Aikkulath", gender: "male", linkedin: "", role: "Anandhu's Buddy", about: "A buddy of Anandhu. Progress is rarely a straight road; missed steps are a reason to regroup, not a reason to give up. Keep showing up for your friends and your goals.", portrait: "av_40" },
  { id: "vf16", name: "Alphin Mathew", gender: "male", linkedin: "", role: "Anandhu's Buddy", about: "A buddy of Anandhu. Big goals take patient work, and not every attempt lands. Share the hard days with your friends, learn what you can, and keep building.", portrait: "av_42" },
];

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

export const githubHighlights = [
  { name: "RUNFREE-Marathon", description: "Website for the NSS Unit 180 MBCCET RUN FREE marathon against substance abuse.", language: "TypeScript", stars: 0, url: "https://github.com/Anandhu0724/RUNFREE-Marathon", live: "https://runfree2027.vercel.app", image: "/assets/projects/runfree.jpg" },
  { name: "SpotSafe", description: "Crowdsourced Kerala road safety black-spot reporting platform for NSS.", language: "HTML", stars: 0, url: "https://github.com/Anandhu0724/SpotSafe", live: "https://spotsafe1.vercel.app", image: "/assets/projects/spotsafe.png" },
  { name: "snehakoodu", description: "NSS Unit 180 community donation drive portal — Small Acts, Big Impact.", language: "TypeScript", stars: 0, url: "https://github.com/Anandhu0724/snehakoodu", live: "https://snehakoodu-3d.vercel.app", image: "/assets/projects/snehakoodu.jpg" },
  { name: "nasa-kindergarden", description: "Into The Remnants — a cinematic NASA-sourced space story.", language: "TypeScript", stars: 0, url: "https://github.com/Anandhu0724/nasa-kindergarden", live: "https://nasa-kindergarden.vercel.app", image: "/assets/projects/into-the-remnants.jpg" },
  { name: "Windows-Edition-TOM-the-CAT", description: "Windows 12 Insider · Protected by Tom Security for Useless Project 3.0 @ MBCCET.", language: "JavaScript", stars: 0, url: "https://github.com/Anandhu0724/Windows-Edition-TOM-the-CAT", live: "https://windows-blush-tau.vercel.app", image: "/assets/projects/windows-tom.jpg" },
  { name: "Chaya.Kaapi.Kaddi", description: "Golden Bakery — Hot Chai, Perfect Coffee & Crispy Kadiyan in Mlamala.", language: "TypeScript", stars: 0, url: "https://github.com/Anandhu0724/Chaya.Kaapi.Kaddi", live: "https://chaya-kaapi-kaddi.vercel.app", image: "/assets/projects/golden-bakery.jpg" },
  { name: "nrpf-mbccet", description: "Oru Thai — NSS MBCCET Tree Plantation Programme with TreeTag.", language: "CSS", stars: 0, url: "https://github.com/Anandhu0724/nrpf-mbccet", live: "https://nrpf-mbccet.vercel.app", image: "/assets/projects/oru-thai-nrpf.jpg" },
  { name: "WelcomEFirstYears", description: "CSE A Batch 2024-28 team formation site for first years.", language: "TypeScript", stars: 0, url: "https://github.com/Anandhu0724/WelcomEFirstYears", live: "https://welcomefellass.vercel.app", image: "/assets/projects/welcome-first-years.jpg" },
  { name: "Anandhu-Krishnan", description: "Minimalist Bento Grid developer showcase.", language: "TypeScript", stars: 1, url: "https://github.com/Anandhu0724/Anandhu-Krishnan", live: "" },
  { name: "grigori-sars", description: "Full-stack TypeScript web application deployed on Vercel.", language: "TypeScript", stars: 0, url: "https://github.com/Anandhu0724/grigori-sars", live: "https://grigori-sars.vercel.app" },
  { name: "Studio-Frame", description: "Web app letting MBCCET freshers create and download personalized μLearn frames.", language: "TypeScript", stars: 0, url: "https://github.com/Anandhu0724/Studio-Frame", live: "https://mulearnwelcomes2026.netlify.app/" },
  { name: "mufifa-2026", description: "μFIFA World Cup 2026 — 6-week gamified innovation tournament backend.", language: "Python", stars: 0, url: "https://github.com/Anandhu0724/mufifa-2026", live: "https://mufifa.mulearn.org" },
  { name: "Anandhu-Krishnan-Portfolio", description: "Cinematic, telemetry-driven developer portfolio built with React, TypeScript and Tailwind CSS.", language: "TypeScript", stars: 0, url: "https://github.com/Anandhu0724/Anandhu-Krishnan-Portfolio", live: "https://anandhuportfolio.vercel.app" },
  { name: "Team-VajraM", description: "CHRONO-SHIFT: an app for calculating time dilation and finding habitable planets.", language: "TypeScript", stars: 0, url: "https://github.com/Anandhu0724/Team-VajraM", live: "" },
  { name: "FUTURE_PE_3", description: "AI-powered SEO content cluster generator using Google Gemini.", language: "TypeScript", stars: 0, url: "https://github.com/Anandhu0724/FUTURE_PE_3", live: "https://pillararchitect.vercel.app" },
  { name: "FUTURE_PE_2", description: "Generative-AI UGC ad generator: scripts, character voices and marketing packs.", language: "TypeScript", stars: 0, url: "https://github.com/Anandhu0724/FUTURE_PE_2", live: "https://future-pe-2.vercel.app" },
  { name: "FUTURE_PE_1", description: "AI prompt engine for local business website copy.", language: "TypeScript", stars: 0, url: "https://github.com/Anandhu0724/FUTURE_PE_1", live: "" },
  { name: "v0-budgetmaster", description: "µBudget personal budgeting web app.", language: "TypeScript", stars: 0, url: "https://github.com/Anandhu0724/v0-budgetmaster", live: "https://mubudget.vercel.app" },
  { name: "demonic-tic-tac-toe", description: "Interactive Tic-Tac-Toe game with a twist.", language: "TypeScript", stars: 0, url: "https://github.com/Anandhu0724/demonic-tic-tac-toe", live: "https://v0-demonic-tic-tac-toe.vercel.app" },
  { name: "certificate-generator", description: "Bulk certificate generator from a template and a names file.", language: "HTML", stars: 0, url: "https://github.com/Anandhu0724/certificate-generator", live: "" },
];

export const fallbackRepos = [
  ...githubHighlights,
  { name: "GitHub profile", description: "Couldn't load repositories right now. Visit the profile to see them all.", language: "", stars: 0, url: "https://github.com/Anandhu0724" },
];

// Photos you have actually added under public/ (e.g. "assets/projects/automata-1.jpg").
// Paths not listed here show a "Screenshot coming soon" placeholder instead of a broken image.
export const availableImages = new Set<string>([
  "/assets/projects/snehakoodu.jpg",
  "/assets/projects/into-the-remnants.jpg",
  "/assets/projects/spotsafe.png",
  "/assets/projects/golden-bakery.jpg",
  "/assets/projects/runfree.jpg",
  "/assets/projects/windows-tom.jpg",
  "/assets/projects/welcome-first-years.jpg",
  "/assets/projects/oru-thai-nrpf.jpg",
]);

// Map logical content paths to imported Lovable asset pointer URLs.
export const imageSources: Record<string, string> = {};

// Owner updates only; never turn fictional newspaper stories into portfolio facts.
export const news: { title: string; date: string; body: string }[] = [];
export const activityWords = techStack.filter(word => !word.includes('/')).concat(['const world = "hello";', 'git commit', 'React.useState']);

// Fictional shared village accommodation, not a claim about any friend's real home.
export const restingMansion = {
  name: 'Resting Mansion',
  welcome: ['Welcome, {name}. There is room for everyone here.', 'The lounge, guest beds and dining area are shared. The toilet and shower each have their own private room.'],
  meals: ['Vegetarian meal', 'Rice & curry', 'Fruit bowl'],
  activities: {
    rest: { label: 'Rest in the lounge', active: 'Taking a quiet break…', done: 'Rested and ready to explore.', seconds: 8, stages: ['Settling into the armchair…', 'Sitting back and relaxing…', 'Stretching before getting up…'] },
    sleep: { label: 'Sleep in a guest bed', active: 'A peaceful nap…', done: 'You wake up refreshed.', seconds: 12, stages: ['Getting comfortable in the guest bed…', 'Sleeping peacefully…', 'Waking up and stretching…'] },
    eat: { label: 'Eat a meal', active: 'Enjoying your meal…', done: 'A warm meal, shared in good company.', seconds: 9, stages: ['Washing hands and serving your plate…', 'Sitting down to enjoy your meal…', 'Clearing the plate and washing up…'] },
    toilet: { label: 'Use the toilet', active: 'Toilet occupied · Privacy door closed', done: 'Finished. Hands washed, toilet ready for the next guest.', seconds: 8, stages: ['Closing and locking the toilet door…', 'Using the toilet in private…', 'Flushing and washing hands…'] },
    shower: { label: 'Take a shower', active: 'Freshening up · Privacy door closed', done: 'Freshened up and ready to go.', seconds: 10, stages: ['Closing the door and turning on warm water…', 'Washing and rinsing…', 'Turning off the water and drying with a towel…'] },
  },
};
