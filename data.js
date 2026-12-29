// Editable portfolio data — update projects, links, and words here anytime.
window.PORTFOLIO_DATA = {
  email: "123arunbalakrishnan@gmail.com",

  // Rotating print(...) quotes inside the hero arun.py card
  quotes: [
    "I don't just prompt AI. I build what makes it work.",
    "Born curious. Built to experiment.",
    "I build things just to see how they work.",
    "Think. Build. Break. Repeat.",
    "Rooted in curiosity. Powered by code."
  ],

  // All 187 thinking words — shuffled randomly on every page load
  thinkingWords: [
    "Accomplishing", "Actioning", "Actualizing", "Architecting", "Baking",
    "Beaming", "Beboppin'", "Befuddling", "Billowing", "Blanching",
    "Bloviating", "Boogieing", "Boondoggling", "Booping", "Bootstrapping",
    "Brewing", "Bunning", "Burrowing", "Calculating", "Canoodling",
    "Caramelizing", "Cascading", "Catapulting", "Cerebrating", "Channeling",
    "Channelling", "Choreographing", "Churning", "Clauding", "Coalescing",
    "Cogitating", "Combobulating", "Composing", "Computing", "Concocting",
    "Considering", "Contemplating", "Cooking", "Crafting", "Creating",
    "Crunching", "Crystallizing", "Cultivating", "Deciphering", "Deliberating",
    "Determining", "Dilly-dallying", "Discombobulating", "Doing", "Doodling",
    "Drizzling", "Ebbing", "Effecting", "Elucidating", "Embellishing",
    "Enchanting", "Envisioning", "Evaporating", "Fermenting", "Fiddle-faddling",
    "Finagling", "Flambéing", "Flibbertigibbeting", "Flowing", "Flummoxing",
    "Fluttering", "Forging", "Forming", "Frolicking", "Frosting",
    "Gallivanting", "Galloping", "Garnishing", "Generating", "Germinating",
    "Gesticulating", "Gitifying", "Grooving", "Gusting", "Harmonizing",
    "Hashing", "Hatching", "Herding", "Honking", "Hullaballooing",
    "Hyperspacing", "Ideating", "Imagining", "Improvising", "Incubating",
    "Inferring", "Infusing", "Ionizing", "Jitterbugging", "Julienning",
    "Kneading", "Leavening", "Levitating", "Lollygagging", "Manifesting",
    "Marinating", "Meandering", "Metamorphosing", "Misting", "Moonwalking",
    "Moseying", "Mulling", "Musing", "Mustering", "Nebulizing",
    "Nesting", "Newspapering", "Noodling", "Nucleating", "Orbiting",
    "Orchestrating", "Osmosing", "Perambulating", "Percolating", "Perusing",
    "Philosophising", "Photosynthesizing", "Pollinating", "Pondering", "Pontificating",
    "Pouncing", "Precipitating", "Prestidigitating", "Processing", "Proofing",
    "Propagating", "Puttering", "Puzzling", "Quantumizing", "Razzle-dazzling",
    "Razzmatazzing", "Recombobulating", "Reticulating", "Roosting", "Ruminating",
    "Sautéing", "Scampering", "Schlepping", "Scurrying", "Seasoning",
    "Shenaniganing", "Shimmying", "Simmering", "Skedaddling", "Sketching",
    "Slithering", "Smooshing", "Sock-hopping", "Spelunking", "Spinning",
    "Sprouting", "Stewing", "Sublimating", "Swirling", "Swooping",
    "Symbioting", "Synthesizing", "Tempering", "Thinking", "Thundering",
    "Tinkering", "Tomfoolering", "Topsy-turvying", "Transfiguring", "Transmuting",
    "Twisting", "Undulating", "Unfurling", "Unravelling", "Vibing",
    "Waddling", "Wandering", "Warping", "Whatchamacalliting", "Whirlpooling",
    "Whirring", "Whisking", "Wibbling", "Working", "Wrangling",
    "Zesting", "Zigzagging"
  ],

  // Template project cards aligned with Arun's real focus areas.
  // Replace repoUrl / demoUrl / details with your exact repository links when ready.
  projects: [
    {
      title: "Multi-Agent Supervisor & HITL Workflow",
      category: "AI Agents",
      status: "Template slot",
      summary: "Stateful LangGraph supervisor orchestrating specialized sub-agents, SQL tools, and human-in-the-loop approvals backed by PostgreSQL checkpointers.",
      tags: ["LangGraph", "Python", "PostgreSQL", "HITL", "Pydantic"],
      repoUrl: "https://github.com/Dev-Arun7",
      demoUrl: ""
    },
    {
      title: "Adaptive & Corrective RAG Engine",
      category: "RAG & MCP",
      status: "Template slot",
      summary: "Document ingestion and retrieval pipeline supporting chunking, semantic search, CRAG grading, Self-RAG verification, and grounded citations.",
      tags: ["RAG", "Pinecone", "ChromaDB", "Unstructured", "LangChain"],
      repoUrl: "https://github.com/Dev-Arun7",
      demoUrl: ""
    },
    {
      title: "FastMCP Tool Server Suite",
      category: "RAG & MCP",
      status: "Template slot",
      summary: "Modular MCP servers over stdio / HTTP / SSE with progressive SKILL.md discovery, strict Pydantic schemas, and LangChain MCP adapter integration.",
      tags: ["FastMCP", "MCP", "Pydantic", "Python"],
      repoUrl: "https://github.com/Dev-Arun7",
      demoUrl: ""
    },
    {
      title: "Parallel Android & Browser RPA Fleet",
      category: "Automation",
      status: "Template slot",
      summary: "Automated scraping and mobile UI workflows running parallel Genymotion emulators via Appium, ADB, Playwright, PyAutoGUI, and OCR fallbacks.",
      tags: ["Playwright", "Appium", "ADB", "Genymotion", "OCR"],
      repoUrl: "https://github.com/Dev-Arun7",
      demoUrl: ""
    },
    {
      title: "Agent Evals & Security Guardrails",
      category: "AI Agents",
      status: "Template slot",
      summary: "Tracing and evaluation harness with LangSmith, LLM-as-a-judge checks, prompt-injection defense, hallucination scoring, and isolated tool execution.",
      tags: ["LangSmith", "Evals", "Guardrails", "Security"],
      repoUrl: "https://github.com/Dev-Arun7",
      demoUrl: ""
    },
    {
      title: "Operations Backend & Data Pipelines",
      category: "Backend",
      status: "Template slot",
      summary: "Django & DRF services on PostgreSQL powering Pandas reporting pipelines and internal dashboards for inventory, rebates, and shipping workflows.",
      tags: ["Django", "DRF", "PostgreSQL", "Pandas"],
      repoUrl: "https://github.com/Dev-Arun7",
      demoUrl: ""
    }
  ],

  // Interactive Agentic AI Flow stages
  pipelineStages: [
    {
      id: "llms",
      title: "LLMs",
      sub: "tokens · stream",
      description: "Multi-provider model routing across cloud and local runtimes with structured outputs, token budgeting, and streaming responses.",
      tools: ["OpenAI", "Claude", "Gemini", "Groq", "Ollama", "Qwen", "tiktoken"]
    },
    {
      id: "prompts",
      title: "Prompts",
      sub: "react · cot",
      description: "Composable system prompts, ReAct & reflexion templates, versioned instructions, and strict schema enforcement.",
      tools: ["ReAct", "Reflexion", "Pydantic", "Few-shot", "Structured Output"]
    },
    {
      id: "rag",
      title: "RAG",
      sub: "crag · self-rag",
      description: "End-to-end knowledge ingestion from web crawls and unstructured docs into vector stores with retrieval grading and grounded generation.",
      tools: ["Pinecone", "ChromaDB", "Tavily", "Unstructured", "CRAG", "Self-RAG", "Adaptive RAG"]
    },
    {
      id: "langgraph",
      title: "LangGraph",
      sub: "state · hitl",
      description: "Graph-based orchestration with typed state, conditional edges, persistent PostgreSQL checkpointers, middleware, and human-in-the-loop interrupts.",
      tools: ["LangGraph", "PostgreSQL Checkpointer", "HITL", "Middleware", "Decision Models"]
    },
    {
      id: "mcp",
      title: "MCP",
      sub: "stdio · sse",
      description: "Model Context Protocol servers exposing clean, isolated capabilities over stdio, HTTP, and SSE with progressive SKILL.md tool loading.",
      tools: ["FastMCP", "stdio / HTTP / SSE", "LangChain MCP Adapters", "SKILL.md"]
    },
    {
      id: "agents",
      title: "Agents",
      sub: "multi · deep",
      description: "Tool-calling agents, multi-agent supervisors, handoffs, SQL agents, and long-running deep agents designed for reliable real-world tasks.",
      tools: ["Supervisors", "Handoffs", "SQL Agents", "Deep Agents", "Playwright", "Appium"]
    },
    {
      id: "evals",
      title: "Evals",
      sub: "judge · safe",
      description: "Observability, LLM-as-a-judge regression checks, hallucination guards, prompt-injection defense, tool isolation, and secure code review.",
      tools: ["LangSmith", "LLM-as-a-judge", "Guardrails", "SQLi / XSS / RBAC / SSRF"]
    }
  ],

  capabilities: [
    {
      icon: "bot",
      title: "AI Agents & Deep Agents",
      body: "Tool-calling, ReAct & reflexion loops, multi-agent supervisors, handoffs, human-in-the-loop, PostgreSQL checkpointers, SQL agents, middleware & decision models."
    },
    {
      icon: "book",
      title: "RAG & Knowledge Systems",
      body: "Embeddings, semantic search, Pinecone & ChromaDB, web crawling, chunking, grounded generation, CRAG, Self-RAG & Adaptive RAG."
    },
    {
      icon: "plug",
      title: "MCP & AI Tooling",
      body: "FastMCP servers (stdio / HTTP / SSE), LangChain MCP adapters, progressive SKILL.md tools & Pydantic structured outputs."
    },
    {
      icon: "shield",
      title: "Evals & Agent Security",
      body: "LangSmith tracing, LLM-as-a-judge, guardrails, hallucination checks, prompt-injection defense, tool isolation & secure code review (SQLi, XSS, RBAC, SSRF)."
    },
    {
      icon: "layers",
      title: "Browser & Android Automation",
      body: "Playwright & Selenium data pipelines; parallel Android emulator fleets with Appium, ADB, Genymotion, PyAutoGUI & OCR."
    },
    {
      icon: "server",
      title: "Backends & Data",
      body: "Django & DRF services on PostgreSQL, Pandas pipelines, automated reports & internal dashboards for inventory, rebates and shipping."
    }
  ],

  stack: [
    {
      group: "Core",
      items: ["Python", "Django", "DRF", "PostgreSQL", "SQL"]
    },
    {
      group: "AI & LLMs",
      items: [
        "OpenAI", "Claude", "Gemini", "Groq", "Ollama", "Qwen",
        "LangChain", "LangGraph", "LangSmith", "MCP", "FastMCP",
        "Pydantic", "Pinecone", "ChromaDB", "Tavily", "tiktoken",
        "Streamlit", "Unstructured", "CopilotKit"
      ]
    },
    {
      group: "Automation",
      items: ["Playwright", "Selenium", "Appium", "ADB", "Genymotion", "PyAutoGUI", "OCR"]
    },
    {
      group: "Data & Web",
      items: ["Pandas", "SQLAlchemy", "MongoDB", "JavaScript", "AngularJS", "jQuery", "HTML5", "CSS3", "Bootstrap"]
    },
    {
      group: "Linux & Ops",
      items: ["Linux", "Debian", "GNOME", "Git", "GitHub Actions", "Docker", "uv", "black", "isort", "AWS EC2", "Route 53"]
    },
    {
      group: "Hardware & IoT",
      items: ["Arduino", "IoT", "Sensors", "Robotics"]
    }
  ],

  timeline: [
    {
      period: "Now",
      role: "AI Engineer · Python Backend · Automation",
      detail: "Building agentic AI workflows, RAG pipelines, FastMCP servers, LangSmith evals, and scalable browser/Android automation systems."
    },
    {
      period: "2023 – 2024",
      role: "Full Stack Developer",
      detail: "Built Django/DRF web applications, PostgreSQL-backed services, Pandas data pipelines, and internal dashboards for operations teams."
    },
    {
      period: "Since 2015",
      role: "Instrument Technician · IT Executive · Robotics Instructor · System Administrator",
      detail: "Deep hands-on foundation across Debian Linux, networks, IoT, Arduino, sensors, robotics, and hardware troubleshooting."
    }
  ]
};
