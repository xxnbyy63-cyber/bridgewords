"use strict";
/* BridgeWords — privacy-first bilingual clinic communication cards.
   No network calls. Allergy/medication notes live only in localStorage. */

var LANG_META = {
  en: { name: "English", speech: "en-US", dir: "ltr" },
  zh: { name: "中文", speech: "zh-CN", dir: "ltr" },
  es: { name: "Español", speech: "es-ES", dir: "ltr" },
  ar: { name: "العربية", speech: "ar-SA", dir: "rtl" },
  fr: { name: "Français", speech: "fr-FR", dir: "ltr" },
  vi: { name: "Tiếng Việt", speech: "vi-VN", dir: "ltr" }
};

var STR = {
  en: {
    tagline: "Be understood at the clinic — no account, no data leaves this device.",
    patientView: "Patient view", clinicView: "Clinic view",
    languages: "Languages", iSpeak: "I speak", clinicSpeaks: "Clinic speaks",
    howFeel: "How do you feel?", wherePain: "Where is the problem?",
    painLevel: "Pain level", iNeed: "I need…",
    myNotes: "My allergy & medication notes",
    notesPrivacy: "Stored only in this browser (localStorage). Never uploaded, never sent anywhere. Clear them any time.",
    allergies: "Allergies (e.g. penicillin, peanuts)",
    medications: "Medications I take (e.g. metformin 500mg)",
    clearNotes: "Erase my notes from this device",
    showCard: "Show this card", speakAloud: "Speak aloud for staff",
    printCard: "Print emergency card",
    notMedical: "BridgeWords helps you communicate. It does not diagnose or replace an interpreter or medical advice. In an emergency, call your local emergency number.",
    clinicAsk: "Clinic staff: tap a question to show & speak it in the patient's language",
    speakQuestion: "Speak question",
    footer: "Works offline after first load. No accounts, no tracking, no uploads.",
    copySummary: "Copy text summary", copied: "Summary copied — paste it anywhere.",
    showStaff: "Show to staff (fullscreen)", exitStaff: "Tap to exit",
    largeText: "Large text",
    impactTitle: "Impact on this device (local demo data)",
    impactNote: "Counted only in this browser to show how the app is used. Nothing is uploaded or shared.",
    impactCards: "cards shown or shared", impactLangs: "languages used",
    impactReset: "Reset counters",
    forStaff: "For clinic staff", inYourLang: "What this says in your language",
    help: "I need help. I don't speak your language well.",
    symptomSentence: "I have {symptom}.",
    areaSentence: "The problem is in my {area}.",
    painSentence: "My pain level is {n} out of 10.",
    needSentence: "I need: {needs}.",
    allergySentence: "⚠ Allergies: {value}",
    medSentence: "Medications I take: {value}",
    noSymptom: "Please help me. I need medical care.",
    emergencyTitle: "Emergency — tap to show immediately",
    durationTitle: "When did it start?",
    durationSentence: "It started {duration}.",
    saveFavorite: "Save this card as favorite", favoritesTitle: "My favorite cards",
    favoriteSaved: "Favorite saved on this device.", favoriteEmpty: "No favorites yet. Build a card and save it for next time.",
    deleteFavorite: "Delete", installApp: "Install app",
    speechUnavailable: "No voice for this language on this device — please show the card instead.",
    copyFailed: "Copy failed — long-press the card text to copy it manually.",
    durations: { just_now: "just now", hours: "a few hours ago", today: "today", days: "a few days ago", week: "more than a week ago" },
    emergency: {
      ambulance: "Call an ambulance, please!",
      help_now: "I need help right now!",
      cant_breathe: "I cannot breathe!",
      faint: "I feel like I am going to faint.",
      pregnant_pain: "I am pregnant and in pain."
    },
    symptoms: {
      chest_pain: "chest pain", fever: "a fever", cough: "a cough",
      headache: "a headache", stomach_pain: "stomach pain", nausea: "nausea / I feel like vomiting",
      dizziness: "dizziness", bleeding: "bleeding", injury: "an injury",
      breathing: "difficulty breathing", allergic: "an allergic reaction", toothache: "a toothache", sore_throat: "a sore throat", ear_pain: "ear pain", rash: "a rash", diarrhea: "diarrhea", swelling: "swelling", fainted: "I fainted"
    },
    areas: { head: "head", chest: "chest", abdomen: "abdomen", back: "back", arm: "arm", leg: "leg" },
    needs: {
      doctor: "a doctor", nurse: "a nurse", interpreter: "an interpreter",
      water: "water", toilet: "the toilet", pain_relief: "pain relief",
      lie_down: "to lie down", family: "to contact my family", wheelchair: "a wheelchair", pharmacy: "a pharmacy", appointment: "to make an appointment", insurance: "help with insurance / ID paperwork"
    },
    questions: {
      where: "Where does it hurt?", when: "When did it start?",
      allergy: "Are you allergic to any medicine?", meds: "What medicine do you take?",
      pregnant: "Is there a chance you are pregnant?", wait: "Please wait here. The doctor is coming.",
      tests: "We need to run some tests.", breath: "Please take a deep breath.", fever_q: "Do you have a fever?", blood_thinners: "Are you taking blood thinners?", insurance_id: "Do you have insurance or an ID card?", follow_up: "Please come back for a follow-up visit.", getting_worse: "Is the pain getting worse?", eaten: "Have you eaten or drunk anything today?"
    }
  },
  zh: {
    tagline: "在诊所也能被听懂——无需账号，数据不离开这台设备。",
    patientView: "患者视图", clinicView: "医护视图",
    languages: "语言", iSpeak: "我的语言", clinicSpeaks: "医护的语言",
    howFeel: "你哪里不舒服？", wherePain: "问题在哪个部位？",
    painLevel: "疼痛程度", iNeed: "我需要…",
    myNotes: "我的过敏与用药备注",
    notesPrivacy: "只保存在这个浏览器里（localStorage），绝不上传、绝不发送到任何地方，可随时清除。",
    allergies: "过敏（例如：青霉素、花生）",
    medications: "我正在服用的药物（例如：二甲双胍 500mg）",
    clearNotes: "从这台设备上清除我的备注",
    showCard: "出示这张卡片", speakAloud: "朗读给医护人员听",
    printCard: "打印急诊卡",
    notMedical: "BridgeWords 只帮助沟通，不能诊断，也不能替代翻译人员或医疗建议。紧急情况请拨打当地急救电话。",
    clinicAsk: "医护人员：点一个问题，用患者的语言显示并朗读",
    speakQuestion: "朗读问题",
    footer: "首次加载后可离线使用。无账号、无追踪、无上传。",
    copySummary: "复制文字摘要", copied: "摘要已复制，可粘贴到任何地方。",
    showStaff: "出示给医护（全屏）", exitStaff: "点按退出",
    largeText: "大字体",
    impactTitle: "本设备使用情况（本地演示数据）",
    impactNote: "仅在本浏览器内计数，用于展示应用使用情况，不上传、不分享。",
    impactCards: "张卡片已出示或分享", impactLangs: "种语言已使用",
    impactReset: "重置计数",
    forStaff: "给医护人员看", inYourLang: "这句话在你的语言里是",
    help: "我需要帮助。我不太会说你们的语言。",
    symptomSentence: "我有{symptom}。",
    areaSentence: "问题在我的{area}。",
    painSentence: "我的疼痛程度是 10 分中的 {n} 分。",
    needSentence: "我需要：{needs}。",
    allergySentence: "⚠ 过敏：{value}",
    medSentence: "我正在服用的药物：{value}",
    noSymptom: "请帮助我。我需要医疗救治。",
    emergencyTitle: "紧急情况——点按立即出示",
    durationTitle: "什么时候开始的？",
    durationSentence: "是{duration}开始的。",
    saveFavorite: "把这张卡存为收藏", favoritesTitle: "我的收藏卡片",
    favoriteSaved: "已收藏到这台设备。", favoriteEmpty: "还没有收藏。做一张卡片存下来，下次直接用。",
    deleteFavorite: "删除", installApp: "安装应用",
    speechUnavailable: "这台设备没有这种语言的语音——请直接出示卡片。",
    copyFailed: "复制失败——请长按卡片文字手动复制。",
    durations: { just_now: "刚刚", hours: "几小时前", today: "今天", days: "几天前", week: "一周多以前" },
    emergency: {
      ambulance: "请叫救护车！",
      help_now: "我现在就需要帮助！",
      cant_breathe: "我喘不上气！",
      faint: "我感觉要晕倒了。",
      pregnant_pain: "我怀孕了，而且很痛。"
    },
    symptoms: {
      chest_pain: "胸痛", fever: "发烧", cough: "咳嗽",
      headache: "头痛", stomach_pain: "肚子痛", nausea: "恶心 / 想吐",
      dizziness: "头晕", bleeding: "出血", injury: "外伤",
      breathing: "呼吸困难", allergic: "过敏反应", toothache: "牙痛", sore_throat: "喉咙痛", ear_pain: "耳朵痛", rash: "皮疹", diarrhea: "腹泻", swelling: "肿胀", fainted: "我晕倒过"
    },
    areas: { head: "头部", chest: "胸部", abdomen: "腹部", back: "背部", arm: "手臂", leg: "腿部" },
    needs: {
      doctor: "医生", nurse: "护士", interpreter: "翻译人员",
      water: "水", toilet: "卫生间", pain_relief: "止痛",
      lie_down: "躺下休息", family: "联系我的家人", wheelchair: "轮椅", pharmacy: "药房", appointment: "预约", insurance: "保险/证件手续方面的帮助"
    },
    questions: {
      where: "哪里痛？", when: "什么时候开始的？",
      allergy: "你对什么药物过敏吗？", meds: "你在吃什么药？",
      pregnant: "你有可能怀孕吗？", wait: "请在这里等一下，医生马上来。",
      tests: "我们需要做一些检查。", breath: "请深呼吸。", fever_q: "你发烧吗？", blood_thinners: "你在吃抗凝血药吗？", insurance_id: "你有医保卡或身份证件吗？", follow_up: "请回来复诊。", getting_worse: "疼痛在加重吗？", eaten: "你今天吃过或喝过东西吗？"
    }
  },
  es: {
    tagline: "Hazte entender en la clínica: sin cuenta y sin que tus datos salgan de este dispositivo.",
    patientView: "Vista del paciente", clinicView: "Vista de la clínica",
    languages: "Idiomas", iSpeak: "Yo hablo", clinicSpeaks: "La clínica habla",
    howFeel: "¿Cómo te sientes?", wherePain: "¿Dónde está el problema?",
    painLevel: "Nivel de dolor", iNeed: "Necesito…",
    myNotes: "Mis notas de alergias y medicamentos",
    notesPrivacy: "Se guardan solo en este navegador (localStorage). Nunca se suben ni se envían a ningún sitio. Puedes borrarlas cuando quieras.",
    allergies: "Alergias (p. ej., penicilina, cacahuetes)",
    medications: "Medicamentos que tomo (p. ej., metformina 500 mg)",
    clearNotes: "Borrar mis notas de este dispositivo",
    showCard: "Muestra esta tarjeta", speakAloud: "Leer en voz alta para el personal",
    printCard: "Imprimir tarjeta de emergencia",
    notMedical: "BridgeWords ayuda a comunicarte. No diagnostica ni sustituye a un intérprete o al consejo médico. En una emergencia, llama al número local de emergencias.",
    clinicAsk: "Personal de la clínica: toca una pregunta para mostrarla y leerla en el idioma del paciente",
    speakQuestion: "Leer la pregunta",
    footer: "Funciona sin conexión tras la primera carga. Sin cuentas, sin rastreo, sin subidas.",
    copySummary: "Copiar resumen de texto", copied: "Resumen copiado: pégalo donde quieras.",
    showStaff: "Mostrar al personal (pantalla completa)", exitStaff: "Toca para salir",
    largeText: "Texto grande",
    impactTitle: "Impacto en este dispositivo (datos locales de demostración)",
    impactNote: "Se cuenta solo en este navegador para mostrar el uso de la app. Nada se sube ni se comparte.",
    impactCards: "tarjetas mostradas o compartidas", impactLangs: "idiomas usados",
    impactReset: "Reiniciar contadores",
    forStaff: "Para el personal de la clínica", inYourLang: "Esto dice en tu idioma",
    help: "Necesito ayuda. No hablo bien su idioma.",
    symptomSentence: "Tengo {symptom}.",
    areaSentence: "El problema está en mi {area}.",
    painSentence: "Mi nivel de dolor es {n} de 10.",
    needSentence: "Necesito: {needs}.",
    allergySentence: "⚠ Alergias: {value}",
    medSentence: "Medicamentos que tomo: {value}",
    noSymptom: "Por favor, ayúdeme. Necesito atención médica.",
    emergencyTitle: "Emergencia: toca para mostrar de inmediato",
    durationTitle: "¿Cuándo empezó?",
    durationSentence: "Empezó {duration}.",
    saveFavorite: "Guardar esta tarjeta como favorita", favoritesTitle: "Mis tarjetas favoritas",
    favoriteSaved: "Favorita guardada en este dispositivo.", favoriteEmpty: "Aún no hay favoritas. Crea una tarjeta y guárdala para la próxima vez.",
    deleteFavorite: "Eliminar", installApp: "Instalar la app",
    speechUnavailable: "Este dispositivo no tiene voz para este idioma: muestra la tarjeta.",
    copyFailed: "No se pudo copiar: mantén pulsado el texto de la tarjeta para copiarlo manualmente.",
    durations: { just_now: "ahora mismo", hours: "hace unas horas", today: "hoy", days: "hace unos días", week: "hace más de una semana" },
    emergency: {
      ambulance: "¡Llame a una ambulancia, por favor!",
      help_now: "¡Necesito ayuda ahora mismo!",
      cant_breathe: "¡No puedo respirar!",
      faint: "Siento que me voy a desmayar.",
      pregnant_pain: "Estoy embarazada y tengo dolor."
    },
    symptoms: {
      chest_pain: "dolor en el pecho", fever: "fiebre", cough: "tos",
      headache: "dolor de cabeza", stomach_pain: "dolor de estómago", nausea: "náuseas / ganas de vomitar",
      dizziness: "mareos", bleeding: "sangrado", injury: "una lesión",
      breathing: "dificultad para respirar", allergic: "una reacción alérgica", toothache: "dolor de muelas", sore_throat: "dolor de garganta", ear_pain: "dolor de oído", rash: "una erupción en la piel", diarrhea: "diarrea", swelling: "hinchazón", fainted: "Me desmayé"
    },
    areas: { head: "cabeza", chest: "pecho", abdomen: "abdomen", back: "espalda", arm: "brazo", leg: "pierna" },
    needs: {
      doctor: "un médico", nurse: "una enfermera", interpreter: "un intérprete",
      water: "agua", toilet: "el baño", pain_relief: "algo para el dolor",
      lie_down: "acostarme", family: "contactar a mi familia", wheelchair: "una silla de ruedas", pharmacy: "una farmacia", appointment: "pedir una cita", insurance: "ayuda con el seguro / documentos"
    },
    questions: {
      where: "¿Dónde le duele?", when: "¿Cuándo empezó?",
      allergy: "¿Tiene alergia a algún medicamento?", meds: "¿Qué medicamentos toma?",
      pregnant: "¿Existe la posibilidad de que esté embarazada?", wait: "Espere aquí, por favor. El médico viene en camino.",
      tests: "Necesitamos hacer algunas pruebas.", breath: "Respire hondo, por favor.", fever_q: "¿Tiene fiebre?", blood_thinners: "¿Toma anticoagulantes?", insurance_id: "¿Tiene seguro o un documento de identidad?", follow_up: "Vuelva para una visita de seguimiento, por favor.", getting_worse: "¿El dolor está empeorando?", eaten: "¿Ha comido o bebido algo hoy?"
    }
  },
  ar: {
    tagline: "اجعلهم يفهمونك في العيادة — بدون حساب، ولا تغادر بياناتك هذا الجهاز.",
    patientView: "عرض المريض", clinicView: "عرض العيادة",
    languages: "اللغات", iSpeak: "أنا أتكلم", clinicSpeaks: "العيادة تتكلم",
    howFeel: "كيف تشعر؟", wherePain: "أين المشكلة؟",
    painLevel: "مستوى الألم", iNeed: "أحتاج إلى…",
    myNotes: "ملاحظات الحساسية والأدوية",
    notesPrivacy: "تُحفظ فقط في هذا المتصفح (localStorage). لا تُرفع أبدًا ولا تُرسل إلى أي مكان. يمكنك حذفها في أي وقت.",
    allergies: "الحساسية (مثلًا: البنسلين، الفول السوداني)",
    medications: "الأدوية التي أتناولها (مثلًا: ميتفورمين 500 ملغ)",
    clearNotes: "حذف ملاحظاتي من هذا الجهاز",
    showCard: "أرِ هذه البطاقة", speakAloud: "النطق بصوت عالٍ للطاقم",
    printCard: "طباعة بطاقة الطوارئ",
    notMedical: "يساعدك BridgeWords على التواصل. لا يشخّص ولا يحل محل المترجم أو المشورة الطبية. في حالات الطوارئ اتصل برقم الطوارئ المحلي.",
    clinicAsk: "طاقم العيادة: اضغط سؤالًا لعرضه ونطقه بلغة المريض",
    speakQuestion: "نطق السؤال",
    footer: "يعمل دون اتصال بعد التحميل الأول. بدون حسابات أو تتبع أو رفع بيانات.",
    copySummary: "نسخ ملخص نصي", copied: "تم نسخ الملخص — الصقه في أي مكان.",
    showStaff: "الإظهار للطاقم (ملء الشاشة)", exitStaff: "اضغط للخروج",
    largeText: "نص كبير",
    impactTitle: "الأثر على هذا الجهاز (بيانات تجريبية محلية)",
    impactNote: "يُحسب فقط في هذا المتصفح لإظهار كيفية استخدام التطبيق. لا يُرفع أو يُشارك أي شيء.",
    impactCards: "بطاقة تم عرضها أو مشاركتها", impactLangs: "لغة تم استخدامها",
    impactReset: "إعادة تعيين العدّادات",
    forStaff: "لطاقم العيادة", inYourLang: "هذا ما تقوله بلغتك",
    help: "أحتاج إلى مساعدة. لا أتكلم لغتكم جيدًا.",
    symptomSentence: "أعاني من {symptom}.",
    areaSentence: "المشكلة في {area}.",
    painSentence: "مستوى الألم لدي {n} من 10.",
    needSentence: "أحتاج إلى: {needs}.",
    allergySentence: "⚠ الحساسية: {value}",
    medSentence: "الأدوية التي أتناولها: {value}",
    noSymptom: "من فضلك ساعدني. أحتاج إلى رعاية طبية.",
    emergencyTitle: "طوارئ — اضغط للإظهار فورًا",
    durationTitle: "متى بدأ هذا؟",
    durationSentence: "بدأ {duration}.",
    saveFavorite: "حفظ هذه البطاقة كمفضلة", favoritesTitle: "بطاقاتي المفضلة",
    favoriteSaved: "تم حفظ المفضلة على هذا الجهاز.", favoriteEmpty: "لا توجد مفضلات بعد. أنشئ بطاقة واحفظها للمرة القادمة.",
    deleteFavorite: "حذف", installApp: "تثبيت التطبيق",
    speechUnavailable: "لا يوجد صوت لهذه اللغة على هذا الجهاز — من فضلك أرِ البطاقة بدلًا من ذلك.",
    copyFailed: "فشل النسخ — اضغط مطولًا على نص البطاقة لنسخه يدويًا.",
    durations: { just_now: "الآن", hours: "قبل بضع ساعات", today: "اليوم", days: "قبل بضعة أيام", week: "قبل أكثر من أسبوع" },
    emergency: {
      ambulance: "اتصل بسيارة إسعاف من فضلك!",
      help_now: "أحتاج إلى مساعدة الآن!",
      cant_breathe: "لا أستطيع التنفس!",
      faint: "أشعر أنني سأفقد الوعي.",
      pregnant_pain: "أنا حامل وأشعر بالألم."
    },
    symptoms: {
      chest_pain: "ألم في الصدر", fever: "حمى", cough: "سعال",
      headache: "صداع", stomach_pain: "ألم في المعدة", nausea: "غثيان / رغبة في التقيؤ",
      dizziness: "دوخة", bleeding: "نزيف", injury: "إصابة",
      breathing: "صعوبة في التنفس", allergic: "رد فعل تحسسي", toothache: "ألم في الأسنان", sore_throat: "التهاب في الحلق", ear_pain: "ألم في الأذن", rash: "طفح جلدي", diarrhea: "إسهال", swelling: "تورم", fainted: "أغمي عليّ"
    },
    areas: { head: "الرأس", chest: "الصدر", abdomen: "البطن", back: "الظهر", arm: "الذراع", leg: "الساق" },
    needs: {
      doctor: "طبيب", nurse: "ممرضة", interpreter: "مترجم",
      water: "ماء", toilet: "المرحاض", pain_relief: "مسكن للألم",
      lie_down: "الاستلقاء", family: "الاتصال بعائلتي", wheelchair: "كرسي متحرك", pharmacy: "صيدلية", appointment: "حجز موعد", insurance: "مساعدة في التأمين / الأوراق"
    },
    questions: {
      where: "أين يؤلمك؟", when: "متى بدأ هذا؟",
      allergy: "هل لديك حساسية من أي دواء؟", meds: "ما الأدوية التي تتناولها؟",
      pregnant: "هل هناك احتمال أن تكوني حاملًا؟", wait: "من فضلك انتظر هنا. الطبيب قادم.",
      tests: "نحتاج إلى إجراء بعض الفحوصات.", breath: "من فضلك خذ نفسًا عميقًا.", fever_q: "هل لديك حمى؟", blood_thinners: "هل تتناول أدوية مميعة للدم؟", insurance_id: "هل لديك تأمين أو بطاقة هوية؟", follow_up: "من فضلك عد لزيارة متابعة.", getting_worse: "هل الألم يزداد سوءًا؟", eaten: "هل أكلت أو شربت شيئًا اليوم؟"
    }
  },
  fr: {
    tagline: "Faites-vous comprendre à la clinique — sans compte, aucune donnée ne quitte cet appareil.",
    patientView: "Vue patient", clinicView: "Vue clinique",
    languages: "Langues", iSpeak: "Je parle", clinicSpeaks: "La clinique parle",
    howFeel: "Comment vous sentez-vous ?", wherePain: "Où est le problème ?",
    painLevel: "Niveau de douleur", iNeed: "J'ai besoin de…",
    myNotes: "Mes notes d'allergies et de médicaments",
    notesPrivacy: "Enregistrées uniquement dans ce navigateur (localStorage). Jamais envoyées ni téléversées. Effaçables à tout moment.",
    allergies: "Allergies (ex. pénicilline, arachides)",
    medications: "Médicaments que je prends (ex. metformine 500 mg)",
    clearNotes: "Effacer mes notes de cet appareil",
    showCard: "Montrez cette carte", speakAloud: "Lire à voix haute pour le personnel",
    printCard: "Imprimer la carte d'urgence",
    notMedical: "BridgeWords aide à communiquer. Il ne pose pas de diagnostic et ne remplace ni un interprète ni un avis médical. En cas d'urgence, appelez le numéro d'urgence local.",
    clinicAsk: "Personnel de la clinique : touchez une question pour l'afficher et la lire dans la langue du patient",
    speakQuestion: "Lire la question",
    footer: "Fonctionne hors ligne après le premier chargement. Sans compte, sans suivi, sans envoi.",
    copySummary: "Copier le résumé texte", copied: "Résumé copié — collez-le où vous voulez.",
    showStaff: "Montrer au personnel (plein écran)", exitStaff: "Touchez pour quitter",
    largeText: "Grand texte",
    impactTitle: "Impact sur cet appareil (données locales de démonstration)",
    impactNote: "Compté uniquement dans ce navigateur pour montrer l'utilisation de l'app. Rien n'est envoyé ni partagé.",
    impactCards: "cartes montrées ou partagées", impactLangs: "langues utilisées",
    impactReset: "Réinitialiser les compteurs",
    forStaff: "Pour le personnel de la clinique", inYourLang: "Voici ce que cela dit dans votre langue",
    help: "J'ai besoin d'aide. Je ne parle pas bien votre langue.",
    symptomSentence: "J'ai {symptom}.",
    areaSentence: "Le problème est dans {area}.",
    painSentence: "Mon niveau de douleur est de {n} sur 10.",
    needSentence: "J'ai besoin de : {needs}.",
    allergySentence: "⚠ Allergies : {value}",
    medSentence: "Médicaments que je prends : {value}",
    noSymptom: "Aidez-moi, s'il vous plaît. J'ai besoin de soins médicaux.",
    emergencyTitle: "Urgence — touchez pour montrer immédiatement",
    durationTitle: "Quand cela a-t-il commencé ?",
    durationSentence: "Cela a commencé {duration}.",
    saveFavorite: "Enregistrer cette carte en favori", favoritesTitle: "Mes cartes favorites",
    favoriteSaved: "Favori enregistré sur cet appareil.", favoriteEmpty: "Aucun favori pour l’instant. Créez une carte et enregistrez-la pour la prochaine fois.",
    deleteFavorite: "Supprimer", installApp: "Installer l’application",
    speechUnavailable: "Aucune voix pour cette langue sur cet appareil — montrez la carte à la place.",
    copyFailed: "Copie impossible — appuyez longuement sur le texte de la carte pour le copier manuellement.",
    durations: { just_now: "à l’instant", hours: "il y a quelques heures", today: "aujourd’hui", days: "il y a quelques jours", week: "il y a plus d’une semaine" },
    emergency: {
      ambulance: "Appelez une ambulance, s’il vous plaît !",
      help_now: "J’ai besoin d’aide tout de suite !",
      cant_breathe: "Je ne peux pas respirer !",
      faint: "J’ai l’impression que je vais m’évanouir.",
      pregnant_pain: "Je suis enceinte et j’ai mal."
    },
    symptoms: {
      chest_pain: "une douleur à la poitrine", fever: "de la fièvre", cough: "une toux",
      headache: "un mal de tête", stomach_pain: "un mal au ventre", nausea: "des nausées / envie de vomir",
      dizziness: "des vertiges", bleeding: "un saignement", injury: "une blessure",
      breathing: "des difficultés à respirer", allergic: "une réaction allergique", toothache: "un mal de dents", sore_throat: "un mal de gorge", ear_pain: "un mal d’oreille", rash: "une éruption cutanée", diarrhea: "une diarrhée", swelling: "un gonflement", fainted: "Je me suis évanoui(e)"
    },
    areas: { head: "la tête", chest: "la poitrine", abdomen: "l'abdomen", back: "le dos", arm: "le bras", leg: "la jambe" },
    needs: {
      doctor: "un médecin", nurse: "une infirmière", interpreter: "un interprète",
      water: "de l'eau", toilet: "les toilettes", pain_relief: "un antidouleur",
      lie_down: "m'allonger", family: "contacter ma famille", wheelchair: "un fauteuil roulant", pharmacy: "une pharmacie", appointment: "prendre un rendez-vous", insurance: "de l’aide pour l’assurance / les papiers"
    },
    questions: {
      where: "Où avez-vous mal ?", when: "Quand cela a-t-il commencé ?",
      allergy: "Êtes-vous allergique à un médicament ?", meds: "Quels médicaments prenez-vous ?",
      pregnant: "Est-il possible que vous soyez enceinte ?", wait: "Attendez ici, s'il vous plaît. Le médecin arrive.",
      tests: "Nous devons faire quelques examens.", breath: "Respirez profondément, s'il vous plaît.", fever_q: "Avez-vous de la fièvre ?", blood_thinners: "Prenez-vous des anticoagulants ?", insurance_id: "Avez-vous une assurance ou une pièce d’identité ?", follow_up: "Revenez pour une visite de suivi, s’il vous plaît.", getting_worse: "La douleur s’aggrave-t-elle ?", eaten: "Avez-vous mangé ou bu quelque chose aujourd’hui ?"
    }
  },
  vi: {
    tagline: "Được hiểu tại phòng khám — không cần tài khoản, dữ liệu không rời khỏi thiết bị này.",
    patientView: "Giao diện bệnh nhân", clinicView: "Giao diện phòng khám",
    languages: "Ngôn ngữ", iSpeak: "Tôi nói", clinicSpeaks: "Phòng khám nói",
    howFeel: "Bạn cảm thấy thế nào?", wherePain: "Vấn đề ở đâu?",
    painLevel: "Mức độ đau", iNeed: "Tôi cần…",
    myNotes: "Ghi chú dị ứng và thuốc của tôi",
    notesPrivacy: "Chỉ lưu trong trình duyệt này (localStorage). Không bao giờ tải lên hay gửi đi đâu. Xóa bất cứ lúc nào.",
    allergies: "Dị ứng (ví dụ: penicillin, đậu phộng)",
    medications: "Thuốc tôi đang dùng (ví dụ: metformin 500mg)",
    clearNotes: "Xóa ghi chú của tôi khỏi thiết bị này",
    showCard: "Đưa thẻ này cho nhân viên xem", speakAloud: "Đọc to cho nhân viên nghe",
    printCard: "In thẻ cấp cứu",
    notMedical: "BridgeWords giúp bạn giao tiếp. Ứng dụng không chẩn đoán và không thay thế thông dịch viên hay tư vấn y tế. Khi khẩn cấp, hãy gọi số cấp cứu địa phương.",
    clinicAsk: "Nhân viên phòng khám: chạm vào câu hỏi để hiển thị và đọc bằng ngôn ngữ của bệnh nhân",
    speakQuestion: "Đọc câu hỏi",
    footer: "Hoạt động ngoại tuyến sau lần tải đầu tiên. Không tài khoản, không theo dõi, không tải lên.",
    copySummary: "Sao chép bản tóm tắt", copied: "Đã sao chép bản tóm tắt — dán ở bất cứ đâu.",
    showStaff: "Đưa nhân viên xem (toàn màn hình)", exitStaff: "Chạm để thoát",
    largeText: "Chữ lớn",
    impactTitle: "Mức sử dụng trên thiết bị này (dữ liệu demo tại chỗ)",
    impactNote: "Chỉ đếm trong trình duyệt này để minh họa cách dùng ứng dụng. Không tải lên hay chia sẻ bất cứ điều gì.",
    impactCards: "thẻ đã hiển thị hoặc chia sẻ", impactLangs: "ngôn ngữ đã dùng",
    impactReset: "Đặt lại bộ đếm",
    forStaff: "Dành cho nhân viên phòng khám", inYourLang: "Nội dung này theo ngôn ngữ của bạn là",
    help: "Tôi cần giúp đỡ. Tôi không nói tốt ngôn ngữ của bạn.",
    symptomSentence: "Tôi bị {symptom}.",
    areaSentence: "Vấn đề ở {area} của tôi.",
    painSentence: "Mức độ đau của tôi là {n} trên 10.",
    needSentence: "Tôi cần: {needs}.",
    allergySentence: "⚠ Dị ứng: {value}",
    medSentence: "Thuốc tôi đang dùng: {value}",
    noSymptom: "Xin hãy giúp tôi. Tôi cần được chăm sóc y tế.",
    emergencyTitle: "Khẩn cấp — chạm để hiển thị ngay",
    durationTitle: "Bắt đầu từ khi nào?",
    durationSentence: "Bắt đầu {duration}.",
    saveFavorite: "Lưu thẻ này vào mục yêu thích", favoritesTitle: "Thẻ yêu thích của tôi",
    favoriteSaved: "Đã lưu vào thiết bị này.", favoriteEmpty: "Chưa có thẻ yêu thích. Hãy tạo một thẻ và lưu lại cho lần sau.",
    deleteFavorite: "Xóa", installApp: "Cài đặt ứng dụng",
    speechUnavailable: "Thiết bị này không có giọng cho ngôn ngữ này — hãy đưa thẻ cho nhân viên xem.",
    copyFailed: "Sao chép thất bại — nhấn giữ văn bản trên thẻ để sao chép thủ công.",
    durations: { just_now: "vừa mới", hours: "vài giờ trước", today: "hôm nay", days: "vài ngày trước", week: "hơn một tuần trước" },
    emergency: {
      ambulance: "Xin gọi xe cấp cứu!",
      help_now: "Tôi cần giúp đỡ ngay bây giờ!",
      cant_breathe: "Tôi không thở được!",
      faint: "Tôi cảm thấy sắp ngất.",
      pregnant_pain: "Tôi đang mang thai và bị đau."
    },
    symptoms: {
      chest_pain: "đau ngực", fever: "sốt", cough: "ho",
      headache: "đau đầu", stomach_pain: "đau bụng", nausea: "buồn nôn / muốn nôn",
      dizziness: "chóng mặt", bleeding: "chảy máu", injury: "chấn thương",
      breathing: "khó thở", allergic: "phản ứng dị ứng", toothache: "đau răng", sore_throat: "đau họng", ear_pain: "đau tai", rash: "phát ban", diarrhea: "tiêu chảy", swelling: "sưng", fainted: "Tôi đã ngất"
    },
    areas: { head: "đầu", chest: "ngực", abdomen: "bụng", back: "lưng", arm: "tay", leg: "chân" },
    needs: {
      doctor: "bác sĩ", nurse: "y tá", interpreter: "thông dịch viên",
      water: "nước", toilet: "nhà vệ sinh", pain_relief: "thuốc giảm đau",
      lie_down: "nằm xuống", family: "liên lạc với gia đình tôi", wheelchair: "xe lăn", pharmacy: "nhà thuốc", appointment: "đặt lịch hẹn", insurance: "giúp đỡ về bảo hiểm / giấy tờ"
    },
    questions: {
      where: "Bạn đau ở đâu?", when: "Bắt đầu từ khi nào?",
      allergy: "Bạn có dị ứng với thuốc nào không?", meds: "Bạn đang dùng thuốc gì?",
      pregnant: "Bạn có khả năng đang mang thai không?", wait: "Xin chờ ở đây. Bác sĩ sắp đến.",
      tests: "Chúng ta cần làm một số xét nghiệm.", breath: "Xin hít thở sâu.", fever_q: "Bạn có sốt không?", blood_thinners: "Bạn có đang dùng thuốc chống đông máu không?", insurance_id: "Bạn có bảo hiểm hoặc giấy tờ tùy thân không?", follow_up: "Xin quay lại tái khám.", getting_worse: "Cơn đau có nặng hơn không?", eaten: "Hôm nay bạn đã ăn hoặc uống gì chưa?"
    }
  }
};


/* Real-world additions: answers, scenarios, quick-pick safety notes.
   Kept as reviewed fixed phrases in all six languages; merged into STR so
   parity tests cover every key. Communication only — no medical advice. */
var EXTRA_STR = {
  en: {
    answerBoard:"Answer staff — tap one", answerHint:"Big answers you can show when speaking is hard.",
    numberPad:"Show a number", clearNumber:"Clear", backspace:"Delete last digit", showNumber:"Show number",
    numberSentence:"The number is {n}.", scenarioTitle:"Common situations", scenarioHint:"Tap a phrase for the pharmacy, discharge desk, or registration.",
    quickAllergies:"Quick-pick allergies", quickMeds:"Quick-pick medicines I take",
    sunlightMode:"Sunlight mode", reduceMotion:"Reduce motion", offlineReady:"Offline ready", offlineNow:"You are offline — BridgeWords still works",
    showCardNow:"Show card", staffTapAnswer:"Please tap your answer.", walletTitle:"Wallet card", walletHint:"Print this small card for a wallet or phone case. It shows emergency phrases and your allergy / medicine notes.",
    printWallet:"Print wallet card", emergencyPhrases:"Emergency phrases", myAllergiesMeds:"My allergies & medicines",
    quickNav:"Quick shortcuts", navEmergency:"Emergency", navAnswer:"Answer", navScenario:"Situations", navCard:"My card",
    answers:{yes:"Yes",no:"No",not_sure:"I don't know",dont_understand:"I don't understand",write_down:"Please write it down.",speak_slowly:"Please speak slowly.",need_interpreter:"I need an interpreter.",point_here:"I will point to where it hurts."},
    allergyOptions:{penicillin:"penicillin",peanuts:"peanuts",shellfish:"shellfish",latex:"latex",nsaids:"ibuprofen / NSAID painkillers",contrast_dye:"contrast dye"},
    medOptions:{insulin:"insulin",inhaler:"asthma inhaler",blood_thinner:"blood thinners",blood_pressure:"blood-pressure medicine",diabetes_med:"diabetes medicine",heart_med:"heart medicine"},
    scenarioGroups:{pharmacy:"Pharmacy",discharge:"Leaving hospital",registration:"Registration desk"},
    scenarioPhrases:{
      pharm_refill:"I need a refill of this medicine.",pharm_how_often:"How often should I take this medicine?",pharm_side_effect:"I think this medicine is causing a side effect.",pharm_generic:"Is there a lower-cost generic option?",
      discharge_return:"When should I come back?",discharge_how_take:"Please show me how to take this medicine at home.",discharge_followup:"Please write down my follow-up appointment.",discharge_warning:"What warning signs mean I should return immediately?",
      reg_no_insurance:"I do not have insurance.",reg_interpreter:"I need an interpreter, please.",reg_contact_family:"Please contact my family.",reg_help_form:"Please help me fill in this form."
    },
    questions:{point_hurt:"Please point to where it hurts."}
  },
  zh: {
    answerBoard:"回答医护——点一个", answerHint:"说话困难时，可以直接出示这些大字回答。",
    numberPad:"出示数字", clearNumber:"清除", backspace:"删除最后一位", showNumber:"出示数字",
    numberSentence:"数字是 {n}。", scenarioTitle:"常见场景", scenarioHint:"在药房、出院窗口或登记处，点一句直接出示。",
    quickAllergies:"快速选择过敏", quickMeds:"快速选择我服用的药物",
    sunlightMode:"强光模式", reduceMotion:"减少动态效果", offlineReady:"可离线使用", offlineNow:"当前离线——BridgeWords 仍可使用",
    showCardNow:"出示卡片", staffTapAnswer:"请点选你的回答。", walletTitle:"钱包卡", walletHint:"把这张小卡打印出来放进钱包或手机壳，上面有紧急短语和你的过敏/用药备注。",
    printWallet:"打印钱包卡", emergencyPhrases:"紧急短语", myAllergiesMeds:"我的过敏与药物",
    quickNav:"快捷入口", navEmergency:"紧急", navAnswer:"回答", navScenario:"场景", navCard:"我的卡片",
    answers:{yes:"是的",no:"不是",not_sure:"我不知道",dont_understand:"我听不懂",write_down:"请写下来。",speak_slowly:"请说慢一点。",need_interpreter:"我需要翻译人员。",point_here:"我来指哪里痛。"},
    allergyOptions:{penicillin:"青霉素",peanuts:"花生",shellfish:"贝类海鲜",latex:"乳胶",nsaids:"布洛芬等非甾体止痛药",contrast_dye:"造影剂"},
    medOptions:{insulin:"胰岛素",inhaler:"哮喘吸入器",blood_thinner:"抗凝血药",blood_pressure:"降压药",diabetes_med:"糖尿病药",heart_med:"心脏药"},
    scenarioGroups:{pharmacy:"药房",discharge:"出院时",registration:"登记处"},
    scenarioPhrases:{
      pharm_refill:"我需要续配这种药。",pharm_how_often:"这种药应该多久吃一次？",pharm_side_effect:"我觉得这种药引起了副作用。",pharm_generic:"有更便宜的仿制药吗？",
      discharge_return:"我应该什么时候回来？",discharge_how_take:"请告诉我回家后这种药怎么吃。",discharge_followup:"请把我的复诊预约写下来。",discharge_warning:"出现什么危险信号时我必须马上回来？",
      reg_no_insurance:"我没有医疗保险。",reg_interpreter:"我需要翻译人员，谢谢。",reg_contact_family:"请联系我的家人。",reg_help_form:"请帮我填写这张表。"
    },
    questions:{point_hurt:"请指出哪里痛。"}
  },
  es: {
    answerBoard:"Responde al personal: toca una opción", answerHint:"Respuestas grandes para mostrar cuando hablar es difícil.",
    numberPad:"Mostrar un número", clearNumber:"Borrar", backspace:"Borrar último dígito", showNumber:"Mostrar número",
    numberSentence:"El número es {n}.", scenarioTitle:"Situaciones comunes", scenarioHint:"Toca una frase para la farmacia, el alta o el registro.",
    quickAllergies:"Alergias frecuentes", quickMeds:"Medicamentos frecuentes que tomo",
    sunlightMode:"Modo luz solar", reduceMotion:"Reducir movimiento", offlineReady:"Listo sin conexión", offlineNow:"Sin conexión: BridgeWords sigue funcionando",
    showCardNow:"Mostrar tarjeta", staffTapAnswer:"Toque su respuesta, por favor.", walletTitle:"Tarjeta de billetera", walletHint:"Imprime esta tarjeta pequeña para la billetera o la funda del teléfono. Muestra frases de emergencia y tus notas de alergias y medicamentos.",
    printWallet:"Imprimir tarjeta de billetera", emergencyPhrases:"Frases de emergencia", myAllergiesMeds:"Mis alergias y medicamentos",
    quickNav:"Accesos rápidos", navEmergency:"Emergencia", navAnswer:"Respuesta", navScenario:"Situaciones", navCard:"Mi tarjeta",
    answers:{yes:"Sí",no:"No",not_sure:"No lo sé",dont_understand:"No entiendo",write_down:"Escríbalo, por favor.",speak_slowly:"Hable despacio, por favor.",need_interpreter:"Necesito un intérprete.",point_here:"Voy a señalar dónde me duele."},
    allergyOptions:{penicillin:"penicilina",peanuts:"cacahuetes",shellfish:"mariscos",latex:"látex",nsaids:"ibuprofeno / antiinflamatorios",contrast_dye:"contraste para imágenes"},
    medOptions:{insulin:"insulina",inhaler:"inhalador para el asma",blood_thinner:"anticoagulantes",blood_pressure:"medicina para la presión arterial",diabetes_med:"medicina para la diabetes",heart_med:"medicina para el corazón"},
    scenarioGroups:{pharmacy:"Farmacia",discharge:"Al salir del hospital",registration:"Registro"},
    scenarioPhrases:{
      pharm_refill:"Necesito renovar esta medicina.",pharm_how_often:"¿Cada cuánto debo tomar esta medicina?",pharm_side_effect:"Creo que esta medicina me causa un efecto secundario.",pharm_generic:"¿Hay una opción genérica más barata?",
      discharge_return:"¿Cuándo debo volver?",discharge_how_take:"Muéstreme cómo tomar esta medicina en casa, por favor.",discharge_followup:"Escriba mi cita de seguimiento, por favor.",discharge_warning:"¿Qué señales de alarma significan que debo volver de inmediato?",
      reg_no_insurance:"No tengo seguro médico.",reg_interpreter:"Necesito un intérprete, por favor.",reg_contact_family:"Contacte a mi familia, por favor.",reg_help_form:"Ayúdeme a completar este formulario, por favor."
    },
    questions:{point_hurt:"Señale dónde le duele, por favor."}
  },
  ar: {
    answerBoard:"أجب الطاقم — اضغط إجابة", answerHint:"إجابات كبيرة يمكنك إظهارها عندما يصعب الكلام.",
    numberPad:"إظهار رقم", clearNumber:"مسح", backspace:"حذف آخر رقم", showNumber:"إظهار الرقم",
    numberSentence:"الرقم هو {n}.", scenarioTitle:"مواقف شائعة", scenarioHint:"اضغط عبارة للصيدلية أو الخروج من المستشفى أو مكتب التسجيل.",
    quickAllergies:"اختيار سريع للحساسية", quickMeds:"اختيار سريع لأدويتي",
    sunlightMode:"وضع ضوء الشمس", reduceMotion:"تقليل الحركة", offlineReady:"جاهز دون اتصال", offlineNow:"أنت دون اتصال — BridgeWords ما زال يعمل",
    showCardNow:"إظهار البطاقة", staffTapAnswer:"من فضلك اضغط إجابتك.", walletTitle:"بطاقة المحفظة", walletHint:"اطبع هذه البطاقة الصغيرة للمحفظة أو غطاء الهاتف. تعرض عبارات الطوارئ وملاحظات الحساسية والأدوية.",
    printWallet:"طباعة بطاقة المحفظة", emergencyPhrases:"عبارات الطوارئ", myAllergiesMeds:"حساسيتي وأدويتي",
    quickNav:"اختصارات سريعة", navEmergency:"طوارئ", navAnswer:"إجابة", navScenario:"مواقف", navCard:"بطاقتي",
    answers:{yes:"نعم",no:"لا",not_sure:"لا أعرف",dont_understand:"لا أفهم",write_down:"من فضلك اكتب ذلك.",speak_slowly:"من فضلك تكلم ببطء.",need_interpreter:"أحتاج إلى مترجم.",point_here:"سأشير إلى مكان الألم."},
    allergyOptions:{penicillin:"البنسلين",peanuts:"الفول السوداني",shellfish:"المحار",latex:"اللاتكس",nsaids:"الإيبوبروفين / مضادات الالتهاب",contrast_dye:"صبغة التباين"},
    medOptions:{insulin:"الأنسولين",inhaler:"بخاخ الربو",blood_thinner:"أدوية مميعة للدم",blood_pressure:"دواء ضغط الدم",diabetes_med:"دواء السكري",heart_med:"دواء القلب"},
    scenarioGroups:{pharmacy:"الصيدلية",discharge:"مغادرة المستشفى",registration:"مكتب التسجيل"},
    scenarioPhrases:{
      pharm_refill:"أحتاج إلى تجديد هذا الدواء.",pharm_how_often:"كم مرة يجب أن أتناول هذا الدواء؟",pharm_side_effect:"أعتقد أن هذا الدواء يسبب لي أثرًا جانبيًا.",pharm_generic:"هل يوجد بديل عام أرخص؟",
      discharge_return:"متى يجب أن أعود؟",discharge_how_take:"من فضلك أرني كيف أتناول هذا الدواء في المنزل.",discharge_followup:"من فضلك اكتب موعد المتابعة.",discharge_warning:"ما علامات الخطر التي تعني أن أعود فورًا؟",
      reg_no_insurance:"ليس لدي تأمين صحي.",reg_interpreter:"أحتاج إلى مترجم من فضلك.",reg_contact_family:"من فضلك اتصل بعائلتي.",reg_help_form:"من فضلك ساعدني في ملء هذا النموذج."
    },
    questions:{point_hurt:"من فضلك أشر إلى مكان الألم."}
  },
  fr: {
    answerBoard:"Répondez au personnel — touchez une réponse", answerHint:"De grandes réponses à montrer quand parler est difficile.",
    numberPad:"Montrer un nombre", clearNumber:"Effacer", backspace:"Effacer le dernier chiffre", showNumber:"Montrer le nombre",
    numberSentence:"Le nombre est {n}.", scenarioTitle:"Situations fréquentes", scenarioHint:"Touchez une phrase pour la pharmacie, la sortie ou l’enregistrement.",
    quickAllergies:"Allergies fréquentes", quickMeds:"Médicaments fréquents que je prends",
    sunlightMode:"Mode plein soleil", reduceMotion:"Réduire les animations", offlineReady:"Prêt hors ligne", offlineNow:"Vous êtes hors ligne — BridgeWords fonctionne toujours",
    showCardNow:"Montrer la carte", staffTapAnswer:"Touchez votre réponse, s’il vous plaît.", walletTitle:"Carte de portefeuille", walletHint:"Imprimez cette petite carte pour un portefeuille ou une coque de téléphone. Elle montre les phrases d’urgence et vos notes d’allergies et de médicaments.",
    printWallet:"Imprimer la carte de portefeuille", emergencyPhrases:"Phrases d’urgence", myAllergiesMeds:"Mes allergies et médicaments",
    quickNav:"Raccourcis rapides", navEmergency:"Urgence", navAnswer:"Réponse", navScenario:"Situations", navCard:"Ma carte",
    answers:{yes:"Oui",no:"Non",not_sure:"Je ne sais pas",dont_understand:"Je ne comprends pas",write_down:"Écrivez-le, s’il vous plaît.",speak_slowly:"Parlez lentement, s’il vous plaît.",need_interpreter:"J’ai besoin d’un interprète.",point_here:"Je vais montrer où j’ai mal."},
    allergyOptions:{penicillin:"pénicilline",peanuts:"arachides",shellfish:"fruits de mer",latex:"latex",nsaids:"ibuprofène / anti-inflammatoires",contrast_dye:"produit de contraste"},
    medOptions:{insulin:"insuline",inhaler:"inhalateur pour l’asthme",blood_thinner:"anticoagulants",blood_pressure:"médicament pour la tension",diabetes_med:"médicament pour le diabète",heart_med:"médicament pour le cœur"},
    scenarioGroups:{pharmacy:"Pharmacie",discharge:"Sortie de l’hôpital",registration:"Enregistrement"},
    scenarioPhrases:{
      pharm_refill:"J’ai besoin de renouveler ce médicament.",pharm_how_often:"À quelle fréquence dois-je prendre ce médicament ?",pharm_side_effect:"Je pense que ce médicament me cause un effet secondaire.",pharm_generic:"Existe-t-il un générique moins cher ?",
      discharge_return:"Quand dois-je revenir ?",discharge_how_take:"Montrez-moi comment prendre ce médicament à la maison, s’il vous plaît.",discharge_followup:"Écrivez mon rendez-vous de suivi, s’il vous plaît.",discharge_warning:"Quels signes d’alerte signifient que je dois revenir immédiatement ?",
      reg_no_insurance:"Je n’ai pas d’assurance maladie.",reg_interpreter:"J’ai besoin d’un interprète, s’il vous plaît.",reg_contact_family:"Contactez ma famille, s’il vous plaît.",reg_help_form:"Aidez-moi à remplir ce formulaire, s’il vous plaît."
    },
    questions:{point_hurt:"Montrez où vous avez mal, s’il vous plaît."}
  },
  vi: {
    answerBoard:"Trả lời nhân viên — chạm một câu", answerHint:"Câu trả lời chữ lớn để đưa xem khi khó nói.",
    numberPad:"Hiển thị số", clearNumber:"Xóa", backspace:"Xóa số cuối", showNumber:"Hiển thị số",
    numberSentence:"Số là {n}.", scenarioTitle:"Tình huống thường gặp", scenarioHint:"Chạm một câu cho nhà thuốc, khi xuất viện hoặc quầy đăng ký.",
    quickAllergies:"Chọn nhanh dị ứng", quickMeds:"Chọn nhanh thuốc tôi đang dùng",
    sunlightMode:"Chế độ nắng gắt", reduceMotion:"Giảm chuyển động", offlineReady:"Sẵn sàng ngoại tuyến", offlineNow:"Bạn đang ngoại tuyến — BridgeWords vẫn hoạt động",
    showCardNow:"Đưa thẻ xem", staffTapAnswer:"Xin chạm vào câu trả lời của bạn.", walletTitle:"Thẻ ví", walletHint:"In thẻ nhỏ này để trong ví hoặc ốp điện thoại. Thẻ hiển thị câu khẩn cấp và ghi chú dị ứng / thuốc của bạn.",
    printWallet:"In thẻ ví", emergencyPhrases:"Câu khẩn cấp", myAllergiesMeds:"Dị ứng và thuốc của tôi",
    quickNav:"Lối tắt nhanh", navEmergency:"Khẩn cấp", navAnswer:"Trả lời", navScenario:"Tình huống", navCard:"Thẻ của tôi",
    answers:{yes:"Có",no:"Không",not_sure:"Tôi không biết",dont_understand:"Tôi không hiểu",write_down:"Xin viết ra giấy.",speak_slowly:"Xin nói chậm lại.",need_interpreter:"Tôi cần thông dịch viên.",point_here:"Tôi sẽ chỉ chỗ đau."},
    allergyOptions:{penicillin:"penicillin",peanuts:"đậu phộng",shellfish:"hải sản có vỏ",latex:"cao su latex",nsaids:"ibuprofen / thuốc chống viêm",contrast_dye:"thuốc cản quang"},
    medOptions:{insulin:"insulin",inhaler:"ống hít hen suyễn",blood_thinner:"thuốc chống đông máu",blood_pressure:"thuốc huyết áp",diabetes_med:"thuốc tiểu đường",heart_med:"thuốc tim"},
    scenarioGroups:{pharmacy:"Nhà thuốc",discharge:"Khi xuất viện",registration:"Quầy đăng ký"},
    scenarioPhrases:{
      pharm_refill:"Tôi cần mua lại thuốc này.",pharm_how_often:"Tôi nên uống thuốc này bao lâu một lần?",pharm_side_effect:"Tôi nghĩ thuốc này gây tác dụng phụ cho tôi.",pharm_generic:"Có thuốc generic rẻ hơn không?",
      discharge_return:"Khi nào tôi nên quay lại?",discharge_how_take:"Xin chỉ cho tôi cách uống thuốc này ở nhà.",discharge_followup:"Xin viết lịch hẹn tái khám của tôi.",discharge_warning:"Dấu hiệu nguy hiểm nào cho thấy tôi phải quay lại ngay?",
      reg_no_insurance:"Tôi không có bảo hiểm y tế.",reg_interpreter:"Tôi cần thông dịch viên.",reg_contact_family:"Xin liên lạc với gia đình tôi.",reg_help_form:"Xin giúp tôi điền biểu mẫu này."
    },
    questions:{point_hurt:"Xin chỉ vào chỗ đau."}
  }
};
var EXTRA2_STR = {"en":{"whoTitle":"Who is this card for?","painQualityTitle":"What does the pain feel like?","conditionsTitle":"Conditions I have (quick-pick)","onboarding":"How to use: 1) Pick your language. 2) Tap how you feel. 3) Show the card to staff. Nothing leaves this device.","dismiss":"Got it","appointmentTitle":"Show an appointment date & time","appointmentHint":"Pick the date staff gave you, then show it big.","showAppointment":"Show appointment","staffQuick":"Staff quick-start: tap a question below — it shows and speaks in the patient's language. Then let them tap an answer.","conditionSentence":"Conditions I have: {value}","painQualitySentence":"Pain type: {quality}.","appointmentSentence":"My appointment is {when}.","temperatureTitle":"Show a temperature","showTemperature":"Show temperature","shareCard":"Share summary","startOver":"Start over & erase this device","startOverDone":"Cleared. This device no longer holds your notes or cards.","emergencyStrip":"🚑 Emergency? Tap here first","slowSpeech":"Speak slowly","tempSentence":"The temperature is {n}.","whoLabels":{"me":"Me","child":"My child","parent":"My parent","spouse":"My spouse / partner","family":"Another family member"},"whoPhrases":{"me":"This card is for me.","child":"This card is for my child.","parent":"This card is for my parent.","spouse":"This card is for my spouse / partner.","family":"This card is for my family member."},"painQuality":{"sharp":"sharp","dull":"dull / aching","burning":"burning","pressure":"like pressure / squeezing","comes_goes":"it comes and goes"},"conditions":{"diabetes":"diabetes","hypertension":"high blood pressure","asthma":"asthma","heart_disease":"heart disease","kidney_disease":"kidney disease","epilepsy":"epilepsy / seizures"},"scenarioGroups":{"family":"Child & family care","rights":"Hearing, vision & consent","urgent":"Pregnancy & crisis","practical":"Costs & practical help","special":"Dental, eye & private matters"},"scenarioPhrases":{"child_fever":"My child has a fever.","child_not_eating":"My child is not eating or drinking.","child_breathing":"My child is breathing fast or with difficulty.","caregiver_talk":"I am a family member / caregiver. Please talk to me too.","dementia_confused":"He/She has dementia and may be confused.","help_answer":"He/She cannot explain. I will help answer.","deaf_write":"I am deaf. Please write things down.","hard_hearing_face":"I am hard of hearing. Please face me and speak clearly.","low_vision_large":"I have low vision. Please use large print.","explain_risks":"Please explain the risks and benefits.","consent_interpreter":"I need an interpreter before I consent.","no_consent":"I do not consent to this. Please explain other options.","labor_contractions":"I am in labor / having contractions.","waters_broke":"My waters have broken.","pregnant_bleeding":"I am pregnant and bleeding.","unsafe_self":"I feel unsafe and might hurt myself. Please help me stay safe.","quiet_safe":"I need a quiet, safe place and help now.","pain_spreads":"The pain spreads to my arm or jaw.","cost_how_much":"How much will this cost?","cannot_pay":"I cannot pay today. What are my options?","transport_home":"I need help getting home / transport.","phone_charger":"I need to charge my phone to contact family.","dietary":"I need food that fits my religion / diet.","prayer_quiet":"I need a quiet place to pray.","dental_treatment":"I need dental treatment.","eye_exam":"I need an eye examination.","vaccination":"I need a vaccination / vaccine record.","sexual_health_private":"I need private help with a sexual-health matter.","assault_private":"I was assaulted. I need private, safe help.","alcohol_withdrawal":"I drink alcohol every day and I am worried about withdrawal."},"symptoms":{"eye_pain":"eye pain","vision_change":"vision changes","urination_pain":"pain when urinating","back_pain":"back pain","joint_pain":"joint pain","weakness_numbness":"weakness or numbness"},"areas":{"eye":"eye","mouth":"mouth / teeth","neck":"neck","hip":"hip"},"needs":{"blanket":"a blanket","privacy":"privacy / a curtain","female_staff":"a female staff member","charger":"a phone charger"},"answers":{"sometimes":"Sometimes","better":"Getting better","worse":"Getting worse","left_side":"Left side","right_side":"Right side"},"emergency":{"stroke_signs":"Possible stroke: face drooping, arm weakness, or speech difficulty!","seizure_now":"I am having / just had a seizure!","suicidal_help":"I might hurt myself. Please keep me safe and help now!"},"questions":{"diabetes_bp":"Do you have diabetes or high blood pressure?","last_medicine":"When did you last take your medicine?","pain_spread_q":"Does the pain spread to your arm or jaw?","alcohol_daily":"Do you drink alcohol every day?","vaccines_up_to_date":"Are your vaccinations up to date?","emergency_contact_q":"Who should we contact in an emergency?"},"durations":{"months":"months ago"}},"zh":{"whoTitle":"这张卡是给谁的？","painQualityTitle":"疼痛是什么感觉？","conditionsTitle":"我有的疾病（快速选择）","onboarding":"用法：1）选你的语言。2）点选不舒服的地方。3）把卡片出示给医护。数据不离开这台设备。","dismiss":"知道了","appointmentTitle":"出示预约日期和时间","appointmentHint":"选医护给你的日期，再大字出示。","showAppointment":"出示预约","staffQuick":"医护快速开始：点下面的问题，会用患者的语言显示并朗读；然后让患者点选回答。","conditionSentence":"我有的疾病：{value}","painQualitySentence":"疼痛类型：{quality}。","appointmentSentence":"我的预约是 {when}。","temperatureTitle":"出示体温","showTemperature":"出示体温","shareCard":"分享摘要","startOver":"重新开始并清除本设备数据","startOverDone":"已清除。本设备不再保存你的备注或卡片。","emergencyStrip":"🚑 紧急情况？先点这里","slowSpeech":"慢速朗读","tempSentence":"体温是 {n}。","whoLabels":{"me":"我自己","child":"我的孩子","parent":"我的父母","spouse":"我的配偶/伴侣","family":"其他家人"},"whoPhrases":{"me":"这张卡是给我自己的。","child":"这张卡是给我的孩子的。","parent":"这张卡是给我的父母的。","spouse":"这张卡是给我的配偶/伴侣的。","family":"这张卡是给我的家人的。"},"painQuality":{"sharp":"刺痛","dull":"钝痛/酸痛","burning":"烧灼痛","pressure":"压迫感/紧缩感","comes_goes":"一阵一阵的"},"conditions":{"diabetes":"糖尿病","hypertension":"高血压","asthma":"哮喘","heart_disease":"心脏病","kidney_disease":"肾病","epilepsy":"癫痫"},"scenarioGroups":{"family":"儿童与家人照护","rights":"听力、视力与知情同意","urgent":"孕产与危机","practical":"费用与实际帮助","special":"牙科、眼科与私密事项"},"scenarioPhrases":{"child_fever":"我的孩子发烧了。","child_not_eating":"我的孩子不吃不喝。","child_breathing":"我的孩子呼吸很快或呼吸困难。","caregiver_talk":"我是家人/照护者，请也和我沟通。","dementia_confused":"他/她有失智症，可能会糊涂。","help_answer":"他/她无法说明，我来帮忙回答。","deaf_write":"我听不见，请把要说的写下来。","hard_hearing_face":"我听力不好，请面对我、说清楚。","low_vision_large":"我视力不好，请用大字体。","explain_risks":"请说明风险和好处。","consent_interpreter":"我需要在有翻译人员的情况下才能同意。","no_consent":"我不同意这样做，请说明其他选择。","labor_contractions":"我正在分娩/有宫缩。","waters_broke":"我的羊水破了。","pregnant_bleeding":"我怀孕了，而且在出血。","unsafe_self":"我觉得不安全，可能会伤害自己，请帮我保持安全。","quiet_safe":"我需要一个安静安全的地方，现在就需要帮助。","pain_spreads":"疼痛扩散到手臂或下巴。","cost_how_much":"这需要多少钱？","cannot_pay":"我今天付不起，有什么办法？","transport_home":"我需要帮助回家/交通。","phone_charger":"我需要给手机充电联系家人。","dietary":"我需要符合我宗教/饮食要求的食物。","prayer_quiet":"我需要一个安静的地方祈祷。","dental_treatment":"我需要牙科治疗。","eye_exam":"我需要检查眼睛。","vaccination":"我需要接种疫苗/疫苗记录。","sexual_health_private":"我需要私下咨询性健康问题。","assault_private":"我受到了侵害，我需要私密、安全的帮助。","alcohol_withdrawal":"我每天喝酒，担心会出现戒断反应。"},"symptoms":{"eye_pain":"眼睛痛","vision_change":"视力变化","urination_pain":"排尿疼痛","back_pain":"背痛","joint_pain":"关节痛","weakness_numbness":"无力或麻木"},"areas":{"eye":"眼睛","mouth":"口腔/牙齿","neck":"颈部","hip":"髋部"},"needs":{"blanket":"毯子","privacy":"隐私/帘子","female_staff":"女性医护人员","charger":"手机充电器"},"answers":{"sometimes":"有时候","better":"在好转","worse":"在加重","left_side":"左侧","right_side":"右侧"},"emergency":{"stroke_signs":"可能是中风：脸歪、手臂无力或说话困难！","seizure_now":"我正在/刚刚癫痫发作！","suicidal_help":"我可能会伤害自己，请保护我安全，现在就帮我！"},"questions":{"diabetes_bp":"你有糖尿病或高血压吗？","last_medicine":"你上次吃药是什么时候？","pain_spread_q":"疼痛会扩散到手臂或下巴吗？","alcohol_daily":"你每天喝酒吗？","vaccines_up_to_date":"你的疫苗都按时接种了吗？","emergency_contact_q":"紧急情况我们应该联系谁？"},"durations":{"months":"几个月前"}},"es":{"whoTitle":"¿Para quién es esta tarjeta?","painQualityTitle":"¿Cómo se siente el dolor?","conditionsTitle":"Enfermedades que tengo (selección rápida)","onboarding":"Cómo usar: 1) Elige tu idioma. 2) Toca cómo te sientes. 3) Muestra la tarjeta al personal. Nada sale de este dispositivo.","dismiss":"Entendido","appointmentTitle":"Mostrar fecha y hora de la cita","appointmentHint":"Elige la fecha que te dio el personal y muéstrala en grande.","showAppointment":"Mostrar cita","staffQuick":"Inicio rápido para el personal: toque una pregunta; se muestra y se lee en el idioma del paciente. Luego deje que toque una respuesta.","conditionSentence":"Enfermedades que tengo: {value}","painQualitySentence":"Tipo de dolor: {quality}.","appointmentSentence":"Mi cita es el {when}.","temperatureTitle":"Mostrar una temperatura","showTemperature":"Mostrar temperatura","shareCard":"Compartir resumen","startOver":"Empezar de nuevo y borrar este dispositivo","startOverDone":"Borrado. Este dispositivo ya no guarda tus notas ni tarjetas.","emergencyStrip":"🚑 ¿Emergencia? Toca aquí primero","slowSpeech":"Leer despacio","tempSentence":"La temperatura es {n}.","whoLabels":{"me":"Para mí","child":"Mi hijo/a","parent":"Mi padre/madre","spouse":"Mi pareja","family":"Otro familiar"},"whoPhrases":{"me":"Esta tarjeta es para mí.","child":"Esta tarjeta es para mi hijo/a.","parent":"Esta tarjeta es para mi padre/madre.","spouse":"Esta tarjeta es para mi pareja.","family":"Esta tarjeta es para mi familiar."},"painQuality":{"sharp":"agudo","dull":"sordo","burning":"ardor","pressure":"como presión","comes_goes":"va y viene"},"conditions":{"diabetes":"diabetes","hypertension":"presión arterial alta","asthma":"asma","heart_disease":"enfermedad del corazón","kidney_disease":"enfermedad renal","epilepsy":"epilepsia"},"scenarioGroups":{"family":"Niños y familia","rights":"Audición, visión y consentimiento","urgent":"Embarazo y crisis","practical":"Costos y ayuda práctica","special":"Dental, ojos y temas privados"},"scenarioPhrases":{"child_fever":"Mi hijo/a tiene fiebre.","child_not_eating":"Mi hijo/a no come ni bebe.","child_breathing":"Mi hijo/a respira rápido o con dificultad.","caregiver_talk":"Soy familiar / cuidador. Hable conmigo también, por favor.","dementia_confused":"Tiene demencia y puede estar confundido/a.","help_answer":"No puede explicarlo. Yo ayudaré a responder.","deaf_write":"Soy sordo/a. Escriba las cosas, por favor.","hard_hearing_face":"Oigo mal. Míreme y hable claro, por favor.","low_vision_large":"Tengo baja visión. Use letra grande, por favor.","explain_risks":"Explique los riesgos y beneficios, por favor.","consent_interpreter":"Necesito un intérprete antes de dar mi consentimiento.","no_consent":"No doy mi consentimiento para esto. Explique otras opciones, por favor.","labor_contractions":"Estoy de parto / tengo contracciones.","waters_broke":"Rompí aguas.","pregnant_bleeding":"Estoy embarazada y sangrando.","unsafe_self":"Me siento inseguro/a y podría hacerme daño. Ayúdeme a estar seguro/a.","quiet_safe":"Necesito un lugar tranquilo y seguro y ayuda ahora.","pain_spreads":"El dolor se extiende al brazo o la mandíbula.","cost_how_much":"¿Cuánto costará esto?","cannot_pay":"Hoy no puedo pagar. ¿Qué opciones tengo?","transport_home":"Necesito ayuda para volver a casa / transporte.","phone_charger":"Necesito cargar mi teléfono para contactar a mi familia.","dietary":"Necesito comida acorde a mi religión / dieta.","prayer_quiet":"Necesito un lugar tranquilo para rezar.","dental_treatment":"Necesito tratamiento dental.","eye_exam":"Necesito un examen de los ojos.","vaccination":"Necesito una vacuna / registro de vacunas.","sexual_health_private":"Necesito ayuda privada con un tema de salud sexual.","assault_private":"Fui agredido/a. Necesito ayuda privada y segura.","alcohol_withdrawal":"Bebo alcohol cada día y me preocupa la abstinencia."},"symptoms":{"eye_pain":"dolor en el ojo","vision_change":"cambios en la visión","urination_pain":"dolor al orinar","back_pain":"dolor de espalda","joint_pain":"dolor en las articulaciones","weakness_numbness":"debilidad o entumecimiento"},"areas":{"eye":"ojo","mouth":"boca / dientes","neck":"cuello","hip":"cadera"},"needs":{"blanket":"una manta","privacy":"privacidad / una cortina","female_staff":"una profesional mujer","charger":"un cargador de teléfono"},"answers":{"sometimes":"A veces","better":"Mejorando","worse":"Empeorando","left_side":"Lado izquierdo","right_side":"Lado derecho"},"emergency":{"stroke_signs":"¡Posible derrame cerebral: cara caída, debilidad en el brazo o dificultad para hablar!","seizure_now":"¡Estoy teniendo / acabo de tener una convulsión!","suicidal_help":"Podría hacerme daño. Manténgame seguro/a y ayúdeme ahora."},"questions":{"diabetes_bp":"¿Tiene diabetes o presión arterial alta?","last_medicine":"¿Cuándo tomó su medicina por última vez?","pain_spread_q":"¿El dolor se extiende al brazo o la mandíbula?","alcohol_daily":"¿Bebe alcohol cada día?","vaccines_up_to_date":"¿Sus vacunas están al día?","emergency_contact_q":"¿A quién debemos contactar en una emergencia?"},"durations":{"months":"hace meses"}},"ar":{"whoTitle":"لمن هذه البطاقة؟","painQualityTitle":"كيف يبدو الألم؟","conditionsTitle":"الأمراض التي لدي (اختيار سريع)","onboarding":"طريقة الاستخدام: 1) اختر لغتك. 2) اضغط كيف تشعر. 3) أرِ البطاقة للطاقم. لا يغادر شيء هذا الجهاز.","dismiss":"فهمت","appointmentTitle":"إظهار تاريخ ووقت الموعد","appointmentHint":"اختر التاريخ الذي أعطاك إياه الطاقم ثم أظهره بحروف كبيرة.","showAppointment":"إظهار الموعد","staffQuick":"بداية سريعة للطاقم: اضغط سؤالًا فيظهر ويُنطق بلغة المريض، ثم دعه يضغط إجابة.","conditionSentence":"الأمراض التي لدي: {value}","painQualitySentence":"نوع الألم: {quality}.","appointmentSentence":"موعدي في {when}.","temperatureTitle":"إظهار درجة الحرارة","showTemperature":"إظهار الحرارة","shareCard":"مشاركة الملخص","startOver":"البدء من جديد وحذف بيانات هذا الجهاز","startOverDone":"تم الحذف. لم يعد هذا الجهاز يحتفظ بملاحظاتك أو بطاقاتك.","emergencyStrip":"🚑 حالة طارئة؟ اضغط هنا أولًا","slowSpeech":"النطق ببطء","tempSentence":"درجة الحرارة هي {n}.","whoLabels":{"me":"لي","child":"طفلي","parent":"والدي/والدتي","spouse":"زوجي/زوجتي","family":"فرد آخر من العائلة"},"whoPhrases":{"me":"هذه البطاقة لي.","child":"هذه البطاقة لطفلي.","parent":"هذه البطاقة لوالدي/والدتي.","spouse":"هذه البطاقة لزوجي/زوجتي.","family":"هذه البطاقة لفرد من عائلتي."},"painQuality":{"sharp":"حاد","dull":"خفيف مستمر","burning":"حارق","pressure":"مثل الضغط","comes_goes":"يأتي ويذهب"},"conditions":{"diabetes":"السكري","hypertension":"ارتفاع ضغط الدم","asthma":"الربو","heart_disease":"مرض القلب","kidney_disease":"مرض الكلى","epilepsy":"الصرع"},"scenarioGroups":{"family":"الأطفال ورعاية العائلة","rights":"السمع والبصر والموافقة","urgent":"الحمل والأزمات","practical":"التكاليف ومساعدة عملية","special":"الأسنان والعين وأمور خاصة"},"scenarioPhrases":{"child_fever":"طفلي لديه حمى.","child_not_eating":"طفلي لا يأكل ولا يشرب.","child_breathing":"طفلي يتنفس بسرعة أو بصعوبة.","caregiver_talk":"أنا فرد من العائلة / مقدم رعاية. من فضلك تحدث معي أيضًا.","dementia_confused":"لديه/لديها خرف وقد يكون مرتبكًا.","help_answer":"لا يستطيع الشرح. سأساعد في الإجابة.","deaf_write":"أنا أصم. من فضلك اكتب الأشياء.","hard_hearing_face":"سمعي ضعيف. من فضلك انظر إليّ وتكلم بوضوح.","low_vision_large":"بصري ضعيف. من فضلك استخدم حروفًا كبيرة.","explain_risks":"من فضلك اشرح المخاطر والفوائد.","consent_interpreter":"أحتاج إلى مترجم قبل أن أوافق.","no_consent":"لا أوافق على هذا. من فضلك اشرح خيارات أخرى.","labor_contractions":"أنا في حالة ولادة / لدي انقباضات.","waters_broke":"نزل ماء الولادة.","pregnant_bleeding":"أنا حامل وأنزف.","unsafe_self":"أشعر بعدم الأمان وقد أؤذي نفسي. من فضلك ساعدني لأبقى آمنًا.","quiet_safe":"أحتاج إلى مكان هادئ وآمن ومساعدة الآن.","pain_spreads":"الألم يمتد إلى ذراعي أو فكي.","cost_how_much":"كم سيكلف هذا؟","cannot_pay":"لا أستطيع الدفع اليوم. ما خياراتي؟","transport_home":"أحتاج مساعدة للعودة إلى المنزل / وسيلة نقل.","phone_charger":"أحتاج شحن هاتفي للاتصال بعائلتي.","dietary":"أحتاج طعامًا يناسب ديني / نظامي الغذائي.","prayer_quiet":"أحتاج مكانًا هادئًا للصلاة.","dental_treatment":"أحتاج علاج أسنان.","eye_exam":"أحتاج فحص عين.","vaccination":"أحتاج لقاحًا / سجل لقاحات.","sexual_health_private":"أحتاج مساعدة خاصة في موضوع صحة جنسية.","assault_private":"تعرضت لاعتداء. أحتاج مساعدة خاصة وآمنة.","alcohol_withdrawal":"أشرب الكحول كل يوم وأقلق من أعراض الانسحاب."},"symptoms":{"eye_pain":"ألم في العين","vision_change":"تغير في البصر","urination_pain":"ألم عند التبول","back_pain":"ألم في الظهر","joint_pain":"ألم في المفاصل","weakness_numbness":"ضعف أو تنميل"},"areas":{"eye":"العين","mouth":"الفم / الأسنان","neck":"الرقبة","hip":"الورك"},"needs":{"blanket":"بطانية","privacy":"خصوصية / ستارة","female_staff":"موظفة امرأة","charger":"شاحن هاتف"},"answers":{"sometimes":"أحيانًا","better":"يتحسن","worse":"يزداد سوءًا","left_side":"الجانب الأيسر","right_side":"الجانب الأيمن"},"emergency":{"stroke_signs":"احتمال سكتة دماغية: تدلي الوجه أو ضعف الذراع أو صعوبة الكلام!","seizure_now":"لدي نوبة صرع الآن / حدثت للتو!","suicidal_help":"قد أؤذي نفسي. من فضلك حافظ على سلامتي وساعدني الآن!"},"questions":{"diabetes_bp":"هل لديك سكري أو ارتفاع ضغط الدم؟","last_medicine":"متى تناولت دواءك آخر مرة؟","pain_spread_q":"هل يمتد الألم إلى ذراعك أو فكك؟","alcohol_daily":"هل تشرب الكحول كل يوم؟","vaccines_up_to_date":"هل لقاحاتك محدثة؟","emergency_contact_q":"بمن نتصل في حالة الطوارئ؟"},"durations":{"months":"قبل أشهر"}},"fr":{"whoTitle":"Pour qui est cette carte ?","painQualityTitle":"Comment est la douleur ?","conditionsTitle":"Mes maladies (choix rapide)","onboarding":"Utilisation : 1) Choisissez votre langue. 2) Touchez ce que vous ressentez. 3) Montrez la carte au personnel. Rien ne quitte cet appareil.","dismiss":"Compris","appointmentTitle":"Montrer la date et l’heure du rendez-vous","appointmentHint":"Choisissez la date donnée par le personnel, puis montrez-la en grand.","showAppointment":"Montrer le rendez-vous","staffQuick":"Démarrage rapide personnel : touchez une question, elle s’affiche et se lit dans la langue du patient, puis laissez-le toucher une réponse.","conditionSentence":"Mes maladies : {value}","painQualitySentence":"Type de douleur : {quality}.","appointmentSentence":"Mon rendez-vous est le {when}.","temperatureTitle":"Montrer une température","showTemperature":"Montrer la température","shareCard":"Partager le résumé","startOver":"Recommencer et effacer cet appareil","startOverDone":"Effacé. Cet appareil ne garde plus vos notes ni cartes.","emergencyStrip":"🚑 Urgence ? Touchez ici d’abord","slowSpeech":"Lire lentement","tempSentence":"La température est de {n}.","whoLabels":{"me":"Moi","child":"Mon enfant","parent":"Mon parent","spouse":"Mon conjoint","family":"Un autre proche"},"whoPhrases":{"me":"Cette carte est pour moi.","child":"Cette carte est pour mon enfant.","parent":"Cette carte est pour mon parent.","spouse":"Cette carte est pour mon conjoint.","family":"Cette carte est pour un membre de ma famille."},"painQuality":{"sharp":"vive","dull":"sourde","burning":"brûlante","pressure":"comme une pression","comes_goes":"elle va et vient"},"conditions":{"diabetes":"diabète","hypertension":"hypertension","asthma":"asthme","heart_disease":"maladie du cœur","kidney_disease":"maladie des reins","epilepsy":"épilepsie"},"scenarioGroups":{"family":"Enfant et famille","rights":"Audition, vision et consentement","urgent":"Grossesse et crise","practical":"Coûts et aide pratique","special":"Dents, yeux et sujets privés"},"scenarioPhrases":{"child_fever":"Mon enfant a de la fièvre.","child_not_eating":"Mon enfant ne mange ni ne boit.","child_breathing":"Mon enfant respire vite ou avec difficulté.","caregiver_talk":"Je suis un proche / aidant. Parlez-moi aussi, s’il vous plaît.","dementia_confused":"Il/Elle a une démence et peut être confus(e).","help_answer":"Il/Elle ne peut pas expliquer. Je vais aider à répondre.","deaf_write":"Je suis sourd(e). Écrivez les choses, s’il vous plaît.","hard_hearing_face":"J’entends mal. Regardez-moi et parlez clairement, s’il vous plaît.","low_vision_large":"Je vois mal. Utilisez de grands caractères, s’il vous plaît.","explain_risks":"Expliquez les risques et les bénéfices, s’il vous plaît.","consent_interpreter":"J’ai besoin d’un interprète avant de consentir.","no_consent":"Je ne consens pas à cela. Expliquez d’autres options, s’il vous plaît.","labor_contractions":"Je suis en travail / j’ai des contractions.","waters_broke":"J’ai perdu les eaux.","pregnant_bleeding":"Je suis enceinte et je saigne.","unsafe_self":"Je me sens en danger et je pourrais me faire du mal. Aidez-moi à rester en sécurité.","quiet_safe":"J’ai besoin d’un endroit calme et sûr et d’aide maintenant.","pain_spreads":"La douleur se propage au bras ou à la mâchoire.","cost_how_much":"Combien cela coûtera-t-il ?","cannot_pay":"Je ne peux pas payer aujourd’hui. Quelles sont mes options ?","transport_home":"J’ai besoin d’aide pour rentrer / d’un transport.","phone_charger":"Je dois charger mon téléphone pour contacter ma famille.","dietary":"J’ai besoin de nourriture adaptée à ma religion / mon régime.","prayer_quiet":"J’ai besoin d’un endroit calme pour prier.","dental_treatment":"J’ai besoin de soins dentaires.","eye_exam":"J’ai besoin d’un examen des yeux.","vaccination":"J’ai besoin d’un vaccin / de mon carnet de vaccination.","sexual_health_private":"J’ai besoin d’aide privée pour un sujet de santé sexuelle.","assault_private":"J’ai été agressé(e). J’ai besoin d’aide privée et sûre.","alcohol_withdrawal":"Je bois de l’alcool chaque jour et je crains le sevrage."},"symptoms":{"eye_pain":"une douleur à l’œil","vision_change":"des changements de vision","urination_pain":"une douleur en urinant","back_pain":"un mal de dos","joint_pain":"des douleurs articulaires","weakness_numbness":"une faiblesse ou un engourdissement"},"areas":{"eye":"l’œil","mouth":"la bouche / les dents","neck":"le cou","hip":"la hanche"},"needs":{"blanket":"une couverture","privacy":"de l’intimité / un rideau","female_staff":"une professionnelle femme","charger":"un chargeur de téléphone"},"answers":{"sometimes":"Parfois","better":"Ça s’améliore","worse":"Ça s’aggrave","left_side":"Côté gauche","right_side":"Côté droit"},"emergency":{"stroke_signs":"AVC possible : visage tombant, faiblesse du bras ou difficulté à parler !","seizure_now":"Je fais / je viens de faire une crise d’épilepsie !","suicidal_help":"Je pourrais me faire du mal. Gardez-moi en sécurité et aidez-moi maintenant !"},"questions":{"diabetes_bp":"Avez-vous du diabète ou de l’hypertension ?","last_medicine":"Quand avez-vous pris votre médicament pour la dernière fois ?","pain_spread_q":"La douleur se propage-t-elle au bras ou à la mâchoire ?","alcohol_daily":"Buvez-vous de l’alcool chaque jour ?","vaccines_up_to_date":"Vos vaccins sont-ils à jour ?","emergency_contact_q":"Qui devons-nous contacter en cas d’urgence ?"},"durations":{"months":"il y a des mois"}},"vi":{"whoTitle":"Thẻ này dành cho ai?","painQualityTitle":"Cơn đau cảm thấy thế nào?","conditionsTitle":"Bệnh tôi có (chọn nhanh)","onboarding":"Cách dùng: 1) Chọn ngôn ngữ của bạn. 2) Chạm vào cảm giác của bạn. 3) Đưa thẻ cho nhân viên xem. Không có gì rời khỏi thiết bị này.","dismiss":"Đã hiểu","appointmentTitle":"Hiển thị ngày giờ hẹn","appointmentHint":"Chọn ngày nhân viên đã cho bạn, rồi hiển thị chữ lớn.","showAppointment":"Hiển thị lịch hẹn","staffQuick":"Nhân viên bắt đầu nhanh: chạm một câu hỏi, câu sẽ hiển thị và đọc bằng ngôn ngữ bệnh nhân, rồi để bệnh nhân chạm câu trả lời.","conditionSentence":"Bệnh tôi có: {value}","painQualitySentence":"Kiểu đau: {quality}.","appointmentSentence":"Lịch hẹn của tôi là {when}.","temperatureTitle":"Hiển thị nhiệt độ","showTemperature":"Hiển thị nhiệt độ","shareCard":"Chia sẻ tóm tắt","startOver":"Bắt đầu lại và xóa dữ liệu thiết bị này","startOverDone":"Đã xóa. Thiết bị này không còn giữ ghi chú hay thẻ của bạn.","emergencyStrip":"🚑 Khẩn cấp? Chạm vào đây trước","slowSpeech":"Đọc chậm","tempSentence":"Nhiệt độ là {n}.","whoLabels":{"me":"Tôi","child":"Con tôi","parent":"Cha/mẹ tôi","spouse":"Vợ/chồng tôi","family":"Người thân khác"},"whoPhrases":{"me":"Thẻ này dành cho tôi.","child":"Thẻ này dành cho con tôi.","parent":"Thẻ này dành cho cha/mẹ tôi.","spouse":"Thẻ này dành cho vợ/chồng tôi.","family":"Thẻ này dành cho người thân của tôi."},"painQuality":{"sharp":"đau nhói","dull":"đau âm ỉ","burning":"đau rát","pressure":"như bị ép","comes_goes":"đau từng cơn"},"conditions":{"diabetes":"tiểu đường","hypertension":"cao huyết áp","asthma":"hen suyễn","heart_disease":"bệnh tim","kidney_disease":"bệnh thận","epilepsy":"động kinh"},"scenarioGroups":{"family":"Trẻ em và gia đình","rights":"Nghe, nhìn và đồng ý","urgent":"Thai kỳ và khủng hoảng","practical":"Chi phí và hỗ trợ thực tế","special":"Răng, mắt và việc riêng tư"},"scenarioPhrases":{"child_fever":"Con tôi bị sốt.","child_not_eating":"Con tôi không ăn uống.","child_breathing":"Con tôi thở nhanh hoặc khó thở.","caregiver_talk":"Tôi là người thân / người chăm sóc. Xin nói chuyện với tôi nữa.","dementia_confused":"Ông/bà ấy bị sa sút trí tuệ và có thể lú lẫn.","help_answer":"Ông/bà ấy không giải thích được. Tôi sẽ giúp trả lời.","deaf_write":"Tôi bị điếc. Xin viết ra giấy.","hard_hearing_face":"Tôi nghe kém. Xin nhìn tôi và nói rõ.","low_vision_large":"Tôi nhìn kém. Xin dùng chữ lớn.","explain_risks":"Xin giải thích rủi ro và lợi ích.","consent_interpreter":"Tôi cần thông dịch viên trước khi đồng ý.","no_consent":"Tôi không đồng ý việc này. Xin giải thích lựa chọn khác.","labor_contractions":"Tôi đang chuyển dạ / có cơn co.","waters_broke":"Tôi đã vỡ ối.","pregnant_bleeding":"Tôi đang mang thai và bị chảy máu.","unsafe_self":"Tôi cảm thấy không an toàn và có thể tự làm hại mình. Xin giúp tôi được an toàn.","quiet_safe":"Tôi cần một nơi yên tĩnh, an toàn và cần giúp ngay.","pain_spreads":"Cơn đau lan đến tay hoặc hàm.","cost_how_much":"Việc này tốn bao nhiêu tiền?","cannot_pay":"Hôm nay tôi không trả được. Tôi có lựa chọn nào?","transport_home":"Tôi cần giúp về nhà / phương tiện đi lại.","phone_charger":"Tôi cần sạc điện thoại để liên lạc gia đình.","dietary":"Tôi cần thức ăn phù hợp tôn giáo / chế độ ăn của tôi.","prayer_quiet":"Tôi cần một nơi yên tĩnh để cầu nguyện.","dental_treatment":"Tôi cần điều trị răng.","eye_exam":"Tôi cần khám mắt.","vaccination":"Tôi cần tiêm vắc-xin / hồ sơ tiêm chủng.","sexual_health_private":"Tôi cần giúp riêng tư về sức khỏe tình dục.","assault_private":"Tôi bị xâm hại. Tôi cần giúp đỡ riêng tư và an toàn.","alcohol_withdrawal":"Tôi uống rượu mỗi ngày và lo về hội chứng cai."},"symptoms":{"eye_pain":"đau mắt","vision_change":"thay đổi thị lực","urination_pain":"đau khi đi tiểu","back_pain":"đau lưng","joint_pain":"đau khớp","weakness_numbness":"yếu hoặc tê"},"areas":{"eye":"mắt","mouth":"miệng / răng","neck":"cổ","hip":"hông"},"needs":{"blanket":"chăn","privacy":"sự riêng tư / rèm che","female_staff":"nhân viên nữ","charger":"sạc điện thoại"},"answers":{"sometimes":"Đôi khi","better":"Đang đỡ hơn","worse":"Đang nặng hơn","left_side":"Bên trái","right_side":"Bên phải"},"emergency":{"stroke_signs":"Có thể đột quỵ: méo mặt, yếu tay hoặc khó nói!","seizure_now":"Tôi đang / vừa bị co giật!","suicidal_help":"Tôi có thể tự làm hại mình. Xin giữ tôi an toàn và giúp ngay!"},"questions":{"diabetes_bp":"Bạn có tiểu đường hoặc cao huyết áp không?","last_medicine":"Lần cuối bạn uống thuốc là khi nào?","pain_spread_q":"Cơn đau có lan đến tay hoặc hàm không?","alcohol_daily":"Bạn có uống rượu mỗi ngày không?","vaccines_up_to_date":"Vắc-xin của bạn đã đầy đủ chưa?","emergency_contact_q":"Khi khẩn cấp chúng tôi nên liên lạc với ai?"},"durations":{"months":"vài tháng trước"}}};

var EXTRA3_STR = {"en":{"moreWays":"More ways to be understood","moreWaysHint":"Smart alternatives that keep the safety rules: no machine translation, no diagnosis, nothing uploaded.","typeShowTitle":"Type & show (your own words)","typeShowHint":"Type in your language. It is shown huge, exactly as typed, for staff to read or translate themselves. BridgeWords does not translate it.","typeShowPlaceholder":"Type here in your language…","showTyped":"Show my words","typedDetail":"I typed this in my own language. Please read it or translate it. It has not been machine-translated.","builderTitle":"Phrase builder","builderHint":"Combine reviewed fragments — symptom, body area, duration, pain level and pain quality — and the card builds the sentences for you.","redFlagTitle":"Worried it may be serious?","redFlagHint":"This does not diagnose. It asks staff, in fixed reviewed words, to assess you urgently.","redFlagButton":"Ask for urgent assessment","redFlagPhrase":"Please assess me urgently. I am worried these symptoms may be serious.","interpreterTitle":"Interpreter help","interpreterHint":"Save an interpreter or family phone number on this device only, or show a request card naming your language.","interpreterPhone":"Interpreter / family phone number","callInterpreter":"Call this number","showInterpreterCard":"Show interpreter request","interpreterPhrase":"Please call an interpreter for {language}. I need help communicating.","addressTitle":"Show my address / hotel","addressHint":"Type where you are staying. Shown huge for a taxi or ambulance crew. Stored only on this device.","addressPlaceholder":"Hotel / address…","showAddress":"Show address","addressDetail":"This is where I am staying. Please help me get there / send help here.","profileTitle":"My profile file","profileHint":"Export allergies, medicines, conditions and contact details to a JSON file you control, or import one on a new phone. No account, no upload.","exportProfile":"Export profile JSON","importProfile":"Import profile JSON","profileImported":"Profile imported on this device.","profileInvalid":"That file is not a valid BridgeWords profile.","shareLink":"Copy handoff link","shareLinkCopied":"Handoff link copied. It contains the card text — share it only with people you trust.","shareLinkWarning":"The link contains your card text in the part after #. Anyone with the link can read it.","deafMode":"Text-first (deaf) mode","deafModeHint":"Speech buttons become show-text buttons, with a visual flash instead of sound.","showTextInstead":"Show text instead","letterBoard":"Letter board — spell a name or medicine","spellShow":"Show spelling","clearSpelling":"Clear spelling","spellDetail":"I spelled this letter by letter.","pictogramTitle":"Picture board","pictogramHint":"Tap a picture for a core need. Pictures are drawn in the app; no images are downloaded.","langPackTitle":"Community language pack","langPackHint":"Import a reviewed JSON language pack from a clinic or community group. It must contain every phrase; it is labeled unreviewed until a human checks it.","importLangPack":"Import language pack JSON","downloadLangTemplate":"Download language-pack template","langPackLoaded":"Language pack loaded and labeled unreviewed.","langPackInvalid":"That language pack is incomplete or invalid — nothing was loaded.","unreviewed":"unreviewed","emergencyCallTitle":"Emergency number (with confirmation)","emergencyCallHint":"Choose the country you are in now. BridgeWords shows the number and asks you to confirm before any call. It never dials by itself.","country":"Country I am in now","confirmEmergency":"Show the number to confirm","callNow":"Call","verifyLocally":"Verify locally — numbers can change and some are medical-only.","langNames":{"en":"English","zh":"Chinese (Simplified)","es":"Spanish","ar":"Arabic","fr":"French","vi":"Vietnamese"},"scenarioPhrases":{"write_cost":"Please write down the cost."}},"zh":{"moreWays":"更多被听懂的方法","moreWaysHint":"不违背安全原则的聪明替代：不做机器翻译、不做诊断、不上传任何数据。","typeShowTitle":"打字出示（用你自己的话）","typeShowHint":"用你的语言打字，原样大字出示，让医护自己读或翻译。BridgeWords 不会翻译它。","typeShowPlaceholder":"在这里用你的语言打字…","showTyped":"出示我打的字","typedDetail":"这是我用自己的语言打的，请阅读或翻译。它没有经过机器翻译。","builderTitle":"短语拼搭","builderHint":"组合已审核的片段——症状、部位、时长、疼痛程度和疼痛感觉——卡片自动拼成句子。","redFlagTitle":"担心情况严重？","redFlagHint":"这不是诊断，只是用固定审核句请医护紧急评估。","redFlagButton":"请求紧急评估","redFlagPhrase":"请紧急评估我的情况。我担心这些症状可能很严重。","interpreterTitle":"翻译帮助","interpreterHint":"把翻译人员或家人电话只保存在本设备，或出示写明你语言的请求卡。","interpreterPhone":"翻译人员 / 家人电话","callInterpreter":"拨打这个号码","showInterpreterCard":"出示翻译请求","interpreterPhrase":"请为{language}叫一位翻译人员。我需要沟通帮助。","addressTitle":"出示我的地址 / 酒店","addressHint":"输入你住的地方，大字出示给出租车或救护车人员。只保存在本设备。","addressPlaceholder":"酒店 / 地址…","showAddress":"出示地址","addressDetail":"这是我住的地方。请帮我到那里，或派人到这里来。","profileTitle":"我的档案文件","profileHint":"把过敏、用药、疾病和联系方式导出为你自己保管的 JSON 文件，或在新手机上导入。无账号、不上传。","exportProfile":"导出档案 JSON","importProfile":"导入档案 JSON","profileImported":"档案已导入本设备。","profileInvalid":"这个文件不是有效的 BridgeWords 档案。","shareLink":"复制交接链接","shareLinkCopied":"交接链接已复制。链接里包含卡片文字，只分享给你信任的人。","shareLinkWarning":"链接 # 后面的部分包含你的卡片文字，拿到链接的人都能读。","deafMode":"文本优先（听障）模式","deafModeHint":"朗读按钮变成出示文本按钮，用视觉闪烁代替声音。","showTextInstead":"改为出示文本","letterBoard":"字母板——拼出名字或药名","spellShow":"出示拼写","clearSpelling":"清除拼写","spellDetail":"这是我逐个字母拼出来的。","pictogramTitle":"图片板","pictogramHint":"点图片表达基本需求。图片由应用内绘制，不下载任何图片。","langPackTitle":"社区语言包","langPackHint":"导入诊所或社区团体审核过的 JSON 语言包。必须包含全部短语；在人工核查前会标为未审核。","importLangPack":"导入语言包 JSON","downloadLangTemplate":"下载语言包模板","langPackLoaded":"语言包已加载，并标为未审核。","langPackInvalid":"这个语言包不完整或无效——没有加载任何内容。","unreviewed":"未审核","emergencyCallTitle":"急救号码（需确认）","emergencyCallHint":"选择你现在所在的国家。BridgeWords 会显示号码并请你确认，绝不自动拨打。","country":"我现在所在的国家","confirmEmergency":"显示号码让我确认","callNow":"拨打","verifyLocally":"请在当地核实——号码可能变更，有些仅限医疗急救。","langNames":{"en":"英语","zh":"简体中文","es":"西班牙语","ar":"阿拉伯语","fr":"法语","vi":"越南语"},"scenarioPhrases":{"write_cost":"请把费用写下来。"}},"es":{"moreWays":"Más formas de hacerte entender","moreWaysHint":"Alternativas inteligentes que mantienen las reglas de seguridad: sin traducción automática, sin diagnóstico, sin subir nada.","typeShowTitle":"Escribe y muestra (tus palabras)","typeShowHint":"Escribe en tu idioma. Se muestra en grande, tal cual, para que el personal lo lea o lo traduzca. BridgeWords no lo traduce.","typeShowPlaceholder":"Escribe aquí en tu idioma…","showTyped":"Mostrar mis palabras","typedDetail":"Escribí esto en mi idioma. Léalo o tradúzcalo, por favor. No es traducción automática.","builderTitle":"Constructor de frases","builderHint":"Combina fragmentos revisados — síntoma, zona, duración, dolor y tipo de dolor — y la tarjeta forma las frases.","redFlagTitle":"¿Te preocupa que sea grave?","redFlagHint":"Esto no diagnostica. Pide al personal, con palabras fijas revisadas, una evaluación urgente.","redFlagButton":"Pedir evaluación urgente","redFlagPhrase":"Evalúeme con urgencia, por favor. Me preocupa que estos síntomas puedan ser graves.","interpreterTitle":"Ayuda de intérprete","interpreterHint":"Guarda un teléfono de intérprete o familia solo en este dispositivo, o muestra una tarjeta que nombra tu idioma.","interpreterPhone":"Teléfono del intérprete / familia","callInterpreter":"Llamar a este número","showInterpreterCard":"Mostrar solicitud de intérprete","interpreterPhrase":"Llame a un intérprete de {language}, por favor. Necesito ayuda para comunicarme.","addressTitle":"Mostrar mi dirección / hotel","addressHint":"Escribe dónde te alojas. Se muestra en grande para un taxi o ambulancia. Solo en este dispositivo.","addressPlaceholder":"Hotel / dirección…","showAddress":"Mostrar dirección","addressDetail":"Aquí es donde me alojo. Ayúdeme a llegar / envíe ayuda aquí, por favor.","profileTitle":"Mi archivo de perfil","profileHint":"Exporta alergias, medicamentos, enfermedades y contacto a un JSON que controlas, o impórtalo en un teléfono nuevo. Sin cuenta ni subida.","exportProfile":"Exportar perfil JSON","importProfile":"Importar perfil JSON","profileImported":"Perfil importado en este dispositivo.","profileInvalid":"Ese archivo no es un perfil válido de BridgeWords.","shareLink":"Copiar enlace de entrega","shareLinkCopied":"Enlace copiado. Contiene el texto de la tarjeta: compártelo solo con personas de confianza.","shareLinkWarning":"El enlace contiene el texto de tu tarjeta tras el #. Cualquiera con el enlace puede leerlo.","deafMode":"Modo texto primero (sordera)","deafModeHint":"Los botones de voz se vuelven de texto, con un destello visual en vez de sonido.","showTextInstead":"Mostrar texto","letterBoard":"Tablero de letras — deletrea un nombre o medicina","spellShow":"Mostrar deletreo","clearSpelling":"Borrar deletreo","spellDetail":"Deletreé esto letra por letra.","pictogramTitle":"Tablero de imágenes","pictogramHint":"Toca una imagen para una necesidad básica. Las imágenes se dibujan en la app; no se descarga nada.","langPackTitle":"Paquete de idioma comunitario","langPackHint":"Importa un paquete JSON revisado de una clínica o grupo comunitario. Debe contener todas las frases; se marca sin revisar hasta que una persona lo compruebe.","importLangPack":"Importar paquete JSON","downloadLangTemplate":"Descargar plantilla de idioma","langPackLoaded":"Paquete cargado y marcado sin revisar.","langPackInvalid":"Ese paquete está incompleto o no es válido: no se cargó nada.","unreviewed":"sin revisar","emergencyCallTitle":"Número de emergencia (con confirmación)","emergencyCallHint":"Elige el país donde estás ahora. BridgeWords muestra el número y pide confirmación antes de llamar. Nunca marca solo.","country":"País donde estoy ahora","confirmEmergency":"Mostrar el número para confirmar","callNow":"Llamar","verifyLocally":"Verifica localmente: los números pueden cambiar y algunos son solo médicos.","langNames":{"en":"inglés","zh":"chino simplificado","es":"español","ar":"árabe","fr":"francés","vi":"vietnamita"},"scenarioPhrases":{"write_cost":"Escriba el costo, por favor."}},"ar":{"moreWays":"طرق أخرى لتُفهم","moreWaysHint":"بدائل ذكية تحافظ على قواعد السلامة: لا ترجمة آلية، لا تشخيص، لا رفع بيانات.","typeShowTitle":"اكتب وأرِ (كلماتك أنت)","typeShowHint":"اكتب بلغتك. يُعرض بحروف كبيرة كما كتبته تمامًا ليقرأه الطاقم أو يترجمه. BridgeWords لا يترجمه.","typeShowPlaceholder":"اكتب هنا بلغتك…","showTyped":"إظهار كلماتي","typedDetail":"كتبت هذا بلغتي. من فضلك اقرأه أو ترجمه. لم تتم ترجمته آليًا.","builderTitle":"منشئ العبارات","builderHint":"اجمع مقاطع مراجعة — العرض والمنطقة والمدة ومستوى الألم ونوعه — وستبني البطاقة الجمل.","redFlagTitle":"قلق أن الأمر خطير؟","redFlagHint":"هذا لا يشخّص. يطلب من الطاقم بكلمات ثابتة مراجعة تقييمًا عاجلًا.","redFlagButton":"طلب تقييم عاجل","redFlagPhrase":"من فضلك قيّم حالتي بشكل عاجل. أنا قلق أن هذه الأعراض قد تكون خطيرة.","interpreterTitle":"مساعدة مترجم","interpreterHint":"احفظ رقم مترجم أو عائلة على هذا الجهاز فقط، أو أرِ بطاقة طلب تذكر لغتك.","interpreterPhone":"هاتف المترجم / العائلة","callInterpreter":"الاتصال بهذا الرقم","showInterpreterCard":"إظهار طلب مترجم","interpreterPhrase":"من فضلك اتصل بمترجم للغة {language}. أحتاج مساعدة في التواصل.","addressTitle":"إظهار عنواني / الفندق","addressHint":"اكتب مكان إقامتك. يُعرض بحروف كبيرة لسيارة أجرة أو إسعاف. يُحفظ على هذا الجهاز فقط.","addressPlaceholder":"الفندق / العنوان…","showAddress":"إظهار العنوان","addressDetail":"هذا مكان إقامتي. من فضلك ساعدني للوصول إليه / أرسل مساعدة إلى هنا.","profileTitle":"ملف بياناتي","profileHint":"صدّر الحساسية والأدوية والأمراض وبيانات الاتصال إلى ملف JSON تتحكم فيه، أو استورده على هاتف جديد. بدون حساب أو رفع.","exportProfile":"تصدير الملف JSON","importProfile":"استيراد الملف JSON","profileImported":"تم استيراد الملف على هذا الجهاز.","profileInvalid":"هذا الملف ليس ملف BridgeWords صالحًا.","shareLink":"نسخ رابط التسليم","shareLinkCopied":"تم نسخ الرابط. يحتوي نص البطاقة — شاركه فقط مع من تثق بهم.","shareLinkWarning":"يحتوي الرابط بعد # على نص بطاقتك. أي شخص لديه الرابط يمكنه قراءته.","deafMode":"وضع النص أولًا (للصم)","deafModeHint":"تتحول أزرار الصوت إلى أزرار إظهار نص، مع وميض بصري بدل الصوت.","showTextInstead":"إظهار النص بدلًا من ذلك","letterBoard":"لوحة الحروف — تهجئة اسم أو دواء","spellShow":"إظهار التهجئة","clearSpelling":"مسح التهجئة","spellDetail":"تهجيت هذا حرفًا بحرف.","pictogramTitle":"لوحة الصور","pictogramHint":"اضغط صورة لحاجة أساسية. تُرسم الصور داخل التطبيق؛ لا تُنزّل أي صور.","langPackTitle":"حزمة لغة مجتمعية","langPackHint":"استورد حزمة JSON مراجعة من عيادة أو مجموعة مجتمعية. يجب أن تحتوي كل العبارات؛ وتُوسم غير مراجعة حتى يفحصها إنسان.","importLangPack":"استيراد حزمة اللغة JSON","downloadLangTemplate":"تنزيل قالب حزمة اللغة","langPackLoaded":"تم تحميل حزمة اللغة ووسمها غير مراجعة.","langPackInvalid":"حزمة اللغة ناقصة أو غير صالحة — لم يُحمّل شيء.","unreviewed":"غير مراجعة","emergencyCallTitle":"رقم الطوارئ (مع تأكيد)","emergencyCallHint":"اختر البلد الذي أنت فيه الآن. يعرض BridgeWords الرقم ويطلب تأكيدك قبل أي اتصال. لا يتصل وحده أبدًا.","country":"البلد الذي أنا فيه الآن","confirmEmergency":"إظهار الرقم للتأكيد","callNow":"اتصال","verifyLocally":"تحقق محليًا — قد تتغير الأرقام وبعضها طبي فقط.","langNames":{"en":"الإنجليزية","zh":"الصينية المبسطة","es":"الإسبانية","ar":"العربية","fr":"الفرنسية","vi":"الفيتنامية"},"scenarioPhrases":{"write_cost":"من فضلك اكتب التكلفة."}},"fr":{"moreWays":"D’autres façons d’être compris","moreWaysHint":"Des alternatives intelligentes qui gardent les règles de sécurité : pas de traduction automatique, pas de diagnostic, aucun envoi.","typeShowTitle":"Écrivez et montrez (vos mots)","typeShowHint":"Écrivez dans votre langue. Affiché en très grand, exactement comme tapé, pour que le personnel le lise ou le traduise. BridgeWords ne le traduit pas.","typeShowPlaceholder":"Écrivez ici dans votre langue…","showTyped":"Montrer mes mots","typedDetail":"J’ai écrit ceci dans ma langue. Lisez-le ou traduisez-le, s’il vous plaît. Ce n’est pas une traduction automatique.","builderTitle":"Constructeur de phrases","builderHint":"Combinez des fragments relus — symptôme, zone, durée, douleur et type de douleur — la carte forme les phrases.","redFlagTitle":"Vous craignez que ce soit grave ?","redFlagHint":"Ceci ne diagnostique pas. Cela demande au personnel, en mots fixes relus, une évaluation urgente.","redFlagButton":"Demander une évaluation urgente","redFlagPhrase":"Évaluez-moi en urgence, s’il vous plaît. Je crains que ces symptômes soient graves.","interpreterTitle":"Aide d’un interprète","interpreterHint":"Enregistrez un numéro d’interprète ou de famille sur cet appareil seulement, ou montrez une carte nommant votre langue.","interpreterPhone":"Téléphone de l’interprète / famille","callInterpreter":"Appeler ce numéro","showInterpreterCard":"Montrer la demande d’interprète","interpreterPhrase":"Appelez un interprète en {language}, s’il vous plaît. J’ai besoin d’aide pour communiquer.","addressTitle":"Montrer mon adresse / hôtel","addressHint":"Écrivez où vous logez. Affiché en grand pour un taxi ou une ambulance. Sur cet appareil seulement.","addressPlaceholder":"Hôtel / adresse…","showAddress":"Montrer l’adresse","addressDetail":"Voici où je loge. Aidez-moi à y aller / envoyez de l’aide ici, s’il vous plaît.","profileTitle":"Mon fichier de profil","profileHint":"Exportez allergies, médicaments, maladies et contact dans un JSON que vous contrôlez, ou importez-le sur un nouveau téléphone. Sans compte ni envoi.","exportProfile":"Exporter le profil JSON","importProfile":"Importer le profil JSON","profileImported":"Profil importé sur cet appareil.","profileInvalid":"Ce fichier n’est pas un profil BridgeWords valide.","shareLink":"Copier le lien de remise","shareLinkCopied":"Lien copié. Il contient le texte de la carte : partagez-le seulement avec des personnes de confiance.","shareLinkWarning":"Le lien contient le texte de votre carte après le #. Toute personne ayant le lien peut le lire.","deafMode":"Mode texte d’abord (surdité)","deafModeHint":"Les boutons vocaux deviennent des boutons texte, avec un flash visuel au lieu du son.","showTextInstead":"Montrer le texte","letterBoard":"Tableau de lettres — épeler un nom ou un médicament","spellShow":"Montrer l’épellation","clearSpelling":"Effacer l’épellation","spellDetail":"J’ai épelé ceci lettre par lettre.","pictogramTitle":"Tableau d’images","pictogramHint":"Touchez une image pour un besoin essentiel. Images dessinées dans l’app ; aucun téléchargement.","langPackTitle":"Pack de langue communautaire","langPackHint":"Importez un pack JSON relu d’une clinique ou d’un groupe communautaire. Il doit contenir toutes les phrases ; marqué non relu jusqu’à vérification humaine.","importLangPack":"Importer le pack JSON","downloadLangTemplate":"Télécharger le modèle de pack","langPackLoaded":"Pack chargé et marqué non relu.","langPackInvalid":"Ce pack est incomplet ou invalide — rien n’a été chargé.","unreviewed":"non relu","emergencyCallTitle":"Numéro d’urgence (avec confirmation)","emergencyCallHint":"Choisissez le pays où vous êtes. BridgeWords montre le numéro et demande confirmation avant tout appel. Il n’appelle jamais seul.","country":"Pays où je suis maintenant","confirmEmergency":"Montrer le numéro à confirmer","callNow":"Appeler","verifyLocally":"Vérifiez localement — les numéros peuvent changer et certains sont médicaux seulement.","langNames":{"en":"anglais","zh":"chinois simplifié","es":"espagnol","ar":"arabe","fr":"français","vi":"vietnamien"},"scenarioPhrases":{"write_cost":"Écrivez le coût, s’il vous plaît."}},"vi":{"moreWays":"Thêm cách để được hiểu","moreWaysHint":"Giải pháp thông minh vẫn giữ quy tắc an toàn: không dịch máy, không chẩn đoán, không tải lên.","typeShowTitle":"Gõ và đưa xem (lời của bạn)","typeShowHint":"Gõ bằng ngôn ngữ của bạn. Hiển thị chữ thật lớn, nguyên văn, để nhân viên đọc hoặc tự dịch. BridgeWords không dịch nó.","typeShowPlaceholder":"Gõ tại đây bằng ngôn ngữ của bạn…","showTyped":"Đưa lời của tôi xem","typedDetail":"Tôi tự gõ bằng ngôn ngữ của mình. Xin đọc hoặc dịch giúp. Đây không phải dịch máy.","builderTitle":"Ghép câu","builderHint":"Kết hợp các mảnh đã kiểm duyệt — triệu chứng, vị trí, thời gian, mức đau và kiểu đau — thẻ sẽ tự ghép thành câu.","redFlagTitle":"Lo lắng tình trạng nghiêm trọng?","redFlagHint":"Điều này không chẩn đoán. Nó yêu cầu nhân viên, bằng câu cố định đã kiểm duyệt, đánh giá khẩn cấp.","redFlagButton":"Yêu cầu đánh giá khẩn cấp","redFlagPhrase":"Xin đánh giá khẩn cấp cho tôi. Tôi lo các triệu chứng này có thể nghiêm trọng.","interpreterTitle":"Trợ giúp thông dịch","interpreterHint":"Lưu số điện thoại thông dịch viên hoặc gia đình chỉ trên thiết bị này, hoặc đưa thẻ yêu cầu ghi rõ ngôn ngữ của bạn.","interpreterPhone":"Điện thoại thông dịch viên / gia đình","callInterpreter":"Gọi số này","showInterpreterCard":"Đưa yêu cầu thông dịch xem","interpreterPhrase":"Xin gọi thông dịch viên tiếng {language}. Tôi cần giúp giao tiếp.","addressTitle":"Đưa địa chỉ / khách sạn xem","addressHint":"Gõ nơi bạn ở. Hiển thị chữ lớn cho taxi hoặc xe cấp cứu. Chỉ lưu trên thiết bị này.","addressPlaceholder":"Khách sạn / địa chỉ…","showAddress":"Đưa địa chỉ xem","addressDetail":"Đây là nơi tôi ở. Xin giúp tôi đến đó / gửi trợ giúp đến đây.","profileTitle":"Tệp hồ sơ của tôi","profileHint":"Xuất dị ứng, thuốc, bệnh và liên lạc thành JSON do bạn kiểm soát, hoặc nhập trên điện thoại mới. Không tài khoản, không tải lên.","exportProfile":"Xuất hồ sơ JSON","importProfile":"Nhập hồ sơ JSON","profileImported":"Đã nhập hồ sơ vào thiết bị này.","profileInvalid":"Tệp đó không phải hồ sơ BridgeWords hợp lệ.","shareLink":"Sao chép liên kết bàn giao","shareLinkCopied":"Đã sao chép liên kết. Liên kết chứa nội dung thẻ — chỉ chia sẻ với người bạn tin tưởng.","shareLinkWarning":"Liên kết chứa nội dung thẻ sau dấu #. Ai có liên kết cũng đọc được.","deafMode":"Chế độ chữ trước (khiếm thính)","deafModeHint":"Nút đọc thành nút hiển thị chữ, nhấp nháy hình ảnh thay cho âm thanh.","showTextInstead":"Hiển thị chữ thay thế","letterBoard":"Bảng chữ cái — đánh vần tên hoặc thuốc","spellShow":"Đưa phần đánh vần xem","clearSpelling":"Xóa đánh vần","spellDetail":"Tôi đánh vần từng chữ cái.","pictogramTitle":"Bảng hình ảnh","pictogramHint":"Chạm hình cho nhu cầu cơ bản. Hình vẽ trong ứng dụng; không tải hình nào.","langPackTitle":"Gói ngôn ngữ cộng đồng","langPackHint":"Nhập gói JSON đã kiểm duyệt từ phòng khám hoặc nhóm cộng đồng. Phải đủ mọi câu; được ghi chưa kiểm duyệt đến khi có người kiểm tra.","importLangPack":"Nhập gói ngôn ngữ JSON","downloadLangTemplate":"Tải mẫu gói ngôn ngữ","langPackLoaded":"Đã tải gói ngôn ngữ và ghi chưa kiểm duyệt.","langPackInvalid":"Gói ngôn ngữ thiếu hoặc không hợp lệ — chưa tải gì cả.","unreviewed":"chưa kiểm duyệt","emergencyCallTitle":"Số cấp cứu (có xác nhận)","emergencyCallHint":"Chọn quốc gia bạn đang ở. BridgeWords hiển thị số và yêu cầu xác nhận trước khi gọi. Ứng dụng không bao giờ tự gọi.","country":"Quốc gia tôi đang ở","confirmEmergency":"Hiển thị số để xác nhận","callNow":"Gọi","verifyLocally":"Hãy kiểm tra tại địa phương — số có thể thay đổi và một số chỉ dành cho y tế.","langNames":{"en":"tiếng Anh","zh":"tiếng Trung giản thể","es":"tiếng Tây Ban Nha","ar":"tiếng Ả Rập","fr":"tiếng Pháp","vi":"tiếng Việt"},"scenarioPhrases":{"write_cost":"Xin viết chi phí ra giấy."}}};

var EXTRA4_STR = {
  en: { confirmErase: "Tap again to erase" },
  zh: { confirmErase: "再点一次确认清除" },
  es: { confirmErase: "Toca otra vez para borrar" },
  ar: { confirmErase: "اضغط مرة أخرى للحذف" },
  fr: { confirmErase: "Touchez encore pour effacer" },
  vi: { confirmErase: "Chạm lần nữa để xóa" }
};
var EXTRA5_STR = {
  en: { removeLangPack: "Remove language pack", langPackRemoved: "Language pack removed from this device." },
  zh: { removeLangPack: "移除语言包", langPackRemoved: "语言包已从这台设备移除。" },
  es: { removeLangPack: "Quitar paquete de idioma", langPackRemoved: "Paquete de idioma eliminado de este dispositivo." },
  ar: { removeLangPack: "إزالة حزمة اللغة", langPackRemoved: "تمت إزالة حزمة اللغة من هذا الجهاز." },
  fr: { removeLangPack: "Retirer le pack de langue", langPackRemoved: "Pack de langue retiré de cet appareil." },
  vi: { removeLangPack: "Gỡ gói ngôn ngữ", langPackRemoved: "Đã gỡ gói ngôn ngữ khỏi thiết bị này." }
};
[EXTRA_STR, EXTRA2_STR, EXTRA3_STR, EXTRA4_STR, EXTRA5_STR].forEach(function (dict) {
Object.keys(dict).forEach(function (lang) {
  var extra = dict[lang];
  Object.keys(extra).forEach(function (key) {
    if (extra[key] && typeof extra[key] === "object") {
      STR[lang][key] = Object.assign({}, STR[lang][key] || {}, extra[key]);
    } else {
      STR[lang][key] = extra[key];
    }
  });
});
});
var ANSWER_ICONS = { yes:"✅", no:"⛔", not_sure:"❓", dont_understand:"🙉", write_down:"✍️", speak_slowly:"🐢", need_interpreter:"🗣️", point_here:"👉", sometimes:"🔁", better:"📈", worse:"📉", left_side:"⬅️", right_side:"➡️" };
var SCENARIO_ICONS = {
  pharm_refill:"💊", pharm_how_often:"🕒", pharm_side_effect:"⚠️", pharm_generic:"💲",
  discharge_return:"↩️", discharge_how_take:"🏠", discharge_followup:"📅", discharge_warning:"🚨",
  reg_no_insurance:"🪪", reg_interpreter:"🗣️", reg_contact_family:"📞", reg_help_form:"📝",
  child_fever:"🌡️", child_not_eating:"🍽️", child_breathing:"🫁", caregiver_talk:"🤝", dementia_confused:"🧠", help_answer:"💬",
  deaf_write:"🦻", hard_hearing_face:"👂", low_vision_large:"👓", explain_risks:"⚖️", consent_interpreter:"🗣️", no_consent:"✋",
  labor_contractions:"🤰", waters_broke:"💧", pregnant_bleeding:"🩸", unsafe_self:"🛟", quiet_safe:"🕊️", pain_spreads:"↗️",
  cost_how_much:"💲", cannot_pay:"🧾", write_cost:"✍️", transport_home:"🚕", phone_charger:"🔌", dietary:"🍲", prayer_quiet:"🙏",
  dental_treatment:"🦷", eye_exam:"👁️", vaccination:"💉", sexual_health_private:"🔒", assault_private:"🛡️", alcohol_withdrawal:"🍺"
};
var SCENARIO_GROUPS = {
  pharmacy:["pharm_refill","pharm_how_often","pharm_side_effect","pharm_generic"],
  discharge:["discharge_return","discharge_how_take","discharge_followup","discharge_warning"],
  registration:["reg_no_insurance","reg_interpreter","reg_contact_family","reg_help_form"],
  family:["child_fever","child_not_eating","child_breathing","caregiver_talk","dementia_confused","help_answer"],
  rights:["deaf_write","hard_hearing_face","low_vision_large","explain_risks","consent_interpreter","no_consent"],
  urgent:["labor_contractions","waters_broke","pregnant_bleeding","unsafe_self","quiet_safe","pain_spreads"],
  practical:["cost_how_much","write_cost","cannot_pay","transport_home","phone_charger","dietary","prayer_quiet"],
  special:["dental_treatment","eye_exam","vaccination","sexual_health_private","assault_private","alcohol_withdrawal"]
};
var WHO_ICONS = { me:"🙋", child:"🧒", parent:"🧓", spouse:"💑", family:"👨‍👩‍👧" };
var QUALITY_ICONS = { sharp:"⚡", dull:"🌫️", burning:"🔥", pressure:"🪨", comes_goes:"🌊" };
var CONDITION_ICONS = { diabetes:"🍬", hypertension:"❤️", asthma:"🫁", heart_disease:"💓", kidney_disease:"🫘", epilepsy:"🧠" };
var ALLERGY_ICONS = { penicillin:"💊", peanuts:"🥜", shellfish:"🦐", latex:"🧤", nsaids:"💊", contrast_dye:"🧪" };
var MED_ICONS = { insulin:"💉", inhaler:"🫁", blood_thinner:"🩸", blood_pressure:"❤️", diabetes_med:"🍬", heart_med:"💓" };

var SYMPTOM_ICONS = {
  chest_pain: "💔", fever: "🌡️", cough: "🤧", headache: "🤕",
  stomach_pain: "🤢", nausea: "😖", dizziness: "💫", bleeding: "🩸",
  injury: "🩹", breathing: "🫁", allergic: "⚠️", toothache: "🦷",
  sore_throat: "🗣️", ear_pain: "👂", rash: "🔴", diarrhea: "🚽",
  swelling: "🎈", fainted: "😵", eye_pain:"👁️", vision_change:"👓", urination_pain:"🚽", back_pain:"🧍", joint_pain:"🦴", weakness_numbness:"🦾"
};
var EMERGENCY_ICONS = {
  ambulance: "🚑", help_now: "🆘", cant_breathe: "😮‍💨", faint: "😵‍💫", pregnant_pain: "🤰", stroke_signs:"🧠", seizure_now:"⚡", suicidal_help:"🛟"
};
var NEED_ICONS = {
  doctor: "🩺", nurse: "👩‍⚕️", interpreter: "🗣️", water: "💧",
  toilet: "🚻", pain_relief: "💊", lie_down: "🛏️", family: "📞",
  wheelchair: "♿", pharmacy: "🏥", appointment: "📅", insurance: "🪪", blanket:"🛏️", privacy:"🫣", female_staff:"👩‍⚕️", charger:"🔌"
};

var state = {
  patientLang: "zh", clinicLang: "en",
  symptom: null, area: null, pain: 0, needs: {}, question: "where",
  duration: null, emergency: null, answer: null, scenario: null, number: "", allergyPicks: {}, medPicks: {},
  who: null, painQuality: null, conditionPicks: {}, appointment: "", temperature: "",
  showText: "", showKind: "", redFlag: false, interpreterRequest: false, deafMode: false, pictogram: false, spellText: ""
};

function $(id) { return document.getElementById(id); }
function fill(template, vars) {
  return template.replace(/\{(\w+)\}/g, function (_, k) { return vars[k] != null ? vars[k] : ""; });
}
function listJoin(items, lang) {
  if (lang === "zh") return items.join("、");
  if (lang === "ar") return items.join("، ");
  return items.join(", ");
}

function selectedLabels(dict, picks, lang) {
  return Object.keys(picks || {}).filter(function (k) { return picks[k] && dict[k]; })
    .map(function (k) { return dict[k]; });
}
function detectLang(languages) {
  if (!Array.isArray(languages)) return null;
  for (var i = 0; i < languages.length; i++) {
    var base = String(languages[i] || "").toLowerCase().split("-")[0];
    if (STR[base]) return base;
  }
  return null;
}
function formatAppointment(value, lang) {
  var m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(String(value || ""));
  if (!m) return String(value || "");
  var d = new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
  try {
    return d.toLocaleString(LANG_META[lang].speech, { weekday: "short", year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  } catch (e) { return m[1] + "-" + m[2] + "-" + m[3] + " " + m[4] + ":" + m[5]; }
}
function buildMessage(lang, notesOverride) {
  var s = STR[lang];
  var override = !!(state.emergency || state.interpreterRequest || state.showText || state.number || state.temperature || state.appointment || state.scenario || state.answer);
  var main = state.emergency
    ? s.emergency[state.emergency]
    : state.interpreterRequest
      ? fill(s.interpreterPhrase, { language: s.langNames[state.patientLang] || state.patientLang })
      : state.showText
        ? state.showText
        : state.redFlag && !state.symptom && !state.scenario && !state.answer
          ? s.redFlagPhrase
          : state.number
      ? state.number
      : state.temperature
        ? state.temperature
        : state.appointment
          ? formatAppointment(state.appointment, lang)
          : state.scenario
        ? s.scenarioPhrases[state.scenario]
        : state.answer
          ? s.answers[state.answer]
          : state.symptom === "fainted"
            ? s.symptoms.fainted + (lang === "zh" ? "。" : ".")
          : state.symptom
            ? fill(s.symptomSentence, { symptom: s.symptoms[state.symptom] })
            : s.noSymptom;
  var details = [s.help];
  if (state.showKind === "typed") details.push(s.typedDetail);
  if (state.showKind === "address") details.push(s.addressDetail);
  if (state.showKind === "spell") details.push(s.spellDetail);
  if (state.redFlag && main !== s.redFlagPhrase) details.push(s.redFlagPhrase);
  if (state.who && state.who !== "me" && s.whoPhrases[state.who]) details.push(s.whoPhrases[state.who]);
  if (state.temperature) details.push(fill(s.tempSentence, { n: state.temperature }));
  if (state.appointment) details.push(fill(s.appointmentSentence, { when: formatAppointment(state.appointment, lang) }));
  if (state.number) details.push(fill(s.numberSentence, { n: state.number }));
  if (!override) {
    if (state.area) details.push(fill(s.areaSentence, { area: s.areas[state.area] }));
    if (state.duration) details.push(fill(s.durationSentence, { duration: s.durations[state.duration] }));
    if (state.pain > 0) details.push(fill(s.painSentence, { n: state.pain }));
    if (state.painQuality && s.painQuality[state.painQuality]) details.push(fill(s.painQualitySentence, { quality: s.painQuality[state.painQuality] }));
  }
  var needKeys = Object.keys(state.needs).filter(function (k) { return state.needs[k]; });
  if (needKeys.length && !state.answer && !state.number && !state.temperature && !state.appointment && !state.showText && !state.interpreterRequest) {
    details.push(fill(s.needSentence, {
      needs: listJoin(needKeys.map(function (k) { return s.needs[k]; }), lang)
    }));
  }
  var allergyPicks = notesOverride && notesOverride.allergyPicks ? notesOverride.allergyPicks : state.allergyPicks;
  var medPicks = notesOverride && notesOverride.medPicks ? notesOverride.medPicks : state.medPicks;
  var allergyFree = notesOverride ? (notesOverride.allergies || "") : $("allergies").value.trim();
  var medFree = notesOverride ? (notesOverride.medications || "") : $("medications").value.trim();
  var allergyParts = selectedLabels(s.allergyOptions, allergyPicks, lang);
  if (allergyFree) allergyParts.push(allergyFree);
  var medParts = selectedLabels(s.medOptions, medPicks, lang);
  if (medFree) medParts.push(medFree);
  var conditionPicks = notesOverride && notesOverride.conditionPicks ? notesOverride.conditionPicks : state.conditionPicks;
  var conditionParts = selectedLabels(s.conditions, conditionPicks, lang);
  var notes = [];
  if (conditionParts.length) notes.push(fill(s.conditionSentence, { value: listJoin(conditionParts, lang) }));
  if (allergyParts.length) notes.push(fill(s.allergySentence, { value: listJoin(allergyParts, lang) }));
  if (medParts.length) notes.push(fill(s.medSentence, { value: listJoin(medParts, lang) }));
  return { main: main, detail: details.join(" "), notes: notes.join("\n"),
    hasWarning: allergyParts.length > 0 };
}


/* --- Safe storage: private mode / quota errors never break the app --- */
var storage = {
  get: function (key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  },
  set: function (key, value) {
    try { localStorage.setItem(key, value); return true; } catch (e) { return false; }
  },
  remove: function (key) {
    try { localStorage.removeItem(key); } catch (e) { /* ignore */ }
  }
};
function safeParse(raw, fallback) {
  if (!raw) return fallback;
  try {
    var v = JSON.parse(raw);
    return v == null ? fallback : v;
  } catch (e) { return fallback; }
}

/* --- Favorites & recent state (pure helpers, unit-tested) --- */
function snapshotState() {
  return {
    patientLang: state.patientLang, clinicLang: state.clinicLang,
    symptom: state.symptom, area: state.area, pain: state.pain,
    needs: Object.keys(state.needs).filter(function (k) { return state.needs[k]; }),
    duration: state.duration, emergency: state.emergency,
    answer: state.answer, scenario: state.scenario, number: state.number,
    allergyPicks: Object.keys(state.allergyPicks).filter(function (k) { return state.allergyPicks[k]; }),
    medPicks: Object.keys(state.medPicks).filter(function (k) { return state.medPicks[k]; }),
    who: state.who, painQuality: state.painQuality,
    conditionPicks: Object.keys(state.conditionPicks).filter(function (k) { return state.conditionPicks[k]; }),
    appointment: state.appointment, temperature: state.temperature,
    showText: state.showText, showKind: state.showKind, redFlag: state.redFlag,
    interpreterRequest: state.interpreterRequest,
    question: state.question, spellText: state.spellText
  };
}
function validAppointment(value) {
  var m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(String(value || "").slice(0, 16));
  if (!m) return "";
  var d = new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
  var ok = d.getFullYear() === +m[1] && d.getMonth() === +m[2] - 1 &&
    d.getDate() === +m[3] && d.getHours() === +m[4] && d.getMinutes() === +m[5];
  return ok ? String(value).slice(0, 16) : "";
}
function validTemperature(value) {
  var m = /^(\d{2,3}(?:\.\d)?)°([CF])$/.exec(String(value || ""));
  if (!m) return "";
  var n = parseFloat(m[1]);
  var ok = m[2] === "C" ? (n >= 30 && n <= 45) : (n >= 86 && n <= 113);
  return ok ? m[1] + "°" + m[2] : "";
}
function validSnapshot(snap) {
  if (!snap || typeof snap !== "object") return null;
  var en = STR.en;
  function pick(value, dict) { return value && dict[value] ? value : null; }
  function pickList(value, dict) {
    return Array.isArray(value) ? value.filter(function (k) { return dict[k]; }) : [];
  }
  return {
    patientLang: STR[snap.patientLang] ? snap.patientLang : "zh",
    clinicLang: STR[snap.clinicLang] ? snap.clinicLang : "en",
    symptom: pick(snap.symptom, en.symptoms),
    area: pick(snap.area, en.areas),
    pain: Math.min(10, Math.max(0, Math.round(Number(snap.pain) || 0))),
    needs: pickList(snap.needs, en.needs),
    duration: pick(snap.duration, en.durations),
    emergency: pick(snap.emergency, en.emergency),
    answer: pick(snap.answer, en.answers),
    scenario: pick(snap.scenario, en.scenarioPhrases),
    number: String(snap.number || "").replace(/[^0-9]/g, "").slice(0, 12),
    allergyPicks: pickList(snap.allergyPicks, en.allergyOptions),
    medPicks: pickList(snap.medPicks, en.medOptions),
    who: pick(snap.who, en.whoLabels),
    painQuality: pick(snap.painQuality, en.painQuality),
    conditionPicks: pickList(snap.conditionPicks, en.conditions),
    appointment: validAppointment(snap.appointment),
    temperature: validTemperature(snap.temperature),
    showText: String(snap.showText || "").slice(0, 300),
    showKind: ["typed", "address", "spell"].indexOf(snap.showKind) >= 0 ? snap.showKind : "",
    redFlag: snap.redFlag === true,
    interpreterRequest: snap.interpreterRequest === true,
    question: pick(snap.question, en.questions) || "where",
    spellText: String(snap.spellText || "").slice(0, 60)
  };
}
function applySnapshot(snap) {
  var v = validSnapshot(snap);
  if (!v) return false;
  state.patientLang = v.patientLang;
  state.clinicLang = v.clinicLang;
  state.symptom = v.symptom;
  state.area = v.area;
  state.pain = v.pain;
  state.needs = {};
  v.needs.forEach(function (k) { state.needs[k] = true; });
  state.duration = v.duration;
  state.emergency = v.emergency;
  state.answer = v.answer;
  state.scenario = v.scenario;
  state.number = v.number;
  state.allergyPicks = {};
  v.allergyPicks.forEach(function (k) { state.allergyPicks[k] = true; });
  state.medPicks = {};
  v.medPicks.forEach(function (k) { state.medPicks[k] = true; });
  state.who = v.who; state.painQuality = v.painQuality;
  state.conditionPicks = {};
  v.conditionPicks.forEach(function (k) { state.conditionPicks[k] = true; });
  state.appointment = v.appointment; state.temperature = v.temperature;
  state.showText = v.showText; state.showKind = v.showKind; state.redFlag = v.redFlag;
  state.interpreterRequest = v.interpreterRequest;
  state.question = v.question; state.spellText = v.spellText;
  return true;
}
function addFavorite(list, snap, max) {
  var key = JSON.stringify(snap);
  var out = (Array.isArray(list) ? list : []).filter(function (f) {
    return JSON.stringify(f) !== key;
  });
  out.unshift(snap);
  return out.slice(0, max || 5);
}
function loadFavorites() {
  var list = safeParse(storage.get("bridgewords.favorites"), []);
  return Array.isArray(list) ? list.map(validSnapshot).filter(Boolean) : [];
}
function saveRecent() {
  storage.set("bridgewords.recent", JSON.stringify(snapshotState()));
}

/* --- Speech voice picking (pure helper, unit-tested) --- */
function pickVoice(voices, lang) {
  if (!voices || !voices.length) return null;
  var want = (LANG_META[lang] ? LANG_META[lang].speech : lang).toLowerCase();
  var base = want.split("-")[0];
  var exact = null, prefix = null;
  voices.forEach(function (v) {
    var vl = (v.lang || "").toLowerCase().replace("_", "-");
    if (vl === want && !exact) exact = v;
    else if (vl.split("-")[0] === base && !prefix) prefix = v;
  });
  return exact || prefix || null;
}


/* --- Smart alternatives to deliberate omissions (all offline) --- */
var EMERGENCY_NUMBERS = [
  { country: "China 中国", number: "120", note: "medical" },
  { country: "United States / Canada", number: "911", note: "" },
  { country: "United Kingdom / Ireland", number: "999", note: "112 also works" },
  { country: "Most of Europe (EU)", number: "112", note: "" },
  { country: "Australia", number: "000", note: "" },
  { country: "New Zealand", number: "111", note: "" },
  { country: "Japan 日本", number: "119", note: "ambulance / fire" },
  { country: "South Korea 한국", number: "119", note: "" },
  { country: "India भारत", number: "112", note: "" },
  { country: "Brazil Brasil", number: "192", note: "ambulance" },
  { country: "Mexico México", number: "911", note: "" },
  { country: "Singapore", number: "995", note: "ambulance" },
  { country: "Thailand ไทย", number: "1669", note: "medical" },
  { country: "Vietnam Việt Nam", number: "115", note: "medical" },
  { country: "Philippines", number: "911", note: "" },
  { country: "Indonesia", number: "118", note: "ambulance" },
  { country: "Malaysia", number: "999", note: "" },
  { country: "United Arab Emirates الإمارات", number: "998", note: "ambulance" },
  { country: "Switzerland Schweiz", number: "144", note: "ambulance" },
  { country: "Israel ישראל", number: "101", note: "ambulance" },
  { country: "Türkiye", number: "112", note: "" },
  { country: "South Africa", number: "10177", note: "ambulance" }
];
function sanitizePhone(value) {
  var raw = String(value || "").trim();
  var plus = raw.charAt(0) === "+";
  var digits = raw.replace(/[^0-9]/g, "").slice(0, 15);
  return digits.length >= 5 ? (plus ? "+" : "") + digits : "";
}
function telHref(value) {
  var n = sanitizePhone(value);
  return n ? "tel:" + n : "";
}
function composeFragments(lang) {
  var s = STR[lang], out = [];
  if (state.symptom === "fainted") out.push(s.symptoms.fainted + (lang === "zh" ? "。" : "."));
  else if (state.symptom) out.push(fill(s.symptomSentence, { symptom: s.symptoms[state.symptom] }));
  if (state.area) out.push(fill(s.areaSentence, { area: s.areas[state.area] }));
  if (state.duration) out.push(fill(s.durationSentence, { duration: s.durations[state.duration] }));
  if (state.pain > 0) out.push(fill(s.painSentence, { n: state.pain }));
  if (state.painQuality && s.painQuality[state.painQuality])
    out.push(fill(s.painQualitySentence, { quality: s.painQuality[state.painQuality] }));
  return out;
}
function makeProfile(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) input = {};
  function str(v, max) { return typeof v === "string" ? v.slice(0, max) : ""; }
  function list(v, dict) {
    return (Array.isArray(v) ? v : []).filter(function (k) { return typeof k === "string" && dict[k]; });
  }
  return {
    type: "bridgewords-profile", version: 1,
    patientLang: STR[input.patientLang] ? input.patientLang : "zh",
    clinicLang: STR[input.clinicLang] ? input.clinicLang : "en",
    allergies: str(input.allergies, 120),
    medications: str(input.medications, 120),
    allergyPicks: list(input.allergyPicks, STR.en.allergyOptions),
    medPicks: list(input.medPicks, STR.en.medOptions),
    conditionPicks: list(input.conditionPicks, STR.en.conditions),
    interpreterPhone: sanitizePhone(typeof input.interpreterPhone === "string" ? input.interpreterPhone : ""),
    address: str(input.address, 200)
  };
}
function validateProfile(obj) {
  if (!obj || typeof obj !== "object" || Array.isArray(obj) || obj.type !== "bridgewords-profile") return null;
  if (obj.version !== 1) return null;
  return makeProfile(obj);
}
function encodeShareHash(text) {
  var bytes = new TextEncoder().encode(String(text || "").slice(0, 1200));
  var bin = "";
  bytes.forEach(function (b) { bin += String.fromCharCode(b); });
  return "#card=" + btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function decodeShareHash(hash) {
  var m = /#card=([A-Za-z0-9_-]{1,4000})(?![A-Za-z0-9_-])/.exec(String(hash || ""));
  if (!m) return "";
  try {
    var b64 = m[1].replace(/-/g, "+").replace(/_/g, "/");
    while (b64.length % 4) b64 += "=";
    var bin = atob(b64), bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes).slice(0, 1200);
  } catch (e) { return ""; }
}
function placeholderSet(str) {
  return (String(str).match(/\{(\w+)\}/g) || []).sort().join(",");
}
function validateLanguagePack(pack) {
  var errors = [];
  if (!pack || typeof pack !== "object" || Array.isArray(pack)) return { ok: false, errors: ["not an object"] };
  if (!/^[a-z]{2,3}(-[a-z]{2})?$/.test(String(pack.code || ""))) errors.push("code");
  if (["en", "zh", "es", "ar", "fr", "vi"].indexOf(pack.code) >= 0) errors.push("code is built-in");
  if (!pack.name || typeof pack.name !== "string" || pack.name.length > 60) errors.push("name");
  if (["ltr", "rtl"].indexOf(pack.dir) < 0) errors.push("dir");
  if (!pack.speech || typeof pack.speech !== "string" || !/^[a-z]{2,3}(-[A-Za-z]{2,4})?$/.test(pack.speech)) errors.push("speech");
  if (!pack.strings || typeof pack.strings !== "object" || Array.isArray(pack.strings)) { errors.push("strings"); return { ok: false, errors: errors }; }
  (function walk(ref, got, path) {
    Object.keys(ref).forEach(function (k) {
      var p = path ? path + "." + k : k;
      if (ref[k] && typeof ref[k] === "object") {
        if (!got || typeof got[k] !== "object" || Array.isArray(got[k])) errors.push(p);
        else walk(ref[k], got[k], p);
      } else {
        if (!got || typeof got[k] !== "string" || !got[k].trim() || got[k].length > 600) errors.push(p);
        else if (placeholderSet(ref[k]) !== placeholderSet(got[k])) errors.push(p + " placeholders");
      }
    });
    if (got) Object.keys(got).forEach(function (k) {
      if (!(k in ref)) errors.push((path ? path + "." : "") + k + " unexpected");
    });
  })(STR.en, pack.strings, "");
  return { ok: errors.length === 0, errors: errors.slice(0, 20) };
}
function registerLanguagePack(pack) {
  var v = validateLanguagePack(pack);
  if (!v.ok) return v;
  STR[pack.code] = pack.strings;
  LANG_META[pack.code] = { name: pack.name, speech: pack.speech, dir: pack.dir, unreviewed: true };
  return v;
}
var PICTOGRAMS = [
  { key: "water", need: "water", svg: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 6C32 6 14 30 14 42a18 18 0 0 0 36 0C50 30 32 6 32 6Z" fill="#0b5fa5"/></svg>' },
  { key: "toilet", need: "toilet", svg: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="10" r="7" fill="#14202b"/><path d="M22 22h20v18H34v18h-8V40h-4z" fill="#14202b"/></svg>' },
  { key: "pain", need: "pain_relief", svg: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M36 4 14 38h14l-4 22 24-36H34z" fill="#e4572e"/></svg>' },
  { key: "doctor", need: "doctor", svg: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M24 8h16v16h16v16H40v16H24V40H8V24h16z" fill="#1d7a4f"/></svg>' },
  { key: "bed", need: "lie_down", svg: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="6" y="34" width="52" height="10" rx="3" fill="#0b5fa5"/><rect x="6" y="20" width="8" height="28" fill="#14202b"/><rect x="14" y="26" width="18" height="8" rx="4" fill="#9fd0f5"/></svg>' },
  { key: "phone", need: "family", svg: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M18 6h10l4 16-8 6a34 34 0 0 0 12 12l6-8 16 4v10a6 6 0 0 1-7 6C28 50 14 36 12 13a6 6 0 0 1 6-7Z" fill="#14202b"/></svg>' },
  { key: "interpreter", need: "interpreter", svg: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="8" y="10" width="34" height="24" rx="6" fill="#0b5fa5"/><path d="M18 34l-2 14 16-14" fill="#0b5fa5"/><rect x="34" y="30" width="24" height="18" rx="5" fill="#e4572e"/></svg>' },
  { key: "pharmacy", need: "pharmacy", svg: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="18" y="16" width="28" height="42" rx="6" fill="#fff" stroke="#14202b" stroke-width="4"/><path d="M28 26h8v8h8v8h-8v8h-8v-8h-8v-8h8z" fill="#1d7a4f"/></svg>' }
];

function renderTiles() {
  var p = STR[state.patientLang];
  var grid = $("symptom-grid");
  grid.innerHTML = "";
  Object.keys(SYMPTOM_ICONS).forEach(function (key) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "tile" + (state.symptom === key ? " selected" : "");
    b.setAttribute("aria-pressed", state.symptom === key ? "true" : "false");
    b.setAttribute("data-focus-key", "symptom-" + key);
    b.innerHTML = '<span class="icon" aria-hidden="true">' + SYMPTOM_ICONS[key] + "</span><span></span>";
    b.lastChild.textContent = p.symptoms[key];
    b.addEventListener("click", function () {
      state.symptom = state.symptom === key ? null : key;
      state.emergency = null; state.answer = null; state.scenario = null; state.number = ""; state.temperature = ""; state.appointment = ""; state.showText = ""; state.showKind = ""; state.interpreterRequest = false;
      renderAll();
    });
    grid.appendChild(b);
  });

  var areaChips = $("area-chips");
  areaChips.innerHTML = "";
  Object.keys(p.areas).forEach(function (key) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "chip" + (state.area === key ? " selected" : "");
    b.setAttribute("data-focus-key", "area-" + key);
    b.setAttribute("aria-pressed", state.area === key ? "true" : "false");
    b.textContent = p.areas[key];
    b.addEventListener("click", function () {
      state.area = state.area === key ? null : key;
      renderAll();
    });
    areaChips.appendChild(b);
  });
  document.querySelectorAll("#body-svg .zone").forEach(function (zone) {
    var area = zone.getAttribute("data-area");
    zone.classList.toggle("selected", area === state.area);
    zone.setAttribute("aria-label", p.areas[area] || area);
    zone.setAttribute("aria-pressed", area === state.area ? "true" : "false");
  });

  var needChips = $("need-chips");
  needChips.innerHTML = "";
  Object.keys(NEED_ICONS).forEach(function (key) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "chip" + (state.needs[key] ? " selected" : "");
    b.setAttribute("data-focus-key", "need-" + key);
    b.setAttribute("aria-pressed", state.needs[key] ? "true" : "false");
    b.textContent = NEED_ICONS[key] + " " + p.needs[key];
    b.addEventListener("click", function () {
      state.needs[key] = !state.needs[key];
      renderAll();
    });
    needChips.appendChild(b);
  });

  var qGrid = $("clinic-questions");
  qGrid.innerHTML = "";
  Object.keys(STR[state.clinicLang].questions).forEach(function (key) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "tile" + (state.question === key ? " selected" : "");
    b.setAttribute("data-focus-key", "question-" + key);
    b.setAttribute("aria-pressed", state.question === key ? "true" : "false");
    b.textContent = STR[state.clinicLang].questions[key];
    b.addEventListener("click", function () {
      state.question = key;
      renderAll();
      if (typeof askClinicQuestion === "function") askClinicQuestion();
    });
    qGrid.appendChild(b);
  });

  var emGrid = $("emergency-grid");
  if (emGrid) {
    emGrid.innerHTML = "";
    Object.keys(EMERGENCY_ICONS).forEach(function (key) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "chip emergency-chip" + (state.emergency === key ? " selected" : "");
      b.setAttribute("data-focus-key", "emergency-" + key);
      b.setAttribute("aria-pressed", state.emergency === key ? "true" : "false");
      b.textContent = EMERGENCY_ICONS[key] + " " + p.emergency[key];
      b.addEventListener("click", function () {
        state.emergency = state.emergency === key ? null : key;
        if (state.emergency) { state.answer = null; state.scenario = null; state.number = ""; state.temperature = ""; state.appointment = ""; state.showText = ""; state.showKind = ""; state.interpreterRequest = false; }
        renderAll();
        if (state.emergency) showToStaff();
      });
      emGrid.appendChild(b);
    });
  }

  var durChips = $("duration-chips");
  if (durChips) {
    durChips.innerHTML = "";
    Object.keys(p.durations).forEach(function (key) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "chip" + (state.duration === key ? " selected" : "");
      b.setAttribute("data-focus-key", "duration-" + key);
      b.setAttribute("aria-pressed", state.duration === key ? "true" : "false");
      b.textContent = p.durations[key];
      b.addEventListener("click", function () {
        state.duration = state.duration === key ? null : key;
        renderAll();
      });
      durChips.appendChild(b);
    });
  }
  renderFavorites();
}


function makeChip(label, selected, onClick, extraClass, focusKey) {
  var b = document.createElement("button");
  b.type = "button";
  if (focusKey) b.setAttribute("data-focus-key", focusKey);
  b.className = "chip" + (extraClass ? " " + extraClass : "") + (selected ? " selected" : "");
  b.setAttribute("aria-pressed", selected ? "true" : "false");
  b.textContent = label;
  b.addEventListener("click", onClick);
  return b;
}
function renderRealWorld() {
  var p = STR[state.patientLang];
  var answerGrid = $("answer-grid");
  if (answerGrid) {
    answerGrid.innerHTML = "";
    Object.keys(ANSWER_ICONS).forEach(function (key) {
      answerGrid.appendChild(makeChip(ANSWER_ICONS[key] + " " + p.answers[key],
        state.answer === key, function () {
          state.answer = state.answer === key ? null : key;
          if (state.answer) { state.emergency = null; state.scenario = null; state.number = ""; state.temperature = ""; state.appointment = ""; state.showText = ""; state.showKind = ""; state.interpreterRequest = false; }
          renderAll();
          if (state.answer) showToStaff();
        }, "answer-chip", "answer-" + key));
    });
  }
  var display = $("number-display");
  if (display) display.textContent = state.number || "—";
  var scenarioWrap = $("scenario-groups");
  if (scenarioWrap) {
    scenarioWrap.innerHTML = "";
    Object.keys(SCENARIO_GROUPS).forEach(function (group) {
      var detailsEl = document.createElement("details");
      detailsEl.className = "scenario-group";
      detailsEl.setAttribute("data-group", group);
      if (group === "pharmacy" || group === "family") detailsEl.open = true;
      var h = document.createElement("summary");
      h.textContent = p.scenarioGroups[group];
      detailsEl.appendChild(h);
      scenarioWrap.appendChild(detailsEl);
      var row = document.createElement("div");
      row.className = "chips scenario-chips";
      SCENARIO_GROUPS[group].forEach(function (key) {
        row.appendChild(makeChip(SCENARIO_ICONS[key] + " " + p.scenarioPhrases[key],
          state.scenario === key, function () {
            state.scenario = state.scenario === key ? null : key;
            if (state.scenario) { state.emergency = null; state.answer = null; state.number = ""; state.temperature = ""; state.appointment = ""; state.showText = ""; state.showKind = ""; state.interpreterRequest = false; }
            renderAll();
            if (state.scenario) showToStaff();
          }, "scenario-chip", "scenario-" + key));
      });
      detailsEl.appendChild(row);
    });
  }
  [["allergy-picks", p.allergyOptions, ALLERGY_ICONS, "allergyPicks", "bridgewords.allergyPicks"],
   ["med-picks", p.medOptions, MED_ICONS, "medPicks", "bridgewords.medPicks"]].forEach(function (cfg) {
    var wrap = $(cfg[0]);
    if (!wrap) return;
    wrap.innerHTML = "";
    Object.keys(cfg[2]).forEach(function (key) {
      wrap.appendChild(makeChip(cfg[2][key] + " " + cfg[1][key], !!state[cfg[3]][key],
        function () {
          state[cfg[3]][key] = !state[cfg[3]][key];
          storage.set(cfg[4], JSON.stringify(Object.keys(state[cfg[3]]).filter(function (k) { return state[cfg[3]][k]; })));
          renderAll();
        }, "pick-chip", cfg[0] + "-" + key));
    });
  });
  [["who-chips", p.whoLabels, WHO_ICONS, "who"], ["pain-quality-chips", p.painQuality, QUALITY_ICONS, "painQuality"]].forEach(function (cfg) {
    var wrap = $(cfg[0]);
    if (!wrap) return;
    wrap.innerHTML = "";
    Object.keys(cfg[2]).forEach(function (key) {
      wrap.appendChild(makeChip(cfg[2][key] + " " + cfg[1][key], state[cfg[3]] === key, function () {
        state[cfg[3]] = state[cfg[3]] === key ? null : key;
        renderAll();
      }, "pick-chip", cfg[0] + "-" + key));
    });
  });
  var condWrap = $("condition-picks");
  if (condWrap) {
    condWrap.innerHTML = "";
    Object.keys(CONDITION_ICONS).forEach(function (key) {
      condWrap.appendChild(makeChip(CONDITION_ICONS[key] + " " + p.conditions[key], !!state.conditionPicks[key], function () {
        state.conditionPicks[key] = !state.conditionPicks[key];
        storage.set("bridgewords.conditionPicks", JSON.stringify(Object.keys(state.conditionPicks).filter(function (k) { return state.conditionPicks[k]; })));
        renderAll();
      }, "pick-chip", "condition-" + key));
    });
  }

  var preview = $("builder-preview");
  if (preview) preview.textContent = composeFragments(state.patientLang).join(" ") || p.builderHint;
  var spellDisplay = $("spell-display");
  if (spellDisplay) spellDisplay.textContent = state.spellText || "—";
  var letterBoard = $("letter-board");
  if (letterBoard && !letterBoard.children.length) {
    "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789".split("").concat([" ", "⌫"]).forEach(function (ch) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "letter-btn";
      b.textContent = ch === " " ? "␣" : ch;
      b.setAttribute("data-char", ch);
      b.setAttribute("data-focus-key", "letter-" + ch);
      b.setAttribute("aria-label", ch === "⌫" ? p.backspace : ch);
      b.addEventListener("click", function () {
        if (ch === "⌫") state.spellText = state.spellText.slice(0, -1);
        else if (state.spellText.length < 60) state.spellText += ch;
        renderAll();
      });
      letterBoard.appendChild(b);
    });
  }
  var picGrid = $("pictogram-grid");
  if (picGrid) {
    picGrid.innerHTML = "";
    PICTOGRAMS.forEach(function (pic) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "pictogram" + (state.needs[pic.need] ? " selected" : "");
      b.setAttribute("data-focus-key", "pictogram-" + pic.key);
      b.setAttribute("aria-pressed", state.needs[pic.need] ? "true" : "false");
      b.innerHTML = pic.svg + "<span></span>";
      b.lastChild.textContent = p.needs[pic.need];
      b.addEventListener("click", function () {
        state.needs[pic.need] = !state.needs[pic.need];
        renderAll();
      });
      picGrid.appendChild(b);
    });
  }
  var countrySel = $("emergency-country");
  if (countrySel && !countrySel.children.length) {
    var blank = document.createElement("option");
    blank.value = "-1"; blank.textContent = "—";
    countrySel.appendChild(blank);
    EMERGENCY_NUMBERS.forEach(function (e, i) {
      var o = document.createElement("option");
      o.value = String(i);
      o.textContent = e.country;
      countrySel.appendChild(o);
    });
  }
  document.body.classList.toggle("deaf-mode", !!state.deafMode);
  document.body.classList.toggle("pictogram-mode", !!state.pictogram);
  var deafBtn = $("deaf-mode"); if (deafBtn) deafBtn.setAttribute("aria-pressed", state.deafMode ? "true" : "false");
  var picBtn = $("pictogram-mode"); if (picBtn) picBtn.setAttribute("aria-pressed", state.pictogram ? "true" : "false");
  var rfBtn = $("red-flag"); if (rfBtn) rfBtn.setAttribute("aria-pressed", state.redFlag ? "true" : "false");
  renderWallet();
  updateOfflineBadge();
}
function renderWallet() {
  var wrap = $("wallet-card");
  if (!wrap) return;
  var clinic = STR[state.clinicLang];
  var patient = STR[state.patientLang];
  var msg = buildMessage(state.clinicLang);
  wrap.innerHTML = "";
  var title = document.createElement("p");
  title.className = "wallet-title";
  title.textContent = "BridgeWords · " + clinic.walletTitle;
  wrap.appendChild(title);
  var help = document.createElement("p");
  help.className = "wallet-help";
  help.textContent = clinic.help + " " + clinic.answers.need_interpreter;
  wrap.appendChild(help);
  var h = document.createElement("p");
  h.className = "wallet-heading";
  h.textContent = clinic.emergencyPhrases;
  wrap.appendChild(h);
  var ul = document.createElement("ul");
  Object.keys(EMERGENCY_ICONS).forEach(function (key) {
    var li = document.createElement("li");
    li.textContent = EMERGENCY_ICONS[key] + " " + clinic.emergency[key] + "  ·  " + patient.emergency[key];
    ul.appendChild(li);
  });
  wrap.appendChild(ul);
  if (msg.notes) {
    var notes = document.createElement("p");
    notes.className = "wallet-notes";
    notes.textContent = clinic.myAllergiesMeds + "\n" + msg.notes;
    wrap.appendChild(notes);
  }
  wrap.setAttribute("dir", LANG_META[state.clinicLang].dir);
}
function updateOfflineBadge() {
  var badge = $("offline-badge");
  if (!badge) return;
  var p = STR[state.patientLang];
  var offline = typeof navigator !== "undefined" && navigator.onLine === false;
  badge.textContent = (offline ? "📴 " + p.offlineNow : "✓ " + p.offlineReady);
  badge.classList.toggle("is-offline", offline);
}

function favoriteLabel(snap) {
  var p = STR[state.patientLang];
  if (snap.emergency) return p.emergency[snap.emergency];
  if (snap.scenario) return p.scenarioPhrases[snap.scenario];
  if (snap.answer) return p.answers[snap.answer];
  if (snap.number) return snap.number;
  if (snap.symptom) return p.symptoms[snap.symptom];
  return p.noSymptom;
}
function syncInputsFromState() {
  var typed = $("typed-input");
  if (typed) typed.value = state.showKind === "typed" ? state.showText : typed.value;
  var appt = $("appointment-input"); if (appt) appt.value = state.appointment || "";
  var temp = $("temperature-input");
  if (temp && state.temperature) {
    var m = /^(\d+(?:\.\d)?)°([CF])$/.exec(state.temperature);
    if (m) { temp.value = m[1]; $("temp-unit").value = m[2]; }
  }
}
function renderFavorites() {
  var wrap = $("favorites-list");
  if (!wrap) return;
  var p = STR[state.patientLang];
  var list = loadFavorites();
  wrap.innerHTML = "";
  if (!list.length) {
    var empty = document.createElement("p");
    empty.className = "muted";
    empty.textContent = p.favoriteEmpty;
    wrap.appendChild(empty);
    return;
  }
  list.forEach(function (snap, idx) {
    var row = document.createElement("div");
    row.className = "favorite-row";
    var use = document.createElement("button");
    use.type = "button";
    use.className = "chip favorite-use";
    use.textContent = "⭐ " + favoriteLabel(snap) + " · " +
      ((LANG_META[snap.patientLang] || {}).name || snap.patientLang) + " → " +
      ((LANG_META[snap.clinicLang] || {}).name || snap.clinicLang);
    use.addEventListener("click", function () {
      applySnapshot(snap);
      $("patient-lang").value = state.patientLang;
      $("clinic-lang").value = state.clinicLang;
      $("pain").value = state.pain;
      syncInputsFromState();
      renderAll();
    });
    var del = document.createElement("button");
    del.type = "button";
    del.className = "ghost favorite-del";
    del.textContent = p.deleteFavorite;
    del.addEventListener("click", function () {
      if (del.getAttribute("data-armed") !== "1") {
        del.setAttribute("data-armed", "1");
        del.textContent = STR[state.patientLang].confirmErase;
        setTimeout(function () { renderFavorites(); }, 4000);
        return;
      }
      var next = loadFavorites();
      next.splice(idx, 1);
      storage.set("bridgewords.favorites", JSON.stringify(next));
      renderFavorites();
    });
    row.appendChild(use);
    row.appendChild(del);
    wrap.appendChild(row);
  });
}

function renderCard() {
  var clinic = buildMessage(state.clinicLang);
  var patient = buildMessage(state.patientLang);
  $("clinic-label").textContent = STR[state.clinicLang].forStaff;
  $("patient-label").textContent = STR[state.patientLang].inYourLang;
  $("clinic-main").textContent = clinic.main;
  $("clinic-detail").textContent = clinic.detail;
  $("clinic-notes").textContent = clinic.notes;
  $("patient-main").textContent = patient.main;
  $("patient-detail").textContent = patient.detail;
  $("patient-notes").textContent = patient.notes;
  document.querySelector(".clinic-side").setAttribute("dir", LANG_META[state.clinicLang].dir);
  document.querySelector(".patient-side").setAttribute("dir", LANG_META[state.patientLang].dir);

  $("question-patient").textContent = STR[state.patientLang].questions[state.question];
  $("question-patient").setAttribute("dir", LANG_META[state.patientLang].dir);
  $("question-clinic").textContent = STR[state.clinicLang].questions[state.question];
  $("clinic-notes").classList.toggle("warning-box", clinic.hasWarning);
  $("patient-notes").classList.toggle("warning-box", patient.hasWarning);
  var staffQuick = $("staff-quick");
  if (staffQuick) staffQuick.textContent = STR[state.clinicLang].staffQuick;
  var staffHint = $("staff-tap-answer");
  if (staffHint) {
    staffHint.textContent = STR[state.patientLang].staffTapAnswer + " · " + STR[state.clinicLang].staffTapAnswer;
    staffHint.setAttribute("dir", LANG_META[state.patientLang].dir);
  }
}

function renderChrome() {
  var p = STR[state.patientLang];
  document.querySelectorAll("[data-i18n]").forEach(function (el) {
    var key = el.getAttribute("data-i18n");
    if (p[key]) el.textContent = p[key];
  });
  document.querySelectorAll('[data-armed="1"]').forEach(function (btn) {
    var label = btn.querySelector("span") || btn;
    label.textContent = p.confirmErase;
  });
  document.documentElement.lang = state.patientLang === "zh" ? "zh-CN" : state.patientLang;
  $("pain-out").textContent = state.pain;
  var back = $("number-backspace"); if (back) back.setAttribute("aria-label", p.backspace);
  document.querySelectorAll(".letter-btn").forEach(function (b) {
    if (b.getAttribute("data-char") === "⌫") b.setAttribute("aria-label", p.backspace);
  });
  var nav = document.querySelector(".quick-nav"); if (nav) nav.setAttribute("aria-label", p.quickNav);
  var swap = $("swap-langs"); if (swap) swap.setAttribute("aria-label", p.languages);
  var typed = $("typed-input"); if (typed) { typed.placeholder = p.typeShowPlaceholder; typed.setAttribute("aria-label", p.typeShowTitle); }
  var painEl = $("pain"); if (painEl) painEl.setAttribute("aria-label", p.painLevel + " 0-10");
  var apptEl = $("appointment-input"); if (apptEl) apptEl.setAttribute("aria-label", p.appointmentTitle);
  var tempEl = $("temperature-input"); if (tempEl) tempEl.setAttribute("aria-label", p.temperatureTitle);
  var emResultEl = $("emergency-result"), emCallEl = $("emergency-call"), emCountryEl = $("emergency-country");
  if (emResultEl && !emResultEl.hidden && emCallEl && emCountryEl) {
    var entry = EMERGENCY_NUMBERS[Number(emCountryEl.value)];
    if (entry) emCallEl.textContent = p.callNow + " " + entry.number + " — " + entry.country;
  }
  ["patient-lang", "clinic-lang"].forEach(function (id) {
    var sel = $(id); if (!sel) return;
    Array.prototype.slice.call(sel.options).forEach(function (o) {
      if (LANG_META[o.value] && LANG_META[o.value].unreviewed)
        o.textContent = LANG_META[o.value].name + " (" + p.unreviewed + ")";
    });
  });
  var addr = $("address-input"); if (addr) addr.placeholder = p.addressPlaceholder;
  if (state.deafMode) {
    document.querySelectorAll("#speak span, #speak-slow span, #speak-question span").forEach(function (el) { el.textContent = p.showTextInstead; });
  }
  $("pain-face").textContent = state.pain === 0 ? "🙂" : state.pain <= 3 ? "😐" : state.pain <= 6 ? "😣" : state.pain <= 8 ? "😖" : "😱";
}

var suppressRecentOnce = false;
function renderAll() {
  var active = document.activeElement;
  var focusKey = active && active.getAttribute ? active.getAttribute("data-focus-key") : null;
  var openGroups = {};
  document.querySelectorAll(".scenario-group").forEach(function (d) {
    if (d.open) openGroups[d.getAttribute("data-group")] = true;
  });
  renderChrome();
  renderTiles();
  renderRealWorld();
  renderCard();
  document.querySelectorAll(".scenario-group").forEach(function (d) {
    if (openGroups[d.getAttribute("data-group")]) d.open = true;
  });
  document.documentElement.dir = LANG_META[state.patientLang].dir;
  if (suppressRecentOnce) { suppressRecentOnce = false; storage.remove("bridgewords.recent"); }
  else saveRecent();
  if (focusKey) {
    var next = document.querySelector('[data-focus-key="' + focusKey + '"]');
    if (next && next !== document.activeElement) next.focus({ preventScroll: true });
  }
}


function summaryText() {
  var clinic = buildMessage(state.clinicLang);
  var patient = buildMessage(state.patientLang);
  var lines = [clinic.main, clinic.detail];
  if (clinic.notes) lines.push(clinic.notes);
  lines.push("—");
  lines.push(patient.main + " " + patient.detail);
  return lines.join("\n");
}

var impact = { cards: 0, langs: {} };
function loadImpact() {
  var parsed = safeParse(storage.get("bridgewords.impact"), null);
  if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
    impact = {
      cards: Math.max(0, Math.floor(Number(parsed.cards) || 0)),
      langs: (parsed.langs && typeof parsed.langs === "object" && !Array.isArray(parsed.langs)) ? parsed.langs : {}
    };
  }
}
function saveImpact() { storage.set("bridgewords.impact", JSON.stringify(impact)); }
function recordCardShown() {
  impact.cards += 1;
  impact.langs[state.patientLang] = true;
  impact.langs[state.clinicLang] = true;
  saveImpact();
  renderImpact();
}
function renderImpact() {
  var cardsEl = $("impact-cards"), langsEl = $("impact-langs");
  if (!cardsEl || !langsEl) return;
  cardsEl.textContent = impact.cards;
  langsEl.textContent = Object.keys(impact.langs).length;
}

var wakeLock = null;
var askClinicQuestion = null;
var lastFocus = null;
function showToStaff() {
  lastFocus = document.activeElement;
  var clinic = buildMessage(state.clinicLang);
  var overlay = $("staff-overlay");
  $("staff-main").textContent = clinic.main;
  $("staff-detail").textContent = clinic.detail;
  $("staff-notes").textContent = clinic.notes;
  overlay.setAttribute("dir", LANG_META[state.clinicLang].dir);
  overlay.hidden = false;
  overlay.classList.toggle("visual-alert", !!state.deafMode);
  recordCardShown();
  if (overlay.requestFullscreen) overlay.requestFullscreen().catch(function () {});
  if (navigator.wakeLock && navigator.wakeLock.request) {
    navigator.wakeLock.request("screen").then(function (lock) { wakeLock = lock; }).catch(function () {});
  }
  $("staff-exit").focus();
}
function hideStaff() {
  $("staff-overlay").hidden = true;
  if (document.fullscreenElement) document.exitFullscreen().catch(function () {});
  if (wakeLock) { wakeLock.release().catch(function () {}); wakeLock = null; }
  if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
}

var pendingSpeech = null;
function speak(text, lang, rate) {
  if (state.deafMode) { showToStaff(); return false; }
  var status = $("copy-status");
  if (!("speechSynthesis" in window)) {
    if (status) status.textContent = STR[state.patientLang].speechUnavailable;
    return false;
  }
  var voices = window.speechSynthesis.getVoices();
  if (!voices.length) {
    if (pendingSpeech) { pendingSpeech = { text: text, lang: lang, rate: rate }; return true; }
    // Voices often load asynchronously; wait once instead of speaking
    // in the wrong voice, but never hang forever.
    pendingSpeech = { text: text, lang: lang, rate: rate };
    var done = false;
    var retry = function () {
      if (done) return; done = true;
      var latest = pendingSpeech; pendingSpeech = null;
      if (latest) speak(latest.text, latest.lang, latest.rate);
    };
    window.speechSynthesis.onvoiceschanged = retry;
    setTimeout(retry, 800);
    return true;
  }
  pendingSpeech = null;
  if (status) status.textContent = "";
  window.speechSynthesis.cancel();
  var voice = pickVoice(voices, lang);
  if (!voice && status) status.textContent = STR[state.patientLang].speechUnavailable;
  // Queue sentence-sized utterances: long single utterances stall on
  // some desktop Chrome builds.
  var parts = String(text).split(/(?<=[.!?。！？])\s+/).filter(Boolean);
  if (!parts.length) parts = [String(text)];
  parts.forEach(function (part) {
    var utter = new SpeechSynthesisUtterance(part);
    utter.lang = LANG_META[lang].speech;
    utter.rate = rate || 0.92;
    if (voice) utter.voice = voice;
    utter.onerror = function () {
      if (status) status.textContent = STR[state.patientLang].speechUnavailable;
    };
    window.speechSynthesis.speak(utter);
  });
  return true;
}

function init() {
  // Register a saved community pack first, or a recent card / saved
  // language in that pack would be silently reset to a built-in.
  var earlyPack = safeParse(storage.get("bridgewords.langPack"), null);
  if (earlyPack) registerLanguagePack(earlyPack);
  try {
    $("allergies").value = localStorage.getItem("bridgewords.allergies") || "";
    $("medications").value = localStorage.getItem("bridgewords.medications") || "";
    ["allergyPicks", "medPicks"].forEach(function (key) {
      var saved = safeParse(localStorage.getItem("bridgewords." + key), []);
      if (Array.isArray(saved)) saved.forEach(function (k) {
        if (STR.en[key === "allergyPicks" ? "allergyOptions" : "medOptions"][k]) state[key][k] = true;
      });
    });
    var savedConds = safeParse(localStorage.getItem("bridgewords.conditionPicks"), []);
    if (Array.isArray(savedConds)) savedConds.forEach(function (k) {
      if (STR.en.conditions[k]) state.conditionPicks[k] = true;
    });
    var savedPatient = localStorage.getItem("bridgewords.patientLang");
    var savedClinic = localStorage.getItem("bridgewords.clinicLang");
    if (savedPatient && STR[savedPatient]) state.patientLang = savedPatient;
    if (savedClinic && STR[savedClinic]) state.clinicLang = savedClinic;
  } catch (e) { /* private mode: run without persistence */ }

  var recent = safeParse(storage.get("bridgewords.recent"), null);
  if (recent) applySnapshot(recent);
  else if (!storage.get("bridgewords.patientLang")) {
    var detected = detectLang(navigator.languages || [navigator.language]);
    if (detected) state.patientLang = detected;
  }
  var onboarding = $("onboarding");
  if (onboarding) onboarding.hidden = storage.get("bridgewords.onboarded") === "1";
  $("patient-lang").value = state.patientLang;
  $("clinic-lang").value = state.clinicLang;
  $("pain").value = state.pain;

  $("patient-lang").addEventListener("change", function (e) {
    state.patientLang = e.target.value;
    try { localStorage.setItem("bridgewords.patientLang", state.patientLang); } catch (err) {}
    renderAll();
  });
  $("clinic-lang").addEventListener("change", function (e) {
    state.clinicLang = e.target.value;
    try { localStorage.setItem("bridgewords.clinicLang", state.clinicLang); } catch (err) {}
    renderAll();
  });
  $("swap-langs").addEventListener("click", function () {
    var tmp = state.patientLang;
    state.patientLang = state.clinicLang;
    state.clinicLang = tmp;
    $("patient-lang").value = state.patientLang;
    $("clinic-lang").value = state.clinicLang;
    storage.set("bridgewords.patientLang", state.patientLang);
    storage.set("bridgewords.clinicLang", state.clinicLang);
    renderAll();
  });

  document.querySelectorAll("#body-svg .zone").forEach(function (zone) {
    zone.setAttribute("tabindex", "0");
    zone.setAttribute("role", "button");
    zone.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); zone.dispatchEvent(new Event("click")); }
    });
    zone.addEventListener("click", function () {
      var area = zone.getAttribute("data-area");
      state.area = state.area === area ? null : area;
      renderAll();
    });
  });

  $("pain").addEventListener("input", function (e) {
    state.pain = Number(e.target.value);
    renderChrome();
    renderCard();
    var preview = $("builder-preview");
    if (preview) preview.textContent = composeFragments(state.patientLang).join(" ") || STR[state.patientLang].builderHint;
    saveRecent();
  });

  ["allergies", "medications"].forEach(function (id) {
    $(id).addEventListener("input", function (e) {
      storage.set("bridgewords." + id, e.target.value);
      renderCard();
      renderWallet();
    });
  });
  function armErase(btn, action) {
    if (btn.getAttribute("data-armed") === "1") {
      btn.removeAttribute("data-armed");
      action();
      return;
    }
    btn.setAttribute("data-armed", "1");
    var label = btn.querySelector("span") || btn;
    label.textContent = STR[state.patientLang].confirmErase;
    setTimeout(function () {
      if (btn.getAttribute("data-armed") === "1") {
        btn.removeAttribute("data-armed");
        var key = label.getAttribute("data-i18n") || btn.getAttribute("data-i18n");
        if (key && STR[state.patientLang][key]) label.textContent = STR[state.patientLang][key];
      }
    }, 4000);
  }
  $("clear-notes").addEventListener("click", function () {
    armErase($("clear-notes"), function () {
    $("allergies").value = "";
    $("medications").value = "";
    state.allergyPicks = {}; state.medPicks = {}; state.conditionPicks = {};
    storage.remove("bridgewords.allergyPicks"); storage.remove("bridgewords.medPicks"); storage.remove("bridgewords.conditionPicks");
    storage.remove("bridgewords.allergies");
    storage.remove("bridgewords.medications");
    renderAll();
    });
  });

  $("speak").addEventListener("click", function () {
    var msg = buildMessage(state.clinicLang);
    speak(msg.main + " " + msg.detail + " " + msg.notes.replace(/⚠/g, ""), state.clinicLang);
  });
  askClinicQuestion = function () {
    if (state.deafMode) {
      lastFocus = document.activeElement;
      var overlay = $("staff-overlay");
      $("staff-main").textContent = STR[state.patientLang].questions[state.question];
      $("staff-detail").textContent = STR[state.clinicLang].questions[state.question];
      $("staff-notes").textContent = STR[state.patientLang].staffTapAnswer;
      overlay.setAttribute("dir", LANG_META[state.patientLang].dir);
      overlay.hidden = false;
      overlay.classList.add("visual-alert");
      $("staff-exit").focus();
      return;
    }
    speak(STR[state.patientLang].questions[state.question], state.patientLang);
  };
  $("speak-question").addEventListener("click", function () { askClinicQuestion(); });
  $("print-card").addEventListener("click", function () { recordCardShown(); window.print(); });

  $("view-patient").addEventListener("click", function () { setView(false); });
  $("view-clinic").addEventListener("click", function () { setView(true); });

  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
    var hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register("sw.js").then(function (reg) {
      if (reg.update) reg.update().catch(function () {});
    }).catch(function () { /* offline is best-effort */ });
    var swReloaded = false;
    navigator.serviceWorker.addEventListener("controllerchange", function () {
      if (!hadController || swReloaded) return; // first install: no reload needed
      try {
        if (sessionStorage.getItem("bridgewords.swReloaded")) return;
        sessionStorage.setItem("bridgewords.swReloaded", "1");
      } catch (e) {}
      swReloaded = true;
      location.reload();
    });
  }

  loadImpact();
  renderImpact();

  $("copy-summary").addEventListener("click", function () {
    var text = summaryText();
    function done(ok) {
      $("copy-status").textContent = ok
        ? STR[state.patientLang].copied
        : STR[state.patientLang].copyFailed;
      if (ok) recordCardShown();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text)
        .then(function () { done(true); })
        .catch(function () { done(fallbackCopy(text)); });
    } else { done(fallbackCopy(text)); }
  });
  $("show-staff").addEventListener("click", showToStaff);
  $("staff-exit").addEventListener("click", hideStaff);
  $("staff-overlay").addEventListener("click", function (e) {
    if (e.target === e.currentTarget) hideStaff();
  });
  document.addEventListener("fullscreenchange", function () {
    if (!document.fullscreenElement && !$("staff-overlay").hidden) hideStaff();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !$("staff-overlay").hidden) hideStaff();
  });
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible" && !$("staff-overlay").hidden &&
        navigator.wakeLock && navigator.wakeLock.request) {
      navigator.wakeLock.request("screen").then(function (lock) { wakeLock = lock; }).catch(function () {});
    }
  });
  $("large-text").addEventListener("click", function () {
    var on = document.body.classList.toggle("large-text");
    $("large-text").setAttribute("aria-pressed", on ? "true" : "false");
    try { localStorage.setItem("bridgewords.largeText", on ? "1" : "0"); } catch (err) {}
  });
  try {
    if (localStorage.getItem("bridgewords.largeText") === "1") {
      document.body.classList.add("large-text");
      $("large-text").setAttribute("aria-pressed", "true");
    }
  } catch (err) {}
  $("impact-reset").addEventListener("click", function () {
    impact = { cards: 0, langs: {} };
    saveImpact();
    renderImpact();
  });

  var saveFav = $("save-favorite");
  if (saveFav) {
    saveFav.addEventListener("click", function () {
      var next = addFavorite(loadFavorites(), snapshotState(), 5);
      storage.set("bridgewords.favorites", JSON.stringify(next));
      $("copy-status").textContent = STR[state.patientLang].favoriteSaved;
      renderFavorites();
    });
  }
  var deferredInstall = null;
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    deferredInstall = e;
    var btn = $("install-app");
    if (btn) btn.hidden = false;
  });
  var installBtn = $("install-app");
  if (installBtn) {
    installBtn.addEventListener("click", function () {
      if (!deferredInstall) return;
      deferredInstall.prompt();
      deferredInstall.userChoice.then(function () {
        deferredInstall = null;
        installBtn.hidden = true;
      });
    });
  }
  if ("speechSynthesis" in window) window.speechSynthesis.getVoices();

  document.querySelectorAll("[data-digit]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (state.number.length < 12) state.number += btn.getAttribute("data-digit");
      state.answer = null; state.scenario = null; state.emergency = null; state.temperature = ""; state.appointment = ""; state.showText = ""; state.showKind = ""; state.interpreterRequest = false;
      renderAll();
    });
  });
  var numClear = $("number-clear");
  if (numClear) numClear.addEventListener("click", function () { state.number = ""; renderAll(); });
  var numBack = $("number-backspace");
  if (numBack) numBack.addEventListener("click", function () { state.number = state.number.slice(0, -1); renderAll(); });
  var numShow = $("number-show");
  if (numShow) numShow.addEventListener("click", function () { if (state.number) showToStaff(); });
  var sticky = $("sticky-show");
  if (sticky) sticky.addEventListener("click", showToStaff);
  var walletBtn = $("print-wallet");
  if (walletBtn) walletBtn.addEventListener("click", function () {
    document.body.classList.add("print-wallet");
    recordCardShown();
    window.print(); // afterprint removes the class; a timer could fire mid-dialog
  });
  window.addEventListener("afterprint", function () { document.body.classList.remove("print-wallet"); });
  window.addEventListener("online", updateOfflineBadge);
  window.addEventListener("offline", updateOfflineBadge);
  [["sunlight-mode", "sunlight", "bridgewords.sunlight"],
   ["reduce-motion", "reduce-motion", "bridgewords.reduceMotion"]].forEach(function (cfg) {
    var btn = $(cfg[0]);
    if (!btn) return;
    if (storage.get(cfg[2]) === "1") {
      document.body.classList.add(cfg[1]);
      btn.setAttribute("aria-pressed", "true");
    }
    btn.addEventListener("click", function () {
      var on = document.body.classList.toggle(cfg[1]);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      storage.set(cfg[2], on ? "1" : "0");
    });
  });
  var dismissBtn = $("onboarding-dismiss");
  if (dismissBtn) dismissBtn.addEventListener("click", function () {
    storage.set("bridgewords.onboarded", "1");
    $("onboarding").hidden = true;
  });
  var strip = $("emergency-strip");
  if (strip) strip.addEventListener("click", function () {
    var grid = $("emergency-grid");
    if (grid && grid.scrollIntoView) {
      grid.scrollIntoView({ behavior: state.deafMode ? "auto" : "smooth", block: "center" });
      var first = grid.querySelector("button");
      if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, 350);
    }
  });
  var apptShow = $("appointment-show");
  if (apptShow) apptShow.addEventListener("click", function () {
    var v = validAppointment($("appointment-input").value);
    if (!v) return;
    clearOverrides(); state.appointment = v;
    renderAll(); showToStaff();
  });
  var tempShow = $("temperature-show");
  if (tempShow) tempShow.addEventListener("click", function () {
    var v = parseFloat($("temperature-input").value);
    if (!isFinite(v)) return;
    var temp = validTemperature(v.toFixed(1).replace(/\.0$/, "") + "°" + $("temp-unit").value);
    if (!temp) { $("temperature-input").focus(); return; }
    state.temperature = temp;
    state.emergency = null; state.answer = null; state.scenario = null;
    state.number = ""; state.appointment = ""; state.showText = ""; state.showKind = ""; state.interpreterRequest = false;
    renderAll(); showToStaff();
  });
  var slowBtn = $("speak-slow");
  if (slowBtn) slowBtn.addEventListener("click", function () {
    var msg = buildMessage(state.clinicLang);
    speak(msg.main + " " + msg.detail, state.clinicLang, 0.65);
  });
  var shareBtn = $("share-card");
  if (shareBtn) shareBtn.addEventListener("click", function () {
    var text = summaryText();
    function copyFallback() {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          $("copy-status").textContent = STR[state.patientLang].copied; recordCardShown();
        }).catch(function () {
          $("copy-status").textContent = fallbackCopy(text)
            ? STR[state.patientLang].copied : STR[state.patientLang].copyFailed;
        });
      } else {
        $("copy-status").textContent = fallbackCopy(text)
          ? STR[state.patientLang].copied : STR[state.patientLang].copyFailed;
      }
    }
    if (navigator.share) {
      navigator.share({ title: "BridgeWords", text: text })
        .then(function () { recordCardShown(); })
        .catch(function (err) { if (!err || err.name !== "AbortError") copyFallback(); });
    } else copyFallback();
  });
  var startOverBtn = $("start-over");
  if (startOverBtn) startOverBtn.addEventListener("click", function () {
    armErase(startOverBtn, function () {
      // Erase every BridgeWords key on this device, including prefs,
      // modes, onboarding, impact, favorites and the language pack.
      try {
        // Standard Storage enumeration (Object.keys is unreliable for
        // named properties in some browsers).
        var doomed = [];
        for (var i = 0; i < localStorage.length; i++) {
          var k = localStorage.key(i);
          if (k && k.indexOf("bridgewords.") === 0) doomed.push(k);
        }
        doomed.forEach(function (k) { localStorage.removeItem(k); });
      } catch (err) {}
      if (LANG_META[state.patientLang] && LANG_META[state.patientLang].unreviewed) state.patientLang = "zh";
      if (LANG_META[state.clinicLang] && LANG_META[state.clinicLang].unreviewed) state.clinicLang = "en";
      Object.keys(LANG_META).forEach(function (code) {
        if (LANG_META[code].unreviewed) { delete LANG_META[code]; delete STR[code]; }
      });
      ["patient-lang", "clinic-lang"].forEach(function (id) {
        var sel = $(id);
        Array.prototype.slice.call(sel.options).forEach(function (o) {
          if (["en", "zh", "es", "ar", "fr", "vi"].indexOf(o.value) < 0) o.remove();
        });
      });
      $("allergies").value = ""; $("medications").value = "";
      state.symptom = null; state.area = null; state.pain = 0; state.needs = {};
      state.duration = null; state.emergency = null; state.answer = null;
      state.scenario = null; state.number = ""; state.who = null;
      state.painQuality = null; state.appointment = ""; state.temperature = "";
      state.allergyPicks = {}; state.medPicks = {}; state.conditionPicks = {};
      state.showText = ""; state.showKind = ""; state.redFlag = false;
      state.interpreterRequest = false; state.spellText = ""; state.question = "where";
      state.deafMode = false; state.pictogram = false;
      document.body.classList.remove("large-text", "sunlight", "reduce-motion", "deaf-mode", "pictogram-mode");
      ["large-text", "sunlight-mode", "reduce-motion"].forEach(function (id) {
        var b = $(id); if (b) b.setAttribute("aria-pressed", "false");
      });
      if ($("interpreter-phone")) $("interpreter-phone").value = "";
      var callLink = $("interpreter-call");
      if (callLink) { callLink.hidden = true; callLink.removeAttribute("href"); }
      var emResult = $("emergency-result");
      if (emResult) emResult.hidden = true;
      var emCall = $("emergency-call");
      if (emCall) emCall.removeAttribute("href");
      if ($("onboarding")) $("onboarding").hidden = false;
      if ($("langpack-remove")) $("langpack-remove").hidden = true;
      if ($("address-input")) $("address-input").value = "";
      if ($("typed-input")) $("typed-input").value = "";
      if ($("appointment-input")) $("appointment-input").value = "";
      if ($("temperature-input")) $("temperature-input").value = "";
      $("patient-lang").value = state.patientLang;
      $("clinic-lang").value = state.clinicLang;
      $("pain").value = 0;
      impact = { cards: 0, langs: {} }; renderImpact();
      suppressRecentOnce = true;
      renderAll();
      $("copy-status").textContent = STR[state.patientLang].startOverDone;
    });
  });

  /* --- Smart alternatives wiring --- */
  function clearOverrides() {
    state.emergency = null; state.answer = null; state.scenario = null;
    state.number = ""; state.temperature = ""; state.appointment = "";
    state.showText = ""; state.showKind = ""; state.interpreterRequest = false;
  }
  function downloadJSON(name, obj) {
    var blob = new Blob([JSON.stringify(obj, null, 2)], { type: "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 400);
  }
  function currentProfile() {
    return makeProfile({
      patientLang: state.patientLang, clinicLang: state.clinicLang,
      allergies: $("allergies").value, medications: $("medications").value,
      allergyPicks: Object.keys(state.allergyPicks).filter(function (k) { return state.allergyPicks[k]; }),
      medPicks: Object.keys(state.medPicks).filter(function (k) { return state.medPicks[k]; }),
      conditionPicks: Object.keys(state.conditionPicks).filter(function (k) { return state.conditionPicks[k]; }),
      interpreterPhone: $("interpreter-phone").value,
      address: $("address-input").value
    });
  }
  function addLangOption(code) {
    ["patient-lang", "clinic-lang"].forEach(function (id) {
      var sel = $(id);
      if (!sel || sel.querySelector('option[value="' + code + '"]')) return;
      var o = document.createElement("option");
      o.value = code;
      o.textContent = LANG_META[code].name + " (" + STR[state.patientLang].unreviewed + ")";
      sel.appendChild(o);
    });
  }
  // Restore saved smart-alternative prefs + language pack + shared card
  state.deafMode = storage.get("bridgewords.deafMode") === "1";
  state.pictogram = storage.get("bridgewords.pictogram") === "1";
  if (earlyPack && LANG_META[earlyPack.code]) addLangOption(earlyPack.code);
  if (state.patientLang && !$("patient-lang").querySelector('option[value="' + state.patientLang + '"]')) {
    // pack was removed but recent still references it
    state.patientLang = "zh";
  }
  if (state.clinicLang && !$("clinic-lang").querySelector('option[value="' + state.clinicLang + '"]')) {
    state.clinicLang = "en";
  }
  $("patient-lang").value = state.patientLang;
  $("clinic-lang").value = state.clinicLang;
  if ($("interpreter-phone")) $("interpreter-phone").value = storage.get("bridgewords.interpreterPhone") || "";
  if ($("address-input")) $("address-input").value = storage.get("bridgewords.address") || "";
  var sharedCard = decodeShareHash(location.hash);
  if (sharedCard) {
    state.showText = sharedCard; state.showKind = "typed";
    try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
  }

  var typedShow = $("typed-show");
  if (typedShow) typedShow.addEventListener("click", function () {
    var v = $("typed-input").value.trim().slice(0, 300);
    if (!v) return;
    clearOverrides(); state.showText = v; state.showKind = "typed";
    renderAll(); showToStaff();
  });
  var redFlagBtn = $("red-flag");
  if (redFlagBtn) redFlagBtn.addEventListener("click", function () {
    state.redFlag = !state.redFlag;
    renderAll();
    if (state.redFlag) showToStaff();
  });
  function refreshInterpreterCall() {
    var link = $("interpreter-call");
    if (!link) return;
    var href = telHref($("interpreter-phone").value);
    link.hidden = !href;
    if (href) link.href = href;
  }
  var phoneInput = $("interpreter-phone");
  if (phoneInput) {
    phoneInput.addEventListener("input", function () {
      storage.set("bridgewords.interpreterPhone", phoneInput.value);
      refreshInterpreterCall();
    });
    refreshInterpreterCall();
  }
  var interpCard = $("interpreter-card");
  if (interpCard) interpCard.addEventListener("click", function () {
    clearOverrides(); state.interpreterRequest = true;
    renderAll(); showToStaff();
  });
  var addrInput = $("address-input");
  if (addrInput) addrInput.addEventListener("input", function () {
    storage.set("bridgewords.address", addrInput.value);
  });
  var addrShow = $("address-show");
  if (addrShow) addrShow.addEventListener("click", function () {
    var v = addrInput.value.trim().slice(0, 200);
    if (!v) return;
    clearOverrides(); state.showText = v; state.showKind = "address";
    renderAll(); showToStaff();
  });
  var deafBtn = $("deaf-mode");
  if (deafBtn) deafBtn.addEventListener("click", function () {
    state.deafMode = !state.deafMode;
    storage.set("bridgewords.deafMode", state.deafMode ? "1" : "0");
    renderAll();
  });
  var picBtn = $("pictogram-mode");
  if (picBtn) picBtn.addEventListener("click", function () {
    state.pictogram = !state.pictogram;
    storage.set("bridgewords.pictogram", state.pictogram ? "1" : "0");
    renderAll();
    var grid = $("pictogram-grid");
    if (state.pictogram && grid) grid.scrollIntoView({ behavior: "smooth" });
  });
  var spellShow = $("spell-show");
  if (spellShow) spellShow.addEventListener("click", function () {
    var v = state.spellText.trim();
    if (!v) return;
    clearOverrides(); state.showText = v; state.showKind = "spell";
    renderAll(); showToStaff();
  });
  var spellClear = $("spell-clear");
  if (spellClear) spellClear.addEventListener("click", function () {
    state.spellText = ""; renderAll();
  });
  var exportBtn = $("export-profile");
  if (exportBtn) exportBtn.addEventListener("click", function () {
    downloadJSON("bridgewords-profile.json", currentProfile());
  });
  var importInput = $("import-profile");
  if (importInput) importInput.addEventListener("change", function () {
    var file = importInput.files && importInput.files[0];
    if (!file) return;
    if (file.size > 262144) {
      var st = $("profile-status");
      if (st) st.textContent = STR[state.patientLang].profileInvalid;
      importInput.value = ""; return;
    }
    file.text().then(function (text) {
      var profile = validateProfile(safeParse(text, null));
      var status = $("profile-status");
      if (!profile) { if (status) status.textContent = STR[state.patientLang].profileInvalid; return; }
      state.patientLang = profile.patientLang; state.clinicLang = profile.clinicLang;
      $("patient-lang").value = state.patientLang; $("clinic-lang").value = state.clinicLang;
      $("allergies").value = profile.allergies; $("medications").value = profile.medications;
      storage.set("bridgewords.allergies", profile.allergies);
      storage.set("bridgewords.medications", profile.medications);
      state.allergyPicks = {}; profile.allergyPicks.forEach(function (k) { state.allergyPicks[k] = true; });
      state.medPicks = {}; profile.medPicks.forEach(function (k) { state.medPicks[k] = true; });
      state.conditionPicks = {}; profile.conditionPicks.forEach(function (k) { state.conditionPicks[k] = true; });
      storage.set("bridgewords.allergyPicks", JSON.stringify(profile.allergyPicks));
      storage.set("bridgewords.medPicks", JSON.stringify(profile.medPicks));
      storage.set("bridgewords.conditionPicks", JSON.stringify(profile.conditionPicks));
      $("interpreter-phone").value = profile.interpreterPhone;
      storage.set("bridgewords.interpreterPhone", profile.interpreterPhone);
      $("address-input").value = profile.address;
      storage.set("bridgewords.address", profile.address);
      refreshInterpreterCall();
      storage.set("bridgewords.patientLang", state.patientLang);
      storage.set("bridgewords.clinicLang", state.clinicLang);
      renderAll();
      if (status) status.textContent = STR[state.patientLang].profileImported;
    }).catch(function () {
      var status = $("profile-status");
      if (status) status.textContent = STR[state.patientLang].profileInvalid;
    });
    importInput.value = "";
  });
  var shareLinkBtn = $("share-link");
  if (shareLinkBtn) shareLinkBtn.addEventListener("click", function () {
    var url = location.origin + location.pathname + encodeShareHash(summaryText());
    function done(ok) {
      $("copy-status").textContent = ok
        ? STR[state.patientLang].shareLinkCopied + " " + STR[state.patientLang].shareLinkWarning
        : STR[state.patientLang].copyFailed;
      if (ok) recordCardShown();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () { done(true); })
        .catch(function () { done(fallbackCopy(url)); });
    } else done(fallbackCopy(url));
  });
  var langpackInput = $("langpack-input");
  if (langpackInput) langpackInput.addEventListener("change", function () {
    var file = langpackInput.files && langpackInput.files[0];
    if (!file) return;
    if (file.size > 1048576) {
      var st2 = $("langpack-status");
      if (st2) st2.textContent = STR[state.patientLang].langPackInvalid;
      langpackInput.value = ""; return;
    }
    file.text().then(function (text) {
      var pack = safeParse(text, null);
      var status = $("langpack-status");
      var result = pack ? registerLanguagePack(pack) : { ok: false };
      if (!result.ok) { if (status) status.textContent = STR[state.patientLang].langPackInvalid; return; }
      storage.set("bridgewords.langPack", JSON.stringify(pack));
      addLangOption(pack.code);
      if (removePackBtn) removePackBtn.hidden = false;
      state.patientLang = pack.code;
      storage.set("bridgewords.patientLang", pack.code);
      $("patient-lang").value = pack.code;
      renderAll();
      if (status) status.textContent = STR[pack.code].langPackLoaded;
    }).catch(function () {
      var status = $("langpack-status");
      if (status) status.textContent = STR[state.patientLang].langPackInvalid;
    });
    langpackInput.value = "";
  });
  var removePackBtn = $("langpack-remove");
  function refreshRemovePack() {
    if (!removePackBtn) return;
    removePackBtn.hidden = !Object.keys(LANG_META).some(function (c) { return LANG_META[c].unreviewed; });
  }
  refreshRemovePack();
  if (removePackBtn) removePackBtn.addEventListener("click", function () {
    Object.keys(LANG_META).forEach(function (code) {
      if (!LANG_META[code].unreviewed) return;
      if (state.patientLang === code) state.patientLang = "zh";
      if (state.clinicLang === code) state.clinicLang = "en";
      delete LANG_META[code]; delete STR[code];
    });
    ["patient-lang", "clinic-lang"].forEach(function (id) {
      var sel = $(id);
      Array.prototype.slice.call(sel.options).forEach(function (o) {
        if (["en", "zh", "es", "ar", "fr", "vi"].indexOf(o.value) < 0) o.remove();
      });
    });
    storage.remove("bridgewords.langPack");
    storage.set("bridgewords.patientLang", state.patientLang);
    storage.set("bridgewords.clinicLang", state.clinicLang);
    $("patient-lang").value = state.patientLang;
    $("clinic-lang").value = state.clinicLang;
    refreshRemovePack();
    renderAll();
    var status = $("langpack-status");
    if (status) status.textContent = STR[state.patientLang].langPackRemoved;
  });
  var templateBtn = $("langpack-template");
  if (templateBtn) templateBtn.addEventListener("click", function () {
    downloadJSON("bridgewords-language-pack-template.json", {
      code: "tl", name: "Tagalog", dir: "ltr", speech: "tl-PH",
      strings: STR.en
    });
  });
  var countrySel = $("emergency-country");
  if (countrySel) countrySel.addEventListener("change", function () {
    $("emergency-result").hidden = true;
  });
  var confirmBtn = $("emergency-confirm");
  if (confirmBtn) confirmBtn.addEventListener("click", function () {
    var entry = EMERGENCY_NUMBERS[Number(countrySel.value)];
    if (!entry) { countrySel.focus(); return; }
    var link = $("emergency-call");
    link.href = "tel:" + entry.number;
    link.textContent = STR[state.patientLang].callNow + " " + entry.number + " — " + entry.country;
    $("emergency-result").hidden = false;
    link.focus();
  });

  if (new URLSearchParams(location.search).get("view") === "clinic") setView(true);

  syncInputsFromState();
  renderAll();
}

function fallbackCopy(text) {
  var ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  var ok = false;
  try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
  document.body.removeChild(ta);
  return ok;
}

function setView(clinic) {
  document.body.classList.toggle("clinic-mode", clinic);
  $("clinic-panel").hidden = !clinic;
  $("view-patient").classList.toggle("active", !clinic);
  $("view-clinic").classList.toggle("active", clinic);
  $("view-patient").setAttribute("aria-pressed", clinic ? "false" : "true");
  $("view-clinic").setAttribute("aria-pressed", clinic ? "true" : "false");
  renderAll();
}

if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", init);
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    STR: STR, LANG_META: LANG_META, state: state, buildMessage: buildMessage, fill: fill,
    snapshotState: snapshotState, validSnapshot: validSnapshot, applySnapshot: applySnapshot,
    addFavorite: addFavorite, pickVoice: pickVoice, safeParse: safeParse,
    SYMPTOM_ICONS: SYMPTOM_ICONS, NEED_ICONS: NEED_ICONS, EMERGENCY_ICONS: EMERGENCY_ICONS,
    ANSWER_ICONS: ANSWER_ICONS, SCENARIO_ICONS: SCENARIO_ICONS, SCENARIO_GROUPS: SCENARIO_GROUPS,
    ALLERGY_ICONS: ALLERGY_ICONS, MED_ICONS: MED_ICONS, selectedLabels: selectedLabels,
    WHO_ICONS: WHO_ICONS, QUALITY_ICONS: QUALITY_ICONS, CONDITION_ICONS: CONDITION_ICONS,
    detectLang: detectLang, formatAppointment: formatAppointment,
    EMERGENCY_NUMBERS: EMERGENCY_NUMBERS, sanitizePhone: sanitizePhone, telHref: telHref,
    composeFragments: composeFragments, makeProfile: makeProfile, validateProfile: validateProfile,
    encodeShareHash: encodeShareHash, decodeShareHash: decodeShareHash,
    validateLanguagePack: validateLanguagePack, registerLanguagePack: registerLanguagePack,
    validAppointment: validAppointment, validTemperature: validTemperature,
    PICTOGRAMS: PICTOGRAMS
  };
}
