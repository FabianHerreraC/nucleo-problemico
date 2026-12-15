// Los nueve lineamientos generales (numerales 7.1 a 7.9) del documento institucional
// «Lineamientos generales para el uso, desarrollo, gestión y apropiación crítica y responsable de la IA».
// texto: tomado y condensado del documento. orienta: qué variables toca cada lineamiento y por qué;
// ese cruce es una lectura interpretativa (el documento no nombra las 33 variables) y se edita aquí.
window.NP_LINEAMIENTOS = [
  { id: "l1", num: "7.1", titulo: "Enfoque institucional de la IA",
    largo: "Enfoque institucional de uso, desarrollo, gestión y apropiación crítica y responsable de la IA",
    texto: "La gestión del riesgo se considera desde el momento en que una unidad decide usar IA. El uso parte de una reflexión básica: para qué se usará, qué se espera obtener, en qué proceso interviene y qué datos requiere.\n\nCuando pueda influir en decisiones o afectar a personas, la universidad adopta un criterio de prudencia: evaluar riesgos, validar el funcionamiento antes de integrarlo, verificar la consistencia de los resultados y mantener la posibilidad de revisión y ajuste.",
    orienta: {
      t12: "Pide validar el funcionamiento antes de integrarlo y verificar la consistencia de los resultados.",
      t17: "Obliga a aclarar para qué se usa y a revisar el riesgo cuando cambia el contexto de aplicación.",
      t19: "Incluye los sesgos entre los riesgos éticos que deben considerarse.",
      t30: "Contempla la manipulación de instrucciones que altera el comportamiento de la herramienta.",
      t32: "Revisa el riesgo cuando cambian el proveedor, la versión o la integración con datos." } },
  { id: "l2", num: "7.2", titulo: "Supervisión humana y responsabilidad",
    texto: "La IA puede aportar información o apoyar el análisis, pero no sustituye el criterio ni la responsabilidad institucional.\n\nSu uso se mantiene bajo revisión humana suficiente para valorar la pertinencia del resultado en el contexto concreto, contrastarlo con información disponible y evitar que se adopte de manera automática. Incluye la posibilidad real de ajustar, corregir o suspender el uso, y no es una revisión superficial al final del proceso.",
    orienta: {
      t11: "Evita que las respuestas del sistema se adopten de manera automática.",
      t17: "Exige valorar la pertinencia del resultado en el contexto concreto.",
      t28: "La IA no sustituye la responsabilidad institucional.",
      t29: "Garantiza la posibilidad real de ajustar, corregir o suspender el uso." } },
  { id: "l3", num: "7.3", titulo: "Transparencia y trazabilidad",
    texto: "Cuando la IA interviene en una actividad institucional, debe ser posible entender para qué se utilizó, cómo incidió en el proceso y bajo qué criterios se revisó su resultado.\n\nEl nivel de detalle depende del caso. En IA generativa se exige especial cuidado en la validación del contenido, porque puede producir respuestas plausibles pero incorrectas: por eso se mantienen la revisión humana, el contraste con fuentes y la verificación.",
    orienta: {
      t09: "Pide formular las instrucciones de manera consciente, reconociendo su impacto en los resultados.",
      t21: "Exige contrastar con fuentes y verificar el contenido generado.",
      t27: "Debe poder entenderse para qué se usó la IA, cómo incidió y cómo se revisó.",
      t28: "Permite reconstruir el uso para aclarar dudas y atender incidentes.",
      t31: "Advierte sobre respuestas plausibles pero incorrectas y pide validarlas." } },
  { id: "l4", num: "7.4", titulo: "Protección de datos, seguridad y ciberseguridad",
    largo: "Protección de datos, confidencialidad, seguridad de la información y ciberseguridad",
    texto: "La protección de la información personal, sensible e institucional es un criterio básico en el uso de IA. Se usa únicamente la información necesaria para la finalidad prevista, con medidas acordes con el tipo de dato y el riesgo.\n\nEn plataformas externas se revisan las autorizaciones, las licencias, la retención de datos y las condiciones del proveedor. El uso se articula con la gestión de incidentes de seguridad de la información.",
    orienta: {
      t15: "Articula el uso de IA con la gestión de incidentes de seguridad.",
      t18: "Revisa con qué proveedores se procesa la información y en qué condiciones.",
      t20: "Limita el uso a la información necesaria para la finalidad prevista.",
      t30: "Identifica y atiende eventos que comprometan datos, confidencialidad o integridad." } },
  { id: "l5", num: "7.5", titulo: "Integridad académica y científica",
    texto: "La IA no debe afectar la honestidad académica, la justicia en la evaluación, la responsabilidad humana sobre los resultados ni la claridad sobre cómo se produjo un contenido.\n\nNo sustituye la demostración del proceso formativo, el criterio propio ni las capacidades que cada actividad busca desarrollar. En investigación se mantiene bajo transparencia metodológica, y debe poder distinguirse qué aportó la herramienta y qué correspondió al juicio humano.",
    orienta: {
      t06: "Pide distinguir qué aportó la herramienta y qué correspondió al juicio humano.",
      t13: "La IA no sustituye las capacidades que cada actividad busca desarrollar.",
      t14: "Protege el proceso formativo y el criterio propio.",
      t31: "Exige validación suficiente de los resultados de investigación." } },
  { id: "l6", num: "7.6", titulo: "Propiedad intelectual, contratación y proveedores",
    texto: "Cuando la IA intervenga en creación, investigación, innovación o servicios, debe mantenerse claridad sobre la titularidad de los productos, las condiciones de uso del contenido y los riesgos de las plataformas externas.\n\nLos resultados generados exclusivamente por IA, sin intervención creativa humana suficiente, pueden no ser reconocidos como obras protegidas. Se exige debida diligencia frente a las licencias y las responsabilidades del proveedor.",
    orienta: {
      t06: "Mantiene claridad sobre la titularidad de lo que se produce con IA.",
      t10: "Una obra protegida requiere intervención creativa humana suficiente.",
      t18: "Pide debida diligencia sobre la reutilización de contenidos y el tratamiento de la información.",
      t25: "Revisa las condiciones que imponen los proveedores de los que depende la universidad." } },
  { id: "l7", num: "7.7", titulo: "Capacidades, recursos y mejora continua",
    texto: "El uso responsable de la IA exige capacidades institucionales para comprender alcances, reconocer límites y actuar con criterio frente a los resultados. Por ello se fortalece la alfabetización crítica en IA de toda la comunidad, según cada rol.\n\nLas decisiones sobre licencias, infraestructura, capacidad computacional y soporte siguen criterios de pertinencia, uso eficiente y prioridad institucional. El marco se revisa y ajusta periódicamente.",
    orienta: {
      t02: "Pide un uso eficiente de la infraestructura y la capacidad computacional, aunque no nombra la energía.",
      t08: "Fortalece la alfabetización crítica en IA según las responsabilidades de cada rol.",
      t11: "Forma para reconocer límites y actuar con criterio frente a los resultados.",
      t16: "Lleva la alfabetización en IA a los distintos actores de la comunidad universitaria." } },
  { id: "l8", num: "7.8", titulo: "Diferenciación por función misional",
    texto: "Enseñanza-aprendizaje, investigación, innovación, extensión y gestión usan información diferente y toman decisiones de distinta naturaleza. Por eso estos lineamientos se complementan con otros particulares por función misional.\n\nEn enseñanza se concretan en criterios de aprendizaje, evaluación y diseño pedagógico; en investigación, en integridad y validación; en extensión, en responsabilidad frente a terceros; en gestión, en control humano y manejo de riesgos.",
    orienta: {
      t14: "Concreta criterios de aprendizaje, evaluación y diseño pedagógico.",
      t17: "Traduce los principios comunes en orientaciones pertinentes para cada contexto." } },
  { id: "l9", num: "7.9", titulo: "Gobernanza institucional",
    largo: "Lineamiento general de gobernanza institucional para el uso, desarrollo, gestión y apropiación crítica y responsable de la IA",
    texto: "Un modelo de gobernanza permite evitar respuestas fragmentadas o reactivas, sostener criterios comunes, coordinar responsabilidades y mantener el uso de la IA alineado con los principios éticos, las políticas institucionales y el enfoque biopsicosocial y cultural de la universidad.\n\nFacilita un ciclo de mejora continua, con una revisión ordinaria anual y revisiones extraordinarias cuando cambien la tecnología, los usos o la regulación.",
    orienta: {
      t12: "Revisa qué riesgos se han presentado e incorpora los aprendizajes.",
      t18: "Coordina responsabilidades y sostiene criterios comunes en toda la institución.",
      t32: "Evita respuestas fragmentadas ante riesgos que atraviesan varias dependencias." } },
].map((l) => ({ ...l, tipo: "lineamiento" }));
