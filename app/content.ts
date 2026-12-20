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

export type CaseStudy = {
  id: string;
  title: string;
  tone: "cyan" | "violet" | "pink";
  goal: string;
  steps: { title: string; detail: string }[];
  stack: string[];
};

export const cases: CaseStudy[] = [
  {
    id: "nexia",
    title: "NexIA",
    tone: "cyan",
    goal: "Que cualquier aplicación, agente o asistente de voz use IA con las mismas reglas de seguridad, coste y trazabilidad.",
    steps: [
      { title: "Petición", detail: "Aplicaciones, agentes y clientes de voz hablan con un único contrato HTTP. Da igual qué modelo haya detrás: la integración se escribe una vez." },
      { title: "Guardrails", detail: "La entrada y la salida pasan por guardrails, también en streaming. En voz, el texto se revisa antes de sintetizarlo: lo que no se puede leer no se dice." },
      { title: "Caché semántica", detail: "Una pregunta equivalente a otra ya respondida se sirve desde Redis sin volver a llamar al modelo ni volver a pagar por ella." },
      { title: "Routing", detail: "Se elige proveedor entre Azure OpenAI, Anthropic, Gemini, Copilot o modelos locales, con failover y circuit breaker si uno falla." },
      { title: "RAG con citas", detail: "La respuesta se apoya en documentos propios de cuatro almacenes vectoriales intercambiables. Cada cita [N] se verifica y la recuperación se mide contra un baseline." },
      { title: "Trazas y costes", detail: "Cada llamada queda registrada con su usuario, coste y presupuesto, visible en un dashboard integrado y en Prometheus." },
    ],
    stack: ["FastAPI", "Python async", "Redis Stack", "pgvector", "ChromaDB", "MongoDB", "Prometheus", "Kubernetes"],
  },
  {
    id: "audit",
    title: "Auditoría técnica continua",
    tone: "violet",
    goal: "Medir el cumplimiento de bastionado de servidores, redes y bases de datos sin que la evidencia viaje nunca en claro.",
    steps: [
      { title: "Lanzador en el host", detail: "Un agente en Go descarga y ejecuta el script de auditoría en cada servidor, con límites de recursos y un chroot SSH por host." },
      { title: "Evidencia cifrada", detail: "Los resultados se empaquetan y cifran con Curve25519 y XSalsa20-Poly1305 antes de salir del equipo auditado." },
      { title: "Análisis local", detail: "Cada nodo compara la configuración con un catálogo de indicadores por tecnología: UNIX, Windows, Cisco, Huawei, Juniper, Oracle y SQL Server." },
      { title: "Hallazgo con SLA", detail: "Cada incumplimiento se convierte en un hallazgo con su evidencia, su ciclo de vida y su plazo de resolución." },
      { title: "Validación con IA", detail: "Un validador contrasta el hallazgo con las guías oficiales de bastionado mediante RAG y, si el resultado no es concluyente, pide una segunda opinión a un LLM." },
      { title: "Consola global", detail: "Una consola central consolida el cumplimiento por organización, tecnología e indicador, aplica controles y riesgo residual y exporta la evidencia." },
    ],
    stack: ["Go", "Python", "Flask", "Vue", "PostgreSQL", "Redis + RQ", "NaCl", "Perl", "Docker"],
  },
  {
    id: "agents",
    title: "Sistema multiagente",
    tone: "pink",
    goal: "Revisar 80 sociedades en lenguaje natural con 23 agentes especialistas, sin inventar una sola cifra.",
    steps: [
      { title: "Pregunta", detail: "Se pide una revisión en lenguaje natural: control interno, riesgos, finanzas u operaciones, o una auditoría IT del grupo con un solo comando." },
      { title: "Orquestador", detail: "Un orquestador decide qué especialistas intervienen y los ejecuta en paralelo sobre cada sociedad." },
      { title: "Aislamiento", detail: "Cada agente trabaja sobre una sola sociedad cada vez y solo con los datos de su especialidad." },
      { title: "Cálculo verificable", detail: "Las cifras las calcula código, no el modelo. Cada hallazgo cita su evidencia y lo que falta se declara como no disponible." },
      { title: "Informe", detail: "Vuelve un informe con el riesgo, las contradicciones entre agentes y los datos que faltan." },
      { title: "Aprobación humana", detail: "Todo es de lectura. Cambiar, enviar o cerrar algo requiere la aprobación de otra persona." },
    ],
    stack: ["Python", "LLMs", "Orquestación multiagente", "MCP", "Pandas"],
  },
  {
    id: "mcp",
    title: "Acceso de la IA a los datos",
    tone: "cyan",
    goal: "Que un asistente de IA consulte datos reales de auditoría sin ver nunca más que la persona que pregunta.",
    steps: [
      { title: "Cliente MCP", detail: "Un asistente de IA, o cualquier cliente MCP, se conecta a un único servidor por HTTP o stdio." },
      { title: "Token del usuario", detail: "El token con el que entra la persona atraviesa Kong y llega intacto a cada API." },
      { title: "Roles en el gateway", detail: "Un plugin propio de Kong, escrito en Lua, añade los roles y permisos de ese usuario a cada petición." },
      { title: "Registro declarativo", detail: "Cada API es un bloque YAML con su ruta, scopes, cabeceras y comprobaciones de salud. Añadir una API no exige escribir otro servidor." },
      { title: "Respuesta acotada", detail: "Cada API aplica los permisos del usuario: el modelo nunca ve más que él." },
    ],
    stack: ["MCP", "Python", "Kong", "Lua", "OAuth2", "Kubernetes"],
  },
  {
    id: "draft",
    title: "Redacción asistida",
    tone: "violet",
    goal: "Pasar de una excepción observada a un hallazgo de auditoría bien redactado, también hablando.",
    steps: [
      { title: "Excepción", detail: "El auditor describe lo que ha observado, escribiendo o por voz." },
      { title: "Deficiencia de control", detail: "La IA la redacta como deficiencia de control con su soporte normativo, rating, causa raíz y recomendación." },
      { title: "Revisión", detail: "Cada reescritura se acepta o se descarta viendo los cambios palabra a palabra." },
      { title: "Voz", detail: "Toda la aplicación se maneja hablando en español, inglés o portugués: navegar, dictar, pulsar o preguntar. Nunca escribe sin confirmación." },
      { title: "Borrador", detail: "El resultado se exporta como borrador de informe en Word, listo para revisar." },
    ],
    stack: ["Next.js", "React", "TypeScript", "ElevenLabs", "FastAPI", "python-docx"],
  },
];

export const principles = [
  { title: "Evidencia antes que opinión", text: "Cada hallazgo cita de dónde sale. Si un dato falta, se dice que falta." },
  { title: "IA con control", text: "Guardrails, presupuestos, trazas y evaluación medible. La IA propone; una persona decide." },
  { title: "Seguridad por defecto", text: "OAuth2, roles, cifrado y mínimo privilegio desde el primer día, no como parche." },
  { title: "Lo que se repite, se automatiza", text: "Scripts, pipelines y despliegues reproducibles en lugar de pasos manuales." },
  { title: "Software que se usa", text: "Herramientas pensadas para el día a día del equipo: rápidas, accesibles y en su idioma." },
];

/* ------------------------------------------------ generative AI explainer */

export type GenStage = "tokens" | "embed" | "attention" | "layers" | "probs" | "loop";

export const genSteps: { id: GenStage; title: string; detail: string }[] = [
  { id: "tokens", title: "Tokens", detail: "El texto se parte en trozos pequeños, los tokens: palabras, sílabas o signos. El modelo nunca ve letras, ve números de un vocabulario de decenas de miles de piezas." },
  { id: "embed", title: "Embeddings", detail: "Cada token se convierte en un vector de miles de números. Palabras con significado parecido quedan cerca en ese espacio: «riesgo» y «amenaza» son vecinas." },
  { id: "attention", title: "Atención", detail: "Cada token mira a todos los demás y decide cuáles importan para entenderlo. Así «sus» sabe que se refiere a «usuarios» aunque estén lejos en la frase." },
  { id: "layers", title: "Capas", detail: "Decenas de capas repiten atención y transformación. Las primeras captan gramática; las últimas, intención, tono y conocimiento." },
  { id: "probs", title: "Probabilidades", detail: "La última capa puntúa cada token posible del vocabulario. No hay una respuesta guardada: hay una distribución de qué es probable que venga después." },
  { id: "loop", title: "Uno a uno", detail: "Se elige un token, se añade al texto y todo vuelve a empezar. Una respuesta larga son cientos de vueltas por esta red, una por token." },
];

export type UseCase = {
  id: string;
  title: string;
  tone: "cyan" | "violet" | "pink";
  /** What NexIA adds around the model in this case. */
  around: string;
  extra: { label: string; side: "in" | "out" };
  prompt: string[];
  next: { token: string; p: number }[];
};

export const nexiaUses: UseCase[] = [
  {
    id: "draft",
    title: "Redacción de hallazgos",
    tone: "violet",
    around: "NexIA añade al prompt la normativa aplicable y el formato del informe, y revisa la salida antes de devolverla. El auditor acepta o descarta cada cambio.",
    extra: { label: "Normativa", side: "in" },
    prompt: ["3", " usuarios", " admin", " sin", " revisión"],
    next: [
      { token: "Deficiencia", p: 0.62 },
      { token: "Riesgo", p: 0.21 },
      { token: "Hallazgo", p: 0.11 },
      { token: "Se", p: 0.06 },
    ],
  },
  {
    id: "rag",
    title: "RAG con citas",
    tone: "cyan",
    around: "Antes de llamar al modelo, NexIA busca los fragmentos relevantes en los almacenes vectoriales y los inyecta como contexto. Cada cita [N] de la respuesta se comprueba contra su fuente.",
    extra: { label: "Documentos", side: "in" },
    prompt: ["¿", "Qué", " exige", " la", " guía", " SSH", "?"],
    next: [
      { token: "Deshabilitar", p: 0.48 },
      { token: "La", p: 0.27 },
      { token: "Según", p: 0.17 },
      { token: "Root", p: 0.08 },
    ],
  },
  {
    id: "agents",
    title: "Agentes de auditoría",
    tone: "pink",
    around: "El modelo no calcula cifras: decide qué herramienta llamar. NexIA traza cada llamada, aplica el presupuesto del usuario y el resultado vuelve como contexto verificable.",
    extra: { label: "Herramientas", side: "out" },
    prompt: ["Revisa", " riesgos", " de", " la", " sociedad", " 12"],
    next: [
      { token: "llamar:riesgos", p: 0.71 },
      { token: "llamar:finanzas", p: 0.16 },
      { token: "La", p: 0.09 },
      { token: "No", p: 0.04 },
    ],
  },
  {
    id: "voice",
    title: "Voz en tiempo real",
    tone: "cyan",
    around: "El audio se transcribe, el texto pasa por el modelo y la respuesta se revisa antes de sintetizarla: lo que no se puede leer no se dice.",
    extra: { label: "Voz", side: "out" },
    prompt: ["Abre", " el", " informe", " de", " marzo"],
    next: [
      { token: "Abriendo", p: 0.66 },
      { token: "Vale", p: 0.18 },
      { token: "¿", p: 0.1 },
      { token: "El", p: 0.06 },
    ],
  },
  {
    id: "validate",
    title: "Validación de hallazgos",
    tone: "violet",
    around: "Un hallazgo técnico se contrasta con la guía oficial de bastionado. Si la respuesta no es concluyente, NexIA enruta a otro proveedor para una segunda opinión.",
    extra: { label: "2.ª opinión", side: "out" },
    prompt: ["PermitRootLogin", " yes", " en", " AIX"],
    next: [
      { token: "Incumple", p: 0.58 },
      { token: "Falso", p: 0.24 },
      { token: "Depende", p: 0.13 },
      { token: "Cumple", p: 0.05 },
    ],
  },
];
