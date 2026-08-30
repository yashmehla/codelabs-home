const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Article = require('./models/Article');
const Member = require('./models/Member');
const Event = require('./models/Event');

dotenv.config();

const initialArticles = [
  {
    customId: "article_launch_2026",
    title: "CodeLABS Founded at JMIT Radaur: Empowering Future Engineers in AI, Development, and Algorithms",
    content: "<h1>CodeLABS Officially Founded as JMIT Radaur's Premier Computing & Engineering Club</h1><p><br></p><p><strong>August 2026</strong> &ndash; The Department of Computer Science & Engineering at Seth Jai Parkash Mukand Lal Institute of Engineering and Technology (JMIT), Radaur, is proud to announce the establishment of <strong>CodeLABS</strong>.</p><p><br></p><p>Founded as a student-driven computing and engineering community, CodeLABS is structured around three dedicated learning tracks designed to prepare students for real-world software engineering, state-of-the-art artificial intelligence research, and competitive algorithmic contests:</p><ul><li><strong>Domain 01 &bull; AI & Machine Learning:</strong> Neural networks, PyTorch, computer vision with OpenCV, NLP transformers, and data science workflows.</li><li><strong>Domain 02 &bull; Development:</strong> Fullstack web applications across the MERN ecosystem (React, Next.js, Node.js, Express) and enterprise Java (Spring Boot 3, REST APIs, Microservices, PostgreSQL).</li><li><strong>Domain 03 &bull; Technical (DSA & CP):</strong> Data Structures, Algorithms, Dynamic Programming, and Competitive Programming sprints in C++20 and Java.</li></ul><p><br></p><p>With direct mentorship from faculty advisor Dr. S. K. Sharma and student convenors, CodeLABS provides a collaborative environment for engineers to build production-grade projects and represent JMIT at national hackathons.</p><p><br></p><blockquote>\"Our mission is simple: to bridge academic theory with industry standards, building an ecosystem where students solve hard problems and push code every single week.\"</blockquote>",
    date: new Date("2026-08-20T10:00:00Z"),
    tags: ["Launch", "JMIT", "CodeLABS"]
  },
  {
    customId: "article_fall_intakes_2026",
    title: "Fall 2026 Cohort Intakes: Application Timeline and Screening Details Announced",
    content: "<h1>CodeLABS Fall 2026 Cohort Registrations Open September 01, 2026</h1><p><br></p><p><strong>August 25, 2026</strong> &ndash; CodeLABS has officially released the registration roadmap and screening schedule for the upcoming Fall 2026 intake cycle across all engineering branches at JMIT Radaur.</p><p><br></p><h3>Key Intake Dates & Milestones</h3><ul><li><strong>September 01, 2026:</strong> Official online application forms go live for 1st, 2nd, and 3rd year engineering students.</li><li><strong>September 10, 2026:</strong> Interactive domain reviews and algorithmic screening for shortlisted applicants.</li><li><strong>September 15, 2026:</strong> Cohort induction, track allocations, and inaugural project sprint kickoff.</li></ul><p><br></p><h3>Applicant Expectations</h3><p>CodeLABS is an intensive builder community. Candidates are expected to possess prior coding familiarity in at least one modern language (C++, Java, Python, or JavaScript) and demonstrate a strong willingness to collaborate on projects.</p>",
    date: new Date("2026-08-25T14:30:00Z"),
    tags: ["Intakes", "Admissions", "JMIT"]
  },
  {
    customId: "article_workshop_preview",
    title: "Upcoming Technical Workshop Series: Fullstack Architecture with React, Spring Boot, and PyTorch",
    content: "<h1>Hands-On Engineering Bootcamp: Fall 2026 Workshop Roadmap</h1><p><br></p><p><strong>August 28, 2026</strong> &ndash; Ahead of the Fall 2026 cohort kickoff, the CodeLABS domain heads have finalized the curriculum outline for the upcoming hands-on workshop series.</p><p><br></p><h3>Workshop Highlights</h3><ul><li><strong>AI Track:</strong> Building and deploying deep learning image classification models with PyTorch and FastAPI.</li><li><strong>Development Track:</strong> Architecting secure REST microservices with Java Spring Boot 3, JWT Authentication, and React frontend integration.</li><li><strong>DSA Track:</strong> Mastering Dynamic Programming patterns and Graph Algorithms on LeetCode and Codeforces.</li></ul><p><br></p><p>All workshop sessions will include interactive live-coding modules, peer review channels on GitHub, and open-source project contributions.</p>",
    date: new Date("2026-08-28T11:15:00Z"),
    tags: ["Workshops", "Bootcamp", "Fullstack"]
  }
];

const initialMembers = [
  {
    name: "Dr. S. K. Sharma",
    role: "Faculty Mentor",
    badge: "FACULTY MENTOR",
    domain: "mentors",
    avatar: "/assets/avatars/faculty-mentor.png",
    bio: "Head of Mentorship & Academic Advisor for Computing Clubs at JMIT Radaur.",
    order: 1
  },
  {
    name: "Prof. R. K. Verma",
    role: "Faculty Co-Mentor",
    badge: "CO-MENTOR",
    domain: "mentors",
    avatar: "/assets/avatars/faculty-co-mentor.png",
    bio: "Co-advisor specializing in Systems Architecture and Research.",
    order: 2
  },
  {
    name: "Amanpreet Singh",
    role: "Student Convenor",
    badge: "CONVENOR",
    domain: "convenors",
    avatar: "/assets/avatars/convenor-amanpreet.png",
    bio: "Final year CSE. Leading club operations, curriculum strategy, and engineering hackathons.",
    order: 3
  },
  {
    name: "Priya Sharma",
    role: "Student Co-Convenor",
    badge: "CO-CONVENOR",
    domain: "convenors",
    avatar: "/assets/avatars/co-convenor-priya.png",
    bio: "Third year CSE. Managing cross-domain project integrations and community engagement.",
    order: 4
  },
  {
    name: "Rohan Gupta",
    role: "Domain Head • Development",
    badge: "HEAD • DEV",
    domain: "dev",
    avatar: "/assets/avatars/head-development.png",
    bio: "Fullstack Architect. MERN stack, Next.js, and Java Spring Boot microservices lead.",
    order: 5
  },
  {
    name: "Sneha Patel",
    role: "Domain Head • AI & Machine Learning",
    badge: "HEAD • AI/ML",
    domain: "ai",
    avatar: "/assets/avatars/head-ai.png",
    bio: "AI Research Lead. Specializing in PyTorch, Computer Vision, and NLP transformer architectures.",
    order: 6
  },
  {
    name: "Vikram Malhotra",
    role: "Domain Head • Technical (DSA & CP)",
    badge: "HEAD • DSA",
    domain: "dsa",
    avatar: "/assets/avatars/head-dsa.png",
    bio: "Candidate Master on Codeforces. Leading Algorithmic Problem Solving & Competitive Programming sprints.",
    order: 7
  }
];

const initialEvents = [
  {
    title: "CodeLABS Inaugural Induction & Fall 2026 Orientation",
    category: "ORIENTATION",
    description: "Official welcome event, track allocations, curriculum breakdown, and developer environment setup for newly inducted cohort members.",
    status: "Coming Soon",
    date: "September 2026",
    location: "Main Auditorium / CSE Labs, JMIT Radaur"
  },
  {
    title: "MERN Stack to Microservices: 48-Hour Sprint",
    category: "HACKATHON",
    description: "Intensive 48-hour development sprint building and deploying scalable web services with React, Express, MongoDB, and Docker.",
    status: "Coming Soon",
    date: "October 2026",
    location: "Online & JMIT Server Labs"
  }
];

async function seedDatabase() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('[Seed] Connected to MongoDB');

    await Article.deleteMany({});
    await Article.insertMany(initialArticles);
    console.log('[Seed] Inserted default Articles');

    await Member.deleteMany({});
    await Member.insertMany(initialMembers);
    console.log('[Seed] Inserted default Members');

    await Event.deleteMany({});
    await Event.insertMany(initialEvents);
    console.log('[Seed] Inserted default Events');

    console.log('[Seed] Database successfully populated!');
    process.exit(0);
  } catch (error) {
    console.error('[Seed Error]:', error);
    process.exit(1);
  }
}

seedDatabase();
