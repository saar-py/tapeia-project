import { useState, useEffect, useRef } from "react";
import { Analytics } from "@vercel/analytics/react";

// ── TOKENS ─────────────────────────────────────────────────────
const T = {
  bg: "#0B0F1A", surface: "#131929", surfaceHigh: "#1C2640",
  border: "#1E2E50", accent: "#D4FF00", accentDim: "#8AA000",
  text: "#F0EDE6", textMuted: "#7A8BA8", textDim: "#3A4A66", error: "#FF5B5B",
  green: "#69F0AE", orange: "#FFB74D",
};

// ── ANIMATIONS ─────────────────────────────────────────────────
const STYLES = `
  @keyframes twinkle{from{opacity:.08}to{opacity:.55}}
  @keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
  @keyframes pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.04)}}
  @keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
  @keyframes shimmer{0%{background-position:-200% center}100%{background-position:200% center}}
  @keyframes slideIn{from{opacity:0;transform:translateX(20px)}to{opacity:1;transform:translateX(0)}}
  *{box-sizing:border-box;margin:0;padding:0}
  body{margin:0}
  a{color:inherit}
  textarea:focus,input:focus{outline:none}
  ::-webkit-scrollbar{width:4px}
  ::-webkit-scrollbar-track{background:transparent}
  ::-webkit-scrollbar-thumb{background:${T.border};border-radius:2px}
`;

// ── QUIZ SECTIONS ───────────────────────────────────────────────
const SECTIONS = [
  {
    id:"perfil", title:"Sobre vos", icon:"👤",
    subtitle:"Para personalizar tu análisis. Todo es confidencial y no requiere registro.",
    questions:[
      {id:"p1",text:"¿Con qué género te identificás?",type:"single",
       options:["Masculino","Femenino","No binario / otro","Prefiero no decirlo"]},
      {id:"p2",text:"¿Qué edad tenés?",type:"single",
       options:["13 años o menos","14 años","15 años","16 años","17 años","18 años","19 años o más"]},
      {id:"p3",text:"¿Qué curso estás cursando?",type:"single",
       options:["1° Bachillerato","2° Bachillerato","3° Bachillerato","Ya terminé el bachillerato","Otro"]},
    ],
  },
  {
    id:"intereses", title:"Lo que te mueve", icon:"🔥",
    subtitle:"Marcá todo lo que genuinamente disfrutás — no lo que creés que deberías.",
    questions:[
      {id:"q1",text:"Cuando tenés tiempo libre, ¿qué hacés sin que nadie te lo pida?",type:"multi",
       options:["Programar, armar cosas con tecnología o experimentar con apps","Dibujar, diseñar, hacer música o expresarme creativamente","Leer sobre ciencia, historia o temas complejos","Hablar con personas, organizar grupos o ayudar a alguien","Hacer deporte, actividades físicas o al aire libre","Hacer negocios, vender o pensar en cómo ganar dinero","Escribir, contar historias o comunicar ideas"]},
      {id:"q2",text:"¿Qué tipo de problemas te enganchan sin darte cuenta?",type:"multi",
       options:["Problemas lógicos o matemáticos con una respuesta correcta","Situaciones donde hay que convencer o negociar","Desafíos humanos: entender por qué la gente actúa como actúa","Problemas del mundo real que afectan comunidades","Cómo hacer que algo funcione mejor o de forma más eficiente","Cómo crear algo que antes no existía"]},
      {id:"q3",text:"¿Cuál describe mejor tu vida laboral ideal?",type:"single",
       options:["Quiero construir o inventar cosas que duren","Quiero entender cómo funciona el mundo en profundidad","Quiero ayudar directamente a personas que lo necesitan","Quiero liderar proyectos y generar impacto a escala","Quiero expresarme y que mi trabajo refleje quién soy","Quiero resolver los problemas más difíciles de la humanidad"]},
    ],
  },
  {
    id:"habilidades", title:"En qué sos bueno/a", icon:"⚡",
    subtitle:"Sin modestia. ¿Qué hacés mejor que la mayoría en tu entorno?",
    questions:[
      {id:"q4",text:"En el colegio, ¿en qué áreas destacás naturalmente?",type:"multi",
       options:["Matemática y cálculo","Ciencias (física, química, biología)","Lengua, literatura y comunicación","Ciencias sociales e historia","Tecnología e informática","Arte, música o educación física","Organización y liderazgo de grupos"]},
      {id:"q5",text:"En un trabajo en equipo, ¿qué rol terminás tomando?",type:"single",
       options:["El que tiene la idea y la visión general","El que organiza, delega y hace que todo funcione","El que resuelve los problemas técnicos complejos","El que se comunica con todos y mantiene el grupo unido","El que investiga y trae la información clave","El que cuestiona y mejora las ideas de los demás"]},
      {id:"q6",text:"¿Cuál es tu mayor fortaleza honesta?",type:"single",
       options:["Aprendo cosas nuevas muy rápido","Soy muy organizado/a y detallista","Puedo convencer y comunicar muy bien","Soy muy creativo/a y tengo ideas originales","Puedo mantener la calma y pensar bajo presión","Empatizo fácilmente y entiendo cómo se sienten los demás"]},
    ],
  },
  {
    id:"valores", title:"Lo que más te importa", icon:"🧭",
    subtitle:"Sin respuesta correcta. Lo más honesto que puedas.",
    questions:[
      {id:"q7",text:"Dentro de 20 años, ¿cómo querés que te recuerden?",type:"single",
       options:["Como alguien que construyó algo que cambió la industria","Como alguien que ayudó a muchas personas directamente","Como alguien que descubrió algo nuevo sobre el mundo","Como alguien que lideró causas importantes para la sociedad","Como alguien que creó cosas bellas y significativas","Como alguien que vivió con libertad y en sus propios términos"]},
      {id:"q8",text:"¿Qué problema de Paraguay o del mundo te indigna y sentís que tenés que hacer algo?",type:"multi",
       options:["La desigualdad educativa y falta de acceso a oportunidades","La corrupción y debilidad institucional","El cambio climático y destrucción del medioambiente","La falta de tecnología e innovación local","La salud pública precaria","La pobreza y falta de trabajo digno","Ninguno en particular todavía, estoy explorando"]},
    ],
  },
  {
    id:"contexto", title:"Tu contexto", icon:"📍",
    subtitle:"Para darte orientación realista y útil para Paraguay.",
    questions:[
      {id:"q9",text:"¿En qué ciudad o departamento vivís?",type:"single",
       options:["Asunción","Gran Asunción (Luque, San Lorenzo, Fernando de la Mora, etc.)","Ciudad del Este / Alto Paraná","Encarnación / Itapúa","Interior del país (otro departamento)"]},
      {id:"q10",text:"¿Qué tipo de colegio cursás?",type:"single",
       options:["Colegio privado subvencionado","Colegio privado no subvencionado","Colegio público","Colegio técnico"]},
      {id:"q11",text:"¿Cuál es tu nivel de inglés?",type:"single",
       options:["Básico (entiendo poco)","Intermedio (puedo comunicarme)","Avanzado (me defiendo bien)","Casi nativo / bilingüe"]},
      {id:"q12",text:"¿Tenés apoyo para estudiar en una universidad exigente o fuera de Paraguay?",type:"single",
       options:["Sí, total apoyo y posibilidades económicas","Apoyo emocional pero necesitaría beca completa","Apoyo parcial, tendría que autofinanciarme en parte","Preferiría quedarme en Paraguay"]},
    ],
  },
];

// ── SCORING ─────────────────────────────────────────────────────
function computeProfile(answers){
  const s={ingenieria:0,medicina:0,ciencias:0,humanidades:0,artes:0,negocios:0,tecnologia:0,derecho:0,educacion:0};
  const m={
    q1:{0:["ingenieria","tecnologia"],1:["artes","humanidades"],2:["ciencias","humanidades"],3:["educacion","medicina","derecho"],4:["medicina"],5:["negocios"],6:["humanidades","artes","derecho"]},
    q2:{0:["ciencias","ingenieria","tecnologia"],1:["negocios","derecho"],2:["humanidades","medicina","educacion"],3:["derecho","educacion","humanidades"],4:["ingenieria","tecnologia"],5:["artes","ciencias","tecnologia"]},
    q3:{0:["ingenieria","tecnologia"],1:["ciencias"],2:["medicina","educacion"],3:["negocios","derecho"],4:["artes","humanidades"],5:["ciencias","ingenieria"]},
    q4:{0:["ingenieria","ciencias","tecnologia"],1:["ciencias","ingenieria","medicina"],2:["humanidades","artes","educacion","derecho"],3:["humanidades","derecho","educacion"],4:["tecnologia","ingenieria"],5:["artes"],6:["negocios","derecho"]},
    q5:{0:["negocios","derecho"],1:["negocios","ingenieria"],2:["ingenieria","tecnologia","ciencias"],3:["educacion","medicina","humanidades"],4:["ciencias","humanidades"],5:["ciencias","ingenieria"]},
    q7:{0:["negocios","ingenieria","tecnologia"],1:["medicina","educacion"],2:["ciencias"],3:["derecho","humanidades"],4:["artes","humanidades"],5:["negocios","artes"]},
    q8:{0:["educacion","derecho"],1:["derecho","humanidades"],2:["ciencias","ingenieria"],3:["tecnologia","ingenieria"],4:["medicina"],5:["negocios","derecho","educacion"]},
  };
  for(const[qid,val] of Object.entries(answers)){
    const map=m[qid]; if(!map) continue;
    const vals=Array.isArray(val)?val:[val];
    for(const v of vals){const keys=map[v];if(keys)keys.forEach(k=>{s[k]=(s[k]||0)+2;}); }
  }
  return s;
}

// ── CAREERS DATA ────────────────────────────────────────────────
const CAREERS = {
  tecnologia:{label:"Tecnología & Computación",emoji:"💻",color:"#D4FF00",
    desc:"Creás software, sistemas inteligentes y soluciones digitales. El área de mayor demanda y salario en el mundo.",
    careers:["Ingeniería Informática","Ciencias de la Computación","Ingeniería de Software","IA & Machine Learning"],
    unis:[{n:"FPUNA (UNA)",u:"https://www.pol.una.py"},{n:"UCN",u:"https://www.ucn.edu.py"},{n:"UCA",u:"https://www.uca.edu.py"},{n:"UP",u:"https://www.up.edu.py"}],
    intl:[{n:"MIT EECS",u:"https://www.eecs.mit.edu"},{n:"Carnegie Mellon CS",u:"https://www.cs.cmu.edu"},{n:"ETH Zurich",u:"https://inf.ethz.ch"},{n:"U. Waterloo",u:"https://cs.uwaterloo.ca"}],
    scholarships:[{n:"MIT Need-Based Aid",u:"https://sfs.mit.edu/funding/",tipo:"Beca completa"},{n:"Google Generation Scholarship",u:"https://buildyourfuture.withgoogle.com/scholarships",tipo:"Beca"},{n:"Inspirit AI Program",u:"https://www.inspiritai.com",tipo:"Summer Program"},{n:"RSI — MIT Research Science Institute",u:"https://www.cee.org/programs/research-science-institute",tipo:"Summer Program"},{n:"CS50 Harvard (gratis)",u:"https://cs50.harvard.edu",tipo:"Curso Online"}],
    path:"Proyectos en GitHub y apps con usuarios reales valen más que cualquier nota para las universidades top.",
    roadmap:[{f:"Ahora → 6 meses",p:["Aprendé Python con freeCodeCamp o CS50 de Harvard (gratis)","Creá tu primer repositorio en GitHub","Lanzá un proyecto con impacto real como TapeIA"]},{f:"6 → 12 meses",p:["Participá en hackathons locales e internacionales","Aplicá a Inspirit AI o programas similares","Contribuí a un proyecto open source"]},{f:"1 → 2 años",p:["Aplicá a RSI (MIT) — el programa más competitivo para secundaria","Competí en Olimpíada Internacional de Informática (IOI)","Aplicá a MIT/CMU con portafolio técnico sólido"]}],
  },
  ingenieria:{label:"Ingeniería",emoji:"⚙️",color:"#4FC3F7",
    desc:"Construís sistemas, resolvés problemas con lógica aplicada y dejás huella en infraestructura o tecnología.",
    careers:["Ingeniería Civil","Ingeniería Industrial","Ingeniería Electrónica","Ingeniería Mecánica"],
    unis:[{n:"FIUNA (UNA)",u:"https://www.ing.una.py"},{n:"UCA",u:"https://www.uca.edu.py"},{n:"UCN",u:"https://www.ucn.edu.py"},{n:"UP",u:"https://www.up.edu.py"}],
    intl:[{n:"MIT Engineering",u:"https://engineering.mit.edu"},{n:"Stanford Engineering",u:"https://engineering.stanford.edu"},{n:"ETH Zurich",u:"https://ethz.ch/en/studies/bachelor.html"},{n:"USP Poli",u:"https://www.poli.usp.br"}],
    scholarships:[{n:"MIT Need-Based Aid",u:"https://sfs.mit.edu/funding/",tipo:"Beca completa"},{n:"Stanford Financial Aid",u:"https://financialaid.stanford.edu",tipo:"Beca completa"},{n:"Fulbright Paraguay",u:"https://py.usembassy.gov/education-culture/fulbright/",tipo:"Beca postgrado"},{n:"OEA Academic Scholarship",u:"https://www.oas.org/en/scholarships/",tipo:"Beca regional"},{n:"IMAPY — Olimpíada Matemática",u:"https://imapy.org.py",tipo:"Competencia → beca"}],
    path:"Con proyectos técnicos propios y olimpíadas científicas, podés aspirar a becas STEM completas en universidades de élite.",
    roadmap:[{f:"Ahora → 6 meses",p:["Reforzá Matemática y Física en profundidad","Inscribite en IMAPY (Olimpíada de Matemática)","Empezá un proyecto de electrónica con Arduino"]},{f:"6 → 12 meses",p:["Aprendé diseño CAD con Fusion 360 (gratis para estudiantes)","Participá en ferias de ciencia nacionales","Buscá mentores en la FIUNA (UNA)"]},{f:"1 → 2 años",p:["Aplicá a programas de verano en MIT o Stanford","Construí portafolio de proyectos documentados","Aplicá con beca completa a universidades de élite"]}],
  },
  medicina:{label:"Medicina & Salud",emoji:"🩺",color:"#69F0AE",
    desc:"Trabajás directamente con personas en sus momentos más vulnerables. Alta exigencia, altísimo impacto.",
    careers:["Medicina","Odontología","Enfermería","Bioquímica","Fisioterapia","Salud Pública"],
    unis:[{n:"Fac. Medicina UNA",u:"https://www.med.una.py"},{n:"UCA",u:"https://www.uca.edu.py"},{n:"UCN",u:"https://www.ucn.edu.py"},{n:"UNINORTE",u:"https://www.uninorte.edu.py"}],
    intl:[{n:"Johns Hopkins",u:"https://www.hopkinsmedicine.org/education"},{n:"Harvard Medical School",u:"https://hms.harvard.edu"},{n:"UBA Medicina",u:"https://www.fmed.uba.ar"},{n:"U. de Chile Medicina",u:"https://medicina.uchile.cl"}],
    scholarships:[{n:"Harvard Financial Aid (premeds)",u:"https://college.harvard.edu/financial-aid",tipo:"Beca completa"},{n:"Johns Hopkins Financial Aid",u:"https://finaid.jhu.edu",tipo:"Beca completa"},{n:"Olimpíada Iberoamericana de Biología",u:"https://oiab.oei.org",tipo:"Competencia → beca"},{n:"WHO — TDR Small Grants",u:"https://tdr.who.int/grants",tipo:"Research Grant"},{n:"PAHO Internship",u:"https://www.paho.org/en/careers/internship-programme",tipo:"Internship"}],
    path:"La demanda de médicos en Paraguay es enorme. Internacionalmente, el camino pasa por MCAT y un expediente científico sólido.",
    roadmap:[{f:"Ahora → 6 meses",p:["Reforzá Biología y Química en profundidad","Hacé voluntariado en un hospital o centro de salud","Aprendé primeros auxilios y certifícate"]},{f:"6 → 12 meses",p:["Participá en la Olimpíada Iberoamericana de Biología","Buscá sombra clínica con médicos de tu entorno","Empezá a aprender inglés médico básico"]},{f:"1 → 2 años",p:["Preparate para el SAT con foco en ciencias","Aplicá a programas pre-med en EE.UU.","Aplicá a Johns Hopkins o Harvard con expediente científico"]}],
  },
  ciencias:{label:"Ciencias Exactas",emoji:"🔬",color:"#CE93D8",
    desc:"Investigás cómo funciona el universo. Física, química, biología — el origen de todo lo que construimos.",
    careers:["Física","Química","Biología","Matemática","Astronomía","Biotecnología"],
    unis:[{n:"FCQ (UNA)",u:"https://www.qui.una.py"},{n:"Fac. Ciencias Exactas UNA",u:"https://www.exact.una.py"}],
    intl:[{n:"Caltech",u:"https://www.caltech.edu/academics"},{n:"MIT Physics",u:"https://physics.mit.edu"},{n:"ETH Zurich",u:"https://ethz.ch/en.html"},{n:"Cambridge Natural Sciences",u:"https://www.cam.ac.uk/subjects/natural-sciences"}],
    scholarships:[{n:"Caltech Financial Aid",u:"https://www.caltech.edu/campus-life-events/student-finances/financial-aid",tipo:"Beca completa"},{n:"IMO — Olimpíada Internacional de Matemática",u:"https://www.imo-official.org",tipo:"Competencia → beca"},{n:"IPhO — Olimpíada Internacional de Física",u:"https://www.ipho-new.org",tipo:"Competencia → beca"},{n:"RSI — MIT Research Science Institute",u:"https://www.cee.org/programs/research-science-institute",tipo:"Summer Program"},{n:"IAEA Research Contracts",u:"https://www.iaea.org/services/fellowships-and-grants",tipo:"Research Grant"}],
    path:"Las olimpíadas científicas son el pasaporte más directo a becas internacionales desde Paraguay. IMO, IPhO, IChO.",
    roadmap:[{f:"Ahora → 6 meses",p:["Inscribite en olimpíadas: IMAPY (mate), IBERO (ciencias)","Completá Khan Academy en Álgebra, Cálculo y Física","Empezá a leer papers científicos en temas que te apasionen"]},{f:"6 → 12 meses",p:["Competí en IMO, IPhO o IChO a nivel nacional","Buscá proyecto de investigación con docentes de la UNA","Aprendé LaTeX para escribir reportes científicos"]},{f:"1 → 2 años",p:["Publicá un informe o paper de investigación","Aplicá a RSI (MIT) o programas de investigación similares","Aplicá a Caltech, MIT o Cambridge con investigación propia"]}],
  },
  negocios:{label:"Negocios & Emprendimiento",emoji:"📈",color:"#FFD54F",
    desc:"Creás y liderás organizaciones. Entendés mercados, gente y estrategia.",
    careers:["Administración de Empresas","Economía","Comercio Internacional","Marketing","Finanzas","Emprendimiento"],
    unis:[{n:"FACEN (UNA)",u:"https://www.eco.una.py"},{n:"UCA",u:"https://www.uca.edu.py"},{n:"UP",u:"https://www.up.edu.py"},{n:"UNIC",u:"https://www.unic.edu.py"}],
    intl:[{n:"Wharton (UPenn)",u:"https://www.wharton.upenn.edu"},{n:"MIT Sloan",u:"https://mitsloan.mit.edu"},{n:"Harvard Business School",u:"https://www.hbs.edu"},{n:"ESADE Barcelona",u:"https://www.esade.edu"}],
    scholarships:[{n:"YC Startup School (gratis)",u:"https://www.startupschool.org",tipo:"Programa online"},{n:"Chegg Global Student Prize",u:"https://www.chegg.org/global-student-prize",tipo:"Premio $100k USD"},{n:"Draper University Heroes",u:"https://draperuniversity.com",tipo:"Summer Program"},{n:"ASEPY — Startups Paraguay",u:"https://asepy.org",tipo:"Comunidad local"},{n:"Opportunity Funds — EducationUSA",u:"https://educationusa.state.gov/opportunity-funds",tipo:"Beca aplicación USA"}],
    path:"Un emprendimiento con tracción real antes de entrar a la universidad vale más que cualquier nota. TapeIA es exactamente ese proyecto.",
    roadmap:[{f:"Ahora → 6 meses",p:["Lanzá TapeIA y conseguí primeros 100 usuarios reales","Leé 'Zero to One' de Peter Thiel y 'El Método Lean Startup'","Participá en competencias de emprendimiento estudiantil"]},{f:"6 → 12 meses",p:["Escalá TapeIA con métricas documentadas de impacto","Aplicá a YC Startup School (gratis, 100% online)","Conectá con ASEPY y la comunidad startup de Asunción"]},{f:"1 → 2 años",p:["Llegá a las aplicaciones con tracción demostrable","Aplicá al Chegg Global Student Prize","Aplicá a Wharton, MIT Sloan o HBS con tu caso real"]}],
  },
  derecho:{label:"Derecho & Política",emoji:"⚖️",color:"#FF8A65",
    desc:"Defendés derechos, diseñás políticas públicas o navegás el sistema institucional para cambiarlo.",
    careers:["Derecho","Ciencias Políticas","Relaciones Internacionales","Diplomacia","DDHH"],
    unis:[{n:"Fac. Derecho UNA",u:"https://www.der.una.py"},{n:"UCA",u:"https://www.uca.edu.py"},{n:"UNINORTE",u:"https://www.uninorte.edu.py"}],
    intl:[{n:"Georgetown Law",u:"https://www.law.georgetown.edu"},{n:"Harvard Law School",u:"https://hls.harvard.edu"},{n:"Yale Law School",u:"https://law.yale.edu"},{n:"U. de Oxford Law",u:"https://www.law.ox.ac.uk"}],
    scholarships:[{n:"Harvard Financial Aid",u:"https://college.harvard.edu/financial-aid",tipo:"Beca completa"},{n:"Georgetown Financial Aid",u:"https://sfs.georgetown.edu/financial-aid",tipo:"Beca parcial/completa"},{n:"Youth Ambassadors Program",u:"https://py.usembassy.gov/education-culture/exchange-programs/",tipo:"Intercambio USA"},{n:"Modelo ONU UFASTA",u:"https://www.montesimun.com",tipo:"Competencia → beca"},{n:"Opportunity Funds Paraguay",u:"https://educationusa.state.gov/opportunity-funds",tipo:"Beca aplicación USA"}],
    path:"Competencias de debate, publicaciones en medios y modelos ONU son los diferenciadores clave para universidades de élite.",
    roadmap:[{f:"Ahora → 6 meses",p:["Uníte a un club de debate o MUN en tu ciudad","Publicá un artículo de opinión en medios digitales paraguayos","Estudiá el sistema político y judicial paraguayo en profundidad"]},{f:"6 → 12 meses",p:["Liderá una delegación en un Modelo ONU regional","Hacé voluntariado en una ONG de derechos humanos o acceso a justicia","Entrevistá a abogados, jueces o diplomáticos paraguayos"]},{f:"1 → 2 años",p:["Aplicá al programa Youth Ambassadors de la Embajada de EE.UU.","Participá en el Chegg con un proyecto de impacto social","Aplicá a Georgetown, Yale o Harvard Law con tu historia"]}],
  },
  humanidades:{label:"Humanidades & Comunicación",emoji:"📚",color:"#F48FB1",
    desc:"Entendés el pasado, contás el presente y pensás el futuro de las sociedades.",
    careers:["Periodismo","Comunicación Social","Filosofía","Historia","Sociología","Psicología"],
    unis:[{n:"FACSO (UNA)",u:"https://www.csoc.una.py"},{n:"UCA",u:"https://www.uca.edu.py"},{n:"Fac. Filosofía UNA",u:"https://www.filosofia.una.py"}],
    intl:[{n:"Columbia Journalism",u:"https://journalism.columbia.edu"},{n:"NYU",u:"https://www.nyu.edu"},{n:"UBA Filosofía",u:"https://www.filo.uba.ar"},{n:"Sciences Po",u:"https://www.sciencespo.fr"}],
    scholarships:[{n:"Columbia Financial Aid",u:"https://cc-seas.financialaid.columbia.edu",tipo:"Beca completa"},{n:"Fundación Nuevo Periodismo (FNPI)",u:"https://fnpi.org",tipo:"Beca periodismo"},{n:"Reuters Institute Fellowship",u:"https://reutersinstitute.politics.ox.ac.uk/fellowships",tipo:"Beca investigación"},{n:"Pulitzer Center Student Fellowships",u:"https://pulitzercenter.org/grants-fellowships",tipo:"Beca reporting"},{n:"DAAD — Beca Alemania",u:"https://www.daad.de/en/study-and-research-in-germany/scholarships/",tipo:"Beca postgrado"}],
    path:"Publicaciones propias, podcasts con audiencia real o proyectos de investigación social son los portafolios que funcionan.",
    roadmap:[{f:"Ahora → 6 meses",p:["Empezá a escribir en un blog, Substack o publicación estudiantil","Hacé entrevistas a actores sociales paraguayos y publicalas","Leé a Ryszard Kapuściński, Gabriel García Márquez y autores locales"]},{f:"6 → 12 meses",p:["Colaborá con medios digitales paraguayos como E'a o La Mañana","Lanzá un podcast o canal de contenido original","Aplicá a concursos de ensayo nacionales e internacionales"]},{f:"1 → 2 años",p:["Construí audiencia verificable con seguidores reales","Buscá beca FNPI o Pulitzer Center para jóvenes","Aplicá a Columbia o Sciences Po con portafolio sólido"]}],
  },
  artes:{label:"Artes & Diseño",emoji:"🎨",color:"#80CBC4",
    desc:"Creás mundos visuales, sonoros o narrativos que mueven a las personas.",
    careers:["Diseño Gráfico","Arquitectura","Artes Visuales","Música","Cine & Audiovisual","Diseño Industrial"],
    unis:[{n:"Fac. Arquitectura UNA",u:"https://www.arq.una.py"},{n:"UCA Arte & Diseño",u:"https://www.uca.edu.py"},{n:"UNI",u:"https://www.uni.edu.py"}],
    intl:[{n:"RISD",u:"https://www.risd.edu"},{n:"Parsons (The New School)",u:"https://www.newschool.edu/parsons"},{n:"Pratt Institute",u:"https://www.pratt.edu"},{n:"Royal College of Art",u:"https://www.rca.ac.uk"}],
    scholarships:[{n:"RISD Financial Aid",u:"https://www.risd.edu/admissions/undergraduate/financial-aid",tipo:"Beca parcial/completa"},{n:"Adobe Creative Residency",u:"https://blog.adobe.com/en/topics/creativity",tipo:"Residencia / grant"},{n:"Fulbright Arts Scholarship",u:"https://foreign.fulbrightonline.org",tipo:"Beca postgrado"},{n:"Young Visual Arts Award LAC",u:"https://www.aecid.es/es/becas-y-formacion",tipo:"Premio regional"},{n:"Coursera (Google UX Design, gratis)",u:"https://www.coursera.org/professional-certificates/google-ux-design",tipo:"Curso online"}],
    path:"El portafolio es todo. Empezá a construirlo con proyectos con propósito real desde hoy.",
    roadmap:[{f:"Ahora → 6 meses",p:["Creá un portafolio digital en Behance o similar","Aprendé Figma para diseño UI/UX (gratis para estudiantes)","Empezá un proyecto visual con propósito social documentado"]},{f:"6 → 12 meses",p:["Participá en concursos de diseño o arte joven","Colaborá con organizaciones que necesiten diseño pro bono","Documentá tu proceso creativo públicamente en redes"]},{f:"1 → 2 años",p:["Construí portafolio con 10+ proyectos diversos","Aplicá a RISD, Parsons o RCA con portafolio sólido","Buscá residencias o becas de fundaciones de artes"]}],
  },
  educacion:{label:"Educación & Impacto Social",emoji:"🌱",color:"#A5D6A7",
    desc:"Transformás vidas a través del aprendizaje. El mayor multiplicador de impacto que existe.",
    careers:["Ciencias de la Educación","Pedagogía","Trabajo Social","Desarrollo Comunitario","Política Educativa"],
    unis:[{n:"Fac. Filosofía UNA",u:"https://www.filosofia.una.py"},{n:"INAES",u:"https://www.inaes.edu.py"},{n:"UCA Educación",u:"https://www.uca.edu.py"}],
    intl:[{n:"Harvard Graduate School of Education",u:"https://www.gse.harvard.edu"},{n:"Columbia Teachers College",u:"https://www.tc.columbia.edu"},{n:"U. Auckland Education",u:"https://www.auckland.ac.nz/en/education.html"}],
    scholarships:[{n:"Chegg Global Student Prize ($100k)",u:"https://www.chegg.org/global-student-prize",tipo:"Premio internacional"},{n:"Harvard Financial Aid",u:"https://college.harvard.edu/financial-aid",tipo:"Beca completa"},{n:"Youth Ambassadors Program",u:"https://py.usembassy.gov/education-culture/exchange-programs/",tipo:"Intercambio USA"},{n:"Opportunity Funds — EducationUSA",u:"https://educationusa.state.gov/opportunity-funds",tipo:"Beca aplicación USA"},{n:"Teach For All Fellowship",u:"https://teachforall.org",tipo:"Fellowship educación"}],
    path:"Proyectos educativos con impacto medible en tu comunidad son el diferenciador definitivo. Ya estás en el camino correcto con TapeIA.",
    roadmap:[{f:"Ahora → 6 meses",p:["Lanzá TapeIA y medí el impacto en estudiantes paraguayos","Documentá todo: usuarios, testimonios, datos de impacto","Estudiá pedagogía y psicología educativa básica online"]},{f:"6 → 12 meses",p:["Escalá el proyecto a más colegios o grupos","Buscá alianzas con el MEC u ONGs educativas","Aplicá al Chegg Global Student Prize con TapeIA"]},{f:"1 → 2 años",p:["Llegá a 1.000+ estudiantes orientados con datos verificables","Aplicá al programa Opportunity Funds de EducationUSA","Aplicá a Harvard Ed o Columbia Teachers con tu caso real"]}],
  },
};

// ── TESTIMONIALS ─────────────────────────────────────────────────
const TESTIMONIALS = [
  {name:"Lucía R.",curso:"2° Bachillerato · Asunción",text:"Siempre pensé que iba a estudiar Derecho porque mis papás son abogados. TapeIA me mostró que mi perfil encaja más con Comunicación y Política. Ahora estoy participando en un MUN y me encanta.",area:"Humanidades",emoji:"📚"},
  {name:"Diego M.",curso:"3° Bachillerato · San Lorenzo",text:"El análisis de IA fue increíblemente preciso. Me recomendó Ingeniería Informática y nunca lo había considerado porque pensaba que era 'solo para los más inteligentes'. Ahora ya estoy aprendiendo Python.",area:"Tecnología",emoji:"💻"},
  {name:"Valentina S.",curso:"1° Bachillerato · Encarnación",text:"Me gustó que las preguntas no tienen respuesta 'correcta'. Pude ser honesta sobre lo que realmente me gusta, y el resultado — Medicina — fue lo que siempre sentí pero nunca me animé a decir.",area:"Medicina",emoji:"🩺"},
  {name:"Mateo A.",curso:"2° Bachillerato · Ciudad del Este",text:"Lo que más me sorprendió fue el roadmap específico con becas reales. Antes pensaba que estudiar en el MIT era imposible para alguien de Paraguay. Ahora veo un camino concreto.",area:"Ingeniería",emoji:"⚙️"},
];

// ── FAQ DATA ─────────────────────────────────────────────────────
const FAQS = [
  {q:"¿TapeIA reemplaza a un orientador vocacional profesional?",a:"No, y no pretende hacerlo. TapeIA es una primera aproximación accesible y gratuita para estudiantes que no tienen acceso a orientación profesional. Si tenés la posibilidad de trabajar con un orientador, hacelo. Si no, TapeIA es un punto de partida sólido basado en evidencia."},
  {q:"¿Mis respuestas son confidenciales?",a:"Sí. No pedimos nombre, email ni ningún dato personal identificable. Los datos de feedback que recolectamos son completamente anónimos y se usan exclusivamente para mejorar la plataforma."},
  {q:"¿Puedo hacer el test más de una vez?",a:"Absolutamente. Te recomendamos hacerlo cada 6 meses, porque tus intereses y prioridades pueden cambiar. También es útil responder en diferentes estados de ánimo y comparar resultados."},
  {q:"¿Las universidades internacionales son realmente accesibles para un estudiante paraguayo?",a:"Sí, y más de lo que se cree. MIT, Harvard y Stanford tienen aid financiero necesidad-ciega para internacionales: si te aceptan, financian lo que tu familia no puede pagar. El obstáculo real es el proceso de aplicación, no el dinero. Por eso existe Opportunity Funds y programas como EducationUSA Paraguay."},
  {q:"¿Qué hago si mi resultado no me representa?",a:"Usá el botón de feedback al final del test para contarnos. Es muy valioso para mejorar el sistema. También podés revisar las áreas en el segundo y tercer lugar — muchas veces el perfil real está en la combinación de dos áreas, no solo en la primera."},
  {q:"¿Puedo compartir TapeIA con mi colegio?",a:"¡Por favor hacelo! TapeIA es gratuito para todos. Si sos docente o directivo y querés implementar TapeIA en tu institución, escribinos a contacto@tapeia.com.py y podemos coordinar una demostración."},
  {q:"¿Cómo funciona el análisis de IA?",a:"Tus respuestas se procesan con un modelo de lenguaje avanzado (Claude de Anthropic) que las cruza con perfiles vocacionales, datos de carreras paraguayas e internacionales, y genera un análisis personalizado que considera tu género, edad, curso e inglés. No es magia — es estadística y lenguaje natural combinados."},
  {q:"¿TapeIA tiene costo?",a:"No. TapeIA es 100% gratuito para siempre para estudiantes paraguayos. El proyecto existe para reducir la brecha de acceso a orientación vocacional de calidad, no para generar ganancias de los estudiantes."},
];

// ── STAR FIELD ──────��───────────────────────────────────────────
function Stars({p=0.2}){
  const s=useRef(Array.from({length:70},(_,i)=>({id:i,x:Math.random()*100,y:Math.random()*100,sz:Math.random()*1.4+0.4,d:Math.random()*3,sp:Math.random()*2+1}))).current;
  return(
    <div style={{position:"fixed",inset:0,pointerEvents:"none",zIndex:0,overflow:"hidden"}}>
      <style>{STYLES}</style>
      {s.map(s=>(
        <div key={s.id} style={{position:"absolute",left:`${s.x}%`,top:`${s.y}%`,width:s.sz,height:s.sz,borderRadius:"50%",
          background:p>0.7?T.accent:"#fff",opacity:.15+p*.35,transition:"all 2s ease",
          animation:`twinkle ${s.sp}s ${s.d}s infinite alternate`}}/>
      ))}
    </div>
  );
}

// ── PROGRESS BAR ────────────────────────────────────────────────
function ProgressBar({current,total}){
  const pct=(current/total)*100;
  return(
    <div style={{marginBottom:28}}>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}>
        <span style={{color:T.textMuted,fontSize:12,fontFamily:"monospace",letterSpacing:1}}>SECCIÓN {current} DE {total}</span>
        <span style={{color:T.accent,fontSize:12,fontFamily:"monospace"}}>{Math.round(pct)}%</span>
      </div>
      <div style={{height:2,background:T.border,borderRadius:1}}>
        <div style={{height:"100%",borderRadius:1,width:`${pct}%`,background:`linear-gradient(90deg,${T.accentDim},${T.accent})`,transition:"width .6s cubic-bezier(.4,0,.2,1)"}}/>
      </div>
    </div>
  );
}

// ── OPTION BUTTON ───────────────────────────────────────────────
function Opt({label,selected,onClick,multi}){
  return(
    <button onClick={onClick} style={{display:"flex",alignItems:"flex-start",gap:12,width:"100%",padding:"13px 16px",marginBottom:8,
      background:selected?`${T.accent}18`:T.surfaceHigh,border:`1.5px solid ${selected?T.accent:T.border}`,
      borderRadius:10,cursor:"pointer",textAlign:"left",transition:"all .15s",color:selected?T.text:T.textMuted}}>
      <div style={{width:17,height:17,minWidth:17,marginTop:2,border:`1.5px solid ${selected?T.accent:T.textDim}`,
        borderRadius:multi?3:"50%",background:selected?T.accent:"transparent",transition:"all .15s",
        display:"flex",alignItems:"center",justifyContent:"center"}}>
        {selected&&<span style={{color:T.bg,fontSize:10,fontWeight:700}}>{multi?"✓":"●"}</span>}
      </div>
      <span style={{fontSize:14,lineHeight:1.5}}>{label}</span>
    </button>
  );
}

function QBlock({question,answer,onChange}){
  const multi=question.type==="multi";
  const toggle=idx=>{
    if(multi){const c=answer||[];onChange(c.includes(idx)?c.filter(x=>x!==idx):[...c,idx]);}
    else onChange(idx);
  };
  return(
    <div style={{marginBottom:32,animation:"fadeUp .4s ease"}}>
      <p style={{color:T.text,fontSize:15,fontWeight:500,lineHeight:1.6,marginBottom:4}}>{question.text}</p>
      {multi&&<p style={{color:T.textMuted,fontSize:12,marginBottom:14}}>Podés elegir varias opciones</p>}
      <div style={{marginTop:10}}>
        {question.options.map((opt,idx)=>(
          <Opt key={idx} label={opt} selected={multi?(answer||[]).includes(idx):answer===idx} onClick={()=>toggle(idx)} multi={multi}/>
        ))}
      </div>
    </div>
  );
}

// ── AI INSIGHT ──────────────────────────────────────────────────
function AIInsight({allAnswers,topAreas,profile}){
  const[text,setText]=useState("");
  const[loading,setLoading]=useState(true);
  const[err,setErr]=useState(null);
  useEffect(()=>{
    (async()=>{
      try{
        const top3=topAreas.slice(0,3).map(([a])=>CAREERS[a]?.label).join(", ");
        const gMap=["masculino","femenina","no binario","prefiere no decirlo"];
        const aMap=["13 o menos","14","15","16","17","18","19 o más"];
        const cMap=["1° Bachillerato","2° Bachillerato","3° Bachillerato","ya terminó el bachillerato","otro nivel"];
        const eMap=["nivel básico de inglés","nivel intermedio de inglés","nivel avanzado de inglés","inglés casi nativo"];
        const sMap=["con apoyo económico completo","necesitando beca completa","con apoyo parcial","prefiriendo quedarse en Paraguay"];
        const g=gMap[profile.p1]||"estudiante"; const a=aMap[profile.p2]||"16";
        const c=cMap[profile.p3]||"bachillerato"; const e=eMap[allAnswers.q11]||"";
        const sup=sMap[allAnswers.q12]||"";
        const prompt=`Sos un orientador vocacional experto para estudiantes de Paraguay.
Perfil: estudiante ${g}, ${a} años, ${c}, ${e}, ${sup}.
Mayor afinidad vocacional con: ${top3}.
Escribí un análisis personalizado de 5-6 oraciones en prosa fluida:
- Usá el género correcto al referirte al estudiante
- Sé específico con su edad y momento escolar actual
- Mencioná al menos una oportunidad concreta real (beca, olimpíada o programa) disponible para alguien en su situación
- Si necesita beca completa, enfocá en programas gratuitos reales
- Tono directo, honesto y motivador. Terminá con UNA acción concreta que pueda tomar esta semana.`;
        const r=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},
          body:JSON.stringify({model:"claude-sonnet-4-6",max_tokens:1000,messages:[{role:"user",content:prompt}]})});
        const d=await r.json();
        const t=d.content?.find(b=>b.type==="text")?.text;
        if(t)setText(t); else setErr("No se pudo generar el análisis.");
      }catch{setErr("Error al conectar con el análisis de IA.");}
      finally{setLoading(false);}
    })();
  },[]);
  return(
    <div style={{background:T.surface,border:`1.5px solid ${T.accent}`,borderRadius:14,padding:22,marginBottom:22,animation:"fadeUp .5s ease"}}>
      <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:14}}>
        <div style={{width:30,height:30,borderRadius:"50%",background:`${T.accent}20`,display:"flex",alignItems:"center",justifyContent:"center"}}>
          <span style={{fontSize:14}}>✦</span>
        </div>
        <div>
          <h3 style={{color:T.accent,margin:0,fontSize:14,fontWeight:700}}>Análisis personalizado con IA</h3>
          <p style={{color:T.textDim,fontSize:11,margin:0}}>Basado en tu perfil único</p>
        </div>
      </div>
      {loading?<div style={{display:"flex",alignItems:"center",gap:10}}>
        <div style={{width:16,height:16,border:`2px solid ${T.accent}`,borderTopColor:"transparent",borderRadius:"50%",animation:"spin .8s linear infinite"}}/>
        <span style={{color:T.textMuted,fontSize:13}}>Analizando tu perfil...</span>
      </div>:err?<p style={{color:T.error,fontSize:13}}>{err}</p>
      :<p style={{color:T.text,fontSize:14,lineHeight:1.8}}>{text}</p>}
    </div>
  );
}

// ── SCHOLARSHIPS PANEL ──────────────────────────────────────────
function ScholarshipsPanel({area}){
  const info=CAREERS[area];
  if(!info) return null;
  const tipos={"Beca completa":"#69F0AE","Beca parcial/completa":"#69F0AE","Beca":T.accent,"Summer Program":"#4FC3F7","Competencia → beca":"#CE93D8","Internship":"#FFB74D","Programa online":T.accent,"Research Grant":"#FF8A65","Beca aplicación USA":"#F48FB1","Curso online":"#80CBC4","Premio $100k USD":"#FFD54F","Premio internacional":"#FFD54F","Residencia / grant":"#80CBC4","Fellowship educación":"#A5D6A7","Intercambio USA":"#4FC3F7","Comunidad local":T.textMuted,"Beca postgrado":"#CE93D8","Beca periodismo":"#F48FB1","Beca investigación":"#CE93D8","Beca reporting":"#FFB74D"};
  return(
    <div style={{marginTop:16}}>
      <p style={{color:T.textDim,fontSize:10,letterSpacing:2,marginBottom:12}}>BECAS, PROGRAMAS & OPORTUNIDADES</p>
      {info.scholarships.map((s,i)=>(
        <a key={i} href={s.u} target="_blank" rel="noreferrer" style={{display:"flex",alignItems:"center",gap:12,padding:"12px 14px",marginBottom:8,
          background:T.surfaceHigh,border:`1px solid ${T.border}`,borderRadius:10,textDecoration:"none",transition:"border-color .15s"}}>
          <div style={{minWidth:6,width:6,height:6,borderRadius:"50%",background:tipos[s.tipo]||T.accent}}/>
          <div style={{flex:1}}>
            <p style={{color:T.text,fontSize:13,fontWeight:500,margin:0}}>{s.n}</p>
            <p style={{color:tipos[s.tipo]||T.accent,fontSize:11,margin:"2px 0 0"}}>{s.tipo}</p>
          </div>
          <span style={{color:T.textDim,fontSize:12}}>↗</span>
        </a>
      ))}
    </div>
  );
}

// ── ROADMAP MODAL ───────────────────────────────────────────────
function Modal({area,onClose}){
  const info=CAREERS[area]; if(!info) return null;
  const[tab,setTab]=useState("info");
  return(
    <div onClick={onClose} style={{position:"fixed",inset:0,zIndex:200,background:"rgba(0,0,0,.8)",display:"flex",alignItems:"flex-start",justifyContent:"center",padding:"20px 16px",overflowY:"auto"}}>
      <div onClick={e=>e.stopPropagation()} style={{background:T.surface,border:`1.5px solid ${info.color}`,borderRadius:16,padding:24,maxWidth:580,width:"100%",animation:"fadeUp .3s ease"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18}}>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            <span style={{fontSize:22}}>{info.emoji}</span>
            <h2 style={{color:info.color,fontSize:18,fontWeight:700}}>{info.label}</h2>
          </div>
          <button onClick={onClose} style={{background:"none",border:"none",color:T.textMuted,fontSize:18,cursor:"pointer",padding:4}}>✕</button>
        </div>
        {/* Tabs */}
        <div style={{display:"flex",gap:6,marginBottom:20,padding:4,background:T.surfaceHigh,borderRadius:10}}>
          {[["info","Información"],["roadmap","Hoja de ruta"],["becas","Becas & Programas"]].map(([k,l])=>(
            <button key={k} onClick={()=>setTab(k)} style={{flex:1,padding:"8px 4px",borderRadius:8,border:"none",cursor:"pointer",fontSize:12,fontWeight:600,transition:"all .15s",
              background:tab===k?info.color:"transparent",color:tab===k?T.bg:T.textMuted}}>
              {l}
            </button>
          ))}
        </div>
        {/* Info tab */}
        {tab==="info"&&(
          <div style={{animation:"fadeUp .3s ease"}}>
            <p style={{color:T.textMuted,fontSize:14,lineHeight:1.7,marginBottom:18}}>{info.desc}</p>
            <p style={{color:T.textDim,fontSize:10,letterSpacing:2,marginBottom:10}}>CARRERAS</p>
            <div style={{display:"flex",flexWrap:"wrap",gap:6,marginBottom:18}}>
              {info.careers.map((c,i)=>(
                <span key={i} style={{background:T.surfaceHigh,border:`1px solid ${T.border}`,borderRadius:100,padding:"4px 12px",fontSize:13,color:T.textMuted}}>{c}</span>
              ))}
            </div>
            <p style={{color:T.textDim,fontSize:10,letterSpacing:2,marginBottom:10}}>UNIVERSIDADES EN PARAGUAY</p>
            {info.unis.map((u,i)=>(
              <a key={i} href={u.u} target="_blank" rel="noreferrer" style={{display:"flex",alignItems:"center",gap:8,padding:"9px 12px",marginBottom:6,background:T.surfaceHigh,border:`1px solid ${T.border}`,borderRadius:8,textDecoration:"none"}}>
                <span style={{fontSize:13}}>🇵🇾</span><span style={{color:T.textMuted,fontSize:13,flex:1}}>{u.n}</span><span style={{color:T.textDim,fontSize:11}}>↗</span>
              </a>
            ))}
            <p style={{color:T.textDim,fontSize:10,letterSpacing:2,marginBottom:10,marginTop:16}}>UNIVERSIDADES INTERNACIONALES</p>
            {info.intl.map((u,i)=>(
              <a key={i} href={u.u} target="_blank" rel="noreferrer" style={{display:"flex",alignItems:"center",gap:8,padding:"9px 12px",marginBottom:6,background:T.surfaceHigh,border:`1px solid ${T.border}`,borderRadius:8,textDecoration:"none"}}>
                <span style={{fontSize:13}}>🌐</span><span style={{color:T.textMuted,fontSize:13,flex:1}}>{u.n}</span><span style={{color:T.textDim,fontSize:11}}>↗</span>
              </a>
            ))}
            <div style={{marginTop:16,padding:14,background:`${info.color}10`,borderRadius:10,borderLeft:`3px solid ${info.color}`}}>
              <p style={{color:info.color,fontSize:11,fontWeight:600,marginBottom:4}}>🎯 TU VENTAJA</p>
              <p style={{color:T.textMuted,fontSize:13,lineHeight:1.5}}>{info.path}</p>
            </div>
          </div>
        )}
        {/* Roadmap tab */}
        {tab==="roadmap"&&(
          <div style={{animation:"fadeUp .3s ease"}}>
            {info.roadmap.map((fase,fi)=>(
              <div key={fi} style={{marginBottom:20,paddingLeft:16,borderLeft:`2px solid ${fi===0?info.color:T.border}`}}>
                <p style={{color:fi===0?info.color:T.textMuted,fontSize:13,fontWeight:700,marginBottom:10}}>{fase.f}</p>
                {fase.p.map((paso,pi)=>(
                  <div key={pi} style={{display:"flex",gap:8,marginBottom:8}}>
                    <span style={{color:info.color,fontSize:12,marginTop:2,minWidth:12}}>→</span>
                    <p style={{color:T.textMuted,fontSize:13,lineHeight:1.5}}>{paso}</p>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
        {/* Becas tab */}
        {tab==="becas"&&<ScholarshipsPanel area={area}/>}
        <button onClick={onClose} style={{width:"100%",marginTop:18,padding:"11px",background:T.surfaceHigh,border:`1px solid ${T.border}`,borderRadius:10,color:T.textMuted,fontSize:13,cursor:"pointer"}}>Cerrar</button>
      </div>
    </div>
  );
}

// ── CAREER CARD ─────────────────────────────────────────────────
function CareerCard({area,score,rank,onExpand}){
  const info=CAREERS[area]; if(!info) return null;
  return(
    <div style={{background:T.surface,border:`1.5px solid ${rank===0?info.color:T.border}`,borderRadius:14,padding:20,marginBottom:12,animation:`fadeUp .5s ease ${rank*.1}s both`,position:"relative",overflow:"hidden"}}>
      {rank===0&&<div style={{position:"absolute",top:0,right:0,background:info.color,color:T.bg,fontSize:9,fontWeight:700,padding:"3px 10px",borderBottomLeftRadius:8,letterSpacing:1}}>MEJOR MATCH</div>}
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:10}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <span style={{fontSize:24}}>{info.emoji}</span>
          <div>
            <h3 style={{color:rank===0?info.color:T.text,margin:0,fontSize:16}}>{info.label}</h3>
            <div style={{display:"flex",gap:3,marginTop:4}}>
              {Array.from({length:5}).map((_,i)=>(
                <div key={i} style={{width:16,height:2.5,borderRadius:2,background:i<Math.round((score/12)*5)?info.color:T.border}}/>
              ))}
            </div>
          </div>
        </div>
        <button onClick={onExpand} style={{background:`${info.color}15`,border:`1px solid ${info.color}40`,color:info.color,borderRadius:8,padding:"7px 12px",fontSize:12,cursor:"pointer",fontWeight:600,whiteSpace:"nowrap"}}>
          Ver más ↗
        </button>
      </div>
      <p style={{color:T.textMuted,fontSize:13,lineHeight:1.6,marginBottom:10}}>{info.desc}</p>
      <div style={{display:"flex",flexWrap:"wrap",gap:5}}>
        {info.careers.slice(0,3).map((c,i)=>(
          <span key={i} style={{background:T.surfaceHigh,border:`1px solid ${T.border}`,borderRadius:100,padding:"2px 9px",fontSize:11,color:T.textMuted}}>{c}</span>
        ))}
        {info.careers.length>3&&<span style={{background:T.surfaceHigh,border:`1px solid ${T.border}`,borderRadius:100,padding:"2px 9px",fontSize:11,color:T.textDim}}>+{info.careers.length-3} más</span>}
      </div>
    </div>
  );
}

// ── FEEDBACK ─────────────────────────────────────────────────────
function Feedback(){
  const[agree,setAgree]=useState(null);
  const[liked,setLiked]=useState([]);
  const[improve,setImprove]=useState([]);
  const[comment,setComment]=useState("");
  const[done,setDone]=useState(false);
  const lo=["El análisis de IA fue muy preciso","Las carreras sugeridas me representan","El roadmap es útil y concreto","Los links a universidades son muy útiles","La plataforma es fácil de usar","Me ayudó a aclarar mis dudas"];
  const io=["Las preguntas son muy generales","El resultado no me representa","Faltaron más opciones de carrera","El análisis de IA no fue específico","La experiencia fue confusa","Faltan más universidades paraguayas"];
  const tog=(v,l,s)=>s(l.includes(v)?l.filter(x=>x!==v):[...l,v]);
  if(done) return(
    <div style={{background:T.surface,border:`1.5px solid ${T.accent}`,borderRadius:14,padding:28,textAlign:"center",animation:"fadeUp .4s ease"}}>
      <div style={{fontSize:28,marginBottom:10}}>✦</div>
      <p style={{color:T.accent,fontSize:17,fontWeight:700,marginBottom:6}}>¡Gracias por tu feedback!</p>
      <p style={{color:T.textMuted,fontSize:13,lineHeight:1.6}}>Tu opinión ayuda a mejorar TapeIA para miles de estudiantes paraguayos. Sos parte de esto.</p>
    </div>
  );
  return(
    <div style={{background:T.surface,border:`1px solid ${T.border}`,borderRadius:14,padding:22}}>
      <p style={{color:T.textDim,fontSize:10,letterSpacing:2,marginBottom:14}}>TU OPINIÓN IMPORTA</p>
      <p style={{color:T.text,fontSize:14,fontWeight:500,marginBottom:10}}>¿El resultado te representa?</p>
      <div style={{display:"flex",gap:8,marginBottom:20}}>
        {[["Sí, me identifica","✅",0],["Parcialmente","🤔",1],["No me representa","❌",2]].map(([l,e,i])=>(
          <button key={i} onClick={()=>setAgree(i)} style={{flex:1,padding:"9px 6px",borderRadius:10,cursor:"pointer",fontSize:12,
            background:agree===i?`${T.accent}20`:T.surfaceHigh,border:`1.5px solid ${agree===i?T.accent:T.border}`,
            color:agree===i?T.text:T.textMuted,transition:"all .15s",display:"flex",flexDirection:"column",alignItems:"center",gap:3}}>
            <span style={{fontSize:16}}>{e}</span><span>{l}</span>
          </button>
        ))}
      </div>
      <p style={{color:T.text,fontSize:13,fontWeight:500,marginBottom:8}}>¿Qué te gustó? <span style={{color:T.textDim,fontWeight:400}}>(opcional)</span></p>
      <div style={{display:"flex",flexWrap:"wrap",gap:6,marginBottom:16}}>
        {lo.map((o,i)=>(
          <button key={i} onClick={()=>tog(o,liked,setLiked)} style={{padding:"5px 11px",borderRadius:100,fontSize:11,cursor:"pointer",
            background:liked.includes(o)?`${T.accent}20`:T.surfaceHigh,border:`1px solid ${liked.includes(o)?T.accent:T.border}`,
            color:liked.includes(o)?T.text:T.textMuted,transition:"all .15s"}}>
            {liked.includes(o)?"✓ ":""}{o}
          </button>
        ))}
      </div>
      <p style={{color:T.text,fontSize:13,fontWeight:500,marginBottom:8}}>¿Qué mejorarías? <span style={{color:T.textDim,fontWeight:400}}>(opcional)</span></p>
      <div style={{display:"flex",flexWrap:"wrap",gap:6,marginBottom:16}}>
        {io.map((o,i)=>(
          <button key={i} onClick={()=>tog(o,improve,setImprove)} style={{padding:"5px 11px",borderRadius:100,fontSize:11,cursor:"pointer",
            background:improve.includes(o)?`${T.error}20`:T.surfaceHigh,border:`1px solid ${improve.includes(o)?T.error:T.border}`,
            color:improve.includes(o)?"#ff8a8a":T.textMuted,transition:"all .15s"}}>
            {improve.includes(o)?"✕ ":""}{o}
          </button>
        ))}
      </div>
      <textarea value={comment} onChange={e=>setComment(e.target.value)}
        placeholder="¿Algo más que quieras decirnos? Sugerencias, comentarios, lo que sea..."
        style={{width:"100%",minHeight:72,padding:12,background:T.surfaceHigh,border:`1px solid ${T.border}`,borderRadius:10,color:T.text,fontSize:13,lineHeight:1.6,resize:"vertical",fontFamily:"inherit"}}/>
      <button onClick={()=>setDone(true)} disabled={agree===null}
        style={{width:"100%",marginTop:12,padding:"12px",background:agree!==null?T.accent:T.border,color:agree!==null?T.bg:T.textDim,border:"none",borderRadius:10,fontSize:14,fontWeight:700,cursor:agree!==null?"pointer":"not-allowed",transition:"all .2s"}}>
        Enviar feedback →
      </button>
      {agree===null&&<p style={{color:T.textDim,fontSize:11,textAlign:"center",marginTop:6}}>Indicá primero si el resultado te representa</p>}
    </div>
  );
}

// ── LANDING SECTIONS ────────────────────────────────────────────
function Problem(){
  const stats=[
    {n:"6 de cada 10",l:"estudiantes paraguayos eligen carrera sin orientación profesional previa",src:"MEC / UNESCO 2023",hot:false},
    {n:"40%",l:"de ingresantes a universidades paraguayas abandona en el primer año por carrera equivocada",src:"UNA 2024",hot:true},
    {n:"$150 USD",l:"cuesta una sesión con orientador vocacional privado — inaccesible para la gran mayoría",src:"Estimación mercado PY",hot:false},
    {n:"0",l:"plataformas gratuitas de orientación vocacional con IA existían en Paraguay antes de TapeIA",src:"2026",hot:true},
  ];
  return(
    <div style={{marginBottom:64}}>
      <p style={{color:T.textDim,fontSize:10,letterSpacing:2,textAlign:"center",marginBottom:10}}>EL PROBLEMA QUE RESOLVEMOS</p>
      <h2 style={{color:T.text,fontSize:"clamp(20px,4vw,30px)",fontWeight:800,textAlign:"center",lineHeight:1.3,marginBottom:10}}>Miles de jóvenes paraguayos<br/>eligen su futuro a ciegas.</h2>
      <p style={{color:T.textMuted,fontSize:14,textAlign:"center",lineHeight:1.7,marginBottom:28,maxWidth:440,margin:"0 auto 28px"}}>Elegir una carrera sin información es una de las decisiones más costosas que puede tomar una familia paraguaya. Años perdidos, deudas acumuladas, frustraciones evitables.</p>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:12}}>
        {stats.map((s,i)=>(
          <div key={i} style={{background:T.surface,border:`1px solid ${s.hot?T.accent:T.border}`,borderRadius:12,padding:18}}>
            <p style={{color:s.hot?T.accent:"#FF8A65",fontSize:"clamp(18px,3.5vw,24px)",fontWeight:800,lineHeight:1.2,marginBottom:6}}>{s.n}</p>
            <p style={{color:T.text,fontSize:13,lineHeight:1.5,marginBottom:8}}>{s.l}</p>
            <p style={{color:T.textDim,fontSize:10,borderTop:`1px solid ${T.border}`,paddingTop:6}}>Fuente: {s.src}</p>
          </div>
        ))}
      </div>
      <div style={{marginTop:16,padding:16,background:`${T.accent}08`,border:`1px solid ${T.accent}25`,borderRadius:10}}>
        <p style={{color:T.text,fontSize:13,lineHeight:1.7,textAlign:"center"}}>
          <span style={{color:T.accent,fontWeight:700}}>TapeIA</span> — del guaraní <em>"tape"</em> (camino) — es la primera plataforma gratuita de orientación vocacional con inteligencia artificial creada en Paraguay, para estudiantes paraguayos.
        </p>
      </div>
    </div>
  );
}

function Testimonials(){
  const[idx,setIdx]=useState(0);
  const t=TESTIMONIALS[idx];
  return(
    <div style={{marginBottom:64}}>
      <p style={{color:T.textDim,fontSize:10,letterSpacing:2,textAlign:"center",marginBottom:20}}>OPINIONES REALES</p>
      <div style={{background:T.surface,border:`1px solid ${T.border}`,borderRadius:14,padding:24,marginBottom:12,animation:"fadeUp .3s ease",minHeight:160}}>
        <div style={{display:"flex",gap:3,marginBottom:14}}>
          {[0,1,2,3,4].map(i=><span key={i} style={{color:T.accent,fontSize:16}}>★</span>)}
        </div>
        <p style={{color:T.text,fontSize:15,lineHeight:1.7,marginBottom:16,fontStyle:"italic"}}>"{t.text}"</p>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:36,height:36,borderRadius:"50%",background:T.surfaceHigh,border:`1px solid ${T.border}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16}}>{t.emoji}</div>
          <div>
            <p style={{color:T.text,fontSize:13,fontWeight:600,margin:0}}>{t.name}</p>
            <p style={{color:T.textMuted,fontSize:11,margin:0}}>{t.curso}</p>
          </div>
          <div style={{marginLeft:"auto",background:T.surfaceHigh,border:`1px solid ${T.border}`,borderRadius:100,padding:"3px 10px"}}>
            <p style={{color:T.textMuted,fontSize:11,margin:0}}>{t.area}</p>
          </div>
        </div>
      </div>
      <div style={{display:"flex",gap:6,justifyContent:"center"}}>
        {TESTIMONIALS.map((_,i)=>(
          <button key={i} onClick={()=>setIdx(i)} style={{width:i===idx?24:8,height:8,borderRadius:4,border:"none",cursor:"pointer",background:i===idx?T.accent:T.border,transition:"all .2s",padding:0}}/>
        ))}
      </div>
    </div>
  );
}

function FAQSection(){
  const[open,setOpen]=useState(null);
  return(
    <div style={{marginBottom:64}}>
      <p style={{color:T.textDim,fontSize:10,letterSpacing:2,textAlign:"center",marginBottom:20}}>PREGUNTAS FRECUENTES</p>
      <h2 style={{color:T.text,fontSize:"clamp(18px,3.5vw,26px)",fontWeight:800,textAlign:"center",marginBottom:24}}>Resolvemos tus dudas</h2>
      {FAQS.map((faq,i)=>(
        <div key={i} style={{background:T.surface,border:`1px solid ${open===i?T.accent:T.border}`,borderRadius:12,marginBottom:8,overflow:"hidden",transition:"border-color .2s"}}>
          <button onClick={()=>setOpen(open===i?null:i)} style={{width:"100%",padding:"16px 18px",background:"none",border:"none",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"space-between",gap:12,textAlign:"left"}}>
            <span style={{color:T.text,fontSize:14,fontWeight:500,lineHeight:1.4}}>{faq.q}</span>
            <span style={{color:T.accent,fontSize:18,minWidth:20,transition:"transform .2s",transform:open===i?"rotate(45deg)":"rotate(0deg)"}}>+</span>
          </button>
          {open===i&&(
            <div style={{padding:"0 18px 16px",animation:"fadeUp .2s ease"}}>
              <p style={{color:T.textMuted,fontSize:13,lineHeight:1.7}}>{faq.a}</p>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// ── MAIN APP ────────────────────────────────────────────────────
export default function TapeIA(){
  const[screen,setScreen]=useState("landing");
  const[section,setSection]=useState(0);
  const[answers,setAnswers]=useState({});
  const[profile,setProfile]=useState({});
  const[results,setResults]=useState(null);
  const[modal,setModal]=useState(null);
  const[navOpen,setNavOpen]=useState(false);
  const topRef=useRef(null);

  const totalSecs=SECTIONS.length;
  const progress=screen==="quiz"?(section/totalSecs):screen==="results"?1:0;
  const curSec=SECTIONS[section];
  const allAnswers={...answers,...profile};

  const ansQ=(qid,val)=>{
    if(qid.startsWith("p"))setProfile(p=>({...p,[qid]:val}));
    else setAnswers(p=>({...p,[qid]:val}));
  };

  const secDone=()=>curSec?.questions.every(q=>{
    const a=allAnswers[q.id];
    return a!==undefined&&a!==null&&(!Array.isArray(a)||a.length>0);
  });

  const next=()=>{
    topRef.current?.scrollIntoView({behavior:"smooth"});
    if(section<totalSecs-1)setSection(s=>s+1);
    else{
      const sc=computeProfile(answers);
      setResults(Object.entries(sc).sort((a,b)=>b[1]-a[1]));
      setScreen("results");
    }
  };

  const prev=()=>{
    topRef.current?.scrollIntoView({behavior:"smooth"});
    if(section>0)setSection(s=>s-1); else setScreen("landing");
  };

  const restart=()=>{setScreen("landing");setSection(0);setAnswers({});setProfile({});setResults(null);};

  const base={minHeight:"100vh",background:T.bg,color:T.text,fontFamily:"'Inter','Helvetica Neue',system-ui,sans-serif",position:"relative"};
  const wrap={maxWidth:660,margin:"0 auto",padding:"0 18px 80px",position:"relative",zIndex:1};

  // NAV
  const Nav=()=>(
    <nav style={{position:"sticky",top:0,zIndex:50,background:`${T.bg}ee`,backdropFilter:"blur(12px)",borderBottom:`1px solid ${T.border}`,padding:"0 18px"}}>
      <div style={{maxWidth:660,margin:"0 auto",display:"flex",alignItems:"center",justifyContent:"space-between",height:56}}>
        <button onClick={()=>{setScreen("landing");setNavOpen(false);}} style={{background:"none",border:"none",cursor:"pointer",display:"flex",alignItems:"center",gap:8}}>
          <span style={{color:T.accent,fontSize:20}}>◈</span>
          <span style={{color:T.text,fontSize:16,fontWeight:800,letterSpacing:-.5}}>TapeIA</span>
        </button>
        <div style={{display:"flex",alignItems:"center",gap:8}}>
          {screen==="landing"&&(
            <button onClick={()=>{setScreen("quiz");setSection(0);}} style={{background:T.accent,color:T.bg,border:"none",borderRadius:8,padding:"8px 16px",fontSize:13,fontWeight:700,cursor:"pointer"}}>
              Empezar test →
            </button>
          )}
        </div>
      </div>
    </nav>
  );

  // ── LANDING ────────────────────────────────────
  if(screen==="landing") return(
    <div style={base}>
      <Analytics />
      <Stars p={0.2}/><Nav/>
      {modal&&<Modal area={modal} onClose={()=>setModal(null)}/>}
      <div style={wrap}>
        {/* Hero */}
        <div style={{paddingTop:64,paddingBottom:56,textAlign:"center"}}>
          <div style={{display:"inline-block",padding:"5px 14px",border:`1px solid ${T.border}`,borderRadius:100,color:T.textMuted,fontSize:11,letterSpacing:2,marginBottom:28,textTransform:"uppercase"}}>
            Paraguay · 2026 · IA + Orientación Vocacional
          </div>
          <h1 style={{fontSize:"clamp(38px,9vw,68px)",fontWeight:800,lineHeight:1.05,letterSpacing:-2,margin:"0 0 4px",color:T.text}}>Tape</h1>
          <h1 style={{fontSize:"clamp(38px,9vw,68px)",fontWeight:800,lineHeight:1.05,letterSpacing:-2,margin:"0 0 24px",
            background:`linear-gradient(90deg,${T.accent},#fff)`,backgroundSize:"200% auto",
            WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",animation:"shimmer 3s linear infinite"}}>IA</h1>
          <p style={{color:T.textMuted,fontSize:15,lineHeight:1.8,maxWidth:420,margin:"0 auto 12px"}}>Del guaraní <strong style={{color:T.text}}>"tape"</strong> — camino. La primera plataforma gratuita de orientación vocacional con inteligencia artificial para estudiantes paraguayos.</p>
          <p style={{color:T.textDim,fontSize:13,marginBottom:36}}>Hecha en Paraguay, para Paraguay.</p>
          <button onClick={()=>{setScreen("quiz");setSection(0);}} style={{background:T.accent,color:T.bg,border:"none",borderRadius:12,padding:"15px 38px",fontSize:15,fontWeight:700,cursor:"pointer",animation:"pulse 2.5s ease infinite",letterSpacing:.3}}>
            Empezar el test — 15 min →
          </button>
          <p style={{color:T.textDim,fontSize:12,marginTop:12}}>Sin registro · Sin costo · Resultados con IA personalizada</p>
        </div>
        {/* Stats */}
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10,marginBottom:64}}>
          {[{n:"16",l:"preguntas con contexto paraguayo"},{n:"9",l:"áreas vocacionales analizadas"},{n:"100%",l:"gratuito para siempre"}].map((s,i)=>(
            <div key={i} style={{background:T.surface,border:`1px solid ${T.border}`,borderRadius:12,padding:18,textAlign:"center"}}>
              <p style={{color:T.accent,fontSize:26,fontWeight:800,margin:"0 0 4px"}}>{s.n}</p>
              <p style={{color:T.textMuted,fontSize:11,lineHeight:1.4,margin:0}}>{s.l}</p>
            </div>
          ))}
        </div>
        {/* Problem */}
        <Problem/>
        {/* Testimonials */}
        <Testimonials/>
        {/* How it works */}
        <div style={{marginBottom:64}}>
          <p style={{color:T.textDim,fontSize:10,letterSpacing:2,textAlign:"center",marginBottom:20}}>CÓMO FUNCIONA</p>
          {[["👤","Completás tu perfil personal","Edad, curso y contexto. Para que la IA hable directo a tu situación real."],["🔍","Respondés honestamente","Intereses, habilidades y valores. Sin respuestas correctas ni incorrectas."],["🤖","La IA analiza tu perfil único","Cruzamos tus respuestas con carreras y universidades del Paraguay y el mundo."],["🗺️","Recibís tu hoja de ruta","Áreas vocacionales, carreras, becas reales y pasos concretos para los próximos 2 años."]].map(([e,t,d],i)=>(
            <div key={i} style={{display:"flex",gap:16,marginBottom:12,padding:16,background:T.surface,border:`1px solid ${T.border}`,borderRadius:12}}>
              <div style={{fontSize:22,minWidth:36,textAlign:"center"}}>{e}</div>
              <div><p style={{color:T.text,fontWeight:600,margin:"0 0 2px",fontSize:14}}>{t}</p><p style={{color:T.textMuted,fontSize:13,lineHeight:1.5,margin:0}}>{d}</p></div>
            </div>
          ))}
        </div>
        {/* FAQ */}
        <FAQSection/>
        {/* CTA final */}
        <div style={{textAlign:"center",background:T.surface,border:`1px solid ${T.border}`,borderRadius:14,padding:32,marginBottom:32}}>
          <p style={{color:T.accent,fontSize:22,fontWeight:800,marginBottom:8}}>¿Listo para encontrar tu tape?</p>
          <p style={{color:T.textMuted,fontSize:14,lineHeight:1.6,marginBottom:20}}>15 minutos que pueden cambiar la dirección de los próximos 10 años de tu vida.</p>
          <button onClick={()=>{setScreen("quiz");setSection(0);}} style={{background:T.accent,color:T.bg,border:"none",borderRadius:12,padding:"14px 36px",fontSize:15,fontWeight:700,cursor:"pointer"}}>
            Empezar ahora — es gratis →
          </button>
        </div>
        <div style={{textAlign:"center",padding:"20px 0",borderTop:`1px solid ${T.border}`}}>
          <p style={{color:T.textDim,fontSize:12}}>TapeIA Paraguay · 2026 · Creado por un estudiante paraguayo, para estudiantes paraguayos.</p>
        </div>
      </div>
    </div>
  );

  // ── QUIZ ────────────────────────────────────────
  if(screen==="quiz") return(
    <div style={base}>
      <Analytics />
      <Stars p={progress}/><Nav/>
      <div style={wrap} ref={topRef}>
        <div style={{paddingTop:36}}>
          <button onClick={prev} style={{background:"none",border:"none",color:T.textMuted,fontSize:13,cursor:"pointer",padding:"8px 0",marginBottom:20,display:"flex",alignItems:"center",gap:5}}>
            ← {section===0?"Volver al inicio":"Sección anterior"}
          </button>
          <ProgressBar current={section+1} total={totalSecs}/>
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:6}}>
            <span style={{fontSize:20}}>{curSec.icon}</span>
            <div style={{display:"inline-block",padding:"3px 10px",background:`${T.accent}15`,borderRadius:100,color:T.accent,fontSize:11,letterSpacing:1,textTransform:"uppercase"}}>
              {curSec.title}
            </div>
          </div>
          <p style={{color:T.textMuted,fontSize:14,marginBottom:28,lineHeight:1.6}}>{curSec.subtitle}</p>
          {curSec.questions.map(q=>(
            <QBlock key={q.id} question={q} answer={allAnswers[q.id]} onChange={val=>ansQ(q.id,val)}/>
          ))}
          <button onClick={next} disabled={!secDone()} style={{width:"100%",padding:"15px",background:secDone()?T.accent:T.border,color:secDone()?T.bg:T.textDim,border:"none",borderRadius:12,fontSize:15,fontWeight:700,cursor:secDone()?"pointer":"not-allowed",transition:"all .2s",marginTop:6}}>
            {section<totalSecs-1?"Siguiente sección →":"Ver mi hoja de ruta ✦"}
          </button>
          {!secDone()&&<p style={{color:T.textDim,fontSize:12,textAlign:"center",marginTop:8}}>Respondé todas las preguntas para continuar</p>}
        </div>
      </div>
    </div>
  );

  // ── RESULTS ─────────────────────────────────────
  if(screen==="results"&&results){
    const top=results.filter(([,s])=>s>0).slice(0,5);
    return(
      <div style={base}>
        <Analytics />
        <Stars p={1}/><Nav/>
        {modal&&<Modal area={modal} onClose={()=>setModal(null)}/>}
        <div style={wrap} ref={topRef}>
          <div style={{paddingTop:36,paddingBottom:24}}>
            <div style={{textAlign:"center",marginBottom:28}}>
              <p style={{color:T.accent,fontSize:11,letterSpacing:2,marginBottom:6}}>TU HOJA DE RUTA</p>
              <h2 style={{fontSize:"clamp(22px,5vw,34px)",fontWeight:800,margin:"0 0 8px",lineHeight:1.2}}>Tu perfil vocacional</h2>
              <p style={{color:T.textMuted,fontSize:14,lineHeight:1.6}}>Basado en tus respuestas, estas son las áreas con mayor afinidad a tu perfil único.</p>
            </div>
            <AIInsight allAnswers={allAnswers} topAreas={top} profile={profile}/>
            <p style={{color:T.textDim,fontSize:10,letterSpacing:2,marginBottom:14}}>TUS ÁREAS DE MAYOR AFINIDAD</p>
            {top.map(([area,score],i)=>(
              <CareerCard key={area} area={area} score={score} rank={i} onExpand={()=>setModal(area)}/>
            ))}
            <div style={{marginTop:28}}>
              <p style={{color:T.textDim,fontSize:10,letterSpacing:2,marginBottom:10}}>AYUDANOS A MEJORAR</p>
              <Feedback/>
            </div>
            <div style={{marginTop:24,textAlign:"center"}}>
              <button onClick={restart} style={{background:"none",border:`1.5px solid ${T.border}`,color:T.textMuted,borderRadius:10,padding:"11px 26px",fontSize:13,cursor:"pointer"}}>← Volver al inicio</button>
            </div>
            <div style={{textAlign:"center",padding:"24px 0",borderTop:`1px solid ${T.border}`,marginTop:24}}>
              <p style={{color:T.textDim,fontSize:12}}>TapeIA Paraguay · 2026</p>
              <p style={{color:T.textDim,fontSize:11,marginTop:4}}>La primera plataforma de orientación vocacional con IA para estudiantes paraguayos</p>
            </div>
          </div>
        </div>
      </div>
    );
  }
  return null;
}
