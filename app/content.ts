// Single source for every piece of copy on the site.
// Nothing here names internal products, clients or employers except NexIA.

export const person = {
  name: "Javi Gandía",
  github: "https://github.com/JGandiaC",
  // Fill these in to show them in the contact section.
  linkedin: "",
  email: "",
  intro:
    "Diseño, construyo y opero la plataforma tecnológica de un área de auditoría interna: la IA que analiza hallazgos y redacta informes, las aplicaciones que usa el equipo cada día y el clúster de Kubernetes en el que corre todo.",
  lead:
    "Mi perfil está a medio camino entre el auditor y el desarrollador. Entiendo qué necesita una auditoría —evidencia, trazabilidad, control y riesgo— y lo convierto en software seguro que se usa a diario. Me ocupo del ciclo completo: análisis, arquitectura, desarrollo, despliegue, seguridad y operación.",
};

export const pillars = [
  {
    title: "IA aplicada",
    accent: "cyan",
    text: "LLMs en producción con control: RAG con citas verificadas, sistemas multiagente, MCP, guardrails, costes y voz en tiempo real.",
  },
  {
    title: "DevOps y cloud",
    accent: "violet",
    text: "Kubernetes en AKS con Helm, KEDA y Kustomize, Kong como API gateway, Airflow para procesos batch y despliegues reproducibles.",
  },
  {
    title: "Ciberseguridad",
    accent: "pink",
    text: "Seguridad por defecto: OAuth2, SSO y RBAC, cifrado de extremo a extremo, bastionado de sistemas, VPN y mínimo privilegio.",
  },
  {
    title: "Auditoría interna",
    accent: "cyan",
    text: "Control interno, riesgos y cumplimiento continuo, con evidencia trazable y verificable detrás de cada hallazgo.",
  },
] as const;

export const work = [
  {
    title: "IA corporativa",
    summary: "Un middleware de IA para toda la organización.",
    detail:
      "NexIA ofrece un único contrato HTTP por encima de Azure OpenAI, Anthropic, Gemini, Copilot y modelos locales servidos con Ollama o vLLM. Incluye RAG con citas verificadas y evaluación de la recuperación, guardrails de entrada y salida, caché semántica, presupuestos por usuario, trazabilidad de cada llamada y voz: transcripción, síntesis y sesiones en tiempo real.",
  },
  {
    title: "Agentes de IA para auditoría",
    summary: "23 agentes especializados trabajando sobre 80 sociedades.",
    detail:
      "Un orquestador decide qué especialistas intervienen en control interno, riesgos, finanzas y operaciones y los ejecuta en paralelo. Las cifras salen de código verificable y cada hallazgo cita su evidencia. Un gateway MCP da a los asistentes acceso a los datos con los permisos de quien pregunta, y un validador contrasta hallazgos técnicos con guías de bastionado para descartar falsos positivos.",
  },
  {
    title: "Redacción asistida de informes",
    summary: "De la excepción observada a la deficiencia de control.",
    detail:
      "Borradores de informes de auditoría con IA: soporte normativo, rating, causa raíz y recomendación, con cada reescritura revisable palabra a palabra. Toda la aplicación se maneja por voz en español, inglés y portugués, y nunca escribe sin confirmación.",
  },
  {
    title: "Auditoría técnica continua",
    summary: "Cumplimiento medido en servidores, redes y bases de datos.",
    detail:
      "Agentes que ejecutan la auditoría en UNIX (AIX, HP-UX, Solaris, Linux), Windows, equipos Cisco, Huawei y Juniper, Oracle y SQL Server, con chroot SSH por host y evidencias cifradas con Curve25519 y XSalsa20-Poly1305. Los nodos locales convierten cada incumplimiento en un hallazgo con ciclo de vida y SLA, y una consola global consolida cumplimiento y riesgo residual.",
  },
  {
    title: "Aplicaciones del área",
    summary: "Las herramientas que usa el equipo cada día.",
    detail:
      "Portal de acceso único con SSO de Office 365 y LDAP y administración de roles y permisos; gestión de riesgos y planes de acción; plataforma de evidencias; API de correo con plantillas versionadas, colas y reintentos; generación de borradores en Word; gestión documental y de tipos de cambio.",
  },
  {
    title: "Plataforma y DevOps",
    summary: "La infraestructura segura en la que corre todo.",
    detail:
      "Kubernetes en AKS con Helm, KEDA y Kustomize. Kong como API gateway con OAuth2 y un plugin propio en Lua para RBAC. Un túnel SSH saliente que publica LLMs locales dentro del clúster sin exponerlos a la red. Airflow para procesos batch con alertas por correo y Teams, métricas en Prometheus y pruebas de carga con k6.",
  },
  {
    title: "Proyectos propios",
    summary: "Software completo para un centro médico.",
    detail:
      "Sistema de gestión con agenda, pacientes, facturación Veri*factu, recordatorios por WhatsApp y consentimientos firmados en tablet, desplegado on-premise en Debian y Docker con acceso por VPN WireGuard. Y su web corporativa en Astro, estática y con CSP estricta.",
  },
];

export const stack: { area: string; items: string[] }[] = [
  { area: "IA y agentes", items: ["Azure OpenAI", "Anthropic", "Google Gemini", "Microsoft Copilot", "Ollama", "vLLM", "RAG", "MCP", "Multiagente", "ElevenLabs", "Azure Speech", "WebRTC"] },
  { area: "Frontend", items: ["Next.js", "React", "TypeScript", "Tailwind", "shadcn/ui", "Vue", "Pinia", "PrimeVue", "Astro", "Three.js", "Vite"] },
  { area: "Backend", items: ["Python", "FastAPI", "Pydantic", "SQLAlchemy", "Node.js", "Express", "Flask", "Go", "OpenAPI"] },
  { area: "Datos", items: ["PostgreSQL", "pgvector", "Redis Stack", "MongoDB", "SQL Server", "Oracle", "ChromaDB", "Airflow", "Pandas"] },
  { area: "DevOps", items: ["Docker", "Kubernetes", "AKS", "Helm", "KEDA", "Kustomize", "Kong", "GitHub Actions", "Prometheus", "k6"] },
  { area: "Seguridad", items: ["OAuth2", "SSO", "LDAP", "JWT", "RBAC", "Cifrado NaCl", "RSA + AES", "chroot SSH", "WireGuard", "CSP", "Bastionado"] },
  { area: "Sistemas", items: ["Linux", "Debian", "AIX", "HP-UX", "Solaris", "Windows Server", "Cisco", "Huawei", "Juniper"] },
  { area: "Scripting", items: ["Bash", "Perl", "PowerShell", "Lua", "C", "Rust", "Swift", "Kotlin"] },
  { area: "Calidad", items: ["Pytest", "Vitest", "Playwright", "Jest", "Selenium", "Ruff", "ESLint"] },
];

// Live SVGs regenerated daily in the profile repo.
const RAW = "https://raw.githubusercontent.com/JGandiaC/JGandiaC/main/assets";
export const activity = {
  stats: `${RAW}/stats-dark.svg`,
  calendar: `${RAW}/calendar-dark.svg`,
  languages: `${RAW}/languages-dark.svg`,
  rhythm: `${RAW}/punchcard-dark.svg`,
};
