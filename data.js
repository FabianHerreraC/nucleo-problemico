// Núcleo problémico: la IA y la universidad
// Contenido tomado del documento "Núcleo problémico: la IA y la universidad" (2026-12-09).
// tipo: nucleo | tema

window.NP_NUCLEOS = [
  // Espectro tomado del afiche de referencia (rojo → amarillo → verde → cian → azul, y gris)
  { n: 1, color: "#e8325a" },
  { n: 2, color: "#f0622d" },
  { n: 3, color: "#f39a1e" },
  { n: 4, color: "#f7c81c" },
  { n: 5, color: "#c4d630" },
  { n: 6, color: "#43b96b" },
  { n: 7, color: "#1fb3c8" },
  { n: 8, color: "#2a7ad8" },
  { n: 9, color: "#c9c9cc" },
];

// Tres grupos de dimensiones, contiguos en el anillo
window.NP_GRUPOS = [
  { id: "bio", nombre: "Bio", n: [1, 2] },
  { id: "psicosocial", nombre: "Psicosocial", n: [3, 4, 5] },
  { id: "cultural", nombre: "Cultural", n: [6, 7, 8, 9] },
];

window.NP_NODES = [
  // 1
  { id: "n1", tipo: "nucleo", n: 1, titulo: "El costo material de la IA",
    texto: "La inteligencia artificial parece inmaterial, pero depende de minerales extraídos, de centros de datos que consumen agua y energía, y de equipos que se vuelven obsoletos en pocos años. Cada modelo entrenado y cada consulta respondida dejan una huella física que presiona recursos finitos y acelera los cambios en los sistemas que regulan el clima. La universidad debe hacer visible ese costo, considerarlo al evaluar cualquier tecnología que adopte y formar profesionales que piensen la extracción, el desuso y la reutilización como parte del diseño tecnológico." },
  { id: "huella", tipo: "tema", n: 1, titulo: "Huella ecológica del cómputo",
    texto: "Entrenar y operar modelos de IA exige grandes cantidades de electricidad y de agua para refrigerar los centros de datos. Esa demanda compite con otras necesidades sociales y depende de matrices energéticas que en muchos países siguen basadas en combustibles fósiles. Medir y reducir esa huella es una tarea de investigación y una responsabilidad institucional." },
  { id: "extractivismo", tipo: "tema", n: 1, titulo: "Extractivismo tecnológico",
    texto: "El hardware de la IA requiere minerales críticos como el litio, el cobalto y las tierras raras, cuya extracción se concentra con frecuencia en territorios del Sur Global. Las cadenas de suministro trasladan el costo ambiental y social a comunidades que rara vez se benefician de la tecnología. Para una universidad latinoamericana, este tema toca de cerca su propio territorio." },
  { id: "ciclo", tipo: "tema", n: 1, titulo: "Ciclo de vida del hardware",
    texto: "Los equipos que sostienen la IA se renuevan a gran velocidad y generan residuos electrónicos difíciles de tratar. Pensar el desuso y la reutilización desde el diseño abre una línea de trabajo en economía circular aplicada a la tecnología. La propia universidad puede ensayar estas prácticas en la gestión de su infraestructura." },

  // 2
  { id: "n2", tipo: "nucleo", n: 2, titulo: "La agencia de las máquinas en el mundo físico",
    texto: "Los sistemas de IA ya actúan sobre la materia: conducen vehículos, operan robots, controlan procesos industriales y toman decisiones que afectan cuerpos y territorios. A medida que su autonomía crece, se vuelve urgente preguntar qué valor producen esas acciones, para quién y quién responde por sus consecuencias. La universidad tiene la tarea de investigar los límites de esa autonomía y de formar a quienes diseñarán, regularán y supervisarán máquinas que pasan de la información a la acción." },
  { id: "responsabilidad", tipo: "tema", n: 2, titulo: "Responsabilidad y autonomía",
    texto: "Cuando un sistema actúa por su cuenta, la cadena de responsabilidad se vuelve difusa entre quien lo diseñó, quien lo entrenó, quien lo desplegó y quien lo usa. Esta pregunta tiene dimensiones jurídicas, éticas y técnicas que ninguna disciplina resuelve sola. La universidad puede convertirla en un campo de trabajo interdisciplinario." },
  { id: "automatizacion", tipo: "tema", n: 2, titulo: "Automatización de procesos materiales",
    texto: "La robótica, la manufactura, la agricultura y la logística incorporan sistemas que deciden y ejecutan sin intervención humana directa. Esto cambia la productividad, el empleo y la relación de las personas con el trabajo físico. Comprender estas transformaciones es necesario para formar profesionales que las orienten." },
  { id: "seguridad", tipo: "tema", n: 2, titulo: "Seguridad física",
    texto: "Un error de una máquina que actúa en el mundo puede dañar cuerpos, infraestructuras y territorios. Los riesgos crecen cuando los sistemas operan en entornos abiertos e impredecibles. La formación debe incluir el diseño de mecanismos de control, supervisión y detención segura." },

  // 3
  { id: "n3", tipo: "nucleo", n: 3, titulo: "El desplazamiento de la decisión humana",
    texto: "La facilidad con que la IA entrega respuestas fluidas y verosímiles invita a aceptarlas sin examen. Esa confianza ciega lleva a la persona a ceder la decisión a la máquina y deja pasar errores que alguien atento habría previsto: datos inventados, sesgos heredados, conclusiones fuera de contexto. El riesgo crece cuando el usuario delega en la máquina incluso la tarea de dudar. La universidad debe cultivar el hábito de verificar, contrastar y asumir la última palabra frente a lo que la máquina produce." },
  { id: "sesgo", tipo: "tema", n: 3, titulo: "Sesgo de automatización",
    texto: "Las personas tienden a confiar en lo que dice un sistema automático, incluso cuando contradice su propia evidencia o experiencia. Este sesgo está documentado en campos como la aviación y la medicina, y se amplifica con sistemas que hablan con seguridad y buena redacción. Reconocerlo es el primer paso para contrarrestarlo." },
  { id: "verificacion", tipo: "tema", n: 3, titulo: "Verificación y alfabetización crítica",
    texto: "Usar bien la IA exige saber contrastar sus respuestas, detectar alucinaciones y rastrear las fuentes de lo que afirma. Estas habilidades deben enseñarse de forma explícita y transversal en todos los programas. Forman parte de una alfabetización básica para el profesional de hoy." },
  { id: "circuito", tipo: "tema", n: 3, titulo: "El humano en el circuito",
    texto: "Los procesos que integran IA pueden diseñarse para que la última decisión siga en manos de una persona. Esto implica definir en qué momentos interviene el humano, con qué información y con qué responsabilidad. La universidad puede investigar y enseñar estos diseños como parte de su formación profesional." },

  // 4
  { id: "n4", tipo: "nucleo", n: 4, titulo: "La erosión y reconfiguración de las capacidades humanas",
    texto: "Cuando una tarea se delega de forma sistemática, la habilidad que la sostenía se debilita, y en los estudiantes más jóvenes puede no llegar a formarse nunca. Al mismo tiempo, la IA exige competencias de otro nivel: formular problemas, orquestar herramientas, integrar saberes de áreas distintas y evaluar resultados. La universidad debe decidir con claridad qué habilidades humanas protege como fundamento, cuáles transforma y cuáles nuevas incorpora a sus planes de estudio." },
  { id: "descarga", tipo: "tema", n: 4, titulo: "Descarga cognitiva",
    texto: "Delegar en la máquina la memoria, la escritura o el razonamiento libera esfuerzo, pero también reduce la práctica que mantiene vivas esas capacidades. El problema aparece cuando la descarga es permanente y la persona pierde la posibilidad de hacer la tarea por sí misma. Estudiar este fenómeno permite definir cuándo delegar fortalece y cuándo empobrece." },
  { id: "noformadas", tipo: "tema", n: 4, titulo: "Habilidades que no llegan a formarse",
    texto: "Los estudiantes que aprenden con IA desde el inicio pueden saltarse etapas en las que antes se construían bases como la lectura profunda, la argumentación o el cálculo. El efecto es más grave que una pérdida, porque la capacidad nunca existió. La universidad necesita identificar esas etapas y protegerlas en su diseño curricular." },
  { id: "competencias", tipo: "tema", n: 4, titulo: "Nuevas competencias",
    texto: "Trabajar con IA exige formular bien los problemas, orquestar varias herramientas, moverse entre disciplinas y evaluar la calidad de lo producido. Estas competencias rara vez aparecen hoy en los perfiles de egreso. Incorporarlas obliga a repensar qué significa ser competente en cada profesión." },

  // 5
  { id: "n5", tipo: "nucleo", n: 5, titulo: "La crisis del modelo educativo",
    texto: "Buena parte de la educación sigue organizada alrededor de la transmisión y la reproducción de información, justo lo que la IA hace con mayor velocidad. Una educación basada en datos forma personas que acumulan respuestas; una educación centrada en la decisión forma personas capaces de juzgar, elegir, responder por lo que eligen y crear sentido. Esta dimensión conecta las dos anteriores: si la IA desplaza la decisión humana y debilita habilidades, la universidad debe rediseñar sus métodos, su evaluación y su currículo para que la decisión sea el centro de la formación." },
  { id: "evaluacion", tipo: "tema", n: 5, titulo: "Evaluación en tiempos de IA",
    texto: "Cuando una máquina puede producir el ensayo, el código o el informe, el entregable deja de probar que hubo aprendizaje. La evaluación debe desplazarse hacia el proceso, la argumentación oral, las decisiones tomadas en el camino y la capacidad de defenderlas. Este cambio afecta reglamentos, rúbricas y la cultura académica completa." },
  { id: "pedagogias", tipo: "tema", n: 5, titulo: "Pedagogías de la decisión",
    texto: "Hay métodos que obligan al estudiante a elegir entre alternativas, argumentar su elección y asumir sus consecuencias: el aprendizaje basado en problemas, los proyectos con clientes reales, los juegos de rol y los estudios de caso. Estas pedagogías ponen la decisión en el centro y usan la IA como insumo. Su adopción sistemática es una respuesta directa a las dimensiones 3 y 4." },
  { id: "profesor", tipo: "tema", n: 5, titulo: "Rol del profesor",
    texto: "Si la información está disponible al instante, el valor del profesor se traslada al diseño de experiencias de aprendizaje y al acompañamiento de las decisiones del estudiante. Esto exige formación docente, tiempo y nuevas formas de reconocer ese trabajo. La universidad debe preparar a su cuerpo profesoral para ese cambio de rol." },

  // 6
  { id: "n6", tipo: "nucleo", n: 6, titulo: "La transformación del trabajo y del conocimiento",
    texto: "Los modelos de negocio envejecen a una velocidad inédita y oficios completos cambian de forma en pocos años. El conocimiento mismo se produce, circula y adquiere valor de otra manera cuando una máquina puede sintetizarlo en segundos. La universidad, que durante siglos administró el saber, debe repensar su propio lugar: preparar egresados para trabajos que todavía no existen y gestionar el conocimiento como un sistema vivo, en diálogo permanente con la industria y la sociedad." },
  { id: "profesiones", tipo: "tema", n: 6, titulo: "Mutación de las profesiones",
    texto: "Algunos oficios desaparecen, otros se transforman y otros aparecen sin que exista todavía una formación para ellos. Las tareas rutinarias de muchas profesiones se automatizan y el valor se desplaza hacia el juicio, la relación con las personas y la integración de saberes. Leer estos cambios a tiempo es condición para que la oferta académica siga siendo pertinente." },
  { id: "pertinencia", tipo: "tema", n: 6, titulo: "Pertinencia de los programas",
    texto: "Los ciclos tradicionales de reforma curricular, que pueden tardar años, quedan atrás frente a la velocidad del cambio tecnológico. La universidad necesita mecanismos de actualización más cortos, formatos flexibles y una articulación real con la industria. Esto incluye repensar la relación entre pregrado, posgrado y educación continua." },
  { id: "propiedad", tipo: "tema", n: 6, titulo: "Producción y propiedad del conocimiento",
    texto: "La investigación asistida por IA cambia la forma de producir conocimiento y plantea preguntas sobre autoría, originalidad y propiedad intelectual. Al mismo tiempo, el saber institucional acumulado en documentos, clases y proyectos puede gestionarse con nuevas herramientas. La universidad debe definir reglas claras y aprovechar ese patrimonio como un activo propio." },

  // 7
  { id: "n7", tipo: "nucleo", n: 7, titulo: "La pérdida de sentido y de contexto en lo humano",
    texto: "La IA produce imágenes, textos y música sin experiencia vital detrás, y una parte creciente de la comunicación ocurre entre personas y máquinas. Sus productos circulan separados del contexto cultural, histórico y personal que les daría significado. El resultado es una incertidumbre sobre lo que define las realidades humanas: la autoría, la intención, el vínculo. La universidad, y en particular las artes y las humanidades, debe sostener la pregunta por el sentido y defender el contexto como condición de toda creación." },
  { id: "autoria", tipo: "tema", n: 7, titulo: "Autoría y creación",
    texto: "Cuando una máquina genera la obra, la pregunta por quién crea y qué significa crear se vuelve central. La creación humana se reconoce cada vez más en la intención, la selección y la experiencia que la sostienen. Las facultades de creación tienen aquí un campo propio de reflexión y de práctica." },
  { id: "comunicacion", tipo: "tema", n: 7, titulo: "Comunicación humano-máquina",
    texto: "Las personas conversan, aprenden y buscan compañía en agentes conversacionales que simulan comprensión y afecto. Esta mediación transforma los vínculos, la manera de pedir ayuda y la experiencia de ser escuchado. Comprender sus efectos es necesario para diseñar estas interacciones con responsabilidad." },
  { id: "descontexto", tipo: "tema", n: 7, titulo: "Descontextualización cultural",
    texto: "Los modelos aprenden de datos dominados por ciertas lenguas, estéticas y visiones del mundo, y tienden a homogeneizar lo que producen. Las identidades locales, los saberes situados y las formas propias de narrar quedan subrepresentados. La universidad puede producir datos, obras y modelos que devuelvan el contexto a la creación." },

  // 8
  { id: "n8", tipo: "nucleo", n: 8, titulo: "Gobernanza, equidad y soberanía",
    texto: "El acceso a la IA se concentra en pocos países y empresas, y su aplicación reproduce las desigualdades existentes entre regiones, instituciones y personas. A esto se suma la fragilidad de la información, cuya seguridad compromete al sistema social completo, y la falta de reglas claras sobre quién gobierna los datos y los productos de IA. La universidad debe producir conocimiento propio, formular políticas institucionales y formar ciudadanos capaces de exigir soberanía sobre la información de su comunidad." },
  { id: "brechas", tipo: "tema", n: 8, titulo: "Brechas de acceso",
    texto: "La capacidad de usar y aprovechar la IA depende de conectividad, equipos, idioma, formación y recursos económicos. Estas condiciones se distribuyen de forma desigual entre regiones, instituciones y personas, y la IA tiende a ampliar las distancias existentes. La universidad puede medir estas brechas y diseñar estrategias para reducirlas dentro y fuera de sus aulas." },
  { id: "soberania", tipo: "tema", n: 8, titulo: "Soberanía de datos",
    texto: "Los datos que produce una comunidad alimentan sistemas que pertenecen a otros y generan valor lejos de su origen. Decidir quién posee, controla y se beneficia de esa información es una cuestión política y económica de primer orden. La universidad puede liderar la discusión y ensayar modelos propios de custodia de datos." },
  { id: "politicas", tipo: "tema", n: 8, titulo: "Políticas institucionales",
    texto: "Toda institución que adopta IA necesita lineamientos de uso, reglas de privacidad, protocolos de seguridad de la información y criterios de compra y contratación. Estas políticas deben dialogar con los marcos regulatorios nacionales e internacionales que están en construcción. Formularlas con participación de la comunidad académica es también un ejercicio formativo." },

  // 9
  { id: "n9", tipo: "nucleo", n: 9, titulo: "El horizonte del conocimiento más allá de lo humano",
    texto: "La IA empieza a abrir campos de conocimiento que solo las máquinas pueden entender y desarrollar. Sistemas capaces de mejorarse a sí mismos avanzan a un ritmo que ninguna comunidad humana puede seguir, y producen resultados que funcionan sin que nadie sepa explicar por qué. Llevado al extremo, este proceso deja al humano fuera de territorios enteros del saber, sin capacidad de recorrerlos y ni siquiera de saber que existen. La universidad, cuya razón de ser es la comprensión, enfrenta aquí la pregunta por su propio límite: qué significa formar, investigar y decidir cuando una parte del conocimiento ya no cabe en la mente humana." },
  { id: "recursion", tipo: "tema", n: 9, titulo: "Recursión y automejora",
    texto: "Los sistemas de IA ya participan en el diseño, el entrenamiento y la corrección de otros sistemas. Cada ciclo puede acelerar el siguiente, y el desarrollo tecnológico se desprende del ritmo de la investigación humana. Comprender esta dinámica es necesario para anticipar sus efectos y para pensar dónde puede intervenir todavía una persona." },
  { id: "agi", tipo: "tema", n: 9, titulo: "AGI y singularidad",
    texto: "La inteligencia artificial general plantea la posibilidad de un sistema que iguale o supere a la inteligencia humana en todos los dominios. La singularidad nombra el umbral a partir del cual el cambio tecnológico se vuelve imprevisible para quienes lo viven. La universidad debe estudiar estos escenarios con rigor, separar la especulación de la evidencia y preguntarse por el lugar del humano después de ese umbral." },
  { id: "opacidad", tipo: "tema", n: 9, titulo: "Opacidad epistémica",
    texto: "Ya existen resultados que funcionan sin que nadie pueda explicarlos del todo: la jugada 37 de AlphaGo, las estructuras de proteínas predichas por AlphaFold o demostraciones matemáticas que ningún humano verifica completas. A medida que estos casos se multiplican, el conocimiento se separa de la comprensión. El riesgo final es que el humano pierda incluso la capacidad de saber qué es lo que no sabe." },
];

// Conexiones. "estructura" = núcleo → tema; "anillo" = núcleos vecinos en el círculo;
// "cruce" = relación entre temas de núcleos distintos. "por" explica la relación.
window.NP_LINKS = (function () {
  const L = [];
  const est = (s, t) => L.push({ source: s, target: t, tipo: "estructura" });
  const cruce = (s, t, por) => L.push({ source: s, target: t, tipo: "cruce", por });

  // Estructura: núcleo → temas
  const temas = {
    n1: ["huella", "extractivismo", "ciclo"],
    n2: ["responsabilidad", "automatizacion", "seguridad"],
    n3: ["sesgo", "verificacion", "circuito"],
    n4: ["descarga", "noformadas", "competencias"],
    n5: ["evaluacion", "pedagogias", "profesor"],
    n6: ["profesiones", "pertinencia", "propiedad"],
    n7: ["autoria", "comunicacion", "descontexto"],
    n8: ["brechas", "soberania", "politicas"],
    n9: ["recursion", "agi", "opacidad"],
  };
  for (const n in temas) temas[n].forEach((t) => est(n, t));

  // Anillo: cada núcleo con el siguiente
  for (let i = 1; i <= 9; i++) L.push({ source: "n" + i, target: "n" + ((i % 9) + 1), tipo: "anillo" });

  // Relaciones explícitas del documento
  cruce("n5", "n3", "La dimensión 5 conecta las dos anteriores: si la IA desplaza la decisión, la formación debe ponerla en el centro.");
  cruce("n5", "n4", "Si la IA debilita habilidades, la universidad debe rediseñar métodos, evaluación y currículo.");
  cruce("pedagogias", "n3", "Las pedagogías de la decisión son una respuesta directa al desplazamiento de la decisión.");
  cruce("pedagogias", "n4", "Las pedagogías de la decisión protegen y ejercitan las capacidades que la delegación erosiona.");

  // Cruces entre temas
  cruce("extractivismo", "brechas", "El costo de la extracción recae en el Sur Global, que también tiene menos acceso a la IA.");
  cruce("extractivismo", "soberania", "Minerales y datos: dos recursos que salen del territorio y generan valor lejos de su origen.");
  cruce("huella", "politicas", "Los criterios de compra y adopción de tecnología deben incluir su huella ambiental.");
  cruce("ciclo", "automatizacion", "Las máquinas que automatizan procesos materiales también se vuelven residuo.");
  cruce("responsabilidad", "circuito", "Mantener a una persona en el circuito es una forma de que alguien responda por la acción.");
  cruce("responsabilidad", "politicas", "Las políticas institucionales definen quién responde cuando un sistema actúa.");
  cruce("seguridad", "agi", "Los mecanismos de control y detención segura se vuelven críticos frente a sistemas más generales.");
  cruce("automatizacion", "profesiones", "La automatización de tareas físicas y rutinarias transforma los oficios.");
  cruce("sesgo", "comunicacion", "Los agentes que hablan con seguridad y simulan comprensión amplifican la confianza ciega.");
  cruce("sesgo", "descarga", "Confiar sin examen y delegar sin practicar son dos caras de la misma cesión.");
  cruce("verificacion", "opacidad", "Verificar supone poder rastrear; la opacidad epistémica pone en duda esa posibilidad.");
  cruce("verificacion", "competencias", "Evaluar la calidad de lo producido es una de las nuevas competencias.");
  cruce("circuito", "recursion", "Cuando los sistemas se mejoran entre sí, hay que pensar dónde puede intervenir todavía una persona.");
  cruce("descarga", "noformadas", "La descarga permanente en los adultos se vuelve, en los jóvenes, una habilidad que nunca existió.");
  cruce("noformadas", "evaluacion", "Si el entregable no prueba aprendizaje, las etapas formativas pueden saltarse sin que nadie lo note.");
  cruce("competencias", "pertinencia", "Las nuevas competencias aún no están en los perfiles de egreso; actualizarlos exige ciclos más cortos.");
  cruce("competencias", "profesiones", "El valor se desplaza al juicio y la integración de saberes, el núcleo de las nuevas competencias.");
  cruce("profesor", "pedagogias", "El profesor pasa a diseñar experiencias y acompañar las decisiones del estudiante.");
  cruce("evaluacion", "autoria", "Si la máquina produce el texto, la pregunta por quién lo hizo atraviesa la evaluación y la creación.");
  cruce("propiedad", "autoria", "Autoría, originalidad y propiedad intelectual se replantean en la investigación y en el arte.");
  cruce("propiedad", "soberania", "El saber institucional es un activo propio que la universidad debe custodiar.");
  cruce("descontexto", "soberania", "Producir datos propios devuelve el contexto local a los modelos.");
  cruce("descontexto", "brechas", "El idioma y la cultura subrepresentados son también una brecha de acceso.");
  cruce("recursion", "opacidad", "Sistemas que se diseñan entre sí producen resultados que nadie puede explicar del todo.");
  cruce("agi", "recursion", "La automejora acelerada es el camino que lleva al umbral de la singularidad.");
  cruce("opacidad", "noformadas", "En los dos casos el humano no sabe lo que le falta: una habilidad o un saber.");

  return L;
})();
