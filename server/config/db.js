const mongoose = require('mongoose');
const Article = require('../models/Article');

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
    content: "<h1>Hands-On Engineering Bootcamp: Fall 2026 Workshop Roadmap</h1><p><br></p><p><strong>August 28, 2026</strong> &ndash; Ahead of the Fall 2026 cohort kickoff, the CodeLABS domain heads have finalized the curriculum outline for the upcoming hands-on workshop series.</p><p><br></p><h3>Workshop Highlights</h3><ul><li><strong>AI Track:</strong> Building and deploying deep learning image classification models with PyTorch and FastAPI.</li><li><strong>Development Track:</strong> Architecting secure REST microservices with Java Spring Boot 3, JWT Authentication, and React frontend integration.</li><li><strong>DSA Track:</strong> Mastering Dynamic Programming patterns and Graph Algorithms on LeetCode and Codeforces.</li></ul><p><br></p>All workshop sessions will include interactive live-coding modules, peer review channels on GitHub, and open-source project contributions.</p>",
    date: new Date("2026-08-28T11:15:00Z"),
    image: "",
    tags: ["Workshops", "Bootcamp", "Fullstack"]
  }
];

let cached = global.mongoose;
if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

const connectDB = async () => {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.warn('[MongoDB Warning] MONGODB_URI is not set in environment variables.');
    return null;
  }

  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      maxPoolSize: 10,
      minPoolSize: 2,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      connectTimeoutMS: 10000,
      family: 4 // Force IPv4 to eliminate slow IPv6 DNS resolution
    };

    cached.promise = mongoose.connect(mongoUri, opts).then(async (mongooseInstance) => {
      console.log(`[MongoDB Atlas] Connected to Cluster Host: ${mongooseInstance.connection.host}`);

      // Non-blocking auto-seed check
      try {
        const count = await Article.countDocuments();
        if (count === 0) {
          console.log('[MongoDB Auto-Seed] Initializing 3 founding dispatches...');
          await Article.insertMany(initialArticles);
          console.log('[MongoDB Auto-Seed] Database populated successfully.');
        }
      } catch (e) {
        console.warn('[MongoDB Auto-Seed Notice]', e.message);
      }

      return mongooseInstance;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    console.error('[MongoDB Error] Connection Failed:', e.message);
    throw e;
  }

  return cached.conn;
};

module.exports = connectDB;
