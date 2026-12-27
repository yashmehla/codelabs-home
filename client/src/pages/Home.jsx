import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getApplyUrl } from '../utils/navigation';
import { setPageSEO } from '../utils/seo';
import LabsLogoSvg from '../components/LabsLogoSvg';
import ProjectShowcaseRibbon from '../components/ProjectShowcaseRibbon';
import PartnerShowcaseRibbon from '../components/PartnerShowcaseRibbon';

const ORIGINAL_TEXTS = {
  ai: `# PyTorch Real-Time Edge Vision Pipeline (YOLOv10 / ViT)
import torch
from codelabs.vision import VisionTransformer

model = VisionTransformer.load("jmit-cv-v1.pt", device="cuda:0")
tensors = model.preprocess(frame).to("cuda:0")
detections = model.detect(tensors, threshold=0.92)
for bbox, conf in detections:
    print(f"Object detected: {bbox} ({conf:.2f})")`,

  dev: `// Production Spring Boot 3.3 Microservice
@RestController
@RequestMapping("/api/v1/cohorts")
public class CohortController {
  private final SprintService sprintService;
  @GetMapping("/active")
  public ResponseEntity<List<SprintDTO>> getActiveSprints() {
    return ResponseEntity.ok(sprintService.fetchAllCurrent());
  }
}`,

  dsa: `// C++20 Dijkstra Shortest Path with STL Min-Heap
priority_queue<pair<int, int>, vector<pair<int, int>>, greater<>> pq;
dist[src] = 0;
pq.push({0, src});
while (!pq.empty()) {
  auto [d, u] = pq.top(); pq.pop();
  if (d > dist[u]) continue;
  for (auto& [v, w] : adj[u]) {
    if (dist[u] + w < dist[v]) {
      dist[v] = dist[u] + w; pq.push({dist[v], v});
    }
  }
}`
};

const FAQ_ITEMS = [
  {
    q: 'Who is eligible to apply?',
    a: 'Any 1st, 2nd, or 3rd year engineering student at JMIT Radaur across CSE, IT, AI&DS, ECE, or related branches who is passionate about computing is eligible to apply.'
  },
  {
    q: 'Do I need prior coding experience?',
    a: 'Yes. CodeLABS is an intensive engineering club. We look for students who already have foundational-to-intermediate knowledge in their chosen domain and are eager to build production software.'
  },
  {
    q: 'Can I participate in multiple tracks?',
    a: 'You select one primary focus track for regular sprints and collaborate across tracks during hackathons and open-source projects.'
  },
  {
    q: 'How does the selection process work?',
    a: 'Submit your profile and GitHub or LeetCode handle via the application portal. Shortlisted candidates are invited for an interactive domain review with club leads.'
  }
];

export default function Home() {
  const [activeTab, setActiveTab] = useState('ai');
  const [showCode, setShowCode] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [runStatus, setRunStatus] = useState('idle'); // 'idle' | 'running' | 'done'
  const [runResult, setRunResult] = useState('success'); // 'success' | 'error'
  const [isModified, setIsModified] = useState({ ai: false, dev: false, dsa: false });
  const [openFaq, setOpenFaq] = useState(0);
  const [applyUrl, setApplyUrl] = useState('https://apply.codelabs.mxhl.in');

  useEffect(() => {
    setApplyUrl(getApplyUrl());
    setPageSEO({
      title: 'CodeLABS • Technical & Computing Club • JMIT Radaur',
      description: 'Official student computing club of JMIT Radaur. Empowering engineering students across AI & ML, Fullstack Development, and Data Structures & Algorithms.',
      path: '/'
    });
  }, []);

  const switchTab = (tab) => {
    setActiveTab(tab);
    setRunStatus('idle');
    setIsRunning(false);
  };

  const handleInput = (tab, e) => {
    const currentText = e.currentTarget.innerText || '';
    const original = ORIGINAL_TEXTS[tab] || '';
    
    // Normalize newlines and consecutive whitespace
    const normCurrent = currentText.replace(/\r\n/g, '\n').replace(/\s+/g, ' ').trim();
    const normOrig = original.replace(/\r\n/g, '\n').replace(/\s+/g, ' ').trim();
    
    setIsModified(prev => ({
      ...prev,
      [tab]: normCurrent !== normOrig
    }));

    if (runStatus === 'done') {
      setRunStatus('idle');
    }
  };

  const handleRunCode = () => {
    if (isRunning) return;
    setIsRunning(true);
    setRunStatus('running');

    const modified = isModified[activeTab];

    setTimeout(() => {
      setIsRunning(false);
      setRunResult(modified ? 'error' : 'success');
      setRunStatus('done');
    }, 750);
  };

  return (
    <main>
      {/* ===================================================================
          1. SPLIT HERO SECTION (CRIMSON FROST WINTER THEME)
          =================================================================== */}
      <section className="claude-hero-section">
        <div className="container">
          <div className="claude-hero-grid">
            
            {/* Left Column: Editorial Serif Title & Action Card */}
            <div className="claude-hero-left">
              <h1 className="claude-hero-title">
                Think deep,<br />
                <span className="claude-hero-title-frost">build faster</span>
              </h1>

              <p className="claude-hero-subtitle">
                Master the theory in sprints, ship in production. Student-driven computing and engineering at JMIT Radaur.
              </p>

              {/* Frosted Action Box */}
              <div className="claude-action-card spotlight-surface">
                <Link to="/domains" className="claude-btn-google">
                  <span style={{ color: 'var(--accent-red-bright)', fontSize: '1rem' }}>&#10034;</span>
                  <span>Explore Domains</span>
                </Link>

                <div className="claude-or-divider">
                  <span>OR</span>
                </div>

                <a 
                  href={applyUrl} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="claude-btn-email external-apply-btn"
                >
                  Apply for Winter 2K27 Intake &rarr;
                </a>

                <p className="claude-terms-note">
                  Official Technical &amp; Computing Club of Seth Jai Parkash Mukand Lal Institute of Engineering and Technology (JMIT), Radaur.
                </p>
              </div>
            </div>

            {/* Right Column: Frosted Snow Interactive Showcase Card */}
            <div className="claude-showcase-panel">
              {/* Segmented Pill Toggle */}
              <div className="claude-segmented-toggle" role="tablist" aria-label="Domain Tracks">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'ai'}
                  className={`toggle-segment-btn ${activeTab === 'ai' ? 'active' : ''}`}
                  onClick={() => switchTab('ai')}
                >
                  AI &amp; ML
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'dev'}
                  className={`toggle-segment-btn ${activeTab === 'dev' ? 'active' : ''}`}
                  onClick={() => switchTab('dev')}
                >
                  Fullstack Dev
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'dsa'}
                  className={`toggle-segment-btn ${activeTab === 'dsa' ? 'active' : ''}`}
                  onClick={() => switchTab('dsa')}
                >
                  Technical DSA
                </button>
              </div>

              {/* Showcase Body (Uniform Height & Clean Flex Column) */}
              <div className="showcase-content-uniform">
                {activeTab === 'ai' && (
                  <div className="showcase-body">
                    <div className="showcase-info-zone">
                      <span className="showcase-track-eyebrow">TRACK 01 • INTELLIGENCE &amp; VISION</span>
                      <h2 className="showcase-track-title">Neural Networks &amp; Computer Vision</h2>
                      <p className="showcase-track-desc">
                        Mathematical foundations to training deep neural networks, real-time edge vision inference, and fine-tuning transformer architectures with PyTorch.
                      </p>
                    </div>

                    {/* Interactive Code Dropdown / Accordion */}
                    <div className="showcase-code-wrapper">
                      <button 
                        type="button" 
                        className="showcase-code-toggle"
                        onClick={() => setShowCode(!showCode)}
                        aria-expanded={showCode}
                      >
                        <span className="toggle-left">
                          <span className="code-toggle-icon">{showCode ? '▼' : '▶'}</span>
                          <span className="code-toggle-label">PyTorch Vision Pipeline</span>
                        </span>
                        <span className="code-lang-tag">Python 3.11</span>
                      </button>

                      {showCode && (
                        <div 
                          className="showcase-code-box"
                          contentEditable={true}
                          suppressContentEditableWarning={true}
                          onInput={(e) => handleInput('ai', e)}
                          spellCheck={false}
                        >
                          <span className="code-comment"># PyTorch Real-Time Edge Vision Pipeline (YOLOv10 / ViT)</span><br />
                          <span className="code-keyword">import</span> torch<br />
                          <span className="code-keyword">from</span> codelabs.vision <span className="code-keyword">import</span> VisionTransformer<br /><br />
                          model = VisionTransformer.load(<span className="code-str">"jmit-cv-v1.pt"</span>, device=<span className="code-str">"cuda:0"</span>)<br />
                          tensors = model.preprocess(frame).to(<span className="code-str">"cuda:0"</span>)<br />
                          detections = model.detect(tensors, threshold=<span className="code-metric">0.92</span>)<br />
                          <span className="code-keyword">for</span> bbox, conf <span className="code-keyword">in</span> detections:<br />
                          &nbsp;&nbsp;&nbsp;&nbsp;print(<span className="code-str">f"Object detected: &#123;bbox&#125; (&#123;conf:.2f&#125;)"</span>)
                        </div>
                      )}
                    </div>

                    {/* Execution Simulator */}
                    <div className="showcase-runtime-card">
                      <div className="runtime-terminal-head">
                        <span className="terminal-dot red"></span>
                        <span className="terminal-dot yellow"></span>
                        <span className="terminal-dot green"></span>
                        <span className="terminal-title">Output Console</span>
                        <button 
                          type="button" 
                          className={`btn-run-code ${isRunning ? 'running' : ''}`}
                          onClick={handleRunCode}
                          disabled={isRunning}
                        >
                          {isRunning ? (
                            <>
                              <span className="run-spinner"></span>
                              <span>Executing...</span>
                            </>
                          ) : (
                            <>
                              <span className="run-triangle">▶</span>
                              <span>Run Code</span>
                            </>
                          )}
                        </button>
                      </div>

                      <div className="runtime-console-body">
                        {runStatus === 'idle' && (
                          <div className="console-msg idle">Click &ldquo;Run Code&rdquo; to simulate live PyTorch inference on JMIT GPU cluster...</div>
                        )}
                        {runStatus === 'running' && (
                          <div className="console-msg running">
                            Allocating CUDA tensor buffers [128, 3, 224, 224]...<br />
                            Running forward pass through VisionTransformer...
                          </div>
                        )}
                        {runStatus === 'done' && runResult === 'success' && (
                          <div className="console-msg done">
                            <span className="console-success">✓ Inference Complete • 10.4ms</span><br />
                            <span className="console-dim">&gt; CUDA Device: NVIDIA RTX 4090 • VRAM: 1.4 GB</span><br />
                            <span className="console-text">&gt; Object detected: [Person, 0.96] | [Laptop, 0.94] | [Keyboard, 0.91]</span><br />
                            <span className="console-metric">&gt; FPS: 96.2 • Zero dropouts reported</span>
                          </div>
                        )}
                        {runStatus === 'done' && runResult === 'error' && (
                          <div className="console-msg done">
                            <span className="console-error">RuntimeError: Code mismatch in VisionTransformer execution</span><br />
                            <span className="console-dim">&gt; Traceback (most recent call last):</span><br />
                            <span className="console-text">&gt; File &quot;edge_vision.py&quot;, line 6: Tensor dimension or model signature mismatch</span><br />
                            <span className="console-metric">&gt; Execution terminated with non-zero exit code 1</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="showcase-pills-row">
                      <span className="light-pill">Python</span>
                      <span className="light-pill">PyTorch</span>
                      <span className="light-pill">OpenCV</span>
                      <span className="light-pill">Hugging Face</span>
                      <span className="light-pill">CUDA</span>
                    </div>
                  </div>
                )}

                {activeTab === 'dev' && (
                  <div className="showcase-body">
                    <div className="showcase-info-zone">
                      <span className="showcase-track-eyebrow" style={{ color: 'var(--accent-terracotta)' }}>TRACK 02 • FULLSTACK SYSTEMS</span>
                      <h2 className="showcase-track-title">React 19 &amp; Enterprise Java 21</h2>
                      <p className="showcase-track-desc">
                        End-to-end fullstack systems, high-throughput RESTful microservices, and distributed architecture with Spring Boot 3 and PostgreSQL.
                      </p>
                    </div>

                    {/* Interactive Code Dropdown / Accordion */}
                    <div className="showcase-code-wrapper">
                      <button 
                        type="button" 
                        className="showcase-code-toggle"
                        onClick={() => setShowCode(!showCode)}
                        aria-expanded={showCode}
                      >
                        <span className="toggle-left">
                          <span className="code-toggle-icon">{showCode ? '▼' : '▶'}</span>
                          <span className="code-toggle-label">Spring Boot 3 Controller</span>
                        </span>
                        <span className="code-lang-tag">Java 21</span>
                      </button>

                      {showCode && (
                        <div 
                          className="showcase-code-box"
                          contentEditable={true}
                          suppressContentEditableWarning={true}
                          onInput={(e) => handleInput('dev', e)}
                          spellCheck={false}
                        >
                          <span className="code-comment">// Production Spring Boot 3.3 Microservice</span><br />
                          <span className="code-keyword">@RestController</span><br />
                          <span className="code-keyword">@RequestMapping</span>(<span className="code-str">"/api/v1/cohorts"</span>)<br />
                          <span className="code-keyword">public class</span> <span className="code-metric">CohortController</span> &#123;<br />
                          &nbsp;&nbsp;<span className="code-keyword">private final</span> SprintService sprintService;<br />
                          &nbsp;&nbsp;<span className="code-keyword">@GetMapping</span>(<span className="code-str">"/active"</span>)<br />
                          &nbsp;&nbsp;<span className="code-keyword">public</span> ResponseEntity&lt;List&lt;SprintDTO&gt;&gt; getActiveSprints() &#123;<br />
                          &nbsp;&nbsp;&nbsp;&nbsp;<span className="code-keyword">return</span> ResponseEntity.ok(sprintService.fetchAllCurrent());<br />
                          &nbsp;&nbsp;&#125;<br />
                          &#125;
                        </div>
                      )}
                    </div>

                    {/* Execution Simulator */}
                    <div className="showcase-runtime-card">
                      <div className="runtime-terminal-head">
                        <span className="terminal-dot red"></span>
                        <span className="terminal-dot yellow"></span>
                        <span className="terminal-dot green"></span>
                        <span className="terminal-title">Output Console</span>
                        <button 
                          type="button" 
                          className={`btn-run-code ${isRunning ? 'running' : ''}`}
                          onClick={handleRunCode}
                          disabled={isRunning}
                        >
                          {isRunning ? (
                            <>
                              <span className="run-spinner"></span>
                              <span>Executing...</span>
                            </>
                          ) : (
                            <>
                              <span className="run-triangle">▶</span>
                              <span>Run Code</span>
                            </>
                          )}
                        </button>
                      </div>

                      <div className="runtime-console-body">
                        {runStatus === 'idle' && (
                          <div className="console-msg idle">Click &ldquo;Run Code&rdquo; to simulate Spring Boot API dispatch...</div>
                        )}
                        {runStatus === 'running' && (
                          <div className="console-msg running">
                            Dispatching GET /api/v1/cohorts/active through HikariCP pool...<br />
                            Connecting to PostgreSQL 16 cluster...
                          </div>
                        )}
                        {runStatus === 'done' && runResult === 'success' && (
                          <div className="console-msg done">
                            <span className="console-success">✓ HTTP 200 OK • Latency 8.2ms</span><br />
                            <span className="console-dim">&gt; Content-Type: application/json; charset=UTF-8</span><br />
                            <span className="console-text">&gt; Payload: [&#123;&quot;track&quot;:&quot;Fullstack&quot;,&quot;seats&quot;:30,&quot;status&quot;:&quot;OPEN&quot;&#125;]</span><br />
                            <span className="console-metric">&gt; Connection Pool: 24 active • 0 errors</span>
                          </div>
                        )}
                        {runStatus === 'done' && runResult === 'error' && (
                          <div className="console-msg done">
                            <span className="console-error">Build Failure: Spring Boot Compilation Error</span><br />
                            <span className="console-dim">&gt; [ERROR] CohortController.java: Method signature or endpoint mapping mismatch</span><br />
                            <span className="console-text">&gt; HTTP 500 Internal Server Error &bull; DispatcherServlet route unresolved</span><br />
                            <span className="console-metric">&gt; Process exited with status 1</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="showcase-pills-row">
                      <span className="light-pill">React 19</span>
                      <span className="light-pill">Node.js</span>
                      <span className="light-pill">Java 21</span>
                      <span className="light-pill">Spring Boot 3</span>
                      <span className="light-pill">PostgreSQL</span>
                    </div>
                  </div>
                )}

                {activeTab === 'dsa' && (
                  <div className="showcase-body">
                    <div className="showcase-info-zone">
                      <span className="showcase-track-eyebrow" style={{ color: '#2563eb' }}>TRACK 03 • ALGORITHMIC SPRINTS</span>
                      <h2 className="showcase-track-title">Competitive Problem Solving</h2>
                      <p className="showcase-track-desc">
                        Rigorous data structures, graph algorithms, dynamic programming, and weekly timed sprints on LeetCode and Codeforces in C++20 and Java.
                      </p>
                    </div>

                    {/* Interactive Code Dropdown / Accordion */}
                    <div className="showcase-code-wrapper">
                      <button 
                        type="button" 
                        className="showcase-code-toggle"
                        onClick={() => setShowCode(!showCode)}
                        aria-expanded={showCode}
                      >
                        <span className="toggle-left">
                          <span className="code-toggle-icon">{showCode ? '▼' : '▶'}</span>
                          <span className="code-toggle-label">C++20 Dijkstra Shortest Path</span>
                        </span>
                        <span className="code-lang-tag">C++20</span>
                      </button>

                      {showCode && (
                        <div 
                          className="showcase-code-box"
                          contentEditable={true}
                          suppressContentEditableWarning={true}
                          onInput={(e) => handleInput('dsa', e)}
                          spellCheck={false}
                        >
                          <span className="code-comment">// C++20 Dijkstra Shortest Path with STL Min-Heap</span><br />
                          <span className="code-keyword">priority_queue</span>&lt;pair&lt;<span className="code-keyword">int</span>, <span className="code-keyword">int</span>&gt;, vector&lt;pair&lt;<span className="code-keyword">int</span>, <span className="code-keyword">int</span>&gt;&gt;, greater&lt;&gt;&gt; pq;<br />
                          dist[src] = <span className="code-metric">0</span>;<br />
                          pq.push(&#123;<span className="code-metric">0</span>, src&#125;);<br />
                          <span className="code-keyword">while</span> (!pq.empty()) &#123;<br />
                          &nbsp;&nbsp;<span className="code-keyword">auto</span> [d, u] = pq.top(); pq.pop();<br />
                          &nbsp;&nbsp;<span className="code-keyword">if</span> (d &gt; dist[u]) <span className="code-keyword">continue</span>;<br />
                          &nbsp;&nbsp;<span className="code-keyword">for</span> (<span className="code-keyword">auto</span>&amp; [v, w] : adj[u]) &#123;<br />
                          &nbsp;&nbsp;&nbsp;&nbsp;<span className="code-keyword">if</span> (dist[u] + w &lt; dist[v]) &#123;<br />
                          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;dist[v] = dist[u] + w; pq.push(&#123;dist[v], v&#125;);<br />
                          &nbsp;&nbsp;&nbsp;&nbsp;&#125;<br />
                          &nbsp;&nbsp;&#125;<br />
                          &#125;
                        </div>
                      )}
                    </div>

                    {/* Execution Simulator */}
                    <div className="showcase-runtime-card">
                      <div className="runtime-terminal-head">
                        <span className="terminal-dot red"></span>
                        <span className="terminal-dot yellow"></span>
                        <span className="terminal-dot green"></span>
                        <span className="terminal-title">Judge Console</span>
                        <button 
                          type="button" 
                          className={`btn-run-code ${isRunning ? 'running' : ''}`}
                          onClick={handleRunCode}
                          disabled={isRunning}
                        >
                          {isRunning ? (
                            <>
                              <span className="run-spinner"></span>
                              <span>Executing...</span>
                            </>
                          ) : (
                            <>
                              <span className="run-triangle">▶</span>
                              <span>Run Code</span>
                            </>
                          )}
                        </button>
                      </div>

                      <div className="runtime-console-body">
                        {runStatus === 'idle' && (
                          <div className="console-msg idle">Click &ldquo;Run Code&rdquo; to test solution against judge testcases...</div>
                        )}
                        {runStatus === 'running' && (
                          <div className="console-msg running">
                            Compiling with g++ -O3 -std=c++20...<br />
                            Executing against 48 testcases (including stress tests)...
                          </div>
                        )}
                        {runStatus === 'done' && runResult === 'success' && (
                          <div className="console-msg done">
                            <span className="console-success">✓ Accepted • 48 / 48 Testcases Passed</span><br />
                            <span className="console-dim">&gt; Runtime: 0 ms • Beats 100.00% of C++ submissions</span><br />
                            <span className="console-text">&gt; Memory: 14.2 MB • Beats 94.8%</span><br />
                            <span className="console-metric">&gt; Complexity: O((V + E) log V) optimal</span>
                          </div>
                        )}
                        {runStatus === 'done' && runResult === 'error' && (
                          <div className="console-msg done">
                            <span className="console-error">Compilation Error: Syntax error in C++20 source</span><br />
                            <span className="console-dim">&gt; g++ -O3 -std=c++20: syntax deviation or invalid token</span><br />
                            <span className="console-text">&gt; solution.cpp:8: error: expected &lsquo;;&rsquo; before end of statement</span><br />
                            <span className="console-metric">&gt; Compilation failed with exit status 1 • 0/48 testcases run</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="showcase-pills-row">
                      <span className="light-pill">C++20 STL</span>
                      <span className="light-pill">Java Collections</span>
                      <span className="light-pill">LeetCode</span>
                      <span className="light-pill">Codeforces</span>
                      <span className="light-pill">Graphs &amp; DP</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================
          PROJECT SHOWCASE RIBBON (CONFIGURABLE CIRCULAR MARQUEE)
          =================================================================== */}
      <ProjectShowcaseRibbon />

      {/* ===================================================================
          2. THE THREE DOMAINS (FROSTED EDITORIAL CARDS)
          =================================================================== */}
      <section className="section alt-bg">
        <div className="container">
          <div className="section-head" data-reveal="">
            <span className="section-eyebrow">CURATED SPECIALIZATIONS</span>
            <h2 className="section-title">The Three Core Domains</h2>
            <p className="section-lead">
              Every member chooses a primary track to master with structured weekly milestones, peer code reviews, and mentor office hours.
            </p>
          </div>

          <div className="claude-domains-grid">
            {/* Domain 01 */}
            <div className="claude-card spotlight-surface" data-reveal="1">
              <span className="claude-card-num">01 / TRACK</span>
              <h3 className="claude-card-title">Artificial Intelligence &amp; ML</h3>
              <p className="claude-card-desc">
                From foundational math to training convolutional models, PyTorch vision pipelines, and fine-tuning transformer architectures.
              </p>

              <div className="claude-pill-row">
                <span className="dark-pill">Python</span>
                <span className="dark-pill">PyTorch</span>
                <span className="dark-pill">OpenCV</span>
                <span className="dark-pill">Transformers</span>
              </div>

              <div className="claude-card-action">
                <Link to="/domains#domain-ai" className="claude-link">
                  <span>Explore Curriculum</span>
                  <span>&rarr;</span>
                </Link>
              </div>
            </div>

            {/* Domain 02 */}
            <div className="claude-card spotlight-surface" data-reveal="2">
              <span className="claude-card-num" style={{ color: 'var(--accent-terracotta)' }}>02 / TRACK</span>
              <h3 className="claude-card-title">Development (MERN &amp; Java)</h3>
              <p className="claude-card-desc">
                End-to-end fullstack engineering with React 19, Node.js, Express, MongoDB, and enterprise Java 21 with Spring Boot 3.
              </p>

              <div className="claude-pill-row">
                <span className="dark-pill">React 19</span>
                <span className="dark-pill">Java 21</span>
                <span className="dark-pill">Spring Boot 3</span>
                <span className="dark-pill">PostgreSQL</span>
              </div>

              <div className="claude-card-action">
                <Link to="/domains#domain-dev" className="claude-link">
                  <span>Explore Curriculum</span>
                  <span>&rarr;</span>
                </Link>
              </div>
            </div>

            {/* Domain 03 */}
            <div className="claude-card spotlight-surface" data-reveal="3">
              <span className="claude-card-num" style={{ color: '#38bdf8' }}>03 / TRACK</span>
              <h3 className="claude-card-title">Technical (DSA &amp; CP)</h3>
              <p className="claude-card-desc">
                Algorithmic problem solving, standard libraries, graph theory, and weekly competitive programming sprints on LeetCode and Codeforces.
              </p>

              <div className="claude-pill-row">
                <span className="dark-pill">C++20 STL</span>
                <span className="dark-pill">Java Collections</span>
                <span className="dark-pill">LeetCode</span>
                <span className="dark-pill">Codeforces</span>
              </div>

              <div className="claude-card-action">
                <Link to="/domains#domain-dsa" className="claude-link">
                  <span>Explore Curriculum</span>
                  <span>&rarr;</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================
          3. WHAT WE DO (BENTO DIRECTIVES)
          =================================================================== */}
      <section className="section">
        <div className="container">
          <div className="section-head" data-reveal="">
            <span className="section-eyebrow">WHAT WE DO</span>
            <h2 className="section-title">The CodeLABS Directives</h2>
            <p className="section-lead">
              A student-driven computing club at JMIT Radaur dedicated to technical depth, production engineering, and career readiness.
            </p>
          </div>

          <div className="bento-directives-grid">
            <div className="bento-card bento-span-7 spotlight-surface" data-reveal="1">
              <div>
                <div className="claude-directive-step">01</div>
                <h3 className="claude-directive-heading">Hands-On Build Sprints</h3>
                <p className="claude-directive-text">
                  Practical, build-along sessions in MERN, Java Spring Boot, and PyTorch led by experienced student leads.
                </p>
              </div>
              <div className="bento-visual-box">
                <div className="bento-pipeline-flow">
                  <span className="bento-flow-chip">MERN</span>
                  <span className="bento-flow-arrow">&rarr;</span>
                  <span className="bento-flow-chip">Java Spring Boot</span>
                  <span className="bento-flow-arrow">&rarr;</span>
                  <span className="bento-flow-chip is-hot">PyTorch</span>
                </div>
              </div>
            </div>

            <div className="bento-card bento-span-5 spotlight-surface" data-reveal="2">
              <div>
                <div className="claude-directive-step">02</div>
                <h3 className="claude-directive-heading">Timed Algorithmic Contests</h3>
                <p className="claude-directive-text">
                  Regular timed contests on LeetCode and Codeforces in C++ and Java to sharpen problem-solving speed and accuracy.
                </p>
              </div>
              <div className="bento-visual-box" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
                <span className="mono" style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>LeetCode &bull; Codeforces</span>
                <svg width="118" height="36" viewBox="0 0 118 36" fill="none" aria-hidden="true">
                  <defs>
                    <linearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#d6454e" stopOpacity="0.35" />
                      <stop offset="100%" stopColor="#d6454e" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path d="M2 30 L22 25 L44 27 L66 17 L88 13 L112 5 L112 34 L2 34 Z" fill="url(#sparkFill)" />
                  <path d="M2 30 L22 25 L44 27 L66 17 L88 13 L112 5" stroke="#d6454e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx="112" cy="5" r="3.5" fill="#f6f9fe" stroke="#d6454e" strokeWidth="2" />
                </svg>
              </div>
            </div>

            <div className="bento-card bento-span-5 spotlight-surface" data-reveal="3">
              <div>
                <div className="claude-directive-step">03</div>
                <h3 className="claude-directive-heading">Hackathon Squads</h3>
                <p className="claude-directive-text">
                  Multidisciplinary squads building complete production systems and competing in state and national hackathons.
                </p>
              </div>
              <div className="bento-visual-box">
                <div className="bento-pipeline-flow">
                  <span className="bento-flow-chip is-hot">AI &amp; ML</span>
                  <span className="bento-flow-chip">Fullstack</span>
                  <span className="bento-flow-chip">DSA</span>
                </div>
              </div>
            </div>

            <div className="bento-card bento-span-7 spotlight-surface" data-reveal="4">
              <div>
                <div className="claude-directive-step">04</div>
                <h3 className="claude-directive-heading">1-on-1 Peer Mentorship</h3>
                <p className="claude-directive-text">
                  Direct guidance for junior students to accelerate technical mastery, portfolio development, and interview readiness.
                </p>
              </div>
              <div className="bento-visual-box">
                <div className="bento-pipeline-flow">
                  <span className="bento-flow-chip">Technical Mastery</span>
                  <span className="bento-flow-arrow">&rarr;</span>
                  <span className="bento-flow-chip">Portfolio Development</span>
                  <span className="bento-flow-arrow">&rarr;</span>
                  <span className="bento-flow-chip is-hot">Interview Readiness</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================
          PARTNER SHOWCASE RIBBON (CONFIGURABLE LOGOS-ONLY MARQUEE)
          =================================================================== */}
      <PartnerShowcaseRibbon />

      {/* ===================================================================
          4. CONNECTED INTAKE TIMELINE
          =================================================================== */}
      <section className="section alt-bg">
        <div className="container">
          <div className="section-head" data-reveal="">
            <span className="section-eyebrow">ROADMAP</span>
            <h2 className="section-title">Winter 2K27 Intake Roadmap</h2>
            <p className="section-lead">
              Key milestones for candidate registration, domain reviews, and cohort kickoff at JMIT Radaur.
            </p>
          </div>

          <div className="roadmap-pipeline">
            <div className="roadmap-connector" aria-hidden="true" />

            <div className="roadmap-step-card spotlight-surface" data-reveal="1">
              <div className="roadmap-node-row">
                <span className="roadmap-node">01</span>
                <div className="claude-timeline-date" style={{ marginBottom: 0 }}>STAGE 01 • JAN 2027</div>
              </div>
              <h3 className="claude-timeline-title">Applications Open</h3>
              <p className="claude-directive-text">
                Registration forms go live for 1st, 2nd, and 3rd year engineering students across all branches at JMIT.
              </p>
            </div>

            <div className="roadmap-step-card spotlight-surface" data-reveal="2">
              <div className="roadmap-node-row">
                <span className="roadmap-node">02</span>
                <div className="claude-timeline-date" style={{ marginBottom: 0 }}>STAGE 02 • JAN 2027</div>
              </div>
              <h3 className="claude-timeline-title">Interactive Reviews (Interviews)</h3>
              <p className="claude-directive-text">
                Shortlisted candidates participate in domain-specific interactive problem-solving discussions with mentors.
              </p>
            </div>

            <div className="roadmap-step-card spotlight-surface" data-reveal="3">
              <div className="roadmap-node-row">
                <span className="roadmap-node">03</span>
                <div className="claude-timeline-date" style={{ marginBottom: 0 }}>STAGE 03 • JAN 2027</div>
              </div>
              <h3 className="claude-timeline-title">Cohort Kickoff</h3>
              <p className="claude-directive-text">
                Official induction, domain squad allocations, and commencement of Winter 2K27 build sprints.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================
          5. SPLIT FREQUENTLY ASKED QUESTIONS ACCORDION
          =================================================================== */}
      <section className="section">
        <div className="container">
          <div className="faq-split-layout">
            <div data-reveal="">
              <span className="section-eyebrow">FAQ</span>
              <h2 className="section-title">Frequently Asked Questions</h2>
              <p className="section-lead">
                Key questions about membership, time commitment, and prerequisites at JMIT Radaur.
              </p>
            </div>

            <div className="faq-accordion-list" data-reveal="1">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={idx} className={`faq-accordion-item spotlight-surface ${isOpen ? 'is-open' : ''}`}>
                    <button
                      type="button"
                      className="faq-accordion-btn"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                    >
                      <span>{item.q}</span>
                      <span className="faq-accordion-icon" aria-hidden="true">+</span>
                    </button>
                    {isOpen && (
                      <div className="faq-accordion-panel">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================
          6. CLOSING CTA CARD
          =================================================================== */}
      <section className="section alt-bg" style={{ padding: '4rem 0 5.5rem' }}>
        <div className="container">
          <div className="claude-cta-card spotlight-surface" data-reveal="">
            <h2 className="claude-cta-title">
              Ready to build with <span className="brand-wordmark" style={{ display: 'inline-flex', verticalAlign: 'baseline', transform: 'none' }}><span className="brand-code" style={{ fontSize: 'inherit' }}>Code</span><LabsLogoSvg style={{ height: '0.73em' }} /></span>?
            </h2>
            <p className="claude-cta-desc">
              Applications for the Winter 2K27 cohort are now live. Join a community of builders and engineers at JMIT Radaur.
            </p>
            <a 
              href={applyUrl} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="btn-white btn-lg external-apply-btn"
            >
              Apply for Winter 2K27 Intake &rarr;
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
