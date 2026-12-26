/* Every line of copy on the route, in both languages.
   Numbers are identical across languages; only decimal marks change. */

export type Lang = "es" | "en";
export type Pair = { es: string; en: string };

export const t = (p: Pair, lang: Lang) => p[lang];

export const hero = {
  kicker: { es: "Investigación y desarrollo · 2026", en: "Research and development · 2026" },
  title: { es: "Full dive", en: "Full dive" },
  sub: {
    es: "Sword Art Online confundió el problema. No es ancho de banda: es contingencia.",
    en: "Sword Art Online got the problem wrong. It is not bandwidth: it is contingency.",
  },
  lede: {
    es: "Una investigación sobre si se puede escribir un mundo en el sistema nervioso para apartar a alguien de su dolor. La respuesta corta es que el mundo no se puede escribir, y que el dolor sí se puede apartar un rato, por una razón distinta de la que cuenta la ficción.",
    en: "An investigation into whether a world can be written into the nervous system to take someone out of their pain. The short answer is that the world cannot be written, and that the pain can be set aside for a while, for a reason different from the one the fiction tells.",
  },
  verdict: {
    es: "El full dive no llega. La analgesia inmersiva sí, y se derrumba justo donde más falta hace.",
    en: "Full dive is not coming. Immersive analgesia is, and it collapses exactly where it is needed most.",
  },
};

export const funnel = {
  title: { es: "Lo que entra y lo que se puede escribir", en: "What goes in and what can be written" },
  body: {
    es: "El nervio óptico lleva del orden de un millón de axones y la retina entrega unos 10 Mbit/s. La mejor interfaz humana demostrada escribe percepciones por decenas, no por millones: fosfenos, formas groseras, sensaciones de contacto sin textura. Entre lo que haría falta y lo que se ha logrado hay de cuatro a seis órdenes de magnitud, y ninguna mejora incremental los cruza.",
    en: "The optic nerve carries on the order of a million axons and the retina delivers some 10 Mbit/s. The best demonstrated human interface writes percepts by the dozen, not by the million: phosphenes, coarse shapes, contact sensations without texture. Between what would be needed and what has been achieved lie four to six orders of magnitude, and no incremental improvement crosses them.",
  },
  twist: {
    es: "Pero el cerebro no verifica fidelidad. Verifica que sus predicciones sobre las consecuencias de la propia acción se cumplan. Por eso un casco barato convence y un sueño convence más: lo que importa es que el mundo responda cuando te mueves, no cuántos píxeles tiene.",
    en: "But the brain does not verify fidelity. It verifies that its predictions about the consequences of its own action come true. That is why a cheap headset convinces, and a dream convinces more: what matters is that the world answers when you move, not how many pixels it has.",
  },
};

export const findings = [
  {
    n: "01",
    title: { es: "La evidencia premia lo agudo y castiga lo crónico", en: "The evidence rewards the acute and punishes the chronic" },
    body: {
      es: "En dolor agudo la realidad virtual funciona: 92 ensayos aleatorizados y 7.133 participantes dan una diferencia media estandarizada de −0,78. En dolor crónico el mismo principio se apaga. El ensayo más citado de un producto autorizado midió d = 0,18 a los tres meses, y fueron sus propios autores quienes lo llamaron insignificante.",
      en: "In acute pain, virtual reality works: 92 randomized trials and 7,133 participants give a standardised mean difference of −0.78. In chronic pain the same principle goes quiet. The most cited trial of an authorised product measured d = 0.18 at three months, and it was its own authors who called that negligible.",
    },
  },
  {
    n: "02",
    title: { es: "El lazo perfecto es el esquema que se extingue", en: "The perfect loop is the schedule that extinguishes" },
    body: {
      es: "La analgesia condicionada con refuerzo continuo es mayor al principio y se extingue durante la propia prueba; con refuerzo parcial, no. Un dispositivo que responde a cada episodio de dolor detectado es refuerzo continuo por construcción. El diseño que parece mejor es el más propenso a decaer, y eso convierte abstenerse de limitación en hipótesis terapéutica.",
      en: "Conditioned analgesia under continuous reinforcement is larger at first and extinguishes during the test itself; under partial reinforcement it does not. A device that answers every detected pain episode is continuous reinforcement by construction. The design that looks best is the one most prone to decay, and that turns abstaining from a limitation into a therapeutic hypothesis.",
    },
  },
  {
    n: "03",
    title: { es: "Ninguna señal fisiológica cierra el lazo sobre el dolor", en: "No physiological signal closes the loop on pain" },
    body: {
      es: "El dolor y la nocicepción son fenómenos distintos, y el dolor no se infiere de la actividad de las neuronas sensoriales. Peor: la señal se degrada justo cuando el paciente se mueve, que es el momento clínico que importa. No hay publicado ni un solo estudio de lazo cerrado de bioseñal a contenido para analgesia.",
      en: "Pain and nociception are different phenomena, and pain cannot be inferred from the activity of sensory neurons. Worse: the signal degrades exactly when the patient moves, which is the clinical moment that matters. Not a single closed-loop biosignal-to-content study for analgesia has ever been published.",
    },
  },
  {
    n: "04",
    title: { es: "El modo de fallo dominante no es la eficacia", en: "The dominant failure mode is not efficacy" },
    body: {
      es: "La empresa que mejor demostró su terapia digital quebró con la autorización regulatoria en la mano. Lo que la hundió fue el reembolso y la carga de trabajo de enfermería. Un dispositivo que exige diez minutos de una enfermera por sesión no fracasa en el ensayo: fracasa en la planta.",
      en: "The company that best demonstrated its digital therapy went bankrupt with regulatory authorisation in hand. What sank it was reimbursement and nursing workload. A device that costs ten minutes of a nurse per session does not fail in the trial: it fails on the ward.",
    },
  },
  {
    n: "05",
    title: { es: "Los sueños son la prueba de existencia y el callejón sin salida", en: "Dreams are the existence proof and the dead end" },
    body: {
      es: "Cada noche el cerebro genera un mundo completo, inmersivo y con el cuerpo dentro, sin ninguna entrada sensorial. Eso demuestra que la inmersión total es alcanzable. Pero influir en un sueño exige despertares parciales, los despertares fragmentan el sueño, y el sueño fragmentado baja el umbral del dolor. El mecanismo contiene su propio daño.",
      en: "Every night the brain generates a complete, immersive world with the body inside it, from no sensory input at all. That proves total immersion is reachable. But influencing a dream requires partial awakenings, awakenings fragment sleep, and fragmented sleep lowers the pain threshold. The mechanism contains its own harm.",
    },
  },
];

export const bandwidth = {
  title: { es: "Elegir una señal es elegir un ancho de banda", en: "Choosing a signal is choosing a bandwidth" },
  body: {
    es: "Para un lazo con retardo total θ, el ancho de banda en lazo cerrado queda limitado a ω_c < 1/θ, con la constante exactamente uno. Es una regla aproximada de controlabilidad, no un teorema, y la decide la fisiología. Con diez segundos de retardo el ancho de banda útil queda en torno a 0,016 Hz, y ningún aumento de cómputo lo mueve.",
    en: "For a loop with total delay θ, the closed-loop bandwidth is limited to ω_c < 1/θ, with the constant exactly one. It is an approximate controllability rule, not a theorem, and physiology decides it. With a ten-second delay the usable bandwidth lands around 0.016 Hz, and no amount of compute moves it.",
  },
  collision: {
    es: "Y hay una colisión de duraciones que nadie resuelve: el cibermareo acota la sesión útil en 15 a 20 minutos, mientras la cura de quemados media dura 44. El dispositivo no cubre el procedimiento para el que se concibe.",
    en: "And there is a collision of durations nobody resolves: cybersickness bounds the usable session at 15 to 20 minutes, while the mean burn dressing change lasts 44. The device does not cover the procedure it was conceived for.",
  },
};

export const arch = {
  title: { es: "Sacar el dolor del lazo", en: "Taking pain out of the loop" },
  body: {
    es: "Un ensayo pivotal de neuroestimulación con 134 pacientes resolvió este problema sin resolverlo: no intentó medir el dolor dentro del lazo. Controló un proxy electrofisiológico de la dosis entregada contra una ventana, y dejó el dolor como variable de resultado. Mantuvo la ventana el 95,2 % del tiempo frente al 47,9 % en lazo abierto, con el mismo hardware en ambos brazos.",
    en: "A 134-patient neurostimulation pivotal trial solved this problem by not solving it: it did not try to measure pain inside the loop. It controlled an electrophysiological proxy of the delivered dose against a window, and left pain as the endpoint. It held that window 95.2% of the time against 47.9% open-loop, with identical hardware in both arms.",
  },
  why: {
    es: "Controlar a rango en vez de a objetivo, con un supervisor que solo puede reducir, baja la influencia del modelo sobre el resultado. Y bajo el marco de credibilidad vigente, menos influencia significa menos riesgo de modelo y menos carga de demostración. La arquitectura prudente es también la barata de justificar.",
    en: "Controlling to a range rather than to a target, with a supervisor that may only reduce, lowers the model's influence on the outcome. And under the current credibility framework, less influence means less model risk and a smaller burden of proof. The cautious architecture is also the cheap one to justify.",
  },
};

export const session = {
  title: { es: "Una sesión, simulada", en: "One session, simulated" },
  body: {
    es: "Cuarenta y cuatro minutos, la duración media de una cura. La línea blanca es el dolor real, lo único que un dispositivo nunca puede ver. La banda es la ignorancia del decodificador, y se ensancha justo cuando el paciente se mueve. Cambia de arquitectura y mira qué pasa cuando el lazo depende de una estimación del dolor.",
    en: "Forty-four minutes, the mean duration of a dressing change. The white line is the true pain, the one thing a device can never see. The band is the decoder's own ignorance, and it widens exactly when the patient moves. Switch architecture and watch what happens when the loop depends on an estimate of pain.",
  },
};

export const extinction = {
  title: { es: "La trampa del refuerzo, sesión a sesión", en: "The reinforcement trap, session by session" },
  body: {
    es: "Con la tasa a cero las dos curvas coinciden y la hipótesis no predice nada: ése es el resultado nulo que el ensayo debe poder encontrar. Donde se cruzan está el número de sesiones a partir del cual el sistema prudente supera al ávido. La tasa está inventada; la dirección no.",
    en: "With the rate at zero the two curves coincide and the hypothesis predicts nothing: that is the null result the trial must be able to find. Where they cross is the number of sessions after which the cautious system overtakes the eager one. The rate is invented; the direction is not.",
  },
};

export const power = {
  title: { es: "Cuánta gente hace falta", en: "How many people it takes" },
  body: {
    es: "Aquí el experimento se ejecuta de verdad, en este navegador. Para cada tamaño muestral se generan pacientes de la mezcla, cada uno pasa por cuarenta puntos de decisión, se estima el efecto de excursión causal y se cuenta en qué fracción de las réplicas sale significativo. Sube la proporción de respondedores adversos y la potencia se hunde sin que el dispositivo cambie en nada.",
    en: "Here the experiment actually runs, in this browser. For each sample size it generates patients from the mixture, sends each through forty decision points, estimates the causal excursion effect and counts the fraction of replications in which it comes out significant. Raise the share of adverse responders and the power sinks without the device changing at all.",
  },
  warning: {
    es: "Con una población mezclada en la que una parte empeora, el efecto medio puede ser indistinguible de cero mientras el dispositivo ayuda mucho a unos y daña a otros. Un ensayo potente para la media puede ser ciego para lo único que importa clínicamente.",
    en: "With a mixed population in which part of it gets worse, the mean effect can be indistinguishable from zero while the device helps some a great deal and harms others. A trial well powered for the mean can be blind to the only thing that matters clinically.",
  },
};

export const gates = {
  title: { es: "Qué tendría que ser falso para abandonar", en: "What would have to be false to walk away" },
  rows: [
    {
      gate: { es: "El proxy de dosis se mide", en: "The dose proxy is measurable" },
      th: { es: "ventana mantenida > 80 % del tiempo", en: "window held > 80% of the time" },
      fail: { es: "No hay lazo que cerrar. Se vuelve a contenido fijo.", en: "There is no loop to close. Revert to fixed content." },
    },
    {
      gate: { es: "El cegamiento se sostiene", en: "Blinding holds" },
      th: { es: "índice por brazo dentro de ±0,3", en: "per-arm index within ±0.3" },
      fail: { es: "Lo medido es expectativa, y con dispositivos el nocebo es grande.", en: "What is measured is expectancy, and with devices nocebo effects are large." },
    },
    {
      gate: { es: "Se puede predecir quién empeora", en: "Who worsens is predictable" },
      th: { es: "mejor que azar, fuera de muestra", en: "better than chance, out of sample" },
      fail: { es: "Sin predictor de respuesta el peor caso queda sin acotar.", en: "Without a response predictor the worst case stays unbounded." },
    },
    {
      gate: { es: "La sesión cubre el procedimiento", en: "The session covers the procedure" },
      th: { es: "tolerancia > 25 min", en: "tolerance > 25 min" },
      fail: { es: "Se redefine el objetivo a un tramo, no al procedimiento.", en: "Redefine the target as a stretch, not the procedure." },
    },
    {
      gate: { es: "El efecto sobrevive a la repetición", en: "The effect survives repetition" },
      th: { es: "sin decaimiento a 10 sesiones", en: "no decay by session 10" },
      fail: { es: "Queda un dispositivo de procedimiento único, no una terapia.", en: "What remains is a single-procedure device, not a therapy." },
    },
  ],
  deliverable: {
    es: "Ninguna de estas puertas se puede evaluar hoy, porque el conjunto de datos no existe: no hay registros sincronizados de bioseñal y dolor durante procedimientos dolorosos con contenido inmersivo. Ese conjunto de datos es el primer entregable, y el único que conserva valor aunque el dispositivo se abandone.",
    en: "None of these gates can be assessed today, because the dataset does not exist: there are no synchronised recordings of biosignal and pain during painful procedures with immersive content. That dataset is the first deliverable, and the only one that keeps its value even if the device is abandoned.",
  },
};

export const honest = {
  title: { es: "Qué no demuestra nada de esto", en: "What none of this demonstrates" },
  body: {
    es: "Las simulaciones de esta página no son evidencia. Salen de un modelo que escribí yo, y dos de sus parámetros más influyentes —la autocorrelación de las puntuaciones de dolor y la forma minuto a minuto de un procedimiento— no se han medido nunca. Sirven para descartar arquitecturas y ordenar decisiones de diseño. Para nada más. Cualquier cifra de eficacia que salga de aquí es circular.",
    en: "The simulations on this page are not evidence. They come from a model I wrote, and two of its most influential parameters — the autocorrelation of pain ratings and the minute-by-minute shape of a procedure — have never been measured. They serve to rule out architectures and order design decisions. Nothing more. Any efficacy figure coming out of here is circular.",
  },
  footer: {
    es: "Material de investigación. No es consejo médico ni describe un dispositivo aprobado.",
    en: "Research material. Not medical advice, and not a description of an approved device.",
  },
};

export const ui = {
  back: { es: "Inicio", en: "Home" },
  arch: { es: "Arquitectura", en: "Architecture" },
  archDose: { es: "dosis entregada", en: "delivered dose" },
  archPain: { es: "dolor estimado", en: "estimated pain" },
  archOpen: { es: "lazo abierto", en: "open loop" },
  archNone: { es: "sin dispositivo", en: "no device" },
  patient: { es: "Paciente", en: "Patient" },
  mixed: { es: "mezcla", en: "mixture" },
  responder: { es: "respondedor", en: "responder" },
  poor: { es: "poco sensible", en: "poor responder" },
  adverse: { es: "adverso", en: "adverse" },
  signal: { es: "Señal del lazo", en: "Loop signal" },
  noise: { es: "Error de medida", en: "Measurement error" },
  another: { es: "Otro paciente", en: "Another patient" },
  meanPain: { es: "Dolor medio", en: "Mean pain" },
  inWindow: { es: "Tiempo en ventana", en: "Time in window" },
  coverage: { es: "Cobertura", en: "Coverage" },
  exhausted: { es: "Respuesta agotada", en: "Response exhausted" },
  withdrew: { es: "Abandonó por mareo", en: "Withdrew, sickness" },
  yes: { es: "sí", en: "yes" },
  no: { es: "no", en: "no" },
  rate: { es: "Tasa de extinción", en: "Extinction rate" },
  continuous: { es: "refuerzo continuo", en: "continuous reinforcement" },
  partial: { es: "refuerzo parcial", en: "partial reinforcement" },
  adverseShare: { es: "Respondedores adversos", en: "Adverse responders" },
  reps: { es: "Réplicas por punto", en: "Replications per point" },
  schedule: { es: "Esquema", en: "Schedule" },
  run: { es: "Ejecutar el ensayo", en: "Run the trial" },
  running: { es: "ejecutando…", en: "running…" },
  n80: { es: "N para potencia 80 %", en: "N for 80% power" },
  effect: { es: "Efecto mediano", en: "Median effect" },
  participants: { es: "participantes", en: "participants" },
  powerAxis: { es: "potencia", en: "power" },
  zero: { es: "efecto cero", en: "zero effect" },
  truth: { es: "dolor real", en: "true pain" },
  estimate: { es: "estimación", en: "estimate" },
  interval: { es: "intervalo conforme", en: "conformal interval" },
  felt: { es: "dolor sentido", en: "pain felt" },
  dose: { es: "dosis entregada", en: "delivered dose" },
  provenance: { es: "Procedencia de los parámetros", en: "Provenance of the parameters" },
  paramLit: { es: "literatura", en: "literature" },
  paramProxy: { es: "fenómeno vecino", en: "adjacent phenomenon" },
  paramInvented: { es: "inventado", en: "invented" },
  fast: { es: "lazo en segundos", en: "seconds-scale loop" },
  slowish: { es: "solo lazo lento", en: "slow loop only" },
  tooSlow: { es: "más lento que el fenómeno", en: "slower than the phenomenon" },
  needed: { es: "necesario para el full dive", en: "needed for full dive" },
  achieved: { es: "demostrado en humanos", en: "demonstrated in humans" },
};
