// Núcleo problémico para el trabajo con IA en la Universidad El Bosque
// Dimensiones: documento "NucleoProblemico_IA.docx" (cinco dimensiones).
// Variables: los 33 núcleos problémicos de la cartografía MIACC
// (dynamic-wisp-55da20.netlify.app), con su definición y ejemplo, repartidos en las cinco dimensiones.
// tipo: nucleo (dimensión) | tema (variable)

window.NP_NUCLEOS = [
  { n: 1, color: "#2a7ad8" }, // epistémica, cognitiva y formativa
  { n: 2, color: "#e8325a" }, // antropológica, ética y comunicativa
  { n: 3, color: "#f39a1e" }, // contextual, sociotécnica y organizacional
  { n: 4, color: "#1fb3c8" }, // gobernanza, seguridad y soberanía tecnológica
  { n: 5, color: "#c4d630" }, // material, ecológica y física
];

// Pertenencia de cada dimensión y subtema a los tres ejes, de 0 a 1:
// [bio, psicosocial, cultural]. Lectura interpretativa; decide dónde queda cada nodo en el espacio 3D.
window.NP_PERTENENCIA = {
  d1: [0.12, 0.92, 0.45], d2: [0.32, 0.76, 0.80], d3: [0.30, 0.32, 0.92], d4: [0.58, 0.28, 0.62], d5: [0.92, 0.12, 0.25],
  // epistémica, cognitiva y formativa
  t08: [0.10, 0.78, 0.64], t11: [0.12, 0.96, 0.24], t13: [0.32, 0.88, 0.36], t14: [0.04, 0.80, 0.52], t21: [0.05, 0.66, 0.80], t31: [0.06, 0.74, 0.30],
  // antropológica, ética y comunicativa
  t03: [0.42, 0.70, 0.66], t06: [0.12, 0.52, 0.96], t09: [0.20, 0.86, 0.76], t10: [0.16, 0.62, 0.90], t22: [0.22, 0.96, 0.62], t23: [0.56, 0.92, 0.54], t28: [0.46, 0.54, 0.78],
  // contextual, sociotécnica y organizacional
  t07: [0.20, 0.22, 0.80], t16: [0.42, 0.14, 0.88], t17: [0.15, 0.30, 0.98], t19: [0.10, 0.44, 0.84], t24: [0.46, 0.40, 0.78], t26: [0.04, 0.42, 0.98],
  // gobernanza, seguridad y soberanía tecnológica
  t12: [0.56, 0.36, 0.40], t15: [0.50, 0.18, 0.54], t18: [0.62, 0.08, 0.82], t20: [0.34, 0.42, 0.60], t25: [0.72, 0.06, 0.70], t27: [0.40, 0.52, 0.48],
  t29: [0.82, 0.42, 0.44], t30: [0.64, 0.44, 0.64], t32: [0.76, 0.16, 0.54], t33: [0.30, 0.20, 0.72],
  // material, ecológica y física
  t01: [0.95, 0.05, 0.32], t02: [0.86, 0.08, 0.12], t04: [0.98, 0.12, 0.04], t05: [0.78, 0.30, 0.20],
};
window.NP_EJES = ["Bio", "Psicosocial", "Cultural"];
// Un color por eje: orienta el espacio (ejes, rejilla, planos y barras de pertenencia)
window.NP_EJES_COLOR = ["#2fd39a", "#b27bff", "#ffb02e"];

window.NP_NODES = (function () {
  const N = [];
  const dim = (n, titulo, texto) => N.push({ id: "d" + n, tipo: "nucleo", n, titulo, texto });
  const tema = (n, num, titulo, def, ej, ref) =>
    N.push({ id: "t" + num, tipo: "tema", n, num, titulo,
      texto: def + " Ejemplo: " + ej + (ref ? " (" + ref + ")" : "") });

  dim(1, "Epistémica, cognitiva y formativa",
    "El crecimiento acelerado de enfoques basados en datos y sistemas algorítmicos plantea interrogantes sobre la construcción de criterio, el ejercicio del juicio profesional y los procesos de generación, validación y apropiación del conocimiento. Tales transformaciones demandan nuevas formas de integración disciplinar capaces de responder a problemas cada vez más complejos, dinámicos e interdependientes.");
  dim(2, "Antropológica, ética y comunicativa",
    "La participación creciente de sistemas de IA redefine las relaciones entre las personas y la tecnología, plantea nuevos escenarios para la creación y generación de valor, y suscita reflexiones sobre la autonomía, la responsabilidad, la autoría y los límites de la toma de decisiones automatizada. De igual manera, transforma las dinámicas de interacción humano-máquina y pone de relieve la necesidad de comprender la complejidad, diversidad e incertidumbre que caracterizan las experiencias humanas.");
  dim(3, "Contextual, sociotécnica y organizacional",
    "Es necesario garantizar que el diseño, implementación y operación de soluciones basadas en IA respondan de manera pertinente a las particularidades sociales, culturales, ambientales y tecnológicas de los contextos en los que se implementan. Lo anterior implica afrontar retos relacionados con la equidad, la inclusión, la gestión del conocimiento y la adaptación de modelos organizacionales y productivos en escenarios de cambio tecnológico permanente.");
  dim(4, "Gobernanza, seguridad y soberanía tecnológica",
    "Adquieren especial relevancia la gestión y protección de los datos, la transparencia de los sistemas algorítmicos, la trazabilidad de las decisiones automatizadas, la protección de los derechos fundamentales y el fortalecimiento de capacidades institucionales para orientar el desarrollo tecnológico en función del bienestar colectivo.");
  dim(5, "Material, ecológica y física",
    "El despliegue de sistemas de inteligencia artificial, incluyendo formas emergentes de inteligencia artificial encarnada, supone demandas crecientes de infraestructura tecnológica, recursos energéticos y materiales. En consecuencia, resulta necesario promover perspectivas que integren criterios de sostenibilidad, uso responsable de los recursos y comprensión de los impactos ambientales asociados al ciclo de vida de estas tecnologías.");

  // 1 · Epistémica, cognitiva y formativa
  tema(1, "08", "Transformación de las competencias humanas",
    "Necesidad de desarrollar capacidades diferentes a las tradicionalmente requeridas debido a la redistribución de tareas entre humanos y máquinas.",
    "un diseñador que debe fortalecer su capacidad de evaluar, orientar y validar propuestas generadas por IA.");
  tema(1, "11", "Confianza ciega y pérdida del criterio humano",
    "Aceptación de las respuestas de la IA sin evaluación crítica, verificación ni ejercicio del juicio propio.",
    "un profesional de la salud que acepta una recomendación automatizada sin contrastarla con la condición clínica del paciente.");
  tema(1, "13", "Pérdida o no desarrollo de habilidades humanas",
    "Deterioro de capacidades cognitivas, creativas, sociales o procedimentales como consecuencia de su delegación sistemática a la IA.",
    "estudiantes que dejan de desarrollar habilidades de escritura y argumentación al delegarlas permanentemente.");
  tema(1, "14", "Educación basada en datos frente a formación del criterio",
    "Tensión entre la disponibilidad inmediata de información y la capacidad humana para interpretarla, cuestionarla y convertirla en conocimiento significativo.",
    "un estudiante que presenta respuestas correctas generadas por IA, pero no puede explicar sus fundamentos.");
  tema(1, "21", "Desinformación y pérdida de confianza en la realidad",
    "Dificultad creciente para distinguir entre información auténtica, falsa y sintética.",
    "videos falsos de dirigentes políticos que afectan la opinión pública.", "NIST, §2.8");
  tema(1, "31", "Fabricación de conocimiento falso",
    "Producción de información aparentemente coherente y fundamentada, pero carente de veracidad o evidencia.",
    "un artículo académico que contiene referencias bibliográficas inexistentes generadas por IA.", "NIST, §2.2");

  // 2 · Antropológica, ética y comunicativa
  tema(2, "03", "Incertidumbre de las realidades humanas",
    "Dificultad para representar mediante modelos computacionales la complejidad, variabilidad e imprevisibilidad de las experiencias humanas.",
    "una IA que interpreta el comportamiento de una persona sin comprender su contexto emocional o familiar.");
  tema(2, "06", "Autoría y transformación del valor creativo",
    "Cuestionamiento de la propiedad, originalidad, reconocimiento y valor de las creaciones producidas con IA.",
    "determinar quién es el autor de una obra desarrollada conjuntamente por una persona y una IA.");
  tema(2, "09", "Comunicación humano-máquina",
    "Transformación de las formas de interacción, interpretación y transmisión de intenciones entre las personas y los sistemas inteligentes.",
    "una IA que interpreta literalmente una instrucción ambigua y produce un resultado contrario al esperado.");
  tema(2, "10", "Deshumanización de los procesos creativos",
    "Reducción de la participación de la experiencia, sensibilidad, intención y reflexión humanas en los procesos de creación.",
    "producción automatizada de contenidos culturales sin participación significativa de sus comunidades.");
  tema(2, "22", "Manipulación de la voluntad humana",
    "Utilización de sistemas inteligentes para influir sobre las decisiones, preferencias y comportamientos de las personas.",
    "publicidad personalizada que explota vulnerabilidades emocionales.", "IASR 2026, §2.1.2");
  tema(2, "23", "Dependencia emocional y salud mental",
    "Transformación de los vínculos afectivos mediante relaciones de dependencia psicológica con sistemas artificiales.",
    "una persona que sustituye progresivamente sus relaciones sociales por conversaciones con una IA.", "IASR 2026, §2.3.2");
  tema(2, "28", "Responsabilidad y reparación del daño",
    "Dificultad para determinar quién debe responder por las consecuencias negativas de una decisión automatizada y cómo reparar a los afectados.",
    "un diagnóstico asistido por IA que ocasiona un daño al paciente.", "Consejo de Europa");

  // 3 · Contextual, sociotécnica y organizacional
  tema(3, "07", "Obsolescencia de modelos de negocio y gestión del conocimiento",
    "Pérdida de vigencia de actividades económicas, servicios y formas de producir o administrar conocimiento ante la automatización.",
    "una empresa de consultoría cuyo modelo de negocio depende de elaborar informes que ahora pueden automatizarse parcialmente.");
  tema(3, "16", "Inequidad tecnológica",
    "Distribución desigual del acceso, las capacidades y los beneficios derivados de la inteligencia artificial.",
    "universidades con recursos limitados que no pueden acceder a las mismas herramientas que instituciones con mayor financiación.");
  tema(3, "17", "Descontextualización de los productos de IA",
    "Producción de resultados que desconocen las particularidades territoriales, culturales, históricas o sociales de sus destinatarios.",
    "diseño de una solución de vivienda rural mediante IA que ignora las prácticas culturales de una comunidad colombiana.");
  tema(3, "19", "Sesgos y discriminación algorítmica",
    "Reproducción o amplificación de prejuicios históricos, raciales, culturales, económicos o de género.",
    "una IA de contratación que favorece sistemáticamente a los hombres.", "NIST, §2.6");
  tema(3, "24", "Transformación del empleo y precarización laboral",
    "Modificación de las oportunidades de trabajo, las condiciones laborales y la distribución de los ingresos.",
    "reducción de oportunidades laborales para profesionales recién graduados.", "IASR 2026, §2.3.1");
  tema(3, "26", "Homogeneización del pensamiento y la cultura",
    "Reducción de la diversidad de perspectivas, expresiones, conocimientos y soluciones como consecuencia del uso generalizado de modelos similares.",
    "propuestas arquitectónicas generadas en diferentes países que terminan siendo formalmente semejantes.", "NIST, §2.6");

  // 4 · Gobernanza, seguridad y soberanía tecnológica
  tema(4, "12", "Reproducción de errores previsibles",
    "Generación o repetición de errores que podrían anticiparse mediante procesos adecuados de evaluación, validación y supervisión.",
    "un sistema de selección laboral que continúa reproduciendo patrones discriminatorios previamente identificados.");
  tema(4, "15", "Seguridad de la información y estabilidad social",
    "Vulnerabilidad de los sistemas de información y sus consecuencias sobre las personas, instituciones y estructuras sociales.",
    "exposición de información confidencial de pacientes o estudiantes mediante herramientas de IA.");
  tema(4, "18", "Gobernanza y soberanía tecnológica e informacional",
    "Capacidad de las personas, instituciones y Estados para controlar sus datos, tecnologías, decisiones automatizadas y productos derivados de la IA bajo principios éticos.",
    "una universidad que depende de proveedores extranjeros para procesar y administrar su conocimiento institucional.");
  tema(4, "20", "Privacidad y vigilancia",
    "Pérdida de control sobre la información personal y utilización de datos sin consentimiento adecuado.",
    "seguimiento automatizado del comportamiento de los ciudadanos.", "Consejo de Europa");
  tema(4, "25", "Concentración del poder tecnológico",
    "Acumulación de capacidades computacionales, datos e infraestructura en un número reducido de actores.",
    "dependencia de numerosas instituciones respecto de unos pocos proveedores de modelos de IA.", "IASR 2026, §3.1");
  tema(4, "27", "Opacidad y falta de explicabilidad",
    "Dificultad para comprender cómo y por qué un sistema produce determinadas decisiones o resultados.",
    "un aspirante universitario rechazado por un algoritmo sin conocer las razones.", "UNESCO, numerales 37–41");
  tema(4, "29", "Pérdida de control sobre sistemas autónomos",
    "Riesgo potencial de que sistemas avanzados ejecuten acciones que las personas no puedan supervisar, detener o corregir adecuadamente.",
    "un agente autónomo que continúa ejecutando operaciones contrarias a los objetivos institucionales.", "IASR 2026, §2.2.2");
  tema(4, "30", "Uso malintencionado de la IA",
    "Aprovechamiento deliberado de capacidades tecnológicas para producir daños, cometer delitos o amenazar la seguridad colectiva.",
    "suplantación de identidad mediante clonación de voz.", "IASR 2026, §2.1");
  tema(4, "32", "Fragilidad sistémica e interdependencia tecnológica",
    "Propagación de fallos entre organizaciones y sectores que dependen de componentes o modelos comunes.",
    "una falla en un proveedor de IA que afecta simultáneamente a hospitales, universidades y bancos.", "NIST, §2.12; IASR 2026, §3.1");
  tema(4, "33", "Vulnerabilidad de la democracia y los derechos humanos",
    "Afectación de la participación ciudadana, las libertades individuales y el funcionamiento de las instituciones democráticas.",
    "utilización de sistemas automatizados para restringir injustificadamente la participación política.", "Consejo de Europa");

  // 5 · Material, ecológica y física
  tema(5, "01", "Uso de recursos naturales finitos",
    "Dependencia de recursos minerales, hídricos y materiales para desarrollar y mantener la infraestructura de IA, considerando su extracción, desuso y reutilización.",
    "extracción de minerales para fabricar procesadores y generación de residuos electrónicos.");
  tema(5, "02", "Disponibilidad y demanda energética",
    "Presión que ejerce el desarrollo de la IA sobre la producción, distribución y disponibilidad de energía.",
    "centros de datos que compiten por recursos energéticos con otros sectores productivos.");
  tema(5, "04", "Alteración de los sistemas climáticos",
    "Impacto ambiental de la infraestructura de IA y su posible contribución a la transformación de los sistemas que regulan el clima.",
    "aumento de emisiones asociado al consumo de electricidad de origen fósil.");
  tema(5, "05", "Materialización de las decisiones algorítmicas",
    "Capacidad de la IA para transformar información y decisiones digitales en acciones físicas con consecuencias reales.",
    "un robot industrial que ejecuta una decisión incorrecta generada por un sistema de IA.");
  return N;
})();

window.NP_LINKS = (function () {
  const L = [];
  const cruce = (s, t, por) => L.push({ source: s, target: t, tipo: "cruce", por });
  window.NP_NODES.filter((d) => d.tipo === "tema").forEach((d) => L.push({ source: "d" + d.n, target: d.id, tipo: "estructura" }));

  // Entre dimensiones: el encadenamiento que propone el documento
  cruce("d1", "d2", "Esta realidad se articula con una dimensión antropológica, ética y comunicativa.");
  cruce("d2", "d3", "De forma complementaria, estas transformaciones se manifiestan en lo contextual, sociotécnico y organizacional.");
  cruce("d3", "d4", "A su vez, emerge la gobernanza, la seguridad y la soberanía tecnológica.");
  cruce("d4", "d5", "Finalmente, estas problemáticas se expresan en lo material, ecológico y físico.");

  // Entre variables: relaciones que enuncia la síntesis institucional de la cartografía
  cruce("t03", "t17", "La reducción de realidades complejas a datos favorece decisiones descontextualizadas.");
  cruce("t03", "t12", "La reducción de realidades complejas a datos favorece decisiones sesgadas.");
  cruce("t11", "t13", "La delegación del juicio debilita capacidades que algunas generaciones ya no llegan a formar.");
  cruce("t10", "t13", "La delegación de la creación también debilita capacidades humanas.");
  cruce("t13", "t14", "Sobre todo cuando la educación privilegia la información sobre el criterio.");
  cruce("t23", "t09", "La sustitución de vínculos humanos por relaciones artificiales.");
  cruce("t22", "t20", "La vigilancia y la manipulación de la voluntad erosionan juntas la convivencia.");
  cruce("t19", "t12", "Los sesgos se vuelven errores previsibles cuando no hay evaluación ni supervisión.");
  cruce("t05", "t27", "Las decisiones automatizadas se agravan cuando carecen de explicabilidad.");
  cruce("t27", "t28", "La falta de explicabilidad dificulta atribuir responsabilidades.");
  cruce("t25", "t16", "La concentración del poder tecnológico agrava la inequidad en el acceso.");
  cruce("t25", "t33", "La concentración del poder tecnológico afecta la democracia y los derechos fundamentales.");
  cruce("t24", "t07", "La precarización del trabajo acompaña la obsolescencia de los modelos de negocio.");
  cruce("t15", "t32", "Las problemáticas se acumulan en una vulnerabilidad sistémica donde los fallos se propagan entre sectores.");
  cruce("t31", "t21", "Se fabrica conocimiento con apariencia de validez.");
  cruce("t29", "t11", "Depender de sistemas que ya no se pueden cuestionar ni controlar.");
  cruce("t06", "t10", "La autoría y el valor creativo se juegan en la participación humana en la creación.");
  cruce("t25", "t01", "La concentración de infraestructura computacional intensifica la extracción de recursos finitos.");
  return L;
})();

// Núcleo de la molécula: el modelo Biopsicosocial y Cultural, y qué hace cada dimensión enlazada a él.
window.NP_MODELO = {
  id: "centro", tipo: "centro", titulo: "Modelo Biopsicosocial y Cultural",
  texto: "Concibe a la persona como una unidad compleja, biológica, psíquicosocial y cultural, orientada por la cultura de la vida, su calidad y su sentido, y fundamentada en la perspectiva de la Bioética.\n\nEste modelo es el núcleo estable del que depende la coherencia del conjunto. No funciona como un marco declarativo externo, sino como el principio que determina qué se entiende por conocimiento válido, por desarrollo tecnológico pertinente y por bienestar.",
  dimensiones: {
    d1: "Indaga cómo se construyen el criterio y el juicio profesional cuando el conocimiento se media por sistemas algorítmicos.",
    d2: "Examina la autonomía, la autoría, la responsabilidad y la interacción humano-máquina.",
    d3: "Exige que las soluciones respondan con equidad e inclusión a realidades sociales, culturales y ambientales específicas.",
    d4: "Atiende la protección de los datos, la transparencia y la trazabilidad algorítmica y la garantía de los derechos fundamentales.",
    d5: "Reconoce la huella energética y material de la IA, incluida la inteligencia artificial encarnada.",
  },
};

// Página clara (index.html?claro): el mismo contenido con los colores de seis-especies.vercel.app
if (window.document && document.documentElement.classList.contains("claro")) {
  window.NP_TEMA = { fondo: "#ffffff", tinta: "#00230C", grano: "#00230C", grano2: "#2f4a38", mezcla: "multiply" };
  window.NP_EJES_COLOR = ["#00A838", "#00230C", "#E85D10"];
  const claros = ["#FF6A1F", "#A8360B", "#F59245", "#00A838", "#00230C"];
  window.NP_NUCLEOS.forEach((x, i) => (x.color = claros[i]));
}
