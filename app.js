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

/* Spoken fragments for composing numbers/temperatures from built-in
   clips (digit by digit), so they never need a device voice either.
   tools/phrases.mjs reads this to pre-generate the clips. */
var SPEECH_FRAGMENTS = {
  en: { point: "point", celsius: "degrees Celsius", fahrenheit: "degrees Fahrenheit" },
  zh: { point: "点", celsius: "摄氏度", fahrenheit: "华氏度" },
  es: { point: "coma", celsius: "grados Celsius", fahrenheit: "grados Fahrenheit" },
  ar: { point: "فاصلة", celsius: "درجة مئوية", fahrenheit: "درجة فهرنهايت" },
  fr: { point: "virgule", celsius: "degrés Celsius", fahrenheit: "degrés Fahrenheit" },
  vi: { point: "phẩy", celsius: "độ C", fahrenheit: "độ F" }
};

var STR = {
  en: {
    tagline: "Show the doctor or nurse what you need. Nothing leaves this phone.",
    patientView: "For me", clinicView: "For staff",
    languages: "Languages", iSpeak: "I speak", clinicSpeaks: "Staff speak",
    howFeel: "How do you feel?", wherePain: "Where is the problem?",
    painLevel: "Pain level", iNeed: "I need…",
    myNotes: "Allergies & medicines",
    notesPrivacy: "Stored only in this browser (localStorage). Never uploaded, never sent anywhere. Clear them any time.",
    allergies: "Allergies (e.g. penicillin, peanuts)",
    medications: "Medicines I take (e.g. metformin 500mg)",
    clearNotes: "Erase my notes from this phone",
    showCard: "Show this card", speakAloud: "Speak aloud for staff",
    printCard: "Print emergency card",
    notMedical: "This app helps you talk. It is not a doctor. In an emergency, call your local emergency number.",
    clinicAsk: "Staff: tap a question. The patient will see and hear it in their language.",
    speakQuestion: "Speak question",
    footer: "Works with no internet after the first visit. No sign-up. Nothing is sent.",
    copySummary: "Copy the words", copied: "Copied. You can paste it in a message.",
    showStaff: "Show to staff (big words)", exitStaff: "Tap to exit",
    largeText: "Large text",
    impactTitle: "How much you used this",
    impactNote: "Counted only on this phone. Nothing is sent.",
    impactCards: "cards shown", impactLangs: "languages used",
    impactReset: "Clear these numbers",
    forStaff: "For clinic staff", inYourLang: "What this says in your language",
    help: "I need help. I don’t speak your language well.",
    symptomSentence: "I have {symptom}.",
    areaSentence: "The problem is in my {area}.",
    painSentence: "My pain level is {n} out of 10.",
    needSentence: "I need: {needs}.",
    allergySentence: "⚠ Allergies: {value}",
    medSentence: "Medicines I take: {value}",
    noSymptom: "Please help me. I need medical care.",
    emergencyTitle: "Emergency — tap one to show it now",
    durationTitle: "When did it start?",
    durationSentence: "It started {duration}.",
    saveFavorite: "Save this card for next time", favoritesTitle: "My saved cards",
    favoriteSaved: "Saved on this phone.", favoriteEmpty: "No saved cards yet. Make a card, then save it here.",
    deleteFavorite: "Delete", installApp: "Add to home screen",
    speechUnavailable: "No voice for this language. Show the card, or download it in Settings, Text-to-speech.",
    voiceTest: "Test sound", voiceDiag: "Voices on this phone ({n}): {list}", textNormal: "Normal", textLarge: "Large", textXLarge: "Extra large",
    wechatHint: "In WeChat, sound may not work. Open this page in your browser for sound.",
    copyFailed: "Copy did not work. Press and hold the words to copy them.",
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
      headache: "a headache", stomach_pain: "stomach pain", nausea: "feeling sick / vomiting",
      dizziness: "dizzy", bleeding: "bleeding", injury: "an injury",
      breathing: "difficulty breathing", allergic: "allergy reaction", toothache: "a toothache", sore_throat: "a sore throat", ear_pain: "ear pain", rash: "a rash", diarrhea: "diarrhea (loose stools)", swelling: "swollen", fainted: "I fainted"
    },
    areas: { head: "head", chest: "chest", abdomen: "belly", back: "back", arm: "arm", leg: "leg" },
    needs: {
      doctor: "a doctor", nurse: "a nurse", interpreter: "a person to translate",
      water: "water", toilet: "the toilet", pain_relief: "medicine for pain",
      lie_down: "to lie down", family: "to contact my family", wheelchair: "a wheelchair", pharmacy: "a pharmacy", appointment: "to make an appointment", insurance: "help with insurance papers"
    },
    questions: {
      where: "Where does it hurt?", when: "When did it start?",
      allergy: "Are you allergic to any medicine?", meds: "What medicine do you take?",
      pregnant: "Is there a chance you are pregnant?", wait: "Please wait here. The doctor is coming.",
      tests: "We need to run some tests.", breath: "Please take a deep breath.", fever_q: "Do you have a fever?", blood_thinners: "Do you take blood-thinning medicine?", insurance_id: "Do you have insurance or an ID card?", follow_up: "Please come back for a follow-up visit.", getting_worse: "Is the pain getting worse?", eaten: "Have you eaten or drunk anything today?"
    }
  },
  zh: {
    tagline: "把您的需要给医生或护士看。内容只留在这台手机上。",
    patientView: "我自己用", clinicView: "医护用",
    languages: "语言", iSpeak: "我的语言", clinicSpeaks: "医护说",
    howFeel: "您哪里不舒服？", wherePain: "问题在哪个部位？",
    painLevel: "疼痛程度", iNeed: "我需要…",
    myNotes: "过敏和药物",
    notesPrivacy: "只保存在这个浏览器里（localStorage），绝不上传、绝不发送到任何地方，可随时清除。",
    allergies: "过敏（例如：青霉素、花生）",
    medications: "我吃的药（例如 二甲双胍 500mg）",
    clearNotes: "删掉这台手机上的记录",
    showCard: "出示这张卡片", speakAloud: "朗读给医护人员听",
    printCard: "打印急诊卡",
    notMedical: "这个应用帮您沟通。它不是医生。紧急情况请打当地急救电话。",
    clinicAsk: "医护：点一个问题。患者会用自己的语言看到并听到。",
    speakQuestion: "朗读问题",
    footer: "第一次打开后，没有网络也能用。不用注册。不会发送任何内容。",
    copySummary: "复制文字", copied: "已复制。可以粘贴到消息里。",
    showStaff: "给医护看（大字）", exitStaff: "点按退出",
    largeText: "大字体",
    impactTitle: "您用过多少次",
    impactNote: "只在这台手机上计数。不会发送。",
    impactCards: "出示过的卡片", impactLangs: "用过的语言",
    impactReset: "清零",
    forStaff: "给医护人员看", inYourLang: "这句话在您的语言里是",
    help: "我需要帮助。我不太会说这里的语言。",
    symptomSentence: "我有{symptom}。",
    areaSentence: "问题在我的{area}。",
    painSentence: "我的疼痛程度是 10 分中的 {n} 分。",
    needSentence: "我需要：{needs}。",
    allergySentence: "⚠ 过敏：{value}",
    medSentence: "我吃的药：{value}",
    noSymptom: "请帮助我。我需要医疗救治。",
    emergencyTitle: "紧急 — 点一句，马上出示",
    durationTitle: "什么时候开始的？",
    durationSentence: "是{duration}开始的。",
    saveFavorite: "把这张卡存下来，下次用", favoritesTitle: "我存的卡片",
    favoriteSaved: "已存在这台手机上。", favoriteEmpty: "还没有存的卡片。先做一张，再存到这里。",
    deleteFavorite: "删除", installApp: "放到手机桌面",
    speechUnavailable: "这台手机没有这种语言的声音。请出示卡片，或在手机“设置→语言→文字转语音”里下载语音，并调大音量。",
    voiceTest: "测试声音", voiceDiag: "本机可用语音（{n} 个）：{list}", textNormal: "标准", textLarge: "大", textXLarge: "特大",
    wechatHint: "微信里可能没声音。用浏览器打开本页，朗读更可靠。",
    copyFailed: "复制没成功。请长按文字手动复制。",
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
      headache: "头痛", stomach_pain: "肚子痛", nausea: "想吐",
      dizziness: "头晕", bleeding: "出血", injury: "外伤",
      breathing: "呼吸困难", allergic: "过敏反应", toothache: "牙痛", sore_throat: "喉咙痛", ear_pain: "耳朵痛", rash: "皮疹", diarrhea: "拉肚子", swelling: "肿了", fainted: "我晕倒过"
    },
    areas: { head: "头部", chest: "胸部", abdomen: "肚子", back: "背部", arm: "手臂", leg: "腿部" },
    needs: {
      doctor: "医生", nurse: "护士", interpreter: "一位翻译的人",
      water: "水", toilet: "卫生间", pain_relief: "止痛药",
      lie_down: "躺下休息", family: "联系我的家人", wheelchair: "轮椅", pharmacy: "药房", appointment: "预约", insurance: "帮忙处理保险文件"
    },
    questions: {
      where: "哪里痛？", when: "什么时候开始的？",
      allergy: "您对什么药物过敏吗？", meds: "您在吃什么药？",
      pregnant: "您有可能怀孕吗？", wait: "请在这里等一下，医生马上来。",
      tests: "我们需要做一些检查。", breath: "请深呼吸。", fever_q: "您发烧吗？", blood_thinners: "您吃抗凝血药吗？", insurance_id: "您有医保卡或身份证件吗？", follow_up: "请回来复诊。", getting_worse: "疼痛在加重吗？", eaten: "您今天吃过或喝过东西吗？"
    }
  },
  es: {
    tagline: "Muestra al médico o a la enfermera lo que necesitas. Nada sale de este teléfono.",
    patientView: "Para mí", clinicView: "Para el personal",
    languages: "Idiomas", iSpeak: "Yo hablo", clinicSpeaks: "El personal habla",
    howFeel: "¿Cómo te sientes?", wherePain: "¿Dónde está el problema?",
    painLevel: "Nivel de dolor", iNeed: "Necesito…",
    myNotes: "Alergias y medicinas",
    notesPrivacy: "Se guardan solo en este navegador (localStorage). Nunca se suben ni se envían a ningún sitio. Puedes borrarlas cuando quieras.",
    allergies: "Alergias (p. ej., penicilina, cacahuetes)",
    medications: "Medicinas que tomo (p. ej. metformina 500mg)",
    clearNotes: "Borrar mis notas de este teléfono",
    showCard: "Muestra esta tarjeta", speakAloud: "Leer en voz alta para el personal",
    printCard: "Imprimir tarjeta de emergencia",
    notMedical: "Esta app te ayuda a hablar. No es un médico. En una emergencia, llama al número de emergencias de aquí.",
    clinicAsk: "Personal: toque una pregunta. El paciente la verá y oirá en su idioma.",
    speakQuestion: "Leer la pregunta",
    footer: "Funciona sin internet tras la primera visita. Sin registro. No se envía nada.",
    copySummary: "Copiar el texto", copied: "Copiado. Puedes pegarlo en un mensaje.",
    showStaff: "Mostrar al personal (letra grande)", exitStaff: "Toca para salir",
    largeText: "Texto grande",
    impactTitle: "Cuánto lo has usado",
    impactNote: "Contado solo en este teléfono. No se envía nada.",
    impactCards: "tarjetas mostradas", impactLangs: "idiomas usados",
    impactReset: "Borrar estos números",
    forStaff: "Para el personal de la clínica", inYourLang: "Esto dice en tu idioma",
    help: "Necesito ayuda. No hablo bien su idioma.",
    symptomSentence: "Tengo {symptom}.",
    areaSentence: "El problema está en mi {area}.",
    painSentence: "Mi nivel de dolor es {n} de 10.",
    needSentence: "Necesito: {needs}.",
    allergySentence: "⚠ Alergias: {value}",
    medSentence: "Medicinas que tomo: {value}",
    noSymptom: "Por favor, ayúdeme. Necesito atención médica.",
    emergencyTitle: "Emergencia: toca una para mostrarla ahora",
    durationTitle: "¿Cuándo empezó?",
    durationSentence: "Empezó {duration}.",
    saveFavorite: "Guardar para la próxima vez", favoritesTitle: "Mis tarjetas guardadas",
    favoriteSaved: "Guardado en este teléfono.", favoriteEmpty: "Aún no hay tarjetas guardadas. Haz una y guárdala aquí.",
    deleteFavorite: "Eliminar", installApp: "Añadir a la pantalla de inicio",
    speechUnavailable: "Este teléfono no tiene voz para este idioma. Muestra la tarjeta, o descarga la voz en Ajustes → Idioma → Texto a voz, y sube el volumen.",
    voiceTest: "Probar sonido", voiceDiag: "Voces en este teléfono ({n}): {list}", textNormal: "Normal", textLarge: "Grande", textXLarge: "Muy grande",
    wechatHint: "En WeChat el sonido puede fallar. Abre esta página en tu navegador.",
    copyFailed: "No se pudo copiar. Mantén pulsado el texto para copiarlo.",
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
      headache: "dolor de cabeza", stomach_pain: "dolor de estómago", nausea: "ganas de vomitar",
      dizziness: "mareo", bleeding: "sangrado", injury: "una lesión",
      breathing: "dificultad para respirar", allergic: "reacción alérgica", toothache: "dolor de muelas", sore_throat: "dolor de garganta", ear_pain: "dolor de oído", rash: "una erupción", diarrhea: "diarrea", swelling: "hinchazón", fainted: "Me desmayé"
    },
    areas: { head: "cabeza", chest: "pecho", abdomen: "barriga", back: "espalda", arm: "brazo", leg: "pierna" },
    needs: {
      doctor: "un médico", nurse: "una enfermera", interpreter: "una persona que traduzca",
      water: "agua", toilet: "el baño", pain_relief: "medicina para el dolor",
      lie_down: "acostarme", family: "contactar a mi familia", wheelchair: "una silla de ruedas", pharmacy: "una farmacia", appointment: "pedir una cita", insurance: "ayuda con papeles del seguro"
    },
    questions: {
      where: "¿Dónde le duele?", when: "¿Cuándo empezó?",
      allergy: "¿Tiene alergia a alguna medicina?", meds: "¿Qué medicinas toma?",
      pregnant: "¿Existe la posibilidad de que esté embarazada?", wait: "Espere aquí, por favor. El médico viene en camino.",
      tests: "Necesitamos hacer algunas pruebas.", breath: "Respire hondo, por favor.", fever_q: "¿Tiene fiebre?", blood_thinners: "¿Toma medicina para diluir la sangre?", insurance_id: "¿Tiene seguro o un documento de identidad?", follow_up: "Vuelva para una visita de seguimiento, por favor.", getting_worse: "¿El dolor está empeorando?", eaten: "¿Ha comido o bebido algo hoy?"
    }
  },
  ar: {
    tagline: "أرِ الطبيب أو الممرضة ما تحتاجه. لا يخرج شيء من هذا الهاتف.",
    patientView: "لي أنا", clinicView: "للطاقم",
    languages: "اللغات", iSpeak: "أنا أتكلم", clinicSpeaks: "الطاقم يتكلم",
    howFeel: "كيف تشعر؟", wherePain: "أين المشكلة؟",
    painLevel: "مستوى الألم", iNeed: "أحتاج إلى…",
    myNotes: "الحساسية والأدوية",
    notesPrivacy: "تُحفظ فقط في هذا المتصفح (localStorage). لا تُرفع أبدًا ولا تُرسل إلى أي مكان. يمكنك حذفها في أي وقت.",
    allergies: "الحساسية (مثلًا: البنسلين، الفول السوداني)",
    medications: "الأدوية التي آخذها (مثلًا ميتفورمين 500mg)",
    clearNotes: "حذف ملاحظاتي من هذا الهاتف",
    showCard: "أرِ هذه البطاقة", speakAloud: "النطق بصوت عالٍ للطاقم",
    printCard: "طباعة بطاقة الطوارئ",
    notMedical: "هذا التطبيق يساعدك على الكلام. إنه ليس طبيبًا. في الطوارئ اتصل برقم الطوارئ المحلي.",
    clinicAsk: "للطاقم: اضغط سؤالًا. سيراه المريض ويسمعه بلغته.",
    speakQuestion: "نطق السؤال",
    footer: "يعمل دون إنترنت بعد أول زيارة. دون تسجيل. لا يُرسل شيء.",
    copySummary: "نسخ الكلمات", copied: "تم النسخ. يمكنك لصقه في رسالة.",
    showStaff: "إظهار للطاقم (كلمات كبيرة)", exitStaff: "اضغط للخروج",
    largeText: "نص كبير",
    impactTitle: "كم مرة استخدمته",
    impactNote: "يُحسب على هذا الهاتف فقط. لا يُرسل شيء.",
    impactCards: "بطاقات أُظهرت", impactLangs: "لغات استُخدمت",
    impactReset: "مسح هذه الأرقام",
    forStaff: "لطاقم العيادة", inYourLang: "هذا ما تقوله بلغتك",
    help: "أحتاج إلى مساعدة. لا أتكلم لغتكم جيدًا.",
    symptomSentence: "أعاني من {symptom}.",
    areaSentence: "المشكلة في {area}.",
    painSentence: "مستوى الألم لدي {n} من 10.",
    needSentence: "أحتاج إلى: {needs}.",
    allergySentence: "⚠ الحساسية: {value}",
    medSentence: "الأدوية التي آخذها: {value}",
    noSymptom: "من فضلك ساعدني. أحتاج إلى رعاية طبية.",
    emergencyTitle: "طوارئ — اضغط واحدة لإظهارها الآن",
    durationTitle: "متى بدأ هذا؟",
    durationSentence: "بدأ {duration}.",
    saveFavorite: "حفظ هذه البطاقة للمرة القادمة", favoritesTitle: "بطاقاتي المحفوظة",
    favoriteSaved: "حُفظ على هذا الهاتف.", favoriteEmpty: "لا بطاقات محفوظة بعد. اصنع بطاقة واحفظها هنا.",
    deleteFavorite: "حذف", installApp: "إضافة إلى الشاشة الرئيسية",
    speechUnavailable: "لا صوت لهذه اللغة على هذا الهاتف. أرِ البطاقة، أو نزّل الصوت من إعدادات الهاتف ← اللغة ← تحويل النص إلى كلام، وارفع الصوت.",
    voiceTest: "اختبار الصوت", voiceDiag: "الأصوات على هذا الهاتف ({n}): {list}", textNormal: "عادي", textLarge: "كبير", textXLarge: "كبير جدًا",
    wechatHint: "قد لا يعمل الصوت في WeChat. افتح الصفحة في المتصفح.",
    copyFailed: "لم ينجح النسخ. اضغط مطولًا على الكلمات لنسخها.",
    durations: { just_now: "الآن", hours: "قبل بضع ساعات", today: "اليوم", days: "قبل بضعة أيام", week: "قبل أكثر من أسبوع" },
    emergency: {
      ambulance: "اتصل/اتصلي بسيارة إسعاف من فضلك!",
      help_now: "أحتاج إلى مساعدة الآن!",
      cant_breathe: "لا أستطيع التنفس!",
      faint: "أشعر أنني سأفقد الوعي.",
      pregnant_pain: "أنا حامل وأشعر بالألم."
    },
    symptoms: {
      chest_pain: "ألم في الصدر", fever: "حمى", cough: "سعال",
      headache: "صداع", stomach_pain: "ألم في المعدة", nausea: "أشعر بالغثيان / أريد التقيؤ",
      dizziness: "دوخة", bleeding: "نزيف", injury: "إصابة",
      breathing: "صعوبة في التنفس", allergic: "تفاعل حساسية", toothache: "ألم في الأسنان", sore_throat: "التهاب في الحلق", ear_pain: "ألم في الأذن", rash: "طفح جلدي", diarrhea: "إسهال", swelling: "تورم", fainted: "أغمي عليّ"
    },
    areas: { head: "الرأس", chest: "الصدر", abdomen: "بطن", back: "الظهر", arm: "الذراع", leg: "الساق" },
    needs: {
      doctor: "طبيب", nurse: "ممرضة", interpreter: "شخص يترجم",
      water: "ماء", toilet: "المرحاض", pain_relief: "دواء للألم",
      lie_down: "الاستلقاء", family: "الاتصال بعائلتي", wheelchair: "كرسي متحرك", pharmacy: "صيدلية", appointment: "حجز موعد", insurance: "مساعدة في أوراق التأمين"
    },
    questions: {
      where: "أين يؤلمك؟", when: "متى بدأ هذا؟",
      allergy: "هل لديك حساسية من أي دواء؟", meds: "ما الأدوية التي تتناولها؟",
      pregnant: "هل هناك احتمال أن تكوني حاملًا؟", wait: "من فضلك انتظر/انتظري هنا. الطبيب قادم.",
      tests: "نحتاج إلى إجراء بعض الفحوصات.", breath: "من فضلك خذ/خذي نفسًا عميقًا.", fever_q: "هل لديك حمى؟", blood_thinners: "هل تأخذ دواء لتمييع الدم؟", insurance_id: "هل لديك تأمين أو بطاقة هوية؟", follow_up: "من فضلك عد/عودي لزيارة متابعة.", getting_worse: "هل الألم يزداد سوءًا؟", eaten: "هل أكلت أو شربت شيئًا اليوم؟"
    }
  },
  fr: {
    tagline: "Montrez au médecin ou à l’infirmière ce qu’il vous faut. Rien ne sort de ce téléphone.",
    patientView: "Pour moi", clinicView: "Pour le personnel",
    languages: "Langues", iSpeak: "Je parle", clinicSpeaks: "Le personnel parle",
    howFeel: "Comment vous sentez-vous ?", wherePain: "Où est le problème ?",
    painLevel: "Niveau de douleur", iNeed: "J’ai besoin de…",
    myNotes: "Allergies et médicaments",
    notesPrivacy: "Enregistrées uniquement dans ce navigateur (localStorage). Jamais envoyées ni téléversées. Effaçables à tout moment.",
    allergies: "Allergies (ex. pénicilline, arachides)",
    medications: "Médicaments que je prends (ex. metformine 500mg)",
    clearNotes: "Effacer mes notes de ce téléphone",
    showCard: "Montrez cette carte", speakAloud: "Lire à voix haute pour le personnel",
    printCard: "Imprimer la carte d’urgence",
    notMedical: "Cette appli vous aide à parler. Ce n’est pas un médecin. En urgence, appelez le numéro d’urgence d’ici.",
    clinicAsk: "Personnel : touchez une question. Le patient la verra et l’entendra dans sa langue.",
    speakQuestion: "Lire la question",
    footer: "Marche sans internet après la première visite. Sans inscription. Rien n’est envoyé.",
    copySummary: "Copier le texte", copied: "Copié. Vous pouvez le coller dans un message.",
    showStaff: "Montrer au personnel (gros mots)", exitStaff: "Touchez pour quitter",
    largeText: "Grand texte",
    impactTitle: "Combien vous l’avez utilisée",
    impactNote: "Compté sur ce téléphone seulement. Rien n’est envoyé.",
    impactCards: "cartes montrées", impactLangs: "langues utilisées",
    impactReset: "Effacer ces chiffres",
    forStaff: "Pour le personnel de la clinique", inYourLang: "Voici ce que cela dit dans votre langue",
    help: "J’ai besoin d’aide. Je ne parle pas bien votre langue.",
    symptomSentence: "J’ai {symptom}.",
    areaSentence: "Le problème est dans {area}.",
    painSentence: "Mon niveau de douleur est de {n} sur 10.",
    needSentence: "J’ai besoin de : {needs}.",
    allergySentence: "⚠ Allergies : {value}",
    medSentence: "Médicaments que je prends : {value}",
    noSymptom: "Aidez-moi, s’il vous plaît. J’ai besoin de soins médicaux.",
    emergencyTitle: "Urgence : touchez-en une pour la montrer tout de suite",
    durationTitle: "Quand cela a-t-il commencé ?",
    durationSentence: "Cela a commencé {duration}.",
    saveFavorite: "Garder pour la prochaine fois", favoritesTitle: "Mes cartes gardées",
    favoriteSaved: "Gardé sur ce téléphone.", favoriteEmpty: "Pas encore de carte gardée. Faites-en une, puis gardez-la ici.",
    deleteFavorite: "Supprimer", installApp: "Ajouter à l’écran d’accueil",
    speechUnavailable: "Ce téléphone n’a pas de voix pour cette langue. Montrez la carte, ou téléchargez la voix dans Réglages → Langue → Synthèse vocale, et montez le volume.",
    voiceTest: "Tester le son", voiceDiag: "Voix sur ce téléphone ({n}) : {list}", textNormal: "Normal", textLarge: "Grand", textXLarge: "Très grand",
    wechatHint: "Dans WeChat, le son peut échouer. Ouvrez cette page dans votre navigateur.",
    copyFailed: "La copie n’a pas marché. Appuyez longuement sur le texte pour le copier.",
    durations: { just_now: "à l’instant", hours: "il y a quelques heures", today: "aujourd’hui", days: "il y a quelques jours", week: "il y a plus d’une semaine" },
    emergency: {
      ambulance: "Appelez une ambulance, s’il vous plaît !",
      help_now: "J’ai besoin d’aide tout de suite !",
      cant_breathe: "Je ne peux pas respirer !",
      faint: "J’ai l’impression que je vais m’évanouir.",
      pregnant_pain: "Je suis enceinte et j’ai mal."
    },
    symptoms: {
      chest_pain: "une douleur à la poitrine", fever: "de la fièvre", cough: "une toux",
      headache: "un mal de tête", stomach_pain: "un mal au ventre", nausea: "envie de vomir",
      dizziness: "étourdissement", bleeding: "un saignement", injury: "une blessure",
      breathing: "des difficultés à respirer", allergic: "réaction allergique", toothache: "un mal de dents", sore_throat: "un mal de gorge", ear_pain: "un mal d’oreille", rash: "une éruption", diarrhea: "diarrhée", swelling: "gonflé", fainted: "Je me suis évanoui(e)"
    },
    areas: { head: "la tête", chest: "la poitrine", abdomen: "ventre", back: "le dos", arm: "le bras", leg: "la jambe" },
    needs: {
      doctor: "un médecin", nurse: "une infirmière", interpreter: "une personne qui traduit",
      water: "de l’eau", toilet: "les toilettes", pain_relief: "médicament contre la douleur",
      lie_down: "m’allonger", family: "contacter ma famille", wheelchair: "un fauteuil roulant", pharmacy: "une pharmacie", appointment: "prendre un rendez-vous", insurance: "aide pour les papiers d’assurance"
    },
    questions: {
      where: "Où avez-vous mal ?", when: "Quand cela a-t-il commencé ?",
      allergy: "Êtes-vous allergique à un médicament ?", meds: "Quels médicaments prenez-vous ?",
      pregnant: "Est-il possible que vous soyez enceinte ?", wait: "Attendez ici, s’il vous plaît. Le médecin arrive.",
      tests: "Nous devons faire quelques examens.", breath: "Respirez profondément, s’il vous plaît.", fever_q: "Avez-vous de la fièvre ?", blood_thinners: "Prenez-vous un médicament pour fluidifier le sang ?", insurance_id: "Avez-vous une assurance ou une pièce d’identité ?", follow_up: "Revenez pour une visite de suivi, s’il vous plaît.", getting_worse: "La douleur s’aggrave-t-elle ?", eaten: "Avez-vous mangé ou bu quelque chose aujourd’hui ?"
    }
  },
  vi: {
    tagline: "Cho bác sĩ hoặc y tá xem bạn cần gì. Không có gì rời khỏi điện thoại này.",
    patientView: "Cho tôi", clinicView: "Cho nhân viên",
    languages: "Ngôn ngữ", iSpeak: "Tôi nói", clinicSpeaks: "Nhân viên nói",
    howFeel: "Bạn cảm thấy thế nào?", wherePain: "Vấn đề ở đâu?",
    painLevel: "Mức độ đau", iNeed: "Tôi cần…",
    myNotes: "Dị ứng và thuốc",
    notesPrivacy: "Chỉ lưu trong trình duyệt này (localStorage). Không bao giờ tải lên hay gửi đi đâu. Xóa bất cứ lúc nào.",
    allergies: "Dị ứng (ví dụ: penicillin, đậu phộng)",
    medications: "Thuốc tôi uống (ví dụ metformin 500mg)",
    clearNotes: "Xóa ghi chú của tôi khỏi điện thoại này",
    showCard: "Đưa thẻ này xem", speakAloud: "Đọc to cho nhân viên nghe",
    printCard: "In thẻ cấp cứu",
    notMedical: "Ứng dụng này giúp bạn nói chuyện. Nó không phải bác sĩ. Khi khẩn cấp, hãy gọi số cấp cứu ở đây.",
    clinicAsk: "Nhân viên: chạm một câu hỏi. Bệnh nhân sẽ thấy và nghe bằng tiếng của họ.",
    speakQuestion: "Đọc câu hỏi",
    footer: "Dùng được khi không có mạng sau lần đầu. Không cần đăng ký. Không gửi gì cả.",
    copySummary: "Sao chép chữ", copied: "Đã sao chép. Bạn dán vào tin nhắn được.",
    showStaff: "Cho nhân viên xem (chữ lớn)", exitStaff: "Chạm để thoát",
    largeText: "Chữ lớn",
    impactTitle: "Bạn đã dùng bao nhiêu lần",
    impactNote: "Chỉ đếm trên điện thoại này. Không gửi gì cả.",
    impactCards: "thẻ đã đưa xem", impactLangs: "ngôn ngữ đã dùng",
    impactReset: "Xóa các số này",
    forStaff: "Dành cho nhân viên phòng khám", inYourLang: "Nội dung này theo ngôn ngữ của bạn là",
    help: "Tôi cần giúp đỡ. Tôi không nói tốt tiếng này.",
    symptomSentence: "Tôi bị {symptom}.",
    areaSentence: "Vấn đề ở {area} của tôi.",
    painSentence: "Mức độ đau của tôi là {n} trên 10.",
    needSentence: "Tôi cần: {needs}.",
    allergySentence: "⚠ Dị ứng: {value}",
    medSentence: "Thuốc tôi uống: {value}",
    noSymptom: "Xin hãy giúp tôi. Tôi cần được chăm sóc y tế.",
    emergencyTitle: "Khẩn cấp — chạm một câu để đưa xem ngay",
    durationTitle: "Bắt đầu từ khi nào?",
    durationSentence: "Bắt đầu {duration}.",
    saveFavorite: "Lưu thẻ này cho lần sau", favoritesTitle: "Thẻ tôi đã lưu",
    favoriteSaved: "Đã lưu trên điện thoại này.", favoriteEmpty: "Chưa có thẻ đã lưu. Làm một thẻ rồi lưu ở đây.",
    deleteFavorite: "Xóa", installApp: "Thêm vào màn hình chính",
    speechUnavailable: "Điện thoại này không có giọng cho ngôn ngữ này. Hãy đưa thẻ xem, hoặc tải giọng trong Cài đặt → Ngôn ngữ → Chuyển văn bản thành giọng nói, và tăng âm lượng.",
    voiceTest: "Thử âm thanh", voiceDiag: "Giọng trên điện thoại này ({n}): {list}", textNormal: "Thường", textLarge: "Lớn", textXLarge: "Rất lớn",
    wechatHint: "Trong WeChat âm thanh có thể lỗi. Hãy mở trang này bằng trình duyệt.",
    copyFailed: "Sao chép không được. Nhấn giữ chữ để sao chép.",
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
      headache: "đau đầu", stomach_pain: "đau bụng", nausea: "muốn nôn",
      dizziness: "chóng mặt", bleeding: "chảy máu", injury: "chấn thương",
      breathing: "khó thở", allergic: "phản ứng dị ứng", toothache: "đau răng", sore_throat: "đau họng", ear_pain: "đau tai", rash: "phát ban", diarrhea: "tiêu chảy", swelling: "sưng", fainted: "Tôi đã ngất"
    },
    areas: { head: "đầu", chest: "ngực", abdomen: "bụng", back: "lưng", arm: "tay", leg: "chân" },
    needs: {
      doctor: "bác sĩ", nurse: "y tá", interpreter: "người dịch giúp",
      water: "nước", toilet: "nhà vệ sinh", pain_relief: "thuốc giảm đau",
      lie_down: "nằm xuống", family: "liên lạc với gia đình tôi", wheelchair: "xe lăn", pharmacy: "nhà thuốc", appointment: "đặt lịch hẹn", insurance: "giúp giấy tờ bảo hiểm"
    },
    questions: {
      where: "Bạn đau ở đâu?", when: "Bắt đầu từ khi nào?",
      allergy: "Bạn có dị ứng với thuốc nào không?", meds: "Bạn đang dùng thuốc gì?",
      pregnant: "Bạn có khả năng đang mang thai không?", wait: "Xin chờ ở đây. Bác sĩ sắp đến.",
      tests: "Chúng ta cần làm một số xét nghiệm.", breath: "Xin hít thở sâu.", fever_q: "Bạn có sốt không?", blood_thinners: "Bạn có uống thuốc làm loãng máu không?", insurance_id: "Bạn có bảo hiểm hoặc giấy tờ tùy thân không?", follow_up: "Xin quay lại tái khám.", getting_worse: "Cơn đau có nặng hơn không?", eaten: "Hôm nay bạn đã ăn hoặc uống gì chưa?"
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
    numberSentence:"The number is {n}.", scenarioTitle:"Help for common needs", scenarioHint:"Tap one sentence to show staff.",
    quickAllergies:"Tap your allergies", quickMeds:"Tap medicines you take",
    sunlightMode:"Bright sun mode", reduceMotion:"Less movement", offlineReady:"✓ Works with no internet", offlineNow:"No internet — this still works",
    showCardNow:"Show card", staffTapAnswer:"Please tap your answer.", walletTitle:"Small paper card", walletHint:"Print this small card. Keep it in your wallet or phone case.",
    printWallet:"Print small card", emergencyPhrases:"Emergency sentences", myAllergiesMeds:"My allergies & medicines",
    quickNav:"Quick shortcuts", navEmergency:"Emergency", navAnswer:"Answer", navScenario:"Situations", navCard:"My card",
    answers:{yes:"Yes",no:"No",not_sure:"I don’t know",dont_understand:"I don’t understand",write_down:"Please write it down.",speak_slowly:"Please speak slowly.",need_interpreter:"I need an interpreter.",point_here:"I will point to where it hurts."},
    allergyOptions:{penicillin:"penicillin",peanuts:"peanuts",shellfish:"shellfish",latex:"latex gloves",nsaids:"ibuprofen / painkillers like it",contrast_dye:"scan dye (contrast)"},
    medOptions:{insulin:"insulin",inhaler:"asthma inhaler",blood_thinner:"blood-thinning medicine",blood_pressure:"blood-pressure medicine",diabetes_med:"diabetes medicine",heart_med:"heart medicine"},
    scenarioGroups:{pharmacy:"Pharmacy",discharge:"Going home",registration:"Front desk"},
    scenarioPhrases:{
      pharm_refill:"I need a refill of this medicine.",pharm_how_often:"How often should I take this medicine?",pharm_side_effect:"I think this medicine is causing a side effect.",pharm_generic:"Is there a cheaper one that works the same?",
      discharge_return:"When should I come back?",discharge_how_take:"Please show me how to take this medicine at home.",discharge_followup:"Please write down my follow-up appointment.",discharge_warning:"What danger signs mean I must come back at once?",
      reg_no_insurance:"I do not have insurance.",reg_interpreter:"I need an interpreter, please.",reg_contact_family:"Please contact my family.",reg_help_form:"Please help me fill in this form."
    },
    questions:{point_hurt:"Please point to where it hurts."}
  },
  zh: {
    answerBoard:"回答医护——点一个", answerHint:"说话困难时，可以直接出示这些大字回答。",
    numberPad:"出示数字", clearNumber:"清除", backspace:"删除最后一位", showNumber:"出示数字",
    numberSentence:"数字是 {n}。", scenarioTitle:"常见需要", scenarioHint:"点一句话，给医护看。",
    quickAllergies:"点选您过敏的东西", quickMeds:"点选您吃的药",
    sunlightMode:"强光下看清", reduceMotion:"少动一点", offlineReady:"✓ 没网络也能用", offlineNow:"没网络 — 这个还能用",
    showCardNow:"出示卡片", staffTapAnswer:"请点选您的回答。", walletTitle:"小纸卡", walletHint:"把这张小卡打印出来。放在钱包或手机壳里。",
    printWallet:"打印小卡", emergencyPhrases:"紧急句子", myAllergiesMeds:"我的过敏与药物",
    quickNav:"快捷入口", navEmergency:"紧急", navAnswer:"回答", navScenario:"场景", navCard:"我的卡片",
    answers:{yes:"是的",no:"不是",not_sure:"我不知道",dont_understand:"我听不懂",write_down:"请写下来。",speak_slowly:"请说慢一点。",need_interpreter:"我需要翻译人员。",point_here:"我来指哪里痛。"},
    allergyOptions:{penicillin:"青霉素",peanuts:"花生",shellfish:"贝类海鲜",latex:"乳胶手套",nsaids:"布洛芬等止痛药",contrast_dye:"检查用的造影剂"},
    medOptions:{insulin:"胰岛素",inhaler:"哮喘吸入器",blood_thinner:"抗凝血药",blood_pressure:"降压药",diabetes_med:"糖尿病药",heart_med:"心脏药"},
    scenarioGroups:{pharmacy:"药房",discharge:"回家",registration:"前台"},
    scenarioPhrases:{
      pharm_refill:"我需要续配这种药。",pharm_how_often:"这种药应该多久吃一次？",pharm_side_effect:"我觉得这种药引起了副作用。",pharm_generic:"有没有便宜一点、效果一样的？",
      discharge_return:"我应该什么时候回来？",discharge_how_take:"请告诉我回家后这种药怎么吃。",discharge_followup:"请把我的复诊预约写下来。",discharge_warning:"出现什么危险信号，我必须马上回来？",
      reg_no_insurance:"我没有医疗保险。",reg_interpreter:"请给我一位翻译人员。",reg_contact_family:"请联系我的家人。",reg_help_form:"请帮我填写这张表。"
    },
    questions:{point_hurt:"请指出哪里痛。"}
  },
  es: {
    answerBoard:"Responde al personal: toca una opción", answerHint:"Respuestas grandes para mostrar cuando hablar es difícil.",
    numberPad:"Mostrar un número", clearNumber:"Borrar", backspace:"Borrar último dígito", showNumber:"Mostrar número",
    numberSentence:"El número es {n}.", scenarioTitle:"Ayuda para necesidades comunes", scenarioHint:"Toca una frase para mostrarla al personal.",
    quickAllergies:"Toca tus alergias", quickMeds:"Toca las medicinas que tomas",
    sunlightMode:"Modo sol fuerte", reduceMotion:"Menos movimiento", offlineReady:"✓ Funciona sin internet", offlineNow:"Sin internet: esto sigue funcionando",
    showCardNow:"Mostrar tarjeta", staffTapAnswer:"Toque su respuesta, por favor.", walletTitle:"Tarjeta pequeña de papel", walletHint:"Imprime esta tarjeta pequeña. Guárdala en la cartera o la funda del teléfono.",
    printWallet:"Imprimir tarjeta pequeña", emergencyPhrases:"Frases de emergencia", myAllergiesMeds:"Mis alergias y medicinas",
    quickNav:"Accesos rápidos", navEmergency:"Emergencia", navAnswer:"Respuesta", navScenario:"Situaciones", navCard:"Mi tarjeta",
    answers:{yes:"Sí",no:"No",not_sure:"No lo sé",dont_understand:"No entiendo",write_down:"Escríbalo, por favor.",speak_slowly:"Hable despacio, por favor.",need_interpreter:"Necesito un intérprete.",point_here:"Voy a señalar dónde me duele."},
    allergyOptions:{penicillin:"penicilina",peanuts:"cacahuetes",shellfish:"mariscos",latex:"guantes de látex",nsaids:"ibuprofeno y similares",contrast_dye:"tinte para escáner (contraste)"},
    medOptions:{insulin:"insulina",inhaler:"inhalador para el asma",blood_thinner:"medicina para diluir la sangre",blood_pressure:"medicina para la presión arterial",diabetes_med:"medicina para la diabetes",heart_med:"medicina para el corazón"},
    scenarioGroups:{pharmacy:"Farmacia",discharge:"Ir a casa",registration:"Recepción"},
    scenarioPhrases:{
      pharm_refill:"Necesito renovar esta medicina.",pharm_how_often:"¿Cada cuánto debo tomar esta medicina?",pharm_side_effect:"Creo que esta medicina me causa un efecto secundario.",pharm_generic:"¿Hay una más barata que funcione igual?",
      discharge_return:"¿Cuándo debo volver?",discharge_how_take:"Muéstreme cómo tomar esta medicina en casa, por favor.",discharge_followup:"Escriba mi cita de seguimiento, por favor.",discharge_warning:"¿Qué señales de peligro significan que debo volver enseguida?",
      reg_no_insurance:"No tengo seguro médico.",reg_interpreter:"Necesito un intérprete, por favor.",reg_contact_family:"Contacte a mi familia, por favor.",reg_help_form:"Ayúdeme a completar este formulario, por favor."
    },
    questions:{point_hurt:"Señale dónde le duele, por favor."}
  },
  ar: {
    answerBoard:"أجب الطاقم — اضغط إجابة", answerHint:"إجابات كبيرة يمكنك إظهارها عندما يصعب الكلام.",
    numberPad:"إظهار رقم", clearNumber:"مسح", backspace:"حذف آخر رقم", showNumber:"إظهار الرقم",
    numberSentence:"الرقم هو {n}.", scenarioTitle:"مساعدة لاحتياجات شائعة", scenarioHint:"اضغط جملة لإظهارها للطاقم.",
    quickAllergies:"اضغط ما تتحسس منه", quickMeds:"اضغط الأدوية التي تأخذها",
    sunlightMode:"وضع الشمس القوية", reduceMotion:"حركة أقل", offlineReady:"✓ يعمل دون إنترنت", offlineNow:"لا إنترنت — هذا ما زال يعمل",
    showCardNow:"إظهار البطاقة", staffTapAnswer:"من فضلك اضغط إجابتك.", walletTitle:"بطاقة ورقية صغيرة", walletHint:"اطبع هذه البطاقة الصغيرة. احفظها في محفظتك أو غطاء الهاتف.",
    printWallet:"طباعة البطاقة الصغيرة", emergencyPhrases:"جمل الطوارئ", myAllergiesMeds:"حساسيتي وأدويتي",
    quickNav:"اختصارات سريعة", navEmergency:"طوارئ", navAnswer:"إجابة", navScenario:"مواقف", navCard:"بطاقتي",
    answers:{yes:"نعم",no:"لا",not_sure:"لا أعرف",dont_understand:"لا أفهم",write_down:"من فضلك اكتب/اكتبي ذلك.",speak_slowly:"من فضلك تكلم/تكلمي ببطء.",need_interpreter:"أحتاج إلى مترجم.",point_here:"سأشير إلى مكان الألم."},
    allergyOptions:{penicillin:"البنسلين",peanuts:"الفول السوداني",shellfish:"المحار",latex:"قفازات اللاتكس",nsaids:"إيبوبروفين وما يشبهه",contrast_dye:"صبغة الفحص (التباين)"},
    medOptions:{insulin:"الأنسولين",inhaler:"بخاخ الربو",blood_thinner:"دواء لتمييع الدم",blood_pressure:"دواء ضغط الدم",diabetes_med:"دواء السكري",heart_med:"دواء القلب"},
    scenarioGroups:{pharmacy:"الصيدلية",discharge:"العودة إلى المنزل",registration:"مكتب الاستقبال"},
    scenarioPhrases:{
      pharm_refill:"أحتاج إلى تجديد هذا الدواء.",pharm_how_often:"كم مرة يجب أن أتناول هذا الدواء؟",pharm_side_effect:"أعتقد أن هذا الدواء يسبب لي أثرًا جانبيًا.",pharm_generic:"هل يوجد أرخص يعمل بالطريقة نفسها؟",
      discharge_return:"متى يجب أن أعود؟",discharge_how_take:"من فضلك أرني كيف أتناول هذا الدواء في المنزل.",discharge_followup:"من فضلك اكتب موعد المتابعة.",discharge_warning:"ما علامات الخطر التي تعني أن أعود فورًا؟",
      reg_no_insurance:"ليس لدي تأمين صحي.",reg_interpreter:"أحتاج إلى مترجم من فضلك.",reg_contact_family:"من فضلك اتصل بعائلتي.",reg_help_form:"من فضلك ساعدني في ملء هذا النموذج."
    },
    questions:{point_hurt:"من فضلك أشر/أشيري إلى مكان الألم."}
  },
  fr: {
    answerBoard:"Répondre — touchez une réponse", answerHint:"De grandes réponses à montrer quand parler est difficile.",
    numberPad:"Montrer un nombre", clearNumber:"Effacer", backspace:"Effacer le dernier chiffre", showNumber:"Montrer le nombre",
    numberSentence:"Le nombre est {n}.", scenarioTitle:"Aide pour les besoins courants", scenarioHint:"Touchez une phrase à montrer au personnel.",
    quickAllergies:"Touchez vos allergies", quickMeds:"Touchez les médicaments que vous prenez",
    sunlightMode:"Mode plein soleil", reduceMotion:"Moins de mouvement", offlineReady:"✓ Marche sans internet", offlineNow:"Pas d’internet : ceci marche quand même",
    showCardNow:"Montrer la carte", staffTapAnswer:"Touchez votre réponse, s’il vous plaît.", walletTitle:"Petite carte papier", walletHint:"Imprimez cette petite carte. Gardez-la dans votre portefeuille ou coque de téléphone.",
    printWallet:"Imprimer la petite carte", emergencyPhrases:"Phrases d’urgence", myAllergiesMeds:"Mes allergies et médicaments",
    quickNav:"Raccourcis rapides", navEmergency:"Urgence", navAnswer:"Réponse", navScenario:"Situations", navCard:"Ma carte",
    answers:{yes:"Oui",no:"Non",not_sure:"Je ne sais pas",dont_understand:"Je ne comprends pas",write_down:"Écrivez-le, s’il vous plaît.",speak_slowly:"Parlez lentement, s’il vous plaît.",need_interpreter:"J’ai besoin d’un interprète.",point_here:"Je vais montrer où j’ai mal."},
    allergyOptions:{penicillin:"pénicilline",peanuts:"arachides",shellfish:"fruits de mer",latex:"gants en latex",nsaids:"ibuprofène et similaires",contrast_dye:"produit pour scanner (contraste)"},
    medOptions:{insulin:"insuline",inhaler:"inhalateur pour l’asthme",blood_thinner:"médicament pour fluidifier le sang",blood_pressure:"médicament pour la tension",diabetes_med:"médicament pour le diabète",heart_med:"médicament pour le cœur"},
    scenarioGroups:{pharmacy:"Pharmacie",discharge:"Rentrer à la maison",registration:"Accueil"},
    scenarioPhrases:{
      pharm_refill:"J’ai besoin de renouveler ce médicament.",pharm_how_often:"À quelle fréquence dois-je prendre ce médicament ?",pharm_side_effect:"Je pense que ce médicament me cause un effet secondaire.",pharm_generic:"Y en a-t-il un moins cher qui marche pareil ?",
      discharge_return:"Quand dois-je revenir ?",discharge_how_take:"Montrez-moi comment prendre ce médicament à la maison, s’il vous plaît.",discharge_followup:"Écrivez mon rendez-vous de suivi, s’il vous plaît.",discharge_warning:"Quels signes de danger veulent dire que je dois revenir tout de suite ?",
      reg_no_insurance:"Je n’ai pas d’assurance maladie.",reg_interpreter:"J’ai besoin d’un interprète, s’il vous plaît.",reg_contact_family:"Contactez ma famille, s’il vous plaît.",reg_help_form:"Aidez-moi à remplir ce formulaire, s’il vous plaît."
    },
    questions:{point_hurt:"Montrez où vous avez mal, s’il vous plaît."}
  },
  vi: {
    answerBoard:"Trả lời nhân viên — chạm một câu", answerHint:"Câu trả lời chữ lớn để đưa xem khi khó nói.",
    numberPad:"Hiển thị số", clearNumber:"Xóa", backspace:"Xóa số cuối", showNumber:"Hiển thị số",
    numberSentence:"Số là {n}.", scenarioTitle:"Giúp cho nhu cầu thường gặp", scenarioHint:"Chạm một câu để cho nhân viên xem.",
    quickAllergies:"Chạm thứ bạn dị ứng", quickMeds:"Chạm thuốc bạn uống",
    sunlightMode:"Chế độ nắng gắt", reduceMotion:"Ít chuyển động hơn", offlineReady:"✓ Dùng được khi không có mạng", offlineNow:"Không có mạng — cái này vẫn dùng được",
    showCardNow:"Đưa thẻ xem", staffTapAnswer:"Xin chạm vào câu trả lời của bạn.", walletTitle:"Thẻ giấy nhỏ", walletHint:"In thẻ nhỏ này. Giữ trong ví hoặc ốp điện thoại.",
    printWallet:"In thẻ nhỏ", emergencyPhrases:"Câu khẩn cấp", myAllergiesMeds:"Dị ứng và thuốc của tôi",
    quickNav:"Lối tắt nhanh", navEmergency:"Khẩn cấp", navAnswer:"Trả lời", navScenario:"Tình huống", navCard:"Thẻ của tôi",
    answers:{yes:"Có",no:"Không",not_sure:"Tôi không biết",dont_understand:"Tôi không hiểu",write_down:"Xin viết ra giấy.",speak_slowly:"Xin nói chậm lại.",need_interpreter:"Xin cho tôi thông dịch viên.",point_here:"Tôi sẽ chỉ chỗ đau."},
    allergyOptions:{penicillin:"penicillin",peanuts:"đậu phộng",shellfish:"hải sản có vỏ",latex:"găng tay cao su",nsaids:"ibuprofen và thuốc giống vậy",contrast_dye:"thuốc cản quang chụp chiếu"},
    medOptions:{insulin:"insulin",inhaler:"ống hít hen suyễn",blood_thinner:"thuốc làm loãng máu",blood_pressure:"thuốc huyết áp",diabetes_med:"thuốc tiểu đường",heart_med:"thuốc tim"},
    scenarioGroups:{pharmacy:"Nhà thuốc",discharge:"Về nhà",registration:"Bàn tiếp đón"},
    scenarioPhrases:{
      pharm_refill:"Tôi cần mua lại thuốc này.",pharm_how_often:"Tôi nên uống thuốc này bao lâu một lần?",pharm_side_effect:"Tôi nghĩ thuốc này gây tác dụng phụ cho tôi.",pharm_generic:"Có loại rẻ hơn mà tác dụng như nhau không?",
      discharge_return:"Khi nào tôi nên quay lại?",discharge_how_take:"Xin chỉ cho tôi cách uống thuốc này ở nhà.",discharge_followup:"Xin viết lịch hẹn tái khám của tôi.",discharge_warning:"Dấu hiệu nguy hiểm nào nghĩa là tôi phải quay lại ngay?",
      reg_no_insurance:"Tôi không có bảo hiểm y tế.",reg_interpreter:"Xin cho tôi thông dịch viên.",reg_contact_family:"Xin liên lạc với gia đình tôi.",reg_help_form:"Xin giúp tôi điền biểu mẫu này."
    },
    questions:{point_hurt:"Xin chỉ vào chỗ đau."}
  }
};
var EXTRA2_STR = {"en":{"whoTitle":"Who is this card for?","painQualityTitle":"What does the pain feel like?","conditionsTitle":"Illnesses I have (tap)","onboarding":"1) Choose your language.  2) Tap how you feel.  3) Show the card to staff.","dismiss":"OK","appointmentTitle":"Show my visit date & time","appointmentHint":"Choose the date staff gave you. Show it big.","showAppointment":"Show date & time","staffQuick":"Staff: tap a question. It shows and speaks in the patient language. Then let them tap an answer.","conditionSentence":"Illnesses I have: {value}","painQualitySentence":"Pain type: {quality}.","appointmentSentence":"My next visit is {when}.","temperatureTitle":"Show fever number","showTemperature":"Show fever number","shareCard":"Send the words","startOver":"Erase everything on this phone","startOverDone":"Erased. Nothing is left on this phone.","emergencyStrip":"🚑 Emergency? Tap here first","slowSpeech":"Speak slowly","tempSentence":"My temperature is {n}.","whoLabels":{"me":"Me","child":"My child","parent":"My parent","spouse":"My spouse / partner","family":"Another family member"},"whoPhrases":{"me":"This card is for me.","child":"This card is for my child.","parent":"This card is for my parent.","spouse":"This card is for my spouse / partner.","family":"This card is for my family member."},"painQuality":{"sharp":"sharp","dull":"dull / aching","burning":"burning","pressure":"like pressure / squeezing","comes_goes":"it comes and goes"},"conditions":{"diabetes":"diabetes","hypertension":"high blood pressure","asthma":"asthma","heart_disease":"heart disease","kidney_disease":"kidney disease","epilepsy":"epilepsy / seizures"},"scenarioGroups":{"family":"Child & family care","rights":"Hearing, seeing & saying yes or no","urgent":"Pregnancy & feeling unsafe","practical":"Costs & practical help","special":"Teeth, eyes & private things"},"scenarioPhrases":{"child_fever":"My child has a fever.","child_not_eating":"My child is not eating or drinking.","child_breathing":"My child is breathing fast or with difficulty.","caregiver_talk":"I am family, and I help care for them. Please talk to me too.","dementia_confused":"He/She has a memory illness (dementia) and may be confused.","help_answer":"He/She cannot explain. I will help answer.","deaf_write":"I am deaf. Please write things down.","hard_hearing_face":"I am hard of hearing. Please face me and speak clearly.","low_vision_large":"I have low vision. Please use large print.","explain_risks":"Please tell me the good and bad sides.","consent_interpreter":"I need a person to translate before I say yes.","no_consent":"I say no to this. Please tell me other choices.","labor_contractions":"I am having a baby. I have contractions.","waters_broke":"My waters broke.","pregnant_bleeding":"I am pregnant and bleeding.","unsafe_self":"I feel unsafe and might hurt myself. Please help me stay safe.","quiet_safe":"I need a quiet, safe place and help now.","pain_spreads":"The pain spreads to my arm or jaw.","cost_how_much":"How much will this cost?","cannot_pay":"I cannot pay today. What are my options?","transport_home":"I need help getting home / transport.","phone_charger":"I need to charge my phone to contact family.","dietary":"I need food for my religion or diet.","prayer_quiet":"I need a quiet place to pray.","dental_treatment":"I need a dentist.","eye_exam":"I need my eyes checked.","vaccination":"I need a vaccine shot, or my vaccine record.","sexual_health_private":"I need private help with sexual health.","assault_private":"Someone hurt me. I need private, safe help.","alcohol_withdrawal":"I drink alcohol every day. I am worried about stopping."},"symptoms":{"eye_pain":"eye pain","vision_change":"my eyesight changed","urination_pain":"pain when I pee","back_pain":"back pain","joint_pain":"joint pain","weakness_numbness":"weak or numb"},"areas":{"eye":"eye","mouth":"mouth / teeth","neck":"neck","hip":"hip"},"needs":{"blanket":"a blanket","privacy":"privacy / a curtain","female_staff":"a woman staff member","charger":"a phone charger"},"answers":{"sometimes":"Sometimes","better":"Getting better","worse":"Getting worse","left_side":"Left side","right_side":"Right side"},"emergency":{"stroke_signs":"I may be having a stroke: face drooping, weak arm, hard to speak!","seizure_now":"I am having a seizure (fits)!","suicidal_help":"I might hurt myself. Please keep me safe and help now!"},"questions":{"diabetes_bp":"Do you have diabetes or high blood pressure?","last_medicine":"When did you last take your medicine?","pain_spread_q":"Does the pain spread to your arm or jaw?","alcohol_daily":"Do you drink alcohol every day?","vaccines_up_to_date":"Have you had your vaccines?","emergency_contact_q":"Who should we contact in an emergency?"},"durations":{"months":"months ago"}},"zh":{"whoTitle":"这张卡是给谁的？","painQualityTitle":"疼痛是什么感觉？","conditionsTitle":"我有的病（点选）","onboarding":"1）选您的语言。2）点您哪里不舒服。3）把卡给医护看。","dismiss":"知道了","appointmentTitle":"出示就诊日期和时间","appointmentHint":"选医护给您的日期。大字出示。","showAppointment":"出示日期和时间","staffQuick":"医护快速开始：点下面的问题，会用患者的语言显示并朗读；然后让患者点选回答。","conditionSentence":"我有的病：{value}","painQualitySentence":"疼痛类型：{quality}。","appointmentSentence":"我下次就诊是{when}。","temperatureTitle":"出示体温","showTemperature":"出示体温","shareCard":"发送文字","startOver":"删掉这台手机上的一切","startOverDone":"已删掉。这台手机上什么都没留。","emergencyStrip":"🚑 紧急情况？先点这里","slowSpeech":"慢速朗读","tempSentence":"我的体温是{n}。","whoLabels":{"me":"我自己","child":"我的孩子","parent":"我的父母","spouse":"我的配偶/伴侣","family":"其他家人"},"whoPhrases":{"me":"这张卡是给我自己的。","child":"这张卡是给我的孩子的。","parent":"这张卡是给我的父母的。","spouse":"这张卡是给我的配偶/伴侣的。","family":"这张卡是给我的家人的。"},"painQuality":{"sharp":"刺痛","dull":"钝痛/酸痛","burning":"烧灼痛","pressure":"压迫感/紧缩感","comes_goes":"一阵一阵的"},"conditions":{"diabetes":"糖尿病","hypertension":"高血压","asthma":"哮喘","heart_disease":"心脏病","kidney_disease":"肾病","epilepsy":"癫痫"},"scenarioGroups":{"family":"儿童与家人照护","rights":"听力、视力和说同意或不同意","urgent":"怀孕和感到不安全","practical":"费用与实际帮助","special":"牙齿、眼睛和私密事"},"scenarioPhrases":{"child_fever":"我的孩子发烧了。","child_not_eating":"我的孩子不吃不喝。","child_breathing":"我的孩子呼吸很快或呼吸困难。","caregiver_talk":"我是家人，平时照顾他/她。请也和我谈。","dementia_confused":"他/她有记忆方面的病（失智），可能会糊涂。","help_answer":"他/她无法说明，我来帮忙回答。","deaf_write":"我听不见，请把要说的写下来。","hard_hearing_face":"我听力不好，请面对我、说清楚。","low_vision_large":"我视力不好，请用大字体。","explain_risks":"请告诉我好处和坏处。","consent_interpreter":"在我同意之前，我需要一位翻译的人。","no_consent":"我不同意这个。请告诉我其他选择。","labor_contractions":"我要生了。我有宫缩。","waters_broke":"我的羊水破了。","pregnant_bleeding":"我怀孕了，而且在出血。","unsafe_self":"我觉得不安全，可能会伤害自己，请帮我保持安全。","quiet_safe":"我需要一个安静安全的地方，现在就需要帮助。","pain_spreads":"疼痛扩散到手臂或下巴。","cost_how_much":"这需要多少钱？","cannot_pay":"我今天付不起，有什么办法？","transport_home":"我需要帮助回家/交通。","phone_charger":"我需要给手机充电联系家人。","dietary":"我需要符合我宗教或饮食习惯的食物。","prayer_quiet":"我需要一个安静的地方祈祷。","dental_treatment":"我需要看牙医。","eye_exam":"我需要检查眼睛。","vaccination":"我需要打疫苗，或要我的疫苗记录。","sexual_health_private":"我需要私下咨询性健康问题。","assault_private":"有人伤害了我。我需要私下、安全的帮助。","alcohol_withdrawal":"我每天喝酒。我担心停酒会出问题。"},"symptoms":{"eye_pain":"眼睛痛","vision_change":"眼睛看不清了","urination_pain":"小便时痛","back_pain":"背痛","joint_pain":"关节痛","weakness_numbness":"没力气或发麻"},"areas":{"eye":"眼睛","mouth":"口腔/牙齿","neck":"颈部","hip":"髋部"},"needs":{"blanket":"毯子","privacy":"隐私/帘子","female_staff":"一位女性医护","charger":"手机充电器"},"answers":{"sometimes":"有时候","better":"在好转","worse":"在加重","left_side":"左侧","right_side":"右侧"},"emergency":{"stroke_signs":"我可能中风了：脸歪、手没力、说话困难！","seizure_now":"我正在抽搐（癫痫发作）！","suicidal_help":"我可能会伤害自己，请保护我安全，现在就帮我！"},"questions":{"diabetes_bp":"您有糖尿病或高血压吗？","last_medicine":"您上次吃药是什么时候？","pain_spread_q":"疼痛会扩散到手臂或下巴吗？","alcohol_daily":"您每天喝酒吗？","vaccines_up_to_date":"您打过疫苗吗？","emergency_contact_q":"紧急情况我们应该联系谁？"},"durations":{"months":"几个月前"}},"es":{"whoTitle":"¿Para quién es esta tarjeta?","painQualityTitle":"¿Cómo se siente el dolor?","conditionsTitle":"Enfermedades que tengo (toca)","onboarding":"1) Elige tu idioma.  2) Toca cómo te sientes.  3) Muestra la tarjeta al personal.","dismiss":"Vale","appointmentTitle":"Mostrar mi fecha y hora de visita","appointmentHint":"Elige la fecha que te dio el personal. Muéstrala grande.","showAppointment":"Mostrar fecha y hora","staffQuick":"Inicio rápido para el personal: toque una pregunta; se muestra y se lee en el idioma del paciente. Luego deje que toque una respuesta.","conditionSentence":"Enfermedades que tengo: {value}","painQualitySentence":"Tipo de dolor: {quality}.","appointmentSentence":"Mi próxima visita es {when}.","temperatureTitle":"Mostrar la fiebre","showTemperature":"Mostrar la fiebre","shareCard":"Enviar el texto","startOver":"Borrar todo en este teléfono","startOverDone":"Borrado. No queda nada en este teléfono.","emergencyStrip":"🚑 ¿Emergencia? Toca aquí primero","slowSpeech":"Leer despacio","tempSentence":"Mi temperatura es {n}.","whoLabels":{"me":"Para mí","child":"Mi hijo/a","parent":"Mi padre/madre","spouse":"Mi pareja","family":"Otro familiar"},"whoPhrases":{"me":"Esta tarjeta es para mí.","child":"Esta tarjeta es para mi hijo/a.","parent":"Esta tarjeta es para mi padre/madre.","spouse":"Esta tarjeta es para mi pareja.","family":"Esta tarjeta es para mi familiar."},"painQuality":{"sharp":"agudo","dull":"sordo","burning":"ardor","pressure":"como presión","comes_goes":"va y viene"},"conditions":{"diabetes":"diabetes","hypertension":"presión arterial alta","asthma":"asma","heart_disease":"enfermedad del corazón","kidney_disease":"enfermedad renal","epilepsy":"epilepsia"},"scenarioGroups":{"family":"Niños y familia","rights":"Oír, ver y decir sí o no","urgent":"Embarazo y sentirse inseguro/a","practical":"Costos y ayuda práctica","special":"Dientes, ojos y cosas privadas"},"scenarioPhrases":{"child_fever":"Mi hijo/a tiene fiebre.","child_not_eating":"Mi hijo/a no come ni bebe.","child_breathing":"Mi hijo/a respira rápido o con dificultad.","caregiver_talk":"Soy familia y le cuido. Por favor, hablen también conmigo.","dementia_confused":"Tiene una enfermedad de la memoria (demencia) y puede estar confundido/a.","help_answer":"No puede explicarlo. Yo ayudaré a responder.","deaf_write":"Soy sordo/a. Escriba las cosas, por favor.","hard_hearing_face":"Oigo mal. Míreme y hable claro, por favor.","low_vision_large":"Tengo baja visión. Use letra grande, por favor.","explain_risks":"Por favor, díganme lo bueno y lo malo.","consent_interpreter":"Necesito una persona que traduzca antes de decir que sí.","no_consent":"Digo no a esto. Por favor, díganme otras opciones.","labor_contractions":"Voy a tener un bebé. Tengo contracciones.","waters_broke":"Se me rompió la bolsa.","pregnant_bleeding":"Estoy embarazada y sangrando.","unsafe_self":"Me siento inseguro/a y podría hacerme daño. Por favor, ayúdeme a estar seguro/a.","quiet_safe":"Necesito un lugar tranquilo y seguro y ayuda ahora.","pain_spreads":"El dolor se extiende al brazo o la mandíbula.","cost_how_much":"¿Cuánto costará esto?","cannot_pay":"Hoy no puedo pagar. ¿Qué opciones tengo?","transport_home":"Necesito ayuda para volver a casa / transporte.","phone_charger":"Necesito cargar mi teléfono para contactar a mi familia.","dietary":"Necesito comida según mi religión o dieta.","prayer_quiet":"Necesito un lugar tranquilo para rezar.","dental_treatment":"Necesito un dentista.","eye_exam":"Necesito que me revisen los ojos.","vaccination":"Necesito una vacuna, o mi registro de vacunas.","sexual_health_private":"Necesito ayuda privada de salud sexual.","assault_private":"Alguien me hizo daño. Necesito ayuda privada y segura.","alcohol_withdrawal":"Bebo alcohol cada día. Me preocupa dejarlo."},"symptoms":{"eye_pain":"dolor en el ojo","vision_change":"veo peor que antes","urination_pain":"dolor al orinar","back_pain":"dolor de espalda","joint_pain":"dolor articular","weakness_numbness":"débil o dormido"},"areas":{"eye":"ojo","mouth":"boca / dientes","neck":"cuello","hip":"cadera"},"needs":{"blanket":"una manta","privacy":"privacidad / una cortina","female_staff":"una mujer del personal","charger":"un cargador de teléfono"},"answers":{"sometimes":"A veces","better":"Mejorando","worse":"Empeorando","left_side":"Lado izquierdo","right_side":"Lado derecho"},"emergency":{"stroke_signs":"¡Puede ser un ictus: cara caída, brazo débil, cuesta hablar!","seizure_now":"¡Estoy teniendo una convulsión!","suicidal_help":"Podría hacerme daño. Por favor, manténgame seguro/a y ayúdeme ahora!"},"questions":{"diabetes_bp":"¿Tiene diabetes o presión arterial alta?","last_medicine":"¿Cuándo tomó su medicina por última vez?","pain_spread_q":"¿El dolor se extiende al brazo o la mandíbula?","alcohol_daily":"¿Bebe alcohol cada día?","vaccines_up_to_date":"¿Le han puesto sus vacunas?","emergency_contact_q":"¿A quién debemos contactar en una emergencia?"},"durations":{"months":"hace meses"}},"ar":{"whoTitle":"لمن هذه البطاقة؟","painQualityTitle":"كيف يبدو الألم؟","conditionsTitle":"أمراض عندي (اضغط)","onboarding":"1) اختر لغتك.  2) اضغط كيف تشعر.  3) أرِ البطاقة للطاقم.","dismiss":"حسنًا","appointmentTitle":"إظهار تاريخ ووقت زيارتي","appointmentHint":"اختر التاريخ الذي أعطاك إياه الطاقم. أره كبيرًا.","showAppointment":"إظهار التاريخ والوقت","staffQuick":"بداية سريعة للطاقم: اضغط سؤالًا فيظهر ويُنطق بلغة المريض، ثم دعه يضغط إجابة.","conditionSentence":"أمراض عندي: {value}","painQualitySentence":"نوع الألم: {quality}.","appointmentSentence":"زيارتي القادمة {when}.","temperatureTitle":"إظهار الحرارة","showTemperature":"إظهار الحرارة","shareCard":"إرسال الكلمات","startOver":"حذف كل شيء على هذا الهاتف","startOverDone":"حُذف. لم يبقَ شيء على هذا الهاتف.","emergencyStrip":"🚑 حالة طارئة؟ اضغط هنا أولًا","slowSpeech":"النطق ببطء","tempSentence":"حرارتي {n}.","whoLabels":{"me":"لي","child":"طفلي","parent":"والدي/والدتي","spouse":"زوجي/زوجتي","family":"فرد آخر من العائلة"},"whoPhrases":{"me":"هذه البطاقة لي.","child":"هذه البطاقة لطفلي.","parent":"هذه البطاقة لوالدي/والدتي.","spouse":"هذه البطاقة لزوجي/زوجتي.","family":"هذه البطاقة لفرد من عائلتي."},"painQuality":{"sharp":"حاد","dull":"خفيف مستمر","burning":"حارق","pressure":"مثل الضغط","comes_goes":"يأتي ويذهب"},"conditions":{"diabetes":"السكري","hypertension":"ارتفاع ضغط الدم","asthma":"الربو","heart_disease":"مرض القلب","kidney_disease":"مرض الكلى","epilepsy":"الصرع"},"scenarioGroups":{"family":"الأطفال ورعاية العائلة","rights":"السمع والبصر وقول نعم أو لا","urgent":"الحمل والشعور بعدم الأمان","practical":"التكاليف ومساعدة عملية","special":"الأسنان والعيون وأمور خاصة"},"scenarioPhrases":{"child_fever":"طفلي لديه حمى.","child_not_eating":"طفلي لا يأكل ولا يشرب.","child_breathing":"طفلي يتنفس بسرعة أو بصعوبة.","caregiver_talk":"أنا من العائلة وأعتني به/بها. من فضلكم تحدثوا معي أيضًا.","dementia_confused":"عنده/عندها مرض في الذاكرة (خرف) وقد يكون مرتبكًا.","help_answer":"لا يستطيع الشرح. سأساعد في الإجابة.","deaf_write":"أنا أصم/صماء. من فضلك اكتب/اكتبي الأشياء.","hard_hearing_face":"سمعي ضعيف. من فضلك انظر إليّ وتكلم بوضوح.","low_vision_large":"بصري ضعيف. من فضلك استخدم حروفًا كبيرة.","explain_risks":"من فضلك أخبرني بالجوانب الجيدة والسيئة.","consent_interpreter":"أحتاج شخصًا يترجم قبل أن أقول نعم.","no_consent":"أقول لا لهذا. من فضلك أخبرني بخيارات أخرى.","labor_contractions":"أنا ألد. عندي انقباضات.","waters_broke":"انكسر ماء الجنين.","pregnant_bleeding":"أنا حامل وأنزف.","unsafe_self":"أشعر بعدم الأمان وقد أؤذي نفسي. من فضلك ساعدني لأبقى آمنًا/آمنة.","quiet_safe":"أحتاج إلى مكان هادئ وآمن ومساعدة الآن.","pain_spreads":"الألم يمتد إلى ذراعي أو فكي.","cost_how_much":"كم سيكلف هذا؟","cannot_pay":"لا أستطيع الدفع اليوم. ما خياراتي؟","transport_home":"أحتاج مساعدة للعودة إلى المنزل / وسيلة نقل.","phone_charger":"أحتاج شحن هاتفي للاتصال بعائلتي.","dietary":"أحتاج طعامًا يناسب ديني أو حميتي.","prayer_quiet":"أحتاج مكانًا هادئًا للصلاة.","dental_treatment":"أحتاج طبيب أسنان.","eye_exam":"أحتاج فحص عينيّ.","vaccination":"أحتاج لقاحًا، أو سجل لقاحاتي.","sexual_health_private":"أحتاج مساعدة خاصة في الصحة الجنسية.","assault_private":"شخص آذاني. أحتاج مساعدة خاصة وآمنة.","alcohol_withdrawal":"أشرب الكحول كل يوم. أخشى التوقف."},"symptoms":{"eye_pain":"ألم في العين","vision_change":"نظري تغير","urination_pain":"ألم عند التبول","back_pain":"ألم في الظهر","joint_pain":"ألم في المفاصل","weakness_numbness":"ضعف أو تنميل"},"areas":{"eye":"العين","mouth":"الفم / الأسنان","neck":"الرقبة","hip":"الورك"},"needs":{"blanket":"بطانية","privacy":"خصوصية / ستارة","female_staff":"امرأة من الطاقم","charger":"شاحن هاتف"},"answers":{"sometimes":"أحيانًا","better":"يتحسن","worse":"يزداد سوءًا","left_side":"الجانب الأيسر","right_side":"الجانب الأيمن"},"emergency":{"stroke_signs":"قد تكون جلطة: وجه متدلٍّ وذراع ضعيفة وصعوبة كلام!","seizure_now":"أنا في نوبة صرع!","suicidal_help":"قد أؤذي نفسي. من فضلك حافظ على سلامتي وساعدني الآن!"},"questions":{"diabetes_bp":"هل لديك سكري أو ارتفاع ضغط الدم؟","last_medicine":"متى تناولت دواءك آخر مرة؟","pain_spread_q":"هل يمتد الألم إلى ذراعك أو فكك؟","alcohol_daily":"هل تشرب الكحول كل يوم؟","vaccines_up_to_date":"هل أخذت لقاحاتك؟","emergency_contact_q":"بمن نتصل في حالة الطوارئ؟"},"durations":{"months":"قبل أشهر"}},"fr":{"whoTitle":"Pour qui est cette carte ?","painQualityTitle":"Comment est la douleur ?","conditionsTitle":"Maladies que j’ai (touchez)","onboarding":"1) Choisissez votre langue.  2) Touchez comment vous vous sentez.  3) Montrez la carte au personnel.","dismiss":"D’accord","appointmentTitle":"Montrer ma date et heure de visite","appointmentHint":"Choisissez la date donnée par le personnel. Montrez-la en gros.","showAppointment":"Montrer date et heure","staffQuick":"Démarrage rapide personnel : touchez une question, elle s’affiche et se lit dans la langue du patient, puis laissez-le toucher une réponse.","conditionSentence":"Maladies que j’ai : {value}","painQualitySentence":"Type de douleur : {quality}.","appointmentSentence":"Ma prochaine visite est {when}.","temperatureTitle":"Montrer la fièvre","showTemperature":"Montrer la fièvre","shareCard":"Envoyer le texte","startOver":"Tout effacer sur ce téléphone","startOverDone":"Effacé. Il ne reste rien sur ce téléphone.","emergencyStrip":"🚑 Urgence ? Touchez ici d’abord","slowSpeech":"Lire lentement","tempSentence":"Ma température est {n}.","whoLabels":{"me":"Moi","child":"Mon enfant","parent":"Mon parent","spouse":"Mon conjoint","family":"Un autre proche"},"whoPhrases":{"me":"Cette carte est pour moi.","child":"Cette carte est pour mon enfant.","parent":"Cette carte est pour mon parent.","spouse":"Cette carte est pour mon conjoint.","family":"Cette carte est pour un membre de ma famille."},"painQuality":{"sharp":"vive","dull":"sourde","burning":"brûlante","pressure":"comme une pression","comes_goes":"elle va et vient"},"conditions":{"diabetes":"diabète","hypertension":"hypertension","asthma":"asthme","heart_disease":"maladie du cœur","kidney_disease":"maladie des reins","epilepsy":"épilepsie"},"scenarioGroups":{"family":"Enfant et famille","rights":"Entendre, voir et dire oui ou non","urgent":"Grossesse et sentiment d’insécurité","practical":"Coûts et aide pratique","special":"Dents, yeux et choses privées"},"scenarioPhrases":{"child_fever":"Mon enfant a de la fièvre.","child_not_eating":"Mon enfant ne mange ni ne boit.","child_breathing":"Mon enfant respire vite ou avec difficulté.","caregiver_talk":"Je suis de la famille et je m’en occupe. Parlez-moi aussi, s’il vous plaît.","dementia_confused":"Il/Elle a une maladie de la mémoire (démence) et peut être confus(e).","help_answer":"Il/Elle ne peut pas expliquer. Je vais aider à répondre.","deaf_write":"Je suis sourd(e). Écrivez les choses, s’il vous plaît.","hard_hearing_face":"J’entends mal. Regardez-moi et parlez clairement, s’il vous plaît.","low_vision_large":"Je vois mal. Utilisez de grands caractères, s’il vous plaît.","explain_risks":"Dites-moi les bons et les mauvais côtés, s’il vous plaît.","consent_interpreter":"Il me faut une personne qui traduit avant de dire oui.","no_consent":"Je dis non à ceci. Dites-moi d’autres choix, s’il vous plaît.","labor_contractions":"Je vais avoir un bébé. J’ai des contractions.","waters_broke":"J’ai perdu les eaux.","pregnant_bleeding":"Je suis enceinte et je saigne.","unsafe_self":"Je me sens en danger et je pourrais me faire du mal. Aidez-moi à rester en sécurité.","quiet_safe":"J’ai besoin d’un endroit calme et sûr et d’aide maintenant.","pain_spreads":"La douleur se propage au bras ou à la mâchoire.","cost_how_much":"Combien cela coûtera-t-il ?","cannot_pay":"Je ne peux pas payer aujourd’hui. Quelles sont mes options ?","transport_home":"J’ai besoin d’aide pour rentrer / d’un transport.","phone_charger":"Je dois charger mon téléphone pour contacter ma famille.","dietary":"Il me faut une nourriture pour ma religion ou mon régime.","prayer_quiet":"J’ai besoin d’un endroit calme pour prier.","dental_treatment":"Il me faut un dentiste.","eye_exam":"Il faut examiner mes yeux.","vaccination":"Il me faut un vaccin, ou mon carnet de vaccination.","sexual_health_private":"J’ai besoin d’une aide privée en santé sexuelle.","assault_private":"Quelqu’un m’a fait du mal. J’ai besoin d’une aide privée et sûre.","alcohol_withdrawal":"Je bois de l’alcool chaque jour. J’ai peur d’arrêter."},"symptoms":{"eye_pain":"une douleur à l’œil","vision_change":"je vois moins bien","urination_pain":"douleur quand j’urine","back_pain":"un mal de dos","joint_pain":"des douleurs articulaires","weakness_numbness":"faible ou engourdi"},"areas":{"eye":"l’œil","mouth":"la bouche / les dents","neck":"le cou","hip":"la hanche"},"needs":{"blanket":"une couverture","privacy":"de l’intimité / un rideau","female_staff":"une femme du personnel","charger":"un chargeur de téléphone"},"answers":{"sometimes":"Parfois","better":"Ça s’améliore","worse":"Ça s’aggrave","left_side":"Côté gauche","right_side":"Côté droit"},"emergency":{"stroke_signs":"Peut-être un AVC : visage tombant, bras faible, parole difficile !","seizure_now":"Je fais une crise d’épilepsie !","suicidal_help":"Je pourrais me faire du mal. Gardez-moi en sécurité et aidez-moi maintenant !"},"questions":{"diabetes_bp":"Avez-vous du diabète ou de l’hypertension ?","last_medicine":"Quand avez-vous pris votre médicament pour la dernière fois ?","pain_spread_q":"La douleur se propage-t-elle au bras ou à la mâchoire ?","alcohol_daily":"Buvez-vous de l’alcool chaque jour ?","vaccines_up_to_date":"Avez-vous reçu vos vaccins ?","emergency_contact_q":"Qui devons-nous contacter en cas d’urgence ?"},"durations":{"months":"il y a des mois"}},"vi":{"whoTitle":"Thẻ này dành cho ai?","painQualityTitle":"Cơn đau cảm thấy thế nào?","conditionsTitle":"Bệnh tôi có (chạm)","onboarding":"1) Chọn ngôn ngữ của bạn.  2) Chạm bạn cảm thấy thế nào.  3) Cho nhân viên xem thẻ.","dismiss":"Đã hiểu","appointmentTitle":"Đưa xem ngày giờ khám","appointmentHint":"Chọn ngày nhân viên đã cho bạn. Đưa xem thật lớn.","showAppointment":"Đưa xem ngày giờ","staffQuick":"Nhân viên bắt đầu nhanh: chạm một câu hỏi, câu sẽ hiển thị và đọc bằng ngôn ngữ bệnh nhân, rồi để bệnh nhân chạm câu trả lời.","conditionSentence":"Bệnh tôi có: {value}","painQualitySentence":"Kiểu đau: {quality}.","appointmentSentence":"Lần khám tới của tôi là {when}.","temperatureTitle":"Đưa xem sốt","showTemperature":"Đưa xem sốt","shareCard":"Gửi chữ","startOver":"Xóa mọi thứ trên điện thoại này","startOverDone":"Đã xóa. Không còn gì trên điện thoại này.","emergencyStrip":"🚑 Khẩn cấp? Chạm vào đây trước","slowSpeech":"Đọc chậm","tempSentence":"Nhiệt độ của tôi là {n}.","whoLabels":{"me":"Tôi","child":"Con tôi","parent":"Cha/mẹ tôi","spouse":"Vợ/chồng tôi","family":"Người thân khác"},"whoPhrases":{"me":"Thẻ này dành cho tôi.","child":"Thẻ này dành cho con tôi.","parent":"Thẻ này dành cho cha/mẹ tôi.","spouse":"Thẻ này dành cho vợ/chồng tôi.","family":"Thẻ này dành cho người thân của tôi."},"painQuality":{"sharp":"đau nhói","dull":"đau âm ỉ","burning":"đau rát","pressure":"như bị ép","comes_goes":"đau từng cơn"},"conditions":{"diabetes":"tiểu đường","hypertension":"cao huyết áp","asthma":"hen suyễn","heart_disease":"bệnh tim","kidney_disease":"bệnh thận","epilepsy":"động kinh"},"scenarioGroups":{"family":"Trẻ em và gia đình","rights":"Nghe, nhìn và nói đồng ý hay không","urgent":"Mang thai và cảm thấy không an toàn","practical":"Chi phí và hỗ trợ thực tế","special":"Răng, mắt và việc riêng"},"scenarioPhrases":{"child_fever":"Con tôi bị sốt.","child_not_eating":"Con tôi không ăn uống.","child_breathing":"Con tôi thở nhanh hoặc khó thở.","caregiver_talk":"Tôi là người nhà và chăm sóc ông/bà ấy. Xin nói chuyện với tôi nữa.","dementia_confused":"Ông/Bà ấy có bệnh về trí nhớ (sa sút trí tuệ) và có thể bị lẫn.","help_answer":"Ông/bà ấy không giải thích được. Tôi sẽ giúp trả lời.","deaf_write":"Tôi bị điếc. Xin viết ra giấy.","hard_hearing_face":"Tôi nghe kém. Xin nhìn tôi và nói rõ.","low_vision_large":"Tôi nhìn kém. Xin dùng chữ lớn.","explain_risks":"Xin nói mặt tốt và mặt xấu.","consent_interpreter":"Tôi cần người dịch trước khi nói đồng ý.","no_consent":"Tôi nói không với việc này. Xin nói lựa chọn khác.","labor_contractions":"Tôi sắp sinh. Tôi có cơn co.","waters_broke":"Tôi đã vỡ ối.","pregnant_bleeding":"Tôi đang mang thai và bị chảy máu.","unsafe_self":"Tôi cảm thấy không an toàn và có thể tự làm hại mình. Xin giúp tôi được an toàn.","quiet_safe":"Tôi cần một nơi yên tĩnh, an toàn và cần giúp ngay.","pain_spreads":"Cơn đau lan đến tay hoặc hàm.","cost_how_much":"Việc này tốn bao nhiêu tiền?","cannot_pay":"Hôm nay tôi không trả được. Tôi có lựa chọn nào?","transport_home":"Tôi cần giúp về nhà / phương tiện đi lại.","phone_charger":"Tôi cần sạc điện thoại để liên lạc gia đình.","dietary":"Tôi cần thức ăn hợp tôn giáo hoặc chế độ ăn của tôi.","prayer_quiet":"Tôi cần một nơi yên tĩnh để cầu nguyện.","dental_treatment":"Tôi cần nha sĩ.","eye_exam":"Tôi cần kiểm tra mắt.","vaccination":"Tôi cần tiêm vắc-xin, hoặc sổ tiêm của tôi.","sexual_health_private":"Tôi cần tư vấn riêng về sức khỏe tình dục.","assault_private":"Có người làm hại tôi. Tôi cần giúp đỡ riêng và an toàn.","alcohol_withdrawal":"Tôi uống rượu mỗi ngày. Tôi lo khi dừng lại."},"symptoms":{"eye_pain":"đau mắt","vision_change":"mắt nhìn kém hơn","urination_pain":"đau khi đi tiểu","back_pain":"đau lưng","joint_pain":"đau khớp","weakness_numbness":"yếu hoặc tê"},"areas":{"eye":"mắt","mouth":"miệng / răng","neck":"cổ","hip":"hông"},"needs":{"blanket":"chăn","privacy":"sự riêng tư / rèm che","female_staff":"nhân viên nữ","charger":"sạc điện thoại"},"answers":{"sometimes":"Đôi khi","better":"Đang đỡ hơn","worse":"Đang nặng hơn","left_side":"Bên trái","right_side":"Bên phải"},"emergency":{"stroke_signs":"Có thể tôi bị đột quỵ: mặt xệ, tay yếu, khó nói!","seizure_now":"Tôi đang co giật (động kinh)!","suicidal_help":"Tôi có thể tự làm hại mình. Xin giữ tôi an toàn và giúp ngay!"},"questions":{"diabetes_bp":"Bạn có tiểu đường hoặc cao huyết áp không?","last_medicine":"Lần cuối bạn uống thuốc là khi nào?","pain_spread_q":"Cơn đau có lan đến tay hoặc hàm không?","alcohol_daily":"Bạn có uống rượu mỗi ngày không?","vaccines_up_to_date":"Bạn đã tiêm vắc-xin chưa?","emergency_contact_q":"Khi khẩn cấp chúng tôi nên liên lạc với ai?"},"durations":{"months":"vài tháng trước"}}};

var EXTRA3_STR = {"en":{"moreWays":"More tools","moreWaysHint":"Extra tools. You may not need them.","typeShowTitle":"Type and show","typeShowHint":"Type in your language. Staff will read it as you wrote it. This app does not translate.","typeShowPlaceholder":"Type here in your language…","showTyped":"Show my words","typedDetail":"I wrote this in my language. Please read it, or translate it.","builderTitle":"Your sentence","builderHint":"This is made from your taps above.","redFlagTitle":"Very worried?","redFlagHint":"This does not say what is wrong. It asks staff to check you soon.","redFlagButton":"Please check me soon","redFlagPhrase":"Please check me soon. I am worried this may be serious.","interpreterTitle":"A person to translate","interpreterHint":"Save their phone number here, or show a card that asks for one.","interpreterPhone":"Translator / family phone number","callInterpreter":"Call this number","showInterpreterCard":"Show card: I need a translator","interpreterPhrase":"Please call an interpreter for {language}. I need help to talk with you.","addressTitle":"Show my address / hotel","addressHint":"Type where you are staying. Show it big to a taxi driver or ambulance crew.","addressPlaceholder":"Hotel / address…","showAddress":"Show address","addressDetail":"This is where I am staying. Please help me get there / send help here.","profileTitle":"Save my details to a file","profileHint":"Export allergies, medicines, conditions and contact details to a JSON file you control, or import one on a new phone. No account, no upload.","exportProfile":"Export profile JSON","importProfile":"Import profile JSON","profileImported":"Your details are now on this phone.","profileInvalid":"That file will not work here.","shareLink":"Copy link for family","shareLinkCopied":"Link copied. It has your card words in it. Send it only to people you trust.","shareLinkWarning":"Anyone with this link can read your card words.","deafMode":"Words only (deaf)","deafModeHint":"Buttons show words. No sound.","showTextInstead":"Show text instead","letterBoard":"Spell with letters","spellShow":"Show spelling","clearSpelling":"Clear spelling","spellDetail":"I spelled this letter by letter.","pictogramTitle":"Tap a picture","pictogramHint":"Tap a picture for what you need.","langPackTitle":"Add another language (file)","langPackHint":"Import a reviewed JSON language pack from a clinic or community group. It must contain every phrase; it is labeled unreviewed until a human checks it.","importLangPack":"Import language pack JSON","downloadLangTemplate":"Get blank file","langPackLoaded":"New language added. A person has not checked it yet.","langPackInvalid":"That file is not complete. Nothing was added.","unreviewed":"not checked yet","emergencyCallTitle":"Emergency phone number","emergencyCallHint":"Choose where you are. We show the number first. We never call for you.","country":"Country I am in now","confirmEmergency":"Show the number","callNow":"Call","verifyLocally":"Check this number where you are. Numbers can change.","langNames":{"en":"English","zh":"Chinese (Simplified)","es":"Spanish","ar":"Arabic","fr":"French","vi":"Vietnamese"},"scenarioPhrases":{"write_cost":"Please write down the cost."}},"zh":{"moreWays":"更多工具","moreWaysHint":"多出来的工具。您可能用不上。","typeShowTitle":"打字出示","typeShowHint":"用您的语言打字。医护看到的是您写的原话。这个应用不会翻译。","typeShowPlaceholder":"在这里用您的语言打字…","showTyped":"出示我打的字","typedDetail":"这是我用自己的语言写的。请阅读，或帮我翻译。","builderTitle":"您的句子","builderHint":"这是根据您上面的点选拼成的。","redFlagTitle":"很担心？","redFlagHint":"这不能说明是什么病。只是请医护尽快检查您。","redFlagButton":"请尽快检查我","redFlagPhrase":"请尽快检查我。我担心情况可能很严重。","interpreterTitle":"找人翻译","interpreterHint":"把翻译或家人的电话存在这里，或出示一张请求卡。","interpreterPhone":"翻译 / 家人电话","callInterpreter":"拨打这个号码","showInterpreterCard":"出示卡片：我需要翻译","interpreterPhrase":"请为{language}叫一位翻译人员。我需要帮助才能和您沟通。","addressTitle":"出示我的地址 / 酒店","addressHint":"写下您住的地方。大字给司机或救护人员看。","addressPlaceholder":"酒店 / 地址…","showAddress":"出示地址","addressDetail":"这是我住的地方。请帮我到那里，或派人到这里来。","profileTitle":"把我的信息存成文件","profileHint":"把过敏、用药、疾病和联系方式导出为你自己保管的 JSON 文件，或在新手机上导入。无账号、不上传。","exportProfile":"导出档案 JSON","importProfile":"导入档案 JSON","profileImported":"您的信息已到这台手机上。","profileInvalid":"这个文件在这里用不了。","shareLink":"复制链接给家人","shareLinkCopied":"链接已复制。里面有您卡片的文字。只发给您信任的人。","shareLinkWarning":"拿到这个链接的人都能看到您卡片的文字。","deafMode":"只看文字（听障）","deafModeHint":"按钮只出示文字。没有声音。","showTextInstead":"改为出示文本","letterBoard":"用字母拼写","spellShow":"出示拼写","clearSpelling":"清除拼写","spellDetail":"这是我逐个字母拼出来的。","pictogramTitle":"点图片","pictogramHint":"点一张图，表示您需要什么。","langPackTitle":"添加其他语言（文件）","langPackHint":"导入诊所或社区团体审核过的 JSON 语言包。必须包含全部短语；在人工核查前会标为未审核。","importLangPack":"导入语言包 JSON","downloadLangTemplate":"下载空白文件","langPackLoaded":"新语言已添加。还没有人检查过。","langPackInvalid":"这个文件不完整。什么都没添加。","unreviewed":"还没检查","emergencyCallTitle":"急救电话","emergencyCallHint":"选您现在在哪个国家。我们先把号码给您看。我们不会替您拨打。","country":"我现在所在的国家","confirmEmergency":"出示号码","callNow":"拨打","verifyLocally":"请在当地核对这个号码。号码可能会变。","langNames":{"en":"英语","zh":"简体中文","es":"西班牙语","ar":"阿拉伯语","fr":"法语","vi":"越南语"},"scenarioPhrases":{"write_cost":"请把费用写下来。"}},"es":{"moreWays":"Más herramientas","moreWaysHint":"Herramientas extra. Quizá no las necesites.","typeShowTitle":"Escribir y mostrar","typeShowHint":"Escribe en tu idioma. El personal lo leerá tal como lo escribiste. Esta app no traduce.","typeShowPlaceholder":"Escribe aquí en tu idioma…","showTyped":"Mostrar mis palabras","typedDetail":"Escribí esto en mi idioma. Por favor, léalo o tradúzcalo.","builderTitle":"Tu frase","builderHint":"Esto se hace con tus toques de arriba.","redFlagTitle":"¿Muy preocupado/a?","redFlagHint":"Esto no dice qué te pasa. Pide al personal que te revise pronto.","redFlagButton":"Por favor, revísenme pronto","redFlagPhrase":"Por favor, revísenme pronto. Me preocupa que sea grave.","interpreterTitle":"Una persona que traduzca","interpreterHint":"Guarda aquí su número, o muestra una tarjeta que pide una.","interpreterPhone":"Teléfono del intérprete / familia","callInterpreter":"Llamar a este número","showInterpreterCard":"Mostrar tarjeta: necesito un intérprete","interpreterPhrase":"Por favor, llamen a un intérprete de {language}. Necesito ayuda para hablar con ustedes.","addressTitle":"Mostrar mi dirección / hotel","addressHint":"Escribe dónde te alojas. Muéstralo grande al taxista o a la ambulancia.","addressPlaceholder":"Hotel / dirección…","showAddress":"Mostrar dirección","addressDetail":"Aquí es donde me alojo. Ayúdeme a llegar / envíe ayuda aquí, por favor.","profileTitle":"Guardar mis datos en un archivo","profileHint":"Exporta alergias, medicamentos, enfermedades y contacto a un JSON que controlas, o impórtalo en un teléfono nuevo. Sin cuenta ni subida.","exportProfile":"Exportar perfil JSON","importProfile":"Importar perfil JSON","profileImported":"Tus datos ya están en este teléfono.","profileInvalid":"Ese archivo no funciona aquí.","shareLink":"Copiar enlace para la familia","shareLinkCopied":"Enlace copiado. Lleva las palabras de tu tarjeta. Envíalo solo a quien confíes.","shareLinkWarning":"Quien tenga este enlace puede leer tu tarjeta.","deafMode":"Solo texto (sordo/a)","deafModeHint":"Los botones muestran texto. Sin sonido.","showTextInstead":"Mostrar texto","letterBoard":"Deletrear con letras","spellShow":"Mostrar deletreo","clearSpelling":"Borrar deletreo","spellDetail":"Deletreé esto letra por letra.","pictogramTitle":"Tocar un dibujo","pictogramHint":"Toca un dibujo para lo que necesitas.","langPackTitle":"Añadir otro idioma (archivo)","langPackHint":"Importa un paquete JSON revisado de una clínica o grupo comunitario. Debe contener todas las frases; se marca sin revisar hasta que una persona lo compruebe.","importLangPack":"Importar paquete JSON","downloadLangTemplate":"Descargar archivo en blanco","langPackLoaded":"Idioma nuevo añadido. Aún nadie lo ha revisado.","langPackInvalid":"Ese archivo no está completo. No se añadió nada.","unreviewed":"sin revisar aún","emergencyCallTitle":"Número de emergencias","emergencyCallHint":"Elige dónde estás. Primero mostramos el número. Nunca llamamos por ti.","country":"País donde estoy ahora","confirmEmergency":"Mostrar el número","callNow":"Llamar","verifyLocally":"Comprueba este número donde estás. Los números pueden cambiar.","langNames":{"en":"inglés","zh":"chino simplificado","es":"español","ar":"árabe","fr":"francés","vi":"vietnamita"},"scenarioPhrases":{"write_cost":"Escriba el costo, por favor."}},"ar":{"moreWays":"أدوات أكثر","moreWaysHint":"أدوات إضافية. قد لا تحتاجها.","typeShowTitle":"اكتب وأرِ","typeShowHint":"اكتب بلغتك. سيقرأ الطاقم ما كتبته كما هو. هذا التطبيق لا يترجم.","typeShowPlaceholder":"اكتب هنا بلغتك…","showTyped":"إظهار كلماتي","typedDetail":"كتبت هذا بلغتي. من فضلك اقرأه أو ترجمه.","builderTitle":"جملتك","builderHint":"هذا مصنوع من ضغطاتك أعلاه.","redFlagTitle":"قلق جدًا؟","redFlagHint":"هذا لا يقول ما المشكلة. إنه يطلب من الطاقم فحصك قريبًا.","redFlagButton":"من فضلك افحصني قريبًا","redFlagPhrase":"من فضلك افحصني قريبًا. أخشى أن يكون الأمر خطيرًا.","interpreterTitle":"شخص يترجم","interpreterHint":"احفظ رقم هاتفه هنا، أو أرِ بطاقة تطلب واحدًا.","interpreterPhone":"هاتف المترجم / العائلة","callInterpreter":"الاتصال بهذا الرقم","showInterpreterCard":"إظهار بطاقة: أحتاج مترجمًا","interpreterPhrase":"من فضلك اتصلوا بمترجم للغة {language}. أحتاج مساعدة للكلام معكم.","addressTitle":"إظهار عنواني / الفندق","addressHint":"اكتب أين تقيم. أره كبيرًا لسائق التاكسي أو طاقم الإسعاف.","addressPlaceholder":"الفندق / العنوان…","showAddress":"إظهار العنوان","addressDetail":"هذا مكان إقامتي. من فضلك ساعدني للوصول إليه / أرسل مساعدة إلى هنا.","profileTitle":"حفظ بياناتي في ملف","profileHint":"صدّر الحساسية والأدوية والأمراض وبيانات الاتصال إلى ملف JSON تتحكم فيه، أو استورده على هاتف جديد. بدون حساب أو رفع.","exportProfile":"تصدير الملف JSON","importProfile":"استيراد الملف JSON","profileImported":"بياناتك الآن على هذا الهاتف.","profileInvalid":"هذا الملف لا يعمل هنا.","shareLink":"نسخ رابط للعائلة","shareLinkCopied":"نُسخ الرابط. فيه كلمات بطاقتك. أرسله فقط لمن تثق بهم.","shareLinkWarning":"من معه هذا الرابط يستطيع قراءة بطاقتك.","deafMode":"كلمات فقط (أصم/صماء)","deafModeHint":"الأزرار تظهر كلمات. دون صوت.","showTextInstead":"إظهار النص بدلًا من ذلك","letterBoard":"التهجئة بالحروف","spellShow":"إظهار التهجئة","clearSpelling":"مسح التهجئة","spellDetail":"تهجيت هذا حرفًا بحرف.","pictogramTitle":"اضغط صورة","pictogramHint":"اضغط صورة لما تحتاجه.","langPackTitle":"إضافة لغة أخرى (ملف)","langPackHint":"استورد حزمة JSON مراجعة من عيادة أو مجموعة مجتمعية. يجب أن تحتوي كل العبارات؛ وتُوسم غير مراجعة حتى يفحصها إنسان.","importLangPack":"استيراد حزمة اللغة JSON","downloadLangTemplate":"تنزيل ملف فارغ","langPackLoaded":"أُضيفت لغة جديدة. لم يراجعها أحد بعد.","langPackInvalid":"هذا الملف غير كامل. لم يُضف شيء.","unreviewed":"لم يُراجع بعد","emergencyCallTitle":"رقم هاتف الطوارئ","emergencyCallHint":"اختر أين أنت. نظهر الرقم أولًا. لا نتصل عنك أبدًا.","country":"البلد الذي أنا فيه الآن","confirmEmergency":"إظهار الرقم","callNow":"اتصال","verifyLocally":"تحقق من هذا الرقم حيث أنت. الأرقام قد تتغير.","langNames":{"en":"الإنجليزية","zh":"الصينية المبسطة","es":"الإسبانية","ar":"العربية","fr":"الفرنسية","vi":"الفيتنامية"},"scenarioPhrases":{"write_cost":"من فضلك اكتب التكلفة."}},"fr":{"moreWays":"Plus d’outils","moreWaysHint":"Outils en plus. Vous n’en aurez peut-être pas besoin.","typeShowTitle":"Écrire et montrer","typeShowHint":"Écrivez dans votre langue. Le personnel lira ce que vous avez écrit. Cette appli ne traduit pas.","typeShowPlaceholder":"Écrivez ici dans votre langue…","showTyped":"Montrer mes mots","typedDetail":"J’ai écrit ceci dans ma langue. Lisez-le, ou traduisez-le, s’il vous plaît.","builderTitle":"Votre phrase","builderHint":"Ceci est fait de vos touches ci-dessus.","redFlagTitle":"Très inquiet/inquiète ?","redFlagHint":"Ceci ne dit pas ce qui ne va pas. Cela demande au personnel de vous examiner bientôt.","redFlagButton":"Examinez-moi bientôt, s’il vous plaît","redFlagPhrase":"Examinez-moi bientôt, s’il vous plaît. Je crains que ce soit grave.","interpreterTitle":"Une personne qui traduit","interpreterHint":"Gardez son numéro ici, ou montrez une carte qui en demande une.","interpreterPhone":"Téléphone de l’interprète / de la famille","callInterpreter":"Appeler ce numéro","showInterpreterCard":"Montrer la carte : il me faut un interprète","interpreterPhrase":"Appelez un interprète en {language}, s’il vous plaît. J’ai besoin d’aide pour vous parler.","addressTitle":"Montrer mon adresse / hôtel","addressHint":"Écrivez où vous logez. Montrez-le en gros au chauffeur ou à l’ambulance.","addressPlaceholder":"Hôtel / adresse…","showAddress":"Montrer l’adresse","addressDetail":"Voici où je loge. Aidez-moi à y aller / envoyez de l’aide ici, s’il vous plaît.","profileTitle":"Garder mes infos dans un fichier","profileHint":"Exportez allergies, médicaments, maladies et contact dans un JSON que vous contrôlez, ou importez-le sur un nouveau téléphone. Sans compte ni envoi.","exportProfile":"Exporter le profil JSON","importProfile":"Importer le profil JSON","profileImported":"Vos infos sont maintenant sur ce téléphone.","profileInvalid":"Ce fichier ne marche pas ici.","shareLink":"Copier le lien pour la famille","shareLinkCopied":"Lien copié. Il contient les mots de votre carte. Envoyez-le seulement aux gens de confiance.","shareLinkWarning":"Qui a ce lien peut lire votre carte.","deafMode":"Mots seulement (sourd(e))","deafModeHint":"Les boutons montrent des mots. Sans son.","showTextInstead":"Montrer le texte","letterBoard":"Épeler avec des lettres","spellShow":"Montrer l’épellation","clearSpelling":"Effacer l’épellation","spellDetail":"J’ai épelé ceci lettre par lettre.","pictogramTitle":"Toucher un dessin","pictogramHint":"Touchez un dessin pour ce qu’il vous faut.","langPackTitle":"Ajouter une autre langue (fichier)","langPackHint":"Importez un pack JSON relu d’une clinique ou d’un groupe communautaire. Il doit contenir toutes les phrases ; marqué non relu jusqu’à vérification humaine.","importLangPack":"Importer le pack JSON","downloadLangTemplate":"Télécharger un fichier vide","langPackLoaded":"Nouvelle langue ajoutée. Personne ne l’a encore vérifiée.","langPackInvalid":"Ce fichier n’est pas complet. Rien n’a été ajouté.","unreviewed":"pas encore vérifié","emergencyCallTitle":"Numéro de téléphone d’urgence","emergencyCallHint":"Choisissez où vous êtes. Nous montrons d’abord le numéro. Nous n’appelons jamais pour vous.","country":"Pays où je suis maintenant","confirmEmergency":"Montrer le numéro","callNow":"Appeler","verifyLocally":"Vérifiez ce numéro où vous êtes. Les numéros peuvent changer.","langNames":{"en":"anglais","zh":"chinois simplifié","es":"espagnol","ar":"arabe","fr":"français","vi":"vietnamien"},"scenarioPhrases":{"write_cost":"Écrivez le coût, s’il vous plaît."}},"vi":{"moreWays":"Thêm công cụ","moreWaysHint":"Công cụ thêm. Có thể bạn không cần.","typeShowTitle":"Gõ và đưa xem","typeShowHint":"Gõ bằng tiếng của bạn. Nhân viên đọc đúng như bạn viết. Ứng dụng này không dịch.","typeShowPlaceholder":"Gõ tại đây bằng ngôn ngữ của bạn…","showTyped":"Đưa lời của tôi xem","typedDetail":"Tôi viết bằng tiếng của tôi. Xin đọc, hoặc dịch giúp tôi.","builderTitle":"Câu của bạn","builderHint":"Câu này làm từ các chạm của bạn ở trên.","redFlagTitle":"Rất lo lắng?","redFlagHint":"Cái này không nói bạn bị gì. Nó xin nhân viên kiểm tra bạn sớm.","redFlagButton":"Xin kiểm tra tôi sớm","redFlagPhrase":"Xin kiểm tra tôi sớm. Tôi lo là nghiêm trọng.","interpreterTitle":"Người dịch giúp","interpreterHint":"Lưu số điện thoại của họ ở đây, hoặc đưa xem thẻ xin một người.","interpreterPhone":"Điện thoại người dịch / gia đình","callInterpreter":"Gọi số này","showInterpreterCard":"Đưa xem thẻ: tôi cần người dịch","interpreterPhrase":"Xin gọi thông dịch viên tiếng {language}. Tôi cần giúp để trao đổi.","addressTitle":"Đưa địa chỉ / khách sạn xem","addressHint":"Viết nơi bạn ở. Đưa xem thật lớn cho tài xế hoặc đội cấp cứu.","addressPlaceholder":"Khách sạn / địa chỉ…","showAddress":"Đưa địa chỉ xem","addressDetail":"Đây là nơi tôi ở. Xin giúp tôi đến đó / gửi trợ giúp đến đây.","profileTitle":"Lưu thông tin của tôi vào tệp","profileHint":"Xuất dị ứng, thuốc, bệnh và liên lạc thành JSON do bạn kiểm soát, hoặc nhập trên điện thoại mới. Không tài khoản, không tải lên.","exportProfile":"Xuất hồ sơ JSON","importProfile":"Nhập hồ sơ JSON","profileImported":"Thông tin của bạn giờ ở trên điện thoại này.","profileInvalid":"Tệp đó không dùng được ở đây.","shareLink":"Sao chép liên kết cho gia đình","shareLinkCopied":"Đã sao chép liên kết. Trong đó có chữ trên thẻ của bạn. Chỉ gửi cho người bạn tin.","shareLinkWarning":"Ai có liên kết này đều đọc được thẻ của bạn.","deafMode":"Chỉ chữ (điếc)","deafModeHint":"Nút hiện chữ. Không có tiếng.","showTextInstead":"Hiển thị chữ thay thế","letterBoard":"Đánh vần bằng chữ cái","spellShow":"Đưa phần đánh vần xem","clearSpelling":"Xóa đánh vần","spellDetail":"Tôi đánh vần từng chữ cái.","pictogramTitle":"Chạm một hình","pictogramHint":"Chạm hình cho thứ bạn cần.","langPackTitle":"Thêm ngôn ngữ khác (tệp)","langPackHint":"Nhập gói JSON đã kiểm duyệt từ phòng khám hoặc nhóm cộng đồng. Phải đủ mọi câu; được ghi chưa kiểm duyệt đến khi có người kiểm tra.","importLangPack":"Nhập gói ngôn ngữ JSON","downloadLangTemplate":"Tải tệp trống","langPackLoaded":"Đã thêm ngôn ngữ mới. Chưa ai kiểm tra nó.","langPackInvalid":"Tệp đó không đủ. Không thêm gì cả.","unreviewed":"chưa kiểm tra","emergencyCallTitle":"Số điện thoại cấp cứu","emergencyCallHint":"Chọn nơi bạn đang ở. Chúng tôi hiện số trước. Chúng tôi không bao giờ gọi thay bạn.","country":"Quốc gia tôi đang ở","confirmEmergency":"Hiện số","callNow":"Gọi","verifyLocally":"Kiểm tra số này ở nơi bạn ở. Số có thể thay đổi.","langNames":{"en":"tiếng Anh","zh":"tiếng Trung giản thể","es":"tiếng Tây Ban Nha","ar":"tiếng Ả Rập","fr":"tiếng Pháp","vi":"tiếng Việt"},"scenarioPhrases":{"write_cost":"Xin viết chi phí ra giấy."}}};

var EXTRA4_STR = {
  en: { confirmErase: "Tap again to erase" },
  zh: { confirmErase: "再点一次确认清除" },
  es: { confirmErase: "Toca otra vez para borrar" },
  ar: { confirmErase: "اضغط مرة أخرى للحذف" },
  fr: { confirmErase: "Touchez encore pour effacer" },
  vi: { confirmErase: "Chạm lần nữa để xóa" }
};
var EXTRA5_STR = {
  en: { removeLangPack: "Remove added language", langPackRemoved: "Added language removed." },
  zh: { removeLangPack: "删掉添加的语言", langPackRemoved: "添加的语言已删掉。" },
  es: { removeLangPack: "Quitar idioma añadido", langPackRemoved: "Idioma añadido quitado." },
  ar: { removeLangPack: "حذف اللغة المضافة", langPackRemoved: "حُذفت اللغة المضافة." },
  fr: { removeLangPack: "Retirer la langue ajoutée", langPackRemoved: "Langue ajoutée retirée." },
  vi: { removeLangPack: "Xóa ngôn ngữ đã thêm", langPackRemoved: "Đã xóa ngôn ngữ đã thêm." }
};
var EXTRA6_STR = {
  en: { settings: "Settings", swapLangs: "Swap", navScenario: "Pharmacy & other help",
    restoredTitle: "Continue the previous card?", restoredHint: "We found a card from before. Use it only if it is for the same person.",
    continueCard: "Use that card", startFresh: "Start new", painNotSet: "Not set",
    notesPrivacy: "Only on this phone. Never sent anywhere. You can erase it any time.",
    profileHint: "Save allergies, medicines and illnesses to a file you keep. Open it on a new phone.",
    langPackHint: "For clinics and helpers: open a language file. It must have every sentence.",
    importLangPack: "Open language file", exportProfile: "Save to a file", importProfile: "Open a saved file" },
  zh: { settings: "设置", swapLangs: "交换", navScenario: "药房和其他帮助",
    restoredTitle: "继续上一张卡片吗？", restoredHint: "找到一张之前的卡片。只有同一个人时才用它。",
    continueCard: "用那张卡", startFresh: "重新开始", painNotSet: "未设置",
    notesPrivacy: "只存在这台手机上。不会发到任何地方。随时可以删掉。",
    profileHint: "把过敏、药物和疾病存成一个您保管的文件。换手机时打开它。",
    langPackHint: "给诊所和帮忙的人用：打开一个语言文件。里面必须有每一句话。",
    importLangPack: "打开语言文件", exportProfile: "存成文件", importProfile: "打开存好的文件" },
  es: { settings: "Ajustes", swapLangs: "Intercambiar", navScenario: "Farmacia y otra ayuda",
    restoredTitle: "¿Continuar con la tarjeta anterior?", restoredHint: "Encontramos una tarjeta de antes. Úsala solo si es para la misma persona.",
    continueCard: "Usar esa tarjeta", startFresh: "Empezar de nuevo", painNotSet: "Sin marcar",
    notesPrivacy: "Solo en este teléfono. Nunca se envía. Puedes borrarlo cuando quieras.",
    profileHint: "Guarda alergias, medicinas y enfermedades en un archivo tuyo. Ábrelo en un teléfono nuevo.",
    langPackHint: "Para clínicas y ayudantes: abre un archivo de idioma. Debe tener todas las frases.",
    importLangPack: "Abrir archivo de idioma", exportProfile: "Guardar en un archivo", importProfile: "Abrir un archivo guardado" },
  ar: { settings: "الإعدادات", swapLangs: "تبديل", navScenario: "الصيدلية ومساعدة أخرى",
    restoredTitle: "هل تريد متابعة البطاقة السابقة؟", restoredHint: "وجدنا بطاقة من قبل. استخدمها فقط إن كانت للشخص نفسه.",
    continueCard: "استخدام تلك البطاقة", startFresh: "البدء من جديد", painNotSet: "غير محدد",
    notesPrivacy: "على هذا الهاتف فقط. لا يُرسل أبدًا. يمكنك حذفه في أي وقت.",
    profileHint: "احفظ الحساسية والأدوية والأمراض في ملف تحتفظ به. افتحه على هاتف جديد.",
    langPackHint: "للعيادات والمساعدين: افتح ملف لغة. يجب أن فيه كل جملة.",
    importLangPack: "فتح ملف اللغة", exportProfile: "حفظ في ملف", importProfile: "فتح ملف محفوظ" },
  fr: { settings: "Réglages", swapLangs: "Échanger", navScenario: "Pharmacie et autre aide",
    restoredTitle: "Continuer la carte précédente ?", restoredHint: "Nous avons trouvé une carte d’avant. Utilisez-la seulement si c’est pour la même personne.",
    continueCard: "Utiliser cette carte", startFresh: "Recommencer", painNotSet: "Non défini",
    notesPrivacy: "Sur ce téléphone seulement. Jamais envoyé. Vous pouvez l’effacer à tout moment.",
    profileHint: "Gardez allergies, médicaments et maladies dans un fichier à vous. Ouvrez-le sur un nouveau téléphone.",
    langPackHint: "Pour les cliniques et les aidants : ouvrez un fichier de langue. Il doit avoir chaque phrase.",
    importLangPack: "Ouvrir le fichier de langue", exportProfile: "Garder dans un fichier", importProfile: "Ouvrir un fichier gardé" },
  vi: { settings: "Cài đặt", swapLangs: "Đổi", navScenario: "Nhà thuốc và giúp đỡ khác",
    restoredTitle: "Tiếp tục thẻ trước không?", restoredHint: "Chúng tôi tìm thấy một thẻ từ trước. Chỉ dùng nếu cùng một người.",
    continueCard: "Dùng thẻ đó", startFresh: "Bắt đầu mới", painNotSet: "Chưa chọn",
    notesPrivacy: "Chỉ trên điện thoại này. Không bao giờ gửi đi. Bạn xóa lúc nào cũng được.",
    profileHint: "Lưu dị ứng, thuốc và bệnh vào tệp bạn giữ. Mở nó trên điện thoại mới.",
    langPackHint: "Cho phòng khám và người giúp: mở tệp ngôn ngữ. Phải có mọi câu.",
    importLangPack: "Mở tệp ngôn ngữ", exportProfile: "Lưu vào tệp", importProfile: "Mở tệp đã lưu" }
};
var EXTRA7_STR = {"en": {"journeyTitle": "Before, during and after your visit", "journeyHint": "Get ready. Show staff. Leave knowing the plan.", "handoverTitle": "Show ambulance crew", "handoverHint": "One screen: illnesses, allergies, medicines, blood type.", "showHandover": "Show to ambulance crew", "prepareTitle": "Get ready before you go", "prepareHint": "Make your card at home. Save it. It works with no internet.", "teachBackTitle": "Before you leave", "teachBackHint": "Tap each one after staff explain it. Then show staff.", "showTeachBack": "Show: I understand", "familyUpdate": "Copy message for family", "familyUpdateDone": "Copied. Paste it in any message app.", "downloadIcs": "Save visit date to calendar", "icsDone": "Saved. Open the file to add it.", "childInfoTitle": "Child age & weight", "childAge": "Age (e.g. 8 months / 3 years)", "childWeight": "Weight kg (e.g. 9.5)", "childSentence": "My child is {age}, weight {weight} kg.", "bloodTypeTitle": "My blood type (if known)", "bloodSentence": "My blood type is {value}.", "privacyShield": "Hide screen", "privacyBlurred": "Screen hidden. Tap to show again.", "oneHandMode": "Big buttons (one hand)", "brightnessHint": "Tip: make the screen bright. Turn the sound up.", "handoverSentence": "Please read my illnesses, allergies, medicines and blood type below.", "familyUpdateTemplate": "Message for family: I am at the clinic. {summary} I will write again when I know more.", "teachBackConfirm": "I understand: {items}. Thank you.", "scenarioGroups": {"tests": "Tests & scans", "feelings": "Feelings & support", "sensitive": "Private health", "followup": "Later visits, bills & thanks", "personas": "Babies, birth & daily life"}, "scenarioPhrases": {"mri_metal": "I have metal in my body, or a heart pacemaker. Please check before a scan.", "fasting": "I have not eaten or drunk anything since last night.", "blood_test_fear": "I am afraid of blood tests. Please be gentle and warn me first.", "need_results": "Please explain my test results slowly, in simple words.", "sample_help": "Please show me where to go, and what to do for the test.", "afraid": "I am afraid. Please stay with me and explain what will happen.", "overwhelmed": "It is too much. I need a moment. One step at a time.", "believe_pain": "Please believe my pain. It is real, even if I look calm.", "embarrassed": "I feel embarrassed. Please be gentle and keep this private.", "last_period": "My last period started about two weeks ago. I can write the date.", "contraception": "I use birth control. I can write what it is.", "sti_test": "I need a private test for infections. Please keep it secret.", "pregnancy_options": "I need private help about pregnancy options.", "unsafe_home": "I am not safe at home. Please talk to me alone, without my companion.", "telehealth_connect": "The video visit will not connect. Please help me, or call me.", "bill_itemized": "Please give me a bill with each cost listed. Explain each one.", "bill_dispute": "I do not understand this charge. Please check it with me.", "thank_staff": "Thank you for your care and patience.", "medicine_box": "I will show you the medicine box / a photo of my medicine.", "refill_early": "My medicine runs out in a few days. I need a refill before then.", "vaccine_record": "I have lost my vaccine record. Please help me check what I need.", "baby_wet": "My baby has had fewer wet diapers than usual.", "baby_feed": "My baby is not feeding well and is very sleepy.", "contractions_timing": "My contractions are every few minutes and getting stronger.", "labor_pain_options": "Please explain choices for birth pain, with a person to translate.", "birth_partner": "I want my partner / family member with me during birth.", "fear_registration": "I am afraid to give my name or address. Will this information be shared?", "no_documents": "I do not have documents with me. Can I still be seen?", "legal_aid": "Please help me find free legal or social help.", "hearing_aid": "I wear hearing aids. Please check they are in and speak facing me.", "glasses_broken": "My glasses are broken / lost. I cannot read forms.", "fell_home": "I fell at home. I live alone and I am worried about falling again.", "cant_swallow": "I cannot swallow large pills. Is there a liquid or smaller form?", "dementia_wander": "He/She may try to leave or wander. Please keep an eye on them.", "familiar_person": "A familiar person calms them. Please let me stay close."}, "questions": {"blood_type_q": "Do you know your blood type?", "metal_q": "Do you have metal in your body, or a heart pacemaker?", "fasting_q": "When did you last eat or drink?", "child_weight_q": "How old is your child and what do they weigh?", "safe_home_q": "Are you safe at home? You can answer privately.", "last_dose_q": "When did you take your last dose?"}, "teachBackItems": {"medicine": "how to take my medicine", "warning": "danger signs to come back", "followup": "my next visit", "cost": "the cost"}}, "zh": {"journeyTitle": "就诊前、就诊中、就诊后", "journeyHint": "先准备好。给医护看。离开时听懂安排。", "handoverTitle": "给救护人员看", "handoverHint": "一屏看清：疾病、过敏、药物、血型。", "showHandover": "给救护人员看", "prepareTitle": "出发前准备好", "prepareHint": "在家先做好卡片。存下来。没网络也能用。", "teachBackTitle": "离开之前", "teachBackHint": "医护讲完一项，再点一项。然后给医护看。", "showTeachBack": "出示：我听懂了", "familyUpdate": "复制给家人的消息", "familyUpdateDone": "已复制。可以粘贴到任何聊天应用。", "downloadIcs": "把就诊日期存到日历", "icsDone": "已保存。打开文件即可添加。", "childInfoTitle": "孩子年龄与体重", "childAge": "年龄（例如 8个月 / 3岁）", "childWeight": "体重 kg（例如 9.5）", "childSentence": "我的孩子{age}，体重{weight}公斤。", "bloodTypeTitle": "我的血型（如知道）", "bloodSentence": "我的血型是{value}。", "privacyShield": "遮住屏幕", "privacyBlurred": "屏幕已遮住。点按恢复显示。", "oneHandMode": "大按钮（单手）", "brightnessHint": "小提示：把屏幕调亮。把声音调大。", "handoverSentence": "请看下面我的疾病、过敏、药物和血型。", "familyUpdateTemplate": "给家人的消息：我在诊所。{summary}有新消息我再写。", "teachBackConfirm": "我听懂了：{items}。谢谢。", "scenarioGroups": {"tests": "检查与扫描", "feelings": "情绪与支持", "sensitive": "私密健康", "followup": "以后就诊、账单和感谢", "personas": "宝宝、分娩和日常生活"}, "scenarioPhrases": {"mri_metal": "我体内有金属，或有心脏起搏器。扫描前请先确认。", "fasting": "我从昨晚起就没有吃喝任何东西。", "blood_test_fear": "我害怕抽血。请轻一点，并先提醒我。", "need_results": "请用简单的话慢慢解释我的检查结果。", "sample_help": "请告诉我去哪里、检查要怎么做。", "afraid": "我很害怕。请陪着我，并解释接下来会发生什么。", "overwhelmed": "太多了。我需要缓一缓。一次只做一步。", "believe_pain": "请相信我的疼痛。即使我看起来平静，它也是真的。", "embarrassed": "我觉得很不好意思。请温和一点，并为我保密。", "last_period": "我上次月经大约两周前开始。我可以把日期写下来。", "contraception": "我有避孕措施。我可以写下来是什么。", "sti_test": "我需要私下做感染检测。请保密。", "pregnancy_options": "我需要私下咨询怀孕方面的选择。", "unsafe_home": "我在家里不安全。请单独和我谈，不要让陪同的人在场。", "telehealth_connect": "视频就诊连不上。请帮我，或给我打电话。", "bill_itemized": "请给我一张列明每笔费用的账单。逐项解释。", "bill_dispute": "我不理解这笔收费。请和我一起核对。", "thank_staff": "谢谢您的照顾和耐心。", "medicine_box": "我给您看药盒/我的药物照片。", "refill_early": "我的药几天后就吃完了。我需要在此之前续药。", "vaccine_record": "我的疫苗记录丢了。请帮我确认我需要什么。", "baby_wet": "我的宝宝尿布湿的次数比平时少。", "baby_feed": "我的宝宝吃奶不好，而且非常嗜睡。", "contractions_timing": "我的宫缩每隔几分钟一次，而且越来越强。", "labor_pain_options": "请在翻译帮助下，解释生孩子止痛的选择。", "birth_partner": "我希望伴侣/家人陪我分娩。", "fear_registration": "我害怕提供姓名或地址。这些信息会被分享出去吗？", "no_documents": "我没带证件。我还能就诊吗？", "legal_aid": "请帮我找免费的法律或社会帮助。", "hearing_aid": "我戴助听器。请确认已戴好，并面对我说话。", "glasses_broken": "我的眼镜坏了/丢了。我看不清表格。", "fell_home": "我在家里摔倒了。我独居，担心再摔。", "cant_swallow": "我吞不下大药片。有液体或小一点的剂型吗？", "dementia_wander": "他/她可能会想离开或走失。请帮忙留意。", "familiar_person": "熟悉的人能让他/她平静。请让我陪在旁边。"}, "questions": {"blood_type_q": "您知道自己的血型吗？", "metal_q": "您体内有金属，或有心脏起搏器吗？", "fasting_q": "您上次吃喝是什么时候？", "child_weight_q": "您的孩子多大了，体重多少？", "safe_home_q": "您在家里安全吗？您可以私下回答。", "last_dose_q": "您上次服药是什么时候？"}, "teachBackItems": {"medicine": "如何服药", "warning": "需要回来的危险信号", "followup": "我下次就诊", "cost": "费用"}}, "es": {"journeyTitle": "Antes, durante y después de tu visita", "journeyHint": "Prepárate. Muestra al personal. Sal sabiendo el plan.", "handoverTitle": "Mostrar a la ambulancia", "handoverHint": "Una pantalla: enfermedades, alergias, medicinas, grupo sanguíneo.", "showHandover": "Mostrar a la ambulancia", "prepareTitle": "Prepárate antes de ir", "prepareHint": "Haz tu tarjeta en casa. Guárdala. Funciona sin internet.", "teachBackTitle": "Antes de irte", "teachBackHint": "Toca cada punto cuando el personal lo explique. Luego muéstralo.", "showTeachBack": "Mostrar: lo entiendo", "familyUpdate": "Copiar mensaje para la familia", "familyUpdateDone": "Copiado. Pégalo en cualquier app de mensajes.", "downloadIcs": "Guardar la visita en el calendario", "icsDone": "Guardado. Abre el archivo para añadirlo.", "childInfoTitle": "Edad y peso del niño/a", "childAge": "Edad (p. ej., 8 meses / 3 años)", "childWeight": "Peso kg (p. ej., 9,5)", "childSentence": "Mi hijo/a tiene {age}, peso {weight} kg.", "bloodTypeTitle": "Mi grupo sanguíneo (si lo sé)", "bloodSentence": "Mi grupo sanguíneo es {value}.", "privacyShield": "Ocultar pantalla", "privacyBlurred": "Pantalla oculta. Toca para mostrarla.", "oneHandMode": "Botones grandes (una mano)", "brightnessHint": "Consejo: sube el brillo de la pantalla. Sube el sonido.", "handoverSentence": "Por favor, lea abajo mis enfermedades, alergias, medicinas y grupo sanguíneo.", "familyUpdateTemplate": "Mensaje para la familia: estoy en la clínica. {summary} Escribiré cuando sepa más.", "teachBackConfirm": "Entiendo: {items}. Gracias.", "scenarioGroups": {"tests": "Pruebas y escáneres", "feelings": "Sentimientos y apoyo", "sensitive": "Salud privada", "followup": "Visitas futuras, facturas y gracias", "personas": "Bebés, parto y vida diaria"}, "scenarioPhrases": {"mri_metal": "Tengo metal en el cuerpo, o un marcapasos. Compruébenlo antes de un escáner.", "fasting": "No he comido ni bebido nada desde anoche.", "blood_test_fear": "Me dan miedo los análisis de sangre. Sea suave y avíseme antes, por favor.", "need_results": "Explíqueme los resultados de mis pruebas despacio, con palabras sencillas.", "sample_help": "Por favor, muéstrenme dónde ir y qué hacer para la prueba.", "afraid": "Tengo miedo. Quédese conmigo y explíqueme qué va a pasar, por favor.", "overwhelmed": "Es demasiado. Necesito un momento. Un paso cada vez.", "believe_pain": "Créame, por favor: mi dolor es real aunque parezca tranquilo/a.", "embarrassed": "Me siento avergonzado/a. Sea amable y manténgalo en privado, por favor.", "last_period": "Mi última regla empezó hace unas dos semanas. Puedo escribir la fecha.", "contraception": "Uso anticonceptivos. Puedo escribir cuáles.", "sti_test": "Necesito una prueba privada de infecciones. Guárdenlo en secreto.", "pregnancy_options": "Necesito ayuda privada sobre opciones de embarazo.", "unsafe_home": "No estoy seguro/a en casa. Hable conmigo a solas, sin mi acompañante, por favor.", "telehealth_connect": "La visita por video no conecta. Ayúdenme o llámenme.", "bill_itemized": "Por favor, denme una factura con cada coste. Expliquen cada uno.", "bill_dispute": "No entiendo este cargo. Revíselo conmigo, por favor.", "thank_staff": "Gracias por su atención y paciencia.", "medicine_box": "Le mostraré la caja / una foto de mi medicina.", "refill_early": "Mi medicina se acaba en unos días. Necesito reponerlo antes.", "vaccine_record": "He perdido mi registro de vacunas. Ayúdeme a comprobar qué necesito, por favor.", "baby_wet": "Mi bebé ha mojado menos pañales de lo habitual.", "baby_feed": "Mi bebé no se alimenta bien y está muy somnoliento.", "contractions_timing": "Mis contracciones son cada pocos minutos y cada vez más fuertes.", "labor_pain_options": "Por favor, expliquen opciones para el dolor del parto, con una persona que traduzca.", "birth_partner": "Quiero que mi pareja / familiar esté conmigo durante el parto.", "fear_registration": "Me da miedo dar mi nombre o dirección. ¿Se compartirá esta información?", "no_documents": "No llevo documentos. ¿Aun así pueden atenderme?", "legal_aid": "Por favor, ayúdenme a encontrar ayuda legal o social gratis.", "hearing_aid": "Uso audífonos. Compruebe que los llevo puestos y hábleme de frente, por favor.", "glasses_broken": "Mis gafas están rotas / perdidas. No puedo leer formularios.", "fell_home": "Me caí en casa. Vivo solo/a y me preocupa volver a caerme.", "cant_swallow": "No puedo tragar pastillas grandes. ¿Hay forma líquida o más pequeña?", "dementia_wander": "Puede intentar irse o deambular. Vigílenlo/a, por favor.", "familiar_person": "Una persona familiar lo/la calma. Déjenme quedarme cerca, por favor."}, "questions": {"blood_type_q": "¿Conoce su grupo sanguíneo?", "metal_q": "¿Tiene metal en el cuerpo, o un marcapasos?", "fasting_q": "¿Cuándo comió o bebió por última vez?", "child_weight_q": "¿Qué edad tiene su hijo/a y cuánto pesa?", "safe_home_q": "¿Está seguro/a en casa? Puede responder en privado.", "last_dose_q": "¿Cuándo tomó su última dosis?"}, "teachBackItems": {"medicine": "cómo tomar mi medicina", "warning": "señales de peligro para volver", "followup": "mi próxima visita", "cost": "el coste"}}, "ar": {"journeyTitle": "قبل زيارتك وأثناءها وبعدها", "journeyHint": "استعد. أرِ الطاقم. غادر وأنت تعرف الخطة.", "handoverTitle": "إظهار لطاقم الإسعاف", "handoverHint": "شاشة واحدة: الأمراض والحساسية والأدوية وفصيلة الدم.", "showHandover": "إظهار لطاقم الإسعاف", "prepareTitle": "استعد قبل الذهاب", "prepareHint": "اصنع بطاقتك في المنزل. احفظها. تعمل دون إنترنت.", "teachBackTitle": "قبل أن تغادر", "teachBackHint": "اضغط كل بند بعد أن يشرحه الطاقم. ثم أرِ الطاقم.", "showTeachBack": "إظهار: أنا أفهم", "familyUpdate": "نسخ رسالة للعائلة", "familyUpdateDone": "نُسخ. الصقه في أي تطبيق رسائل.", "downloadIcs": "حفظ تاريخ الزيارة في التقويم", "icsDone": "حُفظ. افتح الملف لإضافته.", "childInfoTitle": "عمر الطفل ووزنه", "childAge": "العمر (مثلًا 8 أشهر / 3 سنوات)", "childWeight": "الوزن كغ (مثلًا 9.5)", "childSentence": "طفلي عمره {age}، ووزنه {weight} كغ.", "bloodTypeTitle": "فصيلة دمي (إن عرفتها)", "bloodSentence": "فصيلة دمي {value}.", "privacyShield": "إخفاء الشاشة", "privacyBlurred": "الشاشة مخفية. اضغط للإظهار.", "oneHandMode": "أزرار كبيرة (يد واحدة)", "brightnessHint": "نصيحة: اجعل الشاشة ساطعة. ارفع الصوت.", "handoverSentence": "من فضلك اقرأ أدناه أمراضي وحساسيتي وأدويتي وفصيلة دمي.", "familyUpdateTemplate": "رسالة للعائلة: أنا في العيادة. {summary} سأكتب مجددًا عندما أعرف أكثر.", "teachBackConfirm": "أفهم: {items}. شكرًا.", "scenarioGroups": {"tests": "الفحوصات والتصوير", "feelings": "المشاعر والدعم", "sensitive": "صحة خاصة", "followup": "زيارات لاحقة وفواتير وشكر", "personas": "الأطفال والولادة والحياة اليومية"}, "scenarioPhrases": {"mri_metal": "يوجد معدن في جسمي، أو منظم ضربات قلب. تحققوا قبل أي فحص تصويري.", "fasting": "لم آكل أو أشرب شيئًا منذ الليلة الماضية.", "blood_test_fear": "أخاف من فحوص الدم. من فضلك كن لطيفًا وحذّرني أولًا.", "need_results": "من فضلك اشرح نتائج فحوصاتي ببطء وبكلمات بسيطة.", "sample_help": "من فضلك أروني أين أذهب وماذا أفعل للفحص.", "afraid": "أنا خائف/خائفة. من فضلك ابقَ/ابقي معي واشرح/اشرحي ما سيحدث.", "overwhelmed": "هذا كثير جدًا. أحتاج لحظة. خطوة واحدة في كل مرة.", "believe_pain": "من فضلك صدّق ألمي. إنه حقيقي حتى لو بدوت هادئًا/هادئة.", "embarrassed": "أشعر بالإحراج. من فضلك كن لطيفًا وحافظ على الخصوصية.", "last_period": "بدأت آخر دورة شهرية لي قبل أسبوعين تقريبًا. يمكنني كتابة التاريخ.", "contraception": "أستخدم وسيلة منع حمل. يمكنني كتابة ما هي.", "sti_test": "أحتاج فحصًا خاصًا للعدوى. احفظوه سرًا.", "pregnancy_options": "أحتاج إلى مساعدة خاصة بشأن خيارات الحمل.", "unsafe_home": "لست آمنًا/آمنة في المنزل. من فضلك تحدث/تحدثي معي وحدي، دون مرافقي.", "telehealth_connect": "زيارة الفيديو لا تتصل. ساعدوني أو اتصلوا بي.", "bill_itemized": "من فضلك أعطوني فاتورة بكل مبلغ. اشرحوا كل واحد.", "bill_dispute": "لا أفهم هذا المبلغ. من فضلك تحقق منه معي.", "thank_staff": "شكرًا لكم على رعايتكم وصبركم.", "medicine_box": "سأريكم علبة الدواء / صورة لدوائي.", "refill_early": "دوائي سينفد خلال أيام. أحتاج إلى تجديده قبل ذلك.", "vaccine_record": "فقدت سجل لقاحاتي. من فضلك ساعدني في التحقق مما أحتاجه.", "baby_wet": "عدد الحفاضات المبللة لطفلي أقل من المعتاد.", "baby_feed": "طفلي لا يرضع جيدًا ويشعر بالنعاس الشديد.", "contractions_timing": "انقباضاتي كل بضع دقائق وتزداد قوة.", "labor_pain_options": "من فضلك اشرحوا خيارات ألم الولادة، مع شخص يترجم.", "birth_partner": "أريد أن يكون شريكي / أحد أفراد عائلتي معي أثناء الولادة.", "fear_registration": "أخاف من إعطاء اسمي أو عنواني. هل ستتم مشاركة هذه المعلومات؟", "no_documents": "ليس معي أوراق ثبوتية. هل يمكن فحصي رغم ذلك؟", "legal_aid": "من فضلك ساعدوني في العثور على مساعدة قانونية أو اجتماعية مجانية.", "hearing_aid": "أستخدم سماعات أذن. من فضلك تأكد من أنها في مكانها وتحدث مواجهًا لي.", "glasses_broken": "نظارتي مكسورة / ضائعة. لا أستطيع قراءة النماذج.", "fell_home": "سقطت في المنزل. أعيش وحدي وأخشى السقوط مرة أخرى.", "cant_swallow": "لا أستطيع بلع الحبوب الكبيرة. هل يوجد شكل سائل أو أصغر؟", "dementia_wander": "قد يحاول المغادرة أو التجول. من فضلك راقبوه.", "familiar_person": "وجود شخص مألوف يهدئه/يهدئها. من فضلك دعوني أبقى قريبًا."}, "questions": {"blood_type_q": "هل تعرف فصيلة دمك؟", "metal_q": "هل يوجد معدن في جسمك، أو منظم ضربات قلب؟", "fasting_q": "متى أكلت أو شربت آخر مرة؟", "child_weight_q": "كم عمر طفلك وكم وزنه؟", "safe_home_q": "هل أنت آمن في المنزل؟ يمكنك الإجابة بسرية.", "last_dose_q": "متى تناولت آخر جرعة؟"}, "teachBackItems": {"medicine": "كيفية تناول دوائي", "warning": "علامات خطر للعودة", "followup": "زيارتي القادمة", "cost": "التكلفة"}}, "fr": {"journeyTitle": "Avant, pendant et après votre visite", "journeyHint": "Préparez-vous. Montrez au personnel. Partez en sachant le plan.", "handoverTitle": "Montrer à l’ambulance", "handoverHint": "Un écran : maladies, allergies, médicaments, groupe sanguin.", "showHandover": "Montrer à l’ambulance", "prepareTitle": "Préparez-vous avant de partir", "prepareHint": "Faites votre carte à la maison. Gardez-la. Elle marche sans internet.", "teachBackTitle": "Avant de partir", "teachBackHint": "Touchez chaque point quand le personnel l’explique. Puis montrez-le.", "showTeachBack": "Montrer : je comprends", "familyUpdate": "Copier le message pour la famille", "familyUpdateDone": "Copié. Collez-le dans n’importe quelle messagerie.", "downloadIcs": "Garder la visite dans le calendrier", "icsDone": "Gardé. Ouvrez le fichier pour l’ajouter.", "childInfoTitle": "Âge et poids de l’enfant", "childAge": "Âge (ex. 8 mois / 3 ans)", "childWeight": "Poids kg (ex. 9,5)", "childSentence": "Mon enfant a {age}, poids {weight} kg.", "bloodTypeTitle": "Mon groupe sanguin (si je le connais)", "bloodSentence": "Mon groupe sanguin est {value}.", "privacyShield": "Cacher l’écran", "privacyBlurred": "Écran masqué. Touchez pour afficher.", "oneHandMode": "Gros boutons (une main)", "brightnessHint": "Astuce : rendez l’écran lumineux. Montez le son.", "handoverSentence": "Lisez ci-dessous mes maladies, allergies, médicaments et groupe sanguin, s’il vous plaît.", "familyUpdateTemplate": "Message pour la famille : je suis à la clinique. {summary} Je réécrirai quand j’en saurai plus.", "teachBackConfirm": "Je comprends : {items}. Merci.", "scenarioGroups": {"tests": "Examens et imagerie", "feelings": "Émotions et soutien", "sensitive": "Santé privée", "followup": "Suivi, factures et merci", "personas": "Bébés, naissance, quotidien"}, "scenarioPhrases": {"mri_metal": "J’ai du métal dans le corps, ou un pacemaker. Vérifiez avant un scanner.", "fasting": "Je n’ai rien mangé ni bu depuis hier soir.", "blood_test_fear": "J’ai peur des prises de sang. Soyez doux et prévenez-moi d’abord.", "need_results": "Expliquez-moi lentement les résultats de mes examens, avec des mots simples.", "sample_help": "Montrez-moi où aller et quoi faire pour l’examen, s’il vous plaît.", "afraid": "J’ai peur. Restez avec moi et expliquez-moi ce qui va se passer.", "overwhelmed": "C’est trop. J’ai besoin d’un moment. Une étape à la fois.", "believe_pain": "Croyez-moi, s’il vous plaît : ma douleur est réelle, même si je semble calme.", "embarrassed": "Je me sens gêné(e). Soyez bienveillant et gardez cela privé.", "last_period": "Mes dernières règles ont commencé il y a environ deux semaines. Je peux écrire la date.", "contraception": "J’utilise une contraception. Je peux écrire laquelle.", "sti_test": "J’ai besoin d’un test privé pour des infections. Gardez le secret.", "pregnancy_options": "J’ai besoin d’une aide privée concernant les options de grossesse.", "unsafe_home": "Je ne suis pas en sécurité à la maison. Parlez-moi seul(e), sans mon accompagnant.", "telehealth_connect": "La visite vidéo ne se connecte pas. Aidez-moi ou appelez-moi.", "bill_itemized": "Donnez-moi une facture avec chaque coût. Expliquez chacun, s’il vous plaît.", "bill_dispute": "Je ne comprends pas ces frais. Vérifiez-les avec moi, s’il vous plaît.", "thank_staff": "Merci pour vos soins et votre patience.", "medicine_box": "Je vais vous montrer la boîte / une photo de mon médicament.", "refill_early": "Mon médicament se termine dans quelques jours. Il me faut un renouvellement avant.", "vaccine_record": "J’ai perdu mon carnet de vaccination. Aidez-moi à vérifier ce qu’il me faut.", "baby_wet": "Mon bébé a eu moins de couches mouillées que d’habitude.", "baby_feed": "Mon bébé tète mal et est très somnolent.", "contractions_timing": "Mes contractions reviennent toutes les quelques minutes et sont de plus en plus fortes.", "labor_pain_options": "Expliquez les choix pour la douleur de l’accouchement, avec une personne qui traduit.", "birth_partner": "Je veux que mon partenaire / un membre de ma famille soit avec moi pendant l’accouchement.", "fear_registration": "J’ai peur de donner mon nom ou mon adresse. Ces informations seront-elles partagées ?", "no_documents": "Je n’ai pas de documents sur moi. Puis-je quand même être vu(e) ?", "legal_aid": "Aidez-moi à trouver une aide juridique ou sociale gratuite.", "hearing_aid": "Je porte des appareils auditifs. Vérifiez qu’ils sont en place et parlez-moi en face.", "glasses_broken": "Mes lunettes sont cassées / perdues. Je ne peux pas lire les formulaires.", "fell_home": "Je suis tombé(e) à la maison. Je vis seul(e) et je crains de retomber.", "cant_swallow": "Je ne peux pas avaler de gros comprimés. Existe-t-il une forme liquide ou plus petite ?", "dementia_wander": "Il/Elle peut essayer de partir ou d’errer. Gardez un œil sur lui/elle.", "familiar_person": "Une personne familière le/la calme. Laissez-moi rester près de lui/elle."}, "questions": {"blood_type_q": "Connaissez-vous votre groupe sanguin ?", "metal_q": "Avez-vous du métal dans le corps, ou un pacemaker ?", "fasting_q": "Quand avez-vous mangé ou bu pour la dernière fois ?", "child_weight_q": "Quel âge a votre enfant et combien pèse-t-il ?", "safe_home_q": "Êtes-vous en sécurité à la maison ? Vous pouvez répondre en privé.", "last_dose_q": "Quand avez-vous pris votre dernière dose ?"}, "teachBackItems": {"medicine": "comment prendre mon médicament", "warning": "signes de danger pour revenir", "followup": "ma prochaine visite", "cost": "le coût"}}, "vi": {"journeyTitle": "Trước, trong và sau lần khám", "journeyHint": "Chuẩn bị. Cho nhân viên xem. Ra về khi biết kế hoạch.", "handoverTitle": "Cho đội cấp cứu xem", "handoverHint": "Một màn hình: bệnh, dị ứng, thuốc, nhóm máu.", "showHandover": "Cho đội cấp cứu xem", "prepareTitle": "Chuẩn bị trước khi đi", "prepareHint": "Làm thẻ ở nhà. Lưu nó. Dùng được khi không có mạng.", "teachBackTitle": "Trước khi bạn về", "teachBackHint": "Chạm mỗi mục sau khi nhân viên giải thích. Rồi cho nhân viên xem.", "showTeachBack": "Đưa xem: tôi hiểu", "familyUpdate": "Sao chép tin nhắn cho gia đình", "familyUpdateDone": "Đã sao chép. Dán vào ứng dụng nhắn tin nào cũng được.", "downloadIcs": "Lưu ngày khám vào lịch", "icsDone": "Đã lưu. Mở tệp để thêm vào.", "childInfoTitle": "Tuổi và cân nặng của bé", "childAge": "Tuổi (ví dụ 8 tháng / 3 tuổi)", "childWeight": "Cân nặng kg (ví dụ 9,5)", "childSentence": "Con tôi {age}, nặng {weight} kg.", "bloodTypeTitle": "Nhóm máu của tôi (nếu biết)", "bloodSentence": "Nhóm máu của tôi là {value}.", "privacyShield": "Ẩn màn hình", "privacyBlurred": "Màn hình đã ẩn. Chạm để hiện lại.", "oneHandMode": "Nút lớn (một tay)", "brightnessHint": "Mẹo: tăng độ sáng màn hình. Tăng âm lượng.", "handoverSentence": "Xin đọc bệnh, dị ứng, thuốc và nhóm máu của tôi bên dưới.", "familyUpdateTemplate": "Tin cho gia đình: Tôi đang ở phòng khám. {summary} Tôi sẽ viết nữa khi biết thêm.", "teachBackConfirm": "Tôi hiểu: {items}. Cảm ơn.", "scenarioGroups": {"tests": "Xét nghiệm & chụp chiếu", "feelings": "Cảm xúc & hỗ trợ", "sensitive": "Sức khỏe riêng tư", "followup": "Khám sau, hóa đơn và cảm ơn", "personas": "Em bé, sinh nở và đời sống"}, "scenarioPhrases": {"mri_metal": "Trong người tôi có kim loại, hoặc máy tạo nhịp tim. Xin kiểm tra trước khi chụp chiếu.", "fasting": "Tôi chưa ăn uống gì từ tối qua.", "blood_test_fear": "Tôi sợ xét nghiệm máu. Xin nhẹ nhàng và báo trước cho tôi.", "need_results": "Xin giải thích chậm rãi kết quả xét nghiệm của tôi bằng lời đơn giản.", "sample_help": "Xin chỉ cho tôi đi đâu và làm gì cho xét nghiệm.", "afraid": "Tôi đang sợ. Xin ở bên tôi và giải thích điều sắp xảy ra.", "overwhelmed": "Nhiều quá. Tôi cần một lúc. Từng bước một.", "believe_pain": "Xin hãy tin cơn đau của tôi. Nó là thật, dù tôi trông bình tĩnh.", "embarrassed": "Tôi cảm thấy ngại. Xin nhẹ nhàng và giữ riêng tư cho tôi.", "last_period": "Kỳ kinh cuối của tôi bắt đầu khoảng hai tuần trước. Tôi có thể viết ngày ra.", "contraception": "Tôi dùng biện pháp tránh thai. Tôi viết ra được là gì.", "sti_test": "Tôi cần xét nghiệm nhiễm trùng riêng tư. Xin giữ bí mật.", "pregnancy_options": "Tôi cần tư vấn riêng về các lựa chọn khi mang thai.", "unsafe_home": "Tôi không an toàn ở nhà. Xin nói chuyện riêng với tôi, không có người đi cùng.", "telehealth_connect": "Khám qua video không kết nối được. Xin giúp tôi, hoặc gọi cho tôi.", "bill_itemized": "Xin cho tôi hóa đơn liệt kê từng khoản. Giải thích từng khoản.", "bill_dispute": "Tôi không hiểu khoản phí này. Xin kiểm tra cùng tôi.", "thank_staff": "Cảm ơn sự chăm sóc và kiên nhẫn.", "medicine_box": "Tôi sẽ đưa hộp thuốc / ảnh thuốc của tôi.", "refill_early": "Thuốc của tôi sắp hết trong vài ngày. Tôi cần cấp lại trước đó.", "vaccine_record": "Tôi đã mất sổ tiêm chủng. Xin giúp tôi kiểm tra tôi cần gì.", "baby_wet": "Bé của tôi đi tiểu ít hơn bình thường.", "baby_feed": "Bé của tôi bú kém và rất buồn ngủ.", "contractions_timing": "Cơn co của tôi vài phút một lần và ngày càng mạnh.", "labor_pain_options": "Xin giải thích lựa chọn giảm đau khi sinh, có người dịch giúp.", "birth_partner": "Tôi muốn bạn đời / người thân ở bên khi sinh.", "fear_registration": "Tôi sợ cung cấp tên hoặc địa chỉ. Thông tin này có bị chia sẻ không?", "no_documents": "Tôi không mang giấy tờ. Tôi vẫn được khám chứ?", "legal_aid": "Xin giúp tôi tìm hỗ trợ pháp lý hoặc xã hội miễn phí.", "hearing_aid": "Tôi đeo máy trợ thính. Xin kiểm tra đã đeo và nói đối diện tôi.", "glasses_broken": "Kính của tôi bị hỏng / mất. Tôi không đọc được biểu mẫu.", "fell_home": "Tôi đã ngã ở nhà. Tôi sống một mình và lo sẽ ngã nữa.", "cant_swallow": "Tôi không nuốt được viên thuốc lớn. Có dạng lỏng hoặc nhỏ hơn không?", "dementia_wander": "Ông/Bà ấy có thể cố bỏ đi hoặc đi lang thang. Xin để mắt trông chừng.", "familiar_person": "Người quen giúp ông/bà ấy bình tĩnh. Xin cho tôi ở gần."}, "questions": {"blood_type_q": "Bạn có biết nhóm máu của mình không?", "metal_q": "Trong người bạn có kim loại, hoặc máy tạo nhịp tim không?", "fasting_q": "Lần cuối bạn ăn hoặc uống là khi nào?", "child_weight_q": "Con bạn mấy tuổi và nặng bao nhiêu?", "safe_home_q": "Bạn có an toàn ở nhà không? Bạn có thể trả lời riêng.", "last_dose_q": "Bạn uống liều cuối khi nào?"}, "teachBackItems": {"medicine": "cách uống thuốc", "warning": "dấu hiệu nguy hiểm cần quay lại", "followup": "lần khám tới của tôi", "cost": "chi phí"}}};
/* Fold labels for progressive disclosure (plain words). */
var EXTRA8_STR = {"en": {"moreDetail": "Add more — where, pain, what I need", "cardMoreActions": "More things to do with this card", "savedAndWallet": "Saved cards & small paper card", "showDateTemp": "Show visit date or fever number"}, "zh": {"moreDetail": "再多写一点 — 部位、疼痛、我需要什么", "cardMoreActions": "这张卡还能做的事", "savedAndWallet": "存的卡片和小纸卡", "showDateTemp": "出示就诊日期或体温"}, "es": {"moreDetail": "Añadir más: dónde, dolor, qué necesito", "cardMoreActions": "Más cosas con esta tarjeta", "savedAndWallet": "Tarjetas guardadas y tarjeta pequeña", "showDateTemp": "Mostrar fecha de visita o fiebre"}, "ar": {"moreDetail": "إضافة المزيد — أين، الألم، ما أحتاجه", "cardMoreActions": "أشياء أخرى بهذه البطاقة", "savedAndWallet": "البطاقات المحفوظة والبطاقة الصغيرة", "showDateTemp": "إظهار تاريخ الزيارة أو الحرارة"}, "fr": {"moreDetail": "Ajouter plus : où, douleur, ce qu’il me faut", "cardMoreActions": "Autres choses avec cette carte", "savedAndWallet": "Cartes gardées et petite carte", "showDateTemp": "Montrer la date de visite ou la fièvre"}, "vi": {"moreDetail": "Thêm nữa — ở đâu, đau, tôi cần gì", "cardMoreActions": "Việc khác với thẻ này", "savedAndWallet": "Thẻ đã lưu và thẻ giấy nhỏ", "showDateTemp": "Đưa xem ngày khám hoặc sốt"}};

/* Elderly + low-literacy round: first-screen trust, big paths, handoff. */
var EXTRA9_STR = {
  en: { welcomeTitle:"You can do this.", trustLine:"Free. No sign-up. Nothing is sent.",
    stepLang:"Tap your language", stepTap:"Tap a picture", stepShow:"Show the phone",
    easyMode:"Big words + big buttons", moreFeelings:"More feelings", moreAnswers:"More answers",
    undo:"Undo", startAgain:"Start again", savedOnPhone:"Saved on this phone ✓",
    givePhone:"Give phone to staff", handoffTitle:"For staff: tap an answer",
    holdToExit:"Hold to exit", listenAgain:"Listen again" },
  zh: { welcomeTitle:"您能做到。", trustLine:"免费。不用注册。不会发送任何内容。",
    stepLang:"点您的语言", stepTap:"点一张图片", stepShow:"把手机给医护看",
    easyMode:"大字 + 大按钮", moreFeelings:"更多不舒服", moreAnswers:"更多回答",
    undo:"撤销", startAgain:"重新开始", savedOnPhone:"已保存在这台手机 ✓",
    givePhone:"把手机给医护", handoffTitle:"医护：点一个回答",
    holdToExit:"长按退出", listenAgain:"再听一次" },
  es: { welcomeTitle:"Tú puedes.", trustLine:"Gratis. Sin registro. No se envía nada.",
    stepLang:"Toca tu idioma", stepTap:"Toca una imagen", stepShow:"Muestra el teléfono",
    easyMode:"Letra y botones grandes", moreFeelings:"Más síntomas", moreAnswers:"Más respuestas",
    undo:"Deshacer", startAgain:"Empezar otra vez", savedOnPhone:"Guardado en este teléfono ✓",
    givePhone:"Dar el teléfono al personal", handoffTitle:"Para el personal: toque una respuesta",
    holdToExit:"Mantén para salir", listenAgain:"Escuchar otra vez" },
  ar: { welcomeTitle:"يمكنك فعل هذا.", trustLine:"مجانًا. دون تسجيل. لا يُرسل شيء.",
    stepLang:"اضغط لغتك", stepTap:"اضغط صورة", stepShow:"أرِ الهاتف",
    easyMode:"كلمات وأزرار كبيرة", moreFeelings:"أعراض أخرى", moreAnswers:"إجابات أخرى",
    undo:"تراجع", startAgain:"البدء من جديد", savedOnPhone:"حُفظ على هذا الهاتف ✓",
    givePhone:"أعطِ الهاتف للطاقم", handoffTitle:"للطاقم: اضغط إجابة",
    holdToExit:"اضغط مطولًا للخروج", listenAgain:"الاستماع مرة أخرى" },
  fr: { welcomeTitle:"Vous pouvez le faire.", trustLine:"Gratuit. Sans inscription. Rien n’est envoyé.",
    stepLang:"Touchez votre langue", stepTap:"Touchez une image", stepShow:"Montrez le téléphone",
    easyMode:"Gros mots + gros boutons", moreFeelings:"Autres symptômes", moreAnswers:"Autres réponses",
    undo:"Annuler", startAgain:"Recommencer", savedOnPhone:"Gardé sur ce téléphone ✓",
    givePhone:"Donner le téléphone au personnel", handoffTitle:"Pour le personnel : touchez une réponse",
    holdToExit:"Maintenir pour sortir", listenAgain:"Écouter encore" },
  vi: { welcomeTitle:"Bạn làm được.", trustLine:"Miễn phí. Không cần đăng ký. Không gửi gì cả.",
    stepLang:"Chạm ngôn ngữ của bạn", stepTap:"Chạm một hình", stepShow:"Đưa điện thoại xem",
    easyMode:"Chữ lớn + nút lớn", moreFeelings:"Thêm triệu chứng", moreAnswers:"Thêm câu trả lời",
    undo:"Hoàn tác", startAgain:"Bắt đầu lại", savedOnPhone:"Đã lưu trên điện thoại này ✓",
    givePhone:"Đưa điện thoại cho nhân viên", handoffTitle:"Nhân viên: chạm một câu trả lời",
    holdToExit:"Nhấn giữ để thoát", listenAgain:"Nghe lại" }
};

/* Staff-perspective round: quick-look summary, grouped questions,
   answer capture, unknown-vs-none safety states, shared-device mode. */
var EXTRA10_STR = {
  en: { staffSummaryTitle:"For staff — quick look", cardTime:"Card made {time}",
    sumComplaint:"Main problem", sumOnset:"Started", sumPain:"Pain", sumArea:"Where",
    sumAllergies:"Allergies", sumMeds:"Medicines", sumConditions:"Illnesses",
    sumBlood:"Blood type", sumNeeds:"Needs", sumWho:"Card for", sumChild:"Child",
    allergyNone:"No known allergies — patient said none",
    allergyUnknown:"Allergies: not asked yet — please ask",
    medsNone:"Takes no medicines — patient said none",
    medsUnknown:"Medicines: not asked yet — please ask",
    noAllergiesChip:"I have no allergies", noMedsChip:"I take no medicines",
    dontKnowChip:"I don’t know",
    flagBloodThinner:"⚠ Takes blood-thinning medicine", flagPregnant:"⚠ Pregnant",
    topQuestions:"Most used — tap one", recentQuestions:"Just asked",
    searchQuestions:"Search questions…", captureAnswer:"Patient taps the answer",
    capturedAnswer:"Answer: {answer}", qaLogTitle:"Asked and answered",
    copyChart:"Copy for the notes", printSummary:"Print this page",
    nextPatient:"Next patient — clear all", kioskMode:"Shared device mode",
    kioskHint:"Clears itself after 3 quiet minutes. Staff language stays.",
    staffTrust:"Fixed, checked sentences — not machine translation.",
    staffTrust2:"For big decisions, use a person to translate.",
    fixPatientLang:"Patient language — tap to fix", staffLangTitle:"Staff language",
    painAsk:"Pain 0–10 — patient taps",
    questionGroups:{ triage:"First questions", history:"Health history",
      safety:"Safety checks", logistics:"Papers and next steps" },
    questions:{
      cough_rash_travel:"Do you have a cough, a rash, or recent travel?",
      fall_risk:"Have you fallen, or do you feel unsteady?",
      hurt_self_q:"Have you had thoughts of hurting yourself? We can help.",
      alone_home:"Do you live alone? Who helps you at home?" } },
  zh: { staffSummaryTitle:"医护速览", cardTime:"卡片时间 {time}",
    sumComplaint:"主要问题", sumOnset:"开始时间", sumPain:"疼痛", sumArea:"部位",
    sumAllergies:"过敏", sumMeds:"药物", sumConditions:"疾病",
    sumBlood:"血型", sumNeeds:"需要", sumWho:"为谁", sumChild:"孩子",
    allergyNone:"无已知过敏 — 患者说没有",
    allergyUnknown:"过敏：还没问 — 请询问",
    medsNone:"不吃任何药 — 患者说没有",
    medsUnknown:"药物：还没问 — 请询问",
    noAllergiesChip:"我没有过敏", noMedsChip:"我不吃药",
    dontKnowChip:"我不知道",
    flagBloodThinner:"⚠ 正在吃抗凝血药", flagPregnant:"⚠ 怀孕",
    topQuestions:"最常用 — 点一个", recentQuestions:"刚刚问过",
    searchQuestions:"搜索问题…", captureAnswer:"患者点选回答",
    capturedAnswer:"回答：{answer}", qaLogTitle:"问答记录",
    copyChart:"复制到病历", printSummary:"打印本页",
    nextPatient:"下一位患者 — 全部清除", kioskMode:"共享设备模式",
    kioskHint:"3 分钟没操作自动清除。医护语言保留。",
    staffTrust:"固定、审核过的句子 — 不是机器翻译。",
    staffTrust2:"重要决定，请用真人翻译。",
    fixPatientLang:"患者语言 — 点选修正", staffLangTitle:"医护语言",
    painAsk:"疼痛 0–10 — 患者点选",
    questionGroups:{ triage:"先问这些", history:"健康情况",
      safety:"安全检查", logistics:"证件与下一步" },
    questions:{
      cough_rash_travel:"您有咳嗽、皮疹，或最近旅行过吗？",
      fall_risk:"您摔倒过吗？或者站不稳？",
      hurt_self_q:"您有过伤害自己的想法吗？我们可以帮忙。",
      alone_home:"您一个人住吗？家里谁照顾您？" } },
  es: { staffSummaryTitle:"Para el personal — vistazo rápido", cardTime:"Tarjeta hecha a las {time}",
    sumComplaint:"Problema principal", sumOnset:"Empezó", sumPain:"Dolor", sumArea:"Dónde",
    sumAllergies:"Alergias", sumMeds:"Medicinas", sumConditions:"Enfermedades",
    sumBlood:"Grupo de sangre", sumNeeds:"Necesita", sumWho:"Tarjeta para", sumChild:"Niño/a",
    allergyNone:"Sin alergias conocidas — el paciente dice que no",
    allergyUnknown:"Alergias: aún no preguntado — pregunte, por favor",
    medsNone:"No toma medicinas — el paciente dice que no",
    medsUnknown:"Medicinas: aún no preguntado — pregunte, por favor",
    noAllergiesChip:"No tengo alergias", noMedsChip:"No tomo medicinas",
    dontKnowChip:"No lo sé",
    flagBloodThinner:"⚠ Toma medicina para diluir la sangre", flagPregnant:"⚠ Embarazada",
    topQuestions:"Más usadas — toca una", recentQuestions:"Recién preguntadas",
    searchQuestions:"Buscar preguntas…", captureAnswer:"El paciente toca la respuesta",
    capturedAnswer:"Respuesta: {answer}", qaLogTitle:"Preguntado y respondido",
    copyChart:"Copiar para las notas", printSummary:"Imprimir esta página",
    nextPatient:"Siguiente paciente — borrar todo", kioskMode:"Modo de aparato compartido",
    kioskHint:"Se borra solo tras 3 minutos sin uso. El idioma del personal se queda.",
    staffTrust:"Frases fijas y revisadas — no es traducción automática.",
    staffTrust2:"Para decisiones importantes, usa una persona que traduzca.",
    fixPatientLang:"Idioma del paciente — toca para corregir", staffLangTitle:"Idioma del personal",
    painAsk:"Dolor 0–10 — el paciente toca",
    questionGroups:{ triage:"Primeras preguntas", history:"Historial de salud",
      safety:"Controles de seguridad", logistics:"Papeles y próximos pasos" },
    questions:{
      cough_rash_travel:"¿Tiene tos, erupción en la piel o ha viajado hace poco?",
      fall_risk:"¿Se ha caído, o se siente inestable?",
      hurt_self_q:"¿Ha pensado en hacerse daño? Podemos ayudar.",
      alone_home:"¿Vive solo/a? ¿Quién le ayuda en casa?" } },
  ar: { staffSummaryTitle:"للطاقم — نظرة سريعة", cardTime:"صُنعت البطاقة في {time}",
    sumComplaint:"المشكلة الرئيسية", sumOnset:"بدأت", sumPain:"الألم", sumArea:"أين",
    sumAllergies:"الحساسية", sumMeds:"الأدوية", sumConditions:"الأمراض",
    sumBlood:"فصيلة الدم", sumNeeds:"يحتاج إلى", sumWho:"البطاقة لـ", sumChild:"الطفل",
    allergyNone:"لا حساسية معروفة — قال المريض لا",
    allergyUnknown:"الحساسية: لم تُسأل بعد — من فضلك اسأل",
    medsNone:"لا يأخذ أدوية — قال المريض لا",
    medsUnknown:"الأدوية: لم تُسأل بعد — من فضلك اسأل",
    noAllergiesChip:"ليس لدي حساسية", noMedsChip:"لا آخذ أدوية",
    dontKnowChip:"لا أعرف",
    flagBloodThinner:"⚠ يأخذ دواء لتمييع الدم", flagPregnant:"⚠ حامل",
    topQuestions:"الأكثر استخدامًا — اضغط واحدة", recentQuestions:"سُئلت للتو",
    searchQuestions:"ابحث في الأسئلة…", captureAnswer:"المريض يضغط الإجابة",
    capturedAnswer:"الإجابة: {answer}", qaLogTitle:"سُئل وأُجيب",
    copyChart:"نسخ للملاحظات", printSummary:"طباعة هذه الصفحة",
    nextPatient:"المريض التالي — مسح الكل", kioskMode:"وضع الجهاز المشترك",
    kioskHint:"يمسح نفسه بعد 3 دقائق دون استخدام. لغة الطاقم تبقى.",
    staffTrust:"جمل ثابتة ومراجعة — ليست ترجمة آلية.",
    staffTrust2:"للقرارات الكبيرة، استخدم شخصًا يترجم.",
    fixPatientLang:"لغة المريض — اضغط للتصحيح", staffLangTitle:"لغة الطاقم",
    painAsk:"الألم 0–10 — المريض يضغط",
    questionGroups:{ triage:"أسئلة أولى", history:"التاريخ الصحي",
      safety:"فحوصات السلامة", logistics:"الأوراق والخطوات التالية" },
    questions:{
      cough_rash_travel:"هل لديك سعال أو طفح جلدي أو سافرت مؤخرًا؟",
      fall_risk:"هل سقطت، أو تشعر بعدم التوازن؟",
      hurt_self_q:"هل فكرت في إيذاء نفسك؟ يمكننا المساعدة.",
      alone_home:"هل تعيش وحدك؟ من يساعدك في البيت؟" } },
  fr: { staffSummaryTitle:"Pour le personnel — coup d’œil", cardTime:"Carte faite à {time}",
    sumComplaint:"Problème principal", sumOnset:"Début", sumPain:"Douleur", sumArea:"Où",
    sumAllergies:"Allergies", sumMeds:"Médicaments", sumConditions:"Maladies",
    sumBlood:"Groupe sanguin", sumNeeds:"Besoins", sumWho:"Carte pour", sumChild:"Enfant",
    allergyNone:"Aucune allergie connue — le patient dit non",
    allergyUnknown:"Allergies : pas encore demandé — demandez, s’il vous plaît",
    medsNone:"Ne prend aucun médicament — le patient dit non",
    medsUnknown:"Médicaments : pas encore demandé — demandez, s’il vous plaît",
    noAllergiesChip:"Je n’ai pas d’allergie", noMedsChip:"Je ne prends pas de médicament",
    dontKnowChip:"Je ne sais pas",
    flagBloodThinner:"⚠ Prend un médicament pour fluidifier le sang", flagPregnant:"⚠ Enceinte",
    topQuestions:"Les plus utilisées — touchez-en une", recentQuestions:"À peine demandées",
    searchQuestions:"Chercher une question…", captureAnswer:"Le patient touche la réponse",
    capturedAnswer:"Réponse : {answer}", qaLogTitle:"Demandé et répondu",
    copyChart:"Copier pour les notes", printSummary:"Imprimer cette page",
    nextPatient:"Patient suivant — tout effacer", kioskMode:"Mode appareil partagé",
    kioskHint:"S’efface seul après 3 minutes sans usage. La langue du personnel reste.",
    staffTrust:"Phrases fixes et vérifiées — pas de traduction automatique.",
    staffTrust2:"Pour les grandes décisions, prenez une personne qui traduit.",
    fixPatientLang:"Langue du patient — touchez pour corriger", staffLangTitle:"Langue du personnel",
    painAsk:"Douleur 0–10 — le patient touche",
    questionGroups:{ triage:"Premières questions", history:"Historique de santé",
      safety:"Contrôles de sécurité", logistics:"Papiers et prochaines étapes" },
    questions:{
      cough_rash_travel:"Avez-vous une toux, une éruption ou voyagé récemment ?",
      fall_risk:"Êtes-vous tombé(e), ou vous sentez-vous instable ?",
      hurt_self_q:"Avez-vous pensé à vous faire du mal ? Nous pouvons aider.",
      alone_home:"Vivez-vous seul(e) ? Qui vous aide à la maison ?" } },
  vi: { staffSummaryTitle:"Cho nhân viên — xem nhanh", cardTime:"Thẻ làm lúc {time}",
    sumComplaint:"Vấn đề chính", sumOnset:"Bắt đầu", sumPain:"Đau", sumArea:"Ở đâu",
    sumAllergies:"Dị ứng", sumMeds:"Thuốc", sumConditions:"Bệnh",
    sumBlood:"Nhóm máu", sumNeeds:"Cần", sumWho:"Thẻ cho", sumChild:"Trẻ em",
    allergyNone:"Không có dị ứng đã biết — bệnh nhân nói không có",
    allergyUnknown:"Dị ứng: chưa hỏi — xin hãy hỏi",
    medsNone:"Không uống thuốc — bệnh nhân nói không",
    medsUnknown:"Thuốc: chưa hỏi — xin hãy hỏi",
    noAllergiesChip:"Tôi không bị dị ứng", noMedsChip:"Tôi không uống thuốc",
    dontKnowChip:"Tôi không biết",
    flagBloodThinner:"⚠ Đang uống thuốc làm loãng máu", flagPregnant:"⚠ Đang mang thai",
    topQuestions:"Hay dùng nhất — chạm một câu", recentQuestions:"Vừa hỏi",
    searchQuestions:"Tìm câu hỏi…", captureAnswer:"Bệnh nhân chạm câu trả lời",
    capturedAnswer:"Câu trả lời: {answer}", qaLogTitle:"Đã hỏi và trả lời",
    copyChart:"Sao chép vào hồ sơ", printSummary:"In trang này",
    nextPatient:"Bệnh nhân tiếp theo — xóa hết", kioskMode:"Chế độ máy dùng chung",
    kioskHint:"Tự xóa sau 3 phút không dùng. Ngôn ngữ nhân viên giữ nguyên.",
    staffTrust:"Câu cố định, đã kiểm tra — không phải dịch máy.",
    staffTrust2:"Quyết định quan trọng, hãy dùng người dịch.",
    fixPatientLang:"Ngôn ngữ bệnh nhân — chạm để sửa", staffLangTitle:"Ngôn ngữ nhân viên",
    painAsk:"Đau 0–10 — bệnh nhân chạm",
    questionGroups:{ triage:"Câu hỏi đầu tiên", history:"Tình trạng sức khỏe",
      safety:"Kiểm tra an toàn", logistics:"Giấy tờ và bước tiếp theo" },
    questions:{
      cough_rash_travel:"Bạn có ho, phát ban, hoặc mới đi xa về không?",
      fall_risk:"Bạn có bị ngã, hoặc thấy không vững không?",
      hurt_self_q:"Bạn có nghĩ đến việc làm đau mình không? Chúng tôi giúp được.",
      alone_home:"Bạn sống một mình không? Ai giúp bạn ở nhà?" } }
};

/* Doctor-patient correspondence round: every question gets an
   answer the patient can actually give; answers sync the summary. */
var EXTRA11_STR = {
  en: { specificAnswers:"Tap the best answer", nextSuggested:"Next, ask",
    sumTeachBack:"Going home — patient confirmed", sumConsent:"Saying yes or no",
    consentYes:"Patient said YES", consentNo:"Patient said NO",
    consentAsk:"Ask again with a person to translate",
    sumTemp:"Fever number", sumVisit:"Next visit", sumModes:"Help needed",
    modeDeaf:"Deaf — text only, please", modeInterpreter:"A person to translate",
    handoffAsk:"Staff: tap a question", childSave:"Save age and weight",
    answers:{ same:"Same — no change", understood:"I understand", private:"Answer in private, please" },
    choices:{ yesterday:"Yesterday", last_night:"Last night", this_morning:"This morning",
      family:"My family", friend:"A friend", nobody:"Nobody", alone:"I live alone",
      with_family:"With family", home_help:"Someone helps me at home",
      cough:"Cough", rash:"Rash", recent_travel:"Recent travel",
      fallen:"I have fallen", unsteady:"I feel unsteady",
      metal_implant:"Metal in my body", pacemaker:"Heart pacemaker",
      neither:"None of these", call_number:"I will show the number" } },
  zh: { specificAnswers:"点最合适的回答", nextSuggested:"接下来问",
    sumTeachBack:"回家 — 患者已确认", sumConsent:"同意或不同意",
    consentYes:"患者说同意", consentNo:"患者说不同意",
    consentAsk:"请带翻译人员再问一次",
    sumTemp:"体温", sumVisit:"下次就诊", sumModes:"需要的帮助",
    modeDeaf:"听障 — 请用文字", modeInterpreter:"一位翻译的人",
    handoffAsk:"医护：点一个问题", childSave:"保存年龄和体重",
    answers:{ same:"一样 — 没变化", understood:"我明白了", private:"请让我私下回答" },
    choices:{ yesterday:"昨天", last_night:"昨晚", this_morning:"今天早上",
      family:"我的家人", friend:"朋友", nobody:"没有人", alone:"我一个人住",
      with_family:"和家人住", home_help:"家里有人帮我",
      cough:"咳嗽", rash:"皮疹", recent_travel:"最近去过外地",
      fallen:"我摔倒过", unsteady:"我站不稳",
      metal_implant:"身体里有金属", pacemaker:"心脏起搏器",
      neither:"这些都没有", call_number:"我来出示号码" } },
  es: { specificAnswers:"Toca la mejor respuesta", nextSuggested:"Después, pregunte",
    sumTeachBack:"Ir a casa — paciente confirmó", sumConsent:"Decir sí o no",
    consentYes:"El paciente dijo SÍ", consentNo:"El paciente dijo NO",
    consentAsk:"Pregunte otra vez con una persona que traduzca",
    sumTemp:"Temperatura", sumVisit:"Próxima visita", sumModes:"Ayuda necesaria",
    modeDeaf:"Sordera — solo texto, por favor", modeInterpreter:"Una persona que traduzca",
    handoffAsk:"Personal: toque una pregunta", childSave:"Guardar edad y peso",
    answers:{ same:"Igual — sin cambio", understood:"Entiendo", private:"Responder en privado, por favor" },
    choices:{ yesterday:"Ayer", last_night:"Anoche", this_morning:"Esta mañana",
      family:"Mi familia", friend:"Un amigo", nobody:"Nadie", alone:"Vivo solo/a",
      with_family:"Con mi familia", home_help:"Alguien me ayuda en casa",
      cough:"Tos", rash:"Sarpullido", recent_travel:"Viaje reciente",
      fallen:"Me he caído", unsteady:"Me siento inestable",
      metal_implant:"Metal en mi cuerpo", pacemaker:"Marcapasos",
      neither:"Ninguno de estos", call_number:"Mostraré el número" } },
  ar: { specificAnswers:"اضغط أفضل إجابة", nextSuggested:"بعد ذلك، اسأل",
    sumTeachBack:"العودة للبيت — أكّد المريض", sumConsent:"قول نعم أو لا",
    consentYes:"قال المريض نعم", consentNo:"قال المريض لا",
    consentAsk:"اسأل مرة أخرى مع شخص يترجم",
    sumTemp:"درجة الحرارة", sumVisit:"الزيارة القادمة", sumModes:"المساعدة المطلوبة",
    modeDeaf:"أصم/صماء — نص فقط من فضلك", modeInterpreter:"شخص يترجم",
    handoffAsk:"للطاقم: اضغط سؤالًا", childSave:"حفظ العمر والوزن",
    answers:{ same:"نفس الشيء — دون تغيير", understood:"فهمت", private:"أجيب على انفراد من فضلك" },
    choices:{ yesterday:"أمس", last_night:"الليلة الماضية", this_morning:"هذا الصباح",
      family:"عائلتي", friend:"صديق", nobody:"لا أحد", alone:"أعيش وحدي",
      with_family:"مع عائلتي", home_help:"شخص يساعدني في البيت",
      cough:"سعال", rash:"طفح جلدي", recent_travel:"سفر حديث",
      fallen:"سقطت من قبل", unsteady:"أشعر بعدم التوازن",
      metal_implant:"معدن في جسمي", pacemaker:"منظّم ضربات القلب",
      neither:"لا شيء من هذه", call_number:"سأعرض الرقم" } },
  fr: { specificAnswers:"Touchez la meilleure réponse", nextSuggested:"Ensuite, demandez",
    sumTeachBack:"Retour à la maison — patient a confirmé", sumConsent:"Dire oui ou non",
    consentYes:"Le patient a dit OUI", consentNo:"Le patient a dit NON",
    consentAsk:"Redemandez avec une personne qui traduit",
    sumTemp:"Température", sumVisit:"Prochaine visite", sumModes:"Aide nécessaire",
    modeDeaf:"Sourd(e) — texte seulement, s’il vous plaît", modeInterpreter:"Une personne qui traduit",
    handoffAsk:"Personnel : touchez une question", childSave:"Garder âge et poids",
    answers:{ same:"Pareil — pas de changement", understood:"Je comprends", private:"Répondre en privé, s’il vous plaît" },
    choices:{ yesterday:"Hier", last_night:"Hier soir", this_morning:"Ce matin",
      family:"Ma famille", friend:"Un ami", nobody:"Personne", alone:"Je vis seul(e)",
      with_family:"Avec ma famille", home_help:"Quelqu’un m’aide à la maison",
      cough:"Toux", rash:"Éruption", recent_travel:"Voyage récent",
      fallen:"Je suis tombé(e)", unsteady:"Je me sens instable",
      metal_implant:"Métal dans mon corps", pacemaker:"Stimulateur cardiaque",
      neither:"Aucun de ceux-ci", call_number:"Je montrerai le numéro" } },
  vi: { specificAnswers:"Chạm câu trả lời đúng nhất", nextSuggested:"Tiếp theo, hãy hỏi",
    sumTeachBack:"Về nhà — bệnh nhân đã xác nhận", sumConsent:"Nói có hoặc không",
    consentYes:"Bệnh nhân nói CÓ", consentNo:"Bệnh nhân nói KHÔNG",
    consentAsk:"Hỏi lại với người phiên dịch",
    sumTemp:"Nhiệt độ", sumVisit:"Lần khám tới", sumModes:"Cần hỗ trợ",
    modeDeaf:"Điếc — chỉ dùng chữ, xin cảm ơn", modeInterpreter:"Người dịch giúp",
    handoffAsk:"Nhân viên: chạm một câu hỏi", childSave:"Lưu tuổi và cân nặng",
    answers:{ same:"Như cũ — không đổi", understood:"Tôi hiểu", private:"Cho tôi trả lời riêng" },
    choices:{ yesterday:"Hôm qua", last_night:"Đêm qua", this_morning:"Sáng nay",
      family:"Gia đình tôi", friend:"Bạn", nobody:"Không ai", alone:"Tôi sống một mình",
      with_family:"Sống với gia đình", home_help:"Có người giúp ở nhà",
      cough:"Ho", rash:"Phát ban", recent_travel:"Mới đi xa",
      fallen:"Tôi đã ngã", unsteady:"Tôi thấy không vững",
      metal_implant:"Kim loại trong người", pacemaker:"Máy tạo nhịp tim",
      neither:"Không có cái nào", call_number:"Tôi sẽ đưa số" } }
};

var EXTRA12_STR = {
  en: { ariaViewMode:"View mode", ariaTempUnit:"Temperature unit", ariaWeightUnit:"Weight unit",
    ariaAllergyStatus:"No allergies, or do not know", ariaMedStatus:"No medicines, or do not know",
    ariaCardShown:"Card shown to staff", ariaBodyMap:"Tap where it hurts",
    kioskWarning:"This screen will clear soon.", childInvalid:"Please check age and weight.",
    teachBackEmpty:"Tap what staff explained first.", appointmentPast:"That date is in the past.",
    savedFailed:"Could not save on this phone.", moreQuestions:"More questions" },
  zh: { ariaViewMode:"查看方式", ariaTempUnit:"温度单位", ariaWeightUnit:"重量单位",
    ariaAllergyStatus:"没有过敏，或不知道", ariaMedStatus:"没有在吃的药，或不知道",
    ariaCardShown:"给医护看的卡片", ariaBodyMap:"点一下疼的地方",
    kioskWarning:"这个屏幕很快会清空。", childInvalid:"请检查年龄和体重。",
    teachBackEmpty:"先点医护讲过的内容。", appointmentPast:"这个日期已经过去了。",
    savedFailed:"没能保存到这部手机。", moreQuestions:"更多问题" },
  es: { ariaViewMode:"Modo de vista", ariaTempUnit:"Unidad de temperatura", ariaWeightUnit:"Unidad de peso",
    ariaAllergyStatus:"Sin alergias, o no lo sé", ariaMedStatus:"Sin medicinas, o no lo sé",
    ariaCardShown:"Tarjeta mostrada al personal", ariaBodyMap:"Toca dónde duele",
    kioskWarning:"Esta pantalla se borrará pronto.", childInvalid:"Revisa la edad y el peso.",
    teachBackEmpty:"Primero toca lo que explicó el personal.", appointmentPast:"Esa fecha ya pasó.",
    savedFailed:"No se pudo guardar en este teléfono.", moreQuestions:"Más preguntas" },
  ar: { ariaViewMode:"وضع العرض", ariaTempUnit:"وحدة الحرارة", ariaWeightUnit:"وحدة الوزن",
    ariaAllergyStatus:"لا حساسية، أو لا أعرف", ariaMedStatus:"لا أدوية، أو لا أعرف",
    ariaCardShown:"بطاقة تُعرض على الطاقم", ariaBodyMap:"اضغط على مكان الألم",
    kioskWarning:"ستُمسح هذه الشاشة قريبًا.", childInvalid:"من فضلك تحقق/تحققي من العمر والوزن.",
    teachBackEmpty:"اضغط أولًا على ما شرحه الطاقم.", appointmentPast:"هذا التاريخ في الماضي.",
    savedFailed:"تعذّر الحفظ على هذا الهاتف.", moreQuestions:"المزيد من الأسئلة" },
  fr: { ariaViewMode:"Mode d’affichage", ariaTempUnit:"Unité de température", ariaWeightUnit:"Unité de poids",
    ariaAllergyStatus:"Aucune allergie, ou je ne sais pas", ariaMedStatus:"Aucun médicament, ou je ne sais pas",
    ariaCardShown:"Carte montrée au personnel", ariaBodyMap:"Touchez où ça fait mal",
    kioskWarning:"Cet écran va bientôt s’effacer.", childInvalid:"Vérifiez l’âge et le poids.",
    teachBackEmpty:"Touchez d’abord ce que le personnel a expliqué.", appointmentPast:"Cette date est déjà passée.",
    savedFailed:"Impossible d’enregistrer sur ce téléphone.", moreQuestions:"Plus de questions" },
  vi: { ariaViewMode:"Chế độ xem", ariaTempUnit:"Đơn vị nhiệt độ", ariaWeightUnit:"Đơn vị cân nặng",
    ariaAllergyStatus:"Không dị ứng, hoặc không biết", ariaMedStatus:"Không dùng thuốc, hoặc không biết",
    ariaCardShown:"Thẻ đưa cho nhân viên", ariaBodyMap:"Chạm vào chỗ đau",
    kioskWarning:"Màn hình này sắp bị xóa.", childInvalid:"Hãy kiểm tra tuổi và cân nặng.",
    teachBackEmpty:"Hãy chạm vào điều nhân viên đã giải thích trước.", appointmentPast:"Ngày đó đã qua.",
    savedFailed:"Không lưu được trên điện thoại này.", moreQuestions:"Thêm câu hỏi" }
};
var EXTRA13_STR = {
  en: { fewerQuestions:"Fewer questions", chooseCountry:"Choose your country first.",
    writeFirst:"Write something first.", pickDateFirst:"Pick the date first.",
    noQuestionsFound:"No questions match. Clear the search to see all.",
    spaceKey:"Space", checkNumber:"Please check that number.",
    favoriteDeleted:"Saved card deleted.", clearPain:"Clear pain level" },
  zh: { fewerQuestions:"收起问题", chooseCountry:"先选您所在的国家。",
    writeFirst:"先写一点内容。", pickDateFirst:"先选日期。",
    noQuestionsFound:"没有符合的问题。清空搜索可看全部。",
    spaceKey:"空格", checkNumber:"请检查这个数字。",
    favoriteDeleted:"已删除存的卡片。", clearPain:"清除疼痛等级" },
  es: { fewerQuestions:"Menos preguntas", chooseCountry:"Primero elige tu país.",
    writeFirst:"Primero escribe algo.", pickDateFirst:"Primero elige la fecha.",
    noQuestionsFound:"Ninguna pregunta coincide. Borra la búsqueda para ver todas.",
    spaceKey:"Espacio", checkNumber:"Revisa ese número.",
    favoriteDeleted:"Tarjeta guardada borrada.", clearPain:"Borrar nivel de dolor" },
  ar: { fewerQuestions:"أسئلة أقل", chooseCountry:"اختر بلدك أولًا.",
    writeFirst:"اكتب شيئًا أولًا.", pickDateFirst:"اختر التاريخ أولًا.",
    noQuestionsFound:"لا توجد أسئلة مطابقة. امسح البحث لرؤية الكل.",
    spaceKey:"مسافة", checkNumber:"من فضلك تحقق/تحققي من هذا الرقم.",
    favoriteDeleted:"حُذفت البطاقة المحفوظة.", clearPain:"مسح مستوى الألم" },
  fr: { fewerQuestions:"Moins de questions", chooseCountry:"Choisissez d’abord votre pays.",
    writeFirst:"Écrivez d’abord quelque chose.", pickDateFirst:"Choisissez d’abord la date.",
    noQuestionsFound:"Aucune question ne correspond. Effacez la recherche pour tout voir.",
    spaceKey:"Espace", checkNumber:"Vérifiez ce nombre.",
    favoriteDeleted:"Carte gardée effacée.", clearPain:"Effacer le niveau de douleur" },
  vi: { fewerQuestions:"Ít câu hỏi hơn", chooseCountry:"Hãy chọn quốc gia trước.",
    writeFirst:"Hãy viết gì đó trước.", pickDateFirst:"Hãy chọn ngày trước.",
    noQuestionsFound:"Không có câu hỏi nào khớp. Xóa tìm kiếm để xem tất cả.",
    spaceKey:"Dấu cách", checkNumber:"Hãy kiểm tra số đó.",
    favoriteDeleted:"Đã xóa thẻ đã lưu.", clearPain:"Xóa mức đau" }
};

var EXTRA14_STR = {
  en: { appTitle:"BridgeWords — Be understood at the clinic",
    allergyPlaceholder:"e.g. penicillin", medPlaceholder:"e.g. metformin 500mg",
    emptyHint:"Nothing picked yet — tap a picture, or tap Show for help now",
    holdHint:"Keep holding to exit…", staffAskEntry:"Let staff ask questions",
    kioskKeep:"Tap anywhere to keep this card", closePanel:"Close",
    speakLabel:"Read aloud" },
  zh: { appTitle:"BridgeWords — 在诊所被听懂",
    allergyPlaceholder:"例如：青霉素", medPlaceholder:"例如：二甲双胍 500mg",
    emptyHint:"还没选 — 点一张图片，或点出示先求助",
    holdHint:"继续按住即可退出…", staffAskEntry:"让医护提问",
    kioskKeep:"点任意处保留这张卡", closePanel:"收起",
    speakLabel:"读出来" },
  es: { appTitle:"BridgeWords — Que te entiendan en la clínica",
    allergyPlaceholder:"ej. penicilina", medPlaceholder:"ej. metformina 500mg",
    emptyHint:"Aún no elegiste nada: toca una imagen o toca Mostrar para pedir ayuda",
    holdHint:"Sigue manteniendo para salir…", staffAskEntry:"Que el personal haga preguntas",
    kioskKeep:"Toca en cualquier sitio para guardar esta tarjeta", closePanel:"Cerrar",
    speakLabel:"Leer en voz alta" },
  ar: { appTitle:"BridgeWords — ليُفهم كلامك في العيادة",
    allergyPlaceholder:"مثال: البنسلين", medPlaceholder:"مثال: ميتفورمين 500mg",
    emptyHint:"لم تختر شيئًا بعد — اضغط صورة، أو اضغط إظهار لطلب المساعدة الآن",
    holdHint:"استمر في الضغط للخروج…", staffAskEntry:"دع الطاقم يطرح الأسئلة",
    kioskKeep:"اضغط في أي مكان للاحتفاظ بهذه البطاقة", closePanel:"إغلاق",
    speakLabel:"اقرأ بصوت عالٍ" },
  fr: { appTitle:"BridgeWords — Être compris à la clinique",
    allergyPlaceholder:"ex. pénicilline", medPlaceholder:"ex. metformine 500mg",
    emptyHint:"Rien de choisi : touchez une image, ou touchez Montrer pour demander de l’aide",
    holdHint:"Continuez à maintenir pour sortir…", staffAskEntry:"Laisser le personnel poser des questions",
    kioskKeep:"Touchez n’importe où pour garder cette carte", closePanel:"Fermer",
    speakLabel:"Lire à voix haute" },
  vi: { appTitle:"BridgeWords — Được hiểu tại phòng khám",
    allergyPlaceholder:"ví dụ: penicillin", medPlaceholder:"ví dụ: metformin 500mg",
    emptyHint:"Chưa chọn gì — chạm một hình, hoặc chạm Đưa xem để xin giúp ngay",
    holdHint:"Tiếp tục nhấn giữ để thoát…", staffAskEntry:"Để nhân viên hỏi",
    kioskKeep:"Chạm vào bất cứ đâu để giữ thẻ này", closePanel:"Đóng",
    speakLabel:"Đọc to" }
};
[EXTRA_STR, EXTRA2_STR, EXTRA3_STR, EXTRA4_STR, EXTRA5_STR, EXTRA6_STR, EXTRA7_STR, EXTRA8_STR, EXTRA9_STR, EXTRA10_STR, EXTRA11_STR, EXTRA12_STR, EXTRA13_STR, EXTRA14_STR].forEach(function (dict) {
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
var ANSWER_ICONS = { yes:"✅", no:"⛔", not_sure:"❓", dont_understand:"🙉", write_down:"✍️", speak_slowly:"🐢", need_interpreter:"🗣️", point_here:"👉", sometimes:"🔁", better:"📈", worse:"📉", left_side:"⬅️", right_side:"➡️", same:"➖", understood:"👍", private:"🔒" };
var SCENARIO_ICONS = {
  pharm_refill:"💊", pharm_how_often:"🕒", pharm_side_effect:"⚠️", pharm_generic:"💲",
  discharge_return:"↩️", discharge_how_take:"🏠", discharge_followup:"📅", discharge_warning:"🚨",
  reg_no_insurance:"🪪", reg_interpreter:"🗣️", reg_contact_family:"📞", reg_help_form:"📝",
  child_fever:"🌡️", child_not_eating:"🍽️", child_breathing:"🫁", caregiver_talk:"🤝", dementia_confused:"🧠", help_answer:"💬",
  deaf_write:"🦻", hard_hearing_face:"👂", low_vision_large:"👓", explain_risks:"⚖️", consent_interpreter:"🗣️", no_consent:"✋",
  labor_contractions:"🤰", waters_broke:"💧", pregnant_bleeding:"🩸", unsafe_self:"🛟", quiet_safe:"🕊️", pain_spreads:"↗️",
  cost_how_much:"💲", cannot_pay:"🧾", write_cost:"✍️", transport_home:"🚕", phone_charger:"🔌", dietary:"🍲", prayer_quiet:"🙏",
  dental_treatment:"🦷", eye_exam:"👁️", vaccination:"💉", sexual_health_private:"🔒", assault_private:"🛡️", alcohol_withdrawal:"🍺",
  mri_metal:"💬", fasting:"💬", blood_test_fear:"💬", need_results:"💬", sample_help:"💬", afraid:"💬", overwhelmed:"💬", believe_pain:"💬", embarrassed:"💬", last_period:"💬", contraception:"💬", sti_test:"💬", pregnancy_options:"💬", unsafe_home:"💬", telehealth_connect:"💬", bill_itemized:"💬", bill_dispute:"💬", thank_staff:"💬", medicine_box:"💬", refill_early:"💬", vaccine_record:"💬", baby_wet:"💬", baby_feed:"💬", contractions_timing:"💬", labor_pain_options:"💬", birth_partner:"💬", fear_registration:"💬", no_documents:"💬", legal_aid:"💬", hearing_aid:"💬", glasses_broken:"💬", fell_home:"💬", cant_swallow:"💬", dementia_wander:"💬", familiar_person:"💬"
};
var SCENARIO_GROUPS = {
  pharmacy:["pharm_refill","pharm_how_often","pharm_side_effect","pharm_generic"],
  discharge:["discharge_return","discharge_how_take","discharge_followup","discharge_warning"],
  registration:["reg_no_insurance","reg_interpreter","reg_contact_family","reg_help_form"],
  family:["child_fever","child_not_eating","child_breathing","caregiver_talk","dementia_confused","help_answer"],
  rights:["deaf_write","hard_hearing_face","low_vision_large","explain_risks","consent_interpreter","no_consent"],
  urgent:["labor_contractions","waters_broke","pregnant_bleeding","unsafe_self","quiet_safe","pain_spreads"],
  practical:["cost_how_much","write_cost","cannot_pay","transport_home","phone_charger","dietary","prayer_quiet"],
  special:["dental_treatment","eye_exam","vaccination","sexual_health_private","assault_private","alcohol_withdrawal"],
  tests:["mri_metal", "fasting", "blood_test_fear", "need_results", "sample_help"],
  feelings:["afraid", "overwhelmed", "believe_pain", "embarrassed"],
  sensitive:["last_period", "contraception", "sti_test", "pregnancy_options", "unsafe_home"],
  followup:["telehealth_connect", "bill_itemized", "bill_dispute", "thank_staff", "medicine_box", "refill_early", "vaccine_record"],
  personas:["baby_wet", "baby_feed", "contractions_timing", "labor_pain_options", "birth_partner", "fear_registration", "no_documents", "legal_aid", "hearing_aid", "glasses_broken", "fell_home", "cant_swallow", "dementia_wander", "familiar_person"]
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
  symptom: null, area: null, pain: null, needs: {}, question: "where",
  duration: null, emergency: null, answer: null, scenario: null, number: "", allergyPicks: {}, medPicks: {},
  who: null, painQuality: null, conditionPicks: {}, appointment: "", temperature: "",
  showText: "", showKind: "", redFlag: false, interpreterRequest: false, deafMode: false, pictogram: false, spellText: "",
  childAge: "", childWeight: "", bloodType: "", teachBack: {}, oneHand: false,
  allergyStatus: null, medStatus: null, qaLog: [], recentQuestions: [],
  capturedAnswer: null, questionSearch: "", kiosk: false,
  consent: null, teachBackAt: "", pregnantAnswer: false,
  allergyText: "", medText: "", capturedQuestion: null, trend: null, sharedCard: false
};
var CACHE_VERSION = "bridgewords-v30";
var QUESTION_GROUPS = {
  triage: ["where","point_hurt","when","getting_worse","pain_spread_q","fever_q","breath"],
  history: ["allergy","meds","last_medicine","last_dose_q","diabetes_bp","blood_thinners","pregnant","alcohol_daily","vaccines_up_to_date","blood_type_q"],
  safety: ["cough_rash_travel","fall_risk","hurt_self_q","alone_home","safe_home_q","metal_q","fasting_q","eaten","child_weight_q"],
  logistics: ["wait","tests","insurance_id","follow_up","emergency_contact_q"]
};
var TOP_QUESTIONS = ["where","when","allergy","pregnant","getting_worse"];
var CAPTURE_ANSWERS = ["yes","no","not_sure","dont_understand","sometimes","better","worse","left_side","right_side"];
/* Correspondence matrix: each staff question maps to an answer type
   the patient can actually give. Types resolve via answerOptionsFor. */
var QUESTION_ANSWERS = {
  where:"area", point_hurt:"area", when:"duration",
  getting_worse:"trend", pain_spread_q:"yesno_side", fever_q:"yesno",
  breath:"statement", allergy:"allergy", meds:"meds",
  last_medicine:"time", last_dose_q:"time", diabetes_bp:"condition2",
  blood_thinners:"yesno", pregnant:"yesno", alcohol_daily:"freq",
  vaccines_up_to_date:"yesno", blood_type_q:"blood",
  cough_rash_travel:"infection", fall_risk:"fall", hurt_self_q:"yesno_private",
  alone_home:"home", safe_home_q:"yesno_private", metal_q:"metal",
  fasting_q:"time", eaten:"yesno", child_weight_q:"child",
  wait:"statement", tests:"statement", insurance_id:"yesno",
  follow_up:"statement", emergency_contact_q:"contact"
};

var COMMON_SYMPTOMS = ["chest_pain", "fever", "headache", "stomach_pain", "breathing", "bleeding", "injury", "dizziness"];
var CORE_ANSWERS = ["yes", "no", "dont_understand", "write_down", "speak_slowly", "need_interpreter"];
var LANG_GREETINGS = { en:"Hello", zh:"你好", es:"Hola", ar:"مرحبًا", fr:"Bonjour", vi:"Xin chào" };
var undoStack = [];
var handoffMode = false;
var staffOpenedAt = 0;
function shouldIgnoreRepeatTap(lastKey, lastAt, key, now) {
  return !!key && key === lastKey && now - lastAt < 650;
}
function pushUndo() {
  var snap = snapshotState();
  var last = undoStack[undoStack.length - 1];
  if (!last || JSON.stringify(last) !== JSON.stringify(snap)) undoStack.push(snap);
  if (undoStack.length > 20) undoStack.shift();
  var btn = typeof document !== "undefined" ? $("sticky-undo") : null;
  if (btn) btn.disabled = !undoStack.length;
}
function $(id) { return document.getElementById(id); }
function fill(template, vars) {
  var arabic = /[\u0600-\u06FF]/.test(template);
  return template.replace(/\{(\w+)\}/g, function (_, k) {
    var v = vars[k] != null ? String(vars[k]) : "";
    if (arabic && /[A-Za-z0-9]/.test(v)) return "\u2066" + v + "\u2069";
    return v;
  });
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
function notesText(lang, notesOverride) {
  var s = STR[lang];
  if (state.sharedCard) return { notes: "", hasWarning: false };
  var allergyPicks = notesOverride && notesOverride.allergyPicks ? notesOverride.allergyPicks : state.allergyPicks;
  var medPicks = notesOverride && notesOverride.medPicks ? notesOverride.medPicks : state.medPicks;
  var allergyFree = notesOverride ? (notesOverride.allergies || "") : (state.allergyText || "");
  var medFree = notesOverride ? (notesOverride.medications || "") : (state.medText || "");
  var allergyParts = selectedLabels(s.allergyOptions, allergyPicks, lang);
  if (allergyFree) allergyParts.push(allergyFree);
  var medParts = selectedLabels(s.medOptions, medPicks, lang);
  if (medFree) medParts.push(medFree);
  var conditionPicks = notesOverride && notesOverride.conditionPicks ? notesOverride.conditionPicks : state.conditionPicks;
  var conditionParts = selectedLabels(s.conditions, conditionPicks, lang);
  var notes = [];
  if (allergyParts.length) notes.push(fill(s.allergySentence, { value: listJoin(allergyParts, lang) }));
  else if (state.allergyStatus === "none") notes.push(s.allergyNone);
  else if (state.allergyStatus === "unknown") notes.push(s.allergyUnknown);
  if (medParts.length) notes.push(fill(s.medSentence, { value: listJoin(medParts, lang) }));
  else if (state.medStatus === "none") notes.push(s.medsNone);
  else if (state.medStatus === "unknown") notes.push(s.medsUnknown);
  if (conditionParts.length) notes.push(fill(s.conditionSentence, { value: listJoin(conditionParts, lang) }));
  if (state.bloodType) notes.push(fill(s.bloodSentence, { value: state.bloodType }));
  return { notes: notes.join("\n"), hasWarning: allergyParts.length > 0 };
}
function complaintText(lang) {
  var s = STR[lang];
  if (state.emergency) return s.emergency[state.emergency];
  if (state.scenario) return s.scenarioPhrases[state.scenario];
  if (state.symptom === "fainted") return s.symptoms.fainted + (lang === "zh" ? "。" : ".");
  if (state.symptom) return fill(s.symptomSentence, { symptom: s.symptoms[state.symptom] });
  return null;
}
function buildMessage(lang, notesOverride) {
  var s = STR[lang];
  var main;
  if (state.showKind === "handover") main = handoverText(lang, notesOverride);
  else if (state.showKind === "teachback") main = teachBackText(lang) || s.noSymptom;
  else if (state.emergency) main = s.emergency[state.emergency];
  else if (state.interpreterRequest)
    main = fill(s.interpreterPhrase, { language: s.langNames[state.patientLang] || state.patientLang });
  else if (state.showText) main = state.showText;
  else if (state.redFlag && !state.symptom && !state.scenario && !state.answer) main = s.redFlagPhrase;
  else if (state.number) main = state.number;
  else if (state.temperature) main = state.temperature;
  else if (state.appointment) main = formatAppointment(state.appointment, lang);
  else if (complaintText(lang)) main = complaintText(lang);
  else if (state.answer) main = s.answers[state.answer];
  else main = s.noSymptom;
  if (state.showKind === "handover") {
    var hnt = notesText(lang, notesOverride);
    // speakParts: segments spoken one by one. Joining main/detail/notes
    // into one flat string glued phrases without terminal punctuation
    // onto the next sentence ("I don't know I need help."), so no
    // built-in clip matched and playback fell back to device TTS.
    var hparts = [s.handoverSentence].concat(hnt.notes ? hnt.notes.split("\n") : []);
    return { main: main, detail: "", notes: "", hasWarning: hnt.hasWarning,
      speakParts: hparts, speakPartsShort: hparts };
  }
  var details = [];
  if (state.showKind === "typed") details.push(s.typedDetail);
  if (state.showKind === "address") details.push(s.addressDetail);
  if (state.showKind === "spell") details.push(s.spellDetail);
  if (state.redFlag && main !== s.redFlagPhrase) details.push(s.redFlagPhrase);
  if (state.answer && main !== s.answers[state.answer])
    details.push(fill(s.capturedAnswer, { answer: s.answers[state.answer] }));
  if (state.who && state.who !== "me" && s.whoPhrases[state.who]) details.push(s.whoPhrases[state.who]);
  if (state.temperature && main !== state.temperature)
    details.push(fill(s.tempSentence, { n: state.temperature }));
  if (state.appointment && main !== formatAppointment(state.appointment, lang))
    details.push(fill(s.appointmentSentence, { when: formatAppointment(state.appointment, lang) }));
  if (state.number && main !== state.number)
    details.push(fill(s.numberSentence, { n: state.number }));
  if (state.area && s.areas[state.area]) details.push(fill(s.areaSentence, { area: s.areas[state.area] }));
  if (state.duration && s.durations[state.duration])
    details.push(fill(s.durationSentence, { duration: s.durations[state.duration] }));
  if (state.pain != null) details.push(fill(s.painSentence, { n: state.pain }));
  if (state.painQuality && s.painQuality[state.painQuality])
    details.push(fill(s.painQualitySentence, { quality: s.painQuality[state.painQuality] }));
  if (state.childAge || state.childWeight)
    details.push(fill(s.childSentence, { age: state.childAge || "—", weight: state.childWeight || "—" }));
  var needKeys = Object.keys(state.needs).filter(function (k) { return state.needs[k] && s.needs[k]; });
  if (needKeys.length)
    details.push(fill(s.needSentence, { needs: listJoin(needKeys.map(function (k) { return s.needs[k]; }), lang) }));
  if (!(state.answer === "yes" || state.answer === "no") && state.showKind !== "teachback")
    details.push(s.help);
  var nt = notesText(lang, notesOverride);
  var noteLines = nt.notes ? nt.notes.split("\n") : [];
  return { main: main, detail: details.join(" "), notes: nt.notes, hasWarning: nt.hasWarning,
    speakParts: [main].concat(details, noteLines),
    speakPartsShort: [main].concat(details) };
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
    question: state.question, questionSearch: state.questionSearch, spellText: state.spellText,
    childAge: state.childAge, childWeight: state.childWeight, bloodType: state.bloodType,
    teachBack: Object.keys(state.teachBack).filter(function (k) { return state.teachBack[k]; }),
    allergyStatus: state.allergyStatus, medStatus: state.medStatus,
    consent: state.consent, teachBackAt: state.teachBackAt,
    pregnantAnswer: state.pregnantAnswer,
    allergyText: state.sharedCard ? "" : (state.allergyText || ""),
    medText: state.sharedCard ? "" : (state.medText || ""),
    qaLog: (state.qaLog || []).slice(-30).map(function (e) { return { q: e.q, a: e.a, t: e.t || "" }; }),
    capturedAnswer: state.capturedAnswer, capturedQuestion: state.capturedQuestion,
    trend: state.trend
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

function validChildWeight(value) {
  var n = parseFloat(String(value || "").replace(",", "."));
  return isFinite(n) && n > 0 && n <= 150 ? String(Math.round(n * 10) / 10) : "";
}
function icsText(appointment, summary) {
  var v = validAppointment(appointment);
  if (!v) return "";
  var start = v.replace(/[-:]/g, "") + "00";
  var d = new Date(v); d.setHours(d.getHours() + 1);
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  var end = d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + "T" + pad(d.getHours()) + pad(d.getMinutes()) + "00";
  var esc = String(summary || "BridgeWords appointment").replace(/[\\;,\n]/g, " ").slice(0, 120);
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//BridgeWords//EN", "BEGIN:VEVENT",
    "UID:bridgewords-" + start + "@offline", "DTSTART:" + start, "DTEND:" + end,
    "SUMMARY:" + esc, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
}
function familyUpdateText(lang) {
  var s = STR[lang];
  var msg = buildMessage(lang, {});
  return fill(s.familyUpdateTemplate, { summary: (msg.main + " " + msg.detail).trim() });
}
function handoverText(lang, notesOverride) {
  var s = STR[lang];
  var nt = notesText(lang, notesOverride);
  return s.handoverSentence + (nt.notes ? "\n" + nt.notes : "");
}
function teachBackText(lang) {
  var s = STR[lang];
  var items = Object.keys(state.teachBack).filter(function (k) { return state.teachBack[k] && s.teachBackItems[k]; })
    .map(function (k) { return s.teachBackItems[k]; });
  return items.length ? fill(s.teachBackConfirm, { items: listJoin(items, lang) }) : "";
}

/* --- Staff round: structured summary, Q&A log, shared-device reset --- */
function safetyFlags(lang) {
  var s = STR[lang];
  var flags = [];
  if (state.medPicks && state.medPicks.blood_thinner) flags.push(s.flagBloodThinner);
  if (state.redFlag) flags.push(s.redFlagPhrase);
  if (state.pregnantAnswer || state.emergency === "pregnant_pain" ||
      ["labor_contractions","waters_broke","pregnant_bleeding"].indexOf(state.scenario) >= 0)
    flags.push(s.flagPregnant);
  return flags;
}
function staffSummary(lang, notesOverride, now) {
  var s = STR[lang];
  var msg = buildMessage(lang, notesOverride);
  var when = now instanceof Date ? now : new Date();
  var time = "";
  try { time = when.toLocaleTimeString(LANG_META[lang].speech, { hour: "2-digit", minute: "2-digit" }); }
  catch (e) { time = when.toISOString().slice(11, 16); }
  var rows = [{ label: s.cardTime.replace("{time}", time), value: "", warn: false }];
  rows.push({ label: s.sumComplaint, value: complaintText(lang) || msg.main, warn: false });
  if (state.duration && s.durations[state.duration])
    rows.push({ label: s.sumOnset, value: s.durations[state.duration], warn: false });
  if (state.area && s.areas[state.area])
    rows.push({ label: s.sumArea, value: s.areas[state.area], warn: false });
  if (state.pain != null)
    rows.push({ label: s.sumPain, value: state.pain + "/10" +
      (state.painQuality && s.painQuality[state.painQuality] ? " · " + s.painQuality[state.painQuality] : ""),
      warn: state.pain >= 7 });
  if (state.who && state.who !== "me" && s.whoLabels[state.who])
    rows.push({ label: s.sumWho, value: s.whoLabels[state.who], warn: false });
  if (state.childAge || state.childWeight)
    rows.push({ label: s.sumChild, warn: false, value: fill(s.childSentence,
      { age: state.childAge || "—", weight: state.childWeight || "—" }) +
      (state.childWeight ? " (" + Math.round(Number(state.childWeight) * 2.20462) + " lb)" : "") });
  var allergyPicks = notesOverride && notesOverride.allergyPicks ? notesOverride.allergyPicks : state.allergyPicks;
  var medPicks = notesOverride && notesOverride.medPicks ? notesOverride.medPicks : state.medPicks;
  var condPicks = notesOverride && notesOverride.conditionPicks ? notesOverride.conditionPicks : state.conditionPicks;
  var allergyFree = notesOverride ? (notesOverride.allergies || "") : "";
  var medFree = notesOverride ? (notesOverride.medications || "") : "";
  var allergyParts = state.sharedCard ? [] : selectedLabels(s.allergyOptions, allergyPicks, lang);
  if (allergyFree && !state.sharedCard) allergyParts.push(allergyFree);
  var medParts = state.sharedCard ? [] : selectedLabels(s.medOptions, medPicks, lang);
  if (medFree && !state.sharedCard) medParts.push(medFree);
  var condParts = state.sharedCard ? [] : selectedLabels(s.conditions, condPicks, lang);
  rows.push({ label: s.sumAllergies, warn: allergyParts.length > 0 || state.allergyStatus !== "none",
    value: allergyParts.length ? listJoin(allergyParts, lang)
      : state.allergyStatus === "none" ? s.allergyNone : s.allergyUnknown });
  rows.push({ label: s.sumMeds, warn: state.medStatus !== "none" && !medParts.length,
    value: medParts.length ? listJoin(medParts, lang)
      : state.medStatus === "none" ? s.medsNone : s.medsUnknown });
  if (condParts.length) rows.push({ label: s.sumConditions, value: listJoin(condParts, lang), warn: false });
  if (state.bloodType) rows.push({ label: s.sumBlood, value: state.bloodType, warn: false });
  var needKeys = Object.keys(state.needs).filter(function (k) { return state.needs[k] && s.needs[k]; });
  if (needKeys.length) rows.push({ label: s.sumNeeds,
    value: listJoin(needKeys.map(function (k) { return s.needs[k]; }), lang), warn: false });
  if (state.temperature) rows.push({ label: s.sumTemp, value: tempBoth(state.temperature), warn: false });
  if (state.appointment) {
    var apptPast = new Date(state.appointment) < when;
    rows.push({ label: s.sumVisit, warn: apptPast,
      value: formatAppointment(state.appointment, lang) + (apptPast ? " · " + s.appointmentPast : "") });
  }
  var modes = [];
  if (state.deafMode) modes.push(s.modeDeaf);
  if (state.interpreterRequest || state.needs.interpreter) modes.push(s.modeInterpreter);
  if (modes.length) rows.push({ label: s.sumModes, value: listJoin(modes, lang), warn: false });
  if (state.consent) rows.push({ label: s.sumConsent, warn: state.consent.value !== "yes",
    value: (state.consent.value === "yes" ? s.consentYes
      : state.consent.value === "no" ? s.consentNo : s.consentAsk) +
      (state.consent.time ? " · " + state.consent.time : "") });
  var tb = teachBackText(lang);
  if (tb) rows.push({ label: s.sumTeachBack, warn: false,
    value: tb + (state.teachBackAt ? " · " + state.teachBackAt : "") });
  return { rows: rows, flags: safetyFlags(lang), time: time };
}
function tempBoth(value) {
  var m = /^(\d+(?:\.\d)?)°([CF])$/.exec(String(value || ""));
  if (!m) return String(value || "");
  var n = parseFloat(m[1]);
  var other = m[2] === "C" ? (Math.round((n * 9 / 5 + 32) * 10) / 10) + "°F"
    : (Math.round(((n - 32) * 5 / 9) * 10) / 10) + "°C";
  return m[1] + "°" + m[2] + " (" + other + ")";
}
function answerOptionsFor(questionKey) {
  var type = QUESTION_ANSWERS[questionKey];
  if (!type) return [];
  var en = STR.en;
  function pref(prefix, dict) {
    return Object.keys(dict).map(function (k) { return prefix + ":" + k; });
  }
  switch (type) {
    case "area": return pref("area", en.areas).concat(["point_here"]);
    case "duration": return pref("duration", en.durations).concat(["not_sure"]);
    case "time": return ["choice:this_morning", "duration:today", "choice:last_night",
      "choice:yesterday", "duration:days", "not_sure"];
    case "trend": return ["better", "same", "worse", "not_sure"];
    case "yesno": return ["yes", "no", "not_sure"];
    case "yesno_side": return ["yes", "no", "left_side", "right_side", "not_sure"];
    case "yesno_private": return ["yes", "no", "private", "not_sure"];
    case "freq": return ["yes", "sometimes", "no"];
    case "statement": return ["understood", "dont_understand", "write_down"];
    case "allergy": return pref("allergy", en.allergyOptions).concat(["none", "unknown"]);
    case "meds": return pref("med", en.medOptions).concat(["none", "unknown"]);
    case "condition2": return ["condition:diabetes", "condition:hypertension",
      "choice:neither", "not_sure"];
    case "blood": return ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]
      .map(function (t) { return "blood:" + t; }).concat(["unknown"]);
    case "infection": return ["choice:cough", "choice:rash", "choice:recent_travel", "choice:neither"];
    case "fall": return ["choice:fallen", "choice:unsteady", "choice:neither"];
    case "home": return ["choice:alone", "choice:with_family", "choice:home_help"];
    case "metal": return ["choice:metal_implant", "choice:pacemaker", "choice:neither", "not_sure"];
    case "contact": return ["choice:family", "choice:friend", "choice:nobody", "choice:call_number"];
    case "child": return ["not_sure"];
    default: return [];
  }
}
function answerLabel(lang, value, questionKey) {
  var s = STR[lang];
  var v = String(value || "");
  if (/^pain:\d+$/.test(v)) return s.sumPain + " " + v.slice(5) + "/10";
  var cm = /^child:([^|]{1,24})\|(\d+(?:\.\d)?)$/.exec(v);
  if (cm) return fill(s.childSentence, { age: cm[1], weight: cm[2] });
  var m = /^(\w+):(.+)$/.exec(v);
  if (m) {
    var dicts = { area: s.areas, duration: s.durations, allergy: s.allergyOptions,
      med: s.medOptions, condition: s.conditions, choice: s.choices };
    if (m[1] === "blood") return m[2];
    if (dicts[m[1]] && dicts[m[1]][m[2]]) return dicts[m[1]][m[2]];
  }
  if (v === "none") return questionKey === "meds" ? s.noMedsChip : s.noAllergiesChip;
  if (v === "unknown") return s.dontKnowChip;
  return s.answers[v] || v;
}
function applyAnswerSideEffects(questionKey, value) {
  var m = /^(\w+):(.+)$/.exec(String(value || ""));
  if (m) {
    if (m[1] === "area") state.area = m[2];
    else if (m[1] === "duration" && questionKey === "when") state.duration = m[2];
    else if (m[1] === "allergy") { state.allergyPicks[m[2]] = true; state.allergyStatus = null; }
    else if (m[1] === "med") { state.medPicks[m[2]] = true; state.medStatus = null; }
    else if (m[1] === "choice" && m[2] === "neither" && questionKey === "diabetes_bp") state.conditionPicks = {};
    else if (m[1] === "condition") state.conditionPicks[m[2]] = true;
    else if (m[1] === "blood") state.bloodType = m[2];
    else if (m[1] === "choice" && m[2] === "cough" && !state.symptom) state.symptom = "cough";
    else if (m[1] === "choice" && m[2] === "rash" && !state.symptom) state.symptom = "rash";
    return;
  }
  if (value === "none" && questionKey === "allergy") {
    state.allergyStatus = "none"; state.allergyPicks = {}; state.allergyText = "";
  } else if (value === "none" && questionKey === "meds") {
    state.medStatus = "none"; state.medPicks = {}; state.medText = "";
  } else if (value === "unknown" && questionKey === "allergy") {
    state.allergyStatus = "unknown"; state.allergyPicks = {}; state.allergyText = "";
  } else if (value === "unknown" && questionKey === "meds") {
    state.medStatus = "unknown"; state.medPicks = {}; state.medText = "";
  } else if (value === "unknown" && questionKey === "blood_type_q") state.bloodType = "";
  else if (questionKey === "blood_thinners" && value === "yes") {
    state.medPicks.blood_thinner = true; state.medStatus = null;
  } else if (questionKey === "blood_thinners" && value === "no") {
    delete state.medPicks.blood_thinner;
  } else if (questionKey === "pregnant") state.pregnantAnswer = value === "yes";
  else if (questionKey === "getting_worse") {
    state.trend = value;
    if (value === "same" && (state.answer === "worse" || state.answer === "better")) state.answer = null;
  }
}
function revertAnswerSideEffects(questionKey, value) {
  var m = /^(\w+):(.+)$/.exec(String(value || ""));
  if (m) {
    if (m[1] === "area" && state.area === m[2]) state.area = null;
    else if (m[1] === "duration" && state.duration === m[2]) state.duration = null;
    else if (m[1] === "allergy") delete state.allergyPicks[m[2]];
    else if (m[1] === "med") delete state.medPicks[m[2]];
    else if (m[1] === "condition") delete state.conditionPicks[m[2]];
    else if (m[1] === "blood" && state.bloodType === m[2]) state.bloodType = "";
    else if (m[1] === "choice" && m[2] === "cough" && state.symptom === "cough") state.symptom = null;
    else if (m[1] === "choice" && m[2] === "rash" && state.symptom === "rash") state.symptom = null;
    return;
  }
  if ((value === "none" || value === "unknown") && questionKey === "allergy") state.allergyStatus = null;
  else if ((value === "none" || value === "unknown") && questionKey === "meds") state.medStatus = null;
  else if (questionKey === "blood_thinners" && value === "yes") delete state.medPicks.blood_thinner;
  else if (questionKey === "pregnant") state.pregnantAnswer = false;
  else if (questionKey === "getting_worse") state.trend = null;
}
function recordAnswer(questionKey, answerKey, now) {
  var isPain = questionKey === "pain_score";
  if (!isPain && !STR.en.questions[questionKey]) return state.qaLog;
  var valid = isPain ? /^pain:([0-9]|10)$/.test(String(answerKey))
    : answerOptionsFor(questionKey).indexOf(answerKey) >= 0 ||
      ["dont_understand", "write_down", "not_sure"].indexOf(answerKey) >= 0 ||
      (questionKey === "child_weight_q" && /^child:[^|]{1,24}\|\d+(?:\.\d)?$/.test(String(answerKey)) &&
        !!validChildWeight(String(answerKey).split("|")[1]));
  if (!valid) return state.qaLog;
  var existing = -1;
  for (var i = state.qaLog.length - 1; i >= 0; i--)
    if (state.qaLog[i].q === questionKey) { existing = i; break; }
  if (existing >= 0 && state.qaLog[existing].a === answerKey) return state.qaLog;
  if (existing >= 0) {
    // Correcting a mis-tap: roll the old answer back, keep one record.
    revertAnswerSideEffects(questionKey, state.qaLog[existing].a);
    state.qaLog.splice(existing, 1);
  }
  if (isPain) state.pain = Number(String(answerKey).slice(5));
  applyAnswerSideEffects(questionKey, answerKey);
  var when = now instanceof Date ? now : new Date();
  var t = "";
  try { t = when.toLocaleTimeString(STR.en ? "en-GB" : "en", { hour: "2-digit", minute: "2-digit" }); }
  catch (e) { t = when.toISOString().slice(11, 16); }
  state.qaLog.push({ q: questionKey, a: answerKey, t: t });
  if (state.qaLog.length > 30) state.qaLog.shift();
  return state.qaLog;
}
function nextSuggestedQuestion() {
  var asked = {};
  state.qaLog.forEach(function (e) { asked[e.q] = true; });
  var order = TOP_QUESTIONS.concat(
    QUESTION_GROUPS.triage, QUESTION_GROUPS.history,
    QUESTION_GROUPS.safety, QUESTION_GROUPS.logistics);
  for (var i = 0; i < order.length; i++)
    if (!asked[order[i]] && order[i] !== state.question) return order[i];
  return null;
}
function swapLanguages() {
  var tmp = state.patientLang;
  state.patientLang = state.clinicLang;
  state.clinicLang = tmp;
  return { patientLang: state.patientLang, clinicLang: state.clinicLang };
}
function chartText(lang, notesOverride, now) {
  var s = STR[lang];
  var sum = staffSummary(lang, notesOverride, now);
  var lines = ["BridgeWords — " + s.staffSummaryTitle];
  sum.flags.forEach(function (f) { lines.push(f); });
  sum.rows.forEach(function (r) { lines.push(r.value ? r.label + ": " + r.value : r.label); });
  if (state.qaLog.length) {
    lines.push(s.qaLogTitle + ":");
    state.qaLog.forEach(function (e) {
      lines.push("- " + (e.q === "pain_score" ? s.painAsk : s.questions[e.q]) + " → " + answerLabel(lang, e.a, e.q) +
        (e.t ? " · " + e.t : ""));
    });
  }
  lines.push(s.staffTrust);
  return lines.join("\n");
}
function filterQuestions(query) {
  var q = String(query || "").trim().toLowerCase();
  var all = Object.keys(STR.en.questions);
  if (!q) return all;
  return all.filter(function (k) {
    return STR[state.clinicLang].questions[k].toLowerCase().indexOf(q) >= 0 ||
           STR[state.patientLang].questions[k].toLowerCase().indexOf(q) >= 0 ||
           k.indexOf(q) >= 0;
  });
}
function resetCardSelections() {
  state.symptom = null; state.area = null; state.pain = null; state.needs = {};
  state.duration = null; state.emergency = null; state.answer = null;
  state.scenario = null; state.number = ""; state.who = null;
  state.painQuality = null; state.appointment = ""; state.temperature = "";
  state.allergyPicks = {}; state.medPicks = {}; state.conditionPicks = {};
  state.allergyStatus = null; state.medStatus = null;
  state.allergyText = ""; state.medText = "";
  state.showText = ""; state.showKind = ""; state.redFlag = false;
  state.interpreterRequest = false; state.spellText = ""; state.question = "where";
  state.childAge = ""; state.childWeight = ""; state.bloodType = "";
  state.teachBack = {}; state.teachBackAt = ""; state.consent = null;
  state.pregnantAnswer = false; state.qaLog = []; state.capturedAnswer = null;
  state.capturedQuestion = null; state.trend = null;
  state.questionSearch = ""; state.recentQuestions = []; state.sharedCard = false;
}
function wipePatientData(opts) {
  opts = opts || {};
  var keepClinic = state.clinicLang;
  var keepPatient = state.patientLang;
  resetCardSelections();
  state.clinicLang = keepClinic;
  state.patientLang = opts.keepPatientLang ? keepPatient : keepClinic;
  if (!opts.keepPrefs) { state.deafMode = false; state.pictogram = false; state.oneHand = false; }
  undoStack = [];
  if (typeof pendingRestore !== "undefined") pendingRestore = null;
  var patientKeys = ["bridgewords.allergies", "bridgewords.medications",
    "bridgewords.allergyPicks", "bridgewords.medPicks", "bridgewords.conditionPicks",
    "bridgewords.recent", "bridgewords.favorites", "bridgewords.recentQuestions",
    "bridgewords.interpreterPhone", "bridgewords.address", "bridgewords.emergencyCountry"];
  if (!opts.keepPrefs) patientKeys = patientKeys.concat(["bridgewords.deafMode",
    "bridgewords.pictogram", "bridgewords.easyMode",
    "bridgewords.largeText", "bridgewords.sunlight", "bridgewords.reduceMotion",
    "bridgewords.oneHand"]);
  if (opts.eraseAllStorage) {
    try {
      var doomed = [];
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf("bridgewords.") === 0) doomed.push(k);
      }
      doomed.forEach(function (key) { localStorage.removeItem(key); });
    } catch (e) { /* private mode */ }
  } else {
    patientKeys.forEach(function (key) { storage.remove(key); });
    storage.set("bridgewords.patientLang", state.patientLang);
    storage.set("bridgewords.clinicLang", state.clinicLang);
    if (state.kiosk) storage.set("bridgewords.kiosk", "1");
  }
  if (typeof document !== "undefined") {
    suppressRecentOnce = true;
    if (!opts.keepPrefs) {
      document.body.classList.remove("easy-mode", "large-text", "xlarge-text",
        "sunlight", "reduce-motion", "one-hand");
      document.documentElement.style.fontSize = "100%";
    }
    if (!opts.keepPrefs) document.body.classList.remove("deaf-mode", "pictogram-mode");
    ["allergies", "medications", "interpreter-phone", "address-input", "typed-input",
     "appointment-input", "temperature-input", "child-age", "child-weight",
     "capture-child-age", "capture-child-weight", "question-search"].forEach(function (id) {
      var el = $(id); if (el) el.value = "";
    });
    var bt = $("blood-type"); if (bt) bt.value = "";
    var unit = $("capture-child-unit"); if (unit) unit.value = "kg";
    var country = $("emergency-country"); if (country) country.value = "-1";
    var emResult = $("emergency-result"); if (emResult) emResult.hidden = true;
    var emCall = $("emergency-call"); if (emCall) emCall.removeAttribute("href");
    var callLink = $("interpreter-call");
    if (callLink) { callLink.hidden = true; callLink.removeAttribute("href"); }
    ["copy-status", "staff-status", "journey-status", "profile-status",
     "langpack-status", "saved-indicator", "captured-answer"].forEach(function (id) {
      var el = $(id); if (el) el.textContent = "";
    });
    var banner = $("restored-banner"); if (banner) banner.hidden = true;
    var inline = $("emergency-inline"); if (inline) inline.hidden = true;
    var strip = $("emergency-strip"); if (strip) strip.setAttribute("aria-expanded", "false");
    var pl = $("patient-lang"); if (pl) pl.value = state.patientLang;
    var cl = $("clinic-lang"); if (cl) cl.value = state.clinicLang;
    var pain = $("pain"); if (pain) pain.value = 0;
    ["large-text", "sunlight-mode", "reduce-motion", "easy-mode", "sunlight-quick",
     "one-hand-mode", "deaf-mode", "pictogram-mode"].forEach(function (id) {
      var b = $(id); if (b && !opts.keepPrefs) b.setAttribute("aria-pressed", "false");
    });
    if (typeof syncInputsFromState === "function") syncInputsFromState();
  }
  return keepClinic;
}
function resetForNextPatient() {
  return wipePatientData({ keepClinicLang: true });
}

function validQaEntry(e) {
  if (!e || typeof e !== "object" || Array.isArray(e)) return null;
  var q = e.q, a = e.a;
  if (typeof a !== "string" || a.length > 60) return null;
  var ok = q === "pain_score" ? /^pain:([0-9]|10)$/.test(a)
    : !!STR.en.questions[q] && (answerOptionsFor(q).indexOf(a) >= 0 ||
      ["dont_understand", "write_down", "not_sure"].indexOf(a) >= 0 ||
      (q === "child_weight_q" && /^child:[^|]{1,24}\|\d+(?:\.\d)?$/.test(a)));
  if (!ok) return null;
  return { q: q, a: a, t: typeof e.t === "string" ? e.t.slice(0, 8) : "" };
}
function validSnapshot(snap) {
  if (!snap || typeof snap !== "object" || Array.isArray(snap)) return null;
  var en = STR.en;
  function pick(value, dict) { return typeof value === "string" && dict[value] ? value : null; }
  function pickList(value, dict) {
    if (!Array.isArray(value)) return [];
    var seen = {}, out = [];
    value.forEach(function (k) {
      if (typeof k === "string" && dict[k] && !seen[k]) { seen[k] = true; out.push(k); }
    });
    return out;
  }
  function str(value, max) { return typeof value === "string" ? value.slice(0, max) : ""; }
  var qaLog = (Array.isArray(snap.qaLog) ? snap.qaLog : [])
    .map(validQaEntry).filter(Boolean).slice(-30);
  var captured = validQaEntry({ q: snap.capturedQuestion, a: snap.capturedAnswer, t: "" });
  return {
    patientLang: STR[snap.patientLang] ? snap.patientLang : "zh",
    clinicLang: STR[snap.clinicLang] ? snap.clinicLang : "en",
    symptom: pick(snap.symptom, en.symptoms),
    area: pick(snap.area, en.areas),
    pain: (typeof snap.pain === "number" && isFinite(snap.pain))
      ? Math.min(10, Math.max(0, Math.round(snap.pain))) : null,
    needs: pickList(snap.needs, en.needs),
    duration: pick(snap.duration, en.durations),
    emergency: pick(snap.emergency, en.emergency),
    answer: pick(snap.answer, en.answers),
    scenario: pick(snap.scenario, en.scenarioPhrases),
    number: (typeof snap.number === "string" || typeof snap.number === "number")
      ? String(snap.number).replace(/[^0-9]/g, "").slice(0, 12) : "",
    allergyPicks: pickList(snap.allergyPicks, en.allergyOptions),
    medPicks: pickList(snap.medPicks, en.medOptions),
    who: pick(snap.who, en.whoLabels),
    painQuality: pick(snap.painQuality, en.painQuality),
    conditionPicks: pickList(snap.conditionPicks, en.conditions),
    appointment: validAppointment(snap.appointment),
    temperature: validTemperature(snap.temperature),
    showText: str(snap.showText, 300),
    showKind: ["typed", "address", "spell", "handover", "teachback"].indexOf(snap.showKind) >= 0 ? snap.showKind : "",
    redFlag: snap.redFlag === true,
    interpreterRequest: snap.interpreterRequest === true,
    question: pick(snap.question, en.questions) || "where",
    questionSearch: str(snap.questionSearch, 60),
    spellText: str(snap.spellText, 60),
    childAge: str(snap.childAge, 24),
    childWeight: validChildWeight(snap.childWeight),
    bloodType: ["A+","A-","B+","B-","AB+","AB-","O+","O-"].indexOf(snap.bloodType) >= 0 ? snap.bloodType : "",
    teachBack: pickList(snap.teachBack, en.teachBackItems),
    allergyStatus: ["none","unknown"].indexOf(snap.allergyStatus) >= 0 ? snap.allergyStatus : null,
    medStatus: ["none","unknown"].indexOf(snap.medStatus) >= 0 ? snap.medStatus : null,
    consent: (snap.consent && typeof snap.consent === "object" &&
        ["yes","no","ask"].indexOf(snap.consent.value) >= 0)
      ? { value: snap.consent.value, time: str(snap.consent.time, 8) } : null,
    teachBackAt: str(snap.teachBackAt, 8),
    pregnantAnswer: snap.pregnantAnswer === true,
    allergyText: str(snap.allergyText, 120),
    medText: str(snap.medText, 120),
    qaLog: qaLog,
    capturedAnswer: captured ? captured.a : null,
    capturedQuestion: captured ? captured.q : null,
    trend: ["better", "same", "worse", "not_sure"].indexOf(snap.trend) >= 0 ? snap.trend : null
  };
}
function hasCardSelections(snap) {
  var v = validSnapshot(snap);
  if (!v) return false;
  return !!(v.symptom || v.area || (v.pain != null && v.pain > 0) || v.needs.length ||
    v.duration || v.emergency || v.answer || v.scenario || v.number || v.who ||
    v.painQuality || v.appointment || v.temperature || v.showText || v.redFlag ||
    v.interpreterRequest || v.spellText || v.allergyPicks.length || v.medPicks.length ||
    v.conditionPicks.length || v.childAge || v.childWeight || v.bloodType ||
    v.teachBack.length || v.consent || v.allergyStatus || v.medStatus ||
    v.allergyText || v.medText || v.qaLog.length || v.capturedAnswer || v.trend ||
    v.showKind === "handover" || v.showKind === "teachback");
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
  state.question = v.question; state.questionSearch = v.questionSearch || ""; state.spellText = v.spellText;
  state.childAge = v.childAge; state.childWeight = v.childWeight; state.bloodType = v.bloodType;
  state.teachBack = {}; v.teachBack.forEach(function (k) { state.teachBack[k] = true; });
  state.allergyStatus = v.allergyStatus; state.medStatus = v.medStatus;
  state.consent = v.consent; state.teachBackAt = v.teachBackAt;
  state.pregnantAnswer = v.pregnantAnswer;
  state.allergyText = v.allergyText; state.medText = v.medText;
  state.qaLog = v.qaLog; state.capturedAnswer = v.capturedAnswer;
  state.capturedQuestion = v.capturedQuestion; state.trend = v.trend;
  state.sharedCard = false;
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
  if (state.sharedCard) return false;
  var ok = storage.set("bridgewords.recent", JSON.stringify(snapshotState()));
  var el = typeof document !== "undefined" ? $("saved-indicator") : null;
  if (el) {
    el.textContent = ok ? STR[state.patientLang].savedOnPhone : STR[state.patientLang].savedFailed;
    el.setAttribute("data-save-ok", ok ? "1" : "0");
  }
  return ok;
}
function persistPatientNotes() {
  if (state.sharedCard || suppressRecentOnce) return;
  storage.set("bridgewords.allergyPicks", JSON.stringify(Object.keys(state.allergyPicks).filter(function (k) { return state.allergyPicks[k]; })));
  storage.set("bridgewords.medPicks", JSON.stringify(Object.keys(state.medPicks).filter(function (k) { return state.medPicks[k]; })));
  storage.set("bridgewords.conditionPicks", JSON.stringify(Object.keys(state.conditionPicks).filter(function (k) { return state.conditionPicks[k]; })));
  storage.set("bridgewords.allergies", state.allergyText || "");
  storage.set("bridgewords.medications", state.medText || "");
  storage.set("bridgewords.patientLang", state.patientLang);
  storage.set("bridgewords.clinicLang", state.clinicLang);
}

/* --- Speech voice picking (pure helper, unit-tested) --- */
function voiceLang(v) {
  return ((v && v.lang) || "").toLowerCase().replace(/_/g, "-");
}
/* Related codes Android TTS engines actually report: Chinese voices are
   often cmn-CN / zh-Hans / yue-HK, Spanish es-419, Arabic ar-EG etc.
   Exact zh-CN/en-US matching alone misses installed voices. */
var SPEECH_RELATED = {
  zh: ["cmn", "yue", "zho", "chi"], en: ["eng"], es: ["spa"],
  ar: ["ara"], fr: ["fra", "fre"], vi: ["vie"]
};
function pickVoice(voices, lang) {
  var plan = resolveSpeechPlan(voices, lang);
  return plan.tier === "default" || plan.tier === "none" ? null : plan.voice;
}
/* Multi-level fallback so read-aloud degrades instead of going silent:
   exact lang -> same base language -> related code -> device default
   voice reading the original text -> no voices at all (system picks
   by base lang tag). utterLang always matches the chosen voice, so
   the engine never rejects the utterance as language-unavailable. */
function resolveSpeechPlan(voices, lang) {
  var want = (LANG_META[lang] ? LANG_META[lang].speech : lang).toLowerCase();
  var base = want.split("-")[0];
  var related = SPEECH_RELATED[base] || [];
  if (!voices || !voices.length)
    return { voice: null, utterLang: base, tier: "none" };
  var exact = null, prefix = null, rel = null, dflt = null;
  var NAME_HINTS = {
    zh: ["chinese", "mandarin", "cantonese", "中文", "普通话", "粤语"],
    en: ["english"], es: ["spanish", "español", "espanol"],
    ar: ["arabic", "العربية"], fr: ["french", "français", "francais"],
    vi: ["vietnamese", "tiếng việt"]
  };
  voices.forEach(function (v) {
    var vl = voiceLang(v), vb = vl.split("-")[0];
    if (!vl && v.name) {
      var nm = String(v.name).toLowerCase();
      (NAME_HINTS[base] || []).forEach(function (h) {
        if (nm.indexOf(h) >= 0 && !rel) rel = v;
      });
    }
    if (vl === want && !exact) exact = v;
    else if (vb === base && !prefix) prefix = v;
    else if (related.indexOf(vb) >= 0 && !rel) rel = v;
    if (v.default && !dflt) dflt = v;
  });
  if (exact) return { voice: exact, utterLang: exact.lang, tier: "exact" };
  if (prefix) return { voice: prefix, utterLang: prefix.lang, tier: "base" };
  if (rel) return { voice: rel, utterLang: rel.lang || want, tier: "related" };
  var fallback = dflt || voices[0];
  return { voice: fallback, utterLang: fallback.lang || base, tier: "default" };
}
function voiceDiagnostic(voices) {
  var list = ["en", "zh", "es", "ar", "fr", "vi"].map(function (code) {
    var ok = !!pickVoice(voices, code);
    return LANG_META[code].name + (ok ? " \u2713" : " \u2717");
  }).join(" \u00b7 ");
  return { count: voices ? voices.length : 0, list: list };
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

var COUNTRY_NAMES = {
  zh: ["中国","美国 / 加拿大","英国 / 爱尔兰","欧洲大部分地区（欧盟）","澳大利亚","新西兰","日本","韩国","印度","巴西","墨西哥","新加坡","泰国","越南","菲律宾","印度尼西亚","马来西亚","阿联酋","瑞士","以色列","土耳其","南非"],
  es: ["China","Estados Unidos / Canadá","Reino Unido / Irlanda","La mayor parte de Europa (UE)","Australia","Nueva Zelanda","Japón","Corea del Sur","India","Brasil","México","Singapur","Tailandia","Vietnam","Filipinas","Indonesia","Malasia","Emiratos Árabes Unidos","Suiza","Israel","Turquía","Sudáfrica"],
  ar: ["الصين","الولايات المتحدة / كندا","المملكة المتحدة / أيرلندا","معظم أوروبا (الاتحاد الأوروبي)","أستراليا","نيوزيلندا","اليابان","كوريا الجنوبية","الهند","البرازيل","المكسيك","سنغافورة","تايلاند","فيتنام","الفلبين","إندونيسيا","ماليزيا","الإمارات العربية المتحدة","سويسرا","إسرائيل","تركيا","جنوب أفريقيا"],
  fr: ["Chine","États-Unis / Canada","Royaume-Uni / Irlande","La plupart de l’Europe (UE)","Australie","Nouvelle-Zélande","Japon","Corée du Sud","Inde","Brésil","Mexique","Singapour","Thaïlande","Vietnam","Philippines","Indonésie","Malaisie","Émirats arabes unis","Suisse","Israël","Turquie","Afrique du Sud"],
  vi: ["Trung Quốc","Hoa Kỳ / Canada","Vương quốc Anh / Ireland","Hầu hết châu Âu (EU)","Úc","New Zealand","Nhật Bản","Hàn Quốc","Ấn Độ","Brazil","Mexico","Singapore","Thái Lan","Việt Nam","Philippines","Indonesia","Malaysia","Các Tiểu vương quốc Ả Rập Thống nhất","Thụy Sĩ","Israel","Thổ Nhĩ Kỳ","Nam Phi"]
};
function countryName(entry, index, lang) {
  var names = COUNTRY_NAMES[lang];
  return names && names[index] ? names[index] : entry.country;
}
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
  if (state.pain != null && state.pain > 0) out.push(fill(s.painSentence, { n: state.pain }));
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
    address: str(input.address, 200),
    allergyStatus: (!str(input.allergies, 120) && !list(input.allergyPicks, STR.en.allergyOptions).length &&
      ["none", "unknown"].indexOf(input.allergyStatus) >= 0) ? input.allergyStatus : null,
    medStatus: (!str(input.medications, 120) && !list(input.medPicks, STR.en.medOptions).length &&
      ["none", "unknown"].indexOf(input.medStatus) >= 0) ? input.medStatus : null,
    bloodType: ["A+","A-","B+","B-","AB+","AB-","O+","O-"].indexOf(input.bloodType) >= 0 ? input.bloodType : "",
    childAge: str(input.childAge, 24),
    childWeight: validChildWeight(input.childWeight)
  };
}
function validateProfile(obj) {
  if (!obj || typeof obj !== "object" || Array.isArray(obj) || obj.type !== "bridgewords-profile") return null;
  if (obj.version !== 1) return null;
  return makeProfile(obj);
}
function encodeShareHash(text, patientLang, clinicLang) {
  var header = "BW1\t" + (STR[patientLang] ? patientLang : "") + "\t" +
    (STR[clinicLang] ? clinicLang : "") + "\n";
  var body = String(text || "");
  // Cap by encoded size: base64url of UTF-8 bytes must stay within the
  // 4000-char hash limit even for CJK/Arabic text (3 bytes per char).
  var enc = new TextEncoder();
  var budget = 2900 - enc.encode(header).length;
  var bytes = enc.encode(body);
  if (bytes.length > budget) {
    var cut = "";
    var used = 0;
    for (var ch of body) {
      var n = enc.encode(ch).length;
      if (used + n > budget) break;
      used += n; cut += ch;
    }
    body = cut;
    bytes = enc.encode(body);
  }
  var all = enc.encode(header + body);
  var bin = "";
  all.forEach(function (b) { bin += String.fromCharCode(b); });
  return "#card=" + btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function decodeSharePayload(hash) {
  var m = /#card=([A-Za-z0-9_-]{1,4000})(?![A-Za-z0-9_-])/.exec(String(hash || ""));
  if (!m) return null;
  try {
    var b64 = m[1].replace(/-/g, "+").replace(/_/g, "/");
    while (b64.length % 4) b64 += "=";
    var bin = atob(b64), bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    var text = new TextDecoder().decode(bytes).slice(0, 4000);
    var hm = /^BW1\t([a-z]{2,3})?\t([a-z]{2,3})?\n/.exec(text);
    if (hm) return { text: text.slice(hm[0].length),
      patientLang: STR[hm[1]] ? hm[1] : null, clinicLang: STR[hm[2]] ? hm[2] : null };
    return { text: text, patientLang: null, clinicLang: null };
  } catch (e) { return null; }
}
function decodeShareHash(hash) {
  var payload = decodeSharePayload(hash);
  return payload ? payload.text : "";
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

function setLangDir(el, lang) {
  if (!el || !LANG_META[lang]) return;
  el.setAttribute("lang", lang === "zh" ? "zh-CN" : lang);
  el.setAttribute("dir", LANG_META[lang].dir);
}
function scrollBehavior() {
  var reduced = document.body.classList.contains("reduce-motion") ||
    (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  return reduced ? "auto" : "smooth";
}
function openFoldsForSelections() {
  function open(id, yes) { var el = $(id); if (el && yes) el.open = true; }
  open("symptom-more-fold", state.symptom && COMMON_SYMPTOMS.indexOf(state.symptom) < 0);
  open("answer-more-fold", state.answer && CORE_ANSWERS.indexOf(state.answer) < 0);
  open("builder-more", !!(state.area || state.duration || state.pain != null || state.who ||
    state.painQuality || state.emergency || Object.keys(state.needs).some(function (k) { return state.needs[k]; })));
  open("notes-panel", !!(Object.keys(state.allergyPicks).length || Object.keys(state.medPicks).length ||
    Object.keys(state.conditionPicks).length || state.allergyStatus || state.medStatus ||
    state.allergyText || state.medText));
  open("journey-panel", !!(state.childAge || state.childWeight || state.bloodType ||
    Object.keys(state.teachBack).length));
  open("more-panel", !!(state.showText || state.redFlag || state.interpreterRequest ||
    state.deafMode || state.pictogram || state.spellText));
  open("date-temp-fold", !!(state.appointment || state.temperature));
  open("number-fold", !!state.number);
  if (state.scenario) {
    document.querySelectorAll(".scenario-group").forEach(function (d) {
      var group = d.getAttribute("data-group");
      if (SCENARIO_GROUPS[group] && SCENARIO_GROUPS[group].indexOf(state.scenario) >= 0) d.open = true;
    });
  }
}
function renderTiles() {
  var p = STR[state.patientLang];
  var grid = $("symptom-grid");
  var moreGrid = $("symptom-more-grid");
  grid.innerHTML = "";
  if (moreGrid) moreGrid.innerHTML = "";
  Object.keys(SYMPTOM_ICONS).forEach(function (key) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "tile" + (state.symptom === key ? " selected" : "");
    b.setAttribute("aria-pressed", state.symptom === key ? "true" : "false");
    b.setAttribute("data-focus-key", "symptom-" + key);
    b.innerHTML = '<span class="icon" aria-hidden="true">' + SYMPTOM_ICONS[key] + "</span><span></span>";
    b.lastChild.textContent = p.symptoms[key];
    b.addEventListener("click", function () {
      var deselecting = state.symptom === key;
      state.symptom = deselecting ? null : key;
      if (!deselecting) {
        state.emergency = null; state.scenario = null; state.number = ""; state.temperature = ""; state.appointment = ""; state.showText = ""; state.showKind = ""; state.interpreterRequest = false;
      }
      renderAll();
      if (!deselecting) pulseShowButton();
    });
    if (COMMON_SYMPTOMS.indexOf(key) >= 0 || !moreGrid) grid.appendChild(b);
    else moreGrid.appendChild(b);
  });
  var symptomFold = $("symptom-more-fold");
  if (symptomFold && state.symptom && COMMON_SYMPTOMS.indexOf(state.symptom) < 0) symptomFold.open = true;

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
    setLangDir(zone, state.patientLang);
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
  if (qGrid) {
    qGrid.innerHTML = "";
    var visibleQ = filterQuestions(state.questionSearch);
    function questionTile(key) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "tile question-tile" + (state.question === key ? " selected" : "");
      b.setAttribute("data-focus-key", "question-" + key);
      b.setAttribute("aria-pressed", state.question === key ? "true" : "false");
      b.textContent = STR[state.clinicLang].questions[key];
      setLangDir(b, state.clinicLang);
      b.addEventListener("click", function () {
        state.question = key;
        state.capturedAnswer = null;
        state.capturedQuestion = null;
        state.recentQuestions = [key].concat(state.recentQuestions.filter(function (k) { return k !== key; })).slice(0, 3);
        storage.set("bridgewords.recentQuestions", JSON.stringify(state.recentQuestions));
        renderAll();
        if (typeof askClinicQuestion === "function") askClinicQuestion();
        var tapAns = $("staff-tap-answer");
        if (tapAns && !state.deafMode)
          tapAns.scrollIntoView({ behavior: scrollBehavior(), block: "center" });
      });
      return b;
    }
    var topWrap = $("top-questions");
    if (topWrap) {
      topWrap.innerHTML = "";
      TOP_QUESTIONS.forEach(function (key) { topWrap.appendChild(questionTile(key)); });
    }
    var recentWrap = $("recent-questions");
    if (recentWrap) {
      recentWrap.innerHTML = "";
      state.recentQuestions.filter(function (k) { return STR.en.questions[k]; })
        .forEach(function (key) { recentWrap.appendChild(questionTile(key)); });
      var recentBox = $("recent-box");
      if (recentBox) recentBox.hidden = !recentWrap.children.length;
    }
    if (!visibleQ.length) {
      var none = document.createElement("p");
      none.className = "muted no-questions";
      none.textContent = STR[state.clinicLang].noQuestionsFound;
      setLangDir(none, state.clinicLang);
      qGrid.appendChild(none);
    }
    Object.keys(QUESTION_GROUPS).forEach(function (group) {
      var keys = QUESTION_GROUPS[group].filter(function (k) { return visibleQ.indexOf(k) >= 0; });
      if (!keys.length) return;
      var h = document.createElement("h3");
      h.className = "question-group-title";
      h.textContent = STR[state.clinicLang].questionGroups[group];
      qGrid.appendChild(h);
      var row = document.createElement("div");
      row.className = "grid question-row";
      keys.forEach(function (key) { row.appendChild(questionTile(key)); });
      qGrid.appendChild(row);
    });
  }

  ["emergency-grid", "emergency-inline-grid"].forEach(function (gridId) {
  var emGrid = $(gridId);
  if (emGrid) {
    emGrid.innerHTML = "";
    Object.keys(EMERGENCY_ICONS).forEach(function (key) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "chip emergency-chip" + (state.emergency === key ? " selected" : "");
      b.setAttribute("data-focus-key", gridId + "-" + key);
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
  });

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
  var answerMoreGrid = $("answer-more-grid");
  if (answerGrid) {
    answerGrid.innerHTML = "";
    if (answerMoreGrid) answerMoreGrid.innerHTML = "";
    Object.keys(ANSWER_ICONS).forEach(function (key) {
      var answerChip = makeChip(ANSWER_ICONS[key] + " " + p.answers[key],
        state.answer === key, function () {
          state.answer = state.answer === key ? null : key;
          if (state.answer) { state.emergency = null; state.scenario = null; state.number = ""; state.temperature = ""; state.appointment = ""; state.showText = ""; state.showKind = ""; state.interpreterRequest = false; }
          renderAll();
          if (state.answer) showToStaff();
        }, "answer-chip", "answer-" + key);
      if (CORE_ANSWERS.indexOf(key) >= 0 || !answerMoreGrid) answerGrid.appendChild(answerChip);
      else answerMoreGrid.appendChild(answerChip);
    });
    var answerFold = $("answer-more-fold");
    if (answerFold && state.answer && CORE_ANSWERS.indexOf(state.answer) < 0) answerFold.open = true;
  }
  var display = $("number-display");
  if (display) display.textContent = state.number || "—";
  var scenarioWrap = $("scenario-groups");
  if (scenarioWrap) {
    scenarioWrap.innerHTML = "";
    Object.keys(SCENARIO_GROUPS).forEach(function (group) {
      var detailsEl = document.createElement("details");
      detailsEl.className = "scenario-group" +
        (state.scenario && SCENARIO_GROUPS[group].indexOf(state.scenario) >= 0 ? " has-selection" : "");
      detailsEl.setAttribute("data-group", group);
      if (state.scenario && SCENARIO_GROUPS[group].indexOf(state.scenario) >= 0) detailsEl.open = true;
      /* groups without a selection start closed: first screen stays calm */
      var h = document.createElement("summary");
      h.textContent = p.scenarioGroups[group];
      detailsEl.appendChild(h);
      scenarioWrap.appendChild(detailsEl);
      var row = document.createElement("div");
      row.className = "chips scenario-chips";
      SCENARIO_GROUPS[group].forEach(function (key) {
        row.appendChild(makeChip(SCENARIO_ICONS[key] + " " + p.scenarioPhrases[key],
          state.scenario === key, function () {
            var deselecting = state.scenario === key;
            state.scenario = deselecting ? null : key;
            if (deselecting && (key === "no_consent" || key === "consent_interpreter")) state.consent = null;
            if (state.scenario) { state.emergency = null; state.answer = null; state.number = ""; state.temperature = ""; state.appointment = ""; state.showText = ""; state.showKind = ""; state.interpreterRequest = false; }
            if (state.scenario === "no_consent" || state.scenario === "consent_interpreter") {
              var nowC = new Date();
              state.consent = { value: state.scenario === "no_consent" ? "no" : "ask",
                time: nowC.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) };
            }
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
          if (state[cfg[3]][key]) {
            if (cfg[3] === "allergyPicks") state.allergyStatus = null;
            if (cfg[3] === "medPicks") state.medStatus = null;
          }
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
  if (countrySel) {
    if (!countrySel.children.length) {
      var blank = document.createElement("option");
      blank.value = "-1"; blank.textContent = "—";
      countrySel.appendChild(blank);
      EMERGENCY_NUMBERS.forEach(function (e, i) {
        var o = document.createElement("option");
        o.value = String(i);
        countrySel.appendChild(o);
      });
    }
    EMERGENCY_NUMBERS.forEach(function (e, i) {
      var opt = countrySel.children[i + 1];
      if (opt) opt.textContent = countryName(e, i, state.patientLang) + " · " + e.number;
    });
  }
  document.body.classList.toggle("deaf-mode", !!state.deafMode);
  document.body.classList.toggle("pictogram-mode", !!state.pictogram);
  var deafBtn = $("deaf-mode"); if (deafBtn) deafBtn.setAttribute("aria-pressed", state.deafMode ? "true" : "false");
  var picBtn = $("pictogram-mode"); if (picBtn) picBtn.setAttribute("aria-pressed", state.pictogram ? "true" : "false");
  var rfBtn = $("red-flag"); if (rfBtn) rfBtn.setAttribute("aria-pressed", state.redFlag ? "true" : "false");
  var tbGrid = $("teachback-grid");
  if (tbGrid) {
    tbGrid.innerHTML = "";
    Object.keys(p.teachBackItems).forEach(function (key) {
      tbGrid.appendChild(makeChip((state.teachBack[key] ? "✅ " : "⬜ ") + p.teachBackItems[key],
        !!state.teachBack[key], function () { state.teachBack[key] = !state.teachBack[key]; renderAll(); },
        "teachback-chip", "teachback-" + key));
    });
  }
  document.body.classList.toggle("one-hand", !!state.oneHand);
  var ohBtn = $("one-hand-mode"); if (ohBtn) ohBtn.setAttribute("aria-pressed", state.oneHand ? "true" : "false");
  renderWallet();
  updateOfflineBadge();
}
function walletLines(clinicLang, patientLang) {
  var clinic = STR[clinicLang];
  var patient = STR[patientLang];
  var same = clinicLang === patientLang;
  function pair(a, b) { return (same || a === b) ? a : a + "  ·  " + b; }
  return {
    title: "BridgeWords · " + pair(clinic.walletTitle, patient.walletTitle),
    heading: pair(clinic.emergencyPhrases, patient.emergencyPhrases),
    phrases: Object.keys(EMERGENCY_ICONS).map(function (key) {
      return EMERGENCY_ICONS[key] + " " + pair(clinic.emergency[key], patient.emergency[key]);
    })
  };
}
function renderWallet() {
  var wrap = $("wallet-card");
  if (!wrap) return;
  var clinic = STR[state.clinicLang];
  var msg = buildMessage(state.clinicLang);
  var lines = walletLines(state.clinicLang, state.patientLang);
  wrap.innerHTML = "";
  var title = document.createElement("p");
  title.className = "wallet-title";
  title.textContent = lines.title;
  wrap.appendChild(title);
  var help = document.createElement("p");
  help.className = "wallet-help";
  help.textContent = clinic.help + " " + clinic.answers.need_interpreter;
  wrap.appendChild(help);
  var h = document.createElement("p");
  h.className = "wallet-heading";
  h.textContent = lines.heading;
  wrap.appendChild(h);
  var ul = document.createElement("ul");
  lines.phrases.forEach(function (text) {
    var li = document.createElement("li");
    li.textContent = text;
    ul.appendChild(li);
  });
  wrap.appendChild(ul);
  if (msg.notes) {
    var notes = document.createElement("p");
    notes.className = "wallet-notes";
    notes.textContent = clinic.myAllergiesMeds + "\n" + msg.notes;
    wrap.appendChild(notes);
  }
  setLangDir(wrap, state.clinicLang);
}
function updateOfflineBadge() {
  var badge = $("offline-badge");
  if (!badge) return;
  var p = STR[state.patientLang];
  var offline = typeof navigator !== "undefined" && navigator.onLine === false;
  badge.textContent = (offline ? "📴 " + p.offlineNow : p.offlineReady);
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
  function setVal(id, value) {
    var el = $(id);
    if (el && document.activeElement !== el) el.value = value == null ? "" : value;
  }
  if (state.showKind === "typed") setVal("typed-input", state.showText);
  setVal("appointment-input", state.appointment || "");
  setVal("child-age", state.childAge || "");
  setVal("child-weight", state.childWeight || "");
  setVal("capture-child-age", state.childAge || "");
  setVal("capture-child-weight", state.childWeight || "");
  setVal("allergies", state.allergyText || "");
  setVal("medications", state.medText || "");
  setVal("question-search", state.questionSearch || "");
  var bt = $("blood-type"); if (bt) bt.value = state.bloodType || "";
  var temp = $("temperature-input");
  if (temp && document.activeElement !== temp) {
    var m = /^(\d+(?:\.\d)?)°([CF])$/.exec(state.temperature || "");
    temp.value = m ? m[1] : "";
    if (m) $("temp-unit").value = m[2];
  }
  var pl = $("patient-lang"); if (pl) pl.value = state.patientLang;
  var cl = $("clinic-lang"); if (cl) cl.value = state.clinicLang;
  var pain = $("pain");
  if (pain && document.activeElement !== pain) pain.value = state.pain == null ? 0 : state.pain;
  syncShowButtons();
}
function syncShowButtons() {
  function set(id, enabled) { var el = $(id); if (el) el.disabled = !enabled; }
  var typed = $("typed-input"), addr = $("address-input");
  set("typed-show", !!(typed && typed.value.trim()));
  set("address-show", !!(addr && addr.value.trim()));
  set("spell-show", !!state.spellText.trim());
  set("number-show", !!state.number);
  set("pain-clear", state.pain != null);
  var hasAny = hasCardSelections(snapshotState()) ||
    Object.keys(state.allergyPicks).length || Object.keys(state.medPicks).length ||
    state.allergyText || state.medText;
  set("save-favorite", !!hasAny);
  set("show-handover", !!hasAny);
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
      $("pain").value = state.pain == null ? 0 : state.pain;
      syncInputsFromState();
      renderAll();
      openFoldsForSelections();
    });
    var del = document.createElement("button");
    del.type = "button";
    del.className = "ghost favorite-del";
    del.textContent = p.deleteFavorite;
    del.addEventListener("click", function () {
      if (del.getAttribute("data-armed") !== "1") {
        del.setAttribute("data-armed", "1");
        del.classList.add("armed");
        del.textContent = STR[state.patientLang].confirmErase;
        setTimeout(function () { renderFavorites(); }, 4000);
        return;
      }
      var next = loadFavorites();
      next.splice(idx, 1);
      storage.set("bridgewords.favorites", JSON.stringify(next));
      renderFavorites();
      var cs = $("copy-status");
      if (cs) cs.textContent = STR[state.patientLang].favoriteDeleted;
    });
    row.appendChild(use);
    row.appendChild(del);
    wrap.appendChild(row);
  });
}

function renderLanguageButtons() {
  var wrap = $("patient-lang-buttons");
  if (!wrap) return;
  var codes = Object.keys(LANG_META);
  if (wrap.children.length !== codes.length) {
    wrap.innerHTML = "";
    codes.forEach(function (code) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "lang-button";
      b.setAttribute("data-lang", code);
      setLangDir(b, code);
      b.setAttribute("data-focus-key", "lang-" + code);
      b.innerHTML = "<strong></strong><span></span>";
      b.firstChild.textContent = LANG_META[code].name;
      b.lastChild.textContent = LANG_GREETINGS[code] || "";
      b.addEventListener("click", function () {
        state.patientLang = code;
        if (typeof pendingRestore !== "undefined" && pendingRestore)
          pendingRestore.patientLang = code;
        storage.set("bridgewords.patientLang", code);
        var sel = $("patient-lang"); if (sel) sel.value = code;
        renderAll();
      });
      wrap.appendChild(b);
    });
  }
  Array.prototype.slice.call(wrap.children).forEach(function (b) {
    var on = b.getAttribute("data-lang") === state.patientLang;
    b.classList.toggle("selected", on);
    b.setAttribute("aria-pressed", on ? "true" : "false");
  });
}
function renderHandoffAnswers() {
  var wrap = $("handoff-answer-grid");
  if (!wrap) return;
  wrap.innerHTML = "";
  var handoffOptions = answerOptionsFor(state.question).slice();
  ["dont_understand", "write_down", "not_sure"].forEach(function (key) {
    if (handoffOptions.indexOf(key) < 0) handoffOptions.push(key);
  });
  handoffOptions.forEach(function (key) {
    var b = document.createElement("button");
    b.type = "button";
    var selected = state.capturedAnswer === key && state.capturedQuestion === state.question;
    b.className = "handoff-answer" + (selected ? " selected" : "");
    b.setAttribute("aria-pressed", selected ? "true" : "false");
    b.setAttribute("data-focus-key", "handoff-" + key);
    b.innerHTML = "<strong></strong><span></span>";
    b.firstChild.textContent = (ANSWER_ICONS[key] ? ANSWER_ICONS[key] + " " : "") +
      answerLabel(state.patientLang, key, state.question);
    setLangDir(b.firstChild, state.patientLang);
    b.lastChild.textContent = state.clinicLang === state.patientLang ? ""
      : answerLabel(state.clinicLang, key, state.question);
    setLangDir(b.lastChild, state.clinicLang);
    b.addEventListener("click", function () {
      state.capturedAnswer = key;
      state.capturedQuestion = state.question;
      recordAnswer(state.question, key);
      renderAll();
      fillStaffOverlay();
      openFoldsForSelections();
    });
    wrap.appendChild(b);
  });
  var painWrap = $("handoff-pain");
  if (painWrap) painWrap.hidden = !(state.question === "where" || state.question === "pain_score" ||
    state.capturedQuestion === "pain_score");
  if (painWrap && !painWrap.hidden) {
    painWrap.innerHTML = "";
    var painTitle = document.createElement("h2");
    painTitle.textContent = STR[state.clinicLang].painAsk;
    setLangDir(painTitle, state.clinicLang);
    painWrap.appendChild(painTitle);
    var row = document.createElement("div");
    row.className = "capture-pain";
    for (var n = 0; n <= 10; n++) (function (n) {
      var pb = document.createElement("button");
      pb.type = "button";
      pb.className = "pain-btn" + (state.pain === n ? " selected" : "");
      pb.setAttribute("aria-pressed", state.pain === n ? "true" : "false");
      pb.setAttribute("data-focus-key", "handoff-pain-" + n);
      pb.textContent = String(n);
      pb.addEventListener("click", function () {
        state.capturedAnswer = "pain:" + n;
        state.capturedQuestion = "pain_score";
        recordAnswer("pain_score", "pain:" + n);
        renderAll();
        fillStaffOverlay();
      });
      row.appendChild(pb);
    })(n);
    painWrap.appendChild(row);
  }
  var title = $("handoff-title");
  if (title) { title.textContent = STR[state.clinicLang].handoffTitle; setLangDir(title, state.clinicLang); }
  var hq = $("handoff-question");
  if (hq) {
    hq.textContent = STR[state.patientLang].questions[state.question] +
      (state.clinicLang === state.patientLang ? ""
        : " · \u2066" + STR[state.clinicLang].questions[state.question] + "\u2069");
    setLangDir(hq, state.patientLang);
  }
  function questionButton(key, cls) {
    var qb = document.createElement("button");
    qb.type = "button";
    qb.className = cls + (state.question === key ? " selected" : "");
    qb.setAttribute("aria-pressed", state.question === key ? "true" : "false");
    qb.textContent = STR[state.clinicLang].questions[key];
    setLangDir(qb, state.clinicLang);
    qb.addEventListener("click", function () {
      state.question = key;
      state.capturedAnswer = null;
      state.capturedQuestion = null;
      var allQ = $("handoff-all-questions");
      if (allQ) allQ.hidden = true;
      var moreB = $("handoff-more-questions");
      if (moreB) moreB.setAttribute("aria-expanded", "false");
      renderAll();
      fillStaffOverlay();
      var ansGrid = $("handoff-answer-grid");
      if (ansGrid) ansGrid.scrollIntoView({ behavior: scrollBehavior(), block: "center" });
      if (typeof askClinicQuestion === "function" && !state.deafMode) askClinicQuestion();
    });
    return qb;
  }
  var hqWrap = $("handoff-questions");
  if (hqWrap) {
    hqWrap.innerHTML = "";
    TOP_QUESTIONS.forEach(function (key) { hqWrap.appendChild(questionButton(key, "handoff-question-btn")); });
    var askTitle = $("handoff-ask-title");
    if (askTitle) { askTitle.textContent = STR[state.clinicLang].handoffAsk; setLangDir(askTitle, state.clinicLang); }
  }
  var moreBtn = $("handoff-more-questions");
  if (moreBtn) {
    var expanded = moreBtn.getAttribute("aria-expanded") === "true";
    moreBtn.textContent = STR[state.clinicLang][expanded ? "fewerQuestions" : "moreQuestions"];
    setLangDir(moreBtn, state.clinicLang);
  }
  var allWrap = $("handoff-all-questions");
  if (allWrap && !allWrap.hidden) {
    allWrap.innerHTML = "";
    Object.keys(STR.en.questions).forEach(function (key) {
      allWrap.appendChild(questionButton(key, "handoff-question-btn"));
    });
  }
}

function renderClinic() {
  var c = STR[state.clinicLang];
  var sumWrap = $("staff-summary");
  if (sumWrap) {
    var sum = staffSummary(state.clinicLang, {
      allergyPicks: state.allergyPicks, medPicks: state.medPicks,
      conditionPicks: state.conditionPicks,
      allergies: $("allergies") ? $("allergies").value.trim() : "",
      medications: $("medications") ? $("medications").value.trim() : ""
    });
    sumWrap.innerHTML = "";
    sum.flags.forEach(function (f) {
      var fp = document.createElement("p");
      fp.className = "staff-flag";
      fp.textContent = f;
      sumWrap.appendChild(fp);
    });
    var dl = document.createElement("dl");
    dl.className = "staff-summary-list";
    sum.rows.forEach(function (r) {
      var dt = document.createElement("dt");
      dt.textContent = r.label;
      var dd = document.createElement("dd");
      dd.textContent = r.value;
      if (r.warn) dd.className = "warn";
      dl.appendChild(dt); dl.appendChild(dd);
    });
    sumWrap.appendChild(dl);
    setLangDir(sumWrap, state.clinicLang);
  }
  [["staff-patient-langs", "patientLang"], ["staff-clinic-langs", "clinicLang"]].forEach(function (cfg) {
    var wrap = $(cfg[0]);
    if (!wrap) return;
    wrap.innerHTML = "";
    Object.keys(LANG_META).forEach(function (code) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "lang-button staff-lang-btn" + (state[cfg[1]] === code ? " selected" : "");
      b.setAttribute("aria-pressed", state[cfg[1]] === code ? "true" : "false");
      b.setAttribute("data-focus-key", cfg[0] + "-" + code);
      setLangDir(b, code);
      b.textContent = LANG_META[code].name;
      b.addEventListener("click", function () {
        state[cfg[1]] = code;
        if (pendingRestore) pendingRestore[cfg[1]] = code;
        storage.set(cfg[1] === "patientLang" ? "bridgewords.patientLang" : "bridgewords.clinicLang", code);
        var sel = $(cfg[1] === "patientLang" ? "patient-lang" : "clinic-lang");
        if (sel) sel.value = code;
        renderAll();
      });
      wrap.appendChild(b);
    });
  });
  var capWrap = $("capture-answers");
  if (capWrap) {
    capWrap.innerHTML = "";
    var specific = answerOptionsFor(state.question).slice();
    if (specific.indexOf("dont_understand") < 0) specific.push("dont_understand");
    specific.forEach(function (key) {
      var b = document.createElement("button");
      b.type = "button";
      var capSelected = state.capturedAnswer === key && state.capturedQuestion === state.question;
      b.className = "chip answer-chip" + (capSelected ? " selected" : "");
      b.setAttribute("aria-pressed", capSelected ? "true" : "false");
      b.setAttribute("data-focus-key", "capture-" + key);
      b.innerHTML = "<strong></strong><span></span>";
      b.firstChild.textContent = (ANSWER_ICONS[key] ? ANSWER_ICONS[key] + " " : "") +
        answerLabel(state.patientLang, key, state.question);
      b.lastChild.textContent = state.clinicLang === state.patientLang ? ""
        : " · " + answerLabel(state.clinicLang, key, state.question);
      b.addEventListener("click", function () {
        state.capturedAnswer = key;
        state.capturedQuestion = state.question;
        recordAnswer(state.question, key);
        renderAll();
        openFoldsForSelections();
      });
      capWrap.appendChild(b);
    });
    var childBox = $("capture-child");
    if (childBox) childBox.hidden = state.question !== "child_weight_q";
    var nextBtn = $("next-question");
    if (nextBtn) {
      var nxt = nextSuggestedQuestion();
      nextBtn.hidden = !nxt || !(state.capturedAnswer && state.capturedQuestion === state.question);
      if (nxt) nextBtn.textContent = "➡️ " + c.nextSuggested + ": " + c.questions[nxt];
      nextBtn.setAttribute("data-next", nxt || "");
    }
  }
  var painWrap = $("capture-pain");
  if (painWrap) {
    painWrap.innerHTML = "";
    for (var n = 0; n <= 10; n++) (function (n) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "pain-btn" + (state.pain === n ? " selected" : "");
      b.setAttribute("aria-pressed", state.pain === n ? "true" : "false");
      b.setAttribute("data-focus-key", "capture-pain-" + n);
      b.textContent = String(n);
      b.addEventListener("click", function () {
        state.capturedAnswer = "pain:" + n;
        state.capturedQuestion = "pain_score";
        recordAnswer("pain_score", "pain:" + n);
        var slider = $("pain"); if (slider) slider.value = n;
        renderAll();
      });
      painWrap.appendChild(b);
    })(n);
  }
  var captured = $("captured-answer");
  if (captured) {
    captured.textContent = state.capturedAnswer
      ? fill(c.capturedAnswer, { answer: answerLabel(state.clinicLang, state.capturedAnswer, state.capturedQuestion || state.question) })
      : "";
    setLangDir(captured, state.clinicLang);
  }
  var qaWrap = $("qa-log");
  if (qaWrap) {
    qaWrap.innerHTML = "";
    state.qaLog.forEach(function (e) {
      var li = document.createElement("li");
      li.textContent = (e.q === "pain_score" ? c.painAsk : c.questions[e.q]) + " → " + answerLabel(state.clinicLang, e.a, e.q) +
        (e.t ? " · " + e.t : "");
      qaWrap.appendChild(li);
    });
    setLangDir(qaWrap, state.clinicLang);
    var qaBox = $("qa-box");
    if (qaBox) qaBox.hidden = !state.qaLog.length;
  }
  var kioskBtn = $("kiosk-mode");
  if (kioskBtn) kioskBtn.setAttribute("aria-pressed", state.kiosk ? "true" : "false");
  [["allergy-status", "allergyStatus", "noAllergiesChip"],
   ["med-status", "medStatus", "noMedsChip"]].forEach(function (cfg) {
    var wrap = $(cfg[0]);
    if (!wrap) return;
    var p = STR[state.patientLang];
    wrap.innerHTML = "";
    [["none", p[cfg[2]]], ["unknown", p.dontKnowChip]].forEach(function (opt) {
      wrap.appendChild(makeChip(opt[1], state[cfg[1]] === opt[0], function () {
        state[cfg[1]] = state[cfg[1]] === opt[0] ? null : opt[0];
        if (state[cfg[1]]) {
          if (cfg[1] === "allergyStatus") { state.allergyPicks = {}; state.allergyText = ""; }
          if (cfg[1] === "medStatus") { state.medPicks = {}; state.medText = ""; }
        }
        renderAll();
      }, "pick-chip", cfg[0] + "-" + opt[0]));
    });
  });
}

function pulseShowButton() {
  var btn = $("sticky-show");
  if (!btn) return;
  btn.classList.remove("pulse-next");
  void btn.offsetWidth;
  btn.classList.add("pulse-next");
  setTimeout(function () { btn.classList.remove("pulse-next"); }, 2400);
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
  var stickySummary = $("sticky-summary");
  if (stickySummary) stickySummary.textContent = hasCardSelections(snapshotState())
    ? patient.main : STR[state.patientLang].emptyHint;
  setLangDir(document.querySelector(".clinic-side"), state.clinicLang);
  setLangDir(document.querySelector(".patient-side"), state.patientLang);
  var sameLang = state.clinicLang === state.patientLang;
  var patientSide = document.querySelector(".patient-side");
  if (patientSide) patientSide.hidden = sameLang;
  var cardHr = document.querySelector("#card hr");
  if (cardHr) cardHr.hidden = sameLang;
  if (stickySummary) setLangDir(stickySummary, state.patientLang);

  $("question-patient").textContent = STR[state.patientLang].questions[state.question];
  setLangDir($("question-patient"), state.patientLang);
  $("question-clinic").textContent = STR[state.clinicLang].questions[state.question];
  setLangDir($("question-clinic"), state.clinicLang);
  $("clinic-notes").classList.toggle("warning-box", clinic.hasWarning);
  $("patient-notes").classList.toggle("warning-box", patient.hasWarning);
  var staffQuick = $("staff-quick");
  if (staffQuick) staffQuick.textContent = STR[state.clinicLang].staffQuick;
    setLangDir(staffQuick, state.clinicLang);
  var staffHint = $("staff-tap-answer");
  if (staffHint) {
    staffHint.textContent = STR[state.patientLang].staffTapAnswer + " · \u2066" + STR[state.clinicLang].staffTapAnswer + "\u2069";
    setLangDir(staffHint, state.patientLang);
  }
}

var lastChromeLang = null;
function renderChrome() {
  var p = STR[state.patientLang];
  var c = STR[state.clinicLang];
  if (lastChromeLang !== null && lastChromeLang !== state.patientLang) {
    ["copy-status", "journey-status", "profile-status", "langpack-status"].forEach(function (id) {
      var el = $(id); if (el) el.textContent = "";
    });
  }
  lastChromeLang = state.patientLang;
  document.querySelectorAll("[data-i18n]").forEach(function (el) {
    var key = el.getAttribute("data-i18n");
    if (p[key]) el.textContent = p[key];
  });
  document.querySelectorAll("[data-i18n-clinic]").forEach(function (el) {
    var key = el.getAttribute("data-i18n-clinic");
    if (c[key]) { el.textContent = c[key]; setLangDir(el, state.clinicLang); }
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
    var key = el.getAttribute("data-i18n-placeholder");
    if (p[key]) { el.placeholder = p[key]; el.setAttribute("aria-label", p[key]); }
  });
  document.querySelectorAll("[data-i18n-placeholder-clinic]").forEach(function (el) {
    var key = el.getAttribute("data-i18n-placeholder-clinic");
    if (c[key]) { el.placeholder = c[key]; el.setAttribute("aria-label", c[key]); setLangDir(el, state.clinicLang); }
  });
  document.querySelectorAll('[data-armed="1"]').forEach(function (btn) {
    var label = btn.querySelector("span") || btn;
    var armedLang = btn.getAttribute("data-armed-lang");
    label.textContent = (armedLang && STR[armedLang] ? STR[armedLang] : p).confirmErase;
  });
  document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
    var key = el.getAttribute("data-i18n-aria");
    if (p[key]) el.setAttribute("aria-label", p[key]);
  });
  document.querySelectorAll("[data-i18n-aria-clinic]").forEach(function (el) {
    var key = el.getAttribute("data-i18n-aria-clinic");
    if (STR[state.clinicLang][key]) el.setAttribute("aria-label", STR[state.clinicLang][key]);
  });
  document.documentElement.lang = state.patientLang === "zh" ? "zh-CN" : state.patientLang;
  if (p.appTitle) document.title = p.appTitle;
  $("pain-out").textContent = state.pain == null ? p.painNotSet : state.pain;
  var painSuffix = $("pain-suffix"); if (painSuffix) painSuffix.hidden = state.pain == null;
  var back = $("number-backspace"); if (back) back.setAttribute("aria-label", p.backspace);
  document.querySelectorAll(".letter-btn").forEach(function (b) {
    if (b.getAttribute("data-char") === "⌫") b.setAttribute("aria-label", p.backspace);
    if (b.getAttribute("data-char") === " ") b.setAttribute("aria-label", p.spaceKey);
  });
  var nav = document.querySelector(".quick-nav"); if (nav) nav.setAttribute("aria-label", p.quickNav);
  var swap = $("swap-langs"); if (swap) swap.setAttribute("aria-label", p.swapLangs + ": " + p.iSpeak + " ⇄ " + p.clinicSpeaks);
  var typed = $("typed-input"); if (typed) { typed.placeholder = p.typeShowPlaceholder; typed.setAttribute("aria-label", p.typeShowTitle); }
  var painEl = $("pain");
  if (painEl) {
    painEl.setAttribute("aria-label", p.painLevel + " 0-10");
    painEl.setAttribute("aria-valuetext", state.pain == null ? p.painNotSet : state.pain + "/10");
  }
  var apptEl = $("appointment-input"); if (apptEl) apptEl.setAttribute("aria-label", p.appointmentTitle);
  var tempEl = $("temperature-input"); if (tempEl) tempEl.setAttribute("aria-label", p.temperatureTitle);
  var emResultEl = $("emergency-result"), emCallEl = $("emergency-call"), emCountryEl = $("emergency-country");
  if (emResultEl && !emResultEl.hidden && emCallEl && emCountryEl) {
    var entry = EMERGENCY_NUMBERS[Number(emCountryEl.value)];
    if (entry) emCallEl.textContent = p.callNow + " " + entry.number + " — " + countryName(entry, Number(emCountryEl.value), state.patientLang);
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
  renderLanguageButtons();
  renderHandoffAnswers();
  var easyBtn = $("easy-mode");
  if (easyBtn) easyBtn.setAttribute("aria-pressed", document.body.classList.contains("easy-mode") ? "true" : "false");
  var ltBtn = $("large-text");
  if (ltBtn) {
    var lvl = document.body.classList.contains("xlarge-text") ? 2
      : document.body.classList.contains("large-text") ? 1 : 0;
    ltBtn.setAttribute("aria-pressed", lvl >= 1 ? "true" : "false");
    ltBtn.textContent = p.largeText + ": " +
      (lvl === 0 ? p.textNormal : lvl === 1 ? p.textLarge : p.textXLarge);
  }
  if (typeof renderVoiceDiagnostic === "function") renderVoiceDiagnostic();
  var sunQuick = $("sunlight-quick");
  if (sunQuick) sunQuick.setAttribute("aria-pressed", document.body.classList.contains("sunlight") ? "true" : "false");
  var sunMain = $("sunlight-mode");
  if (sunMain) sunMain.setAttribute("aria-pressed", document.body.classList.contains("sunlight") ? "true" : "false");
  var undoBtn = $("sticky-undo");
  if (undoBtn) undoBtn.disabled = !undoStack.length;
  var savedEl = $("saved-indicator");
  if (savedEl && savedEl.textContent)
    savedEl.textContent = savedEl.getAttribute("data-save-ok") === "0" ? p.savedFailed : p.savedOnPhone;
  var anyNeed = Object.keys(state.needs).some(function (k) { return state.needs[k]; });
  var foldState = {
    "symptom-more-fold": !!(state.symptom && COMMON_SYMPTOMS.indexOf(state.symptom) < 0),
    "builder-more": !!(state.area || state.duration || state.pain != null || state.who ||
      state.painQuality || state.emergency || anyNeed),
    "answer-more-fold": !!(state.answer && CORE_ANSWERS.indexOf(state.answer) < 0),
    "number-fold": !!state.number,
    "date-temp-fold": !!(state.appointment || state.temperature),
    "journey-panel": !!(state.childAge || state.childWeight || state.bloodType ||
      Object.keys(state.teachBack).length),
    "more-panel": !!(state.showText || state.redFlag || state.interpreterRequest ||
      state.deafMode || state.pictogram || state.spellText),
    "notes-panel": !!(Object.keys(state.allergyPicks).length || Object.keys(state.medPicks).length ||
      Object.keys(state.conditionPicks).length || state.allergyStatus || state.medStatus ||
      state.allergyText || state.medText),
    "saved-wallet-fold": loadFavorites().length > 0,
    "settings-menu": document.body.classList.contains("sunlight") ||
      document.body.classList.contains("large-text") ||
      document.body.classList.contains("reduce-motion") ||
      document.body.classList.contains("easy-mode") || !!state.oneHand
  };
  var foldCounts = {
    "builder-more": [state.area, state.duration, state.pain != null, state.who,
      state.painQuality, state.emergency, anyNeed].filter(Boolean).length,
    "notes-panel": Object.keys(state.allergyPicks).length +
      Object.keys(state.medPicks).length + Object.keys(state.conditionPicks).length +
      (state.allergyStatus ? 1 : 0) + (state.medStatus ? 1 : 0),
    "journey-panel": [state.childAge, state.childWeight, state.bloodType,
      Object.keys(state.teachBack).length].filter(Boolean).length
  };
  Object.keys(foldState).forEach(function (id) {
    var el = $(id);
    if (!el) return;
    el.classList.toggle("has-selection", !!foldState[id]);
    var sum = el.querySelector("summary");
    if (sum) {
      var badge = sum.querySelector(".fold-count");
      if (!badge) {
        badge = document.createElement("span");
        badge.className = "fold-count";
        sum.appendChild(badge);
      }
      var n = foldCounts[id] || 0;
      badge.textContent = n ? "· " + n : "";
      badge.hidden = !n;
    }
  });
  if (typeof syncShowButtons === "function") syncShowButtons();
  $("pain-face").textContent = state.pain == null ? "—" : state.pain === 0 ? "🙂" : state.pain <= 3 ? "😐" : state.pain <= 6 ? "😣" : state.pain <= 8 ? "😖" : "😱";
}

var suppressRecentOnce = false;
var pendingRestore = null;
function renderAll() {
  var active = document.activeElement;
  var focusKey = active && active.getAttribute ? active.getAttribute("data-focus-key") : null;
  var openGroups = {};
  document.querySelectorAll(".scenario-group").forEach(function (d) {
    if (d.open) openGroups[d.getAttribute("data-group")] = true;
  });
  // Each panel renders independently: one failure must never leave
  // the whole page with empty dynamic panels.
  [renderChrome, renderTiles, renderRealWorld, renderClinic, renderCard,
   syncInputsFromState, persistPatientNotes].forEach(function (fn) {
    try { fn(); } catch (e) { if (window.console) console.error("BridgeWords render:", e); }
  });
  document.querySelectorAll(".scenario-group").forEach(function (d) {
    if (openGroups[d.getAttribute("data-group")]) d.open = true;
  });
  document.documentElement.dir = LANG_META[state.patientLang].dir;
  if (suppressRecentOnce) { suppressRecentOnce = false; storage.remove("bridgewords.recent"); }
  else if (!pendingRestore) saveRecent();
  if (focusKey) {
    var next = null;
    document.querySelectorAll("[data-focus-key]").forEach(function (el) {
      if (!next && el.getAttribute("data-focus-key") === focusKey) next = el;
    });
    if (next && next !== document.activeElement) next.focus({ preventScroll: true });
  }
}


function summaryText() {
  var notes = { allergyPicks: state.allergyPicks, medPicks: state.medPicks,
    conditionPicks: state.conditionPicks,
    allergies: typeof document !== "undefined" && $("allergies") ? $("allergies").value.trim() : "",
    medications: typeof document !== "undefined" && $("medications") ? $("medications").value.trim() : "" };
  var clinic = buildMessage(state.clinicLang, notes);
  var lines = [clinic.main, clinic.detail];
  if (clinic.notes) lines.push(clinic.notes);
  if (state.clinicLang !== state.patientLang) {
    var patient = buildMessage(state.patientLang, notes);
    lines.push("—");
    lines.push(patient.main + " " + patient.detail);
  }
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
var lastCardShownAt = 0;
function recordCardShown() {
  var nowMs = Date.now();
  if (nowMs - lastCardShownAt < 10000) return;
  lastCardShownAt = nowMs;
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
function fillStaffOverlay() {
  var clinic = buildMessage(state.clinicLang);
  var overlay = $("staff-overlay");
  $("staff-main").textContent = clinic.main;
  $("staff-detail").textContent = clinic.detail;
  $("staff-notes").textContent = clinic.notes;
  ["staff-main", "staff-detail", "staff-notes", "staff-time"].forEach(function (id) {
    setLangDir($(id), state.clinicLang);
  });
  var capturedEl = $("staff-captured");
  if (capturedEl && !state.capturedAnswer && state.answer &&
      clinic.main !== STR[state.clinicLang].answers[state.answer]) {
    capturedEl.textContent = fill(STR[state.clinicLang].capturedAnswer,
      { answer: STR[state.clinicLang].answers[state.answer] }) +
      (state.clinicLang === state.patientLang ? ""
        : " · \u2066" + STR[state.patientLang].answers[state.answer] + "\u2069");
    setLangDir(capturedEl, state.clinicLang);
  } else if (capturedEl) {
    capturedEl.textContent = state.capturedAnswer
      ? fill(STR[state.clinicLang].capturedAnswer,
          { answer: answerLabel(state.clinicLang, state.capturedAnswer, state.capturedQuestion || state.question) }) +
        (state.clinicLang === state.patientLang ? ""
          : " · \u2066" + answerLabel(state.patientLang, state.capturedAnswer, state.capturedQuestion || state.question) + "\u2069")
      : "";
    setLangDir(capturedEl, state.clinicLang);
  }
  var patientMsg = buildMessage(state.patientLang);
  var own = $("staff-own");
  if (own) {
    own.textContent = STR[state.patientLang].inYourLang + ": " + patientMsg.main +
      (patientMsg.detail ? " " + patientMsg.detail : "");
    setLangDir(own, state.patientLang);
  }
  setLangDir(overlay, state.clinicLang);
  var timeEl = $("staff-time");
  if (timeEl) {
    var nowT = new Date();
    var tStr = "";
    try { tStr = nowT.toLocaleTimeString(LANG_META[state.clinicLang].speech, { hour: "2-digit", minute: "2-digit" }); }
    catch (e) { tStr = nowT.toISOString().slice(11, 16); }
    timeEl.textContent = STR[state.clinicLang].cardTime.replace("{time}", tStr) +
      safetyFlags(state.clinicLang).map(function (f) { return " · " + f; }).join("");
  }
  var panel = $("handoff-panel");
  if (panel) panel.hidden = !handoffMode;
  var exit = $("staff-exit");
  if (exit) exit.textContent = handoffMode
    ? STR[state.patientLang].holdToExit + (state.clinicLang === state.patientLang ? "" : " · " + STR[state.clinicLang].holdToExit)
    : STR[state.patientLang].exitStaff + (state.clinicLang === state.patientLang ? "" : " · " + STR[state.clinicLang].exitStaff);
  var askEntry = $("staff-ask-entry");
  if (askEntry) askEntry.hidden = handoffMode;
  renderHandoffAnswers();
}
var privacyReturnFocus = null;
function showPrivacy() {
  var overlay = $("privacy-overlay");
  if (!overlay || !overlay.hidden) return;
  privacyReturnFocus = document.activeElement;
  overlay.hidden = false;
  setLangDir(overlay, state.patientLang);
  overlay.setAttribute("aria-label", STR[state.patientLang].privacyBlurred);
  var revealClinic = $("privacy-reveal-clinic");
  if (revealClinic) {
    revealClinic.textContent = state.clinicLang === state.patientLang
      ? "" : STR[state.clinicLang].privacyBlurred;
    setLangDir(revealClinic, state.clinicLang);
  }
  var reveal = $("privacy-reveal");
  if (reveal) reveal.focus();
}
function hidePrivacy() {
  var overlay = $("privacy-overlay");
  var wasShown = overlay && !overlay.hidden;
  if (overlay) overlay.hidden = true;
  if (wasShown && !$("staff-overlay").hidden) armBlurTimer();
  if (privacyReturnFocus && privacyReturnFocus.focus) privacyReturnFocus.focus({ preventScroll: true });
  privacyReturnFocus = null;
}
function armBlurTimer() {
  if (window.__bwBlurTimer) clearTimeout(window.__bwBlurTimer);
  window.__bwBlurTimer = setTimeout(function () {
    if (!$("staff-overlay").hidden) showPrivacy();
  }, 45000);
}
function trapTab(e, container) {
  var focusable = Array.prototype.slice.call(container.querySelectorAll(
    "button:not([hidden]), [href], input, select, textarea, [tabindex]:not([tabindex='-1'])"))
    .filter(function (el) { return !el.hidden && el.offsetParent !== null; });
  if (!focusable.length) return;
  var first = focusable[0], last = focusable[focusable.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  else if (focusable.indexOf(document.activeElement) < 0) { e.preventDefault(); first.focus(); }
}
function showToStaff(handoff) {
  var wasHidden = $("staff-overlay").hidden;
  handoffMode = handoff === true;
  if (wasHidden && window.history && history.pushState) {
    try { history.pushState({ bwOverlay: true }, ""); } catch (e) {}
  }
  staffOpenedAt = Date.now();
  lastFocus = document.activeElement;
  var overlay = $("staff-overlay");
  fillStaffOverlay();
  overlay.hidden = false;
  overlay.classList.toggle("visual-alert", !!state.deafMode);
  recordCardShown();
  if (overlay.requestFullscreen) overlay.requestFullscreen().catch(function () {});
  if (navigator.wakeLock && navigator.wakeLock.request) {
    navigator.wakeLock.request("screen").then(function (lock) { wakeLock = lock; }).catch(function () {});
  }
  overlay.classList.add("guarding");
  setTimeout(function () { overlay.classList.remove("guarding"); }, 900);
  var exitBtn = $("staff-exit");
  exitBtn.classList.add("guarding");
  exitBtn.setAttribute("aria-disabled", "true");
  setTimeout(function () {
    exitBtn.classList.remove("guarding");
    exitBtn.removeAttribute("aria-disabled");
  }, 900);
  overlay.scrollTop = 0;
  exitBtn.focus({ preventScroll: true });
  armBlurTimer();
}
function hideStaff() {
  handoffMode = false;
  if (window.__bwBlurTimer) clearTimeout(window.__bwBlurTimer);
  $("staff-overlay").hidden = true;
  if (document.fullscreenElement) document.exitFullscreen().catch(function () {});
  if (wakeLock) { wakeLock.release().catch(function () {}); wakeLock = null; }
  if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
}

var speechToastTimer = null;
function showSpeechStatus(msg) {
  [$("copy-status"), $("staff-status"), $("staff-speech-status")].forEach(function (el) {
    if (el) el.textContent = msg;
  });
  // The status lines live deep in panels the patient may not be looking
  // at (e.g. tapping the sticky Read-aloud bar). Mirror the message in a
  // toast above the sticky bar so a failed read-aloud is never silent.
  var toast = $("speech-toast");
  if (!toast) return;
  if (speechToastTimer) clearTimeout(speechToastTimer);
  if (!msg) { toast.hidden = true; toast.textContent = ""; return; }
  toast.textContent = msg;
  toast.hidden = false;
  speechToastTimer = setTimeout(function () { toast.hidden = true; }, 5000);
}
function splitSentences(text) {
  // Newlines are hard boundaries (allergy/medicine note lines have no
  // terminal punctuation and must not glue onto the next line).
  // Decimals ("38.5") are not sentence ends. Arabic ؟ ends a sentence.
  var out = [];
  String(text).split(/\n+/).forEach(function (line) {
    var guarded = line.replace(/(\d)\.(\d)/g, "$1\u0001$2");
    var raw = guarded.match(/[^.!?。！？؟]+[.!?。！？؟]*/g) || [];
    raw.forEach(function (p) {
      var t = p.replace(/\u0001/g, ".").trim();
      if (t) out.push(t);
    });
  });
  return out.length ? out : [String(text)];
}
/* Built-in voice: fixed phrases are pre-generated audio sprites
   (audio/<lang>.mp3 + audio/manifest.json, lazy-loaded per language;
   the single-file build embeds only the core emergency/answer subset
   as data URIs in window.__BW_CORE_AUDIO__). Playback therefore works
   on any device, with no TTS language pack. Sentences without a
   built-in clip (free text, numbers, dates) fall back to device TTS.
   The sprites (~2 MB/language) are NOT in the Amplify deploy zip
   (a 10 MB upload kept failing): online they load from the public
   GitHub repo via jsDelivr CDN, then get SW-cached for offline use.
   Only the language file is requested — never the phrase or any
   patient data. A same-origin audio/ copy, when present, is the
   fallback (and the only source on localhost). */
var AUDIO_CDN_BASE =
  "https://cdn.jsdelivr.net/gh/xxnbyy63-cyber/bridgewords@main/audio/";
var audioManifest = null, audioManifestPromise = null;
var speakToken = 0, spriteAudio = null;
function normalizeSpeechText(text) {
  // Must be idempotent and symmetric for manifest keys and lookups:
  // French "mal ?" / "plaît !" previously normalized to a trailing
  // space on lookup but not in the re-normalized manifest index, so
  // every French question/emergency missed its clip.
  return String(text).replace(/[⚠\u2066\u2069]/g, "")
    .replace(/\s+/g, " ")
    .replace(/\s+([.!?。！？؟:：;؛,،])/g, "$1")
    .replace(/([:：])\s+/g, "$1")
    .trim()
    .replace(/[.!?。！？؟:：;؛,،\s]+$/, "").toLowerCase();
}
function audioSrcs(file) {
  var local = "audio/" + file;
  var host = (typeof location !== "undefined" && location.hostname) || "";
  if (!host || host === "localhost" || host === "127.0.0.1") return [local];
  return [AUDIO_CDN_BASE + file, local];
}
/* Clip lookup must match multi-sentence phrases as a whole: many
   fixed phrases are two sentences ("Please help me. I need medical
   care.") and the sprite holds ONE clip for the whole phrase.
   Splitting first and looking up each sentence found nothing, so
   playback fell back to device TTS — silent on phones without the
   language pack. Greedy longest-match over consecutive sentences. */
function templatePrefix(template) {
  return String(template || "").split(/\{\w+\}/)[0].trim();
}
function buildSpeechQueue(parts, clips, lang) {
  var index = {};
  Object.keys(clips || {}).forEach(function (k) {
    index[normalizeSpeechText(k)] = clips[k];
  });
  var lookup = function (text) { return index[normalizeSpeechText(text)] || null; };
  var frag = (lang && SPEECH_FRAGMENTS[lang]) || null;
  var str = (lang && STR[lang]) || null;

  // Digit-by-digit composition: "38.5" -> 3, 8, point, 5 clips.
  var digitClips = function (numText) {
    var out = [];
    for (var c = 0; c < numText.length; c++) {
      var ch = numText[c];
      var clip = ch === "." || ch === ","
        ? (frag && lookup(frag.point)) : lookup(ch);
      if (!clip) return null;
      out.push({ clip: clip, text: ch });
    }
    return out.length ? out : null;
  };
  // A sentence with no whole clip may still decompose:
  //  - list sentences ("I need: a doctor, a nurse.") into the
  //    single-item sentences that do have clips;
  //  - a list with a free-text item ("Allergies: 花生") into the
  //    spoken prefix clip + the uncovered item (device voice only
  //    if one exists for the language; see speak());
  //  - number/temperature sentences and bare numbers into
  //    prefix + digit clips.
  var decompose = function (part) {
    var clean = part.replace(/⚠/g, "").trim();
    var bare = /^(\d+(?:[.,]\d+)?)\s*°?\s*([CF])?$/.exec(clean);
    if (bare && frag) {
      var dc = digitClips(bare[1]);
      if (dc) {
        if (bare[2]) {
          var unit = lookup(bare[2] === "C" ? frag.celsius : frag.fahrenheit);
          if (unit) dc.push({ clip: unit, text: bare[2] });
        }
        return dc;
      }
    }
    if (str && frag) {
      var templates = [str.numberSentence, str.tempSentence];
      for (var t = 0; t < templates.length; t++) {
        var pre = templatePrefix(templates[t]);
        if (!pre || normalizeSpeechText(clean).indexOf(normalizeSpeechText(pre)) !== 0)
          continue;
        var rest = clean.slice(clean.toLowerCase().indexOf(pre.toLowerCase()) + pre.length);
        var nm = /(\d+(?:[.,]\d+)?)\s*°?\s*([CF])?/.exec(rest);
        if (!nm) continue;
        var preClip = lookup(pre), dc2 = digitClips(nm[1]);
        if (preClip && dc2) {
          var out2 = [{ clip: preClip, text: pre }].concat(dc2);
          if (nm[2]) {
            var unit2 = lookup(nm[2] === "C" ? frag.celsius : frag.fahrenheit);
            if (unit2) out2.push({ clip: unit2, text: nm[2] });
          }
          return out2;
        }
      }
    }
    if (str && str.childSentence) {
      var frags = str.childSentence.split(/\{\w+\}/);
      var nums = clean.match(/\d+(?:[.,]\d+)?/g);
      if (frags.length === 3 && nums && nums.length >= 2 &&
          normalizeSpeechText(clean).indexOf(normalizeSpeechText(frags[0])) === 0) {
        var seq = [], okChild = true;
        var pushFrag = function (f) {
          var t = f.replace(/[.!?。！？؟,،]+\s*$/, "").trim();
          if (!t) return;
          var c = lookup(t);
          if (!c) { okChild = false; return; }
          seq.push({ clip: c, text: t });
        };
        pushFrag(frags[0]);
        var dAge = digitClips(nums[0]); if (dAge) seq.push.apply(seq, dAge); else okChild = false;
        pushFrag(frags[1]);
        var dWt = digitClips(nums[1]); if (dWt) seq.push.apply(seq, dWt); else okChild = false;
        pushFrag(frags[2]);
        if (okChild && seq.length) return seq;
      }
    }
    var colon = clean.search(/[:：]/);
    if (colon > 0) {
      var prefix = clean.slice(0, colon + 1);
      var itemsText = clean.slice(colon + 1).replace(/[.!?。！？؟]+\s*$/, "");
      var items = itemsText.split(/,\s*|、|،\s*/).map(function (x) {
        return x.trim();
      }).filter(Boolean);
      if (items.length) {
        var singles = items.map(function (item) {
          var text = prefix + " " + item;
          var clip = lookup(text);
          return clip ? { clip: clip, text: text } : null;
        });
        if (singles.every(Boolean)) return singles;
        var prefixClip = lookup(prefix.replace(/[:：]\s*$/, ""));
        if (prefixClip && items.length === 1 && !singles[0])
          return [{ clip: prefixClip, text: prefix }, { text: items[0] }];
        if (singles.some(Boolean))
          // Mixed known/free-text list: known items speak their
          // single-item clip, free-text items stay uncovered.
          return items.map(function (item, k) {
            return singles[k] || { text: item };
          });
      }
    }
    return null;
  };

  var queue = [], i = 0;
  while (i < parts.length) {
    var hit = null, hitLen = 0;
    for (var j = Math.min(parts.length, i + 6); j > i; j--) {
      var joined = parts.slice(i, j).join(" ");
      // CJK phrases join without a space after 。！？
      var clip = lookup(joined) || lookup(parts.slice(i, j).join(""));
      if (clip) { hit = { clip: clip, text: joined }; hitLen = j - i; break; }
    }
    if (hit) { queue.push(hit); i += hitLen; }
    else {
      var dec = decompose(parts[i]);
      if (dec) queue.push.apply(queue, dec);
      else queue.push({ text: parts[i] });
      i++;
    }
  }
  return queue;
}
function builtinClips(lang) {
  var embedded = (typeof window !== "undefined" && window.__BW_CORE_AUDIO__) || null;
  if (embedded && embedded[lang])
    return { srcs: [embedded[lang].src], clips: embedded[lang].clips, embedded: true };
  if (audioManifest && audioManifest[lang])
    return { srcs: audioSrcs(audioManifest[lang].file),
             clips: audioManifest[lang].clips };
  return null;
}
function loadAudioManifest() {
  if (audioManifest) return Promise.resolve(audioManifest);
  if (audioManifestPromise) return audioManifestPromise;
  if (typeof fetch === "undefined" || location.protocol === "file:")
    return Promise.resolve(null);
  var tryFetch = function (url) {
    return fetch(url).then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });
  };
  // Manifest ships inside the small deploy zip; CDN is the backup.
  audioManifestPromise = tryFetch("audio/manifest.json")
    .then(function (m) { return m || tryFetch(AUDIO_CDN_BASE + "manifest.json"); })
    .then(function (m) {
      audioManifest = m;
      if (!m) audioManifestPromise = null;
      return m;
    });
  return audioManifestPromise;
}
function playClip(srcs, clip, rate, token, done) {
  var a = spriteAudio || (spriteAudio = new Audio());
  a.pause();
  var settled = false;
  var finish = function (ok) {
    if (settled) return;
    settled = true;
    if (token === speakToken) done(ok);
  };
  var attempt = function (i) {
    if (token !== speakToken) return;
    if (i >= srcs.length) { finish(false); return; }
    var timer = null, started = false, watchdog = null;
    var clearTimers = function () {
      if (timer) clearTimeout(timer);
      if (watchdog) clearTimeout(watchdog);
    };
    a.onended = function () { clearTimers(); finish(true); };
    a.onerror = function () {
      clearTimers();
      if (!started) attempt(i + 1); else finish(true);
    };
    // The stop timer starts on the real "playing" event, not on the
    // play() call: on a slow connection the sprite buffers for
    // seconds, and a timer started at seek time paused the clip
    // before any sound came out.
    var seekRetries = 0;
    a.onplaying = function () {
      // Seek-reset guard: if playback starts far before the clip,
      // the seek was dropped (e.g. an old service worker answered a
      // Range request with a plain 200) and a wrong phrase would
      // play instead of the tapped one. Playback stays MUTED until
      // the position is verified inside the clip, so a dropped seek
      // is never audible; then reload + seek again (by then the
      // sprite is cached and the range slice works).
      if (a.currentTime < clip[0] - 1.5 || a.currentTime > clip[0] + clip[1] + 1) {
        if (seekRetries < 2) {
          seekRetries++;
          a.pause();
          a.volume = 0;
          a.src = srcs[i];
          a.onloadedmetadata = seek;
          a.load();
          return;
        }
        // Still misplaced after retries: stay silent for this clip
        // rather than speak the wrong phrase.
        a.pause();
        clearTimers();
        finish(false);
        return;
      }
      started = true;
      a.volume = 1;
      if (timer) clearTimeout(timer);
      var remain = Math.max(0.1, clip[0] + clip[1] - a.currentTime);
      timer = setTimeout(function () { a.pause(); finish(true); },
        (remain / a.playbackRate) * 1000 + 250);
    };
    a.playbackRate = rate && rate < 0.8 ? 0.75 : 1;
    a.volume = 0; // unmuted in onplaying once position is verified
    var seek = function () {
      try { a.currentTime = clip[0]; } catch (e) { /* seek on play */ }
      var p = a.play();
      if (p && p.then) p.catch(function () {
        if (!started) { clearTimers(); attempt(i + 1); }
      });
    };
    // Reuse the loaded sprite: resetting src for every sentence
    // re-downloads/re-seeks and can lose the tap gesture on mobile.
    var sameSrc = a.currentSrc && (srcs[i].indexOf("data:") === 0
      ? a.currentSrc === srcs[i]
      : a.currentSrc.slice(-(srcs[i].split("/").pop().length + 1)) ===
          "/" + srcs[i].split("/").pop());
    if (sameSrc && a.readyState >= 1) seek();
    else {
      if (!sameSrc) a.src = srcs[i];
      a.onloadedmetadata = seek;
      a.load();
    }
    // Watchdog: never hang the queue if the network stalls.
    watchdog = setTimeout(function () {
      if (!started) { clearTimers(); attempt(i + 1); }
    }, 15000);
  };
  attempt(0);
}
function speak(text, lang, rate) {
  return speakSegments([text], lang, rate);
}
function speakSegments(segments, lang, rate) {
  if (state.deafMode) { if (!handoffMode) showToStaff(); return false; }
  var token = ++speakToken;
  if (spriteAudio) spriteAudio.pause();
  // Segments are queued separately: greedy whole-phrase matching
  // never glues across a segment boundary (main / detail / notes).
  var segmentParts = (segments || []).filter(Boolean).map(function (seg) {
    return splitSentences(String(seg).replace(/⚠/g, ""));
  });
  var flatText = segmentParts.map(function (p) { return p.join(" "); }).join(" ");
  var run = function () {
    if (token !== speakToken) return;
    var builtin = builtinClips(lang);
    if (!builtin) { speakDevice(flatText, lang, rate); return; }
    var queue = [];
    segmentParts.forEach(function (parts) {
      queue.push.apply(queue, buildSpeechQueue(parts, builtin.clips, lang));
    });
    var hasClip = queue.some(function (q) { return q.clip; });
    if (!hasClip) { speakDevice(flatText, lang, rate); return; }
    showSpeechStatus("");
    var playedAny = false, failedAny = false;
    var next = function (i) {
      if (token !== speakToken) return;
      if (i >= queue.length) {
        // Toast only when NOTHING was heard. A partly-covered card
        // (free-text name, appointment date) must not end with a
        // "no voice for this language" warning after the built-in
        // voice just spoke — that read as a failure to patients.
        if (!playedAny && failedAny)
          showSpeechStatus(STR[state.patientLang].speechUnavailable);
        return;
      }
      var item = queue[i];
      if (item.clip) playClip(builtin.srcs, item.clip, rate, token, function (ok) {
        if (ok) playedAny = true;
        else {
          failedAny = true;
          // Sprite unreachable: device voice for this sentence, but
          // only a voice that actually matches the language, and
          // never a toast while other clips may still play.
          speakDevice(item.text, lang, rate, { quiet: true });
        }
        next(i + 1);
      });
      else {
        // Uncovered sentence (free text / date): device voice only
        // when one matches the language. Reading English with a
        // Chinese default voice is the "wrong sound" patients
        // reported; silence + the visible card is better.
        speakDevice(item.text, lang, rate, { quiet: true });
        setTimeout(function () { next(i + 1); }, 1200 + item.text.length * 90);
      }
    };
    next(0);
  };
  if (builtinClips(lang)) run();
  else loadAudioManifest().then(run);
  return true;
}
function speakDevice(text, lang, rate, opts) {
  var quiet = !!(opts && opts.quiet);
  if (state.deafMode) { if (!handoffMode) showToStaff(); return false; }
  if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") {
    if (!quiet) showSpeechStatus(STR[state.patientLang].speechUnavailable);
    return false;
  }
  // Speak synchronously inside the tap handler (waiting for
  // voiceschanged loses the iOS user gesture). Voice choice degrades
  // in tiers (see resolveSpeechPlan): on Android phones without the
  // language pack, utter.lang="en-US" with no matching voice fails
  // silently as language-unavailable, so utter.lang always matches
  // the voice actually chosen, down to the device default voice.
  var synth = window.speechSynthesis;
  var voices = [];
  try { voices = synth.getVoices() || []; } catch (e) { voices = []; }
  var plan = resolveSpeechPlan(voices, lang);
  if (quiet && plan.tier === "default") return false; // wrong-voice reading
  if (plan.tier === "default")
    showSpeechStatus(STR[state.patientLang].speechUnavailable);
  else if (!quiet) showSpeechStatus("");
  // Only cancel when something is actually queued: cancel() right before
  // speak() swallows the new utterance on some Android/iOS builds.
  try {
    if (synth.speaking || synth.pending) synth.cancel();
  } catch (e) { /* ignore */ }
  // Sentence-sized utterances: long single ones stall on some builds.
  var parts = splitSentences(text);
  if (!parts.length) parts = [String(text)];
  var started = false, retried = false, spoke = false;
  function queue(usePlan) {
    parts.forEach(function (part) {
      var utter = new SpeechSynthesisUtterance(part);
      utter.lang = usePlan.utterLang;
      utter.rate = rate || 0.92;
      utter.volume = 1;
      utter.pitch = 1;
      if (usePlan.voice) utter.voice = usePlan.voice;
      utter.onstart = function () { started = true; };
      utter.onerror = function (ev) {
        // interrupted/canceled are our own cancel(), not a failure.
        if (ev && (ev.error === "interrupted" || ev.error === "canceled")) return;
        // language-unavailable / synthesis-failed: one retry with the
        // device default voice before giving up with guidance.
        if (!quiet && !retried && usePlan.tier !== "default") {
          retried = true;
          var fresh = [];
          try { fresh = synth.getVoices() || []; } catch (e) { fresh = []; }
          queue(resolveSpeechPlan(fresh.length ? fresh : voices, lang).tier === "none"
            ? { voice: null, utterLang: "", tier: "default" }
            : { voice: (fresh.filter(function (v) { return v.default; })[0] || fresh[0] || usePlan.voice),
                utterLang: ((fresh.filter(function (v) { return v.default; })[0] || fresh[0] || {}).lang || ""),
                tier: "default" });
          return;
        }
        if (!quiet) showSpeechStatus(STR[state.patientLang].speechUnavailable);
      };
      try { synth.speak(utter); spoke = true; } catch (e) { /* reported below */ }
    });
  }
  queue(plan);
  if (!spoke && !quiet) showSpeechStatus(STR[state.patientLang].speechUnavailable);
  // Android Chrome sometimes leaves synthesis paused after a cancel.
  try { if (synth.paused) synth.resume(); } catch (e) { /* ignore */ }
  // Watchdog: some Android engines drop the utterance with no error
  // event at all. If nothing started and the queue is empty, retry
  // once with the broadest fallback, then show guidance.
  if (quiet) return spoke; // one attempt only; no watchdog re-speak
  setTimeout(function () {
    if (started || retried || document.hidden) return;
    var busy = false;
    try { busy = synth.speaking || synth.pending; } catch (e) { busy = false; }
    if (busy) { started = true; return; }
    retried = true;
    var fresh = [];
    try { fresh = synth.getVoices() || []; } catch (e) { fresh = []; }
    var retryPlan = resolveSpeechPlan(fresh, lang);
    if (retryPlan.tier === "none") retryPlan = { voice: null, utterLang: "", tier: "default" };
    queue(retryPlan);
    setTimeout(function () {
      if (!started && !quiet) showSpeechStatus(STR[state.patientLang].speechUnavailable);
    }, 1500);
  }, 1500);
  return spoke;
}
function renderVoiceDiagnostic() {
  var el = $("voice-diagnostic");
  if (!el) return;
  var voices = [];
  try {
    if ("speechSynthesis" in window) voices = window.speechSynthesis.getVoices() || [];
  } catch (e) { voices = []; }
  var d = voiceDiagnostic(voices);
  el.textContent = fill(STR[state.patientLang].voiceDiag, { n: d.count, list: d.list }) +
    (document.body.classList.contains("in-wechat")
      ? " " + STR[state.patientLang].wechatHint : "");
}

function init() {
  // Device adaptation: low-end phones, data saver and low battery get
  // a low-power mode (no shadows/animations); WeChat's built-in
  // browser often has no working TTS, so the diagnostic says so.
  try {
    var nav = window.navigator || {};
    if ((nav.deviceMemory && nav.deviceMemory <= 2) ||
        (nav.hardwareConcurrency && nav.hardwareConcurrency <= 2) ||
        (nav.connection && nav.connection.saveData))
      document.body.classList.add("low-power");
    if (nav.getBattery) nav.getBattery().then(function (bat) {
      if (bat && !bat.charging && bat.level <= 0.2)
        document.body.classList.add("low-power");
    }).catch(function () {});
    if (/MicroMessenger/i.test(nav.userAgent || ""))
      document.body.classList.add("in-wechat");
  } catch (e) { /* adaptation is best-effort */ }
  // Prefetch the built-in voice manifest (small) so the first tap can
  // play instantly; the per-language sprite itself loads on first use
  // and is then cached by the service worker for offline use.
  try {
    if (!(navigator.connection && navigator.connection.saveData))
      setTimeout(function () { loadAudioManifest(); }, 1500);
  } catch (e) { /* best-effort */ }
  // Warm up the voice list early so the first Read-aloud tap can pick a
  // matching voice synchronously (see speak()).
  try {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = function () {
        try { window.speechSynthesis.getVoices(); } catch (e) { /* ignore */ }
        renderVoiceDiagnostic();
      };
    }
  } catch (e) { /* ignore */ }
  // Register a saved community pack first, or a recent card / saved
  // language in that pack would be silently reset to a built-in.
  var earlyPack = safeParse(storage.get("bridgewords.langPack"), null);
  if (earlyPack) registerLanguagePack(earlyPack);
  try {
    state.allergyText = localStorage.getItem("bridgewords.allergies") || "";
    state.medText = localStorage.getItem("bridgewords.medications") || "";
    $("allergies").value = state.allergyText;
    $("medications").value = state.medText;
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
  var heldNotes = null;
  if (recent && hasCardSelections(recent)) {
    // Previous patient's notes stay hidden until "use that card" is tapped.
    heldNotes = { allergyText: state.allergyText, medText: state.medText,
      allergyPicks: state.allergyPicks, medPicks: state.medPicks,
      conditionPicks: state.conditionPicks };
    state.allergyText = ""; state.medText = "";
    state.allergyPicks = {}; state.medPicks = {}; state.conditionPicks = {};
    $("allergies").value = ""; $("medications").value = "";
  }
  window.__bwHeldNotes = heldNotes;
  if (recent && hasCardSelections(recent)) {
    // Do not silently apply a previous patient's card. Keep only the
    // languages, hold the rest until the user explicitly continues it.
    var recentValid = validSnapshot(recent);
    if (recentValid) {
      state.patientLang = recentValid.patientLang;
      state.clinicLang = recentValid.clinicLang;
      pendingRestore = recent;
    }
  } else if (recent) {
    var recentLangs = validSnapshot(recent);
    if (recentLangs) {
      state.patientLang = recentLangs.patientLang;
      state.clinicLang = recentLangs.clinicLang;
    }
  }
  if (!recent && !storage.get("bridgewords.patientLang")) {
    var detected = detectLang(navigator.languages || [navigator.language]);
    state.patientLang = detected || "en";
  }
  $("patient-lang").value = state.patientLang;
  $("clinic-lang").value = state.clinicLang;
  $("pain").value = state.pain == null ? 0 : state.pain;
  var restoredBanner = $("restored-banner");
  if (restoredBanner) restoredBanner.hidden = !pendingRestore;

  $("patient-lang").addEventListener("change", function (e) {
    state.patientLang = e.target.value;
    if (pendingRestore) pendingRestore.patientLang = state.patientLang;
    try { localStorage.setItem("bridgewords.patientLang", state.patientLang); } catch (err) {}
    renderAll();
  });
  $("clinic-lang").addEventListener("change", function (e) {
    state.clinicLang = e.target.value;
    if (pendingRestore) pendingRestore.clinicLang = state.clinicLang;
    try { localStorage.setItem("bridgewords.clinicLang", state.clinicLang); } catch (err) {}
    renderAll();
  });
  $("swap-langs").addEventListener("click", function () {
    swapLanguages();
    if (pendingRestore) {
      pendingRestore.patientLang = state.patientLang;
      pendingRestore.clinicLang = state.clinicLang;
    }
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

  [["allergies", "allergyText", "allergyStatus"], ["medications", "medText", "medStatus"]]
  .forEach(function (cfg) {
    $(cfg[0]).addEventListener("input", function (e) {
      state[cfg[1]] = e.target.value;
      if (e.target.value.trim()) state[cfg[2]] = null;
      storage.set("bridgewords." + cfg[0], e.target.value);
      renderCard();
      renderWallet();
      renderClinic();
    });
  });
  function armErase(btn, action, lang) {
    var useLang = lang && STR[lang] ? lang : state.patientLang;
    if (btn.getAttribute("data-armed") === "1") {
      btn.removeAttribute("data-armed");
      btn.removeAttribute("data-armed-lang");
      btn.classList.remove("armed");
      action();
      return;
    }
    btn.setAttribute("data-armed", "1");
    btn.classList.add("armed");
    btn.setAttribute("data-armed-lang", useLang);
    var label = btn.querySelector("span") || btn;
    label.textContent = STR[useLang].confirmErase;
    setTimeout(function () {
      if (btn.getAttribute("data-armed") === "1") {
        btn.removeAttribute("data-armed");
        btn.removeAttribute("data-armed-lang");
        btn.classList.remove("armed");
        var key = label.getAttribute("data-i18n") || btn.getAttribute("data-i18n");
        var clinicKey = label.getAttribute("data-i18n-clinic") || btn.getAttribute("data-i18n-clinic");
        if (clinicKey && STR[state.clinicLang][clinicKey])
          label.textContent = STR[state.clinicLang][clinicKey];
        else if (key && STR[state.patientLang][key])
          label.textContent = STR[state.patientLang][key];
      }
    }, 4000);
  }
  $("clear-notes").addEventListener("click", function () {
    armErase($("clear-notes"), function () {
    $("allergies").value = "";
    $("medications").value = "";
    state.allergyText = ""; state.medText = "";
    state.allergyStatus = null; state.medStatus = null;
    state.allergyPicks = {}; state.medPicks = {}; state.conditionPicks = {};
    storage.remove("bridgewords.allergyPicks"); storage.remove("bridgewords.medPicks"); storage.remove("bridgewords.conditionPicks");
    storage.remove("bridgewords.allergies");
    storage.remove("bridgewords.medications");
    renderAll();
    });
  });

  $("speak").addEventListener("click", function () {
    var msg = buildMessage(state.clinicLang);
    speakSegments(msg.speakParts, state.clinicLang);
  });
  askClinicQuestion = function () {
    if (state.deafMode) {
      lastFocus = document.activeElement;
      var overlay = $("staff-overlay");
      $("staff-main").textContent = STR[state.patientLang].questions[state.question];
      $("staff-detail").textContent = STR[state.clinicLang].questions[state.question];
      $("staff-notes").textContent = STR[state.patientLang].staffTapAnswer;
      setLangDir($("staff-notes"), state.patientLang);
      if ($("staff-captured")) $("staff-captured").textContent = "";
      if ($("handoff-panel")) $("handoff-panel").hidden = true;
      setLangDir($("staff-main"), state.patientLang);
      setLangDir($("staff-detail"), state.clinicLang);
      var ownQ = $("staff-own");
      if (ownQ) { ownQ.textContent = STR[state.clinicLang].inYourLang + ": " + STR[state.clinicLang].questions[state.question]; setLangDir(ownQ, state.clinicLang); }
      overlay.setAttribute("dir", LANG_META[state.patientLang].dir);
      overlay.hidden = false;
      overlay.classList.add("visual-alert");
      var exitQ = $("staff-exit");
      exitQ.textContent = STR[state.patientLang].exitStaff +
        (state.clinicLang === state.patientLang ? "" : " · " + STR[state.clinicLang].exitStaff);
      var askEntryQ = $("staff-ask-entry"); if (askEntryQ) askEntryQ.hidden = true;
      overlay.scrollTop = 0;
      exitQ.focus({ preventScroll: true });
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
        if (sessionStorage.getItem("bridgewords.swReloaded." + CACHE_VERSION)) return;
        sessionStorage.setItem("bridgewords.swReloaded." + CACHE_VERSION, "1");
      } catch (e) {}
      swReloaded = true;
      location.reload();
    });
  }

  loadImpact();
  renderImpact();

  var nextQBtn = $("next-question");
  if (nextQBtn) nextQBtn.addEventListener("click", function () {
    var nxt = nextQBtn.getAttribute("data-next");
    if (!nxt) return;
    state.question = nxt;
    state.capturedAnswer = null;
    state.capturedQuestion = null;
    renderAll();
    if (typeof askClinicQuestion === "function") askClinicQuestion();
  });
  var childSaveBtn = $("capture-child-save");
  if (childSaveBtn) childSaveBtn.addEventListener("click", function () {
    var age = $("capture-child-age").value.trim().slice(0, 24);
    var wRaw = parseFloat(String($("capture-child-weight").value).replace(",", "."));
    var unit = $("capture-child-unit").value;
    var kg = unit === "lb" && isFinite(wRaw) ? Math.round(wRaw / 2.20462 * 10) / 10 : wRaw;
    var weight = validChildWeight(kg);
    if (!age || !weight) {
      var cap = $("captured-answer");
      if (cap) cap.textContent = STR[state.clinicLang].childInvalid;
      $("capture-child-age").setAttribute("aria-invalid", age ? "false" : "true");
      $("capture-child-weight").setAttribute("aria-invalid", weight ? "false" : "true");
      (!age ? $("capture-child-age") : $("capture-child-weight")).focus();
      return;
    }
    $("capture-child-age").removeAttribute("aria-invalid");
    $("capture-child-weight").removeAttribute("aria-invalid");
    state.childAge = age;
    state.childWeight = weight;
    state.capturedAnswer = "child:" + age + "|" + weight;
    state.capturedQuestion = "child_weight_q";
    recordAnswer("child_weight_q", state.capturedAnswer);
    renderAll();
  });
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
  // Long-press must never summon the phone's selection/copy/share callout.
  // CSS kills callout+selection on app chrome; this stops the context menu
  // Android Chrome fires on long-press (and desktop right-click) everywhere
  // except typed/copyable text, where the system menu is wanted.
  function isEditableTarget(t) {
    if (!t || !t.closest) return false;
    if (t.closest("input, textarea, select, [contenteditable='true']")) return true;
    // Copyable card/summary text keeps its menu, except inside the
    // handover lock where staff must not summon system menus at all.
    if (t.closest(".staff-overlay")) return false;
    return !!t.closest(".selectable, .card-main, .card-detail, .card-notes, .staff-summary, .qa-log");
  }
  ["contextmenu", "selectstart", "dragstart"].forEach(function (type) {
    document.addEventListener(type, function (e) {
      if (!isEditableTarget(e.target)) e.preventDefault();
    });
  });
  // Hold-to-exit: pointer capture + progress fill. preventDefault and
  // touch-action:none (CSS) keep the press from scrolling the overlay,
  // selecting text, or becoming a system gesture mid-hold.
  var holdTimer = null, holdRaf = null, holdPointerId = null, holdDoneAt = 0;
  function clearHold() {
    if (holdTimer) clearTimeout(holdTimer);
    if (holdRaf) cancelAnimationFrame(holdRaf);
    holdTimer = null; holdRaf = null; holdPointerId = null;
    var exitEl = $("staff-exit");
    exitEl.classList.remove("holding");
    exitEl.style.setProperty("--hold", "0");
  }
  function startHold() {
    clearHold();
    var exitEl = $("staff-exit");
    exitEl.classList.add("holding");
    var started = Date.now();
    (function tick() {
      var p = Math.min(1, (Date.now() - started) / 1500);
      exitEl.style.setProperty("--hold", String(p));
      if (p < 1) holdRaf = requestAnimationFrame(tick);
    })();
    holdTimer = setTimeout(function () {
      clearHold();
      holdDoneAt = Date.now();
      if (navigator.vibrate) { try { navigator.vibrate(30); } catch (e) {} }
      hideStaff();
      // The finger is still down: its release click would land on whatever
      // is under the exit button (e.g. re-opening the handover). Swallow
      // that one trailing click.
      var swallow = function (ev) {
        ev.preventDefault(); ev.stopPropagation();
        document.removeEventListener("click", swallow, true);
      };
      document.addEventListener("click", swallow, true);
      setTimeout(function () { document.removeEventListener("click", swallow, true); }, 900);
    }, 1500);
  }
  $("staff-exit").addEventListener("pointerdown", function (e) {
    if (!handoffMode || !e.isPrimary || (e.pointerType === "mouse" && e.button !== 0)) return;
    e.preventDefault();
    holdPointerId = e.pointerId;
    try { $("staff-exit").setPointerCapture(e.pointerId); } catch (err) {}
    startHold();
  });
  $("staff-exit").addEventListener("pointermove", function (e) {
    if (holdPointerId === null || e.pointerId !== holdPointerId) return;
    // Small finger drift keeps holding; sliding well off the button cancels.
    var r = $("staff-exit").getBoundingClientRect();
    if (e.clientX < r.left - 24 || e.clientX > r.right + 24 ||
        e.clientY < r.top - 24 || e.clientY > r.bottom + 24) clearHold();
  });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (type) {
    $("staff-exit").addEventListener(type, function (e) {
      if (holdPointerId !== null && e.pointerId !== holdPointerId) return;
      clearHold();
    });
  });
  $("staff-exit").addEventListener("keydown", function (e) {
    if (!handoffMode || (e.key !== "Enter" && e.key !== " ") || e.repeat) return;
    e.preventDefault();
    startHold();
  });
  $("staff-exit").addEventListener("keyup", function (e) {
    if (e.key === "Enter" || e.key === " ") clearHold();
  });
  ["pointerdown", "keydown", "scroll"].forEach(function (type) {
    $("staff-overlay").addEventListener(type, function () {
      if (!$("staff-overlay").hidden) armBlurTimer();
    }, { passive: true });
  });
  var moreQBtn = $("handoff-more-questions");
  if (moreQBtn) moreQBtn.addEventListener("click", function () {
    var all = $("handoff-all-questions");
    if (!all) return;
    all.hidden = !all.hidden;
    moreQBtn.setAttribute("aria-expanded", all.hidden ? "false" : "true");
    renderHandoffAnswers();
  });
  $("staff-exit").addEventListener("click", function () {
    if (Date.now() - holdDoneAt < 600) return; // click trailing a completed hold
    if (Date.now() - staffOpenedAt < 900) return; // tremor double-tap guard
    if (!handoffMode) { hideStaff(); return; }
    var exitEl = $("staff-exit");
    exitEl.textContent = STR[state.patientLang].holdHint +
      (state.clinicLang === state.patientLang ? "" : " · " + STR[state.clinicLang].holdHint);
    exitEl.style.setProperty("--hold", "1");
    exitEl.classList.add("holding");
    setTimeout(function () {
      exitEl.classList.remove("holding");
      exitEl.style.setProperty("--hold", "0");
      fillStaffOverlay();
    }, 1600);
  });
  $("staff-overlay").addEventListener("click", function (e) {
    if (!handoffMode && e.target === e.currentTarget && Date.now() - staffOpenedAt >= 900) hideStaff();
  });
  document.addEventListener("fullscreenchange", function () {
    if (!handoffMode && !document.fullscreenElement && !$("staff-overlay").hidden) hideStaff();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !$("privacy-overlay").hidden) { hidePrivacy(); return; }
    if (e.key === "Escape" && !$("staff-overlay").hidden && !handoffMode) hideStaff();
    if (e.key === "Tab") {
      if (!$("privacy-overlay").hidden) trapTab(e, $("privacy-overlay"));
      else if (!$("staff-overlay").hidden) trapTab(e, $("staff-overlay"));
    }
  });
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible" && !$("staff-overlay").hidden &&
        navigator.wakeLock && navigator.wakeLock.request) {
      navigator.wakeLock.request("screen").then(function (lock) { wakeLock = lock; }).catch(function () {});
    }
  });
  /* Text size: 3 levels scaling the html font-size. Every font-size
     in styles.css is in rem, so ALL text grows (the old large-text
     toggle only changed body + a few elements by 2px, which looked
     like nothing happened on phones). */
  var TEXT_SCALES = [100, 125, 150]; // % of system font size
  function textLevel() {
    var v = parseInt(storage.get("bridgewords.textLevel") || "", 10);
    if (v >= 0 && v <= 2) return v;
    return storage.get("bridgewords.largeText") === "1" ? 1 : 0;
  }
  function applyTextLevel(level) {
    level = Math.max(0, Math.min(2, level));
    document.documentElement.style.fontSize = TEXT_SCALES[level] + "%";
    document.body.classList.toggle("large-text", level >= 1);
    document.body.classList.toggle("xlarge-text", level >= 2);
    storage.set("bridgewords.textLevel", String(level));
    storage.set("bridgewords.largeText", level >= 1 ? "1" : "0");
    var btn = $("large-text");
    if (btn) {
      btn.setAttribute("aria-pressed", level >= 1 ? "true" : "false");
      var p = STR[state.patientLang];
      btn.textContent = p.largeText + ": " +
        (level === 0 ? p.textNormal : level === 1 ? p.textLarge : p.textXLarge);
    }
    return level;
  }
  function applyEasyMode(on) {
    document.body.classList.toggle("easy-mode", on);
    document.body.classList.toggle("one-hand", on);
    state.oneHand = on;
    storage.set("bridgewords.easyMode", on ? "1" : "0");
    storage.set("bridgewords.oneHand", on ? "1" : "0");
    applyTextLevel(on ? Math.max(1, textLevel()) : 0);
    var oh = $("one-hand-mode"); if (oh) oh.setAttribute("aria-pressed", on ? "true" : "false");
    renderChrome();
  }
  function exitEasyPreset() {
    if (!document.body.classList.contains("easy-mode")) return;
    document.body.classList.remove("easy-mode");
    storage.set("bridgewords.easyMode", "0");
    var eb = $("easy-mode"); if (eb) eb.setAttribute("aria-pressed", "false");
  }
  var easyBtn = $("easy-mode");
  if (easyBtn) easyBtn.addEventListener("click", function () {
    applyEasyMode(!document.body.classList.contains("easy-mode"));
  });
  if (storage.get("bridgewords.easyMode") === "1") {
    document.body.classList.add("easy-mode", "one-hand");
    state.oneHand = true;
    if (textLevel() < 1) storage.set("bridgewords.textLevel", "1");
  }
  applyTextLevel(textLevel());
  var sunQuickBtn = $("sunlight-quick");
  if (sunQuickBtn) sunQuickBtn.addEventListener("click", function () {
    var on = document.body.classList.toggle("sunlight");
    storage.set("bridgewords.sunlight", on ? "1" : "0");
    renderChrome();
  });
  var undoBtn = $("sticky-undo");
  if (undoBtn) undoBtn.addEventListener("click", function () {
    var snap = undoStack.pop();
    if (!snap) return;
    applySnapshot(snap);
    $("patient-lang").value = state.patientLang;
    $("clinic-lang").value = state.clinicLang;
    $("pain").value = state.pain == null ? 0 : state.pain;
    syncInputsFromState();
    renderAll();
    openFoldsForSelections();
  });
  var startAgainBtn = $("start-again");
  if (startAgainBtn) startAgainBtn.addEventListener("click", function () {
    pushUndo();
    state.symptom = null; state.area = null; state.pain = null; state.needs = {};
    state.duration = null; state.emergency = null; state.answer = null;
    state.scenario = null; state.number = ""; state.who = null;
    state.painQuality = null; state.appointment = ""; state.temperature = "";
    state.showText = ""; state.showKind = ""; state.redFlag = false;
    state.interpreterRequest = false; state.spellText = "";
    state.childAge = ""; state.childWeight = ""; state.bloodType = "";
    state.teachBack = {}; state.teachBackAt = ""; state.consent = null;
    state.qaLog = []; state.capturedAnswer = null; state.capturedQuestion = null;
    state.trend = null; state.sharedCard = false; state.pregnantAnswer = false;
    state.questionSearch = "";
    var typedEl = $("typed-input"); if (typedEl) typedEl.value = "";
    $("pain").value = 0;
    syncInputsFromState();
    renderAll();
    window.scrollTo({ top: 0, behavior: scrollBehavior() });
  });
  var giveBtn = $("give-phone");
  if (giveBtn) giveBtn.addEventListener("click", function () { showToStaff(true); });
  var clinicGiveBtn = $("clinic-give-phone");
  if (clinicGiveBtn) clinicGiveBtn.addEventListener("click", function () { showToStaff(true); });
  var askEntryBtn = $("staff-ask-entry");
  if (askEntryBtn) askEntryBtn.addEventListener("click", function () {
    handoffMode = true;
    staffOpenedAt = Date.now();
    var allQ = $("handoff-all-questions");
    if (allQ) allQ.hidden = true;
    var moreB = $("handoff-more-questions");
    if (moreB) moreB.setAttribute("aria-expanded", "false");
    fillStaffOverlay();
    var hp = $("handoff-panel");
    if (hp) hp.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
  });
  var emClose = $("emergency-close");
  if (emClose) emClose.addEventListener("click", function () {
    var panel = $("emergency-inline");
    if (panel) panel.hidden = true;
    var stripEl = $("emergency-strip");
    if (stripEl) { stripEl.setAttribute("aria-expanded", "false"); stripEl.focus({ preventScroll: true }); }
  });
  window.addEventListener("popstate", function () {
    if (!$("privacy-overlay").hidden) { hidePrivacy(); return; }
    if (!$("staff-overlay").hidden) {
      if (handoffMode) {
        var exitEl = $("staff-exit");
        if (exitEl) exitEl.textContent = STR[state.patientLang].holdHint;
      } else hideStaff();
    }
  });
  var stickySpeak = $("sticky-speak");
  if (stickySpeak) stickySpeak.addEventListener("click", function () {
    var msg = buildMessage(state.clinicLang);
    speakSegments(msg.speakParts, state.clinicLang);
  });
  var staffSpeak = $("staff-speak");
  if (staffSpeak) staffSpeak.addEventListener("click", function () {
    var msg = buildMessage(state.clinicLang);
    speakSegments(msg.speakParts, state.clinicLang);
  });
  var staffSlow = $("staff-speak-slow");
  if (staffSlow) staffSlow.addEventListener("click", function () {
    var msg = buildMessage(state.clinicLang);
    speakSegments(msg.speakPartsShort, state.clinicLang, 0.65);
  });
  // Tremor guard + undo history: capture before the real handler runs.
  var lastTapKey = "", lastTapAt = 0;
  document.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target.closest(".tile,.chip,.pictogram,.teachback-chip,.handoff-answer,.handoff-question-btn,.pain-btn,.lang-button,.staff-lang-btn") : null;
    if (!t) return;
    var key = t.getAttribute("data-focus-key") || t.textContent;
    var now = Date.now();
    if (shouldIgnoreRepeatTap(lastTapKey, lastTapAt, key, now)) {
      e.preventDefault(); e.stopPropagation(); return;
    }
    lastTapKey = key; lastTapAt = now;
    if (state.sharedCard && !t.closest("#capture-answers, #handoff-panel, #capture-pain"))
      state.sharedCard = false;
    pushUndo();
  }, true);
  $("large-text").addEventListener("click", function () {
    var level = applyTextLevel((textLevel() + 1) % 3);
    if (level === 0) exitEasyPreset();
    renderChrome();
  });
  var voiceTestBtn = $("voice-test");
  if (voiceTestBtn) voiceTestBtn.addEventListener("click", function () {
    renderVoiceDiagnostic();
    speak(STR[state.patientLang].trustLine, state.patientLang);
  });
  renderVoiceDiagnostic();
  $("impact-reset").addEventListener("click", function () {
    armErase($("impact-reset"), function () {
      impact = { cards: 0, langs: {} };
      saveImpact();
      renderImpact();
    });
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
      if (state.number.length < 12) { pushUndo(); state.number += btn.getAttribute("data-digit"); }
      state.answer = null; state.scenario = null; state.emergency = null; state.temperature = ""; state.appointment = ""; state.showText = ""; state.showKind = ""; state.interpreterRequest = false;
      renderAll();
    });
  });
  var numClear = $("number-clear");
  if (numClear) numClear.addEventListener("click", function () {
    if (state.number) pushUndo();
    state.number = ""; renderAll();
  });
  var numBack = $("number-backspace");
  if (numBack) numBack.addEventListener("click", function () {
    if (state.number) pushUndo();
    state.number = state.number.slice(0, -1); renderAll();
  });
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
      renderChrome();
    });
  });
  var strip = $("emergency-strip");
  if (strip) strip.addEventListener("click", function () {
    var panel = $("emergency-inline");
    if (!panel) return;
    panel.hidden = !panel.hidden;
    strip.setAttribute("aria-expanded", panel.hidden ? "false" : "true");
    if (!panel.hidden) {
      panel.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
      var first = panel.querySelector("button");
      if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, 350);
    }
  });
  var restoredContinue = $("restored-continue");
  if (restoredContinue) restoredContinue.addEventListener("click", function () {
    if (!pendingRestore) return;
    var snap = pendingRestore;
    pendingRestore = null;
    applySnapshot(snap);
    if (window.__bwHeldNotes) {
      var held = window.__bwHeldNotes; window.__bwHeldNotes = null;
      if (!state.allergyText) state.allergyText = held.allergyText;
      if (!state.medText) state.medText = held.medText;
      if (!Object.keys(state.allergyPicks).length) state.allergyPicks = held.allergyPicks;
      if (!Object.keys(state.medPicks).length) state.medPicks = held.medPicks;
      if (!Object.keys(state.conditionPicks).length) state.conditionPicks = held.conditionPicks;
    }
    $("patient-lang").value = state.patientLang;
    $("clinic-lang").value = state.clinicLang;
    $("pain").value = state.pain == null ? 0 : state.pain;
    if ($("restored-banner")) $("restored-banner").hidden = true;
    syncInputsFromState();
    renderAll();
    openFoldsForSelections();
    pulseShowButton();
  });
  var restoredClear = $("restored-clear");
  if (restoredClear) restoredClear.addEventListener("click", function () {
    armErase(restoredClear, function () {
      window.__bwHeldNotes = null;
      wipePatientData({ keepClinicLang: true, keepPatientLang: true, keepPrefs: true });
      renderAll();
    });
  });
  // Any other interaction means the user is building a new card:
  // discard the held previous card instead of overwriting their work.
  ["click", "input", "change"].forEach(function (type) {
    document.addEventListener(type, function (e) {
      if (!pendingRestore) return;
      var t = e.target;
      if (t && t.closest && t.closest("#restored-banner, #settings-menu, .lang-row, " +
        "#patient-lang-buttons, #welcome-panel, .quick-nav, .view-toggle, #emergency-strip, footer")) return;
      pendingRestore = null;
      storage.remove("bridgewords.recent");
      if ($("restored-banner")) $("restored-banner").hidden = true;
    }, true);
  });
  var apptShow = $("appointment-show");
  if (apptShow) apptShow.addEventListener("click", function () {
    var v = validAppointment($("appointment-input").value);
    if (!v) {
      $("appointment-input").setAttribute("aria-invalid", "true");
      $("copy-status").textContent = STR[state.patientLang].pickDateFirst;
      fieldError($("appointment-input"), STR[state.patientLang].pickDateFirst);
      $("appointment-input").focus();
      return;
    }
    $("appointment-input").removeAttribute("aria-invalid");
    clearOverrides(); state.appointment = v;
    renderAll();
    if (new Date(v) < new Date()) $("copy-status").textContent = STR[state.patientLang].appointmentPast;
    showToStaff();
  });
  var tempShow = $("temperature-show");
  if (tempShow) tempShow.addEventListener("click", function () {
    var v = parseFloat($("temperature-input").value);
    var temp = isFinite(v)
      ? validTemperature(v.toFixed(1).replace(/\.0$/, "") + "°" + $("temp-unit").value) : "";
    if (!temp) {
      $("temperature-input").setAttribute("aria-invalid", "true");
      $("copy-status").textContent = STR[state.patientLang].checkNumber;
      fieldError($("temperature-input"), STR[state.patientLang].checkNumber);
      $("temperature-input").focus();
      return;
    }
    $("temperature-input").removeAttribute("aria-invalid");
    state.temperature = temp;
    state.emergency = null; state.answer = null; state.scenario = null;
    state.number = ""; state.appointment = ""; state.showText = ""; state.showKind = ""; state.interpreterRequest = false;
    renderAll(); showToStaff();
  });
  var slowBtn = $("speak-slow");
  if (slowBtn) slowBtn.addEventListener("click", function () {
    var msg = buildMessage(state.clinicLang);
    speakSegments(msg.speakPartsShort, state.clinicLang, 0.65);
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
      state.kiosk = false;
      wipePatientData({ keepClinicLang: true, keepPatientLang: true, eraseAllStorage: true });
      if ($("langpack-remove")) $("langpack-remove").hidden = true;
      impact = { cards: 0, langs: {} }; renderImpact();
      renderAll();
      $("copy-status").textContent = STR[state.patientLang].startOverDone;
    });
  });

  /* --- Smart alternatives wiring --- */
  function clearOverrides() {
    state.sharedCard = false;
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
      allergies: state.allergyText, medications: state.medText,
      allergyPicks: Object.keys(state.allergyPicks).filter(function (k) { return state.allergyPicks[k]; }),
      medPicks: Object.keys(state.medPicks).filter(function (k) { return state.medPicks[k]; }),
      conditionPicks: Object.keys(state.conditionPicks).filter(function (k) { return state.conditionPicks[k]; }),
      interpreterPhone: $("interpreter-phone").value,
      address: $("address-input").value,
      allergyStatus: state.allergyStatus, medStatus: state.medStatus,
      bloodType: state.bloodType, childAge: state.childAge, childWeight: state.childWeight
    });
  }
  function addLangOption(code) {
    ["patient-lang", "clinic-lang"].forEach(function (id) {
      var sel = $(id);
      if (!sel || Array.prototype.some.call(sel.options, function (o) { return o.value === code; })) return;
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
  if (state.patientLang && !Array.prototype.some.call($("patient-lang").options, function (o) { return o.value === state.patientLang; })) {
    // pack was removed but recent still references it
    state.patientLang = "zh";
  }
  if (state.clinicLang && !Array.prototype.some.call($("clinic-lang").options, function (o) { return o.value === state.clinicLang; })) {
    state.clinicLang = "en";
  }
  $("patient-lang").value = state.patientLang;
  $("clinic-lang").value = state.clinicLang;
  if ($("interpreter-phone")) $("interpreter-phone").value = storage.get("bridgewords.interpreterPhone") || "";
  if ($("address-input")) $("address-input").value = storage.get("bridgewords.address") || "";
  var sharedPayload = decodeSharePayload(location.hash);
  if (sharedPayload && sharedPayload.text) {
    pendingRestore = null;
    if ($("restored-banner")) $("restored-banner").hidden = true;
    if (sharedPayload.patientLang) state.patientLang = sharedPayload.patientLang;
    if (sharedPayload.clinicLang) state.clinicLang = sharedPayload.clinicLang;
    $("patient-lang").value = state.patientLang;
    $("clinic-lang").value = state.clinicLang;
    state.showText = sharedPayload.text; state.showKind = "typed";
    state.sharedCard = true;
    try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
  }

  var typedShow = $("typed-show");
  if (typedShow) typedShow.addEventListener("click", function () {
    var v = $("typed-input").value.trim().slice(0, 300);
    if (!v) {
      $("typed-input").setAttribute("aria-invalid", "true");
      $("copy-status").textContent = STR[state.patientLang].writeFirst;
      $("typed-input").focus();
      return;
    }
    $("typed-input").removeAttribute("aria-invalid");
    clearOverrides(); state.showText = v; state.showKind = "typed";
    renderAll(); showToStaff();
  });
  var redFlagBtn = $("red-flag");
  if (redFlagBtn) redFlagBtn.addEventListener("click", function () {
    state.redFlag = !state.redFlag;
    if (state.redFlag) {
      state.number = ""; state.temperature = ""; state.appointment = "";
      state.showText = ""; state.showKind = ""; state.interpreterRequest = false;
    }
    renderAll();
    if (state.redFlag) showToStaff();
  });
  function refreshInterpreterCall() {
    var link = $("interpreter-call");
    if (!link) return;
    var href = telHref($("interpreter-phone").value);
    link.hidden = !href;
    if (href) link.href = href;
    else link.removeAttribute("href");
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
    if (!v) {
      addrInput.setAttribute("aria-invalid", "true");
      $("copy-status").textContent = STR[state.patientLang].writeFirst;
      addrInput.focus();
      return;
    }
    addrInput.removeAttribute("aria-invalid");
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
    if (state.pictogram && grid) grid.scrollIntoView({ behavior: scrollBehavior() });
  });
  var spellShow = $("spell-show");
  if (spellShow) spellShow.addEventListener("click", function () {
    var v = state.spellText.trim();
    if (!v) { $("copy-status").textContent = STR[state.patientLang].writeFirst; return; }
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
      state.allergyText = profile.allergies; state.medText = profile.medications;
      state.allergyStatus = profile.allergyStatus; state.medStatus = profile.medStatus;
      state.bloodType = profile.bloodType;
      state.childAge = profile.childAge; state.childWeight = profile.childWeight;
      state.teachBack = {}; state.teachBackAt = ""; state.consent = null;
      state.qaLog = []; state.capturedAnswer = null; state.capturedQuestion = null;
      state.sharedCard = false;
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
      syncInputsFromState();
      renderAll();
      openFoldsForSelections();
      if (status) status.textContent = STR[state.patientLang].profileImported;
    }).catch(function () {
      var status = $("profile-status");
      if (status) status.textContent = STR[state.patientLang].profileInvalid;
    });
    importInput.value = "";
  });
  var shareLinkBtn = $("share-link");
  if (shareLinkBtn) shareLinkBtn.addEventListener("click", function () {
    var url = location.origin + location.pathname + encodeShareHash(summaryText(), state.patientLang, state.clinicLang);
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
    countrySel.removeAttribute("aria-invalid");
    storage.set("bridgewords.emergencyCountry", countrySel.value);
  });
  var confirmBtn = $("emergency-confirm");
  if (confirmBtn) confirmBtn.addEventListener("click", function () {
    var entry = /^\d+$/.test(countrySel.value)
      ? EMERGENCY_NUMBERS[Number(countrySel.value)] : null;
    var link = $("emergency-call");
    var hint = $("emergency-hint");
    if (!entry) {
      countrySel.setAttribute("aria-invalid", "true");
      link.hidden = true;
      link.removeAttribute("href");
      if (hint) hint.textContent = STR[state.patientLang].chooseCountry;
      $("emergency-result").hidden = false;
      countrySel.focus();
      return;
    }
    countrySel.removeAttribute("aria-invalid");
    link.hidden = false;
    link.href = "tel:" + entry.number;
    link.textContent = STR[state.patientLang].callNow + " " + entry.number + " — " + entry.country;
    if (hint) hint.textContent = STR[state.patientLang].verifyLocally;
    $("emergency-result").hidden = false;
    link.focus();
  });


  var ohBtn2 = $("one-hand-mode");
  if (ohBtn2) {
    state.oneHand = storage.get("bridgewords.oneHand") === "1";
    ohBtn2.addEventListener("click", function () {
      state.oneHand = !state.oneHand;
      storage.set("bridgewords.oneHand", state.oneHand ? "1" : "0");
      if (!state.oneHand) exitEasyPreset();
      renderAll();
    });
  }
  [["child-age", "childAge"], ["child-weight", "childWeight"]].forEach(function (cfg) {
    var el = $(cfg[0]);
    if (el) el.addEventListener("input", function () {
      state[cfg[1]] = cfg[1] === "childWeight" ? validChildWeight(el.value) : el.value.slice(0, 24);
      renderCard(); saveRecent();
    });
  });
  var btSel = $("blood-type");
  if (btSel) btSel.addEventListener("change", function () { state.bloodType = btSel.value; renderAll(); });
  function showKindCard(kind) {
    clearOverrides();
    state.showText = ""; state.showKind = kind;
    renderAll(); showToStaff();
  }
  var hoBtn = $("show-handover");
  if (hoBtn) hoBtn.addEventListener("click", function () { showKindCard("handover"); });
  var tbBtn = $("show-teachback");
  if (tbBtn) tbBtn.addEventListener("click", function () {
    if (!teachBackText(state.clinicLang)) {
      var st = $("journey-status");
      if (st) st.textContent = STR[state.patientLang].teachBackEmpty;
      return;
    }
    state.teachBackAt = new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
    showKindCard("teachback");
  });
  var fuBtn = $("family-update");
  if (fuBtn) fuBtn.addEventListener("click", function () {
    var text = familyUpdateText(state.patientLang);
    var done = function (ok) { var st = $("journey-status"); if (st) st.textContent = ok ? STR[state.patientLang].familyUpdateDone : STR[state.patientLang].copyFailed; };
    if (navigator.clipboard && navigator.clipboard.writeText)
      navigator.clipboard.writeText(text).then(function () { done(true); }).catch(function () { done(fallbackCopy(text)); });
    else done(fallbackCopy(text));
  });
  var icsBtn = $("download-ics");
  if (icsBtn) icsBtn.addEventListener("click", function () {
    var appt = state.appointment || ($("appointment-input") ? $("appointment-input").value : "");
    var text = icsText(appt, "BridgeWords appointment");
    var st = $("journey-status");
    if (!text) {
      if (st) st.textContent = STR[state.patientLang].pickDateFirst;
      var apptIn = $("appointment-input");
      if (apptIn) { apptIn.setAttribute("aria-invalid", "true"); apptIn.focus(); }
      return;
    }
    var blob = new Blob([text], { type: "text/calendar" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "bridgewords-appointment.ics";
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 400);
    if (st) st.textContent = STR[state.patientLang].icsDone;
  });
  var psBtn = $("privacy-shield");
  if (psBtn) psBtn.addEventListener("click", showPrivacy);
  var prBtn = $("privacy-reveal");
  if (prBtn) prBtn.addEventListener("click", hidePrivacy);
  if (new URLSearchParams(location.search).get("view") === "clinic") setView(true);


  /* --- Staff round wiring --- */
  state.recentQuestions = safeParse(storage.get("bridgewords.recentQuestions"), []);
  if (!Array.isArray(state.recentQuestions)) state.recentQuestions = [];
  state.kiosk = storage.get("bridgewords.kiosk") === "1";
  var qSearch = $("question-search");
  if (qSearch) qSearch.addEventListener("input", function () {
    state.questionSearch = qSearch.value;
    renderTiles();
  });
  function chartNotes() {
    return { allergyPicks: state.allergyPicks, medPicks: state.medPicks,
      conditionPicks: state.conditionPicks,
      allergies: $("allergies").value.trim(), medications: $("medications").value.trim() };
  }
  var copyChartBtn = $("copy-chart");
  if (copyChartBtn) copyChartBtn.addEventListener("click", function () {
    var text = chartText(state.clinicLang, chartNotes());
    function done(ok) {
      var st = $("staff-status");
      if (st) st.textContent = ok ? STR[state.clinicLang].copied : STR[state.clinicLang].copyFailed;
      if (ok) recordCardShown();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); })
        .catch(function () { done(fallbackCopy(text)); });
    } else done(fallbackCopy(text));
  });
  var printSumBtn = $("print-summary");
  if (printSumBtn) printSumBtn.addEventListener("click", function () { recordCardShown(); window.print(); });
  function clearForNextPatient() {
    if (!$("staff-overlay").hidden) hideStaff();
    hidePrivacy();
    wipePatientData({ keepClinicLang: true, keepPrefs: true });
    renderAll();
    window.scrollTo({ top: 0, behavior: scrollBehavior() });
  }
  var nextBtn = $("next-patient");
  if (nextBtn) nextBtn.addEventListener("click", function () {
    armErase(nextBtn, clearForNextPatient, state.clinicLang);
  });
  var kioskTimer = null, kioskWarnTimer = null;
  function armKioskTimer() {
    if (kioskTimer) clearTimeout(kioskTimer);
    if (kioskWarnTimer) clearTimeout(kioskWarnTimer);
    var warn = $("kiosk-warning");
    if (warn) warn.hidden = true;
    var inStaffContext = document.body.classList.contains("clinic-mode") || handoffMode;
    if (!state.kiosk || !inStaffContext) return;
    kioskWarnTimer = setTimeout(function () {
      var st = $("staff-status");
      if (st) st.textContent = STR[state.clinicLang].kioskWarning;
      var w = $("kiosk-warning");
      if (w) {
        w.textContent = "⏳ " + STR[state.patientLang].kioskWarning + " " +
          STR[state.patientLang].kioskKeep;
        setLangDir(w, state.patientLang);
        w.hidden = false;
      }
    }, 150000);
    kioskTimer = setTimeout(clearForNextPatient, 180000);
  }
  ["click", "keydown", "input", "pointerdown", "touchstart", "scroll"].forEach(function (type) {
    document.addEventListener(type, armKioskTimer, { capture: true, passive: true });
  });
  var kioskBtn = $("kiosk-mode");
  if (kioskBtn) kioskBtn.addEventListener("click", function () {
    state.kiosk = !state.kiosk;
    storage.set("bridgewords.kiosk", state.kiosk ? "1" : "0");
    armKioskTimer();
    renderClinic();
  });
  armKioskTimer();
  var savedCountry = storage.get("bridgewords.emergencyCountry");
  var countryEl = $("emergency-country");
  if (countryEl && savedCountry != null && /^\d+$/.test(savedCountry) &&
      EMERGENCY_NUMBERS[Number(savedCountry)])
    countryEl.value = savedCountry;

  var settingsMenu = $("settings-menu");
  if (settingsMenu) {
    document.addEventListener("click", function (e) {
      if (settingsMenu.open && !settingsMenu.contains(e.target)) settingsMenu.open = false;
    });
    settingsMenu.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && settingsMenu.open) {
        settingsMenu.open = false;
        var sum = settingsMenu.querySelector("summary");
        if (sum) sum.focus();
      }
    });
  }
  var navEmergency = document.querySelector('.quick-nav a[href="#builder"]');
  if (navEmergency) navEmergency.addEventListener("click", function (e) {
    e.preventDefault();
    var stripEl = $("emergency-strip"), panelEl = $("emergency-inline");
    if (stripEl && panelEl && panelEl.hidden) stripEl.click();
    else if (stripEl) stripEl.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
  });
  [["typed-input", "typed-show"], ["address-input", "address-show"]].forEach(function (cfg) {
    var input = $(cfg[0]);
    if (!input) return;
    input.addEventListener("input", function () {
      input.removeAttribute("aria-invalid");
      syncShowButtons();
    });
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && cfg[0] === "address-input") {
        e.preventDefault();
        var btn = $(cfg[1]);
        if (btn && !btn.disabled) btn.click();
      }
    });
  });
  ["appointment-input", "temperature-input", "capture-child-age", "capture-child-weight",
   "emergency-country"].forEach(function (id) {
    var el = $(id);
    if (el) el.addEventListener("input", function () { el.removeAttribute("aria-invalid"); });
  });
  var painClear = $("pain-clear");
  if (painClear) painClear.addEventListener("click", function () {
    if (state.pain == null) return;
    pushUndo();
    state.pain = null;
    $("pain").value = 0;
    renderAll();
  });
  syncInputsFromState();
  renderAll();
}

function fieldError(input, message) {
  if (!input) return;
  var id = input.id + "-error";
  var el = document.getElementById(id);
  if (!el) {
    el = document.createElement("p");
    el.id = id;
    el.className = "field-error";
    el.setAttribute("role", "alert");
    input.insertAdjacentElement("afterend", el);
  }
  el.textContent = message || "";
  el.hidden = !message;
  if (message) input.setAttribute("aria-describedby", id);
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
  var target = clinic ? $("staff-summary-heading") : $("builder");
  if (target) target.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
}

if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", function () {
    try { init(); } catch (e) {
      if (window.console) console.error("BridgeWords init:", e);
      try { renderAll(); } catch (e2) { /* static shell stays usable */ }
    }
  });
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    STR: STR, LANG_META: LANG_META, state: state, buildMessage: buildMessage, fill: fill,
    snapshotState: snapshotState, validSnapshot: validSnapshot, applySnapshot: applySnapshot,
    addFavorite: addFavorite, pickVoice: pickVoice, resolveSpeechPlan: resolveSpeechPlan, voiceDiagnostic: voiceDiagnostic, splitSentences: splitSentences, normalizeSpeechText: normalizeSpeechText, buildSpeechQueue: buildSpeechQueue, safeParse: safeParse,
    SYMPTOM_ICONS: SYMPTOM_ICONS, NEED_ICONS: NEED_ICONS, EMERGENCY_ICONS: EMERGENCY_ICONS,
    ANSWER_ICONS: ANSWER_ICONS, SCENARIO_ICONS: SCENARIO_ICONS, SCENARIO_GROUPS: SCENARIO_GROUPS,
    ALLERGY_ICONS: ALLERGY_ICONS, MED_ICONS: MED_ICONS, selectedLabels: selectedLabels,
    WHO_ICONS: WHO_ICONS, QUALITY_ICONS: QUALITY_ICONS, CONDITION_ICONS: CONDITION_ICONS,
    detectLang: detectLang, formatAppointment: formatAppointment,
    EMERGENCY_NUMBERS: EMERGENCY_NUMBERS, sanitizePhone: sanitizePhone, telHref: telHref,
    composeFragments: composeFragments, makeProfile: makeProfile, validateProfile: validateProfile,
    encodeShareHash: encodeShareHash, decodeShareHash: decodeShareHash, decodeSharePayload: decodeSharePayload,
    icsText: icsText, familyUpdateText: familyUpdateText, handoverText: handoverText, teachBackText: teachBackText, validChildWeight: validChildWeight,
    validateLanguagePack: validateLanguagePack, registerLanguagePack: registerLanguagePack,
    validAppointment: validAppointment, validTemperature: validTemperature,
    PICTOGRAMS: PICTOGRAMS, walletLines: walletLines, hasCardSelections: hasCardSelections,
    COMMON_SYMPTOMS: COMMON_SYMPTOMS, CORE_ANSWERS: CORE_ANSWERS, shouldIgnoreRepeatTap: shouldIgnoreRepeatTap,
    QUESTION_GROUPS: QUESTION_GROUPS, TOP_QUESTIONS: TOP_QUESTIONS, CAPTURE_ANSWERS: CAPTURE_ANSWERS,
    staffSummary: staffSummary, chartText: chartText, recordAnswer: recordAnswer,
    filterQuestions: filterQuestions, resetForNextPatient: resetForNextPatient, safetyFlags: safetyFlags,
    QUESTION_ANSWERS: QUESTION_ANSWERS, answerOptionsFor: answerOptionsFor,
    answerLabel: answerLabel, nextSuggestedQuestion: nextSuggestedQuestion,
    swapLanguages: swapLanguages, tempBoth: tempBoth, summaryText: summaryText,
    complaintText: complaintText, notesText: notesText, wipePatientData: wipePatientData,
    resetCardSelections: resetCardSelections, CACHE_VERSION: CACHE_VERSION,
    SPEECH_FRAGMENTS: SPEECH_FRAGMENTS, templatePrefix: templatePrefix, speakSegments: speakSegments
  };
}
