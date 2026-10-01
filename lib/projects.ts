/**
 * Single source of truth for the Selected Work cards and the /work/[slug] case
 * study pages. Content is factual — stats stay qualitative, no invented metrics.
 * Adding a project is a data-only change: append a new entry to `projects`.
 */

export type Stat = { v: string; l: string };

/** Static frame treatment for cards with no recording yet: hairline boxes in the
    prototype's `.vfx` idiom. Positions are [top, left, width, height] in %. */
export type OverlayBox = { lbl: string; box: [number, number, number, number] };

export type Decision = {
  decision: string;
  why: string;
  tradeOff: string;
};

export type GroupedStack = {
  frontend?: string[];
  backend?: string[];
  mlAi?: string[];
  mobile?: string[];
  infra?: string[];
};

export type CaseStudyContent = {
  lead: string;
  overview: string;
  problem?: string;
  constraints?: string[];
  approach?: {
    prose: string;
    diagram?: string;
  };
  decisions?: Decision[];
  challenges?: {
    challenge: string;
    solution: string;
  }[];
  outcome?: string[];
  stack?: GroupedStack;
  nextSteps?: string[];
};

export type Project = {
  slug: string;
  title: string;
  subtitle: string;
  kicker: string;
  desc: string;
  role: string;
  timeframe: string;
  status: "published" | "draft";
  stats: Stat[];
  tags: string[];
  frame: "browser" | "phone";
  videoSrc?: string;
  posterSrc?: string;
  overlay?: OverlayBox[];
  repo?: string;
  live?: string;
  study?: CaseStudyContent;
};

export const projects: Project[] = [
  {
    slug: "director-ai",
    title: "Director-AI",
    subtitle: "Browser-based real-time computer vision system",
    kicker: "Vision AI · Real-time inference in the browser",
    desc: "A web-based computer-vision system that runs live inference in the browser — detecting, tracking, and overlaying results on a video feed in real time. Built to make vision models feel immediate, no install, just open and go.",
    role: "Creator & Engineer",
    timeframe: "2024",
    status: "published",
    stats: [
      { v: "Real-time", l: "Inference" },
      { v: "Failover", l: "Multi-provider" },
      { v: "Live", l: "Deployed" },
    ],
    tags: ["Computer Vision", "WebRTC", "Real-time", "Web App"],
    frame: "browser",
    videoSrc: "/videos/director-ai-promo.mp4",
    overlay: [
      { lbl: "person 0.98", box: [22, 14, 26, 40] },
      { lbl: "object 0.91", box: [38, 56, 22, 34] },
      { lbl: "face 0.87", box: [14, 44, 16, 22] },
    ],
    repo: "https://github.com/Atharva019/Director-AI",
    live: "https://director-ai-three.vercel.app",
    study: {
      lead: "A deployed vision-AI system that keeps working when a model provider doesn't.",
      overview: "A browser-native computer vision application that runs real-time object detection, tracking, and HUD overlays directly on live camera feeds with zero client installation.",
      problem: "Running vision-AI inference reliably in a browser without forcing users through a heavy local setup, and preventing the system from breaking when an upstream model API is throttled or offline.",
      constraints: [
        "Zero-install requirement: must run entirely from standard web browsers.",
        "Free-tier API limits: must survive strict rate limits and quota resets.",
        "Low-latency feedback: video overlay synchronization must feel responsive to the viewer.",
        "Single-developer scope: lean architecture without running heavy GPU server clusters.",
      ],
      approach: {
        prose: "Architected a dual-path pipeline: client-side frame capture and pre-processing feed into an automated provider failover router. If the primary vision inference provider returns errors or hits quota thresholds, the request automatically falls back to secondary endpoints with cached token pools.",
      },
      decisions: [
        {
          decision: "Client-side video capture via standard WebRTC MediaStream",
          why: "Eliminates native installations or browser plugins for users.",
          tradeOff: "Subject to browser-specific permissions and mobile hardware video encoding limits.",
        },
        {
          decision: "Automatic model failover router across providers",
          why: "Prevents a single API quota exhaustion from crashing the user experience.",
          tradeOff: "Added complexity in payload normalization across provider schemas.",
        },
        {
          decision: "Session-scoped quota allocation (5 free scene analyses per session)",
          why: "Protects API credentials while providing meaningful interactive utility.",
          tradeOff: "Power users must wait or bring own API keys for unbounded continuous stream analysis.",
        },
      ],
      challenges: [
        {
          challenge: "Handling variable network latencies without video-frame desynchronization.",
          solution: "Implemented timestamped overlay anchoring so bounding boxes pin to visual snapshots rather than lagging active playback.",
        },
      ],
      outcome: [
        "Live deployed system accessible publicly with active zero-install demo.",
        "Demonstrated automated multi-provider failover under simulated rate-limit errors.",
      ],
      stack: {
        frontend: ["React", "Next.js", "WebRTC", "Canvas API"],
        backend: ["Next.js API Routes", "Edge Runtime"],
        mlAi: ["Computer Vision APIs", "Multi-provider LLM Router"],
        infra: ["Vercel Edge Network"],
      },
      nextSteps: [
        "Experiment with client-side WebGPU/Wasm models (e.g., lightweight YOLO or MediaPipe) for fully offline 30 FPS inference.",
        "Add WebSockets for streaming token outputs alongside frame detections.",
      ],
    },
  },
  {
    slug: "ai-website-sales-agent",
    title: "AI Website Sales Agent",
    subtitle: "Autonomous sales assistant with phased grounding and tool execution",
    kicker: "GenAI + Systems · A phased autonomous agent",
    desc: "An autonomous sales agent that lives on a website — qualifying, answering, and guiding visitors toward action. Built in phases: retrieval and grounding first, then tool-use, then guardrails and hand-off, so the system stays trustworthy as it grows more capable.",
    role: "AI Systems Engineer",
    timeframe: "2024",
    status: "published",
    stats: [
      { v: "Agentic", l: "GenAI" },
      { v: "Phased", l: "Build" },
      { v: "Systems", l: "Grounded" },
    ],
    tags: ["GenAI", "Agents", "RAG", "Tool Use", "Systems"],
    frame: "browser",
    videoSrc: "/videos/ai-sales-agent-promo.mp4",
    study: {
      lead: "Building an autonomous website agent that stays trustworthy through phased capability layers.",
      overview: "An autonomous customer-facing sales agent designed to qualify prospective buyers, answer technical product inquiries, and guide visitors toward clear actions with grounded retrieval and safe hand-offs.",
      problem: "Traditional website chatbots either use rigid decision trees that frustrate visitors or unconstrained LLMs that hallucinate product specs, quote false pricing, and fail to convert leads.",
      constraints: [
        "Zero hallucination tolerance on pricing, company policies, and product availability.",
        "Sub-2-second response latency to maintain visitor engagement.",
        "Safe human hand-off mechanism when customer intent exceeds agent authority.",
        "Budget-conscious token consumption per visitor session.",
      ],
      approach: {
        prose: "Engineered in three distinct tiers: first, strict retrieval-augmented grounding on verified documentation; second, schema-validated tool calling for CRM lead qualification; third, deterministic guardrails and graceful human hand-off routing.",
      },
      decisions: [
        {
          decision: "Strict document chunk retrieval before generation",
          why: "Grounds responses strictly in uploaded knowledge base files to curb hallucinations.",
          tradeOff: "Agent cannot answer speculative questions outside the explicit knowledge scope.",
        },
        {
          decision: "Deterministic guardrails over conversational looseness",
          why: "Guarantees business safety regarding commitments, refund claims, and sensitive queries.",
          tradeOff: "Slightly less conversational 'flair' in exchange for absolute factual consistency.",
        },
        {
          decision: "Structured JSON tool execution for lead capture",
          why: "Validates contact info and qualification criteria before sending to backend services.",
          tradeOff: "Requires rigid prompt schema adherence from the underlying LLM.",
        },
      ],
      challenges: [
        {
          challenge: "Preventing prompt injections and jailbreaks attempting to elicit arbitrary discounts.",
          solution: "Implemented an input sanitizer and secondary evaluator pass that checks for prompt extraction and adversarial overrides.",
        },
      ],
      outcome: [
        "Shipped end-to-end prototype demo with interactive qualification flow.",
        "Demonstrated automated lead qualification without ungrounded pricing hallucinations.",
      ],
      stack: {
        frontend: ["React", "Tailwind CSS", "TypeScript"],
        backend: ["Python", "FastAPI"],
        mlAi: ["RAG Pipeline", "Vector Embeddings", "LLM Tool Calling"],
        infra: ["Cloud Hosting"],
      },
      nextSteps: [
        "Integrate live webhook triggers into production CRMs (HubSpot / Salesforce).",
        "Add automated session transcript summarization for sales reps upon hand-off.",
      ],
    },
  },
  {
    slug: "smart-kisan-mitra",
    title: "Smart Kisan Mitra",
    subtitle: "IoT field sensing and Android companion for agricultural guidance",
    kicker: "IoT + Android · Final-year project",
    desc: "A smart-farming companion pairing field IoT sensors with a Jetpack Compose Android app — soil, moisture, and crop signals surfaced as plain-language guidance for farmers. The final-year project where hardware, ML, and mobile had to meet in one hand.",
    role: "Lead Mobile & Systems Developer",
    timeframe: "Final-year project (2024)",
    status: "published",
    stats: [
      { v: "IoT", l: "Sensors" },
      { v: "Compose", l: "Android" },
      { v: "FYP", l: "End to end" },
    ],
    tags: ["IoT", "Jetpack Compose", "Kotlin", "Android", "ML"],
    frame: "phone",
    videoSrc: "/videos/smart-kisan-mitra.mp4",
    study: {
      lead: "Where hardware, machine learning, and mobile meet in the palm of a farmer's hand.",
      overview: "A field IoT and Android solution translating soil, moisture, and microclimate telemetry into actionable, plain-language agricultural guidance for farmers.",
      problem: "Smallholder farmers lack affordable, accessible tools to interpret soil and climate data. Existing industrial ag-tech systems are prohibitively expensive, complex, and require high-bandwidth infrastructure unavailable in rural areas.",
      constraints: [
        "Intermittent rural connectivity: app must cache data locally and operate smoothly offline.",
        "Accessible UX: UI must use clear visual cues and plain language rather than raw sensor telemetry.",
        "Low-cost hardware: constrained microcontrollers and affordable agricultural sensor modules.",
        "Hardware-software integration: raw sensor readings must reliably ingest into cloud backends and reach mobile clients.",
      ],
      approach: {
        prose: "Constructed an end-to-end pipeline: field hardware sensors read soil moisture, temperature, and environmental variables, relaying telemetry to Firebase. The Android client, built cleanly with Kotlin and Jetpack Compose, parses telemetry through ML decision logic to render actionable crop advisories.",
      },
      decisions: [
        {
          decision: "Plain-language advisory cards over raw numerical graphs",
          why: "Directly answers 'what should I do today?' rather than burdening farmers with data analysis.",
          tradeOff: "Advanced power-users have to expand secondary menus to view raw historical curves.",
        },
        {
          decision: "Firebase real-time synchronization with local caching",
          why: "Provides immediate reactive updates when connected, but retains latest known readings offline.",
          tradeOff: "Relies on Google Play Services and cloud infrastructure.",
        },
        {
          decision: "Pure Jetpack Compose UI architecture",
          why: "Modern, declarative, maintainable UI with smooth state-driven animations and clean theming.",
          tradeOff: "Requires newer Android API levels compared to legacy XML Views.",
        },
      ],
      challenges: [
        {
          challenge: "Handling erratic sensor spikes caused by irrigation pulses and voltage drops.",
          solution: "Implemented moving-average smoothing and threshold outlier rejection before updating crop health metrics.",
        },
      ],
      outcome: [
        "Completed and defended as an engineering final-year capstone project.",
        "Functional end-to-end prototype validating hardware sensor reading to mobile display.",
      ],
      stack: {
        mobile: ["Kotlin", "Jetpack Compose", "Coroutines", "Android Jetpack"],
        backend: ["Firebase Realtime Database", "Cloud Functions"],
        mlAi: ["Crop Health Rule Engine", "Predictive Irrigation Logic"],
        infra: ["IoT Microcontroller", "Soil & Climate Sensors"],
      },
      nextSteps: [
        "Add multilingual localization for regional languages (e.g. Marathi, Hindi).",
        "Integrate on-device plant disease classification via camera with TensorFlow Lite.",
      ],
    },
  },
  {
    slug: "spare-parts-manager",
    title: "SparePartsManager",
    subtitle: "Offline-first Android inventory management for shop floors",
    kicker: "Freelance Android · Kotlin / Compose, offline-first",
    desc: "A shipped freelance Android app for managing spare-parts inventory — built offline-first so it stays fast and reliable on a shop floor with patchy connectivity, syncing when it can. Kotlin and Jetpack Compose end to end.",
    role: "Freelance Android Engineer",
    timeframe: "Freelance (2024)",
    status: "published",
    stats: [
      { v: "Offline", l: "First" },
      { v: "Shipped", l: "Freelance" },
      { v: "Kotlin", l: "Compose" },
    ],
    tags: ["Android", "Kotlin", "Jetpack Compose", "Room", "Offline-first"],
    frame: "phone",
    videoSrc: "/videos/spare-parts-promo.mp4",
    study: {
      lead: "An offline-first Android inventory app built to survive real-world shop floor connectivity.",
      overview: "A production Android application managing spare parts cataloging, stock levels, and transaction logs on the shop floor with local-first persistence and opportunistic background sync.",
      problem: "Shop floor workers and technicians in industrial garages work in environments with poor or nonexistent cellular connectivity. Cloud-only inventory apps freeze, lose unsaved entries, and disrupt operations during parts dispatch.",
      constraints: [
        "True offline-first: 100% of core actions (search, stock addition, part checkout) must work without network.",
        "Zero data loss: changes made offline must deterministically resolve upon network restoration.",
        "Fast barcode/QR/catalog lookup: instant responsiveness during fast-paced garage workflows.",
        "Client confidentiality: company identity and business trade secrets protected.",
      ],
      approach: {
        prose: "Architected around Room Database as the single source of truth for the UI. All user actions immediately write to local SQLite via Room with pending sync state flags. A background WorkManager task monitors connectivity and opportunistically syncs mutation queues with conflict resolution.",
      },
      decisions: [
        {
          decision: "Room Database as single source of truth (Local-First)",
          why: "Zero latency on user interactions; UI never waits on an HTTP response to update.",
          tradeOff: "Requires dedicated background sync queues and conflict resolution logic.",
        },
        {
          decision: "WorkManager for opportunistic sync with exponential backoff",
          why: "Battery-friendly, OS-scheduled background synchronization that respects network constraints.",
          tradeOff: "Sync timing is subject to Android OS power management and battery saver policies.",
        },
        {
          decision: "Jetpack Compose with MVI / unidirectional data flow",
          why: "Ensures UI state strictly reflects the local database without race conditions.",
          tradeOff: "Strict state modeling overhead for every user interaction.",
        },
      ],
      challenges: [
        {
          challenge: "Preventing conflicting quantity deductions when multiple offline scans checkout the same part SKU.",
          solution: "Implemented timestamped ledger transactions locally rather than raw quantity overrides, allowing deterministic replay during sync.",
        },
      ],
      outcome: [
        "Shipped and deployed to client for active shop-floor spare parts tracking.",
        "Eliminated manual paper logbooks and prevented lost stock checkout records.",
      ],
      stack: {
        mobile: ["Kotlin", "Jetpack Compose", "Room Database", "WorkManager", "Coroutines & Flow"],
        backend: ["REST Sync Endpoints"],
        infra: ["Android SDK", "Local SQLite"],
      },
      nextSteps: [
        "Add automated low-stock push notifications via Firebase Cloud Messaging.",
        "Implement bulk CSV export/import for annual inventory audits.",
      ],
    },
  },
  {
    slug: "self-critiquing-rag",
    title: "Self-Critiquing RAG",
    subtitle: "Retrieval-augmented generation with independent verification and self-healing",
    kicker: "GenAI + Systems · Retrieval with independent verification",
    desc: "A retrieval-augmented generation service that doesn't trust its own first answer. It retrieves document chunks, generates a cited response, then independently checks that response against the source with an LLM critic and an NLI grounding model. If the answer isn't supported, it reformulates and re-retrieves — up to three attempts — before falling back to an honest refusal instead of guessing.",
    role: "AI Systems Engineer",
    timeframe: "2024",
    status: "draft",
    stats: [
      { v: "2 layers", l: "Verification" },
      { v: "3 max", l: "Retries" },
      { v: "Grounded", l: "Or refuse" },
    ],
    tags: ["RAG", "FastAPI", "ChromaDB", "LLM-as-Critic", "NLI"],
    frame: "browser",
    overlay: [
      { lbl: "retrieve", box: [24, 10, 30, 20] },
      { lbl: "critic ✓", box: [24, 58, 30, 20] },
      { lbl: "nli 0.94", box: [58, 34, 30, 20] },
    ],
  },
];

/** Returns only published projects for public display */
export const getPublishedProjects = () =>
  projects.filter((p) => p.status === "published");

/** "01 / Director-AI" — the card's index label. */
export const indexLabel = (p: Project, i: number) =>
  `${String(i + 1).padStart(2, "0")} / ${p.title}`;

/** "02 / 04" — case study header counter */
export const caseStudyIndex = (p: Project) => {
  const published = getPublishedProjects();
  const idx = published.findIndex((item) => item.slug === p.slug);
  const total = published.length;
  if (idx === -1) return `01 / ${String(total).padStart(2, "0")}`;
  return `${String(idx + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
};

export const findProject = (slug: string) =>
  getPublishedProjects().find((p) => p.slug === slug);

export const getPrevNextProjects = (slug: string) => {
  const published = getPublishedProjects();
  const idx = published.findIndex((p) => p.slug === slug);
  if (idx === -1) return { prev: null, next: null };
  const prev = published[(idx - 1 + published.length) % published.length];
  const next = published[(idx + 1) % published.length];
  return { prev, next };
};
