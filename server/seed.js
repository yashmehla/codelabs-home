const mongoose = require('mongoose');
const Article = require('./models/Article');
const Member = require('./models/Member');
const Event = require('./models/Event');

// Read URI from command line argument or environment variable
const defaultUri = "";
const mongoUri = process.argv[2] || process.env.MONGODB_URI;
if (!mongoUri) { console.error("Error: Please provide MONGODB_URI via argument or environment variable: node seed.js <uri>"); process.exit(1); }

const initialArticles = [
  {
    customId: "article_launch_2026",
    title: "CodeLABS Founded at JMIT Radaur: Empowering Future Engineers in AI, Development, and Algorithms",
    content: "<h1>CodeLABS Officially Founded as JMIT Radaur's Premier Computing & Engineering Club</h1><p><br></p><p><strong>August 2026</strong> &ndash; The Department of Computer Science & Engineering at Seth Jai Parkash Mukand Lal Institute of Engineering and Technology (JMIT), Radaur, is proud to announce the establishment of <strong>CodeLABS</strong>.</p><p><br></p><p>Founded as a student-driven computing and engineering community, CodeLABS is structured around three dedicated learning tracks designed to prepare students for real-world software engineering, state-of-the-art artificial intelligence research, and competitive algorithmic contests:</p><ul><li><strong>Domain 01 &bull; AI & Machine Learning:</strong> Neural networks, PyTorch, computer vision with OpenCV, NLP transformers, and data science workflows.</li><li><strong>Domain 02 &bull; Development:</strong> Fullstack web applications across the MERN ecosystem (React, Next.js, Node.js, Express) and enterprise Java (Spring Boot 3, REST APIs, Microservices, PostgreSQL).</li><li><strong>Domain 03 &bull; Technical (DSA & CP):</strong> Data Structures, Algorithms, Dynamic Programming, and Competitive Programming sprints in C++20 and Java.</li></ul><p><br></p><p>With direct mentorship from faculty advisor Dr. S. K. Sharma and student convenors, CodeLABS provides a collaborative environment for engineers to build production-grade projects and represent JMIT at national hackathons.</p><p><br></p><blockquote>\"Our mission is simple: to bridge academic theory with industry standards, building an ecosystem where students solve hard problems and push code every single week.\"</blockquote>",
    date: new Date("2026-08-20T10:00:00Z"),
    image: "",
    tags: ["Launch", "JMIT", "CodeLABS"]
  },
  {
    customId: "article_fall_intakes_2026",
    title: "Fall 2026 Cohort Intakes: Application Timeline and Screening Details Announced",
    content: "<h1>CodeLABS Fall 2026 Cohort Registrations Open September 01, 2026</h1><p><br></p><p><strong>August 25, 2026</strong> &ndash; CodeLABS has officially released the registration roadmap and screening schedule for the upcoming Fall 2026 intake cycle across all engineering branches at JMIT Radaur.</p><p><br></p><h3>Key Intake Dates & Milestones</h3><ul><li><strong>September 01, 2026:</strong> Official online application forms go live for 1st, 2nd, and 3rd year engineering students.</li><li><strong>September 10, 2026:</strong> Interactive domain reviews and algorithmic screening for shortlisted applicants.</li><li><strong>September 15, 2026:</strong> Cohort induction, track allocations, and inaugural project sprint kickoff.</li></ul><p><br></p><h3>Applicant Expectations</h3><p>CodeLABS is an intensive builder community. Candidates are expected to possess prior coding familiarity in at least one modern language (C++, Java, Python, or JavaScript) and demonstrate a strong willingness to collaborate on projects.</p>",
    date: new Date("2026-08-25T14:30:00Z"),
    image: "",
    tags: ["Intakes", "Admissions", "JMIT"]
  },
  {
    customId: "article_workshop_preview",
    title: "Upcoming Technical Workshop Series: Fullstack Architecture with React, Spring Boot, and PyTorch",
    content: "<h1>Hands-On Engineering Bootcamp: Fall 2026 Workshop Roadmap</h1><p><br></p><p><strong>August 28, 2026</strong> &ndash; Ahead of the Fall 2026 cohort kickoff, the CodeLABS domain heads have finalized the curriculum outline for the upcoming hands-on workshop series.</p><p><br></p><h3>Workshop Highlights</h3><ul><li><strong>AI Track:</strong> Building and deploying deep learning image classification models with PyTorch and FastAPI.</li><li><strong>Development Track:</strong> Architecting secure REST microservices with Java Spring Boot 3, JWT Authentication, and React frontend integration.</li><li><strong>DSA Track:</strong> Mastering Dynamic Programming patterns and Graph Algorithms on LeetCode and Codeforces.</li></ul><p><br></p><p>All workshop sessions will include interactive live-coding modules, peer review channels on GitHub, and open-source project contributions.</p>",
    date: new Date("2026-08-28T11:15:00Z"),
    image: "",
    tags: ["Workshops", "Bootcamp", "Fullstack"]
  }
];

const initialMembers = [
  {
    name: "Dr. S. K. Sharma",
    role: "Faculty Mentor",
    badge: "MENTOR",
    domain: "mentor",
    avatar: "/assets/avatars/dr_sk_sharma.png",
    bio: "Guiding club initiatives, curriculum development, and industry alignment.",
    skills: ["Software Engineering", "AI Systems", "Algorithm Design"],
    order: 1
  },
  {
    name: "Aarav Sharma",
    role: "Convenor",
    badge: "CONVENOR",
    domain: "ai_ml",
    avatar: "/assets/avatars/aarav_sharma.png",
    bio: "Coordinates overall club operations, technical tracks, and campus hackathons.",
    skills: ["Python", "PyTorch", "Computer Vision", "Deep Learning"],
    order: 2
  },
  {
    name: "Priya Verma",
    role: "Co-Convenor",
    badge: "CO-CONVENOR",
    domain: "dev",
    avatar: "/assets/avatars/priya_verma.png",
    bio: "Co-directs software projects, development bootcamps, and member mentorship.",
    skills: ["Next.js", "Node.js", "Java Spring Boot", "PostgreSQL", "Docker"],
    order: 3
  },
  {
    name: "Rohan Gupta",
    role: "Head • Technical & DSA",
    badge: "HEAD • DSA",
    domain: "tech_dsa",
    avatar: "/assets/avatars/rohan_gupta.png",
    bio: "Directs algorithm training, LeetCode sprints, and contest strategies.",
    skills: ["C++", "Java DSA", "Dynamic Programming", "Graph Theory", "LeetCode"],
    order: 4
  },
  {
    name: "Sneha Patel",
    role: "Head • AI & Machine Learning",
    badge: "HEAD • AI/ML",
    domain: "ai_ml",
    avatar: "/assets/avatars/sneha_patel.png",
    bio: "Conducts deep learning workshops, Kaggle sessions, and NLP model training.",
    skills: ["Python", "TensorFlow", "NLP", "Data Science", "Hugging Face"],
    order: 5
  },
  {
    name: "Vikram Mehta",
    role: "Head • Web & Enterprise Development",
    badge: "HEAD • DEV",
    domain: "dev",
    avatar: "/assets/avatars/vikram_mehta.png",
    bio: "Mentors developers in MERN architecture and enterprise Spring Boot REST APIs.",
    skills: ["React", "Java", "Spring Boot", "REST APIs", "MySQL"],
    order: 6
  },
  {
    name: "Kabir Singh",
    role: "Head • Competitive Programming",
    badge: "HEAD • CP",
    domain: "tech_dsa",
    avatar: "/assets/avatars/kabir_singh.png",
    bio: "Organizes weekly peer contests on Codeforces and algorithmic mock interviews.",
    skills: ["C++20", "Java", "Codeforces", "Algorithms", "Bit Manipulation"],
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
    console.log('[Seed] Connecting to MongoDB Atlas...');
    await mongoose.connect(mongoUri);
    console.log('[Seed] Successfully connected to MongoDB Atlas!');

    console.log('[Seed] Seeding Articles collection...');
    await Article.deleteMany({});
    await Article.insertMany(initialArticles);
    console.log(`[Seed] Inserted ${initialArticles.length} founding Articles`);

    console.log('[Seed] Seeding Members collection...');
    await Member.deleteMany({});
    await Member.insertMany(initialMembers);
    console.log(`[Seed] Inserted ${initialMembers.length} Leadership Members`);

    console.log('[Seed] Seeding Events collection...');
    await Event.deleteMany({});
    await Event.insertMany(initialEvents);
    console.log(`[Seed] Inserted ${initialEvents.length} Upcoming Events`);

    console.log('[Seed] Database successfully populated!');
    process.exit(0);
  } catch (error) {
    console.error('[Seed Error]:', error.message || error);
    process.exit(1);
  }
}

seedDatabase();
