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
      es: "En dolor agudo la realidad virtual funciona: 92 ensayos aleatorizados y 7.133 participantes dan una diferencia media estandarizada de −0,78. En dolor crónico el mismo principio se apaga. El ensayo más citado de un producto autorizado midió d = 0,18 a los tres meses, y fueron sus propios autores quienes lo llamaron insignificante. En 2026, un ensayo independiente de tres brazos con 385 pacientes lo remató: ni el contenido conductual ni la distracción pura se separaron del simulacro, y el simulacro bajó algo más que el brazo activo.",
      en: "In acute pain, virtual reality works: 92 randomized trials and 7,133 participants give a standardised mean difference of −0.78. In chronic pain the same principle goes quiet. The most cited trial of an authorised product measured d = 0.18 at three months, and it was its own authors who called that negligible. In 2026 an independent three-arm trial with 385 patients finished the job: neither behavioural content nor pure distraction separated from the sham, and the sham fell slightly further than the active arm.",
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
      es: "La empresa que mejor demostró su terapia digital quebró con la autorización regulatoria en la mano. Lo que la hundió fue el reembolso y la carga de trabajo de enfermería. Un dispositivo que exige diez minutos de una enfermera por sesión no fracasa en el ensayo: fracasa en la planta. Y en noviembre de 2026 un pagador grande declaró experimental y no probada toda la categoría autorizada por la FDA para dolor lumbar crónico. La autorización y el pago son dos puertas; la segunda se cerró después de abrirse la primera.",
      en: "The company that best demonstrated its digital therapy went bankrupt with regulatory authorisation in hand. What sank it was reimbursement and nursing workload. A device that costs ten minutes of a nurse per session does not fail in the trial: it fails on the ward. And in November 2026 a large payer declared the whole FDA-authorised category for chronic low back pain experimental and unproven. Authorisation and payment are two doors; the second shut after the first opened.",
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
    es: "Con la tasa a cero las dos curvas coinciden y la hipótesis no predice nada: ése es el resultado nulo que el ensayo debe poder encontrar. Donde se cruzan está el número de sesiones a partir del cual el sistema prudente supera al ávido. La tasa es una hipótesis que lleva escrito su procedimiento; la dirección no depende de ella.",
    en: "With the rate at zero the two curves coincide and the hypothesis predicts nothing: that is the null result the trial must be able to find. Where they cross is the number of sessions after which the cautious system overtakes the eager one. The rate is a hypothesis that carries its own procedure; the direction does not depend on it.",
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

/* ------------------------------------------------------------- the thesis */

export const thesis = {
  kicker: { es: "La tesis", en: "The thesis" },
  title: {
    es: "Seis contribuciones, y la que de verdad la sostiene",
    en: "Six contributions, and the one that actually holds it up",
  },
  claim: {
    es: "Un dispositivo que se abstiene cuando no puede saber, y cuya salida está acotada por construcción, es defendible. Uno que siempre actúa sobre su mejor estimación, no.",
    en: "A device that abstains when it cannot know, and whose output is bounded by construction, is defensible. One that always acts on its best estimate is not.",
  },
  body: {
    es: "Lo que sigue no es una lista de técnicas disponibles: es el orden en que hay que atacar el problema para que cada año produzca algo publicable aunque el siguiente fracase. Las seis comparten un obstáculo que ninguna esquiva, y conviene decirlo antes que nada: el conjunto de datos no existe.",
    en: "What follows is not a list of available techniques: it is the order in which the problem has to be attacked so that each year produces something publishable even if the next one fails. All six share one obstacle none of them dodges, and it is worth saying first: the dataset does not exist.",
  },
  contribs: [
    {
      n: "01",
      title: { es: "Decodificar con abstención", en: "Decoding with abstention" },
      body: {
        es: "Un modelo con cobertura garantizada que renuncia a responder cuando el intervalo se ensancha demasiado. La garantía se degrada aquí porque la señal está autocorrelacionada y el paciente de dentro del procedimiento no es el mismo proceso que el de fuera, así que hay que medir ese daño en vez de ignorarlo.",
        en: "A model with guaranteed coverage that declines to answer when the interval widens too far. The guarantee degrades here because the signal is autocorrelated and the patient inside the procedure is not the same process as the patient outside it, so that damage has to be measured rather than ignored.",
      },
      why: {
        es: "Baja confianza significa «sin inferencia», nunca «sin riesgo».",
        en: "Low confidence means “no inference”, never “no risk”.",
      },
    },
    {
      n: "02",
      title: { es: "El predictor de respuesta", en: "The response predictor" },
      body: {
        es: "La literatura lleva pidiéndolo desde 2009, cuando un ensayo encontró más dolor en el grupo de realidad virtual y sus autores escribieron que la terapia no puede recomendarse sin un predictor validado. Diecisiete años después sigue sin existir.",
        en: "The literature has been asking for it since 2009, when a trial found more pain in the virtual-reality group and its authors wrote that the therapy cannot be recommended without a validated predictor. Seventeen years later it still does not exist.",
      },
      why: {
        es: "Sin él, el peor caso del dispositivo queda sin acotar.",
        en: "Without it, the device's worst case stays unbounded.",
      },
    },
    {
      n: "03",
      title: { es: "Adaptación como control con restricciones duras", en: "Adaptation as control with hard constraints" },
      body: {
        es: "La política pide, el supervisor autoriza, y la salida se proyecta sobre el conjunto admisible antes de ejecutarse. Separar optimizar de autorizar es lo que convierte una demostración en una garantía, porque la seguridad deja de depender de que el aprendizaje haya convergido bien.",
        en: "The policy requests, the supervisor authorises, and the output is projected onto the admissible set before it executes. Separating optimising from authorising is what turns a demonstration into a guarantee, because safety stops depending on the learning having converged well.",
      },
      why: {
        es: "Es también la contribución que más pierde si el máximo de inmersión no importa.",
        en: "It is also the contribution that loses most if maximum immersion turns out not to matter.",
      },
    },
    {
      n: "04",
      title: { es: "Inferencia con montaje degradado", en: "Inference with a degraded montage" },
      body: {
        es: "Electroencefalografía en decúbito supino y bajo la correa de un visor: se pierden electrodos justo bajo el occipucio, que es donde está la zona que más importa. La señal se degrada precisamente en el momento clínico que cuenta, y el modelo tiene que saberlo.",
        en: "Electroencephalography in a recumbent position and under a headset strap: electrodes are lost right under the occiput, which is where the region that matters most sits. The signal degrades exactly at the clinical moment that counts, and the model has to know it.",
      },
      why: {
        es: "Es el trabajo menos vistoso y el único que se puede empezar mañana.",
        en: "It is the least glamorous piece of work and the only one that could start tomorrow.",
      },
    },
    {
      n: "05",
      title: { es: "Dosis percibida en vez de voltaje", en: "Perceived dose instead of voltage" },
      body: {
        es: "Psicofísica adaptativa del canal táctil: lo que importa no es la amplitud que se envía sino la intensidad que se siente, y la relación entre ambas cambia con el sitio del cuerpo, la piel y el propio paciente.",
        en: "Adaptive psychophysics of the tactile channel: what matters is not the amplitude sent but the intensity felt, and the relationship between the two changes with body site, skin and the patient.",
      },
      why: {
        es: "Sin esto, «dosis» es una palabra sin unidades.",
        en: "Without this, “dose” is a word with no units.",
      },
    },
    {
      n: "06",
      title: { es: "Verificación: envolvente y cegamiento como propiedades demostrables", en: "Verification: envelope and blinding as demonstrable properties" },
      body: {
        es: "Que la envolvente se respeta no debería ser un resultado experimental sino un teorema sobre el sistema, y que el cegamiento se sostiene no debería declararse sino medirse con un índice capaz de detectar el desenmascaramiento asimétrico típico de los ensayos digitales.",
        en: "That the envelope holds should not be an experimental result but a theorem about the system, and that blinding holds should not be declared but measured, with an index able to detect the asymmetric unblinding typical of digital trials.",
      },
      why: {
        es: "Es la pieza independiente del resultado clínico: sobrevive aunque el dispositivo no funcione.",
        en: "It is the piece independent of the clinical result: it survives even if the device does not work.",
      },
    },
  ],
  arcTitle: { es: "Ordenado para que cada año aguante solo", en: "Ordered so each year stands alone" },
  arc: [
    {
      year: { es: "Año 1", en: "Year 1" },
      work: { es: "Caracterización del montaje en decúbito, banco de medida de latencia, psicofísica táctil en voluntarios, protocolo del estudio de viabilidad", en: "Characterisation of the recumbent montage, latency measurement bench, tactile psychophysics in volunteers, feasibility study protocol" },
      which: "4, 5",
      out: { es: "Dos artículos metodológicos y el protocolo aprobado por el comité de ética", en: "Two methodological papers and the protocol approved by the ethics committee" },
    },
    {
      year: { es: "Año 2", en: "Year 2" },
      work: { es: "Estudio de viabilidad no intervencionista: recogida del conjunto de datos; decodificación con abstención sobre datos propios y públicos", en: "Non-interventional feasibility study: dataset collection; decoding with abstention on our own and public data" },
      which: "1, 4",
      out: { es: "El conjunto de datos, publicado, y el primer decodificador con cobertura garantizada", en: "The dataset, published, and the first decoder with guaranteed coverage" },
    },
    {
      year: { es: "Año 3", en: "Year 3" },
      work: { es: "Ensayo controlado con sham; heterogeneidad del efecto; política restringida fuera de línea; verificación de la envolvente y del cegamiento", en: "Sham-controlled trial; effect heterogeneity; constrained offline policy; verification of the envelope and of the blinding" },
      which: "2, 3, 6",
      out: { es: "El predictor de respuesta y la demostración de que la política respeta la envolvente por construcción", en: "The response predictor and the demonstration that the policy respects the envelope by construction" },
    },
  ],
  arcNote: {
    es: "La secuencia tiene una propiedad deseable: cada año produce algo publicable aunque el siguiente fracase. Si la decodificación resulta inviable, quedan la caracterización del montaje, la psicofísica y el conjunto de datos. Si el predictor de respuesta no aparece, queda la demostración negativa, que es exactamente lo que la literatura pidió en 2009.",
    en: "The sequence has a desirable property: each year produces something publishable even if the next one fails. If decoding turns out unviable, the montage characterisation, the psychophysics and the dataset remain. If the response predictor does not appear, the negative demonstration remains, which is exactly what the literature asked for in 2009.",
  },
  killTitle: { es: "El falsador se ha disparado a medias", en: "The falsifier half fired" },
  kill: {
    es: "Esta tesis dejó escrito qué la invalidaría, y en 2026 parte de ello ocurrió. Primero el ensayo en quemados con 67 pacientes, donde más inmersión elevó la presencia percibida sin añadir analgesia. Después el de tres brazos con 385, donde el tipo de contenido tampoco importó. Cae la premisa del dispositivo de inmersión máxima y, con ella, casi todo el interés de adaptar el contenido en dolor crónico: la contribución 3 pasa a ser condicionada, solo tiene sentido dentro de una ventana de procedimiento agudo y solo si antes existe el predictor de respuesta. Las contribuciones 1, 2 y 6 sobreviven intactas, que es exactamente lo que esta tesis dijo que pasaría. Y la hipótesis de la contingencia queda intacta porque ninguno de los dos ensayos manipuló el acoplamiento: manipularon la cantidad y el tipo.",
    en: "This thesis wrote down what would invalidate it, and in 2026 part of that happened. First the burns trial with 67 patients, where more immersion raised perceived presence but added no analgesia. Then the three-arm trial with 385, where the type of content did not matter either. The premise of the maximum-immersion device collapses, and with it almost all the point of adapting content in chronic pain: contribution 3 becomes conditional, making sense only inside an acute procedural window and only once the response predictor exists. Contributions 1, 2 and 6 survive intact, which is exactly what this thesis said would happen. And the contingency hypothesis stands untouched, because neither trial manipulated coupling: they manipulated amount and type.",
  },
  border: {
    es: "Y hay un riesgo de encuadre que conviene nombrar. Un proyecto de sueños con hardware barato publicó métodos, código y una medida objetiva del estado. Otro lleva años aceptando reservas sin un solo resultado publicado. La diferencia entre los dos no es la ambición: es haber publicado los métodos y tener una medida que no se da por supuesta. Esta línea de trabajo vive o muere en ese lado de la frontera.",
    en: "And there is a framing risk worth naming. One dream-engineering project with cheap hardware published its methods, its code and an objective measure of state. Another has spent years taking pre-orders without a single published result. The difference between them is not ambition: it is having published the methods and having a measure that is not assumed. This line of work lives or dies on that side of the border.",
  },
};

export const solution = {
  kicker: { es: "La propuesta", en: "The proposal" },
  title: {
    es: "Lo que queda cuando se quita todo lo que no se sostiene",
    en: "What remains once everything unsupported is removed",
  },
  lede: {
    es: "El camino hasta aquí fue restar, no sumar. Fuera el decodificador, porque no hay biomarcador validado en paciente consciente. Fuera el lazo cerrado, porque la guía por bioseñal no ganó al clínico ni con el paciente dormido, un índice validado y un fármaco por actuador. Fuera la adaptación de contenido, porque el tipo de contenido no se separó del simulacro con 385 pacientes. Lo que sobrevive es lazo abierto, dosis fija, dos palancas y ventana aguda.",
    en: "The route here was subtraction, not addition. Out goes the decoder, because no biomarker is validated in a conscious patient. Out goes the closed loop, because biosignal guidance did not beat the clinician even with a sleeping patient, a validated index and a drug for an actuator. Out goes content adaptation, because content type did not separate from the sham at 385 patients. What survives is open loop, fixed dose, two levers, an acute window.",
  },
  turn: {
    es: "Y ahí aparece el resultado que más me interesa de toda la investigación: al forzar la evidencia sobre la arquitectura, la arquitectura se encoge hasta el punto en que su caso de seguridad se vuelve demostrable. No hay que probar que el controlador respeta una envolvente, porque no queda controlador. La envolvente es la dosis, y la dosis es fija. La versión extrema de abstenerse cuando no se puede saber es no decidir nunca en tiempo real.",
    en: "And there appears the result that interests me most in the whole investigation: forcing the evidence onto the architecture shrinks it to the point where its safety case becomes demonstrable. There is no need to prove the controller respects an envelope, because no controller is left. The envelope is the dose, and the dose is fixed. The extreme form of abstaining when you cannot know is never deciding in real time.",
  },
  partsTitle: { es: "Cuatro piezas, ninguna inventada", en: "Four pieces, none invented" },
  parts: [
    {
      k: { es: "Realidad virtual en la ventana aguda", en: "Virtual reality in the acute window" },
      v: { es: "92 ensayos y 7.133 participantes, diferencia media estandarizada de −0,78. En voluntarios sanos baja intensidad y desagrado del dolor por calor frente a control en vídeo 2D y frente a control pasivo.",
           en: "92 trials and 7,133 participants, standardised mean difference of −0.78. In healthy volunteers it lowers the intensity and unpleasantness of heat pain against a 2D video control and against a passive control." },
    },
    {
      k: { es: "Ultrasonido focalizado sobre la cingulada anterior dorsal", en: "Focused ultrasound on the dorsal anterior cingulate" },
      v: { es: "Con brazo de simulacro y 16 voluntarios: −1,09 ± 0,20 puntos de dolor, y la amplitud P2 del potencial evocado por calor cae un 38,1 %. Es el nudo del sistema medial, el que lleva cuánto molesta en vez de dónde duele.",
           en: "With a sham arm and 16 volunteers: −1.09 ± 0.20 pain points, and the P2 amplitude of the heat-evoked potential falls by 38.1%. It is the hub of the medial system, the one carrying how much it bothers rather than where it hurts." },
    },
    {
      k: { es: "La plantilla de estimular dentro de la realidad virtual", en: "The template for stimulating inside virtual reality" },
      v: { es: "Publicada y doble ciego: estimulación activa durante seis sesiones de exposición superó al simulacro con la misma exposición, d de Cohen de −0,82 en 54 veteranos. No es dolor, y por eso aporta el método, no la eficacia.",
           en: "Published and double-blind: active stimulation across six exposure sessions beat the sham with the same exposure, Cohen's d of −0.82 in 54 veterans. It is not pain, which is why it contributes the method and not the efficacy." },
    },
    {
      k: { es: "Una lectura objetiva que las dos comparten", en: "An objective readout the two share" },
      v: { es: "La amplitud P2. El ultrasonido la baja un 38,1 %, y bajo realidad virtual la caída de la intensidad referida siguió a la caída de la P2 con r = 0,433. Dos intervenciones, una misma moneda.",
           en: "The P2 amplitude. Ultrasound lowers it by 38.1%, and under virtual reality the fall in reported intensity tracked the fall in P2 at r = 0.433. Two interventions, one currency." },
    },
  ],
  hypTitle: { es: "La hipótesis central", en: "The central hypothesis" },
  hyp: {
    es: "La analgesia por realidad virtual y la del ultrasonido sobre la cingulada son subaditivas: combinadas dan menos que la suma, porque las dos actúan sobre el mismo sistema medial.",
    en: "Virtual reality analgesia and cingulate ultrasound analgesia are sub-additive: combined they give less than the sum, because both act on the same medial system.",
  },
  hypWhy: {
    es: "Es direccional y se puede perder. Su potencia sale de efectos ya medidos, no de cifras elegidas a mano, que es justo lo que faltaba en todo lo anterior. Tiene un discriminador objetivo en la P2. Y las dos respuestas sirven: si es subaditiva se retira el ultrasonido y queda realidad virtual sola, más barata y ya autorizada; si es aditiva hay una combinación que supera a la mejor opción no farmacológica en el único terreno donde la evidencia aguanta. Se pone a prueba con un factorial 2 × 2 intrasujeto con simulacro, y el término de interacción es toda la pregunta.",
    en: "It is directional and losable. Its power comes from already measured effects rather than hand-picked figures, which is exactly what everything earlier was missing. It has an objective discriminator in P2. And both answers are useful: sub-additive retires the ultrasound and leaves virtual reality alone, cheaper and already authorised; additive leaves a combination beating the best non-pharmacological option on the one ground where the evidence holds. It is tested with a within-subject 2 × 2 factorial with sham, and the interaction term is the whole question.",
  },
  distTitle: { es: "La distancia que queda", en: "The distance that remains" },
  dist: {
    es: "No lleva el dolor a cero: el mejor efecto documentado aquí es de 1,09 puntos sobre diez, frente a simulacro, en dolor experimental. No sirve para crónico, que es donde está la mayor parte del sufrimiento que motivó esto. No escribe percepción, y el techo de ancho de banda sigue intacto. No toca la sustancia gris periacueductal, que sigue sin ningún ensayo humano. Y no está probado en pacientes.",
    en: "It does not take pain to zero: the best effect documented here is 1.09 points out of ten, against sham, in experimental pain. It does not serve chronic pain, where most of the suffering that motivated this lives. It does not write percepts, and the bandwidth ceiling stands intact. It does not touch the periaqueductal grey, which still has no human trial. And it is not tested in patients.",
  },
  distEnd: {
    es: "La distancia entre bajar 1,09 puntos en un laboratorio y eliminar el sufrimiento de un enfermo es enorme, y ninguna redacción la acorta. Lo honesto es otra cosa: de todos los caminos explorados, éste es el único cuyo primer paso se puede dar mañana con material publicado, y el único cuyo fracaso también enseñaría algo.",
    en: "The distance between lowering 1.09 points in a laboratory and eliminating a sick person's suffering is enormous, and no drafting shortens it. The honest claim is a different one: of all the roads explored, this is the only one whose first step can be taken tomorrow with published material, and the only one whose failure would also teach something.",
  },
};

export const access = {
  title: { es: "Si quieres el detalle", en: "If you want the detail" },
  body: {
    es: "Todo lo de esta página sale de un repositorio con los informes completos, las notas de investigación con la fuente de cada afirmación, los modelos 3D de cada componente de hardware y el protocolo del experimento in silico. El repositorio es privado.",
    en: "Everything on this page comes from a repository holding the full reports, the research notes with a source for every claim, the 3D models of each hardware component and the protocol for the in-silico experiment. The repository is private.",
  },
  noAccess: {
    es: "Si el enlace te da un 404, es que no tienes acceso: no está roto. Para solicitarlo, escribe a jgandiac indicando para qué lo quieres.",
    en: "If the link gives you a 404, you do not have access: it is not broken. To request it, write to jgandiac saying what you want it for.",
  },
  repo: { es: "Abrir el repositorio", en: "Open the repository" },
  ask: { es: "Solicitar acceso", en: "Request access" },
};
