import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { getApplyUrl } from '../utils/navigation';
import { setPageSEO } from '../utils/seo';
import DomainMatcher from '../components/DomainMatcher';

export default function Domains() {
  const { hash } = useLocation();
  const [applyUrl, setApplyUrl] = useState('https://apply.codelabs.mxhl.in');

  useEffect(() => {
    setApplyUrl(getApplyUrl());
    setPageSEO({
      title: 'Curriculum & Specialized Domains',
      description: 'Explore CodeLABS engineering tracks: Artificial Intelligence & ML, Fullstack Web Development, and Data Structures & Algorithms.',
      path: '/domains'
    });
  }, []);

  useEffect(() => {
    if (hash) {
      const el = document.querySelector(hash);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } else {
      window.scrollTo(0, 0);
    }
  }, [hash]);

  return (
    <main>
      {/* Domains Claude Header */}
      <header className="section" style={{ padding: '2.25rem 0 1rem', textAlign: 'center' }}>
        <div className="container">
          <div style={{ maxWidth: '780px', margin: '0 auto' }}>
            <h1 className="section-title" style={{ fontSize: 'clamp(2.2rem, 4.5vw, 3.5rem)' }}>
              Three specialized engineering tracks
            </h1>
            <p className="section-lead mx-auto" style={{ marginBottom: '1.25rem' }}>
              CodeLABS organizes learning and engineering sprints across three core technical domains. Each track features a structured, production-focused curriculum with weekly deliverables and senior mentor feedback.
            </p>

            <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', justifyContent: 'center' }}>
              <a href="#domain-ai" className="btn-outline btn-sm">Track 01: AI &amp; ML &darr;</a>
              <a href="#domain-dev" className="btn-outline btn-sm">Track 02: Fullstack Dev &darr;</a>
              <a href="#domain-dsa" className="btn-outline btn-sm">Track 03: Algorithmic DSA &darr;</a>
            </div>
          </div>
        </div>
      </header>

      {/* Interactive Domain Matcher Assessment */}
      <DomainMatcher />

      <section className="section" style={{ paddingTop: '2rem' }}>
        <div className="container">
          {/* =================================================================
             DOMAIN 1: AI & MACHINE LEARNING
             ================================================================= */}
          <article className="domain-spec-block spotlight-surface" id="domain-ai" data-reveal="">
            <div className="domain-spec-top">
              <div>
                <span className="mono text-accent" style={{ fontSize: '0.75rem', fontWeight: 700 }}>01 / TRACK</span>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.85rem', fontWeight: 400, color: 'var(--text-primary)', marginTop: '0.25rem' }}>
                  Artificial Intelligence &amp; Machine Learning
                </h2>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                <span className="dark-pill">Python</span>
                <span className="dark-pill">PyTorch</span>
                <span className="dark-pill">TensorFlow</span>
                <span className="dark-pill">OpenCV</span>
                <span className="dark-pill">Hugging Face</span>
              </div>
            </div>

            <div className="domain-spec-body">
              <div className="spec-columns">
                <div>
                  <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', fontWeight: 400, color: 'var(--text-primary)', marginBottom: '0.85rem' }}>
                    Curriculum &amp; Milestones
                  </h3>
                  <ul className="spec-list">
                    <li className="spec-item">
                      <span className="spec-item-num">01</span>
                      <div>
                        <strong>Mathematical Foundations &amp; Data Analysis:</strong> Linear algebra, vector calculus, probability, statistics, and data wrangling with NumPy, Pandas, and Matplotlib.
                      </div>
                    </li>
                    <li className="spec-item">
                      <span className="spec-item-num">02</span>
                      <div>
                        <strong>Classical Machine Learning:</strong> Supervised and unsupervised algorithms (Linear/Logistic Regression, Random Forests, XGBoost, SVM, K-Means, PCA) with Scikit-Learn.
                      </div>
                    </li>
                    <li className="spec-item">
                      <span className="spec-item-num">03</span>
                      <div>
                        <strong>Deep Learning &amp; Computer Vision:</strong> Multi-layer Perceptrons, CNNs, image classification, object detection (YOLO), and transfer learning using PyTorch and OpenCV.
                      </div>
                    </li>
                    <li className="spec-item">
                      <span className="spec-item-num">04</span>
                      <div>
                        <strong>NLP &amp; Large Language Model Pipelines:</strong> Text processing, Transformers, attention mechanisms, fine-tuning Hugging Face models, and building RAG applications with vector databases.
                      </div>
                    </li>
                    <li className="spec-item">
                      <span className="spec-item-num">05</span>
                      <div>
                        <strong>Production Deployment &amp; MLOps:</strong> Model containerization with Docker, deploying inference endpoints on AWS/GCP, and monitoring drift with MLflow.
                      </div>
                    </li>
                  </ul>
                </div>

                <div>
                  <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', fontWeight: 400, color: 'var(--text-primary)', marginBottom: '0.85rem' }}>
                    Projects &amp; Deliverables
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                    <div className="pipeline-card">
                      <div className="pipeline-stage">CAPSTONE 01</div>
                      <div className="pipeline-name">Real-Time Edge Vision Pipeline</div>
                      <div className="pipeline-info">
                        Edge-deployable object detection and tracking system using OpenCV and custom PyTorch weights.
                      </div>
                    </div>

                    <div className="pipeline-card">
                      <div className="pipeline-stage">CAPSTONE 02</div>
                      <div className="pipeline-name">Domain-Specific RAG Copilot</div>
                      <div className="pipeline-info">
                        Retrieval-augmented generation assistant with dense vector search, semantic embeddings, and streaming output.
                      </div>
                    </div>

                    <div style={{ marginTop: '0.65rem' }}>
                      <a href={applyUrl} target="_blank" rel="noopener noreferrer" className="btn-white btn-sm" style={{ width: '100%', justifyContent: 'center' }}>
                        Apply for AI Track &rarr;
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </article>

          {/* =================================================================
             DOMAIN 2: FULLSTACK DEVELOPMENT (MERN & JAVA)
             ================================================================= */}
          <article className="domain-spec-block spotlight-surface" id="domain-dev" data-reveal="">
            <div className="domain-spec-top">
              <div>
                <span className="mono text-terracotta" style={{ fontSize: '0.75rem', fontWeight: 700 }}>02 / TRACK</span>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.85rem', fontWeight: 400, color: 'var(--text-primary)', marginTop: '0.25rem' }}>
                  Fullstack Development (MERN &amp; Java 21)
                </h2>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                <span className="dark-pill">React 19</span>
                <span className="dark-pill">Node.js</span>
                <span className="dark-pill">Express</span>
                <span className="dark-pill">Java 21</span>
                <span className="dark-pill">Spring Boot 3</span>
                <span className="dark-pill">MongoDB</span>
                <span className="dark-pill">PostgreSQL</span>
              </div>
            </div>

            <div className="domain-spec-body">
              <div className="spec-columns">
                <div>
                  <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', fontWeight: 400, color: 'var(--text-primary)', marginBottom: '0.85rem' }}>
                    Curriculum &amp; Milestones
                  </h3>
                  <ul className="spec-list">
                    <li className="spec-item">
                      <span className="spec-item-num">01</span>
                      <div>
                        <strong>Modern Frontend Architecture:</strong> Semantic HTML5, CSS Grid/Flexbox, ES6+ JavaScript, TypeScript fundamentals, React 19, hooks, and responsive UX design.
                      </div>
                    </li>
                    <li className="spec-item">
                      <span className="spec-item-num">02</span>
                      <div>
                        <strong>Node.js &amp; Express Backend:</strong> RESTful API design, middleware patterns, JWT authentication, role-based access control (RBAC), and MongoDB schema modeling with Mongoose.
                      </div>
                    </li>
                    <li className="spec-item">
                      <span className="spec-item-num">03</span>
                      <div>
                        <strong>Enterprise Java 21 &amp; Spring Boot 3:</strong> Core Java OOP, multithreading, Spring Core, Spring Data JPA, Hibernate, relational schema design with PostgreSQL, and Spring Security.
                      </div>
                    </li>
                    <li className="spec-item">
                      <span className="spec-item-num">04</span>
                      <div>
                        <strong>Distributed Architecture &amp; Caching:</strong> Microservices patterns, Redis caching, message queues with Kafka/RabbitMQ, and WebSocket live communication.
                      </div>
                    </li>
                    <li className="spec-item">
                      <span className="spec-item-num">05</span>
                      <div>
                        <strong>DevOps &amp; Cloud Deployment:</strong> Docker containerization, multi-stage builds, GitHub Actions CI/CD pipelines, Nginx reverse proxy, and cloud deployment on Linux VPS.
                      </div>
                    </li>
                  </ul>
                </div>

                <div>
                  <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', fontWeight: 400, color: 'var(--text-primary)', marginBottom: '0.85rem' }}>
                    Projects &amp; Deliverables
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                    <div className="pipeline-card">
                      <div className="pipeline-stage" style={{ color: 'var(--accent-terracotta)' }}>CAPSTONE 01</div>
                      <div className="pipeline-name">Real-Time Collaborative Workspace</div>
                      <div className="pipeline-info">
                        Full-stack MERN application with WebSocket live synchronization, document editing, and role authentication.
                      </div>
                    </div>

                    <div className="pipeline-card">
                      <div className="pipeline-stage" style={{ color: 'var(--accent-terracotta)' }}>CAPSTONE 02</div>
                      <div className="pipeline-name">Spring Boot Microservices Engine</div>
                      <div className="pipeline-info">
                        Distributed transactional backend with Spring Cloud Gateway, PostgreSQL, and Docker Compose orchestration.
                      </div>
                    </div>

                    <div style={{ marginTop: '0.65rem' }}>
                      <a href={applyUrl} target="_blank" rel="noopener noreferrer" className="btn-white btn-sm" style={{ width: '100%', justifyContent: 'center' }}>
                        Apply for Dev Track &rarr;
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </article>

          {/* =================================================================
             DOMAIN 3: DATA STRUCTURES & ALGORITHMS (C++ & JAVA)
             ================================================================= */}
          <article className="domain-spec-block spotlight-surface" id="domain-dsa" data-reveal="">
            <div className="domain-spec-top">
              <div>
                <span className="mono" style={{ fontSize: '0.75rem', fontWeight: 700, color: '#38bdf8' }}>03 / TRACK</span>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.85rem', fontWeight: 400, color: 'var(--text-primary)', marginTop: '0.25rem' }}>
                  Technical DSA (C++20 &amp; Java)
                </h2>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                <span className="dark-pill">C++20 STL</span>
                <span className="dark-pill">Java Collections</span>
                <span className="dark-pill">LeetCode</span>
                <span className="dark-pill">Codeforces</span>
                <span className="dark-pill">Dynamic Programming</span>
              </div>
            </div>

            <div className="domain-spec-body">
              <div className="spec-columns">
                <div>
                  <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', fontWeight: 400, color: 'var(--text-primary)', marginBottom: '0.85rem' }}>
                    Curriculum &amp; Milestones
                  </h3>
                  <ul className="spec-list">
                    <li className="spec-item">
                      <span className="spec-item-num">01</span>
                      <div>
                        <strong>Foundational Structures:</strong> Arrays, Strings, Two Pointers, Sliding Window, Matrix operations, and Bit Manipulation with time and space complexity proofs.
                      </div>
                    </li>
                    <li className="spec-item">
                      <span className="spec-item-num">02</span>
                      <div>
                        <strong>Linear &amp; Non-Linear Data Structures:</strong> Singly/Doubly Linked Lists, Stacks, Queues, Monotonic Stacks, Priority Queues, Binary Heaps, and Hash Tables.
                      </div>
                    </li>
                    <li className="spec-item">
                      <span className="spec-item-num">03</span>
                      <div>
                        <strong>Hierarchical Structures:</strong> Binary Trees, BSTs, AVL Trees, Segment Trees, Fenwick Trees (BIT), and Trie implementations.
                      </div>
                    </li>
                    <li className="spec-item">
                      <span className="spec-item-num">04</span>
                      <div>
                        <strong>Graph Algorithms:</strong> BFS, DFS, Topological Sorting, Cycle Detection, Shortest Paths (Dijkstra, Bellman-Ford, Floyd-Warshall), Minimum Spanning Trees (Kruskal, Prim), and Disjoint Set Union (DSU).
                      </div>
                    </li>
                    <li className="spec-item">
                      <span className="spec-item-num">05</span>
                      <div>
                        <strong>Advanced Problem Solving:</strong> Recursion, Backtracking, 1D/2D Dynamic Programming, DP on Trees, Bitmask DP, and Competitive Coding sprint strategies.
                      </div>
                    </li>
                  </ul>
                </div>

                <div>
                  <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', fontWeight: 400, color: 'var(--text-primary)', marginBottom: '0.85rem' }}>
                    Contests &amp; Milestones
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                    <div className="pipeline-card">
                      <div className="pipeline-stage" style={{ color: '#38bdf8' }}>BENCHMARK 01</div>
                      <div className="pipeline-name">The 300+ LeetCode Sprint</div>
                      <div className="pipeline-info">
                        Systematic coverage across Medium and Hard canonical interview patterns with optimal time complexities.
                      </div>
                    </div>

                    <div className="pipeline-card">
                      <div className="pipeline-stage" style={{ color: '#38bdf8' }}>BENCHMARK 02</div>
                      <div className="pipeline-name">Weekly Contests &amp; Rating Climb</div>
                      <div className="pipeline-info">
                        Scheduled participation in Codeforces Div. 2/3 rounds and LeetCode Biweekly Contests with peer post-mortems.
                      </div>
                    </div>

                    <div style={{ marginTop: '0.65rem' }}>
                      <a href={applyUrl} target="_blank" rel="noopener noreferrer" className="btn-white btn-sm" style={{ width: '100%', justifyContent: 'center' }}>
                        Apply for DSA Track &rarr;
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </article>
        </div>
      </section>
    </main>
  );
}
