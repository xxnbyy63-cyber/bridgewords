"use strict";
/* BridgeWords — bilingual clinic cards. Hosted builds fetch voice files by language. */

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
    patientView: "For me", clinicView: "For staff",
    languages: "Languages", iSpeak: "I speak", clinicSpeaks: "Staff speak",
    howFeel: "How do you feel?", wherePain: "Where is the problem?",
    painLevel: "Pain level", iNeed: "I need…",
    myNotes: "Allergies & medicines",
    allergies: "Allergies (e.g. penicillin, peanuts)",
    medications: "Medicines I take (e.g. metformin 500mg)",
    clearNotes: "Erase my notes from this phone",
    showCard: "Show this card", speakAloud: "Speak aloud for staff",
    printCard: "Print emergency card",
    notMedical: "This app helps you talk. It is not a doctor. In an emergency, call your local emergency number.",
    speakQuestion: "Speak question",
    copySummary: "Copy the words", copied: "Copied. You can paste it in a message.",
    showStaff: "Show staff in large text", exitStaff: "Tap to exit",
    largeText: "Large text",
    impactTitle: "How much you used this",
    impactNote: "Usage counts stay in this browser. They are not sent to BridgeWords.",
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
    speechUnavailable: "Audio unavailable. Check connection and media volume, retry, or show the card.",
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
    patientView: "我自己用", clinicView: "医护用",
    languages: "语言", iSpeak: "我的语言", clinicSpeaks: "医护说",
    howFeel: "您哪里不舒服？", wherePain: "问题在哪个部位？",
    painLevel: "疼痛程度", iNeed: "我需要…",
    myNotes: "过敏和药物",
    allergies: "过敏（例如：青霉素、花生）",
    medications: "我吃的药（例如 二甲双胍 500mg）",
    clearNotes: "删掉这台手机上的记录",
    showCard: "出示这张卡片", speakAloud: "朗读给医护人员听",
    printCard: "打印急诊卡",
    notMedical: "这个应用帮您沟通。它不是医生。紧急情况请打当地急救电话。",
    speakQuestion: "朗读问题",
    copySummary: "复制文字", copied: "已复制。可以粘贴到消息里。",
    showStaff: "给医护看（大字）", exitStaff: "点按退出",
    largeText: "大字体",
    impactTitle: "您用过多少次",
    impactNote: "使用次数保存在此浏览器，不会发送给 BridgeWords。",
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
    speechUnavailable: "语音暂时未能播放。请检查网络和媒体音量后再点一次。仍无声音时请出示文字卡片。手动输入的文字需要手机安装对应语言的语音。",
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
      lie_down: "躺下休息", family: "联系我的家人", wheelchair: "轮椅", pharmacy: "药房", appointment: "预约", insurance: "帮忙处理医保或保险文件"
    },
    questions: {
      where: "哪里痛？", when: "什么时候开始的？",
      allergy: "您对什么药物过敏吗？", meds: "您在吃什么药？",
      pregnant: "您有可能怀孕吗？", wait: "请在这里等一下，医生马上来。",
      tests: "我们需要做一些检查。", breath: "请深呼吸。", fever_q: "您发烧吗？", blood_thinners: "您吃抗凝血药吗？", insurance_id: "您有医保卡或身份证件吗？", follow_up: "请回来复诊。", getting_worse: "疼痛在加重吗？", eaten: "您今天吃过或喝过东西吗？"
    }
  },
  es: {
    patientView: "Para mí", clinicView: "Para el personal",
    languages: "Idiomas", iSpeak: "Yo hablo", clinicSpeaks: "El personal habla",
    howFeel: "¿Cómo te sientes?", wherePain: "¿Dónde está el problema?",
    painLevel: "Nivel de dolor", iNeed: "Necesito…",
    myNotes: "Alergias y medicinas",
    allergies: "Alergias (p. ej., penicilina, cacahuetes)",
    medications: "Medicinas que tomo (p. ej. metformina 500mg)",
    clearNotes: "Borrar mis notas de este teléfono",
    showCard: "Muestra esta tarjeta", speakAloud: "Leer en voz alta para el personal",
    printCard: "Imprimir tarjeta de emergencia",
    notMedical: "Esta app te ayuda a hablar. No es un médico. En una emergencia, llama al número de emergencias de aquí.",
    speakQuestion: "Leer la pregunta",
    copySummary: "Copiar el texto", copied: "Copiado. Puedes pegarlo en un mensaje.",
    showStaff: "Mostrar al personal (letra grande)", exitStaff: "Toca para salir",
    largeText: "Texto grande",
    impactTitle: "Cuánto lo has usado",
    impactNote: "El uso se cuenta en este navegador. No se envía a BridgeWords.",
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
    speechUnavailable: "No se pudo reproducir el audio. Revisa la conexión y el volumen multimedia y vuelve a tocar. Si no hay sonido, muestra la tarjeta.",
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
    patientView: "لي أنا", clinicView: "للطاقم",
    languages: "اللغات", iSpeak: "أنا أتكلم", clinicSpeaks: "الطاقم يتكلم",
    howFeel: "كيف تشعر؟", wherePain: "أين المشكلة؟",
    painLevel: "مستوى الألم", iNeed: "أحتاج إلى…",
    myNotes: "الحساسية والأدوية",
    allergies: "الحساسية (مثلًا: البنسلين، الفول السوداني)",
    medications: "الأدوية التي آخذها (مثلًا ميتفورمين 500mg)",
    clearNotes: "حذف ملاحظاتي من هذا الهاتف",
    showCard: "أرِ هذه البطاقة", speakAloud: "النطق بصوت عالٍ للطاقم",
    printCard: "طباعة بطاقة الطوارئ",
    notMedical: "هذا التطبيق يساعدك على الكلام. إنه ليس طبيبًا. في الطوارئ اتصل برقم الطوارئ المحلي.",
    speakQuestion: "نطق السؤال",
    copySummary: "نسخ الكلمات", copied: "تم النسخ. يمكنك لصقه في رسالة.",
    showStaff: "إظهار للطاقم (كلمات كبيرة)", exitStaff: "اضغط للخروج",
    largeText: "نص كبير",
    impactTitle: "كم مرة استخدمته",
    impactNote: "يُحفظ عدد مرات الاستخدام في هذا المتصفح ولا يُرسل إلى BridgeWords.",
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
    speechUnavailable: "تعذر تشغيل الصوت. تحقق من الاتصال ومستوى صوت الوسائط ثم اضغط مجددًا. إذا لم يعمل الصوت، اعرض البطاقة.",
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
      breathing: "صعوبة في التنفس", allergic: "تفاعل حساسية", toothache: "ألم في الأسنان", sore_throat: "ألم في الحلق", ear_pain: "ألم في الأذن", rash: "طفح جلدي", diarrhea: "إسهال", swelling: "تورم", fainted: "أغمي عليّ"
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
    patientView: "Pour moi", clinicView: "Pour le personnel",
    languages: "Langues", iSpeak: "Je parle", clinicSpeaks: "Le personnel parle",
    howFeel: "Comment vous sentez-vous ?", wherePain: "Où est le problème ?",
    painLevel: "Niveau de douleur", iNeed: "J’ai besoin de…",
    myNotes: "Allergies et médicaments",
    allergies: "Allergies (ex. pénicilline, arachides)",
    medications: "Médicaments que je prends (ex. metformine 500mg)",
    clearNotes: "Effacer mes notes de ce téléphone",
    showCard: "Montrez cette carte", speakAloud: "Lire à voix haute pour le personnel",
    printCard: "Imprimer la carte d’urgence",
    notMedical: "Cette appli vous aide à parler. Ce n’est pas un médecin. En urgence, appelez le numéro d’urgence d’ici.",
    speakQuestion: "Lire la question",
    copySummary: "Copier le texte", copied: "Copié. Vous pouvez le coller dans un message.",
    showStaff: "Montrer au personnel en gros caractères", exitStaff: "Touchez pour quitter",
    largeText: "Grand texte",
    impactTitle: "Combien vous l’avez utilisée",
    impactNote: "L’usage est compté dans ce navigateur. Il n’est pas envoyé à BridgeWords.",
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
    speechUnavailable: "Lecture audio impossible. Vérifiez la connexion et le volume multimédia, puis réessayez. Si le son reste indisponible, montrez la carte.",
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
    patientView: "Cho tôi", clinicView: "Cho nhân viên",
    languages: "Ngôn ngữ", iSpeak: "Tôi nói", clinicSpeaks: "Nhân viên nói",
    howFeel: "Bạn cảm thấy thế nào?", wherePain: "Vấn đề ở đâu?",
    painLevel: "Mức độ đau", iNeed: "Tôi cần…",
    myNotes: "Dị ứng và thuốc",
    allergies: "Dị ứng (ví dụ: penicillin, đậu phộng)",
    medications: "Thuốc tôi uống (ví dụ metformin 500mg)",
    clearNotes: "Xóa ghi chú của tôi khỏi điện thoại này",
    showCard: "Đưa thẻ này xem", speakAloud: "Đọc to cho nhân viên nghe",
    printCard: "In thẻ cấp cứu",
    notMedical: "Ứng dụng này giúp bạn nói chuyện. Nó không phải bác sĩ. Khi khẩn cấp, hãy gọi số cấp cứu ở đây.",
    speakQuestion: "Đọc câu hỏi",
    copySummary: "Sao chép chữ", copied: "Đã sao chép. Bạn dán vào tin nhắn được.",
    showStaff: "Cho nhân viên xem (chữ lớn)", exitStaff: "Chạm để thoát",
    largeText: "Chữ lớn",
    impactTitle: "Bạn đã dùng bao nhiêu lần",
    impactNote: "Số lần dùng được lưu trong trình duyệt này, không gửi cho BridgeWords.",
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
    speechUnavailable: "Không phát được âm thanh. Hãy kiểm tra kết nối và âm lượng đa phương tiện rồi nhấn lại. Nếu vẫn không có tiếng, hãy đưa thẻ cho nhân viên xem.",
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
   Kept as fixed phrases in all six languages; merged into STR so
   parity tests cover every key. Communication only — no medical advice. */
var EXTRA_STR = {
  en: {
    answerBoard:"Answer staff — tap one", answerHint:"Big answers you can show when speaking is hard.",
    numberPad:"Show a number", clearNumber:"Clear", backspace:"Delete last digit", showNumber:"Show number",
    numberSentence:"The number is {n}.", scenarioTitle:"Help for common needs", scenarioHint:"Tap one sentence to show staff.",
    quickAllergies:"Tap your allergies", quickMeds:"Tap medicines you take",
    sunlightMode:"Bright sun mode", reduceMotion:"Less movement", offlineReady:"Text ready without internet", offlineNow:"No internet",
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
    sunlightMode:"强光下看清", reduceMotion:"少动一点", offlineReady:"文字可离线使用", offlineNow:"当前离线",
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
    sunlightMode:"Modo sol fuerte", reduceMotion:"Menos movimiento", offlineReady:"Texto listo sin conexión", offlineNow:"Sin conexión",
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
    sunlightMode:"وضع الشمس القوية", reduceMotion:"حركة أقل", offlineReady:"النص جاهز دون إنترنت", offlineNow:"دون إنترنت",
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
    sunlightMode:"Mode plein soleil", reduceMotion:"Moins de mouvement", offlineReady:"Texte prêt hors ligne", offlineNow:"Hors ligne",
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
    sunlightMode:"Chế độ nắng gắt", reduceMotion:"Ít chuyển động hơn", offlineReady:"Văn bản có sẵn ngoại tuyến", offlineNow:"Ngoại tuyến",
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
var EXTRA2_STR = {"en":{"whoTitle":"Who is this card for?","painQualityTitle":"What does the pain feel like?","conditionsTitle":"Illnesses I have (tap)","onboarding":"1) Pick your language.  2) Tap how you feel.  3) Show staff.","dismiss":"OK","appointmentTitle":"Show my visit date & time","appointmentHint":"Choose the date staff gave you. Show it big.","showAppointment":"Show date & time","staffQuick":"Tap a question to show it in the patient’s language. Let the patient tap an answer.","conditionSentence":"Illnesses I have: {value}","painQualitySentence":"Pain type: {quality}.","appointmentSentence":"My next visit is {when}.","temperatureTitle":"Show fever number","showTemperature":"Show fever number","shareCard":"Send the words","startOver":"Clear saved BridgeWords data in this browser","startOverDone":"BridgeWords reset in this browser. Saved files and shared links may still exist.","emergencyStrip":"🚑 Emergency? Tap here first","slowSpeech":"Speak slowly","tempSentence":"My temperature is {n}.","whoLabels":{"me":"Me","child":"My child","parent":"My parent","spouse":"My spouse / partner","family":"Another family member"},"whoPhrases":{"me":"This card is for me.","child":"This card is for my child.","parent":"This card is for my parent.","spouse":"This card is for my spouse / partner.","family":"This card is for my family member."},"painQuality":{"sharp":"sharp","dull":"dull / aching","burning":"burning","pressure":"like pressure / squeezing","comes_goes":"it comes and goes"},"conditions":{"diabetes":"diabetes","hypertension":"high blood pressure","asthma":"asthma","heart_disease":"heart disease","kidney_disease":"kidney disease","epilepsy":"epilepsy / seizures"},"scenarioGroups":{"family":"Child & family care","rights":"Hearing, seeing & saying yes or no","urgent":"Pregnancy & feeling unsafe","practical":"Costs & practical help","special":"Teeth, eyes & private things"},"scenarioPhrases":{"child_fever":"My child has a fever.","child_not_eating":"My child is not eating or drinking.","child_breathing":"My child is breathing fast or with difficulty.","caregiver_talk":"I am family, and I help care for them. Please talk to me too.","dementia_confused":"He/She has a memory illness (dementia) and may be confused.","help_answer":"He/She cannot explain. I will help answer.","deaf_write":"I am deaf. Please write things down.","hard_hearing_face":"I am hard of hearing. Please face me and speak clearly.","low_vision_large":"I have low vision. Please use large print.","explain_risks":"Please tell me the good and bad sides.","consent_interpreter":"I need a person to translate before I say yes.","no_consent":"I say no to this. Please tell me other choices.","labor_contractions":"I am having a baby. I have contractions.","waters_broke":"My waters broke.","pregnant_bleeding":"I am pregnant and bleeding.","unsafe_self":"I feel unsafe and might hurt myself. Please help me stay safe.","quiet_safe":"I need a quiet, safe place and help now.","pain_spreads":"The pain spreads to my arm or jaw.","cost_how_much":"How much will this cost?","cannot_pay":"I cannot pay today. What are my options?","transport_home":"I need help getting home / transport.","phone_charger":"I need to charge my phone to contact family.","dietary":"I need food for my religion or diet.","prayer_quiet":"I need a quiet place to pray.","dental_treatment":"I need a dentist.","eye_exam":"I need my eyes checked.","vaccination":"I need a vaccine shot, or my vaccine record.","sexual_health_private":"I need private help with sexual health.","assault_private":"Someone hurt me. I need private, safe help.","alcohol_withdrawal":"I drink alcohol every day. I am worried about stopping."},"symptoms":{"eye_pain":"eye pain","vision_change":"my eyesight changed","urination_pain":"pain when I pee","back_pain":"back pain","joint_pain":"joint pain","weakness_numbness":"weak or numb"},"areas":{"eye":"eye","mouth":"mouth / teeth","neck":"neck","hip":"hip"},"needs":{"blanket":"a blanket","privacy":"privacy / a curtain","female_staff":"a woman staff member","charger":"a phone charger"},"answers":{"sometimes":"Sometimes","better":"Getting better","worse":"Getting worse","left_side":"Left side","right_side":"Right side"},"emergency":{"stroke_signs":"I may be having a stroke: face drooping, weak arm, hard to speak!","seizure_now":"I am having a seizure (fits)!","suicidal_help":"I might hurt myself. Please keep me safe and help now!"},"questions":{"diabetes_bp":"Do you have diabetes or high blood pressure?","last_medicine":"When did you last take your medicine?","pain_spread_q":"Does the pain spread to your arm or jaw?","alcohol_daily":"Do you drink alcohol (beer, wine, spirits) every day?","vaccines_up_to_date":"Have you had your vaccines?","emergency_contact_q":"Who should we contact in an emergency?"},"durations":{"months":"months ago"}},"zh":{"whoTitle":"这张卡是给谁的？","painQualityTitle":"疼痛是什么感觉？","conditionsTitle":"我有的病（点选）","onboarding":"1）选您的语言。2）点您哪里不舒服。3）把卡给医护看。","dismiss":"知道了","appointmentTitle":"出示就诊日期和时间","appointmentHint":"选医护给您的日期。大字出示。","showAppointment":"出示日期和时间","staffQuick":"点选问题，用患者的语言显示。请让患者点选回答。","conditionSentence":"我有的病：{value}","painQualitySentence":"疼痛类型：{quality}。","appointmentSentence":"我下次就诊是{when}。","temperatureTitle":"出示体温","showTemperature":"出示体温","shareCard":"发送文字","startOver":"清除此浏览器中保存的 BridgeWords 资料","startOverDone":"已重置此浏览器中的 BridgeWords。导出的文件和已分享的链接仍可能保留。","emergencyStrip":"🚑 紧急情况？先点这里","slowSpeech":"慢速朗读","tempSentence":"我的体温是{n}。","whoLabels":{"me":"我自己","child":"我的孩子","parent":"我的父母","spouse":"我的配偶/伴侣","family":"其他家人"},"whoPhrases":{"me":"这张卡是给我自己的。","child":"这张卡是给我的孩子的。","parent":"这张卡是给我的父母的。","spouse":"这张卡是给我的配偶/伴侣的。","family":"这张卡是给我的家人的。"},"painQuality":{"sharp":"刺痛","dull":"钝痛/酸痛","burning":"烧灼痛","pressure":"压迫感/紧缩感","comes_goes":"一阵一阵的"},"conditions":{"diabetes":"糖尿病","hypertension":"高血压","asthma":"哮喘","heart_disease":"心脏病","kidney_disease":"肾病","epilepsy":"癫痫"},"scenarioGroups":{"family":"儿童与家人照护","rights":"听力、视力和说同意或不同意","urgent":"怀孕和感到不安全","practical":"费用与实际帮助","special":"牙齿、眼睛和私密事"},"scenarioPhrases":{"child_fever":"我的孩子发烧了。","child_not_eating":"我的孩子不吃不喝。","child_breathing":"我的孩子呼吸很快或呼吸困难。","caregiver_talk":"我是家人，平时照顾他/她。请也和我谈。","dementia_confused":"他/她有记忆方面的病（失智），可能会糊涂。","help_answer":"他/她无法说明，我来帮忙回答。","deaf_write":"我听不见，请把要说的写下来。","hard_hearing_face":"我听力不好，请面对我、说清楚。","low_vision_large":"我视力不好，请用大字体。","explain_risks":"请告诉我好处和坏处。","consent_interpreter":"在我同意之前，我需要一位翻译的人。","no_consent":"我不同意这个。请告诉我其他选择。","labor_contractions":"我要生了。我有宫缩。","waters_broke":"我的羊水破了。","pregnant_bleeding":"我怀孕了，而且在出血。","unsafe_self":"我觉得不安全，可能会伤害自己，请帮我保持安全。","quiet_safe":"我需要一个安静安全的地方，现在就需要帮助。","pain_spreads":"疼痛扩散到手臂或下巴。","cost_how_much":"这需要多少钱？","cannot_pay":"我今天付不起，有什么办法？","transport_home":"我需要帮助回家/交通。","phone_charger":"我需要给手机充电联系家人。","dietary":"我需要符合我宗教或饮食习惯的食物。","prayer_quiet":"我需要一个安静的地方祈祷。","dental_treatment":"我需要看牙医。","eye_exam":"我需要检查眼睛。","vaccination":"我需要打疫苗，或要我的疫苗记录。","sexual_health_private":"我需要私下咨询性健康问题。","assault_private":"有人伤害了我。我需要私下、安全的帮助。","alcohol_withdrawal":"我每天喝酒。我担心停酒会出问题。"},"symptoms":{"eye_pain":"眼睛痛","vision_change":"眼睛看不清了","urination_pain":"小便时痛","back_pain":"背痛","joint_pain":"关节痛","weakness_numbness":"没力气或发麻"},"areas":{"eye":"眼睛","mouth":"口腔/牙齿","neck":"颈部","hip":"髋部"},"needs":{"blanket":"毯子","privacy":"隐私/帘子","female_staff":"一位女性医护","charger":"手机充电器"},"answers":{"sometimes":"有时候","better":"在好转","worse":"在加重","left_side":"左侧","right_side":"右侧"},"emergency":{"stroke_signs":"我可能中风了：脸歪、手没力、说话困难！","seizure_now":"我正在抽搐（癫痫发作）！","suicidal_help":"我可能会伤害自己，请保护我安全，现在就帮我！"},"questions":{"diabetes_bp":"您有糖尿病或高血压吗？","last_medicine":"您上次吃药是什么时候？","pain_spread_q":"疼痛会扩散到手臂或下巴吗？","alcohol_daily":"您每天喝酒吗（啤酒、白酒都算）？","vaccines_up_to_date":"您打过疫苗吗？","emergency_contact_q":"紧急情况我们应该联系谁？"},"durations":{"months":"几个月前"}},"es":{"whoTitle":"¿Para quién es esta tarjeta?","painQualityTitle":"¿Cómo se siente el dolor?","conditionsTitle":"Enfermedades que tengo (toca)","onboarding":"1) Elige tu idioma.  2) Toca cómo te sientes.  3) Muestra la tarjeta al personal.","dismiss":"Vale","appointmentTitle":"Mostrar mi fecha y hora de visita","appointmentHint":"Elige la fecha que te dio el personal. Muéstrala grande.","showAppointment":"Mostrar fecha y hora","staffQuick":"Toque una pregunta para mostrarla en el idioma del paciente. Luego deje que el paciente elija una respuesta.","conditionSentence":"Enfermedades que tengo: {value}","painQualitySentence":"Tipo de dolor: {quality}.","appointmentSentence":"Mi próxima visita es {when}.","temperatureTitle":"Mostrar la fiebre","showTemperature":"Mostrar la fiebre","shareCard":"Enviar el texto","startOver":"Borrar los datos de BridgeWords guardados en este navegador","startOverDone":"Se restableció BridgeWords en este navegador. Los archivos exportados y enlaces compartidos pueden seguir disponibles.","emergencyStrip":"🚑 ¿Emergencia? Toca aquí primero","slowSpeech":"Leer despacio","tempSentence":"Mi temperatura es {n}.","whoLabels":{"me":"Para mí","child":"Mi hijo/a","parent":"Mi padre/madre","spouse":"Mi pareja","family":"Otro familiar"},"whoPhrases":{"me":"Esta tarjeta es para mí.","child":"Esta tarjeta es para mi hijo/a.","parent":"Esta tarjeta es para mi padre/madre.","spouse":"Esta tarjeta es para mi pareja.","family":"Esta tarjeta es para mi familiar."},"painQuality":{"sharp":"agudo","dull":"sordo","burning":"ardor","pressure":"como presión","comes_goes":"va y viene"},"conditions":{"diabetes":"diabetes","hypertension":"presión arterial alta","asthma":"asma","heart_disease":"enfermedad del corazón","kidney_disease":"enfermedad renal","epilepsy":"epilepsia"},"scenarioGroups":{"family":"Niños y familia","rights":"Oír, ver y decir sí o no","urgent":"Embarazo y sentirse inseguro/a","practical":"Costos y ayuda práctica","special":"Dientes, ojos y cosas privadas"},"scenarioPhrases":{"child_fever":"Mi hijo/a tiene fiebre.","child_not_eating":"Mi hijo/a no come ni bebe.","child_breathing":"Mi hijo/a respira rápido o con dificultad.","caregiver_talk":"Soy familia y le cuido. Por favor, hablen también conmigo.","dementia_confused":"Tiene una enfermedad de la memoria (demencia) y puede estar confundido/a.","help_answer":"No puede explicarlo. Yo ayudaré a responder.","deaf_write":"Soy sordo/a. Escriba las cosas, por favor.","hard_hearing_face":"Oigo mal. Míreme y hable claro, por favor.","low_vision_large":"Tengo baja visión. Use letra grande, por favor.","explain_risks":"Por favor, díganme lo bueno y lo malo.","consent_interpreter":"Necesito una persona que traduzca antes de decir que sí.","no_consent":"Digo no a esto. Por favor, díganme otras opciones.","labor_contractions":"Voy a tener un bebé. Tengo contracciones.","waters_broke":"Se me rompió la bolsa.","pregnant_bleeding":"Estoy embarazada y sangrando.","unsafe_self":"Me siento inseguro/a y podría hacerme daño. Por favor, ayúdeme a estar seguro/a.","quiet_safe":"Necesito un lugar tranquilo y seguro y ayuda ahora.","pain_spreads":"El dolor se extiende al brazo o la mandíbula.","cost_how_much":"¿Cuánto costará esto?","cannot_pay":"Hoy no puedo pagar. ¿Qué opciones tengo?","transport_home":"Necesito ayuda para volver a casa / transporte.","phone_charger":"Necesito cargar mi teléfono para contactar a mi familia.","dietary":"Necesito comida según mi religión o dieta.","prayer_quiet":"Necesito un lugar tranquilo para rezar.","dental_treatment":"Necesito un dentista.","eye_exam":"Necesito que me revisen los ojos.","vaccination":"Necesito una vacuna, o mi registro de vacunas.","sexual_health_private":"Necesito ayuda privada de salud sexual.","assault_private":"Alguien me hizo daño. Necesito ayuda privada y segura.","alcohol_withdrawal":"Bebo alcohol cada día. Me preocupa dejarlo."},"symptoms":{"eye_pain":"dolor en el ojo","vision_change":"veo peor que antes","urination_pain":"dolor al orinar","back_pain":"dolor de espalda","joint_pain":"dolor articular","weakness_numbness":"débil o dormido"},"areas":{"eye":"ojo","mouth":"boca / dientes","neck":"cuello","hip":"cadera"},"needs":{"blanket":"una manta","privacy":"privacidad / una cortina","female_staff":"una mujer del personal","charger":"un cargador de teléfono"},"answers":{"sometimes":"A veces","better":"Mejorando","worse":"Empeorando","left_side":"Lado izquierdo","right_side":"Lado derecho"},"emergency":{"stroke_signs":"¡Puede ser un ictus: cara caída, brazo débil, cuesta hablar!","seizure_now":"¡Estoy teniendo una convulsión!","suicidal_help":"Podría hacerme daño. Por favor, manténgame seguro/a y ayúdeme ahora!"},"questions":{"diabetes_bp":"¿Tiene diabetes o presión arterial alta?","last_medicine":"¿Cuándo tomó su medicina por última vez?","pain_spread_q":"¿El dolor se extiende al brazo o la mandíbula?","alcohol_daily":"¿Bebe alcohol cada día?","vaccines_up_to_date":"¿Le han puesto sus vacunas?","emergency_contact_q":"¿A quién debemos contactar en una emergencia?"},"durations":{"months":"hace meses"}},"ar":{"whoTitle":"لمن هذه البطاقة؟","painQualityTitle":"كيف يبدو الألم؟","conditionsTitle":"أمراض عندي (اضغط)","onboarding":"1) اختر لغتك.  2) اضغط كيف تشعر.  3) أرِ البطاقة للطاقم.","dismiss":"حسنًا","appointmentTitle":"إظهار تاريخ ووقت زيارتي","appointmentHint":"اختر التاريخ الذي أعطاك إياه الطاقم. أره كبيرًا.","showAppointment":"إظهار التاريخ والوقت","staffQuick":"اضغط سؤالًا ليظهر بلغة المريض، ثم دعه يختار إجابة.","conditionSentence":"أمراض عندي: {value}","painQualitySentence":"نوع الألم: {quality}.","appointmentSentence":"زيارتي القادمة {when}.","temperatureTitle":"إظهار الحرارة","showTemperature":"إظهار الحرارة","shareCard":"إرسال الكلمات","startOver":"مسح بيانات BridgeWords المحفوظة في هذا المتصفح","startOverDone":"أُعيد ضبط BridgeWords في هذا المتصفح. قد تبقى الملفات المُصدّرة والروابط المُشاركة.","emergencyStrip":"🚑 حالة طارئة؟ اضغط هنا أولًا","slowSpeech":"النطق ببطء","tempSentence":"حرارتي {n}.","whoLabels":{"me":"لي","child":"طفلي","parent":"والدي/والدتي","spouse":"زوجي/زوجتي","family":"فرد آخر من العائلة"},"whoPhrases":{"me":"هذه البطاقة لي.","child":"هذه البطاقة لطفلي.","parent":"هذه البطاقة لوالدي/والدتي.","spouse":"هذه البطاقة لزوجي/زوجتي.","family":"هذه البطاقة لفرد من عائلتي."},"painQuality":{"sharp":"حاد","dull":"خفيف مستمر","burning":"حارق","pressure":"مثل الضغط","comes_goes":"يأتي ويذهب"},"conditions":{"diabetes":"السكري","hypertension":"ارتفاع ضغط الدم","asthma":"الربو","heart_disease":"مرض القلب","kidney_disease":"مرض الكلى","epilepsy":"الصرع"},"scenarioGroups":{"family":"الأطفال ورعاية العائلة","rights":"السمع والبصر وقول نعم أو لا","urgent":"الحمل والشعور بعدم الأمان","practical":"التكاليف ومساعدة عملية","special":"الأسنان والعيون وأمور خاصة"},"scenarioPhrases":{"child_fever":"طفلي لديه حمى.","child_not_eating":"طفلي لا يأكل ولا يشرب.","child_breathing":"طفلي يتنفس بسرعة أو بصعوبة.","caregiver_talk":"أنا من العائلة وأعتني به/بها. من فضلكم تحدثوا معي أيضًا.","dementia_confused":"عنده/عندها مرض في الذاكرة (خرف) وقد يكون مرتبكًا.","help_answer":"لا يستطيع الشرح. سأساعد في الإجابة.","deaf_write":"أنا أصم/صماء. من فضلك اكتب/اكتبي الأشياء.","hard_hearing_face":"سمعي ضعيف. من فضلك انظر إليّ وتكلم بوضوح.","low_vision_large":"بصري ضعيف. من فضلك استخدم حروفًا كبيرة.","explain_risks":"من فضلك أخبرني بالجوانب الجيدة والسيئة.","consent_interpreter":"أحتاج شخصًا يترجم قبل أن أقول نعم.","no_consent":"أقول لا لهذا. من فضلك أخبرني بخيارات أخرى.","labor_contractions":"أنا ألد. عندي انقباضات.","waters_broke":"انكسر ماء الجنين.","pregnant_bleeding":"أنا حامل وأنزف.","unsafe_self":"أشعر بعدم الأمان وقد أؤذي نفسي. من فضلك ساعدني لأبقى آمنًا/آمنة.","quiet_safe":"أحتاج إلى مكان هادئ وآمن ومساعدة الآن.","pain_spreads":"الألم يمتد إلى ذراعي أو فكي.","cost_how_much":"كم سيكلف هذا؟","cannot_pay":"لا أستطيع الدفع اليوم. ما خياراتي؟","transport_home":"أحتاج مساعدة للعودة إلى المنزل / وسيلة نقل.","phone_charger":"أحتاج شحن هاتفي للاتصال بعائلتي.","dietary":"أحتاج طعامًا يناسب ديني أو حميتي.","prayer_quiet":"أحتاج مكانًا هادئًا للصلاة.","dental_treatment":"أحتاج طبيب أسنان.","eye_exam":"أحتاج فحص عينيّ.","vaccination":"أحتاج لقاحًا، أو سجل لقاحاتي.","sexual_health_private":"أحتاج مساعدة خاصة في الصحة الجنسية.","assault_private":"شخص آذاني. أحتاج مساعدة خاصة وآمنة.","alcohol_withdrawal":"أشرب الكحول كل يوم. أخشى التوقف."},"symptoms":{"eye_pain":"ألم في العين","vision_change":"نظري تغير","urination_pain":"ألم عند التبول","back_pain":"ألم في الظهر","joint_pain":"ألم في المفاصل","weakness_numbness":"ضعف أو تنميل"},"areas":{"eye":"العين","mouth":"الفم / الأسنان","neck":"الرقبة","hip":"الورك"},"needs":{"blanket":"بطانية","privacy":"خصوصية / ستارة","female_staff":"امرأة من الطاقم","charger":"شاحن هاتف"},"answers":{"sometimes":"أحيانًا","better":"يتحسن","worse":"يزداد سوءًا","left_side":"الجانب الأيسر","right_side":"الجانب الأيمن"},"emergency":{"stroke_signs":"قد تكون جلطة: وجه متدلٍّ وذراع ضعيفة وصعوبة كلام!","seizure_now":"أنا في نوبة صرع!","suicidal_help":"قد أؤذي نفسي. من فضلك حافظ على سلامتي وساعدني الآن!"},"questions":{"diabetes_bp":"هل لديك سكري أو ارتفاع ضغط الدم؟","last_medicine":"متى تناولت دواءك آخر مرة؟","pain_spread_q":"هل يمتد الألم إلى ذراعك أو فكك؟","alcohol_daily":"هل تشرب الكحول كل يوم؟","vaccines_up_to_date":"هل أخذت لقاحاتك؟","emergency_contact_q":"بمن نتصل في حالة الطوارئ؟"},"durations":{"months":"قبل أشهر"}},"fr":{"whoTitle":"Pour qui est cette carte ?","painQualityTitle":"Comment est la douleur ?","conditionsTitle":"Maladies que j’ai (touchez)","onboarding":"1) Choisissez votre langue.  2) Touchez comment vous vous sentez.  3) Montrez la carte au personnel.","dismiss":"D’accord","appointmentTitle":"Montrer ma date et heure de visite","appointmentHint":"Choisissez la date donnée par le personnel. Montrez-la en gros.","showAppointment":"Montrer date et heure","staffQuick":"Touchez une question pour l’afficher dans la langue du patient. Laissez ensuite le patient choisir une réponse.","conditionSentence":"Maladies que j’ai : {value}","painQualitySentence":"Type de douleur : {quality}.","appointmentSentence":"Ma prochaine visite est {when}.","temperatureTitle":"Montrer la fièvre","showTemperature":"Montrer la fièvre","shareCard":"Envoyer le texte","startOver":"Effacer les données de BridgeWords dans ce navigateur","startOverDone":"BridgeWords a été réinitialisé dans ce navigateur. Les fichiers exportés et les liens partagés peuvent rester accessibles.","emergencyStrip":"🚑 Urgence ? Touchez ici d’abord","slowSpeech":"Lire lentement","tempSentence":"Ma température est {n}.","whoLabels":{"me":"Moi","child":"Mon enfant","parent":"Mon parent","spouse":"Mon conjoint","family":"Un autre proche"},"whoPhrases":{"me":"Cette carte est pour moi.","child":"Cette carte est pour mon enfant.","parent":"Cette carte est pour mon parent.","spouse":"Cette carte est pour mon conjoint.","family":"Cette carte est pour un membre de ma famille."},"painQuality":{"sharp":"vive","dull":"sourde","burning":"brûlante","pressure":"comme une pression","comes_goes":"elle va et vient"},"conditions":{"diabetes":"diabète","hypertension":"hypertension","asthma":"asthme","heart_disease":"maladie du cœur","kidney_disease":"maladie des reins","epilepsy":"épilepsie"},"scenarioGroups":{"family":"Enfant et famille","rights":"Entendre, voir et dire oui ou non","urgent":"Grossesse et sentiment d’insécurité","practical":"Coûts et aide pratique","special":"Dents, yeux et choses privées"},"scenarioPhrases":{"child_fever":"Mon enfant a de la fièvre.","child_not_eating":"Mon enfant ne mange ni ne boit.","child_breathing":"Mon enfant respire vite ou avec difficulté.","caregiver_talk":"Je suis de la famille et je m’en occupe. Parlez-moi aussi, s’il vous plaît.","dementia_confused":"Il/Elle a une maladie de la mémoire (démence) et peut être confus(e).","help_answer":"Il/Elle ne peut pas expliquer. Je vais aider à répondre.","deaf_write":"Je suis sourd(e). Écrivez les choses, s’il vous plaît.","hard_hearing_face":"J’entends mal. Regardez-moi et parlez clairement, s’il vous plaît.","low_vision_large":"Je vois mal. Utilisez de grands caractères, s’il vous plaît.","explain_risks":"Dites-moi les bons et les mauvais côtés, s’il vous plaît.","consent_interpreter":"Il me faut une personne qui traduit avant de dire oui.","no_consent":"Je dis non à ceci. Dites-moi d’autres choix, s’il vous plaît.","labor_contractions":"Je vais avoir un bébé. J’ai des contractions.","waters_broke":"J’ai perdu les eaux.","pregnant_bleeding":"Je suis enceinte et je saigne.","unsafe_self":"Je me sens en danger et je pourrais me faire du mal. Aidez-moi à rester en sécurité.","quiet_safe":"J’ai besoin d’un endroit calme et sûr et d’aide maintenant.","pain_spreads":"La douleur se propage au bras ou à la mâchoire.","cost_how_much":"Combien cela coûtera-t-il ?","cannot_pay":"Je ne peux pas payer aujourd’hui. Quelles sont mes options ?","transport_home":"J’ai besoin d’aide pour rentrer / d’un transport.","phone_charger":"Je dois charger mon téléphone pour contacter ma famille.","dietary":"Il me faut une nourriture pour ma religion ou mon régime.","prayer_quiet":"J’ai besoin d’un endroit calme pour prier.","dental_treatment":"Il me faut un dentiste.","eye_exam":"Il faut examiner mes yeux.","vaccination":"Il me faut un vaccin, ou mon carnet de vaccination.","sexual_health_private":"J’ai besoin d’une aide privée en santé sexuelle.","assault_private":"Quelqu’un m’a fait du mal. J’ai besoin d’une aide privée et sûre.","alcohol_withdrawal":"Je bois de l’alcool chaque jour. J’ai peur d’arrêter."},"symptoms":{"eye_pain":"une douleur à l’œil","vision_change":"je vois moins bien","urination_pain":"douleur quand j’urine","back_pain":"un mal de dos","joint_pain":"des douleurs articulaires","weakness_numbness":"faible ou engourdi"},"areas":{"eye":"l’œil","mouth":"la bouche / les dents","neck":"le cou","hip":"la hanche"},"needs":{"blanket":"une couverture","privacy":"de l’intimité / un rideau","female_staff":"une femme du personnel","charger":"un chargeur de téléphone"},"answers":{"sometimes":"Parfois","better":"Ça s’améliore","worse":"Ça s’aggrave","left_side":"Côté gauche","right_side":"Côté droit"},"emergency":{"stroke_signs":"Peut-être un AVC : visage tombant, bras faible, parole difficile !","seizure_now":"Je fais une crise d’épilepsie !","suicidal_help":"Je pourrais me faire du mal. Gardez-moi en sécurité et aidez-moi maintenant !"},"questions":{"diabetes_bp":"Avez-vous du diabète ou de l’hypertension ?","last_medicine":"Quand avez-vous pris votre médicament pour la dernière fois ?","pain_spread_q":"La douleur se propage-t-elle au bras ou à la mâchoire ?","alcohol_daily":"Buvez-vous de l’alcool chaque jour ?","vaccines_up_to_date":"Avez-vous reçu vos vaccins ?","emergency_contact_q":"Qui devons-nous contacter en cas d’urgence ?"},"durations":{"months":"il y a des mois"}},"vi":{"whoTitle":"Thẻ này dành cho ai?","painQualityTitle":"Cơn đau cảm thấy thế nào?","conditionsTitle":"Bệnh tôi có (chạm)","onboarding":"1) Chọn ngôn ngữ của bạn.  2) Chạm bạn cảm thấy thế nào.  3) Cho nhân viên xem thẻ.","dismiss":"Đã hiểu","appointmentTitle":"Đưa xem ngày giờ khám","appointmentHint":"Chọn ngày nhân viên đã cho bạn. Đưa xem thật lớn.","showAppointment":"Đưa xem ngày giờ","staffQuick":"Chạm vào câu hỏi để hiển thị bằng ngôn ngữ của người bệnh. Để người bệnh chọn câu trả lời.","conditionSentence":"Bệnh tôi có: {value}","painQualitySentence":"Kiểu đau: {quality}.","appointmentSentence":"Lần khám tới của tôi là {when}.","temperatureTitle":"Đưa xem sốt","showTemperature":"Đưa xem sốt","shareCard":"Gửi chữ","startOver":"Xóa dữ liệu BridgeWords đã lưu trong trình duyệt này","startOverDone":"Đã đặt lại BridgeWords trong trình duyệt này. Tệp đã xuất và liên kết đã chia sẻ có thể vẫn còn.","emergencyStrip":"🚑 Khẩn cấp? Chạm vào đây trước","slowSpeech":"Đọc chậm","tempSentence":"Nhiệt độ của tôi là {n}.","whoLabels":{"me":"Tôi","child":"Con tôi","parent":"Cha/mẹ tôi","spouse":"Vợ/chồng tôi","family":"Người thân khác"},"whoPhrases":{"me":"Thẻ này dành cho tôi.","child":"Thẻ này dành cho con tôi.","parent":"Thẻ này dành cho cha/mẹ tôi.","spouse":"Thẻ này dành cho vợ/chồng tôi.","family":"Thẻ này dành cho người thân của tôi."},"painQuality":{"sharp":"đau nhói","dull":"đau âm ỉ","burning":"đau rát","pressure":"như bị ép","comes_goes":"đau từng cơn"},"conditions":{"diabetes":"tiểu đường","hypertension":"cao huyết áp","asthma":"hen suyễn","heart_disease":"bệnh tim","kidney_disease":"bệnh thận","epilepsy":"động kinh"},"scenarioGroups":{"family":"Trẻ em và gia đình","rights":"Nghe, nhìn và nói đồng ý hay không","urgent":"Mang thai và cảm thấy không an toàn","practical":"Chi phí và hỗ trợ thực tế","special":"Răng, mắt và việc riêng"},"scenarioPhrases":{"child_fever":"Con tôi bị sốt.","child_not_eating":"Con tôi không ăn uống.","child_breathing":"Con tôi thở nhanh hoặc khó thở.","caregiver_talk":"Tôi là người nhà và chăm sóc ông/bà ấy. Xin nói chuyện với tôi nữa.","dementia_confused":"Ông/Bà ấy có bệnh về trí nhớ (sa sút trí tuệ) và có thể bị lẫn.","help_answer":"Ông/bà ấy không giải thích được. Tôi sẽ giúp trả lời.","deaf_write":"Tôi bị điếc. Xin viết ra giấy.","hard_hearing_face":"Tôi nghe kém. Xin nhìn tôi và nói rõ.","low_vision_large":"Tôi nhìn kém. Xin dùng chữ lớn.","explain_risks":"Xin nói mặt tốt và mặt xấu.","consent_interpreter":"Tôi cần người dịch trước khi nói đồng ý.","no_consent":"Tôi nói không với việc này. Xin nói lựa chọn khác.","labor_contractions":"Tôi sắp sinh. Tôi có cơn co.","waters_broke":"Tôi đã vỡ ối.","pregnant_bleeding":"Tôi đang mang thai và bị chảy máu.","unsafe_self":"Tôi cảm thấy không an toàn và có thể tự làm hại mình. Xin giúp tôi được an toàn.","quiet_safe":"Tôi cần một nơi yên tĩnh, an toàn và cần giúp ngay.","pain_spreads":"Cơn đau lan đến tay hoặc hàm.","cost_how_much":"Việc này tốn bao nhiêu tiền?","cannot_pay":"Hôm nay tôi không trả được. Tôi có lựa chọn nào?","transport_home":"Tôi cần giúp về nhà / phương tiện đi lại.","phone_charger":"Tôi cần sạc điện thoại để liên lạc gia đình.","dietary":"Tôi cần thức ăn hợp tôn giáo hoặc chế độ ăn của tôi.","prayer_quiet":"Tôi cần một nơi yên tĩnh để cầu nguyện.","dental_treatment":"Tôi cần nha sĩ.","eye_exam":"Tôi cần kiểm tra mắt.","vaccination":"Tôi cần tiêm vắc-xin, hoặc sổ tiêm của tôi.","sexual_health_private":"Tôi cần tư vấn riêng về sức khỏe tình dục.","assault_private":"Có người làm hại tôi. Tôi cần giúp đỡ riêng và an toàn.","alcohol_withdrawal":"Tôi uống rượu mỗi ngày. Tôi lo khi dừng lại."},"symptoms":{"eye_pain":"đau mắt","vision_change":"mắt nhìn kém hơn","urination_pain":"đau khi đi tiểu","back_pain":"đau lưng","joint_pain":"đau khớp","weakness_numbness":"yếu hoặc tê"},"areas":{"eye":"mắt","mouth":"miệng / răng","neck":"cổ","hip":"hông"},"needs":{"blanket":"chăn","privacy":"sự riêng tư / rèm che","female_staff":"nhân viên nữ","charger":"sạc điện thoại"},"answers":{"sometimes":"Đôi khi","better":"Đang đỡ hơn","worse":"Đang nặng hơn","left_side":"Bên trái","right_side":"Bên phải"},"emergency":{"stroke_signs":"Có thể tôi bị đột quỵ: mặt xệ, tay yếu, khó nói!","seizure_now":"Tôi đang co giật (động kinh)!","suicidal_help":"Tôi có thể tự làm hại mình. Xin giữ tôi an toàn và giúp ngay!"},"questions":{"diabetes_bp":"Bạn có tiểu đường hoặc cao huyết áp không?","last_medicine":"Lần cuối bạn uống thuốc là khi nào?","pain_spread_q":"Cơn đau có lan đến tay hoặc hàm không?","alcohol_daily":"Bạn có uống rượu mỗi ngày không?","vaccines_up_to_date":"Bạn đã tiêm vắc-xin chưa?","emergency_contact_q":"Khi khẩn cấp chúng tôi nên liên lạc với ai?"},"durations":{"months":"vài tháng trước"}}};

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
    profileHint: "Save allergies, medicines and illnesses to a file you keep. Open it on a new phone.",
    langPackHint: "For clinics and helpers: open a language file. It must have every sentence.",
    importLangPack: "Open language file", exportProfile: "Save to a file", importProfile: "Open a saved file" },
  zh: { settings: "设置", swapLangs: "交换", navScenario: "药房和其他帮助",
    restoredTitle: "继续用上张卡吗？", restoredHint: "请确认是同一位患者再继续。",
    continueCard: "继续用上张卡", startFresh: "重新开始", painNotSet: "未设置",
    profileHint: "把过敏、药物和疾病存成一个您保管的文件。换手机时打开它。",
    langPackHint: "给诊所和帮忙的人用：打开一个语言文件。里面必须有每一句话。",
    importLangPack: "打开语言文件", exportProfile: "存成文件", importProfile: "打开存好的文件" },
  es: { settings: "Ajustes", swapLangs: "Intercambiar", navScenario: "Farmacia y otra ayuda",
    restoredTitle: "¿Continuar con la tarjeta anterior?", restoredHint: "Encontramos una tarjeta de antes. Úsala solo si es para la misma persona.",
    continueCard: "Usar esa tarjeta", startFresh: "Empezar de nuevo", painNotSet: "Sin marcar",
    profileHint: "Guarda alergias, medicinas y enfermedades en un archivo tuyo. Ábrelo en un teléfono nuevo.",
    langPackHint: "Para clínicas y ayudantes: abre un archivo de idioma. Debe tener todas las frases.",
    importLangPack: "Abrir archivo de idioma", exportProfile: "Guardar en un archivo", importProfile: "Abrir un archivo guardado" },
  ar: { settings: "الإعدادات", swapLangs: "تبديل", navScenario: "الصيدلية ومساعدة أخرى",
    restoredTitle: "هل تريد متابعة البطاقة السابقة؟", restoredHint: "وجدنا بطاقة من قبل. استخدمها فقط إن كانت للشخص نفسه.",
    continueCard: "استخدام تلك البطاقة", startFresh: "البدء من جديد", painNotSet: "غير محدد",
    profileHint: "احفظ الحساسية والأدوية والأمراض في ملف تحتفظ به. افتحه على هاتف جديد.",
    langPackHint: "للعيادات والمساعدين: افتح ملف لغة. يجب أن فيه كل جملة.",
    importLangPack: "فتح ملف اللغة", exportProfile: "حفظ في ملف", importProfile: "فتح ملف محفوظ" },
  fr: { settings: "Réglages", swapLangs: "Échanger", navScenario: "Pharmacie et autre aide",
    restoredTitle: "Continuer la carte précédente ?", restoredHint: "Nous avons trouvé une carte d’avant. Utilisez-la seulement si c’est pour la même personne.",
    continueCard: "Utiliser cette carte", startFresh: "Recommencer", painNotSet: "Non défini",
    profileHint: "Gardez allergies, médicaments et maladies dans un fichier à vous. Ouvrez-le sur un nouveau téléphone.",
    langPackHint: "Pour les cliniques et les aidants : ouvrez un fichier de langue. Il doit avoir chaque phrase.",
    importLangPack: "Ouvrir le fichier de langue", exportProfile: "Garder dans un fichier", importProfile: "Ouvrir un fichier gardé" },
  vi: { settings: "Cài đặt", swapLangs: "Đổi", navScenario: "Nhà thuốc và giúp đỡ khác",
    restoredTitle: "Tiếp tục thẻ trước không?", restoredHint: "Chúng tôi tìm thấy một thẻ từ trước. Chỉ dùng nếu cùng một người.",
    continueCard: "Dùng thẻ đó", startFresh: "Bắt đầu mới", painNotSet: "Chưa chọn",
    profileHint: "Lưu dị ứng, thuốc và bệnh vào tệp bạn giữ. Mở nó trên điện thoại mới.",
    langPackHint: "Cho phòng khám và người giúp: mở tệp ngôn ngữ. Phải có mọi câu.",
    importLangPack: "Mở tệp ngôn ngữ", exportProfile: "Lưu vào tệp", importProfile: "Mở tệp đã lưu" }
};
var EXTRA7_STR = {"en": {"journeyTitle": "Before, during and after your visit", "journeyHint": "Get ready. Show staff. Leave knowing the plan.", "handoverTitle": "Show ambulance crew", "handoverHint": "One screen: illnesses, allergies, medicines, blood type.", "showHandover": "Show to ambulance crew", "prepareTitle": "Get ready before you go", "prepareHint": "Make your card at home. Save your card on your own phone. Try it without internet before you leave.", "teachBackTitle": "Before you leave", "teachBackHint": "Tap each one after staff explain it. Then show staff.", "showTeachBack": "Show: I understand", "familyUpdate": "Copy message for family", "familyUpdateDone": "Copied. Paste it in any message app.", "downloadIcs": "Save visit date to calendar", "icsDone": "Saved. Open the file to add it.", "childInfoTitle": "Child age & weight", "childAge": "Age (e.g. 8 months / 3 years)", "childWeight": "Weight kg (e.g. 9.5)", "childSentence": "My child is {age}, weight {weight} kg.", "bloodTypeTitle": "My blood type (if known)", "bloodSentence": "My blood type is {value}.", "privacyShield": "Hide screen", "privacyBlurred": "Screen hidden. Tap to show again.", "oneHandMode": "Big buttons (one hand)", "brightnessHint": "Tip: make the screen bright. Turn the sound up.", "handoverSentence": "Please read my illnesses, allergies, medicines and blood type below.", "familyUpdateTemplate": "Message for family: I am at the clinic. {summary} I will write again when I know more.", "teachBackConfirm": "I understand: {items}. Thank you.", "scenarioGroups": {"tests": "Tests & scans", "feelings": "Feelings & support", "sensitive": "Private health", "followup": "Later visits, bills & thanks", "personas": "Babies, birth & daily life"}, "scenarioPhrases": {"mri_metal": "I have metal in my body, or a heart pacemaker. Please check before a scan.", "fasting": "I have not eaten or drunk anything. I can show when I last did.", "blood_test_fear": "I am afraid of blood tests. Please be gentle and warn me first.", "need_results": "Please explain my test results slowly, in simple words.", "sample_help": "Please show me where to go, and what to do for the test.", "afraid": "I am afraid. Please stay with me and explain what will happen.", "overwhelmed": "It is too much. I need a moment. One step at a time.", "believe_pain": "Please believe my pain. It is real, even if I look calm.", "embarrassed": "I feel embarrassed. Please be gentle and keep this private.", "last_period": "I can write the date my last period started.", "contraception": "I use birth control. I can write what it is.", "sti_test": "I need a private test for infections. Please keep it secret.", "pregnancy_options": "I need private help about pregnancy options.", "unsafe_home": "I am not safe at home. Please talk to me alone, without my companion.", "telehealth_connect": "The video visit will not connect. Please help me, or call me.", "bill_itemized": "Please give me a bill with each cost listed. Explain each one.", "bill_dispute": "I do not understand this charge. Please check it with me.", "thank_staff": "Thank you for your care and patience.", "medicine_box": "I will show you the medicine box / a photo of my medicine.", "refill_early": "My medicine runs out in a few days. I need a refill before then.", "vaccine_record": "I have lost my vaccine record. Please help me check what I need.", "baby_wet": "My baby has had fewer wet diapers than usual.", "baby_feed": "My baby is not feeding well and is very sleepy.", "contractions_timing": "My contractions are getting stronger. I can show how often they come.", "labor_pain_options": "Please explain choices for birth pain, with a person to translate.", "birth_partner": "I want my partner / family member with me during birth.", "fear_registration": "I am afraid to give my name or address. Will this information be shared?", "no_documents": "I do not have documents with me. Can I still be seen?", "legal_aid": "Please help me find free legal or social help.", "hearing_aid": "I wear hearing aids. Please check they are in and speak facing me.", "glasses_broken": "My glasses are broken / lost. I cannot read forms.", "fell_home": "I fell at home. I live alone and I am worried about falling again.", "cant_swallow": "I cannot swallow large pills. Is there a liquid or smaller form?", "dementia_wander": "He/She may try to leave or wander. Please keep an eye on them.", "familiar_person": "A familiar person calms them. Please let me stay close."}, "questions": {"blood_type_q": "Do you know your blood type?", "metal_q": "Do you have metal in your body, or a heart pacemaker?", "fasting_q": "When did you last eat or drink?", "child_weight_q": "How old is your child and what do they weigh?", "safe_home_q": "Are you safe at home? You can answer privately.", "last_dose_q": "When did you take your last dose?"}, "teachBackItems": {"medicine": "how to take my medicine", "warning": "danger signs to come back", "followup": "my next visit", "cost": "the cost"}}, "zh": {"journeyTitle": "就诊前、就诊中、就诊后", "journeyHint": "先准备好。给医护看。离开时听懂安排。", "handoverTitle": "给救护人员看", "handoverHint": "一屏看清：疾病、过敏、药物、血型。", "showHandover": "给救护人员看", "prepareTitle": "出发前准备好", "prepareHint": "在家先做好卡片。如果用自己的手机，请保存卡片，出发前试试断网后能否打开和朗读。", "teachBackTitle": "离开之前", "teachBackHint": "医护讲完一项，再点一项。然后给医护看。", "showTeachBack": "出示：我听懂了", "familyUpdate": "复制给家人的消息", "familyUpdateDone": "已复制。可以粘贴到任何聊天应用。", "downloadIcs": "把就诊日期存到日历", "icsDone": "已保存。打开文件即可添加。", "childInfoTitle": "孩子年龄与体重", "childAge": "年龄（例如 8个月 / 3岁）", "childWeight": "体重 kg（例如 9.5）", "childSentence": "我的孩子{age}，体重{weight}公斤。", "bloodTypeTitle": "我的血型（如知道）", "bloodSentence": "我的血型是{value}。", "privacyShield": "遮住屏幕", "privacyBlurred": "屏幕已遮住。点按恢复显示。", "oneHandMode": "大按钮（单手）", "brightnessHint": "小提示：把屏幕调亮。把声音调大。", "handoverSentence": "请看下面我的疾病、过敏、药物和血型。", "familyUpdateTemplate": "给家人的消息：我在诊所。{summary}有新消息我再写。", "teachBackConfirm": "我听懂了：{items}。谢谢。", "scenarioGroups": {"tests": "检查与扫描", "feelings": "情绪与支持", "sensitive": "私密健康", "followup": "以后就诊、账单和感谢", "personas": "宝宝、分娩和日常生活"}, "scenarioPhrases": {"mri_metal": "我体内有金属，或有心脏起搏器。扫描前请先确认。", "fasting": "我没有吃喝任何东西。我可以指出上次吃喝是什么时候。", "blood_test_fear": "我害怕抽血。请轻一点，并先提醒我。", "need_results": "请用简单的话慢慢解释我的检查结果。", "sample_help": "请告诉我去哪里、检查要怎么做。", "afraid": "我很害怕。请陪着我，并解释接下来会发生什么。", "overwhelmed": "太多了。我需要缓一缓。一次只做一步。", "believe_pain": "请相信我的疼痛。即使我看起来平静，它也是真的。", "embarrassed": "我觉得很不好意思。请温和一点，并为我保密。", "last_period": "我可以把上次月经开始的日期写下来。", "contraception": "我有避孕措施。我可以写下来是什么。", "sti_test": "我需要私下做感染检测。请保密。", "pregnancy_options": "我需要私下咨询怀孕方面的选择。", "unsafe_home": "我在家里不安全。请单独和我谈，不要让陪同的人在场。", "telehealth_connect": "视频就诊连不上。请帮我，或给我打电话。", "bill_itemized": "请给我一张列明每笔费用的账单。逐项解释。", "bill_dispute": "我不理解这笔收费。请和我一起核对。", "thank_staff": "谢谢您的照顾和耐心。", "medicine_box": "我给您看药盒/我的药物照片。", "refill_early": "我的药几天后就吃完了。我需要在此之前续药。", "vaccine_record": "我的疫苗记录丢了。请帮我确认我需要什么。", "baby_wet": "我的宝宝尿布湿的次数比平时少。", "baby_feed": "我的宝宝吃奶不好，而且非常嗜睡。", "contractions_timing": "我的宫缩越来越强。我可以指出多久来一次。", "labor_pain_options": "请在翻译帮助下，解释生孩子止痛的选择。", "birth_partner": "我希望伴侣/家人陪我分娩。", "fear_registration": "我害怕提供姓名或地址。这些信息会被分享出去吗？", "no_documents": "我没带证件。我还能就诊吗？", "legal_aid": "请帮我找免费的法律或社会帮助。", "hearing_aid": "我戴助听器。请确认已戴好，并面对我说话。", "glasses_broken": "我的眼镜坏了/丢了。我看不清表格。", "fell_home": "我在家里摔倒了。我独居，担心再摔。", "cant_swallow": "我吞不下大药片。有液体或小一点的剂型吗？", "dementia_wander": "他/她可能会想离开或走失。请帮忙留意。", "familiar_person": "熟悉的人能让他/她平静。请让我陪在旁边。"}, "questions": {"blood_type_q": "您知道自己的血型吗？", "metal_q": "您体内有金属，或有心脏起搏器吗？", "fasting_q": "您上次吃喝是什么时候？", "child_weight_q": "您的孩子多大了，体重多少？", "safe_home_q": "您在家里安全吗？您可以私下回答。", "last_dose_q": "您上次服药是什么时候？"}, "teachBackItems": {"medicine": "如何服药", "warning": "需要回来的危险信号", "followup": "我下次就诊", "cost": "费用"}}, "es": {"journeyTitle": "Antes, durante y después de tu visita", "journeyHint": "Prepárate. Muestra al personal. Sal sabiendo el plan.", "handoverTitle": "Mostrar a la ambulancia", "handoverHint": "Una pantalla: enfermedades, alergias, medicinas, grupo sanguíneo.", "showHandover": "Mostrar a la ambulancia", "prepareTitle": "Prepárate antes de ir", "prepareHint": "Prepara tu tarjeta en casa. En tu propio teléfono, guárdala y prueba a abrirla y escucharla sin conexión antes de salir.", "teachBackTitle": "Antes de irte", "teachBackHint": "Toca cada punto cuando el personal lo explique. Luego muéstralo.", "showTeachBack": "Mostrar: lo entiendo", "familyUpdate": "Copiar mensaje para la familia", "familyUpdateDone": "Copiado. Pégalo en cualquier app de mensajes.", "downloadIcs": "Guardar la visita en el calendario", "icsDone": "Guardado. Abre el archivo para añadirlo.", "childInfoTitle": "Edad y peso del niño/a", "childAge": "Edad (p. ej., 8 meses / 3 años)", "childWeight": "Peso kg (p. ej., 9,5)", "childSentence": "Mi hijo/a tiene {age}, peso {weight} kg.", "bloodTypeTitle": "Mi grupo sanguíneo (si lo sé)", "bloodSentence": "Mi grupo sanguíneo es {value}.", "privacyShield": "Ocultar pantalla", "privacyBlurred": "Pantalla oculta. Toca para mostrarla.", "oneHandMode": "Botones grandes (una mano)", "brightnessHint": "Consejo: sube el brillo de la pantalla. Sube el sonido.", "handoverSentence": "Por favor, lea abajo mis enfermedades, alergias, medicinas y grupo sanguíneo.", "familyUpdateTemplate": "Mensaje para la familia: estoy en la clínica. {summary} Escribiré cuando sepa más.", "teachBackConfirm": "Entiendo: {items}. Gracias.", "scenarioGroups": {"tests": "Pruebas y escáneres", "feelings": "Sentimientos y apoyo", "sensitive": "Salud privada", "followup": "Visitas futuras, facturas y gracias", "personas": "Bebés, parto y vida diaria"}, "scenarioPhrases": {"mri_metal": "Tengo metal en el cuerpo, o un marcapasos. Compruébenlo antes de un escáner.", "fasting": "No he comido ni bebido nada. Puedo mostrar cuándo fue la última vez.", "blood_test_fear": "Me dan miedo los análisis de sangre. Sea suave y avíseme antes, por favor.", "need_results": "Explíqueme los resultados de mis pruebas despacio, con palabras sencillas.", "sample_help": "Por favor, muéstrenme dónde ir y qué hacer para la prueba.", "afraid": "Tengo miedo. Quédese conmigo y explíqueme qué va a pasar, por favor.", "overwhelmed": "Es demasiado. Necesito un momento. Un paso cada vez.", "believe_pain": "Créame, por favor: mi dolor es real aunque parezca tranquilo/a.", "embarrassed": "Me siento avergonzado/a. Sea amable y manténgalo en privado, por favor.", "last_period": "Puedo escribir la fecha en que empezó mi última regla.", "contraception": "Uso anticonceptivos. Puedo escribir cuáles.", "sti_test": "Necesito una prueba privada de infecciones. Guárdenlo en secreto.", "pregnancy_options": "Necesito ayuda privada sobre opciones de embarazo.", "unsafe_home": "No estoy seguro/a en casa. Hable conmigo a solas, sin mi acompañante, por favor.", "telehealth_connect": "La visita por video no conecta. Ayúdenme o llámenme.", "bill_itemized": "Por favor, denme una factura con cada coste. Expliquen cada uno.", "bill_dispute": "No entiendo este cargo. Revíselo conmigo, por favor.", "thank_staff": "Gracias por su atención y paciencia.", "medicine_box": "Le mostraré la caja / una foto de mi medicina.", "refill_early": "Mi medicina se acaba en unos días. Necesito reponerlo antes.", "vaccine_record": "He perdido mi registro de vacunas. Ayúdeme a comprobar qué necesito, por favor.", "baby_wet": "Mi bebé ha mojado menos pañales de lo habitual.", "baby_feed": "Mi bebé no se alimenta bien y está muy somnoliento.", "contractions_timing": "Mis contracciones son cada vez más fuertes. Puedo mostrar cada cuánto vienen.", "labor_pain_options": "Por favor, expliquen opciones para el dolor del parto, con una persona que traduzca.", "birth_partner": "Quiero que mi pareja / familiar esté conmigo durante el parto.", "fear_registration": "Me da miedo dar mi nombre o dirección. ¿Se compartirá esta información?", "no_documents": "No llevo documentos. ¿Aun así pueden atenderme?", "legal_aid": "Por favor, ayúdenme a encontrar ayuda legal o social gratis.", "hearing_aid": "Uso audífonos. Compruebe que los llevo puestos y hábleme de frente, por favor.", "glasses_broken": "Mis gafas están rotas / perdidas. No puedo leer formularios.", "fell_home": "Me caí en casa. Vivo solo/a y me preocupa volver a caerme.", "cant_swallow": "No puedo tragar pastillas grandes. ¿Hay forma líquida o más pequeña?", "dementia_wander": "Puede intentar irse o deambular. Vigílenlo/a, por favor.", "familiar_person": "Una persona familiar lo/la calma. Déjenme quedarme cerca, por favor."}, "questions": {"blood_type_q": "¿Conoce su grupo sanguíneo?", "metal_q": "¿Tiene metal en el cuerpo, o un marcapasos?", "fasting_q": "¿Cuándo comió o bebió por última vez?", "child_weight_q": "¿Qué edad tiene su hijo/a y cuánto pesa?", "safe_home_q": "¿Está seguro/a en casa? Puede responder en privado.", "last_dose_q": "¿Cuándo tomó su última dosis?"}, "teachBackItems": {"medicine": "cómo tomar mi medicina", "warning": "señales de peligro para volver", "followup": "mi próxima visita", "cost": "el coste"}}, "ar": {"journeyTitle": "قبل زيارتك وأثناءها وبعدها", "journeyHint": "استعد. أرِ الطاقم. غادر وأنت تعرف الخطة.", "handoverTitle": "إظهار لطاقم الإسعاف", "handoverHint": "شاشة واحدة: الأمراض والحساسية والأدوية وفصيلة الدم.", "showHandover": "إظهار لطاقم الإسعاف", "prepareTitle": "استعد قبل الذهاب", "prepareHint": "أعدّ بطاقتك في المنزل. على هاتفك الشخصي، احفظها وجرّب فتحها والاستماع إليها دون إنترنت قبل المغادرة.", "teachBackTitle": "قبل أن تغادر", "teachBackHint": "اضغط كل بند بعد أن يشرحه الطاقم. ثم أرِ الطاقم.", "showTeachBack": "إظهار: أنا أفهم", "familyUpdate": "نسخ رسالة للعائلة", "familyUpdateDone": "نُسخ. الصقه في أي تطبيق رسائل.", "downloadIcs": "حفظ تاريخ الزيارة في التقويم", "icsDone": "حُفظ. افتح الملف لإضافته.", "childInfoTitle": "عمر الطفل ووزنه", "childAge": "العمر (مثلًا 8 أشهر / 3 سنوات)", "childWeight": "الوزن كغ (مثلًا 9.5)", "childSentence": "طفلي عمره {age}، ووزنه {weight} كغ.", "bloodTypeTitle": "فصيلة دمي (إن عرفتها)", "bloodSentence": "فصيلة دمي {value}.", "privacyShield": "إخفاء الشاشة", "privacyBlurred": "الشاشة مخفية. اضغط للإظهار.", "oneHandMode": "أزرار كبيرة (يد واحدة)", "brightnessHint": "نصيحة: اجعل الشاشة ساطعة. ارفع الصوت.", "handoverSentence": "من فضلك اقرأ أدناه أمراضي وحساسيتي وأدويتي وفصيلة دمي.", "familyUpdateTemplate": "رسالة للعائلة: أنا في العيادة. {summary} سأكتب مجددًا عندما أعرف أكثر.", "teachBackConfirm": "أفهم: {items}. شكرًا.", "scenarioGroups": {"tests": "الفحوصات والتصوير", "feelings": "المشاعر والدعم", "sensitive": "صحة خاصة", "followup": "زيارات لاحقة وفواتير وشكر", "personas": "الأطفال والولادة والحياة اليومية"}, "scenarioPhrases": {"mri_metal": "يوجد معدن في جسمي، أو منظم ضربات قلب. تحققوا قبل أي فحص تصويري.", "fasting": "لم آكل أو أشرب شيئًا. يمكنني أن أريك متى كانت آخر مرة.", "blood_test_fear": "أخاف من فحوص الدم. من فضلك كن لطيفًا وحذّرني أولًا.", "need_results": "من فضلك اشرح نتائج فحوصاتي ببطء وبكلمات بسيطة.", "sample_help": "من فضلك أروني أين أذهب وماذا أفعل للفحص.", "afraid": "أنا خائف/خائفة. من فضلك ابقَ/ابقي معي واشرح/اشرحي ما سيحدث.", "overwhelmed": "هذا كثير جدًا. أحتاج لحظة. خطوة واحدة في كل مرة.", "believe_pain": "من فضلك صدّق ألمي. إنه حقيقي حتى لو بدوت هادئًا/هادئة.", "embarrassed": "أشعر بالإحراج. من فضلك كن لطيفًا وحافظ على الخصوصية.", "last_period": "يمكنني كتابة تاريخ بدء آخر دورة شهرية لي.", "contraception": "أستخدم وسيلة منع حمل. يمكنني كتابة ما هي.", "sti_test": "أحتاج فحصًا خاصًا للعدوى. احفظوه سرًا.", "pregnancy_options": "أحتاج إلى مساعدة خاصة بشأن خيارات الحمل.", "unsafe_home": "لست آمنًا/آمنة في المنزل. من فضلك تحدث/تحدثي معي وحدي، دون مرافقي.", "telehealth_connect": "زيارة الفيديو لا تتصل. ساعدوني أو اتصلوا بي.", "bill_itemized": "من فضلك أعطوني فاتورة بكل مبلغ. اشرحوا كل واحد.", "bill_dispute": "لا أفهم هذا المبلغ. من فضلك تحقق منه معي.", "thank_staff": "شكرًا لكم على رعايتكم وصبركم.", "medicine_box": "سأريكم علبة الدواء / صورة لدوائي.", "refill_early": "دوائي سينفد خلال أيام. أحتاج إلى تجديده قبل ذلك.", "vaccine_record": "فقدت سجل لقاحاتي. من فضلك ساعدني في التحقق مما أحتاجه.", "baby_wet": "عدد الحفاضات المبللة لطفلي أقل من المعتاد.", "baby_feed": "طفلي لا يرضع جيدًا ويشعر بالنعاس الشديد.", "contractions_timing": "انقباضاتي تزداد قوة. يمكنني أن أريك كل كم تأتي.", "labor_pain_options": "من فضلك اشرحوا خيارات ألم الولادة، مع شخص يترجم.", "birth_partner": "أريد أن يكون شريكي / أحد أفراد عائلتي معي أثناء الولادة.", "fear_registration": "أخاف من إعطاء اسمي أو عنواني. هل ستتم مشاركة هذه المعلومات؟", "no_documents": "ليس معي أوراق ثبوتية. هل يمكن فحصي رغم ذلك؟", "legal_aid": "من فضلك ساعدوني في العثور على مساعدة قانونية أو اجتماعية مجانية.", "hearing_aid": "أستخدم سماعات أذن. من فضلك تأكد من أنها في مكانها وتحدث مواجهًا لي.", "glasses_broken": "نظارتي مكسورة / ضائعة. لا أستطيع قراءة النماذج.", "fell_home": "سقطت في المنزل. أعيش وحدي وأخشى السقوط مرة أخرى.", "cant_swallow": "لا أستطيع بلع الحبوب الكبيرة. هل يوجد شكل سائل أو أصغر؟", "dementia_wander": "قد يحاول المغادرة أو التجول. من فضلك راقبوه.", "familiar_person": "وجود شخص مألوف يهدئه/يهدئها. من فضلك دعوني أبقى قريبًا."}, "questions": {"blood_type_q": "هل تعرف فصيلة دمك؟", "metal_q": "هل يوجد معدن في جسمك، أو منظم ضربات قلب؟", "fasting_q": "متى أكلت أو شربت آخر مرة؟", "child_weight_q": "كم عمر طفلك وكم وزنه؟", "safe_home_q": "هل أنت آمن في المنزل؟ يمكنك الإجابة بسرية.", "last_dose_q": "متى تناولت آخر جرعة؟"}, "teachBackItems": {"medicine": "كيفية تناول دوائي", "warning": "علامات خطر للعودة", "followup": "زيارتي القادمة", "cost": "التكلفة"}}, "fr": {"journeyTitle": "Avant, pendant et après votre visite", "journeyHint": "Préparez-vous. Montrez au personnel. Partez en sachant le plan.", "handoverTitle": "Montrer à l’ambulance", "handoverHint": "Un écran : maladies, allergies, médicaments, groupe sanguin.", "showHandover": "Montrer à l’ambulance", "prepareTitle": "Préparez-vous avant de partir", "prepareHint": "Préparez votre carte chez vous. Sur votre téléphone personnel, enregistrez-la et essayez de l’ouvrir et de l’écouter sans internet avant de partir.", "teachBackTitle": "Avant de partir", "teachBackHint": "Touchez chaque point quand le personnel l’explique. Puis montrez-le.", "showTeachBack": "Montrer : je comprends", "familyUpdate": "Copier le message pour la famille", "familyUpdateDone": "Copié. Collez-le dans n’importe quelle messagerie.", "downloadIcs": "Garder la visite dans le calendrier", "icsDone": "Gardé. Ouvrez le fichier pour l’ajouter.", "childInfoTitle": "Âge et poids de l’enfant", "childAge": "Âge (ex. 8 mois / 3 ans)", "childWeight": "Poids kg (ex. 9,5)", "childSentence": "Mon enfant a {age}, poids {weight} kg.", "bloodTypeTitle": "Mon groupe sanguin (si je le connais)", "bloodSentence": "Mon groupe sanguin est {value}.", "privacyShield": "Cacher l’écran", "privacyBlurred": "Écran masqué. Touchez pour afficher.", "oneHandMode": "Gros boutons (une main)", "brightnessHint": "Astuce : rendez l’écran lumineux. Montez le son.", "handoverSentence": "Lisez ci-dessous mes maladies, allergies, médicaments et groupe sanguin, s’il vous plaît.", "familyUpdateTemplate": "Message pour la famille : je suis à la clinique. {summary} Je réécrirai quand j’en saurai plus.", "teachBackConfirm": "Je comprends : {items}. Merci.", "scenarioGroups": {"tests": "Examens et imagerie", "feelings": "Émotions et soutien", "sensitive": "Santé privée", "followup": "Suivi, factures et merci", "personas": "Bébés, naissance, quotidien"}, "scenarioPhrases": {"mri_metal": "J’ai du métal dans le corps, ou un pacemaker. Vérifiez avant un scanner.", "fasting": "Je n’ai rien mangé ni bu. Je peux montrer quand c’était la dernière fois.", "blood_test_fear": "J’ai peur des prises de sang. Soyez doux et prévenez-moi d’abord.", "need_results": "Expliquez-moi lentement les résultats de mes examens, avec des mots simples.", "sample_help": "Montrez-moi où aller et quoi faire pour l’examen, s’il vous plaît.", "afraid": "J’ai peur. Restez avec moi et expliquez-moi ce qui va se passer.", "overwhelmed": "C’est trop. J’ai besoin d’un moment. Une étape à la fois.", "believe_pain": "Croyez-moi, s’il vous plaît : ma douleur est réelle, même si je semble calme.", "embarrassed": "Je me sens gêné(e). Soyez bienveillant et gardez cela privé.", "last_period": "Je peux écrire la date de début de mes dernières règles.", "contraception": "J’utilise une contraception. Je peux écrire laquelle.", "sti_test": "J’ai besoin d’un test privé pour des infections. Gardez le secret.", "pregnancy_options": "J’ai besoin d’une aide privée concernant les options de grossesse.", "unsafe_home": "Je ne suis pas en sécurité à la maison. Parlez-moi seul(e), sans mon accompagnant.", "telehealth_connect": "La visite vidéo ne se connecte pas. Aidez-moi ou appelez-moi.", "bill_itemized": "Donnez-moi une facture avec chaque coût. Expliquez chacun, s’il vous plaît.", "bill_dispute": "Je ne comprends pas ces frais. Vérifiez-les avec moi, s’il vous plaît.", "thank_staff": "Merci pour vos soins et votre patience.", "medicine_box": "Je vais vous montrer la boîte / une photo de mon médicament.", "refill_early": "Mon médicament se termine dans quelques jours. Il me faut un renouvellement avant.", "vaccine_record": "J’ai perdu mon carnet de vaccination. Aidez-moi à vérifier ce qu’il me faut.", "baby_wet": "Mon bébé a eu moins de couches mouillées que d’habitude.", "baby_feed": "Mon bébé tète mal et est très somnolent.", "contractions_timing": "Mes contractions sont de plus en plus fortes. Je peux montrer à quelle fréquence elles reviennent.", "labor_pain_options": "Expliquez les choix pour la douleur de l’accouchement, avec une personne qui traduit.", "birth_partner": "Je veux que mon partenaire / un membre de ma famille soit avec moi pendant l’accouchement.", "fear_registration": "J’ai peur de donner mon nom ou mon adresse. Ces informations seront-elles partagées ?", "no_documents": "Je n’ai pas de documents sur moi. Puis-je quand même être vu(e) ?", "legal_aid": "Aidez-moi à trouver une aide juridique ou sociale gratuite.", "hearing_aid": "Je porte des appareils auditifs. Vérifiez qu’ils sont en place et parlez-moi en face.", "glasses_broken": "Mes lunettes sont cassées / perdues. Je ne peux pas lire les formulaires.", "fell_home": "Je suis tombé(e) à la maison. Je vis seul(e) et je crains de retomber.", "cant_swallow": "Je ne peux pas avaler de gros comprimés. Existe-t-il une forme liquide ou plus petite ?", "dementia_wander": "Il/Elle peut essayer de partir ou d’errer. Gardez un œil sur lui/elle.", "familiar_person": "Une personne familière le/la calme. Laissez-moi rester près de lui/elle."}, "questions": {"blood_type_q": "Connaissez-vous votre groupe sanguin ?", "metal_q": "Avez-vous du métal dans le corps, ou un pacemaker ?", "fasting_q": "Quand avez-vous mangé ou bu pour la dernière fois ?", "child_weight_q": "Quel âge a votre enfant et combien pèse-t-il ?", "safe_home_q": "Êtes-vous en sécurité à la maison ? Vous pouvez répondre en privé.", "last_dose_q": "Quand avez-vous pris votre dernière dose ?"}, "teachBackItems": {"medicine": "comment prendre mon médicament", "warning": "signes de danger pour revenir", "followup": "ma prochaine visite", "cost": "le coût"}}, "vi": {"journeyTitle": "Trước, trong và sau lần khám", "journeyHint": "Chuẩn bị. Cho nhân viên xem. Ra về khi biết kế hoạch.", "handoverTitle": "Cho đội cấp cứu xem", "handoverHint": "Một màn hình: bệnh, dị ứng, thuốc, nhóm máu.", "showHandover": "Cho đội cấp cứu xem", "prepareTitle": "Chuẩn bị trước khi đi", "prepareHint": "Chuẩn bị thẻ ở nhà. Trên điện thoại riêng, hãy lưu thẻ rồi thử mở và nghe khi không có mạng trước khi đi.", "teachBackTitle": "Trước khi bạn về", "teachBackHint": "Chạm mỗi mục sau khi nhân viên giải thích. Rồi cho nhân viên xem.", "showTeachBack": "Đưa xem: tôi hiểu", "familyUpdate": "Sao chép tin nhắn cho gia đình", "familyUpdateDone": "Đã sao chép. Dán vào ứng dụng nhắn tin nào cũng được.", "downloadIcs": "Lưu ngày khám vào lịch", "icsDone": "Đã lưu. Mở tệp để thêm vào.", "childInfoTitle": "Tuổi và cân nặng của bé", "childAge": "Tuổi (ví dụ 8 tháng / 3 tuổi)", "childWeight": "Cân nặng kg (ví dụ 9,5)", "childSentence": "Con tôi {age}, nặng {weight} kg.", "bloodTypeTitle": "Nhóm máu của tôi (nếu biết)", "bloodSentence": "Nhóm máu của tôi là {value}.", "privacyShield": "Ẩn màn hình", "privacyBlurred": "Màn hình đã ẩn. Chạm để hiện lại.", "oneHandMode": "Nút lớn (một tay)", "brightnessHint": "Mẹo: tăng độ sáng màn hình. Tăng âm lượng.", "handoverSentence": "Xin đọc bệnh, dị ứng, thuốc và nhóm máu của tôi bên dưới.", "familyUpdateTemplate": "Tin cho gia đình: Tôi đang ở phòng khám. {summary} Tôi sẽ viết nữa khi biết thêm.", "teachBackConfirm": "Tôi hiểu: {items}. Cảm ơn.", "scenarioGroups": {"tests": "Xét nghiệm & chụp chiếu", "feelings": "Cảm xúc & hỗ trợ", "sensitive": "Sức khỏe riêng tư", "followup": "Khám sau, hóa đơn và cảm ơn", "personas": "Em bé, sinh nở và đời sống"}, "scenarioPhrases": {"mri_metal": "Trong người tôi có kim loại, hoặc máy tạo nhịp tim. Xin kiểm tra trước khi chụp chiếu.", "fasting": "Tôi chưa ăn uống gì. Tôi có thể chỉ lần cuối là khi nào.", "blood_test_fear": "Tôi sợ xét nghiệm máu. Xin nhẹ nhàng và báo trước cho tôi.", "need_results": "Xin giải thích chậm rãi kết quả xét nghiệm của tôi bằng lời đơn giản.", "sample_help": "Xin chỉ cho tôi đi đâu và làm gì cho xét nghiệm.", "afraid": "Tôi đang sợ. Xin ở bên tôi và giải thích điều sắp xảy ra.", "overwhelmed": "Nhiều quá. Tôi cần một lúc. Từng bước một.", "believe_pain": "Xin hãy tin cơn đau của tôi. Nó là thật, dù tôi trông bình tĩnh.", "embarrassed": "Tôi cảm thấy ngại. Xin nhẹ nhàng và giữ riêng tư cho tôi.", "last_period": "Tôi có thể viết ngày kỳ kinh cuối bắt đầu.", "contraception": "Tôi dùng biện pháp tránh thai. Tôi viết ra được là gì.", "sti_test": "Tôi cần xét nghiệm nhiễm trùng riêng tư. Xin giữ bí mật.", "pregnancy_options": "Tôi cần tư vấn riêng về các lựa chọn khi mang thai.", "unsafe_home": "Tôi không an toàn ở nhà. Xin nói chuyện riêng với tôi, không có người đi cùng.", "telehealth_connect": "Khám qua video không kết nối được. Xin giúp tôi, hoặc gọi cho tôi.", "bill_itemized": "Xin cho tôi hóa đơn liệt kê từng khoản. Giải thích từng khoản.", "bill_dispute": "Tôi không hiểu khoản phí này. Xin kiểm tra cùng tôi.", "thank_staff": "Cảm ơn sự chăm sóc và kiên nhẫn.", "medicine_box": "Tôi sẽ đưa hộp thuốc / ảnh thuốc của tôi.", "refill_early": "Thuốc của tôi sắp hết trong vài ngày. Tôi cần cấp lại trước đó.", "vaccine_record": "Tôi đã mất sổ tiêm chủng. Xin giúp tôi kiểm tra tôi cần gì.", "baby_wet": "Bé của tôi đi tiểu ít hơn bình thường.", "baby_feed": "Bé của tôi bú kém và rất buồn ngủ.", "contractions_timing": "Cơn co của tôi ngày càng mạnh. Tôi có thể chỉ bao lâu một lần.", "labor_pain_options": "Xin giải thích lựa chọn giảm đau khi sinh, có người dịch giúp.", "birth_partner": "Tôi muốn bạn đời / người thân ở bên khi sinh.", "fear_registration": "Tôi sợ cung cấp tên hoặc địa chỉ. Thông tin này có bị chia sẻ không?", "no_documents": "Tôi không mang giấy tờ. Tôi vẫn được khám chứ?", "legal_aid": "Xin giúp tôi tìm hỗ trợ pháp lý hoặc xã hội miễn phí.", "hearing_aid": "Tôi đeo máy trợ thính. Xin kiểm tra đã đeo và nói đối diện tôi.", "glasses_broken": "Kính của tôi bị hỏng / mất. Tôi không đọc được biểu mẫu.", "fell_home": "Tôi đã ngã ở nhà. Tôi sống một mình và lo sẽ ngã nữa.", "cant_swallow": "Tôi không nuốt được viên thuốc lớn. Có dạng lỏng hoặc nhỏ hơn không?", "dementia_wander": "Ông/Bà ấy có thể cố bỏ đi hoặc đi lang thang. Xin để mắt trông chừng.", "familiar_person": "Người quen giúp ông/bà ấy bình tĩnh. Xin cho tôi ở gần."}, "questions": {"blood_type_q": "Bạn có biết nhóm máu của mình không?", "metal_q": "Trong người bạn có kim loại, hoặc máy tạo nhịp tim không?", "fasting_q": "Lần cuối bạn ăn hoặc uống là khi nào?", "child_weight_q": "Con bạn mấy tuổi và nặng bao nhiêu?", "safe_home_q": "Bạn có an toàn ở nhà không? Bạn có thể trả lời riêng.", "last_dose_q": "Bạn uống liều cuối khi nào?"}, "teachBackItems": {"medicine": "cách uống thuốc", "warning": "dấu hiệu nguy hiểm cần quay lại", "followup": "lần khám tới của tôi", "cost": "chi phí"}}};
/* Fold labels for progressive disclosure (plain words). */
var EXTRA8_STR = {"en": {"moreDetail": "Add more — where, pain, what I need", "cardMoreActions": "More things to do with this card", "savedAndWallet": "Saved cards & small paper card", "showDateTemp": "Show visit date or fever number"}, "zh": {"moreDetail": "再多写一点 — 部位、疼痛、我需要什么", "cardMoreActions": "这张卡还能做的事", "savedAndWallet": "存的卡片和小纸卡", "showDateTemp": "出示就诊日期或体温"}, "es": {"moreDetail": "Añadir más: dónde, dolor, qué necesito", "cardMoreActions": "Más cosas con esta tarjeta", "savedAndWallet": "Tarjetas guardadas y tarjeta pequeña", "showDateTemp": "Mostrar fecha de visita o fiebre"}, "ar": {"moreDetail": "إضافة المزيد — أين، الألم، ما أحتاجه", "cardMoreActions": "أشياء أخرى بهذه البطاقة", "savedAndWallet": "البطاقات المحفوظة والبطاقة الصغيرة", "showDateTemp": "إظهار تاريخ الزيارة أو الحرارة"}, "fr": {"moreDetail": "Ajouter plus : où, douleur, ce qu’il me faut", "cardMoreActions": "Autres choses avec cette carte", "savedAndWallet": "Cartes gardées et petite carte", "showDateTemp": "Montrer la date de visite ou la fièvre"}, "vi": {"moreDetail": "Thêm nữa — ở đâu, đau, tôi cần gì", "cardMoreActions": "Việc khác với thẻ này", "savedAndWallet": "Thẻ đã lưu và thẻ giấy nhỏ", "showDateTemp": "Đưa xem ngày khám hoặc sốt"}};

/* Elderly + low-literacy round: first-screen trust, big paths, handoff. */
var EXTRA9_STR = {
  en: { welcomeTitle:"You can do this.",
    stepLang:"Tap your language", stepTap:"Tap a picture", stepShow:"Show the phone",
    easyMode:"Big words + big buttons", moreFeelings:"More feelings", moreAnswers:"More answers",
    undo:"Undo", startAgain:"Start again", savedOnPhone:"Saved on this phone ✓",
    givePhone:"Give phone to staff", handoffTitle:"For staff: tap an answer",
    holdToExit:"Hold to exit", listenAgain:"Listen again" },
  zh: { welcomeTitle:"您能做到。",
    stepLang:"点您的语言", stepTap:"点一张图片", stepShow:"把手机给医护看",
    easyMode:"大字 + 大按钮", moreFeelings:"更多不舒服", moreAnswers:"更多回答",
    undo:"撤销", startAgain:"重新开始", savedOnPhone:"已保存在这台手机 ✓",
    givePhone:"把手机给医护", handoffTitle:"医护：点一个回答",
    holdToExit:"长按退出", listenAgain:"再听一次" },
  es: { welcomeTitle:"Tú puedes.",
    stepLang:"Toca tu idioma", stepTap:"Toca una imagen", stepShow:"Muestra el teléfono",
    easyMode:"Letra y botones grandes", moreFeelings:"Más síntomas", moreAnswers:"Más respuestas",
    undo:"Deshacer", startAgain:"Empezar otra vez", savedOnPhone:"Guardado en este teléfono ✓",
    givePhone:"Dar el teléfono al personal", handoffTitle:"Para el personal: toque una respuesta",
    holdToExit:"Mantén para salir", listenAgain:"Escuchar otra vez" },
  ar: { welcomeTitle:"يمكنك فعل هذا.",
    stepLang:"اضغط لغتك", stepTap:"اضغط صورة", stepShow:"أرِ الهاتف",
    easyMode:"كلمات وأزرار كبيرة", moreFeelings:"أعراض أخرى", moreAnswers:"إجابات أخرى",
    undo:"تراجع", startAgain:"البدء من جديد", savedOnPhone:"حُفظ على هذا الهاتف ✓",
    givePhone:"أعطِ الهاتف للطاقم", handoffTitle:"للطاقم: اضغط إجابة",
    holdToExit:"اضغط مطولًا للخروج", listenAgain:"الاستماع مرة أخرى" },
  fr: { welcomeTitle:"Vous pouvez le faire.",
    stepLang:"Touchez votre langue", stepTap:"Touchez une image", stepShow:"Montrez le téléphone",
    easyMode:"Grands caractères et grands boutons", moreFeelings:"Autres symptômes", moreAnswers:"Autres réponses",
    undo:"Annuler", startAgain:"Recommencer", savedOnPhone:"Gardé sur ce téléphone ✓",
    givePhone:"Donner le téléphone au personnel", handoffTitle:"Pour le personnel : touchez une réponse",
    holdToExit:"Maintenir pour sortir", listenAgain:"Écouter encore" },
  vi: { welcomeTitle:"Bạn làm được.",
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
    teachBackEmpty:"Choose only the topics you understand.", appointmentPast:"That date is in the past.",
    savedFailed:"Could not save on this phone.", moreQuestions:"More questions" },
  zh: { ariaViewMode:"查看方式", ariaTempUnit:"温度单位", ariaWeightUnit:"重量单位",
    ariaAllergyStatus:"没有过敏，或不知道", ariaMedStatus:"没有在吃的药，或不知道",
    ariaCardShown:"给医护看的卡片", ariaBodyMap:"点一下疼的地方",
    kioskWarning:"这个屏幕很快会清空。", childInvalid:"请检查年龄和体重。",
    teachBackEmpty:"请只选择自己已经听懂的内容。", appointmentPast:"这个日期已经过去了。",
    savedFailed:"没能保存到这部手机。", moreQuestions:"更多问题" },
  es: { ariaViewMode:"Modo de vista", ariaTempUnit:"Unidad de temperatura", ariaWeightUnit:"Unidad de peso",
    ariaAllergyStatus:"Sin alergias, o no lo sé", ariaMedStatus:"Sin medicinas, o no lo sé",
    ariaCardShown:"Tarjeta mostrada al personal", ariaBodyMap:"Toca dónde duele",
    kioskWarning:"Esta pantalla se borrará pronto.", childInvalid:"Revisa la edad y el peso.",
    teachBackEmpty:"Elija solo los temas que entiende.", appointmentPast:"Esa fecha ya pasó.",
    savedFailed:"No se pudo guardar en este teléfono.", moreQuestions:"Más preguntas" },
  ar: { ariaViewMode:"وضع العرض", ariaTempUnit:"وحدة الحرارة", ariaWeightUnit:"وحدة الوزن",
    ariaAllergyStatus:"لا حساسية، أو لا أعرف", ariaMedStatus:"لا أدوية، أو لا أعرف",
    ariaCardShown:"بطاقة تُعرض على الطاقم", ariaBodyMap:"اضغط على مكان الألم",
    kioskWarning:"ستُمسح هذه الشاشة قريبًا.", childInvalid:"من فضلك تحقق/تحققي من العمر والوزن.",
    teachBackEmpty:"اختر فقط المواضيع التي فهمتها.", appointmentPast:"هذا التاريخ في الماضي.",
    savedFailed:"تعذّر الحفظ على هذا الهاتف.", moreQuestions:"المزيد من الأسئلة" },
  fr: { ariaViewMode:"Mode d’affichage", ariaTempUnit:"Unité de température", ariaWeightUnit:"Unité de poids",
    ariaAllergyStatus:"Aucune allergie, ou je ne sais pas", ariaMedStatus:"Aucun médicament, ou je ne sais pas",
    ariaCardShown:"Carte montrée au personnel", ariaBodyMap:"Touchez où ça fait mal",
    kioskWarning:"Cet écran va bientôt s’effacer.", childInvalid:"Vérifiez l’âge et le poids.",
    teachBackEmpty:"Choisissez seulement les sujets que vous comprenez.", appointmentPast:"Cette date est déjà passée.",
    savedFailed:"Impossible d’enregistrer sur ce téléphone.", moreQuestions:"Plus de questions" },
  vi: { ariaViewMode:"Chế độ xem", ariaTempUnit:"Đơn vị nhiệt độ", ariaWeightUnit:"Đơn vị cân nặng",
    ariaAllergyStatus:"Không dị ứng, hoặc không biết", ariaMedStatus:"Không dùng thuốc, hoặc không biết",
    ariaCardShown:"Thẻ đưa cho nhân viên", ariaBodyMap:"Chạm vào chỗ đau",
    kioskWarning:"Màn hình này sắp bị xóa.", childInvalid:"Hãy kiểm tra tuổi và cân nặng.",
    teachBackEmpty:"Chỉ chọn những nội dung bạn đã hiểu.", appointmentPast:"Ngày đó đã qua.",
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
    holdHint:"Hold 1.5s to exit", staffAskEntry:"Let staff ask questions",
    kioskKeep:"Tap anywhere to keep this card", closePanel:"Close",
    speakLabel:"Read" },
  zh: { appTitle:"BridgeWords — 在诊所被听懂",
    allergyPlaceholder:"例如：青霉素", medPlaceholder:"例如：二甲双胍 500mg",
    emptyHint:"还没选 — 点一张图片，或点出示先求助",
    holdHint:"按住1.5秒退出", staffAskEntry:"让医护提问",
    kioskKeep:"点任意处保留这张卡", closePanel:"收起",
    speakLabel:"朗读" },
  es: { appTitle:"BridgeWords — Que te entiendan en la clínica",
    allergyPlaceholder:"ej. penicilina", medPlaceholder:"ej. metformina 500mg",
    emptyHint:"Aún no elegiste nada: toca una imagen o toca Mostrar para pedir ayuda",
    holdHint:"Mantén 1,5 s para salir", staffAskEntry:"Que el personal haga preguntas",
    kioskKeep:"Toca en cualquier sitio para guardar esta tarjeta", closePanel:"Cerrar",
    speakLabel:"Leer" },
  ar: { appTitle:"BridgeWords — ليُفهم كلامك في العيادة",
    allergyPlaceholder:"مثال: البنسلين", medPlaceholder:"مثال: ميتفورمين 500mg",
    emptyHint:"لم تختر شيئًا بعد — اضغط صورة، أو اضغط إظهار لطلب المساعدة الآن",
    holdHint:"اضغط ١٫٥ ثانية للخروج", staffAskEntry:"دع الطاقم يطرح الأسئلة",
    kioskKeep:"اضغط في أي مكان للاحتفاظ بهذه البطاقة", closePanel:"إغلاق",
    speakLabel:"اقرأ" },
  fr: { appTitle:"BridgeWords — Être compris à la clinique",
    allergyPlaceholder:"ex. pénicilline", medPlaceholder:"ex. metformine 500mg",
    emptyHint:"Rien de choisi : touchez une image, ou touchez Montrer pour demander de l’aide",
    holdHint:"Maintenez 1,5 s pour sortir", staffAskEntry:"Laisser le personnel poser des questions",
    kioskKeep:"Touchez n’importe où pour garder cette carte", closePanel:"Fermer",
    speakLabel:"Lire" },
  vi: { appTitle:"BridgeWords — Được hiểu tại phòng khám",
    allergyPlaceholder:"ví dụ: penicillin", medPlaceholder:"ví dụ: metformin 500mg",
    emptyHint:"Chưa chọn gì — chạm một hình, hoặc chạm Đưa xem để xin giúp ngay",
    holdHint:"Giữ 1,5 giây để thoát", staffAskEntry:"Để nhân viên hỏi",
    kioskKeep:"Chạm vào bất cứ đâu để giữ thẻ này", closePanel:"Đóng",
    speakLabel:"Đọc" }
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
var ANSWER_ICONS = { yes:"✅", no:"⛔", not_sure:"❓", dont_understand:"🙉", write_down:"✍️", speak_slowly:"🐢", need_interpreter:"🗣️", point_here:"👉", sometimes:"🔁", better:"📈", worse:"📉", left_side:"⬅️", right_side:"➡️", same:"➖", understood:"👍", private:"🔒", need_help:"🆘" };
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
  symptom: null, otherSymptoms: [], area: null, bodySide: null, bodyView: "front", pain: null, needs: {}, question: "where",
  duration: null, emergency: null, answer: null, scenario: null, number: "", allergyPicks: {}, medPicks: {},
  who: null, painQuality: null, conditionPicks: {}, appointment: "", temperature: "",
  showText: "", showKind: "", redFlag: false, interpreterRequest: false, deafMode: false, pictogram: false, spellText: "",
  childAge: "", childWeight: "", bloodType: "", teachBack: {}, oneHand: false,
  allergyStatus: null, medStatus: null, qaLog: [], recentQuestions: [], askedQuestions: [], questionHelp: {},
  capturedAnswer: null, questionSearch: "", kiosk: false,
  consent: null, teachBackAt: "", pregnantAnswer: false,
  allergyText: "", medText: "", capturedQuestion: null, trend: null, sharedCard: false
};
localize({"previewCard":["Check card","核对卡片","Revisar tarjeta","راجع البطاقة","Vérifier la carte","Kiểm tra thẻ"],"draftPending":["Draft not shown or saved. Reloading loses it.","草稿未出示、未保存，刷新后会丢失。","Borrador sin mostrar ni guardar. Se pierde al recargar.","المسودة غير معروضة أو محفوظة. ستُفقد عند إعادة التحميل.","Brouillon non affiché ni enregistré. Recharger le perdra.","Bản nháp chưa hiện hoặc lưu. Tải lại sẽ mất."],"originalCard":["Show saved card","出示原卡","Mostrar tarjeta guardada","عرض البطاقة المحفوظة","Montrer la carte enregistrée","Hiện thẻ đã lưu"],"newOrPerson":["New card / change person","新建／换人","Nueva tarjeta / cambiar persona","بطاقة جديدة / تغيير الشخص","Nouvelle carte / autre personne","Thẻ mới / đổi người"],"eraseScope":["Tap again to clear personal details and {n} saved cards","再点确认清除个人资料和 {n} 张收藏卡","Toque para borrar datos y {n} tarjetas","اضغط لحذف البيانات و{n} بطاقات محفوظة","Retouchez pour effacer les données et {n} cartes","Bấm lại để xóa thông tin và {n} thẻ"],"typedCard":["Typed card","手写卡","Tarjeta escrita","بطاقة مكتوبة","Carte saisie","Thẻ nhập chữ"],"symptomCard":["Symptoms","症状卡","Síntomas","الأعراض","Symptômes","Triệu chứng"],"savedChoice":["Taps save immediately. Tap again to remove.","点选即记录，再点取消。","Se guarda al tocar. Repita para quitar.","الضغط يحفظ فورًا. اضغط مجددًا للإزالة.","Chaque choix est enregistré. Retouchez pour retirer.","Bấm là lưu. Bấm lại để bỏ."],"reviewChoices":["Review answers","核对答案","Revisar respuestas","راجع الإجابات","Vérifier les réponses","Kiểm tra câu trả lời"],"onlineVoice":["{langs} needs internet","{langs} 需联网","{langs} necesita internet","{langs} يحتاج الإنترنت","{langs} nécessite Internet","{langs} cần mạng"],"offlineLanguages":["{langs} works without internet","{langs} 可离线朗读","{langs} disponible sin conexión","{langs} متاح دون إنترنت","{langs} disponible hors connexion","{langs} dùng ngoại tuyến"],"emergencyShowOnly":["Show people nearby. This does not call emergency services.","向周围的人出示，此按钮不会拨打急救电话。","Muéstrelo a alguien. No llama a emergencias.","اعرضها لمن حولك. هذا الزر لا يتصل بالطوارئ.","Montrez aux personnes proches. Ce bouton ne téléphone pas.","Đưa người gần đó xem. Nút này không gọi cấp cứu."],"appVersion":["Running version","运行版本","Versión en uso","الإصدار الحالي","Version utilisée","Phiên bản đang chạy"],"updatePage":["Update website","更新网站","Actualizar sitio","تحديث الموقع","Mettre à jour le site","Cập nhật trang"]});
var CACHE_VERSION = "bridgewords-v72";
var ASSET_SUFFIX = "?v=" + CACHE_VERSION.split("-v")[1];
var VOICE_INDEX = "audio/manifest.json" + ASSET_SUFFIX;
var QUESTION_GROUPS = {
  triage: ["where","point_hurt","when","getting_worse","pain_spread_q","fever_q","breath"],
  history: ["allergy","meds","last_medicine","last_dose_q","diabetes_bp","blood_thinners","pregnant","alcohol_daily","vaccines_up_to_date","blood_type_q"],
  safety: ["cough_rash_travel","fall_risk","hurt_self_q","alone_home","safe_home_q","metal_q","fasting_q","eaten","child_weight_q"],
  logistics: ["wait","tests","insurance_id","follow_up","emergency_contact_q"]
};
var SENSITIVE_QUESTIONS = ["pregnant", "alcohol_daily", "hurt_self_q", "alone_home", "safe_home_q", "insurance_id", "emergency_contact_q"];
function isSensitiveQuestion(key) { return SENSITIVE_QUESTIONS.indexOf(key) >= 0; }
var CONSULT_COPY = {
  en: { privateQuestion:"This is a private question. Sound is off. Play it only when you are ready.", playQuestion:"Play question", answerCheck:"Check your answer below. Tap an answer above to change it.", chooseQuestion:"Choose another question", editAnswer:"Edit answer" },
  zh: { privateQuestion:"这是隐私问题，默认不播放声音。准备好后可自行播放。", playQuestion:"播放问题", answerCheck:"请核对下面的答案。如需修改，请点选上方答案。", chooseQuestion:"选择其他问题", editAnswer:"修改答案" },
  es: { privateQuestion:"Esta pregunta es privada. El sonido está apagado. Reprodúzcala cuando esté listo.", playQuestion:"Escuchar pregunta", answerCheck:"Revise su respuesta abajo. Toque una respuesta arriba para cambiarla.", chooseQuestion:"Elegir otra pregunta", editAnswer:"Editar respuesta" },
  ar: { privateQuestion:"هذا سؤال خاص. الصوت متوقف. شغّله عندما تكون مستعدًا.", playQuestion:"تشغيل السؤال", answerCheck:"راجع إجابتك أدناه. لتغييرها، اختر إجابة أعلاه.", chooseQuestion:"اختيار سؤال آخر", editAnswer:"تعديل الإجابة" },
  fr: { privateQuestion:"Cette question est privée. Le son est coupé. Écoutez-la quand vous êtes prêt(e).", playQuestion:"Écouter la question", answerCheck:"Vérifiez votre réponse ci-dessous. Touchez une réponse au-dessus pour la modifier.", chooseQuestion:"Choisir une autre question", editAnswer:"Modifier la réponse" },
  vi: { privateQuestion:"Đây là câu hỏi riêng tư. Âm thanh đang tắt. Hãy phát khi bạn sẵn sàng.", playQuestion:"Nghe câu hỏi", answerCheck:"Kiểm tra câu trả lời bên dưới. Chạm câu trả lời phía trên để đổi.", chooseQuestion:"Chọn câu hỏi khác", editAnswer:"Sửa câu trả lời" }
};
// Temporary communication requests are separate from medical answers and consent.
var communicationRequest = null;
var lastCommunicationContext = "";
var COMMUNICATION_COPY = {
  en:{title:"Help with understanding",hint:"Show a request. Sound starts only when you tap Play.",repeat:"Please say that again.",dont_understand:"I do not understand.",check:"Please tell me what you understood from my message.",interpreter:"Please get a qualified medical interpreter.",play:"Play this request",clear:"Clear this request",reviewHint:"Only choose what you understand. Ask staff to explain again if you need help."},
  zh:{title:"帮助彼此听明白",hint:"点选后显示请求。点击播放才会发声。",repeat:"请再说一遍。",dont_understand:"我没有听懂。",check:"请告诉我，您理解我刚才表达的是什么意思。",interpreter:"请找一位有资质的医疗口译员。",play:"播放这条请求",clear:"清除这条请求",reviewHint:"只选择自己已经听懂的内容。没听懂时，可以请医护再解释。"},
  es:{title:"Ayuda para entendernos",hint:"Muestre una petición. Solo sonará al tocar Reproducir.",repeat:"Por favor, repita lo que dijo.",dont_understand:"No entiendo.",check:"Por favor, dígame qué entendió de mi mensaje.",interpreter:"Por favor, consiga un intérprete médico cualificado.",play:"Reproducir esta petición",clear:"Borrar esta petición",reviewHint:"Elija solo lo que entiende. Pida al personal que lo explique de nuevo si necesita ayuda."},
  ar:{title:"لنفهم بعضنا",hint:"اختر طلبًا لعرضه. لن يبدأ الصوت حتى تضغط تشغيل.",repeat:"من فضلك أعد ما قلته.",dont_understand:"لا أفهم.",check:"من فضلك أخبرني بما فهمته من كلامي.",interpreter:"من فضلك اطلب مترجمًا شفهيًا طبيًا مؤهلًا.",play:"تشغيل هذا الطلب",clear:"مسح هذا الطلب",reviewHint:"اختر فقط ما فهمته. اطلب من الطاقم الشرح مرة أخرى إذا احتجت إلى مساعدة."},
  fr:{title:"Pour mieux se comprendre",hint:"Affichez une demande. Le son démarre uniquement si vous touchez Écouter.",repeat:"Pouvez-vous répéter, s’il vous plaît ?",dont_understand:"Je ne comprends pas.",check:"Dites-moi ce que vous avez compris de mon message, s’il vous plaît.",interpreter:"Faites appel à un interprète médical qualifié, s’il vous plaît.",play:"Écouter cette demande",clear:"Effacer cette demande",reviewHint:"Choisissez seulement ce que vous comprenez. Demandez au personnel de réexpliquer si besoin."},
  vi:{title:"Giúp hiểu rõ nhau",hint:"Chọn yêu cầu để hiển thị. Chỉ có âm thanh khi bạn chạm nút Phát.",repeat:"Xin vui lòng nói lại.",dont_understand:"Tôi không hiểu.",check:"Xin cho tôi biết quý vị đã hiểu điều tôi vừa nói như thế nào.",interpreter:"Xin mời một thông dịch viên y tế có chuyên môn.",play:"Phát yêu cầu này",clear:"Xóa yêu cầu này",reviewHint:"Chỉ chọn những điều bạn đã hiểu. Nhờ nhân viên giải thích lại nếu cần."}
};
Object.keys(COMMUNICATION_COPY).forEach(function (lang) {
  STR[lang].teachBackHint = COMMUNICATION_COPY[lang].reviewHint;
});
function clearCommunicationRequest() {
  communicationRequest = null;
  renderCommunicationAid();
}
function renderCommunicationAid() {
  var context = [state.patientLang,state.clinicLang,state.question].join("/");
  if (lastCommunicationContext !== context) communicationRequest = null;
  lastCommunicationContext = context;
  if($("staff-overlay"))$("staff-overlay").classList.toggle("handoff-has-request",!!communicationRequest);
  var patientLang = COMMUNICATION_COPY[state.patientLang] ? state.patientLang : "en";
  var clinicLang = COMMUNICATION_COPY[state.clinicLang] ? state.clinicLang : "en";
  var p = COMMUNICATION_COPY[patientLang], c = COMMUNICATION_COPY[clinicLang];
  ["card-communication", "clinic-communication", "staff-communication"].forEach(function (id) {
    var root = $(id); if (!root) return;
    if (!root.firstChild) {
      var heading = document.createElement("h3"); heading.className = "communication-title"; root.appendChild(heading);
      var hint = document.createElement("p"); hint.className = "muted communication-hint"; root.appendChild(hint);
      var group = document.createElement("div"); group.className = "communication-actions"; group.setAttribute("role", "group"); root.appendChild(group);
      ["repeat", "dont_understand", "check", "interpreter"].forEach(function (key) {
        var b = document.createElement("button"); b.type = "button"; b.className = "ghost communication-action";
        b.dataset.request = key; b.setAttribute("aria-pressed", "false");
        b.addEventListener("click", function () {
          stopSpeech(); showSpeechStatus("");
          communicationRequest = key; renderCommunicationAid(); if (refreshKiosk) refreshKiosk();
          // Keep the translation and its play button clear of the fixed footer.
          var result = root.querySelector(".communication-result");
          var footer = $("sticky-bar");
          var reserve = id === "staff-communication" ? 16 : (footer.offsetHeight ? window.innerHeight - footer.getBoundingClientRect().top : 0) + 16;
          result.style.scrollMarginBottom = id === "staff-communication" ? reserve + "px" : "8px";
          result.scrollIntoView({behavior:scrollBehavior(),block:result.offsetHeight + reserve > window.innerHeight ? "start" : "nearest"});
        });
        group.appendChild(b);
      });
      var result = document.createElement("div"); result.className = "communication-result"; root.appendChild(result);
      var request = document.createElement("p"); request.className = "communication-request"; request.setAttribute("role", "status"); result.appendChild(request);
      var controls = document.createElement("div"); controls.className = "communication-controls"; result.appendChild(controls);
      var play = document.createElement("button"); play.type = "button"; play.className = "primary communication-play";
      play.addEventListener("click", function () {
        var lang = COMMUNICATION_COPY[state.clinicLang] ? state.clinicLang : "en";
        if (communicationRequest) speakSegments([COMMUNICATION_COPY[lang][communicationRequest]], lang, undefined, "prompt");
      }); controls.appendChild(play);
      var clear = document.createElement("button"); clear.type = "button"; clear.className = "ghost communication-clear";
      clear.addEventListener("click", function () {
        var previous = communicationRequest; stopSpeech(); showSpeechStatus(""); clearCommunicationRequest();
        var origin = root.querySelector('[data-request="' + previous + '"]'); if (origin) origin.focus();
      }); controls.appendChild(clear);
    }
    appendBilingual(root.querySelector(".communication-title"), p.title, c.title, patientLang, clinicLang);
    var hint = root.querySelector(".communication-hint"); hint.hidden = state.deafMode;
    hint.textContent = p.hint; setLangDir(hint,patientLang);
    var group = root.querySelector(".communication-actions"); group.setAttribute("aria-label",p.title); setLangDir(group,patientLang);
    Array.prototype.forEach.call(group.children, function (b) {
      var key = b.dataset.request;
      appendBilingual(b,p[key],c[key],patientLang,clinicLang); b.setAttribute("aria-pressed",communicationRequest === key ? "true" : "false");
    });
    root.querySelector(".communication-result").hidden = !communicationRequest;
    var request = root.querySelector(".communication-request");
    if (communicationRequest) appendBilingual(request,p[communicationRequest],c[communicationRequest],patientLang,clinicLang); else request.textContent = "";
    var play = root.querySelector(".communication-play"); play.textContent = p.play + " · " + LANG_META[clinicLang].name; play.hidden = state.deafMode; setLangDir(play,patientLang);
    var clear = root.querySelector(".communication-clear"); clear.textContent = p.clear; setLangDir(clear,patientLang);
  });
}
function appendBilingual(el, patientText, clinicText, patientLang, clinicLang) {
  patientLang = patientLang || state.patientLang; clinicLang = clinicLang || state.clinicLang;
  el.textContent = "";
  var p = document.createElement("span"); p.textContent = patientText;
  setLangDir(p, patientLang); el.appendChild(p);
  if (patientLang !== clinicLang) {
    var c = document.createElement("span"); c.textContent = clinicText;
    setLangDir(c, clinicLang); el.appendChild(c);
  }
}
function renderConsultation() {
  var p = CONSULT_COPY[state.patientLang] || CONSULT_COPY.en;
  var c = CONSULT_COPY[state.clinicLang] || CONSULT_COPY.en;
  var help=$("clinic-question-help"),request=state.questionHelp[state.question];
  if(help){
    help.hidden=!isCommunicationAnswer(request);
    if(!help.hidden)appendBilingual(help,STR[state.patientLang].needsClarification+": "+STR[state.patientLang].answers[request],STR[state.clinicLang].needsClarification+": "+STR[state.clinicLang].answers[request]);
  }
  ["question-privacy", "handoff-question-privacy"].forEach(function (id) {
    var el = $(id); if (!el) return;
    el.hidden = !isSensitiveQuestion(state.question);
    appendBilingual(el, p.privateQuestion, c.privateQuestion);
  });
  var sensitive = isSensitiveQuestion(state.question);
  var primaryPlayer = $("speak-question");
  if (primaryPlayer) primaryPlayer.hidden = sensitive && !state.deafMode;
  ["patient-play-question", "handoff-play-question"].forEach(function (id) {
    var b = $(id); if (!b) return;
    b.hidden = (id === "patient-play-question" && !sensitive) || state.deafMode;
    b.textContent = (id === "handoff-play-question" ? "" : "🔊 ") + p.playQuestion + " · " + LANG_META[state.patientLang].name;
    setLangDir(b, state.patientLang);
  });
  var capturedQuestion = state.capturedQuestion || state.question;
  var answer = currentQuestionAnswerText(state.patientLang, capturedQuestion);
  var clinicAnswer = currentQuestionAnswerText(state.clinicLang, capturedQuestion);
  if (capturedQuestion === "where") {
    var painAnswer = currentQuestionAnswerText(state.patientLang, "pain_score");
    var painClinic = currentQuestionAnswerText(state.clinicLang, "pain_score");
    if (painAnswer) {
      answer = [answer, painAnswer].filter(Boolean).join(" · ");
      clinicAnswer = [clinicAnswer, painClinic].filter(Boolean).join(" · ");
    }
  }
  var captured = $("captured-answer");
  if (captured) {
    captured.hidden = !answer;
    appendBilingual(captured, fill(STR[state.patientLang].capturedAnswer, {answer:answer}),
      fill(STR[state.clinicLang].capturedAnswer, {answer:clinicAnswer}));
  }
  var hint = $("answer-confirm-hint");
  if (hint) { hint.hidden = !answer; appendBilingual(hint,p.answerCheck,c.answerCheck); }
  var choose = $("choose-question");
  if (choose) { choose.textContent = c.chooseQuestion; setLangDir(choose,state.clinicLang); }
  var painBox = $("capture-pain-box");
  if (painBox) painBox.hidden = ["where", "point_hurt", "pain_score"].indexOf(state.question) < 0;
}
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
  if (state.sharedCard || pendingRestore) return;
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
// v33. Keep the primary symptom first for v32 snapshots. All choices describe this visit.
function symptomKeys() { return state.symptom ? [state.symptom].concat(state.otherSymptoms) : []; }
function hasMoreSymptoms() { return symptomKeys().some(function (k) { return COMMON_SYMPTOMS.indexOf(k) < 0; }); }
function toggleSymptom(key) {
  if (!Object.prototype.hasOwnProperty.call(STR.en.symptoms, key)) return;
  var keys = symptomKeys(), i = keys.indexOf(key);
  if (i < 0) keys.push(key); else keys.splice(i, 1);
  state.symptom = keys.shift() || null; state.otherSymptoms = keys;
}
function forAnother() { return state.who && state.who !== "me"; }
function localize(fields) {
  Object.keys(fields).forEach(function (key) {
    ["en","zh","es","ar","fr","vi"].forEach(function (lang, i) {
      STR[lang][key] = fields[key][i];
    });
  });
}
localize({
  patientView:["Patient entry","患者填写","Para el paciente","إدخال المريض","Saisie patient","Người bệnh điền"],
  clinicView:["Staff tools","医护工具","Herramientas del personal","أدوات الطاقم","Outils du personnel","Công cụ nhân viên"],
  givePhone:["Ask questions","医护提问","Hacer preguntas","طرح أسئلة","Poser des questions","Đặt câu hỏi"],
  staffAskEntry:["Ask questions","医护提问","Hacer preguntas","طرح أسئلة","Poser des questions","Đặt câu hỏi"],
  patientAnswer:["Patient: tap your answer","患者：请点您的回答","Paciente: toque su respuesta","المريض: اضغط إجابتك","Patient : touchez votre réponse","Người bệnh: chạm câu trả lời"],
  answerRecorded:["Recorded: {answer}","已记录：{answer}","Registrado: {answer}","تم التسجيل: {answer}","Noté : {answer}","Đã ghi: {answer}"],
  chooseNextQuestion:["Choose next question","选择下一题","Elegir otra pregunta","اختر السؤال التالي","Choisir la question suivante","Chọn câu hỏi tiếp"],
  changeAnswer:["Change answer","改答案","Cambiar respuesta","تغيير الإجابة","Modifier la réponse","Đổi câu trả lời"],
  backToCard:["Back to card","返回卡片","Volver a la tarjeta","العودة للبطاقة","Revenir à la carte","Về thẻ"],
  playCurrentQuestion:["Read question","朗读当前问题","Leer la pregunta","قراءة السؤال","Lire la question","Đọc câu hỏi"],
  slowCurrentQuestion:["Read question slowly","慢速读问题","Leer pregunta despacio","قراءة السؤال ببطء","Lire la question lentement","Đọc câu hỏi chậm"],
  finishVisit:["Finish / change person","结束／换人","Terminar / cambiar persona","إنهاء / تغيير الشخص","Terminer / changer de personne","Kết thúc / đổi người"],
  finishShort:["Finish","结束","Terminar","إنهاء","Terminer","Kết thúc"],
  voiceOptional:["Text works now · Voices without internet (optional)","文字现在可用 · 离线语音（可选）","Texto disponible · Voces sin conexión (opcional)","النص متاح الآن · أصوات دون إنترنت (اختياري)","Texte disponible · Voix hors ligne (facultatif)","Dùng chữ ngay · Giọng ngoại tuyến (tùy chọn)"],
  genericHelpCard:["Current: general help card","当前：通用求助卡","Actual: tarjeta de ayuda general","الحالية: بطاقة مساعدة عامة","Actuellement : carte d’aide générale","Hiện tại: thẻ nhờ giúp chung"],
  textAvailable:["Text available","文字可用","Texto disponible","النص متاح","Texte disponible","Dùng được chữ"],
  textSavedShort:["Text saved on this device","文字已保存在本机","Texto guardado en este aparato","النص محفوظ على هذا الجهاز","Texte enregistré sur cet appareil","Chữ đã lưu trên máy này"],
  voiceStatusPending:["Voice status is being checked","正在检查语音状态","Comprobando las voces","جارٍ التحقق من الأصوات","Vérification des voix","Đang kiểm tra giọng nói"],
  restartSymptoms:["Choose symptoms again","重新选症状","Elegir síntomas de nuevo","اختيار الأعراض مجددًا","Rechoisir les symptômes","Chọn lại triệu chứng"],
  restartSymptomsHint:["For the same person. Allergies, medicines and health conditions stay.","用于同一个人，保留过敏、用药和基础疾病。","Para la misma persona. Se conservan alergias, medicamentos y enfermedades.","للشخص نفسه. تبقى الحساسية والأدوية والأمراض.","Pour la même personne. Allergies, médicaments et maladies sont conservés.","Cho cùng một người. Giữ dị ứng, thuốc và bệnh nền."],
  visitChoiceTitle:["Who is the next card for?","接下来为谁制作卡片？","¿Para quién es la siguiente tarjeta?","لمن البطاقة التالية؟","Pour qui est la prochaine carte ?","Thẻ tiếp theo dành cho ai?"],
  samePerson:["Same person — choose symptoms again","同一个人，重新选症状","Misma persona — elegir síntomas de nuevo","الشخص نفسه — اختيار الأعراض مجددًا","Même personne — rechoisir les symptômes","Cùng người — chọn lại triệu chứng"],
  newPerson:["Another person — clear previous details","换一个人，清除上一人的资料","Otra persona — borrar datos anteriores","شخص آخر — مسح المعلومات السابقة","Autre personne — effacer les informations précédentes","Đổi người — xóa thông tin người trước"],
  nextPersonReady:["Previous details cleared. Choose the next person’s language.","上一人的资料已清除，请选择新患者的语言。","Datos anteriores borrados. Elija el idioma de la siguiente persona.","تم مسح المعلومات السابقة. اختر لغة الشخص التالي.","Informations précédentes effacées. Choisissez la langue de la personne suivante.","Đã xóa thông tin người trước. Chọn ngôn ngữ người tiếp theo."],
  cardPlay:["Read aloud","朗读卡片","Leer tarjeta","قراءة البطاقة","Lire la carte","Đọc thẻ"],
  cardSlow:["Read slowly","慢速朗读","Leer despacio","قراءة ببطء","Lire lentement","Đọc chậm"],
  cardQuestions:["Ask questions","医护提问","Hacer preguntas","طرح أسئلة","Poser des questions","Đặt câu hỏi"],
  handoffIntro:["Choose a question. Let the patient answer. Check before tapping for them.","选一个问题，再请患者点选回答；代点时，请先向患者核对。","Elija una pregunta y deje responder al paciente. Si toca por él, confirme primero su respuesta.","اختر سؤالًا ثم دع المريض يجيب. إذا اخترت عنه، فتحقق من إجابته أولًا.","Choisissez une question, puis laissez répondre le patient. Vérifiez sa réponse si vous touchez pour lui.","Chọn một câu hỏi rồi để người bệnh trả lời. Nếu bấm hộ, hãy xác nhận câu trả lời trước."],
  handoffReview:["Staff: review the answer","医护：核对回答","Personal: revise la respuesta","الطاقم: راجع الإجابة","Personnel : vérifiez la réponse","Nhân viên: kiểm tra câu trả lời"],
  handoffDone:["Done choosing","选好了","Terminé de elegir","انتهيت من الاختيار","Choix terminé","Đã chọn xong"],
  handoffOther:["Choose another question","换个问题","Otra pregunta","اختر سؤالًا آخر","Autre question","Đổi câu hỏi"],
  handoffLast:["Review last answer","查看上一条回答","Ver última respuesta","راجع الإجابة السابقة","Voir la dernière réponse","Xem câu trả lời trước"],
  questionAsked:["Asked","已问过","Ya preguntada","سُئل","Déjà posée","Đã hỏi"],
  questionNotAsked:["Not asked","未问过","Sin preguntar","لم يُسأل","Pas encore posée","Chưa hỏi"],
  questionProgress:["This conversation: {asked} asked · {remaining} not asked","本次沟通：已问 {asked} · 未问 {remaining}","Esta conversación: {asked} preguntadas · {remaining} sin preguntar","هذه المحادثة: سُئل {asked} · لم يُسأل {remaining}","Cet échange : {asked} posées · {remaining} à poser","Lần trao đổi này: đã hỏi {asked} · chưa hỏi {remaining}"],
  changePersonShort:["Change person","换人","Cambiar persona","شخص آخر","Autre personne","Đổi người"],
  cardLandscape:["Landscape","横屏","Horizontal","أفقي","Paysage","Ngang"],
  cardPortrait:["Portrait","竖屏","Vertical","عمودي","Portrait","Dọc"],
  cardRotating:["Switching…","切换中…","Cambiando…","جارٍ التبديل…","Changement…","Đang đổi…"],
  cardPortraitHint:["Automatic portrait is unavailable. Hold your phone upright; the card stays open.","无法自动切到竖屏，请竖起手机；卡片会保持打开。","No se puede cambiar automáticamente a vertical. Ponga el teléfono de pie; la tarjeta sigue abierta.","تعذر التبديل تلقائيًا للوضع العمودي. أمسك الهاتف عموديًا؛ ستبقى البطاقة مفتوحة.","Le passage automatique en portrait est indisponible. Redressez le téléphone ; la carte reste ouverte.","Không thể tự chuyển sang dọc. Hãy dựng điện thoại lên; thẻ vẫn mở."],
  cardRotateHint:["Turn your phone sideways for a wider card. You can also keep reading upright.","横过手机，卡片会更宽；竖屏也能继续阅读。","Gire el teléfono para ampliar la tarjeta. También puede leer en vertical.","أدر الهاتف جانبًا لتوسيع البطاقة. يمكنك أيضًا القراءة بوضع عمودي.","Tournez le téléphone pour élargir la carte. Vous pouvez aussi lire en portrait.","Xoay ngang điện thoại để thẻ rộng hơn. Bạn cũng có thể đọc theo chiều dọc."],
  cardTranslation:["Check my language","核对我的语言","Ver en mi idioma","مراجعة بلغتي","Vérifier dans ma langue","Kiểm tra ngôn ngữ của tôi"],
  cardSupport:["Help with understanding","沟通帮助","Ayuda para entendernos","المساعدة على الفهم","Pour mieux se comprendre","Giúp hiểu rõ nhau"],
  familyWords:["Family member’s words","家属原话","Palabras del familiar","كلام أحد أفراد الأسرة","Paroles du proche","Lời người nhà"],
  familyResponse:["Family member’s response","家属表达的意见","Respuesta del familiar","رد أحد أفراد الأسرة","Réponse du proche","Ý kiến của người nhà"],
  familyConsentNo:["Family member says no. Confirm the patient’s decision separately.","家属表示不同意，请另行核实患者本人的决定。","El familiar dice que no. Confirme por separado la decisión del paciente.","يقول أحد أفراد الأسرة لا. يُرجى التحقق من قرار المريض بشكل منفصل.","Le proche dit non. Vérifiez séparément la décision du patient.","Người nhà nói không đồng ý. Xin xác nhận riêng quyết định của người bệnh."],
  familyConsentYes:["Family member says yes. Confirm the patient’s own decision separately.","家属表示同意，请另行核实患者本人的同意。","El familiar dice que sí. Confirme por separado el consentimiento del paciente.","يقول أحد أفراد الأسرة نعم. يُرجى التحقق من موافقة المريض بشكل منفصل.","Le proche dit oui. Vérifiez séparément le consentement du patient.","Người nhà nói đồng ý. Xin xác nhận riêng sự đồng ý của người bệnh."],
  familyConsentAsk:["Family member requests an interpreter before a decision.","家属请求先请翻译人员协助，再作决定。","El familiar solicita un intérprete antes de decidir.","يطلب أحد أفراد الأسرة مترجمًا قبل اتخاذ قرار.","Le proche demande un interprète avant une décision.","Người nhà đề nghị có phiên dịch trước khi quyết định."],
  roleChangeTitle:["Who do these details belong to?","这些资料属于谁？","¿A quién pertenecen estos datos?","لمن تخص هذه المعلومات؟","À qui appartiennent ces informations ?","Thông tin này thuộc về ai?"],
  roleChangeHint:["The card already has details. Choose before changing it to {person}.","卡片已有资料。改为“{person}”前，请选择如何处理。","La tarjeta ya tiene datos. Elija antes de cambiarla a {person}.","تحتوي البطاقة على معلومات. اختر قبل تغييرها إلى {person}.","La carte contient déjà des informations. Choisissez avant de la passer à {person}.","Thẻ đã có thông tin. Hãy chọn trước khi đổi sang {person}."],
  roleChangeNew:["Another patient — clear their details","换一位患者，清空原有资料","Otro paciente — borrar los datos anteriores","مريض آخر — امسح المعلومات السابقة","Autre patient — effacer les informations précédentes","Người bệnh khác — xóa thông tin cũ"],
  roleChangeKeep:["Same patient — correct who this card is for","仍是同一位患者，仅更正所属人","Mismo paciente — corregir para quién es la tarjeta","المريض نفسه — صحّح لمن هذه البطاقة","Même patient — corriger le destinataire de la carte","Vẫn là người bệnh này — sửa thẻ dành cho ai"],
  roleChangeCancel:["Keep the current card","保留当前卡片","Conservar la tarjeta actual","احتفظ بالبطاقة الحالية","Garder la carte actuelle","Giữ thẻ hiện tại"],
  clearTemperature:["Remove saved temperature","删除已记体温","Quitar la temperatura guardada","حذف درجة الحرارة المحفوظة","Effacer la température enregistrée","Xóa nhiệt độ đã lưu"],
  clearAppointment:["Remove saved visit date","删除已记复诊时间","Quitar la cita guardada","حذف موعد الزيارة المحفوظ","Effacer le rendez-vous enregistré","Xóa lịch tái khám đã lưu"],
  selectSymptoms:["Select all that apply. Tap again to remove.","症状可以多选，再点一次取消。","Elija todos los síntomas. Toque de nuevo para quitar.","اختر كل الأعراض. اضغط مرة أخرى للإلغاء.","Sélectionnez les symptômes. Retouchez pour retirer.","Chọn nhiều triệu chứng. Chạm lại để bỏ."],
  ageUnit:["Age unit","年龄单位","Unidad de edad","وحدة العمر","Unité d’âge","Đơn vị tuổi"],
  ageMonths:["months","个月","meses","أشهر","mois","tháng"],
  ageYears:["years","岁","años","سنوات","ans","tuổi"],
  ageMonth:["month","个月","mes","شهر","mois","tháng"],
  ageYear:["year","岁","año","سنة","an","tuổi"],
  faintLabel:["fainting","曾晕倒","desmayo","إغماء","perte de connaissance","đã ngất"],
  sightLabel:["vision changes","视力变化","cambio de visión","تغيّر الرؤية","changement de vision","thay đổi thị lực"],
  urineLabel:["painful urination","小便时痛","dolor al orinar","ألم عند التبول","douleur en urinant","đau khi đi tiểu"],
  nauseaLabel:["nausea / vomiting","恶心或呕吐","náuseas","غثيان أو قيء","nausées","buồn nôn"],
  patientWords:["Patient’s words","患者原话","Palabras del paciente","كلام المريض","Paroles du patient","Lời người bệnh"],
  urgentPatient:["Urgent help needed","患者紧急求助","Se necesita ayuda urgente","مساعدة عاجلة","Aide urgente","Cần trợ giúp khẩn cấp"],
  patientBreath:["Unable to breathe","无法呼吸","No puede respirar","لا يستطيع التنفس","Impossible de respirer","Không thở được"],
  patientFaint:["About to faint","快要晕倒","A punto de desmayarse","على وشك الإغماء","Sur le point de s’évanouir","Sắp ngất"],
  patientPregnancy:["Pregnant and in pain","怀孕且有疼痛","Embarazo con dolor","حمل مع ألم","Grossesse avec douleur","Đang mang thai và bị đau"],
  patientStroke:["Possible stroke. Face drooping, weak arm, trouble speaking","可能中风，嘴歪、手臂无力、说话困难","Posible derrame cerebral. Cara caída, brazo débil, dificultad para hablar","سكتة محتملة. تدلي الوجه وضعف الذراع وصعوبة الكلام","Peut-être un accident au cerveau. Visage affaissé, bras faible, difficulté à parler","Có thể đột quỵ. Méo mặt, yếu tay, khó nói"],
  patientSeizure:["Seizure in progress","正在抽搐","Convulsión en curso","تشنج الآن","Convulsions en cours","Đang co giật"],
  patientRisk:["Risk of self-harm. Please help now","有自伤风险，请立即帮助","Riesgo de autolesión. Ayuda urgente","خطر إيذاء النفس. ساعدوا فورًا","Risque d’automutilation. Aide urgente","Có nguy cơ tự gây hại. Xin giúp ngay"]
});
localize({
  updateReady:["New version ready next time. Your card stays.","新版本已准备好，下次打开时生效。您的卡片不会丢。","Hay una versión nueva. Se cargará la próxima vez. Su tarjeta se queda.","توجد نسخة جديدة. ستعمل عند الفتح التالي. بطاقتك باقية.","Une nouvelle version est prête. Elle se chargera à la prochaine ouverture. Votre carte reste.","Có bản mới. Lần mở sau sẽ dùng bản mới. Thẻ của bạn vẫn còn."],
  importConfirm:["Replace the details on this phone with this file?","用这个文件里的信息替换这台手机上的信息吗？","¿Reemplazar los datos de este teléfono con este archivo?","هل تريد استبدال بيانات هذا الهاتف بهذا الملف؟","Remplacer les infos de ce téléphone par ce fichier ?","Thay thông tin trên máy này bằng tệp này?"],
  langPackConfirm:["Add this language? Nobody has checked its words yet: ","添加这个语言吗？还没有人检查过它的文字：","¿Añadir este idioma? Nadie ha revisado sus palabras: ","إضافة هذه اللغة؟ لم يراجع أحد كلماتها بعد: ","Ajouter cette langue ? Personne n’a vérifié ses mots : ","Thêm ngôn ngữ này? Chưa ai kiểm tra chữ của nó: "],
  langPackShared:["On a shared device, a helper must add languages outside shared mode.","共享设备上，添加语言请先退出共享模式，由帮忙的人操作。","En un aparato compartido, añada idiomas fuera del modo compartido.","في الجهاز المشترك، أضف اللغات خارج الوضع المشترك.","Sur un appareil partagé, ajoutez les langues hors mode partagé.","Trên máy dùng chung, hãy thêm ngôn ngữ ngoài chế độ dùng chung."]
});
/* Extra answer choices (kept in every language for key parity). */
var EXTRA_CHOICES = {
  en:{arm:"To my arm",jaw:"To my jaw",other_med:"Another medicine — I will show it"},
  zh:{arm:"到手臂",jaw:"到下巴",other_med:"其他药——我给您看"},
  es:{arm:"Al brazo",jaw:"A la mandíbula",other_med:"Otra medicina — se la muestro"},
  ar:{arm:"إلى ذراعي",jaw:"إلى فكي",other_med:"دواء آخر — سأريك إياه"},
  fr:{arm:"Vers mon bras",jaw:"Vers ma mâchoire",other_med:"Un autre médicament — je vous le montre"},
  vi:{arm:"Lan xuống tay",jaw:"Lan lên hàm",other_med:"Thuốc khác — tôi sẽ đưa xem"}
};
Object.keys(EXTRA_CHOICES).forEach(function (lang) {
  Object.assign(STR[lang].choices, EXTRA_CHOICES[lang]);
  STR[lang].answers.need_help = {en:"I cannot do that. I need help.",zh:"我做不到，我需要帮助。",es:"No puedo hacerlo. Necesito ayuda.",ar:"لا أستطيع فعل ذلك. أحتاج مساعدة.",fr:"Je ne peux pas le faire. J’ai besoin d’aide.",vi:"Tôi không làm được. Tôi cần giúp đỡ."}[lang];
});
/* Full-sentence overrides where "I have {symptom}" is ungrammatical. */
var SYMPTOM_SENTENCES = {
  en:{dizziness:"I feel dizzy.",swelling:"I have swelling.",vision_change:"My eyesight has changed.",weakness_numbness:"I feel weak or numb.",nausea:"I feel sick and may vomit.",urination_pain:"It hurts when I pee."},
  zh:{nausea:"我恶心，想吐。",swelling:"我有肿胀。",vision_change:"我眼睛看不清了。",weakness_numbness:"我没力气，或者发麻。",dizziness:"我头晕。"},
  es:{weakness_numbness:"Me siento con debilidad o entumecimiento.",vision_change:"Veo peor que antes.",fainted:"Me desmayé."},
  ar:{nausea:"أشعر بالغثيان وقد أتقيأ.",vision_change:"تغيّر نظري."},
  fr:{swelling:"J’ai un gonflement.",weakness_numbness:"Je me sens faible ou engourdi.",vision_change:"Je vois moins bien qu’avant.",fainted:"Je me suis évanoui."},
  vi:{vision_change:"Mắt tôi nhìn kém hơn trước.",fainted:"Tôi đã ngất."}
};
localize({
  needsClarification:["Needs clarification","需要解释","Necesita aclaración","يحتاج إلى توضيح","À clarifier","Cần giải thích"],
  questionAwaiting:["Awaiting answer","待回答","Sin respuesta","بانتظار الإجابة","En attente","Chờ trả lời"],
  questionAnswered:["Answer recorded","已记录回答","Respuesta registrada","سُجّلت الإجابة","Réponse enregistrée","Đã ghi câu trả lời"],
  askAgain:["Ask again","重新提问","Volver a preguntar","اسأل مجددًا","Reposer la question","Hỏi lại"],
  answerAgain:["Answer again","重新回答","Responder de nuevo","أجب مجددًا","Répondre à nouveau","Trả lời lại"],
  clarifyHint:["Help with this question, then let the patient answer again.","请先帮助理解这个问题，再让患者重新回答。","Aclare esta pregunta y deje que el paciente responda de nuevo.","وضّح هذا السؤال ثم دع المريض يجيب مجددًا.","Clarifiez cette question, puis laissez le patient répondre à nouveau.","Giải thích câu hỏi này rồi để người bệnh trả lời lại."],
  questionsOptional:["Choose the questions needed for this conversation.","按本次沟通需要选择问题。","Elija las preguntas necesarias para esta conversación.","اختر الأسئلة اللازمة لهذه المحادثة.","Choisissez les questions utiles à cet échange.","Chọn những câu cần hỏi trong lần trao đổi này."],
  questionFilterAll:["All questions","全部问题","Todas las preguntas","كل الأسئلة","Toutes les questions","Tất cả câu hỏi"],
  questionFilterLabel:["Filter questions","筛选问题","Filtrar preguntas","تصفية الأسئلة","Filtrer les questions","Lọc câu hỏi"],
  questionFilterAttention:["Awaiting answer or clarification","待回答或需解释","Pendientes de respuesta o aclaración","بانتظار إجابة أو توضيح","À répondre ou clarifier","Chờ trả lời hoặc giải thích"],
  filterEmpty:["No questions match this view.","当前分类没有问题。","No hay preguntas en esta vista.","لا توجد أسئلة في هذا العرض.","Aucune question dans cette vue.","Không có câu hỏi trong mục này."],
  allergyOther:["Other allergy — I will show it","其他过敏，我给您看","Otra alergia, se la muestro","حساسية أخرى، سأريك إياها","Autre allergie, je vous la montre","Dị ứng khác, tôi sẽ đưa xem"],
  allergyOriginal:["Allergy or medicine name, as written","过敏物或药名原文","Nombre original del alérgeno o medicamento","اسم المادة أو الدواء كما هو مكتوب","Nom original de l’allergène ou du médicament","Tên chất gây dị ứng hoặc thuốc, theo bản gốc"],
  originalHint:["Type the original name, or show it to staff to record.","输入名称原文，或把药名、药盒给医护看后请其记录。","Escriba el nombre original o muéstreselo al personal para que lo anote.","اكتب الاسم كما هو أو أره للطاقم ليسجله.","Saisissez le nom original ou montrez-le au personnel pour qu’il le note.","Nhập tên gốc hoặc đưa cho nhân viên y tế xem để ghi lại."],
  saveOriginal:["Save original name","保存名称原文","Guardar nombre original","حفظ الاسم الأصلي","Enregistrer le nom original","Lưu tên gốc"],
  originalRequired:["Enter the name before saving.","请填写名称后再保存。","Escriba el nombre antes de guardar.","أدخل الاسم قبل الحفظ.","Saisissez le nom avant d’enregistrer.","Nhập tên trước khi lưu."],
  painEndpoints:["0: no pain · 10: worst pain imaginable","0：不痛 · 10：能想象到的最严重疼痛","0: sin dolor · 10: peor dolor imaginable","0: لا ألم · 10: أسوأ ألم يمكن تصوره","0 : aucune douleur · 10 : pire douleur imaginable","0: không đau · 10: đau nhất có thể tưởng tượng"],
  childAgeInvalid:["Age: enter a whole number from 0 to {max} {unit}.","年龄：请填写 0 至 {max} 的整数，单位为{unit}。","Edad: introduzca un número entero de 0 a {max} {unit}.","العمر: أدخل عددًا صحيحًا من 0 إلى {max} {unit}.","Âge : saisissez un nombre entier de 0 à {max} {unit}.","Tuổi: nhập số nguyên từ 0 đến {max} {unit}."],
  childWeightInvalid:["Weight: enter a valid number in {unit}, up to {max}.","体重：请填写有效数字，单位为 {unit}，最大为 {max}。","Peso: introduzca un número válido en {unit}, hasta {max}.","الوزن: أدخل رقمًا صالحًا بوحدة {unit} لا يتجاوز {max}.","Poids : saisissez un nombre valide en {unit}, au maximum {max}.","Cân nặng: nhập số hợp lệ theo {unit}, tối đa {max}."]
});
function symptomSentence(lang, key) {
  var s = STR[lang], end = lang === "zh" ? "。" : ".";
  if (SYMPTOM_SENTENCES[lang] && SYMPTOM_SENTENCES[lang][key]) return SYMPTOM_SENTENCES[lang][key];
  if (key === "fainted") return s.symptoms.fainted + end;
  return fill(s.symptomSentence, { symptom: s.symptoms[key] });
}
var pendingRoleChange = null;
function hasPatientDetails() {
  var snap = snapshotState();
  snap.who = null;
  if (hasCardSelections(snap)) return true;
  if (typeof document === "undefined") return false;
  return ["typed-input", "interpreter-phone", "address-input", "appointment-input", "temperature-input"]
    .some(function (id) { var el = $(id); return !!(el && el.value.trim()); });
}
function applyCardRole(role, newPatient) {
  pendingRoleChange = null;
  if (newPatient) wipePatientData({ keepPatientLang: true, keepPrefs: true, keepFavorites: true });
  else {
    // These confirmations describe the speaker and must be collected again.
    state.teachBack = {}; state.teachBackAt = ""; state.consent = null;
    if (state.showKind === "teachback") { state.showKind = ""; state.showText = ""; }
    if (state.scenario === "no_consent" || state.scenario === "consent_interpreter") state.scenario = null;
    if (typeof document !== "undefined") {
      stopSpeech(); showSpeechStatus("");
      var status = $("journey-status"); if (status) status.textContent = "";
    }
  }
  state.who = role === "me" ? null : role;
  if (newPatient && typeof document !== "undefined") suppressRecentOnce = false;
}
function requestCardRole(role) {
  if ((state.who || "me") === role) { pendingRoleChange = null; return; }
  if (hasPatientDetails()) pendingRoleChange = role;
  else applyCardRole(role, false);
}
function renderRoleChange() {
  var chips = $("who-chips"); if (!chips) return;
  var review = $("role-change-review");
  if (!review) return;
  var choices = [["role-change-new", "roleChangeNew"], ["role-change-keep", "roleChangeKeep"],
    ["role-change-cancel", "roleChangeCancel"]];
  if (!review.hasAttribute("data-bound")) {
    review.setAttribute("data-bound", "true");
    choices.forEach(function (choice) {
      var b = $(choice[0]);
      b.addEventListener("click", function () {
        var role = pendingRoleChange;
        if (!role) return;
        if (choice[0] === "role-change-cancel") pendingRoleChange = null;
        else applyCardRole(role, choice[0] === "role-change-new");
        renderAll();
        var selected = $("who-chips").querySelector('[aria-pressed="true"]'); if (selected) selected.focus();
      });
    });
  }
  review.hidden = !pendingRoleChange;
  if (!pendingRoleChange) return;
  var p = STR[state.patientLang];
  $("role-change-title").textContent = p.roleChangeTitle;
  $("role-change-hint").textContent = fill(p.roleChangeHint, { person: p.whoLabels[pendingRoleChange] });
  choices.forEach(function (choice) {
    $(choice[0]).textContent = p[choice[1]];
  });
  setLangDir(review, state.patientLang);
}
function normalizeDigits(value) {
  return String(value == null ? "" : value).replace(/[٠-٩۰-۹０-９]/g,function(ch){
    var code=ch.charCodeAt(0);return String(code-(code>=0xff10?0xff10:code>=0x6f0?0x6f0:0x660));
  });
}
function childAgeValue(value,unit) {
  var n=normalizeDigits(value).trim();
  return /^(months|years)$/.test(unit) && /^\d{1,3}$/.test(n) && +n<=(unit==="months"?240:120) ? String(+n)+" "+unit : "";
}
function ageParts(value) {
  var m = /^(\d{1,3})\s*(months?|mos?|个月|月|mes(?:es)?|أشهر|شهر|mois|tháng|years?|yrs?|岁|años?|سنوات|سنة|ans?|tuổi)?$/i.exec(normalizeDigits(value).trim());
  if (!m) return null;
  return { n: m[1], unit: !m[2] ? "" : /^(months?|mos?|个月|月|mes(?:es)?|أشهر|شهر|mois|tháng)$/i.test(m[2]) ? "months" : "years" };
}
function ageInput(prefix) {
  return childAgeValue($(prefix + "age").value,$(prefix + "age-unit").value);
}
function childText(lang, age, weight) {
  var s = STR[lang], a = ageParts(age);
  if (a && a.unit) age = a.n + (lang === "zh" ? "" : " ") +
    (a.unit === "months" ? (+a.n === 1 ? s.ageMonth : s.ageMonths) : (+a.n === 1 ? s.ageYear : s.ageYears));
  if (age && weight) return fill(s.childSentence, { age: age, weight: weight });
  return s.sumChild + " · " + (age || weight + " kg");
}
function symptomLines(lang) {
  var s = STR[lang], end = lang === "zh" ? "。" : ".";
  var labels = { fainted: s.faintLabel, vision_change: s.sightLabel, urination_pain: s.urineLabel, nausea: s.nauseaLabel };
  return symptomKeys().map(function (k) {
    if (forAnother()) return s.sumComplaint + " · " + (labels[k] || s.symptoms[k]) + end;
    return symptomSentence(lang, k);
  });
}
function emergencyPhrase(lang, key, who) {
  var s = STR[lang];
  return who && who !== "me" ? ({help_now:s.urgentPatient, cant_breathe:s.patientBreath, faint:s.patientFaint,
    pregnant_pain:s.patientPregnancy, stroke_signs:s.patientStroke, seizure_now:s.patientSeizure,
    suicidal_help:s.patientRisk})[key] || s.emergency[key] : s.emergency[key];
}
function emergencyLine(lang) {
  return emergencyPhrase(lang, state.emergency, state.who);
}
function notesText(lang, notesOverride) {
  var s = STR[lang];
  if (state.sharedCard) return { notes: "", hasWarning: false };
  var allergyPicks = notesOverride && notesOverride.allergyPicks ? notesOverride.allergyPicks : state.allergyPicks;
  var medPicks = notesOverride && notesOverride.medPicks ? notesOverride.medPicks : state.medPicks;
  var allergyFree = (notesOverride ? notesOverride.allergies || "" : state.allergyText || "").trim();
  var medFree = (notesOverride ? notesOverride.medications || "" : state.medText || "").trim();
  var allergyParts = selectedLabels(s.allergyOptions, allergyPicks, lang);
  if (allergyFree) allergyParts.push(allergyFree);
  var medParts = selectedLabels(s.medOptions, medPicks, lang);
  if (medFree) medParts.push(medFree);
  if(questionAnswerSelected("meds","choice:other_med"))medParts.push(s.choices.other_med);
  var conditionPicks = notesOverride && notesOverride.conditionPicks ? notesOverride.conditionPicks : state.conditionPicks;
  var conditionParts = selectedLabels(s.conditions, conditionPicks, lang);
  var notes = [];
  if (forAnother()) {
    if (allergyParts.length) notes.push("⚠ " + s.sumAllergies + " · " + listJoin(allergyParts, lang));
    else if (state.allergyStatus) notes.push(s.sumAllergies + " · " + (state.allergyStatus === "none" ? s.noAllergiesChip : s.dontKnowChip));
    if (medParts.length) notes.push(s.sumMeds + " · " + listJoin(medParts, lang));
    else if (state.medStatus) notes.push(s.sumMeds + " · " + (state.medStatus === "none" ? s.noMedsChip : s.dontKnowChip));
    if (conditionParts.length) notes.push(s.sumConditions + " · " + listJoin(conditionParts, lang));
    if (state.bloodType) notes.push(s.sumBlood + " · " + state.bloodType);
    return { notes: notes.join("\n"), hasWarning: !!allergyParts.length };
  }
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
localize({
  bodyView:["View of the body","人体视角","Vista del cuerpo","منظر الجسم","Vue du corps","Góc nhìn cơ thể"],
  bodyFront:["Front","正面","Frente","الأمام","Face","Phía trước"],
  bodyBack:["Back","背面","Espalda","الخلف","Dos","Phía sau"],
  bodySide:["Which side?","哪一侧？","¿Qué lado?","أي جانب؟","Quel côté ?","Bên nào?"],
  bodyLeft:["Patient’s left","患者左侧","Izquierda del paciente","يسار المريض","Gauche du patient","Bên trái của người bệnh"],
  bodyRight:["Patient’s right","患者右侧","Derecha del paciente","يمين المريض","Droite du patient","Bên phải của người bệnh"],
  bodyBoth:["Both sides","双侧","Ambos lados","الجانبان","Les deux côtés","Cả hai bên"],
  bodyUnsure:["Side unsure","不确定哪侧","Lado incierto","الجانب غير معروف","Côté incertain","Chưa rõ bên nào"],
  bodySideHint:["Choose the patient’s own left or right.","左右以患者自身为准。","Elija la izquierda o derecha del paciente.","اختر اليسار أو اليمين بالنسبة للمريض.","Choisissez la gauche ou la droite du patient.","Chọn bên trái hoặc phải của chính người bệnh."]
});
localize({
  sharedNotSaved:["Shared device. This card is not saved.","共享设备，本次卡片不会保存。","Dispositivo compartido. Esta tarjeta no se guarda.","جهاز مشترك. لا تُحفظ هذه البطاقة.","Appareil partagé. Cette carte n’est pas gardée.","Máy dùng chung. Thẻ này không được lưu."],
  clinicSetupLink:["Copy clinic setup link","复制诊所设置链接","Copiar enlace de configuración","نسخ رابط إعداد العيادة","Copier le lien de réglage","Sao chép liên kết cài đặt phòng khám"],
  kioskHint:["Shared mode clears cards after 3 idle minutes. Device settings stay.","共享模式不保存卡片，3 分钟无操作自动清空。保留设备设置。","El modo compartido borra la tarjeta tras 3 minutos sin uso. Conserva los ajustes.","يمسح الوضع المشترك البطاقة بعد 3 دقائق دون استخدام. تبقى الإعدادات.","Le mode partagé efface la carte après 3 minutes sans activité. Les réglages restent.","Chế độ dùng chung xóa thẻ sau 3 phút không dùng. Giữ cài đặt thiết bị."],
  kioskLinked:["This link opens shared mode. Close this tab to leave.","此链接以共享模式打开。关闭此标签页即可退出。","Este enlace abre el modo compartido. Cierre la pestaña para salir.","يفتح هذا الرابط الوضع المشترك. أغلق علامة التبويب للخروج.","Ce lien ouvre le mode partagé. Fermez cet onglet pour quitter.","Liên kết này mở chế độ dùng chung. Đóng thẻ trình duyệt để thoát."],
  staffTrust:["Prepared phrases. Professional language review is pending.","预设语句，尚待专业语言审校。","Frases preparadas. Revisión profesional pendiente.","عبارات معدّة مسبقًا. المراجعة اللغوية المتخصصة لم تكتمل.","Phrases préparées. Révision linguistique professionnelle en attente.","Câu soạn sẵn. Chưa được chuyên gia ngôn ngữ duyệt."],
  trustLine:["Free. No sign-up. You choose what to share.","免费，无需注册。分享内容由您决定。","Gratis. Sin registro. Usted elige qué compartir.","مجاني. دون تسجيل. أنت تختار ما تشاركه.","Gratuit. Sans inscription. Vous choisissez quoi partager.","Miễn phí. Không cần đăng ký. Bạn chọn nội dung chia sẻ."],
  tagline:["Show the doctor or nurse what you need.","把您的需要给医生或护士看。","Muestre al médico o a la enfermera lo que necesita.","أرِ الطبيب أو الممرضة ما تحتاجه.","Montrez au médecin ou à l’infirmière ce qu’il vous faut.","Cho bác sĩ hoặc y tá xem bạn cần gì."],
  footer:["Before using the app without internet, check Settings for text and voice.","离线使用前，请在设置中检查文字和语音是否可用。","Antes de desconectarte, comprueba en Ajustes si el texto y el audio están disponibles.","قبل انقطاع الإنترنت، تحقّق في الإعدادات من توفر النص والصوت.","Avant de passer hors ligne, vérifiez la disponibilité du texte et du son dans les réglages.","Trước khi ngắt mạng, hãy kiểm tra xem văn bản và âm thanh có sẵn trong Cài đặt không."],
  clinicAsk:["Staff, choose a question. Private questions stay silent until the patient taps play.","医护请选择问题。隐私问题由患者主动播放。","Personal, toque una pregunta. Solo el paciente puede iniciar el audio de las preguntas privadas.","للطاقم، اختر سؤالًا. لا تُسمع الأسئلة الخاصة حتى يضغط المريض تشغيل.","Personnel, choisissez une question. Les questions privées restent muettes jusqu’au choix du patient.","Nhân viên chọn câu hỏi. Câu hỏi riêng tư chỉ phát khi người bệnh bấm nghe."],
  notesPrivacy:["Notes stay here unless shared. Only local voices read them aloud.","备注留在此浏览器，分享由您决定。仅用本机语音朗读备注。","Las notas quedan aquí si no las comparte. Solo se leen con voz local.","تبقى الملاحظات هنا ما لم تشاركها. تُقرأ بصوت الجهاز المحلي فقط.","Vos notes restent ici sauf si vous les partagez. Lecture par voix locale uniquement.","Ghi chú ở đây trừ khi bạn chia sẻ. Chỉ dùng giọng đọc trên máy."]
});
function sideLabel(s,key) { return s["body" + key.charAt(0).toUpperCase() + key.slice(1)]; }
function areaText(lang) {
  var s = STR[lang], text = s.areas[state.area] || "";
  return text && state.bodySide ? text + " · " + sideLabel(s,state.bodySide) : text;
}
function selectBodyArea(area, side) {
  forgetAnswers(["where", "point_hurt"]);
  var same = state.area === area && (!side || state.bodySide === side);
  state.area = same ? null : area;
  state.bodySide = same ? null : (side || null);
  if (area === "back") state.bodyView = "back";
  else if (area === "chest" || area === "abdomen") state.bodyView = "front";
}
function renderBodyControls() {
  var p = STR[state.patientLang];
  function choices(id, keys, value, select) {
    var wrap = $(id); if (!wrap) return;
    wrap.innerHTML = "";
    keys.forEach(function (key) {
      var pain = typeof key === "number";
      var b = makeChip(pain ? String(key) : sideLabel(p,key), key === value, function () { select(key); renderAll(); }, pain ? "pain-btn" : "", id + "-" + key);
      if (pain) b.setAttribute("aria-label",p.painLevel+" "+key+"/10");
      if (id === "body-side") b.disabled = !state.area;
      wrap.appendChild(b);
    });
  }
  choices("body-view", ["front","back"], state.bodyView, function(k){state.bodyView=k;});
  choices("body-side", ["left","right","both","unsure"], state.bodySide, function(k){state.bodySide=state.bodySide===k?null:k;});
  choices("patient-pain-buttons", [0,1,2,3,4,5,6,7,8,9,10], state.pain, function(k){
    forgetAnswers(["pain_score"]); state.pain=k; $("pain").value=k;
  });
}
function complaintText(lang) {
  var s = STR[lang];
  if (state.emergency) return emergencyLine(lang);
  if (state.scenario) return s.scenarioPhrases[state.scenario];
  return symptomLines(lang).join(" ") || null;
}
function buildMessage(lang, notesOverride) {
  var s = STR[lang];
  var main;
  if (state.showKind === "handover") main = handoverText(lang, notesOverride);
  else if (state.showKind === "teachback") main = teachBackText(lang) || s.noSymptom;
  else if (state.emergency) main = emergencyLine(lang);
  else if (state.interpreterRequest)
    main = fill(s.interpreterPhrase, { language: s.langNames[state.patientLang] || state.patientLang });
  else if (state.showText) main = state.showText;
  else if (state.redFlag && !state.symptom && !state.scenario && !state.answer) main = s.redFlagPhrase;
  else if (state.number) main = state.number;
  else if (state.showKind === "temperature" && state.temperature) main = state.temperature;
  else if (state.showKind === "appointment" && state.appointment) main = formatAppointment(state.appointment, lang);
  else if (complaintText(lang)) main = complaintText(lang);
  else if (state.answer) main = s.answers[state.answer];
  else if (state.trend) main = s.answers[state.trend];
  else if (state.temperature) main = state.temperature;
  else if (state.appointment) main = formatAppointment(state.appointment, lang);
  else main = s.noSymptom;
  if (state.showKind === "handover") {
    var hnt = notesText(lang, notesOverride);
    // speakParts: segments spoken one by one. Joining main/detail/notes
    // into one flat string glued phrases without terminal punctuation
    // onto the next sentence ("I don't know I need help."), so no
    // built-in clip matched and playback fell back to device TTS.
    var hparts = [forAnother() ? s.whoPhrases[state.who] : s.handoverSentence].concat(hnt.notes ? hnt.notes.split("\n") : []);
    return { main: main, detail: "", notes: "", hasWarning: hnt.hasWarning,
      speakParts: hparts, speakPartsShort: hparts };
  }
  var baseMain = main;
  var proxy = forAnother(), who = proxy ? s.whoPhrases[state.who] : "";
  var primary = main === complaintText(lang) && !state.emergency && !state.scenario ? symptomLines(lang) : [main];
  if (proxy) {
    if (main === s.noSymptom) primary = [];
    else if (state.scenario) primary = [s.familyWords, main];
    primary.unshift(who);
    main = primary.join(" ");
  }
  if (state.emergency) {
    var urgentNotes = notesText(lang, notesOverride);
    var urgentParts = primary.concat(urgentNotes.notes ? urgentNotes.notes.split("\n") : []);
    return { main: main, detail: "", notes: urgentNotes.notes, hasWarning: urgentNotes.hasWarning,
      speakParts: urgentParts, speakPartsShort: urgentParts };
  }
  var details = [];
  if (state.showKind === "typed") details.push(s.typedDetail);
  if (state.showKind === "address") details.push(s.addressDetail);
  if (state.showKind === "spell") details.push(s.spellDetail);
  if (state.redFlag && main !== s.redFlagPhrase) details.push(s.redFlagPhrase);
  if (state.answer && baseMain !== s.answers[state.answer])
    details.push(fill(s.capturedAnswer, { answer: s.answers[state.answer] }));
  if (state.trend && state.answer !== state.trend && baseMain !== s.answers[state.trend])
    details.push(s.answers[state.trend]);

  if (state.showKind !== "teachback" && state.temperature && baseMain !== state.temperature)
    details.push(proxy ? s.sumTemp + " · " + state.temperature : fill(s.tempSentence, { n: state.temperature }));
  if (state.showKind !== "teachback" && state.appointment && baseMain !== formatAppointment(state.appointment, lang))
    details.push(fill(s.appointmentSentence, { when: formatAppointment(state.appointment, lang) }));
  if (state.number && main !== state.number)
    details.push(fill(s.numberSentence, { n: state.number }));
  if (state.area && s.areas[state.area]) details.push(proxy || state.bodySide ? s.sumArea + " · " + areaText(lang) : fill(s.areaSentence, { area: areaText(lang) }));
  if (state.duration && s.durations[state.duration])
    details.push(fill(s.durationSentence, { duration: s.durations[state.duration] }));
  if (state.pain != null) details.push(proxy ? s.sumPain + " · " + state.pain + "/10" : fill(s.painSentence, { n: state.pain }));
  if (state.painQuality && s.painQuality[state.painQuality])
    details.push(fill(s.painQualitySentence, { quality: s.painQuality[state.painQuality] }));
  if (state.childAge || state.childWeight)
    details.push(childText(lang, state.childAge, state.childWeight));
  var needKeys = Object.keys(state.needs).filter(function (k) { return state.needs[k] && s.needs[k]; });
  if (needKeys.length)
    details.push(fill(proxy ? s.sumNeeds + " · {needs}" : s.needSentence, { needs: listJoin(needKeys.map(function (k) { return s.needs[k]; }), lang) }));
  if (!(state.answer === "yes" || state.answer === "no") && state.showKind !== "teachback")
    if(state.patientLang!==state.clinicLang)details.push(s.help);
  var nt = notesText(lang, notesOverride);
  var noteLines = nt.notes ? nt.notes.split("\n") : [];
  return { main: main, detail: details.join(" "), notes: nt.notes, hasWarning: nt.hasWarning,
    speakParts: primary.concat(details, noteLines),
    speakPartsShort: primary.concat(details, noteLines) };
}


/* --- Safe storage: private mode / quota errors never break the app --- */
var PATIENT_STORAGE_KEYS = ["bridgewords.allergies", "bridgewords.medications", "bridgewords.allergyPicks", "bridgewords.medPicks", "bridgewords.conditionPicks", "bridgewords.recent", "bridgewords.favorites", "bridgewords.recentQuestions", "bridgewords.interpreterPhone", "bridgewords.address", "bridgewords.emergencyCountry"];
var kioskFromLink = false;
// A clinic link runs in its own tab. Never change the owner's saved settings.
var linkPreferences = Object.create(null);
var PATIENT_SESSION_KEY = "bridgewords.patientEpoch";
function readPatientEpoch() {
  try { return localStorage.getItem(PATIENT_SESSION_KEY) || ""; } catch (e) { return ""; }
}
var patientEpoch = readPatientEpoch();
// After a clear, blank tabs must not overwrite a new card started in a different tab.
var awaitingPatientCard = false;
function patientSessionCurrent() { return kioskFromLink || readPatientEpoch() === patientEpoch; }
function publishPatientClear() {
  if (kioskFromLink) return;
  patientEpoch = Date.now().toString(36) + "-" + Math.random().toString(36).slice(2);
  try { localStorage.setItem(PATIENT_SESSION_KEY, patientEpoch); } catch (e) { patientEpoch = readPatientEpoch(); }
}
var clearKioskTimers = null;
function syncPatientSession(rendering, enteredKiosk) {
  if (!enteredKiosk && patientSessionCurrent()) return true;
  patientEpoch = readPatientEpoch();
  // An idle deadline belongs to the old patient, even if its tab was suspended.
  if (clearKioskTimers) clearKioskTimers();
  wipePatientData({ keepPatientLang:true, keepPrefs:true, remote:true });
  if (typeof document !== "undefined") {
    if (!$('staff-overlay').hidden) hideStaff(true);
    hidePrivacy();
    // A file import or a partial update can reach this check before the storage event.
    if (!rendering) renderAll();
  }
  return false;
}
function patientStorageKey(key) { return PATIENT_STORAGE_KEYS.indexOf(key) >= 0; }
function clearPatientStorage() { PATIENT_STORAGE_KEYS.forEach(function (key) { storage.remove(key); }); }
var storage = {
  get: function (key) {
    if (state.kiosk && patientStorageKey(key)) return null;
    if (kioskFromLink && key in linkPreferences) return linkPreferences[key];
    try { return localStorage.getItem(key); } catch (e) { return null; }
  },
  set: function (key, value) {
    if (state.kiosk && patientStorageKey(key)) return false;
    if (patientStorageKey(key) && !patientSessionCurrent()) return false;
    if (kioskFromLink) { linkPreferences[key] = String(value); return true; }
    try { localStorage.setItem(key, value); return true; } catch (e) { return false; }
  },
  remove: function (key) {
    if (kioskFromLink) { linkPreferences[key] = null; return; }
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
    symptom: state.symptom, otherSymptoms: state.otherSymptoms.slice(), area: state.area, bodySide: state.bodySide, bodyView: state.bodyView, pain: state.pain,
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
    askedQuestions: askedQuestionKeys(state.askedQuestions, state.qaLog),
    questionHelp: validQuestionHelp(state.questionHelp),
    childAge: state.childAge, childWeight: state.childWeight, bloodType: state.bloodType,
    teachBack: Object.keys(state.teachBack).filter(function (k) { return state.teachBack[k]; }),
    allergyStatus: state.allergyStatus, medStatus: state.medStatus,
    consent: state.consent, teachBackAt: state.teachBackAt,
    pregnantAnswer: state.pregnantAnswer,
    allergyText: state.sharedCard ? "" : (state.allergyText || ""),
    medText: state.sharedCard ? "" : (state.medText || ""),
    qaLog: (state.qaLog || []).slice(-128).map(function (e) {
      return { q: e.q, a: e.a, t: e.t || "", preexisting: !!e.preexisting };
    }),
    capturedAnswer: state.capturedAnswer, capturedQuestion: state.capturedQuestion,
    trend: state.trend
  };
}
function validAppointment(value) {
  var m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::00)?$/.exec(String(value || ""));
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
  var raw = String(value || "").trim().replace(",", ".");
  if (!/^(?:\d+\.?\d*|\.\d+)$/.test(raw)) return "";
  var n = Number(raw);
  return n >= 0.05 && n <= 150 ? String(Math.round(n * 10) / 10) : "";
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
  return (forAnother() ? s.whoPhrases[state.who] : s.handoverSentence) + (nt.notes ? "\n" + nt.notes : "");
}
var CAREGIVER_TEACHBACK_COPY = {
  en:{template:"I understand the instructions for this patient: {items}. Thank you.",items:{medicine:"how to give this patient's medicine",warning:"danger signs that mean this patient should return",followup:"this patient's next visit",cost:"the cost"},summaryLabel:"Going home — caregiver confirmed"},
  zh:{template:"我听懂了对这位患者的说明：{items}。谢谢。",items:{medicine:"给这位患者用药的方法",warning:"需要让这位患者再次就医的危险信号",followup:"这位患者的复诊安排",cost:"费用"},summaryLabel:"回家 — 家属已确认"},
  es:{template:"Entiendo las indicaciones para la persona a mi cuidado: {items}. Gracias.",items:{medicine:"cómo darle los medicamentos a esta persona",warning:"las señales de peligro por las que debe volver",followup:"su próxima visita",cost:"el coste"},summaryLabel:"Ir a casa — acompañante confirmó"},
  ar:{template:"أفهم التعليمات الخاصة بهذا المريض: {items}. شكرًا.",items:{medicine:"كيفية إعطاء الدواء لهذا المريض",warning:"علامات الخطر التي تستدعي عودته للرعاية",followup:"موعد زيارته القادمة",cost:"التكلفة"},summaryLabel:"العودة للبيت — أكّد مقدّم الرعاية"},
  fr:{template:"Je comprends les consignes pour cette personne : {items}. Merci.",items:{medicine:"comment lui donner ses médicaments",warning:"les signes de danger qui nécessitent son retour",followup:"son prochain rendez-vous",cost:"le coût"},summaryLabel:"Retour à la maison — accompagnant a confirmé"},
  vi:{template:"Tôi đã hiểu hướng dẫn dành cho người bệnh này: {items}. Cảm ơn.",items:{medicine:"cách cho người bệnh này dùng thuốc",warning:"những dấu hiệu nguy hiểm cần đưa người bệnh này quay lại cơ sở y tế",followup:"lần tái khám của người bệnh này",cost:"chi phí"},summaryLabel:"Về nhà — người chăm sóc đã xác nhận"}
};
function teachBackText(lang) {
  var s = STR[lang], caregiver = forAnother() ? CAREGIVER_TEACHBACK_COPY[lang] : null;
  if (forAnother() && !caregiver) return "";
  var labels = caregiver ? caregiver.items : s.teachBackItems;
  var items = Object.keys(state.teachBack).filter(function (k) { return state.teachBack[k] && labels[k]; })
    .map(function (k) { return labels[k]; });
  return items.length ? fill(caregiver ? caregiver.template : s.teachBackConfirm, { items: listJoin(items, lang) }) : "";
}

/* --- Staff round: structured summary, Q&A log, shared-device reset --- */
var CLINICAL_COPY = {
  en: { allergyNotAsked:"Not asked yet — please ask about allergies", allergyUnknown:"Patient is unsure about allergies",
    medsNotAsked:"Not asked yet — please ask about medicines", medsUnknown:"Patient is unsure about medicines",
    conditionsLabel:"Diabetes or high blood pressure", conditionsNotAsked:"Not asked yet — please ask",
    conditionsUnknown:"Patient is unsure about diabetes or high blood pressure",
    conditionsNeither:"Patient says neither diabetes nor high blood pressure",
    conditionsUnclear:"Asked, but no clear answer recorded", selectAll:"Select all that apply. Tap again to remove.",
    pregnancyPossible:"⚠ Pregnancy may be possible — patient reports" },
  zh: { allergyNotAsked:"还没询问过敏史 — 请询问", allergyUnknown:"患者不确定是否有过敏",
    medsNotAsked:"还没询问用药情况 — 请询问", medsUnknown:"患者不确定自己正在用什么药",
    conditionsLabel:"糖尿病或高血压", conditionsNotAsked:"还没询问 — 请询问",
    conditionsUnknown:"患者不确定是否有糖尿病或高血压",
    conditionsNeither:"患者表示没有糖尿病或高血压",
    conditionsUnclear:"已询问，但还没有明确记录",
    selectAll:"可多选。再次点击可取消选择。", pregnancyPossible:"⚠ 患者表示可能怀孕（尚未确认）" },
  es: { allergyNotAsked:"Aún no se preguntó por alergias — pregunte, por favor", allergyUnknown:"El paciente no está seguro de sus alergias",
    medsNotAsked:"Aún no se preguntó por los medicamentos — pregunte, por favor", medsUnknown:"El paciente no está seguro de qué medicamentos toma",
    conditionsLabel:"Diabetes o presión arterial alta", conditionsNotAsked:"Aún no se preguntó — pregunte, por favor",
    conditionsUnknown:"El paciente no está seguro de tener diabetes o presión arterial alta",
    conditionsNeither:"El paciente dice que no tiene diabetes ni presión arterial alta",
    conditionsUnclear:"Se preguntó, pero no hay una respuesta clara registrada",
    selectAll:"Elija todas las opciones aplicables. Toque otra vez para quitar.", pregnancyPossible:"⚠ El paciente indica un posible embarazo sin confirmar" },
  ar: { allergyNotAsked:"لم يُسأل عن الحساسية بعد — يُرجى السؤال", allergyUnknown:"المريض غير متأكد من وجود حساسية",
    medsNotAsked:"لم يُسأل عن الأدوية بعد — يُرجى السؤال", medsUnknown:"المريض غير متأكد من الأدوية التي يتناولها",
    conditionsLabel:"السكري أو ارتفاع ضغط الدم", conditionsNotAsked:"لم يُسأل بعد — يُرجى السؤال",
    conditionsUnknown:"المريض غير متأكد من وجود السكري أو ارتفاع ضغط الدم",
    conditionsNeither:"يقول المريض إنه لا يعاني من السكري أو ارتفاع ضغط الدم",
    conditionsUnclear:"تم السؤال، لكن لم تُسجّل إجابة واضحة",
    selectAll:"اختر كل ما ينطبق. اضغط مرة أخرى لإلغاء الاختيار.", pregnancyPossible:"⚠ أفاد المريض باحتمال حمل غير مؤكد" },
  fr: { allergyNotAsked:"Allergies non demandées — veuillez demander", allergyUnknown:"Le patient ne connaît pas bien ses allergies",
    medsNotAsked:"Médicaments non demandés — veuillez demander", medsUnknown:"Le patient ne sait pas bien quels médicaments il prend",
    conditionsLabel:"Diabète ou hypertension", conditionsNotAsked:"Pas encore demandé — veuillez demander",
    conditionsUnknown:"Le patient ne sait pas s’il a du diabète ou de l’hypertension",
    conditionsNeither:"Le patient dit ne souffrir ni de diabète ni d’hypertension",
    conditionsUnclear:"Question posée, mais aucune réponse claire n’est enregistrée",
    selectAll:"Choisissez toutes les réponses applicables. Touchez de nouveau pour retirer.", pregnancyPossible:"⚠ Le patient indique qu’une grossesse est possible — non confirmée" },
  vi: { allergyNotAsked:"Chưa hỏi về dị ứng — xin hãy hỏi", allergyUnknown:"Bệnh nhân không chắc mình có dị ứng hay không",
    medsNotAsked:"Chưa hỏi về thuốc — xin hãy hỏi", medsUnknown:"Bệnh nhân không chắc mình đang dùng thuốc nào",
    conditionsLabel:"Tiểu đường hoặc huyết áp cao", conditionsNotAsked:"Chưa hỏi — xin hãy hỏi",
    conditionsUnknown:"Bệnh nhân không chắc mình có bị tiểu đường hoặc huyết áp cao không",
    conditionsNeither:"Bệnh nhân cho biết không bị tiểu đường hoặc huyết áp cao",
    conditionsUnclear:"Đã hỏi nhưng chưa ghi nhận được câu trả lời rõ ràng",
    selectAll:"Chọn tất cả mục phù hợp. Chạm lại để bỏ chọn.", pregnancyPossible:"⚠ Bệnh nhân cho biết có thể mang thai — chưa xác nhận" }
};
Object.keys(CLINICAL_COPY).forEach(function (lang) { Object.assign(STR[lang], CLINICAL_COPY[lang]); });
function clinicalCopy(lang) { return STR[lang] || STR.en; }
var MULTI_ANSWER_QUESTIONS = ["allergy", "meds", "diabetes_bp", "cough_rash_travel", "metal_q", "fall_risk"];
function latestQuestionAnswer(questionKey) {
  for (var i = state.qaLog.length - 1; i >= 0; i--)
    if (state.qaLog[i].q === questionKey) return state.qaLog[i].a;
  return null;
}
function hasQuestionRecord(questionKey) {
  return state.qaLog.some(function (entry) { return entry.q === questionKey; });
}
function questionAnswerSelected(questionKey, answerKey) {
  if (questionKey === "allergy") {
    if (answerKey.indexOf("allergy:") === 0) return !!state.allergyPicks[answerKey.slice(8)];
    if (answerKey === "none") return state.allergyStatus === "none";
    if (answerKey === "unknown") return state.allergyStatus === "unknown";
    if (answerKey === "not_sure") return false;
  } else if (questionKey === "meds") {
    if (answerKey.indexOf("med:") === 0) return !!state.medPicks[answerKey.slice(4)];
    if (answerKey === "none") return state.medStatus === "none";
    if (answerKey === "unknown") return state.medStatus === "unknown";
    if (answerKey === "not_sure") return false;
  } else if (questionKey === "diabetes_bp") {
    if (answerKey.indexOf("condition:") === 0) return !!state.conditionPicks[answerKey.slice(10)];
    if (answerKey === "choice:neither" || answerKey === "not_sure")
      return state.qaLog.some(function (entry) { return entry.q === questionKey && entry.a === answerKey; });
  }
  if (questionKey === "cough_rash_travel" && /^choice:(cough|rash)$/.test(answerKey))
    return symptomKeys().indexOf(answerKey.slice(7)) >= 0;
  if (MULTI_ANSWER_QUESTIONS.indexOf(questionKey) >= 0)
    return state.qaLog.some(function (e) { return e.q === questionKey && e.a === answerKey; });
  return latestQuestionAnswer(questionKey) === answerKey;
}
function isCommunicationAnswer(key) {
  return ["dont_understand","write_down","need_help","need_interpreter"].indexOf(key)>=0;
}
function isMultiAnswer(questionKey, answerKey) {
  return (questionKey === "allergy" && (answerKey.indexOf("allergy:") === 0 || answerKey === "other_allergy")) ||
    (questionKey === "meds" && (answerKey.indexOf("med:") === 0 || answerKey === "choice:other_med")) ||
    (questionKey === "diabetes_bp" && answerKey.indexOf("condition:") === 0) ||
    (["metal_q","fall_risk","cough_rash_travel"].indexOf(questionKey) >= 0 &&
      answerKey.indexOf("choice:") === 0 && answerKey !== "choice:neither");
}
function currentQuestionAnswers(questionKey) {
  if (MULTI_ANSWER_QUESTIONS.indexOf(questionKey) < 0) {
    var answer = latestQuestionAnswer(questionKey);
    return answer ? [answer] : [];
  }
  var options = answerOptionsFor(questionKey);
  if(questionKey === "allergy" && state.qaLog.some(function(e){return e.q===questionKey && e.a==="other_allergy";}))options.push("other_allergy");
  ["dont_understand", "write_down"].forEach(function (key) { if (options.indexOf(key) < 0) options.push(key); });
  return options.filter(function (key) { return questionAnswerSelected(questionKey, key); });
}
function currentQuestionAnswerText(lang, questionKey) {
  return listJoin(currentQuestionAnswers(questionKey).map(function (key) { return answerLabel(lang, key, questionKey); }), lang);
}
function addMultiAnswerHint(wrap, questionKey, lang, clinicLang) {
  if (MULTI_ANSWER_QUESTIONS.indexOf(questionKey) < 0) return;
  var hint = document.createElement("p");
  hint.className = "muted";
  hint.textContent = clinicalCopy(lang).selectAll;
  setLangDir(hint, lang);
  if (clinicLang && clinicLang !== lang) {
    var translation = document.createElement("span");
    translation.textContent = " · " + clinicalCopy(clinicLang).selectAll;
    setLangDir(translation, clinicLang);
    hint.appendChild(translation);
  }
  wrap.appendChild(hint);
}
function safetyFlags(lang) {
  var s = STR[lang];
  var flags = [];
  if (state.medPicks && state.medPicks.blood_thinner) flags.push(s.flagBloodThinner);
  if (state.redFlag) flags.push(s.redFlagPhrase);
  if (state.emergency === "pregnant_pain" ||
      ["labor_contractions","waters_broke","pregnant_bleeding"].indexOf(state.scenario) >= 0)
    flags.push(s.flagPregnant);
  else if (state.pregnantAnswer) flags.push(clinicalCopy(lang).pregnancyPossible);
  return flags;
}
function staffSummary(lang, notesOverride, now) {
  var s = STR[lang];
  var when = now instanceof Date ? now : new Date();
  var time = "";
  try { time = when.toLocaleTimeString(LANG_META[lang].speech, { hour: "2-digit", minute: "2-digit" }); }
  catch (e) { time = when.toISOString().slice(11, 16); }
  var rows = [{ label: s.cardTime.replace("{time}", time), value: "", warn: false }];
  // A confirmation or handover is never a fallback for an absent complaint.
  var complaint = complaintText(lang);
  if (complaint && forAnother() && state.scenario) complaint = s.familyWords + " · «" + complaint + "»";
  if (!complaint && state.showKind !== "teachback" && state.showKind !== "handover")
    complaint = buildMessage(lang, notesOverride).main;
  if (complaint) rows.push({ label: s.sumComplaint, value: complaint, warn: false });
  if (!state.emergency && state.duration && s.durations[state.duration])
    rows.push({ label: s.sumOnset, value: s.durations[state.duration], warn: false });
  if (!state.emergency && state.area && s.areas[state.area])
    rows.push({ label: s.sumArea, value: areaText(lang), warn: false });
  if (!state.emergency && state.pain != null)
    rows.push({ label: s.sumPain, value: state.pain + "/10" +
      (state.painQuality && s.painQuality[state.painQuality] ? " · " + s.painQuality[state.painQuality] : ""),
      warn: state.pain >= 7 });
  if (!state.emergency && state.trend)
    rows.push({ label: s.questions.getting_worse, value: s.answers[state.trend], warn: state.trend === "worse" });
  if (state.who && state.who !== "me" && s.whoLabels[state.who])
    rows.push({ label: s.sumWho, value: s.whoLabels[state.who], warn: false });
  if (state.childAge || state.childWeight)
    rows.push({ label: s.sumChild, warn: false, value: childText(lang, state.childAge, state.childWeight) +
      (state.childWeight ? " (" + Math.round(Number(state.childWeight) * 2.20462) + " lb)" : "") });
  var allergyPicks = notesOverride && notesOverride.allergyPicks ? notesOverride.allergyPicks : state.allergyPicks;
  var medPicks = notesOverride && notesOverride.medPicks ? notesOverride.medPicks : state.medPicks;
  var condPicks = notesOverride && notesOverride.conditionPicks ? notesOverride.conditionPicks : state.conditionPicks;
  var allergyFree = (notesOverride ? notesOverride.allergies || "" : state.allergyText || "").trim();
  var medFree = (notesOverride ? notesOverride.medications || "" : state.medText || "").trim();
  var allergyParts = state.sharedCard ? [] : selectedLabels(s.allergyOptions, allergyPicks, lang);
  if (allergyFree && !state.sharedCard) allergyParts.push(allergyFree);
  var medParts = state.sharedCard ? [] : selectedLabels(s.medOptions, medPicks, lang);
  if (medFree && !state.sharedCard) medParts.push(medFree);
  if(!state.sharedCard && questionAnswerSelected("meds","choice:other_med"))medParts.push(s.choices.other_med);
  var condParts = state.sharedCard ? [] : selectedLabels(s.conditions, condPicks, lang);
  var copy = clinicalCopy(lang);
  var allergyAsked = questionWasAsked("allergy");
  var allergyUnsure = state.allergyStatus === "unknown" || latestQuestionAnswer("allergy") === "unknown" ||
    latestQuestionAnswer("allergy") === "not_sure";
  rows.push({ label: s.sumAllergies, warn: allergyParts.length > 0 || state.allergyStatus !== "none",
    value: allergyParts.length ? listJoin(allergyParts, lang)
      : state.allergyStatus === "none" || latestQuestionAnswer("allergy") === "none" ? s.allergyNone
      : allergyUnsure ? copy.allergyUnknown : allergyAsked ? copy.conditionsUnclear : copy.allergyNotAsked });
  var medsAsked = questionWasAsked("meds");
  var medsUnsure = state.medStatus === "unknown" || latestQuestionAnswer("meds") === "unknown" ||
    latestQuestionAnswer("meds") === "not_sure";
  rows.push({ label: s.sumMeds, warn: state.medStatus !== "none" && !medParts.length,
    value: medParts.length ? listJoin(medParts, lang)
      : state.medStatus === "none" || latestQuestionAnswer("meds") === "none" ? s.medsNone
      : medsUnsure ? copy.medsUnknown : medsAsked ? copy.conditionsUnclear : copy.medsNotAsked });
  if (condParts.length) rows.push({ label: s.sumConditions, value: listJoin(condParts, lang), warn: false });
  var chronicAnswers = ["diabetes", "hypertension"].filter(function (key) { return !!condPicks[key]; });
  var chronicAnswer = latestQuestionAnswer("diabetes_bp");
  rows.push({ label: copy.conditionsLabel, value: chronicAnswers.length
    ? listJoin(chronicAnswers.map(function (key) { return s.conditions[key]; }), lang)
    : chronicAnswer === "choice:neither" ? copy.conditionsNeither
    : chronicAnswer === "not_sure" ? copy.conditionsUnknown
    : questionWasAsked("diabetes_bp") ? copy.conditionsUnclear : copy.conditionsNotAsked,
    warn: false });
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
  var familyConsent = state.consent && (state.consent.speaker === "family" || (!state.consent.speaker && forAnother()));
  if (state.consent) rows.push({ label: familyConsent ? s.familyResponse : s.sumConsent, warn: familyConsent || state.consent.value !== "yes",
    value: (state.consent.value === "yes" ? (familyConsent ? s.familyConsentYes : s.consentYes)
      : state.consent.value === "no" ? (familyConsent ? s.familyConsentNo : s.consentNo) : (familyConsent ? s.familyConsentAsk : s.consentAsk)) +
      (state.consent.time ? " · " + state.consent.time : "") });
  var tb = teachBackText(lang);
  if (tb && state.teachBackAt) rows.push({ label: forAnother() ? CAREGIVER_TEACHBACK_COPY[lang].summaryLabel : s.sumTeachBack, warn: false,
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
function baseAnswerOptionsFor(questionKey) {
  var type = QUESTION_ANSWERS[questionKey];
  if (!type) return [];
  var en = STR.en;
  function pref(prefix, dict) {
    return Object.keys(dict).map(function (k) { return prefix + ":" + k; });
  }
  switch (type) {
    case "area": return pref("area", en.areas).concat(["point_here"]);
    case "duration": return pref("duration", en.durations).concat(["not_sure"]);
    case "time": return ["duration:just_now", "duration:hours", "choice:this_morning",
      "duration:today", "choice:last_night", "choice:yesterday", "duration:days", "not_sure"];
    case "trend": return ["better", "same", "worse", "not_sure"];
    case "yesno": return ["yes", "no", "not_sure"];
    case "yesno_side": return ["yes", "no", "choice:arm", "choice:jaw",
      "left_side", "right_side", "not_sure"];
    case "yesno_private": return ["yes", "no", "private", "not_sure"];
    case "freq": return ["yes", "sometimes", "no"];
    case "statement": return ["understood", "dont_understand", "write_down", "need_help"];
    case "allergy": return pref("allergy", en.allergyOptions).concat(["none", "unknown"]);
    case "meds": return pref("med", en.medOptions).concat(["choice:other_med", "none", "unknown"]);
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
function answerOptionsFor(questionKey) {
  var options = baseAnswerOptionsFor(questionKey);
  if (isSensitiveQuestion(questionKey) && options.indexOf("private") < 0) options.push("private");
  return options;
}
function answerLabel(lang, value, questionKey) {
  var s = STR[lang];
  var v = String(value || "");
  if(v === "other_allergy")return s.sumAllergies + ": " + (state.allergyText || s.allergyOther);
  if (/^pain:\d+$/.test(v)) return s.sumPain + " " + v.slice(5) + "/10";
  var cm = /^child:([^|]{1,24})\|(\d+(?:\.\d)?)$/.exec(v);
  if (cm) return childText(lang, cm[1], cm[2]);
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
    if (m[1] === "area") { if(state.area !== m[2]) state.bodySide = null; state.area = m[2]; }
    else if (m[1] === "duration" && questionKey === "when") state.duration = m[2];
    else if (m[1] === "allergy") { state.allergyPicks[m[2]] = true; state.allergyStatus = null; }
    else if (m[1] === "med") { state.medPicks[m[2]] = true; state.medStatus = null; }
    else if (questionKey === "meds" && value === "choice:other_med") state.medStatus = null;
    else if (m[1] === "choice" && m[2] === "neither" && questionKey === "diabetes_bp") {
      delete state.conditionPicks.diabetes;
      delete state.conditionPicks.hypertension;
    }
    else if (m[1] === "child") {
      var child = m[2].split("|");
      state.childAge = child[0]; state.childWeight = child[1];
    }
    else if (m[1] === "condition") state.conditionPicks[m[2]] = true;
    else if (m[1] === "blood") state.bloodType = m[2];
    else if (m[1] === "choice" && /^(cough|rash)$/.test(m[2]) && symptomKeys().indexOf(m[2]) < 0) toggleSymptom(m[2]);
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
    state.trend = ["better", "same", "worse", "not_sure"].indexOf(value) >= 0 ? value : null;
    if (state.answer === "worse" || state.answer === "better")
      state.answer = value === "worse" || value === "better" ? value : null;
  }
}
function revertAnswerSideEffects(questionKey, value) {
  var m = /^(\w+):(.+)$/.exec(String(value || ""));
  if (m) {
    if (m[1] === "area" && state.area === m[2]) { state.area = null; state.bodySide = null; }
    else if (m[1] === "duration" && questionKey === "when" && state.duration === m[2]) state.duration = null;
    else if (m[1] === "child" && state.childAge + "|" + state.childWeight === m[2]) {
      state.childAge = ""; state.childWeight = "";
    }
    else if (m[1] === "allergy") delete state.allergyPicks[m[2]];
    else if (m[1] === "med") delete state.medPicks[m[2]];
    else if (m[1] === "condition") delete state.conditionPicks[m[2]];
    else if (m[1] === "blood" && state.bloodType === m[2]) state.bloodType = "";
    else if (m[1] === "choice" && /^(cough|rash)$/.test(m[2]) && symptomKeys().indexOf(m[2]) >= 0) toggleSymptom(m[2]);
    return;
  }
  if ((value === "none" || value === "unknown") && questionKey === "allergy") state.allergyStatus = null;
  else if ((value === "none" || value === "unknown") && questionKey === "meds") state.medStatus = null;
  else if (questionKey === "blood_thinners" && value === "yes") delete state.medPicks.blood_thinner;
  else if (questionKey === "pregnant") state.pregnantAnswer = false;
  else if (questionKey === "getting_worse") state.trend = null;
}
function forgetAnswers(keys) {
  state.qaLog = state.qaLog.filter(function (entry) { return keys.indexOf(entry.q) < 0; });
  if (keys.indexOf(state.capturedQuestion) >= 0) state.capturedQuestion = state.capturedAnswer = null;
}
// An answer can confirm a prior patient selection. Correcting that
// answer must only roll back values added by the answer itself.
function alreadySelected(q, a) {
  var pair = a.split(":"), key = pair[1];
  if (pair[0] === "med") return !!state.medPicks[key];
  if (pair[0] === "allergy") return !!state.allergyPicks[key];
  if (pair[0] === "condition") return !!state.conditionPicks[key];
  if (pair[0] === "area") return state.area === key;
  if (pair[0] === "duration") return state.duration === key;
  if (pair[0] === "blood") return state.bloodType === key;
  if (q === "blood_thinners" && a === "yes") return !!state.medPicks.blood_thinner;
  return q === "cough_rash_travel" && symptomKeys().indexOf(key) >= 0;
}
function recordAnswer(questionKey, answerKey, now, toggle) {
  // A request to communicate differently does not retract a clinical answer.
  if(isCommunicationAnswer(answerKey) && (questionKey==="pain_score" || validChoiceKey(questionKey,STR.en.questions))){
    state.questionHelp[questionKey]=answerKey;markQuestionAsked(questionKey);
    if(typeof document!=="undefined" && speechSession.source==="question")stopSpeech();
    if(state.capturedQuestion===questionKey){
      var known=currentQuestionAnswers(questionKey);state.capturedAnswer=known.length?known[known.length-1]:null;
    }
    return state.qaLog;
  }
  var isPain = questionKey === "pain_score";
  if (!validQaEntry({ q: questionKey, a: answerKey })) return state.qaLog;
  if(state.questionHelp[questionKey]!=="other_allergy" || answerKey==="other_allergy" || answerKey==="none" || answerKey==="unknown")delete state.questionHelp[questionKey];
  markQuestionAsked(questionKey);
  if (typeof speechSession !== "undefined" && speechSession.source === "question") stopSpeech();
  if ((questionKey === "allergy" || questionKey === "meds") && answerKey === "not_sure") answerKey = "unknown";
  var multiQuestion = MULTI_ANSWER_QUESTIONS.indexOf(questionKey) >= 0;
  var multiAnswer = isMultiAnswer(questionKey, answerKey);
  if (multiQuestion) {
    var sameAnswer = state.qaLog.some(function (entry) { return entry.q === questionKey && entry.a === answerKey; });
    if (toggle && questionAnswerSelected(questionKey, answerKey)) {
      state.qaLog = state.qaLog.filter(function (entry) { return entry.q !== questionKey || entry.a !== answerKey; });
      // An explicit second tap removes the displayed choice, including a
      // choice made in the patient view before this question was opened.
      revertAnswerSideEffects(questionKey, answerKey);
      if (questionKey === "meds" && answerKey === "med:blood_thinner") forgetAnswers(["blood_thinners"]);
      if (state.capturedQuestion === questionKey) {
        state.capturedAnswer = null;
        var remaining = currentQuestionAnswers(questionKey);
        state.capturedAnswer = remaining.length ? remaining[remaining.length - 1] : null;
      }
      return state.qaLog;
    }
    if (sameAnswer) return state.qaLog;
    state.qaLog = state.qaLog.filter(function (entry) {
      if (entry.q !== questionKey || (multiAnswer && isMultiAnswer(questionKey, entry.a))) return true;
      if (!entry.preexisting) revertAnswerSideEffects(questionKey, entry.a);
      return false;
    });
    if (questionKey === "cough_rash_travel" && answerKey === "choice:neither") {
      ["cough","rash"].forEach(function (key) { if (symptomKeys().indexOf(key) >= 0) toggleSymptom(key); });
    }
    if (questionKey === "diabetes_bp" && answerKey === "not_sure") {
      delete state.conditionPicks.diabetes;
      delete state.conditionPicks.hypertension;
    }
  }
  var existing = -1;
  for (var i = state.qaLog.length - 1; !multiQuestion && i >= 0; i--)
    if (state.qaLog[i].q === questionKey) { existing = i; break; }
  if (existing >= 0 && state.qaLog[existing].a === answerKey) return state.qaLog;
  if (existing >= 0) {
    // Correcting a mis-tap: roll the old answer back, keep one record.
    var old = state.qaLog[existing];
    if (!old.preexisting) revertAnswerSideEffects(questionKey, old.a);
    state.qaLog.splice(existing, 1);
  }
  if (isPain) state.pain = /^pain:/.test(answerKey) ? Number(answerKey.slice(5)) : null;
  if (questionKey === "meds" && (answerKey === "none" || answerKey === "unknown"))
    forgetAnswers(["blood_thinners"]);
  if (questionKey === "blood_thinners" && answerKey === "yes" && state.medStatus) {
    state.qaLog = state.qaLog.filter(function (entry) { return entry.q !== "meds" || isMultiAnswer("meds", entry.a); });
    if (state.capturedQuestion === "meds" && !isMultiAnswer("meds", state.capturedAnswer || ""))
      state.capturedQuestion = state.capturedAnswer = null;
  }
  if (questionKey === "blood_thinners" && answerKey === "no" &&
      state.qaLog.some(function (e) { return e.q === "meds" && e.a === "med:blood_thinner"; }))
    state.qaLog = state.qaLog.filter(function (entry) { return entry.q !== "meds" || entry.a !== "med:blood_thinner"; });
  if (questionKey === "meds" && answerKey === "med:blood_thinner" &&
      state.qaLog.some(function (e) { return e.q === "blood_thinners" && e.a === "no"; }))
    forgetAnswers(["blood_thinners"]);
  if (questionKey === "meds" &&
      state.qaLog.some(function (e) { return e.q === "blood_thinners" && e.a === "yes"; }))
    state.medPicks.blood_thinner = true;
  if (answerKey.indexOf("area:") === 0 && state.area !== answerKey.slice(5))
    forgetAnswers([questionKey === "where" ? "point_hurt" : "where"]);
  var preexisting = alreadySelected(questionKey, answerKey);
  applyAnswerSideEffects(questionKey, answerKey);
  var when = now instanceof Date ? now : new Date();
  var t = "";
  try { t = when.toLocaleTimeString(STR.en ? "en-GB" : "en", { hour: "2-digit", minute: "2-digit" }); }
  catch (e) { t = when.toISOString().slice(11, 16); }
  state.qaLog.push({ q: questionKey, a: answerKey, t: t, preexisting: preexisting });
  if (state.capturedQuestion === questionKey) state.capturedAnswer = answerKey;
  // One record per answer. Multiple choices can exceed the question count.
  return state.qaLog;
}
function askedQuestionKeys(keys, log) {
  var seen = Object.create(null);
  return (Array.isArray(keys) ? keys : []).concat((Array.isArray(log) ? log : []).map(function(e){return e && e.q;}))
    .filter(function(key){
      if (!(key === "pain_score" || validChoiceKey(key, STR.en.questions)) || seen[key]) return false;
      seen[key] = true; return true;
    });
}
function validQuestionHelp(value) {
  var out={};
  if(!value || typeof value!=="object" || Array.isArray(value))return out;
  Object.keys(value).forEach(function(key){
    if((key==="pain_score" || validChoiceKey(key,STR.en.questions)) &&
      ["dont_understand","write_down","need_help","need_interpreter","other_allergy"].indexOf(value[key])>=0 &&
      (value[key]!=="other_allergy" || key==="allergy"))out[key]=value[key];
  });
  return out;
}
function questionState(key) {
  if(state.questionHelp[key] || ["dont_understand","write_down","need_help","need_interpreter"].indexOf(latestQuestionAnswer(key))>=0)return "clarify";
  if(hasQuestionRecord(key) && currentQuestionAnswers(key).length)return "answered";
  return questionWasAsked(key)?"waiting":"unasked";
}
var questionFilter="all";
function questionMatchesFilter(key) {
  var status=questionState(key);
  return questionFilter==="all" || status===questionFilter || questionFilter==="attention" && (status==="waiting" || status==="clarify");
}
function questionStatusText(key,lang) {
  var status=questionState(key),s=STR[lang];
  return status==="unasked" ? s.questionNotAsked : s.questionAsked+" · "+s[status==="answered"?"questionAnswered":status==="clarify"?"needsClarification":"questionAwaiting"];
}
function questionWasAsked(key) {
  return askedQuestionKeys(state.askedQuestions, state.qaLog).indexOf(key) >= 0;
}
function markQuestionAsked(key) {
  state.askedQuestions = askedQuestionKeys((state.askedQuestions || []).concat(key), state.qaLog);
}
var questionBadgeId = 0;
function appendQuestionStatus(button, key, lang) {
  var asked = questionWasAsked(key), badge = document.createElement("span");
  badge.id = "question-status-" + (++questionBadgeId);
  badge.className = "question-status";
  badge.textContent = questionStatusText(key,lang);
  button.dataset.questionState = questionState(key);
  button.dataset.questionStatus = asked ? "asked" : "unasked";
  button.dataset.questionLanguage = lang;
  button.setAttribute("aria-label",button.textContent);
  button.setAttribute("aria-describedby",badge.id);
  button.appendChild(badge);
}
function renderQuestionProgress() {
  document.querySelectorAll("[data-question-key]").forEach(function(button){
    var badge=button.querySelector(".question-status"); if(!badge)return;
    var asked=questionWasAsked(button.dataset.questionKey),lang=button.dataset.questionLanguage;
    button.dataset.questionStatus=asked?"asked":"unasked";
    button.dataset.questionState=questionState(button.dataset.questionKey);
    var label=questionStatusText(button.dataset.questionKey,lang);
    if(badge.textContent!==label)badge.textContent=label;
  });
  var total = Object.keys(STR.en.questions).length + 1;
  var asked = askedQuestionKeys(state.askedQuestions,state.qaLog).length;
  var text = fill(STR[state.clinicLang].questionProgress || STR.en.questionProgress,{asked:asked,remaining:total-asked});
  ["clinic-question-progress","handoff-question-progress"].forEach(function(id){
    var el=$(id); if(!el)return;
    if(el.textContent!==text)el.textContent=text;
    setLangDir(el,state.clinicLang);
  });
  ["clinic-question-filter","handoff-question-filter"].forEach(function(id){
    var el=$(id);if(!el)return;
    ["questionFilterAll","questionNotAsked","questionFilterAttention","questionAnswered"].forEach(function(key,i){el.options[i].textContent=STR[state.clinicLang][key];});
    el.value=questionFilter;el.setAttribute("aria-label",STR[state.clinicLang].questionFilterLabel);setLangDir(el,state.clinicLang);
  });
}
function nextSuggestedQuestion() {
  var asked = {};
  state.qaLog.forEach(function (e) { asked[e.q] = true; });
  var order = TOP_QUESTIONS.concat(
    QUESTION_GROUPS.triage, QUESTION_GROUPS.history,
    QUESTION_GROUPS.safety, QUESTION_GROUPS.logistics);
  for (var i = 0; i < order.length; i++)
    if (!asked[order[i]] && !questionWasAsked(order[i]) && order[i] !== state.question) return order[i];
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
  Object.keys(state.questionHelp).forEach(function(q){
    if(isCommunicationAnswer(state.questionHelp[q]))lines.push(s.needsClarification+": "+questionText(lang,q)+" → "+answerLabel(lang,state.questionHelp[q],q));
  });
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
var typedDraft = null;
function clearTypedDraft(value) {
  typedDraft = null;
  if(typeof document!=="undefined"){
    var input=$("typed-input");
    if(input){input.value=value || "";input.removeAttribute("aria-invalid");}
  }
}
function resetCardSelections() {
  clearTypedDraft();
  pendingRoleChange = null;
  communicationRequest = null;
  state.symptom = null; state.otherSymptoms = []; state.area = null; state.bodySide = null; state.bodyView = "front"; state.pain = null; state.needs = {};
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
  state.pregnantAnswer = false; state.qaLog = []; state.askedQuestions = []; state.questionHelp = {}; questionFilter="all"; handoffEditPresentation=""; state.capturedAnswer = null;
  state.capturedQuestion = null; state.trend = null;
  state.questionSearch = ""; state.recentQuestions = []; state.sharedCard = false;
}
var patientRevision = 0;
function wipePatientData(opts) {
  opts = opts || {};
  patientRevision++;
  awaitingPatientCard = true;
  var keepClinic = state.clinicLang;
  var keepPatient = state.patientLang;
  if (state.kiosk) {
    Object.keys(LANG_META).forEach(function (code) {
      if (!LANG_META[code].unreviewed) return;
      if (keepPatient === code) keepPatient = keepClinic;
      if (keepClinic === code) keepClinic = "en";
      delete LANG_META[code]; delete STR[code];
    });
    try { localStorage.removeItem("bridgewords.langPack"); } catch (e) {}
    if (typeof document !== "undefined") ["patient-lang", "clinic-lang"].forEach(function (id) {
      var sel = $(id); if (!sel) return;
      Array.prototype.slice.call(sel.options).forEach(function (o) {
        if (["en", "zh", "es", "ar", "fr", "vi"].indexOf(o.value) < 0) o.remove();
      });
    });
  }
  resetCardSelections();
  state.clinicLang = keepClinic;
  state.patientLang = opts.keepPatientLang ? keepPatient : keepClinic;
  if (!opts.keepPrefs) { state.deafMode = false; state.pictogram = false; state.oneHand = false; }
  undoStack = [];
  if (typeof pendingRestore !== "undefined") pendingRestore = null;
  var patientKeys = PATIENT_STORAGE_KEYS.slice();
  if (opts.keepFavorites) patientKeys = patientKeys.filter(function (key) { return key !== "bridgewords.favorites"; });
  if (!opts.keepPrefs) patientKeys = patientKeys.concat(["bridgewords.deafMode",
    "bridgewords.pictogram", "bridgewords.easyMode",
    "bridgewords.largeText", "bridgewords.textLevel", "bridgewords.sunlight", "bridgewords.reduceMotion",
    "bridgewords.oneHand"]);
  if (opts.remote) {
    // The originating tab already cleared storage. Do not delete its new card.
  } else if (opts.eraseAllStorage) {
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
    if (state.kiosk && !kioskFromLink) storage.set("bridgewords.kiosk", "1");
  }
  if (!opts.remote) publishPatientClear();
  if (typeof document !== "undefined") {
    stopSpeech();
    if (typeof closeSharePreview === "function") closeSharePreview();
    showSpeechStatus("");
    ["staff-main", "staff-detail", "staff-notes", "staff-own", "staff-time", "staff-captured"].forEach(function (id) {
      $(id).textContent = "";
    });
    document.querySelectorAll(".field-error").forEach(function (el) { el.hidden = true; });
    document.querySelectorAll("[aria-invalid]").forEach(function (el) { el.removeAttribute("aria-invalid"); });
    suppressRecentOnce = true;
    if (!opts.keepPrefs) {
      document.body.classList.remove("easy-mode", "large-text", "xlarge-text",
        "sunlight", "reduce-motion", "one-hand");
      document.documentElement.style.fontSize = "100%";
    }
    if (!opts.keepPrefs) document.body.classList.remove("deaf-mode", "pictogram-mode");
    ["allergies", "medications", "typed-input", "import-profile", "langpack-input",
     "appointment-input", "temperature-input", "child-age", "child-weight",
     "capture-child-age", "capture-child-weight", "handoff-child-age", "handoff-child-weight", "handoff-allergy-original", "question-search"].forEach(function (id) {
      var el = $(id); if (el) el.value = "";
    });
    var bt = $("blood-type"); if (bt) bt.value = "";
    var unit = $("capture-child-unit"); if (unit) unit.value = "kg";
    $("interpreter-phone").value = ""; $("address-input").value = "";
    var country = $("emergency-country"); if (country) country.value = "-1";
    document.querySelectorAll("[data-armed]").forEach(function(el) {
      el.removeAttribute("data-armed"); el.removeAttribute("data-armed-lang"); el.classList.remove("armed");
    });
    var moreQuestions = $("handoff-all-questions"); if (moreQuestions) { moreQuestions.hidden = true; moreQuestions.textContent = ""; }
    var moreButton = $("handoff-more-questions"); if (moreButton) moreButton.setAttribute("aria-expanded", "false");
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
function clinicLanguage(lang) {
  return ["en","zh","es","ar","fr","vi"].indexOf(lang) >= 0 ? lang : "";
}
function clinicSetupUrl(href) {
  var url = new URL(href);
  url.username = ""; url.password = ""; url.search = ""; url.hash = "";
  url.searchParams.set("view", "clinic");
  url.searchParams.set("patient", clinicLanguage(state.patientLang) || "en");
  url.searchParams.set("clinic", clinicLanguage(state.clinicLang) || "en");
  if (state.kiosk) url.searchParams.set("shared", "1");
  if (typeof document !== "undefined") {
    [["easy","easy-mode"],["sun","sunlight"],["motion","reduce-motion"]].forEach(function(pair) {
      if (document.body.classList.contains(pair[1])) url.searchParams.set(pair[0],"1");
    });
  }
  return url.href;
}
function resetForNextPatient() {
  return wipePatientData({ keepClinicLang: true, keepPatientLang: state.kiosk, keepPrefs: true });
}

function validChoiceKey(value, choices) {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(choices, value);
}
function validQaEntry(e) {
  if (!e || typeof e !== "object" || Array.isArray(e)) return null;
  var q = e.q, a = e.a;
  if (typeof a !== "string" || a.length > 60) return null;
  var ok = q === "pain_score" ? /^pain:([0-9]|10)$/.test(a) || a === "not_sure"
    : validChoiceKey(q, STR.en.questions) && (answerOptionsFor(q).indexOf(a) >= 0 ||
      ["dont_understand", "write_down", "not_sure"].indexOf(a) >= 0 ||
      (q === "allergy" && a === "other_allergy") ||
      (q === "child_weight_q" && /^child:[^|]{1,24}\|\d+(?:\.\d)?$/.test(a) &&
        !!validChildWeight(a.split("|")[1])));
  if (!ok) return null;
  return { q: q, a: a, t: typeof e.t === "string" ? e.t.slice(0, 8) : "", preexisting: e.preexisting === true };
}
function validSnapshot(snap) {
  if (!snap || typeof snap !== "object" || Array.isArray(snap)) return null;
  var en = STR.en;
  function pick(value, dict) { return validChoiceKey(value, dict) ? value : null; }
  function pickList(value, dict) {
    if (!Array.isArray(value)) return [];
    var seen = {}, out = [];
    value.forEach(function (k) {
      if (validChoiceKey(k, dict) && !seen[k]) { seen[k] = true; out.push(k); }
    });
    return out;
  }
  function str(value, max) { return typeof value === "string" ? value.slice(0, max) : ""; }
  var qaLog = (Array.isArray(snap.qaLog) ? snap.qaLog : [])
    .map(validQaEntry).filter(Boolean).slice(-128);
  var captured = validQaEntry({ q: snap.capturedQuestion, a: snap.capturedAnswer, t: "" });
  return {
    patientLang: pick(snap.patientLang, STR) || "zh",
    clinicLang: pick(snap.clinicLang, STR) || "en",
    symptom: pick(snap.symptom, en.symptoms),
    otherSymptoms: pick(snap.symptom, en.symptoms) ? pickList(snap.otherSymptoms, en.symptoms).filter(function (k) { return k !== snap.symptom; }) : [],
    area: pick(snap.area, en.areas),
    bodySide: ["left","right","both","unsure"].indexOf(snap.bodySide) >= 0 && pick(snap.area, en.areas) ? snap.bodySide : null,
    bodyView: snap.bodyView === "back" ? "back" : "front",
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
    showKind: ["typed", "address", "spell", "handover", "teachback", "temperature", "appointment"].indexOf(snap.showKind) >= 0 ? snap.showKind : "",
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
      ? { value: snap.consent.value, time: str(snap.consent.time, 8),
        speaker: snap.consent.speaker === "family" || (!snap.consent.speaker && snap.who && snap.who !== "me") ? "family" : "patient" } : null,
    teachBackAt: str(snap.teachBackAt, 8),
    pregnantAnswer: snap.pregnantAnswer === true,
    allergyText: str(snap.allergyText, 120),
    medText: str(snap.medText, 120),
    qaLog: qaLog,
    questionHelp: validQuestionHelp(snap.questionHelp),
    askedQuestions: askedQuestionKeys(snap.askedQuestions, qaLog),
    capturedAnswer: captured ? captured.a : null,
    capturedQuestion: captured ? captured.q : null,
    trend: ["better", "same", "worse", "not_sure"].indexOf(snap.trend) >= 0 ? snap.trend : null
  };
}
function hasCardSelections(snap) {
  var v = validSnapshot(snap);
  if (!v) return false;
  return !!(v.symptom || v.area || v.pain != null || v.needs.length ||
    v.duration || v.emergency || v.answer || v.scenario || v.number || v.who ||
    v.painQuality || v.appointment || v.temperature || v.showText || v.redFlag ||
    v.interpreterRequest || v.spellText || v.allergyPicks.length || v.medPicks.length ||
    v.conditionPicks.length || v.childAge || v.childWeight || v.bloodType ||
    v.teachBack.length || v.consent || v.allergyStatus || v.medStatus ||
    v.allergyText || v.medText || v.qaLog.length || v.askedQuestions.length || Object.keys(v.questionHelp).length || v.capturedAnswer || v.trend ||
    v.showKind === "handover" || v.showKind === "teachback");
}
function applySnapshot(snap, keepTypedDraft) {
  var v = validSnapshot(snap);
  if (!v) return false;
  pendingRoleChange = null;
  state.patientLang = v.patientLang;
  state.clinicLang = v.clinicLang;
  state.symptom = v.symptom; state.otherSymptoms = v.otherSymptoms;
  state.area = v.area; state.bodySide = v.bodySide; state.bodyView = v.bodyView;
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
  state.qaLog = v.qaLog; state.askedQuestions = v.askedQuestions; state.questionHelp = v.questionHelp; state.capturedAnswer = v.capturedAnswer;
  state.capturedQuestion = v.capturedQuestion; state.trend = v.trend;
  var recordedTrend = latestQuestionAnswer("getting_worse");
  if (recordedTrend) state.trend = ["better", "same", "worse", "not_sure"].indexOf(recordedTrend) >= 0 ? recordedTrend : null;
  if (state.trend && (state.answer === "better" || state.answer === "worse"))
    state.answer = state.trend === "better" || state.trend === "worse" ? state.trend : null;
  state.sharedCard = false;
  if(!keepTypedDraft || typedDraft===null)clearTypedDraft(state.showKind==="typed"?state.showText:"");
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
  if (state.kiosk) return [];
  var list = safeParse(storage.get("bridgewords.favorites"), []);
  return Array.isArray(list) ? list.map(validSnapshot).filter(Boolean) : [];
}
function dismissRestore() {
  pendingRestore = null;
  $("restored-banner").hidden = true;
}
function saveRecent() {
  if (!syncPatientSession()) return false;
  if (state.kiosk) {
    var sharedIndicator = typeof document !== "undefined" ? $("saved-indicator") : null;
    if (sharedIndicator) sharedIndicator.textContent = STR[state.patientLang].sharedNotSaved;
    return false;
  }
  if (state.sharedCard) return false;
  var snap = snapshotState();
  if (awaitingPatientCard && !hasCardSelections(snap)) return false;
  if (pendingRestore) return false;
  var ok = storage.set("bridgewords.recent", JSON.stringify(snap));
  if (ok) awaitingPatientCard = false;
  if (ok && oldNoteKeys.length) {
    oldNoteKeys.forEach(function (k) { storage.remove("bridgewords." + k); });
    oldNoteKeys = [];
  }
  var el = typeof document !== "undefined" ? $("saved-indicator") : null;
  if (el) {
    el.textContent = !hasCardSelections(snap) ? "" : ok ? STR[state.patientLang].savedOnPhone : STR[state.patientLang].savedFailed;
    el.setAttribute("data-save-ok", ok ? "1" : "0");
  }
  renderTaskSummary();
  return ok;
}
// Notes now live in the recent snapshot, including typed edits.
var oldNoteKeys = ["allergies", "medications", "allergyPicks", "medPicks", "conditionPicks"];
function persistLanguages() {
  if (state.sharedCard || suppressRecentOnce) return;
  storage.set("bridgewords.patientLang", state.patientLang);
  storage.set("bridgewords.clinicLang", state.clinicLang);
}

/* --- Speech voice picking (pure helper, unit-tested) --- */
function voiceLang(v) {
  return ((v && v.lang) || "").toLowerCase().replace(/_/g, "-");
}
/* Related codes Android TTS engines actually report: Chinese voices are
   often cmn-CN / zh-Hans, Spanish es-419, Arabic ar-EG etc.
   Exact zh-CN/en-US matching alone misses installed voices. */
var SPEECH_RELATED = {
  zh: ["cmn", "zho", "chi"], en: ["eng"], es: ["spa"],
  ar: ["ara"], fr: ["fra", "fre"], vi: ["vie"]
};
function pickVoice(voices, lang) {
  return resolveSpeechPlan(voices, lang).voice;
}
/* System speech requires a voice for the requested language. Sending
   another language's default voice can produce misleading pronunciation. */
function resolveSpeechPlan(voices, lang) {
  var want = (LANG_META[lang] ? LANG_META[lang].speech : lang).toLowerCase();
  var base = want.split("-")[0];
  var related = SPEECH_RELATED[base] || [];
  if (!voices || !voices.length)
    return { voice: null, utterLang: base, tier: "none" };
  var exact = null, prefix = null, rel = null;
  voices.forEach(function (v) {
    var vl = voiceLang(v), vb = vl.split("-")[0];
    // An OEM voice name alone cannot establish a language or a dialect.
    if (!vl || (base === "zh" && (/(^|-)(hk|mo|yue)(-|$)/.test(vl) ||
        /cantonese|粤语|粵語/i.test(v.name || "")))) return;
    if (vl === want && !exact) exact = v;
    else if (vb === base && !prefix) prefix = v;
    else if (related.indexOf(vb) >= 0 && !rel) rel = v;
  });
  if (exact) return { voice: exact, utterLang: exact.lang, tier: "exact" };
  if (prefix) return { voice: prefix, utterLang: prefix.lang, tier: "base" };
  if (rel) return { voice: rel, utterLang: rel.lang || want, tier: "related" };
  return { voice: null, utterLang: base, tier: "none" };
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
  if (forAnother()) return buildMessage(lang).speakParts;
  out = symptomLines(lang);
  if (state.area) out.push(state.bodySide ? s.sumArea + " · " + areaText(lang) : fill(s.areaSentence, { area: areaText(lang) }));
  if (state.duration) out.push(fill(s.durationSentence, { duration: s.durations[state.duration] }));
  if (state.pain != null) out.push(fill(s.painSentence, { n: state.pain }));
  if (state.painQuality && s.painQuality[state.painQuality])
    out.push(fill(s.painQualitySentence, { quality: s.painQuality[state.painQuality] }));
  return out;
}
function makeProfile(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) input = {};
  function str(v, max) { return typeof v === "string" ? v.slice(0, max) : ""; }
  function list(v, dict) {
    return (Array.isArray(v) ? v : []).filter(function (k) { return validChoiceKey(k, dict); });
  }
  return {
    type: "bridgewords-profile", version: 1,
    patientLang: validChoiceKey(input.patientLang, STR) ? input.patientLang : "zh",
    clinicLang: validChoiceKey(input.clinicLang, STR) ? input.clinicLang : "en",
    who: input.who !== "me" && validChoiceKey(input.who, STR.en.whoLabels) ? input.who : null,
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
  // Reject oversized links. Every successful round trip must preserve all words.
  var enc = new TextEncoder();
  var all = enc.encode(header + body);
  if (all.length > 2900) return null;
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
    var hm = /^BW1\t([a-z]{2,3}(?:-[a-z]{2})?)?\t([a-z]{2,3}(?:-[a-z]{2})?)?\n/.exec(text);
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
// Older community packs remain usable when optional interface copy is added.
var OPTIONAL_LANGUAGE_FIELDS = ["staffVoiceSkipped", "childAgeInvalid", "childWeightInvalid", "familyWords", "familyResponse", "familyConsentNo", "familyConsentYes", "familyConsentAsk",
  "sharePreviewTitle", "sharePreviewCancel", "shareTooLong", "shareFailed", "shareClosed",
  "roleChangeTitle", "roleChangeHint", "roleChangeNew", "roleChangeKeep", "roleChangeCancel", "clearTemperature", "clearAppointment",
  "soundGuideTitle", "soundGuideHint", "soundGuideHeard", "soundGuideLater", "soundGuideNoSound", "soundGuideFix", "soundGuideBrowser", "soundGuideUrgent", "voicePreparing", "voiceNotStarted", "retrySpeech", "speechText", "voiceStillSilent", "voiceHeardQuestion", "voiceVolumeHint", "voiceUnheard", "voiceCheckNetwork"];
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
      if (!path && OPTIONAL_LANGUAGE_FIELDS.indexOf(k) >= 0 && !Object.prototype.hasOwnProperty.call(got, k)) return;
      if (ref[k] && typeof ref[k] === "object") {
        if (!got || typeof got[k] !== "object" || Array.isArray(got[k])) errors.push(p);
        else walk(ref[k], got[k], p);
      } else {
        if (!got || typeof got[k] !== "string" || !got[k].trim() || got[k].length > 600) errors.push(p);
        else if (placeholderSet(ref[k]) !== placeholderSet(got[k])) errors.push(p + " placeholders");
      }
    });
    if (got) Object.keys(got).forEach(function (k) {
      if (!Object.prototype.hasOwnProperty.call(ref,k)) errors.push((path ? path + "." : "") + k + " unexpected");
    });
  })(STR.en, pack.strings, "");
  return { ok: errors.length === 0, errors: errors.slice(0, 20) };
}
function registerLanguagePack(pack) {
  var v = validateLanguagePack(pack);
  if (!v.ok) return v;
  STR[pack.code] = Object.assign({}, pack.strings);
  OPTIONAL_LANGUAGE_FIELDS.forEach(function (key) {
    if (!Object.prototype.hasOwnProperty.call(STR[pack.code], key)) STR[pack.code][key] = STR.en[key];
  });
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
  open("symptom-more-fold", hasMoreSymptoms());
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
var PATIENT_FLOW_COPY = {
  en: { nav: "Symptoms", title: "Check your symptoms", hint: "Show the full card now or add more details below." },
  zh: { nav: "症状", title: "核对已选症状", hint: "可以直接出示整张卡片，也可以在下方继续补充。" },
  es: { nav: "Síntomas", title: "Revise sus síntomas", hint: "Puede mostrar la tarjeta completa ahora o añadir más detalles abajo." },
  ar: { nav: "الأعراض", title: "راجع الأعراض التي اخترتها", hint: "يمكنك عرض البطاقة كاملة الآن أو إضافة تفاصيل أدناه." },
  fr: { nav: "Symptômes", title: "Vérifiez vos symptômes", hint: "Montrez la fiche complète maintenant ou ajoutez des précisions ci-dessous." },
  vi: { nav: "Triệu chứng", title: "Kiểm tra triệu chứng đã chọn", hint: "Bạn có thể đưa cả thẻ cho nhân viên xem ngay hoặc bổ sung chi tiết bên dưới." }
};
function renderPatientFlow() {
  var lang = state.patientLang, p = STR[lang];
  var copy = PATIENT_FLOW_COPY[lang] || { nav: p.howFeel, title: p.sumComplaint, hint: p.moreDetail };
  var nav = $("symptom-nav-label"), review = $("symptom-review");
  if (nav) {
    nav.textContent = copy.nav; setLangDir(nav, lang);
    nav.parentElement.onclick = function () {
      // Large text can make the fixed header taller than its usual anchor offset.
      var bottom = 0;
      document.querySelectorAll(".topbar,.quick-nav").forEach(function (el) {
        var css = window.getComputedStyle(el);
        if (css.position === "sticky" || css.position === "fixed")
          bottom = Math.max(bottom, (parseFloat(css.top) || 0) + el.offsetHeight);
      });
      $("symptom-heading").style.scrollMarginTop = bottom ? (bottom + 16) + "px" : "0px";
    };
  }
  if (!review) return;
  // Other cards may keep the selection for later. Never preview their text here.
  var showingSymptoms = state.symptom && !state.emergency && !state.scenario &&
    !state.interpreterRequest && !state.showKind && !state.showText &&
    !state.number;
  review.hidden = !showingSymptoms;
  var text = $("symptom-review-text");
  if (!showingSymptoms) { text.textContent = ""; return; }
  setLangDir(review, lang);
  $("symptom-review-title").textContent = copy.title;
  $("symptom-review-hint").textContent = copy.hint;
  text.textContent = buildMessage(lang).main;
  $("symptom-show").onclick = function () { showToStaff(); };
}
function renderTaskSummary() {
  if (typeof document === "undefined") return;
  var summary=$("sticky-summary"), readiness=$("readiness-summary");
  document.body.classList.toggle("restore-pending",!!pendingRestore);
  $("restored-banner").hidden=!pendingRestore || $("visit-choice").parentNode===$("restored-home");
  var dirty=typedDraft!==null && typedDraft!==(state.showKind==="typed"?state.showText:"");
  $("draft-status").textContent=dirty?STR[state.patientLang].draftPending:"";
  $("sticky-show").querySelector("span").textContent=STR[state.patientLang][dirty?"originalCard":"showCardNow"];
  if(!summary || !readiness)return;
  var p=STR[state.patientLang], any=hasCardSelections(snapshotState()), message=buildMessage(state.patientLang).main;
  summary.textContent=any?message:p.genericHelpCard;
  summary.title=summary.textContent;setLangDir(summary,state.patientLang);
  var saved=$("saved-indicator"), text=any && saved && saved.getAttribute("data-save-ok")==="1" && !state.kiosk && !state.sharedCard?p.textSavedShort:p.textAvailable;
  var langs=selectedVoiceLanguages(), missing=langs.filter(function(lang){return !audioReady[lang];});
  var voice=window.__BW_CORE_AUDIO__?p.voiceCore:p.voiceStatusPending;
  if(!window.__BW_CORE_AUDIO__ && navigator.serviceWorker && navigator.serviceWorker.controller &&
      langs.every(function(lang){return voiceReadinessKnown[lang];})){
    var ready=langs.filter(function(lang){return audioReady[lang];});
    function languageNames(list){return list.map(function(lang){return LANG_META[lang].name;}).join(" / ");}
    voice=[ready.length && fill(p.offlineLanguages,{langs:languageNames(ready)}),
      missing.length && fill(p.onlineVoice,{langs:languageNames(missing)})].filter(Boolean).join(" · ");
  }
  readiness.textContent=(dirty?p.draftPending:text)+" · "+voice;setLangDir(readiness,state.patientLang);
  if(any && $("visit-status"))$("visit-status").textContent="";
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
    b.className = "tile" + (symptomKeys().indexOf(key) >= 0 ? " selected" : "");
    b.setAttribute("aria-pressed", symptomKeys().indexOf(key) >= 0 ? "true" : "false");
    b.setAttribute("data-focus-key", "symptom-" + key);
    b.innerHTML = '<span class="icon" aria-hidden="true">' + SYMPTOM_ICONS[key] + "</span><span></span>";
    b.lastChild.textContent = p.symptoms[key];
    b.addEventListener("click", function () {
      var deselecting = symptomKeys().indexOf(key) >= 0;
      if (key === "cough" || key === "rash") {
        state.qaLog = state.qaLog.filter(function (e) {
          return e.q !== "cough_rash_travel" || (isMultiAnswer(e.q, e.a) && e.a !== "choice:" + key);
        });
        if (state.capturedQuestion === "cough_rash_travel") state.capturedAnswer = latestQuestionAnswer(state.capturedQuestion);
      }
      toggleSymptom(key);
      if (!deselecting) {
        state.emergency = null; state.scenario = null; state.number = ""; state.showText = ""; state.showKind = ""; state.interpreterRequest = false;
      }
      renderAll();
      if (!deselecting) pulseShowButton();
    });
    if (COMMON_SYMPTOMS.indexOf(key) >= 0 || !moreGrid) grid.appendChild(b);
    else moreGrid.appendChild(b);
  });
  var symptomFold = $("symptom-more-fold");
  if (symptomFold && hasMoreSymptoms()) symptomFold.open = true;
  renderPatientFlow();

  renderBodyControls();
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
      selectBodyArea(key);
      renderAll();
    });
    areaChips.appendChild(b);
  });
  document.querySelectorAll("#body-svg .zone").forEach(function (zone) {
    var area = zone.getAttribute("data-original-area") || zone.getAttribute("data-area");
    zone.setAttribute("data-original-area", area);
    if (area === "chest" || area === "abdomen") area = state.bodyView === "back" ? "back" : area;
    zone.setAttribute("data-area", area);
    var x = Number(zone.getAttribute("x"));
    var side = /^(arm|leg)$/.test(area) ? ((x < 100) === (state.bodyView === "front") ? "right" : "left") : null;
    if (side) zone.setAttribute("data-side",side);
    var selected = area === state.area && (!side || !state.bodySide || state.bodySide === side || state.bodySide === "both" || state.bodySide === "unsure");
    zone.classList.toggle("selected", selected);
    zone.setAttribute("aria-label", (p.areas[area] || area) + (side ? " · " + sideLabel(p,side) : ""));
    setLangDir(zone, state.patientLang);
    zone.setAttribute("aria-pressed", selected ? "true" : "false");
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
    var visibleQ = filterQuestions(state.questionSearch).filter(questionMatchesFilter);
    function questionTile(key) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "tile question-tile" + (state.question === key ? " selected" : "");
      b.setAttribute("data-focus-key", "question-" + key);
      b.dataset.questionKey = key;
      b.setAttribute("aria-pressed", state.question === key ? "true" : "false");
      b.textContent = STR[state.clinicLang].questions[key];
      appendQuestionStatus(b,key,state.clinicLang);
      setLangDir(b, state.clinicLang);
      b.addEventListener("click", function () {
        state.question = key;
        markQuestionAsked(key);
        state.capturedAnswer = null;
        state.capturedQuestion = null;
        state.recentQuestions = [key].concat(state.recentQuestions.filter(function (k) { return k !== key; })).slice(0, 3);
        storage.set("bridgewords.recentQuestions", JSON.stringify(state.recentQuestions));
        renderAll();
        if (typeof askClinicQuestion === "function") askClinicQuestion();
        var tapAns = $("consultation");
        if (tapAns && !state.deafMode)
          tapAns.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
      });
      return b;
    }
    var topWrap = $("top-questions");
    if (topWrap) {
      topWrap.innerHTML = "";
      TOP_QUESTIONS.filter(questionMatchesFilter).forEach(function (key) { topWrap.appendChild(questionTile(key)); });
    }
    var recentWrap = $("recent-questions");
    if (recentWrap) {
      recentWrap.innerHTML = "";
      state.recentQuestions.filter(function (k) { return STR.en.questions[k] && questionMatchesFilter(k); })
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
      b.textContent = EMERGENCY_ICONS[key] + " " + emergencyPhrase(state.patientLang, key, state.who);
      b.addEventListener("click", function () {
        state.emergency = key;
        if (state.emergency) { state.answer = null; state.scenario = null; state.number = ""; state.showText = ""; state.showKind = ""; state.interpreterRequest = false; }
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
        forgetAnswers(["when"]);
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
          if (key === "better" || key === "worse") {
            forgetAnswers(["getting_worse"]);
            state.trend = state.answer;
          }
          if (state.answer) { state.emergency = null; state.scenario = null; state.number = ""; state.showText = ""; state.showKind = ""; state.interpreterRequest = false; }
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
            if (state.scenario) { state.emergency = null; state.answer = null; state.number = ""; state.showText = ""; state.showKind = ""; state.interpreterRequest = false; }
            if (state.scenario === "no_consent" || state.scenario === "consent_interpreter") {
              var nowC = new Date();
              state.consent = { value: state.scenario === "no_consent" ? "no" : "ask",
                speaker: forAnother() ? "family" : "patient",
                time: nowC.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) };
            }
            renderAll();
            if (state.scenario) showToStaff();
          }, "scenario-chip", "scenario-" + key));
      });
      detailsEl.appendChild(row);
    });
  }
  [["allergy-picks", p.allergyOptions, ALLERGY_ICONS, "allergyPicks"],
   ["med-picks", p.medOptions, MED_ICONS, "medPicks"]].forEach(function (cfg) {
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
          forgetAnswers(cfg[3] === "allergyPicks" ? ["allergy"] :
            key === "blood_thinner" ? ["meds", "blood_thinners"] : ["meds"]);
          renderAll();
        }, "pick-chip", cfg[0] + "-" + key));
    });
  });
  [["who-chips", p.whoLabels, WHO_ICONS, "who"], ["pain-quality-chips", p.painQuality, QUALITY_ICONS, "painQuality"]].forEach(function (cfg) {
    var wrap = $(cfg[0]);
    if (!wrap) return;
    wrap.innerHTML = "";
    Object.keys(cfg[2]).forEach(function (key) {
      wrap.appendChild(makeChip(cfg[2][key] + " " + cfg[1][key], cfg[3] === "who" ? (state.who || "me") === key : state[cfg[3]] === key, function () {
        if (cfg[3] === "who") requestCardRole(key);
        else state[cfg[3]] = state[cfg[3]] === key ? null : key;
        renderAll();
        if (cfg[3] === "who" && pendingRoleChange) {
          $("role-change-title").focus({ preventScroll: true });
          $("role-change-review").scrollIntoView({ behavior: scrollBehavior(), block: "nearest" });
        }
      }, "pick-chip", cfg[0] + "-" + key));
    });
  });
  renderRoleChange();
  var condWrap = $("condition-picks");
  if (condWrap) {
    condWrap.innerHTML = "";
    Object.keys(CONDITION_ICONS).forEach(function (key) {
      condWrap.appendChild(makeChip(CONDITION_ICONS[key] + " " + p.conditions[key], !!state.conditionPicks[key], function () {
        if (state.conditionPicks[key]) delete state.conditionPicks[key];
        else state.conditionPicks[key] = true;
        if (key === "diabetes" || key === "hypertension") forgetAnswers(["diabetes_bp"]);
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
        pushUndo();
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
    var caregiver = CAREGIVER_TEACHBACK_COPY[state.patientLang];
    var supported = !forAnother() || !!(caregiver && CAREGIVER_TEACHBACK_COPY[state.clinicLang]);
    var topics = forAnother() && caregiver ? caregiver.items : p.teachBackItems;
    $("show-teachback").hidden = !supported;
    tbGrid.hidden = !supported;
    document.querySelector('[data-i18n="teachBackHint"]').hidden = !supported;
    document.querySelector('[data-i18n="teachBackTitle"]').hidden = !supported;
    Object.keys(topics).forEach(function (key) {
      tbGrid.appendChild(makeChip((state.teachBack[key] ? "✅ " : "⬜ ") + topics[key],
        !!state.teachBack[key], function () {
          if (state.teachBack[key]) delete state.teachBack[key];
          else state.teachBack[key] = true;
          state.teachBackAt = "";
          $("journey-status").textContent = "";
          if (state.showKind === "teachback") { state.showKind = ""; state.showText = ""; }
          renderAll();
        },
        "teachback-chip", "teachback-" + key));
    });
  }
  document.body.classList.toggle("one-hand", !!state.oneHand);
  var ohBtn = $("one-hand-mode"); if (ohBtn) ohBtn.setAttribute("aria-pressed", state.oneHand ? "true" : "false");
  renderWallet();
  updateOfflineBadge();
  renderVoiceDownloads();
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
      return EMERGENCY_ICONS[key] + " " + pair(emergencyPhrase(clinicLang, key, state.who),
        emergencyPhrase(patientLang, key, state.who));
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
  help.textContent = (forAnother() ? clinic.whoPhrases[state.who] : clinic.help) + " " + clinic.answers.need_interpreter;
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
var shellReady=false;
function refreshShellStatus(){
  shellReady=!!window.__BW_CORE_AUDIO__;
  if(shellReady || !("caches" in window) || !navigator.serviceWorker || !navigator.serviceWorker.controller){
    updateOfflineBadge();return Promise.resolve();
  }
  return caches.open(CACHE_VERSION).then(function(cache){
    return Promise.all(["index.html","styles.css"+ASSET_SUFFIX,"app.js"+ASSET_SUFFIX,VOICE_INDEX].map(function(file){return cache.match(file);}));
  }).then(function(files){shellReady=files.every(function(f){return f && f.ok;});})
    .catch(function(){shellReady=false;}).then(updateOfflineBadge);
}
function updateOfflineBadge() {
  var badge = $("offline-badge");
  if (!badge) return;
  var p = STR[state.patientLang];
  var offline = typeof navigator !== "undefined" && navigator.onLine === false;
  badge.textContent=(offline?p.webOffline:p.webOnline)+" · "+(shellReady?p.textReady:p.textPending);
  if($("shell-status"))$("shell-status").textContent=badge.textContent;
  badge.classList.toggle("is-offline", offline);
}

function favoriteLabel(snap) {
  var p = STR[state.patientLang];
  if(snap.showText)return p.typedCard;
  if (snap.emergency) return emergencyPhrase(state.patientLang, snap.emergency, snap.who);
  if (snap.scenario) return p.scenarioPhrases[snap.scenario];
  if (snap.answer) return p.answers[snap.answer];
  if (snap.number) return snap.number;
  if (snap.symptom) return listJoin([snap.symptom].concat(snap.otherSymptoms || []).map(function (k) { return p.symptoms[k]; }), state.patientLang);
  return p.noSymptom;
}
function syncInputsFromState() {
  function setVal(id, value) {
    var el = $(id);
    if (el && document.activeElement !== el) el.value = value == null ? "" : value;
  }
  if (typedDraft!==null || state.showKind === "typed") setVal("typed-input", typedDraft!==null?typedDraft:state.showText);
  setVal("appointment-input", state.appointment || "");
  var age = ageParts(state.childAge);
  setVal("child-age", age ? age.n : "");
  setVal("child-age-unit", age && age.unit || "years");
  setVal("child-weight", state.childWeight || "");
  if (document.activeElement !== $("capture-child-age")) {
    setVal("capture-child-age", age ? age.n : "");
    setVal("capture-child-age-unit", age && age.unit || "years");
    $("capture-child-age").removeAttribute("aria-invalid");
    $("capture-child-age").removeAttribute("aria-describedby");
  }
  if (document.activeElement !== $("capture-child-weight")) syncCaptureWeight();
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
  var hasAny = hasCardSelections(snapshotState());
  set("save-favorite", !!hasAny && !state.kiosk && !state.sharedCard);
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
    use.setAttribute("data-focus-key","favorite-"+idx);
    use.textContent = "⭐ " + favoriteLabel(snap) + " #"+(idx+1)+" · " +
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
      var ok = storage.set("bridgewords.favorites", JSON.stringify(next));
      renderFavorites();
      var cs = $("copy-status");
      if (cs) cs.textContent = STR[state.patientLang][ok ? "favoriteDeleted" : "savedFailed"];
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
        clearLanguagePrompt();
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
  wrap.hidden=handoffStage!=="answer";
  $("handoff-audio").hidden=handoffStage!=="answer" && handoffStage!=="clarify";
  wrap.innerHTML = "";
  var handoffOptions = answerOptionsFor(state.question).slice();
  ["dont_understand", "write_down", "not_sure"].forEach(function (key) {
    if (key === "not_sure" && handoffOptions.indexOf("unknown") >= 0) return;
    if (handoffOptions.indexOf(key) < 0) handoffOptions.push(key);
  });
  handoffOptions=handoffOptions.filter(function(key){return key!=="dont_understand" && key!=="write_down";});
  if(state.question === "pain_score")handoffOptions=["not_sure"];
  handoffOptions.sort(function(a,b){return Number(b==="unknown" || b==="not_sure")-Number(a==="unknown" || a==="not_sure");});
  addMultiAnswerHint(wrap, state.question, state.patientLang, state.clinicLang);
  var hint=wrap.querySelector("p");if(hint)appendBilingual(hint,STR[state.patientLang].savedChoice,STR[state.clinicLang].savedChoice);
  handoffOptions.forEach(function (key) {
    var b = document.createElement("button");
    b.type = "button";
    var selected = questionAnswerSelected(state.question, key);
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
      if(["dont_understand","write_down","need_help","need_interpreter"].indexOf(key)>=0){requestHandoffHelp(key);return;}
      state.capturedAnswer = key;
      state.capturedQuestion = state.question;
      recordAnswer(state.question, key, null, true);
      handoffEditingAnswer = false;
      handoffStage = MULTI_ANSWER_QUESTIONS.indexOf(state.question) >= 0 ? "answer" : "review";
      renderAll();
      fillStaffOverlay();
      openFoldsForSelections();
      if(handoffStage === "review"){$("staff-scroll").scrollTop=0;$("handoff-context").focus({preventScroll:true});}
    });
    wrap.appendChild(b);
  });
  var painWrap = $("handoff-pain");
  if (painWrap) painWrap.hidden = state.question !== "pain_score" || handoffStage!=="answer";
  if (painWrap && !painWrap.hidden) {
    painWrap.innerHTML = "";
    var endpoints=document.createElement("p");endpoints.className="pain-endpoints";
    appendBilingual(endpoints,STR[state.patientLang].painEndpoints,STR[state.clinicLang].painEndpoints);painWrap.appendChild(endpoints);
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
        handoffEditingAnswer = false;
        handoffStage = "review";
        renderAll();
        fillStaffOverlay();
        $("staff-scroll").scrollTop=0;$("handoff-context").focus({preventScroll:true});
      });
      row.appendChild(pb);
    })(n);
    painWrap.appendChild(row);
  }
  var title = $("handoff-title");
  var review = handoffStage === "review", clarify=handoffStage === "clarify", primary = review || clarify ? state.clinicLang : state.patientLang;
  var secondary = review || clarify ? state.patientLang : state.clinicLang;
  if (title) {
    var titleKey=clarify && state.questionHelp[state.question]==="other_allergy"?"allergyOriginal":clarify?"needsClarification":review?"handoffReview":"patientAnswer";
    appendBilingual(title, STR[primary][titleKey], STR[secondary][titleKey]);
    setLangDir(title,primary);
  }
  var hq = $("handoff-question");
  if (hq) {
    appendBilingual(hq,questionText(primary,state.question),questionText(secondary,state.question));
    setLangDir(hq,primary);setLangDir(hq.firstElementChild,primary);
    if(hq.children[1])setLangDir(hq.children[1],secondary);
  }
  var recorded = $("handoff-recorded");
  if (recorded) {
    var hasAnswer = state.capturedQuestion === state.question && !!state.capturedAnswer;
    recorded.hidden = !hasAnswer || !review;
    if (hasAnswer) appendBilingual(recorded,
      currentQuestionAnswerText(primary,state.question),currentQuestionAnswerText(secondary,state.question));
    recorded.setAttribute("aria-label",STR[primary].answerRecorded.replace("{answer}",currentQuestionAnswerText(primary,state.question)));
    setLangDir(recorded,primary);if(recorded.firstElementChild)setLangDir(recorded.firstElementChild,primary);
    if(recorded.children[1])setLangDir(recorded.children[1],secondary);
    if(!hasAnswer)recorded.textContent = "";
  }
  $("handoff-help-request").hidden=handoffStage!=="answer";
  appendBilingual($("handoff-help-request"),STR[state.patientLang].answers.dont_understand,STR[state.clinicLang].answers.dont_understand);
  $("handoff-ask-again").hidden=!review;
  $("handoff-ask-again").textContent=STR[state.clinicLang].askAgain;setLangDir($("handoff-ask-again"),state.clinicLang);
  renderHandoffForms();
  function questionButton(key, cls) {
    var qb = document.createElement("button");
    qb.type = "button";
    qb.dataset.questionKey = key;
    qb.className = cls + (state.question === key && state.capturedAnswer ? " selected" : "");
    qb.setAttribute("aria-pressed", state.question === key && state.capturedAnswer ? "true" : "false");
    qb.textContent = questionText(state.clinicLang,key);
    appendQuestionStatus(qb,key,state.clinicLang);
    setLangDir(qb, state.clinicLang);
    qb.addEventListener("click", function () {
      openHandoffQuestion(key);
    });
    return qb;
  }
  var hqWrap = $("handoff-questions");
  if (hqWrap) {
    hqWrap.innerHTML = "";
    TOP_QUESTIONS.filter(questionMatchesFilter).forEach(function (key) { hqWrap.appendChild(questionButton(key, "handoff-question-btn")); });
    if(questionMatchesFilter("pain_score"))hqWrap.appendChild(questionButton("pain_score","handoff-question-btn"));
    var askTitle = $("handoff-ask-title");
    if (askTitle) { askTitle.textContent = STR[state.clinicLang].handoffAsk; setLangDir(askTitle, state.clinicLang); }
  }
  $("handoff-question-picker").hidden = handoffStage !== "choose";
  $("handoff-intro").textContent = STR[state.clinicLang].handoffIntro;
  setLangDir($("handoff-intro"),state.clinicLang);
  $("handoff-optional").textContent=STR[state.clinicLang].questionsOptional;setLangDir($("handoff-optional"),state.clinicLang);
  $("handoff-filter-empty").hidden=Object.keys(STR.en.questions).concat("pain_score").some(questionMatchesFilter);
  $("handoff-filter-empty").textContent=STR[state.clinicLang].filterEmpty;
  var last = $("handoff-review-last");
  last.hidden = !lastRecordedQuestion();
  last.textContent = STR[state.clinicLang].handoffLast;setLangDir(last,state.clinicLang);
  $("handoff-slow-question").textContent = STR[state.patientLang].slowCurrentQuestion;
  setLangDir($("handoff-audio"),state.patientLang);
  $("handoff-slow-question").hidden = state.deafMode;
  var moreBtn = $("handoff-more-questions");
  if (moreBtn) {
    var expanded = moreBtn.getAttribute("aria-expanded") === "true";
    moreBtn.textContent = STR[state.clinicLang][expanded ? "fewerQuestions" : "moreQuestions"];
    setLangDir(moreBtn, state.clinicLang);
  }
  var allWrap = $("handoff-all-questions");
  if (allWrap && !allWrap.hidden) {
    allWrap.innerHTML = "";
    Object.keys(QUESTION_GROUPS).forEach(function (group) {
      var groupKeys=QUESTION_GROUPS[group].filter(function(key){return TOP_QUESTIONS.indexOf(key)<0 && questionMatchesFilter(key);});
      if(!groupKeys.length)return;
      var heading=document.createElement("h3");heading.textContent=STR[state.clinicLang].questionGroups[group];
      setLangDir(heading,state.clinicLang);allWrap.appendChild(heading);
      groupKeys.forEach(function(key){allWrap.appendChild(questionButton(key,"handoff-question-btn"));});
    });
  }
}

function renderClinic() {
  renderQuestionProgress();
  var c = STR[state.clinicLang];
  var sumWrap = $("staff-summary");
  if (sumWrap) {
    var sum = staffSummary(state.clinicLang);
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
    var answerTitle = document.querySelector("[data-i18n-clinic='specificAnswers']");
    if (answerTitle) answerTitle.textContent = MULTI_ANSWER_QUESTIONS.indexOf(state.question) >= 0
      ? clinicalCopy(state.clinicLang).selectAll : c.specificAnswers;
    capWrap.setAttribute("aria-label", MULTI_ANSWER_QUESTIONS.indexOf(state.question) >= 0
      ? clinicalCopy(state.patientLang).selectAll : STR[state.patientLang].specificAnswers);
    addMultiAnswerHint(capWrap, state.question, state.patientLang);
    var specific = answerOptionsFor(state.question).slice();
    if (specific.indexOf("dont_understand") < 0) specific.push("dont_understand");
    specific.forEach(function (key) {
      var b = document.createElement("button");
      b.type = "button";
      var capSelected = isCommunicationAnswer(key) ? state.questionHelp[state.question]===key : questionAnswerSelected(state.question, key);
      b.className = "chip answer-chip" + (capSelected ? " selected" : "");
      b.setAttribute("aria-pressed", capSelected ? "true" : "false");
      b.setAttribute("data-focus-key", "capture-" + key);
      b.innerHTML = "<strong></strong><span></span>";
      b.firstChild.textContent = (ANSWER_ICONS[key] ? ANSWER_ICONS[key] + " " : "") +
        answerLabel(state.patientLang, key, state.question);
      b.lastChild.textContent = state.clinicLang === state.patientLang ? ""
        : answerLabel(state.clinicLang, key, state.question);
      setLangDir(b.firstChild, state.patientLang);
      setLangDir(b.lastChild, state.clinicLang);
      b.addEventListener("click", function () {
        state.capturedAnswer = key;
        state.capturedQuestion = state.question;
        recordAnswer(state.question, key, null, true);
        renderAll();
        openFoldsForSelections();
      });
      capWrap.appendChild(b);
    });
    var childBox = $("capture-child");
    if (childBox) childBox.hidden = state.question !== "child_weight_q";
    updateWeightLabel();
    var nextBtn = $("next-question");
    if (nextBtn) {
      var nxt = nextSuggestedQuestion();
      nextBtn.hidden = !nxt || !currentQuestionAnswers(state.question).length;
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
    var capturedText = currentQuestionAnswerText(state.clinicLang, state.question);
    captured.textContent = capturedText
      ? fill(c.capturedAnswer, { answer: capturedText })
      : "";
    setLangDir(captured, state.clinicLang);
  }
  renderConsultation();
  var qaWrap = $("qa-log");
  if (qaWrap) {
    qaWrap.innerHTML = "";
    state.qaLog.forEach(function (e) {
      var li = document.createElement("li");
      li.textContent = (e.q === "pain_score" ? c.painAsk : c.questions[e.q]) + " → " + answerLabel(state.clinicLang, e.a, e.q) +
        (e.t ? " · " + e.t : "");
      var edit = document.createElement("button");
      edit.type = "button"; edit.className = "ghost qa-edit";
      edit.textContent = (CONSULT_COPY[state.clinicLang] || CONSULT_COPY.en).editAnswer;
      edit.addEventListener("click", function () {
        stopSpeech(); state.question = e.q === "pain_score" ? "where" : e.q;
        state.capturedQuestion = e.q; state.capturedAnswer = e.a;
        renderAll(); $(e.q === "pain_score" ? "capture-pain-box" : "consultation").scrollIntoView({behavior:scrollBehavior(),block:"start"});
      });
      li.appendChild(edit);
      qaWrap.appendChild(li);
    });
    var helpKeys=Object.keys(state.questionHelp).filter(function(q){return isCommunicationAnswer(state.questionHelp[q]);});
    helpKeys.forEach(function(q){
      var li=document.createElement("li");li.className="question-help";
      li.textContent=c.needsClarification+": "+questionText(state.clinicLang,q)+" → "+answerLabel(state.clinicLang,state.questionHelp[q],q);qaWrap.appendChild(li);
    });
    setLangDir(qaWrap, state.clinicLang);
    var qaBox = $("qa-box");
    if (qaBox) qaBox.hidden = !state.qaLog.length && !helpKeys.length;
  }
  var kioskBtn = $("kiosk-mode");
  if (kioskBtn) kioskBtn.setAttribute("aria-pressed", state.kiosk ? "true" : "false");
  $("kiosk-linked").hidden = !kioskFromLink;
  $("start-over").hidden = state.kiosk;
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
        forgetAnswers(cfg[1] === "allergyStatus" ? ["allergy"] : ["meds", "blood_thinners"]);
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
function captureWeightKg(prefix) {
  prefix=prefix || "capture-child-";
  var n = Number($(prefix+"weight").value);
  if ($(prefix+"unit").value !== "lb") return validChildWeight(n);
  // 150 kg displays as 330.7 lb, slightly above 150 kg before rounding.
  return n <= 330.7 ? validChildWeight(Math.min(150, n * 0.45359237)) : "";
}
function syncCaptureWeight(prefix) {
  prefix=prefix || "capture-child-";
  var weight = $(prefix+"weight");
  if ($(prefix+"unit").value !== "lb" || !state.childWeight)
    weight.value = state.childWeight;
  else if (captureWeightKg(prefix) !== state.childWeight)
    weight.value = Math.round(Number(state.childWeight) / 0.45359237 * 10) / 10;
  weight.dataset.saved = weight.value;
  weight.removeAttribute("aria-invalid");
  weight.removeAttribute("aria-describedby");
}
function childValidationMessage(prefix,age,weight,lang) {
  var s=STR[lang],unit=$(prefix+"age-unit").value,weightUnit=$(prefix+"unit").value,parts=[];
  if(!age)parts.push(fill(s.childAgeInvalid,{max:unit==="months"?240:120,unit:s[unit==="months"?"ageMonths":"ageYears"]}));
  if(!weight)parts.push(fill(s.childWeightInvalid,{max:weightUnit==="lb"?330.7:150,unit:weightUnit}));
  return parts.join("\n");
}
function showChildValidation(prefix,age,weight,errorId) {
  var error=$(errorId);
  [["age",age],["weight",weight]].forEach(function(entry){
    var input=$(prefix+entry[0]);input.setAttribute("aria-invalid",entry[1]?"false":"true");
    if(entry[1])input.removeAttribute("aria-describedby");else input.setAttribute("aria-describedby",errorId);
  });
  error.hidden=!!(age&&weight);
  if(!error.hidden)appendBilingual(error,childValidationMessage(prefix,age,weight,state.patientLang),childValidationMessage(prefix,age,weight,state.clinicLang));
}
function updateWeightLabel() {
  var unit = $("capture-child-unit").value;
  var el = document.querySelector("#capture-child [data-i18n-clinic='childWeight']");
  el.textContent = STR[state.clinicLang].childWeight.replace(/kg|كغ/, unit === "lb" ? "lb" : "$&");
  $("capture-child-weight").max = unit === "lb" ? "330.7" : "150";
}
var lastSpeechLanguages;
function renderCard() {
  var languages = state.patientLang + "/" + state.clinicLang;
  var clinic = buildMessage(state.clinicLang);
  // Don't carry a previous card's audio or unread private text into a new card.
  // Compare the displayed fields so harmless rerenders leave playback alone.
  var cardChanged = $("clinic-main").textContent !== clinic.main ||
    $("clinic-detail").textContent !== clinic.detail || $("clinic-notes").textContent !== clinic.notes;
  if ((lastSpeechLanguages && languages !== lastSpeechLanguages) ||
      (cardChanged && (speechSession.card || speechSession.status || state.emergency || communicationRequest))) {
    stopSpeech();
    showSpeechStatus("");
  }
  if (communicationRequest && (cardChanged || lastSpeechLanguages !== languages)) clearCommunicationRequest();
  lastSpeechLanguages = languages;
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
  renderTaskSummary();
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
  if (staffQuick) {
    staffQuick.textContent = STR[state.clinicLang].staffQuick;
    setLangDir(staffQuick, state.clinicLang);
  }
  var staffHint = $("staff-tap-answer");
  if (staffHint) {
    staffHint.textContent = STR[state.patientLang].staffTapAnswer + " · \u2066" + STR[state.clinicLang].staffTapAnswer + "\u2069";
    setLangDir(staffHint, state.patientLang);
  }
}

var lastChromeLang = null, lastCardRole;
function renderChrome() {
  var p = STR[state.patientLang];
  if ($("start-again-label")) {
    var restartKey=state.kiosk?"nextPatient":"restartSymptoms";
    if ($("start-again").getAttribute("data-armed")!=="1")$("start-again-label").textContent=p[restartKey];
    $("start-again-label").setAttribute("data-i18n",restartKey);
    $("restart-symptoms-hint").textContent=state.kiosk?p.kioskHint:p.restartSymptomsHint;
  }
  renderVisitChoice();
  var c = STR[state.clinicLang];
  renderSoundGuide();
  $("person-current").textContent=p.whoLabels[state.who || "me"];
  if(lastCardRole!==state.who)$("person-entry").open=!!forAnother();
  lastCardRole=state.who;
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
  ["temperature", "appointment"].forEach(function (name) {
    var clear = $(name + "-clear"); if (clear) clear.hidden = !state[name];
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
    if(btn.id==="visit-new")return;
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
  $("restored-clear").textContent=p.newOrPerson;
  $("emergency-show-hint").textContent=p.emergencyShowOnly;
  $("running-version").textContent=p.appVersion+" · "+CACHE_VERSION.replace("bridgewords-","");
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
  $("voice-test").textContent = p.voiceTest + " · " + LANG_META[state.patientLang].name;
  if (state.deafMode) {
    document.querySelectorAll("#speak span, #speak-slow span, #speak-question span").forEach(function (el) { el.textContent = p.showTextInstead; });
  }
  ["speak", "speak-slow", "sticky-speak", "staff-speak", "staff-speak-slow", "speak-question"].forEach(function (id) {
    var button = $(id), lang = id === "speak-question" || handoffMode && /^staff-/.test(id) ? state.patientLang : state.clinicLang;
    var label = button.querySelector(".speech-language") || document.createElement("small");
    label.className = "speech-language";
    label.textContent = LANG_META[lang].name;
    setLangDir(label, lang);
    var action = id === "sticky-speak" ? p.speakAloud : button.querySelector("span").textContent;
    button.setAttribute("aria-label", action + " · " + label.textContent);
    button.appendChild(label);
  });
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
    savedEl.textContent = state.kiosk ? p.sharedNotSaved : savedEl.getAttribute("data-save-ok") === "0" ? p.savedFailed : p.savedOnPhone;
  var anyNeed = Object.keys(state.needs).some(function (k) { return state.needs[k]; });
  var foldState = {
    "symptom-more-fold": !!(hasMoreSymptoms()),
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
  renderPageSpeechPlayer();
  $("pain-face").textContent = state.pain == null ? "—" : state.pain === 0 ? "🙂" : state.pain <= 3 ? "😐" : state.pain <= 6 ? "😣" : state.pain <= 8 ? "😖" : "😱";
}

var suppressRecentOnce = false;
var pendingRestore = null;
function renderAll() {
  syncPatientSession(true);
  var active = document.activeElement;
  var focusKey = active && active.getAttribute ? active.getAttribute("data-focus-key") : null;
  var openGroups = {};
  document.querySelectorAll(".scenario-group").forEach(function (d) {
    if (d.open) openGroups[d.getAttribute("data-group")] = true;
  });
  // Each panel renders independently: one failure must never leave
  // the whole page with empty dynamic panels.
  [renderChrome, renderTiles, renderRealWorld, renderClinic, renderCard, renderCommunicationAid,
   syncInputsFromState, persistLanguages].forEach(function (fn) {
    try { fn(); } catch (e) { if (window.console) console.error("BridgeWords render:", e); }
  });
  document.querySelectorAll(".scenario-group").forEach(function (d) {
    if (openGroups[d.getAttribute("data-group")]) d.open = true;
  });
  document.documentElement.dir = LANG_META[state.patientLang].dir;
  // Pending restoration remains available until an explicit choice.
  // wipePatientData already removed the old card before notifying other tabs.
  if (suppressRecentOnce) suppressRecentOnce = false;
  else if (!pendingRestore) saveRecent();
  if (focusKey) {
    var next = null;
    document.querySelectorAll("[data-focus-key]").forEach(function (el) {
      if (!next && el.getAttribute("data-focus-key") === focusKey) next = el;
    });
    if (next && next !== document.activeElement) next.focus({ preventScroll: true });
  }
}


localize({
  sharePreviewTitle:["Check before sharing","分享前核对内容","Revise antes de compartir","راجع قبل المشاركة","Vérifiez avant de partager","Kiểm tra trước khi chia sẻ"],
  shareFailed:["Could not share. Try again or copy the words.","分享失败，请重试或手动复制文字。","No se pudo compartir. Inténtelo de nuevo o copie el texto.","تعذرت المشاركة. أعد المحاولة أو انسخ النص.","Échec du partage. Réessayez ou copiez le texte.","Không chia sẻ được. Hãy thử lại hoặc sao chép nội dung."],
  shareClosed:["Share menu closed. Check the receiving app.","分享菜单已关闭，请在接收应用中确认。","Se cerró el menú de compartir. Compruebe la aplicación de destino.","أُغلقت قائمة المشاركة. تحقق من التطبيق المستلم.","Menu de partage fermé. Vérifiez dans l’application choisie.","Đã đóng trình đơn chia sẻ. Hãy kiểm tra ứng dụng nhận."],
  sharePreviewCancel:["Go back","返回修改","Volver","رجوع","Revenir","Quay lại"],
  shareTooLong:["Too long for a link. Copy or send the full text.","卡片过长，无法生成完整链接。请复制或发送全文。","La tarjeta es demasiado larga para un enlace. Copie o envíe todo el texto.","البطاقة طويلة جدًا لرابط كامل. انسخ أو أرسل النص الكامل.","La carte est trop longue pour un lien. Copiez ou envoyez tout le texte.","Thẻ quá dài để tạo liên kết. Hãy sao chép hoặc gửi toàn bộ nội dung."]
});
function summaryText() {
  var clinic = buildMessage(state.clinicLang);
  var lines = [clinic.main, clinic.detail];
  if (clinic.notes) lines.push(clinic.notes);
  if (state.clinicLang !== state.patientLang) {
    var patient = buildMessage(state.patientLang);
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

var wakeLock = null, wakeLockGeneration = 0;
function releaseStaffWakeLock() {
  wakeLockGeneration++;
  if (wakeLock) { wakeLock.release().catch(function () {}); wakeLock = null; }
}
function requestStaffWakeLock() {
  if (!navigator.wakeLock || !navigator.wakeLock.request) return;
  var generation = ++wakeLockGeneration;
  navigator.wakeLock.request("screen").then(function (lock) {
    if (generation !== wakeLockGeneration || $("staff-overlay").hidden || !$("privacy-overlay").hidden || document.hidden) {
      lock.release().catch(function () {});
      return;
    }
    if (wakeLock && wakeLock !== lock) wakeLock.release().catch(function () {});
    wakeLock = lock;
  }).catch(function () {});
}
var askClinicQuestion = null, handoffEditingAnswer = false, handoffStage = "choose";
function clearLanguagePrompt(){
  var status=$("visit-status");
  if(status.dataset.chooseLanguage){status.textContent="";delete status.dataset.chooseLanguage;}
}
var restartSamePerson = null, clearVisitPatient = null, visitChoiceFocus = null, visitEraseTimer = null;
function renderVisitChoice() {
  var panel = $("visit-choice"); if (!panel || panel.hidden) return;
  [["visit-choice-title","visitChoiceTitle"],["visit-choice-hint","restartSymptomsHint"],
    ["visit-same-label","samePerson"],["visit-new-label","newPerson"],["visit-cancel-label","roleChangeCancel"]].forEach(function(pair){
    if (pair[0] === "visit-new-label" && $("visit-new").getAttribute("data-armed") === "1") return;
    appendBilingual($(pair[0]),STR[state.patientLang][pair[1]],STR[state.clinicLang][pair[1]]);
  });
  $("visit-same").hidden = state.kiosk;
  $("visit-choice-hint").hidden = state.kiosk;
}
function closeVisitChoice(restoreFocus) {
  var panel = $("visit-choice"); if (!panel) return;
  clearTimeout(visitEraseTimer);
  $("visit-new").removeAttribute("data-armed"); $("visit-new").classList.remove("armed");
  panel.hidden = true;
  var fromRestore=panel.parentNode===$("restored-home");
  $("visit-choice-home").appendChild(panel);
  if(fromRestore && pendingRestore){
    $("restored-banner").hidden=false;
    if(restoreFocus!==false)$("restored-banner").scrollIntoView({block:"nearest"});
  }
  $("staff-overlay").classList.remove("choosing-person");
  if (restoreFocus !== false && visitChoiceFocus && visitChoiceFocus.isConnected) visitChoiceFocus.focus({preventScroll:true});
}
function openVisitChoice(trigger) {
  stopSpeech(); showSpeechStatus("");
  visitChoiceFocus = trigger && trigger.currentTarget ? trigger.currentTarget : document.activeElement;
  var panel = $("visit-choice"), inStaff = !$("staff-overlay").hidden;
  if (inStaff) { $("staff-scroll").prepend(panel); $("staff-overlay").classList.add("choosing-person"); }
  else if(pendingRestore){
    visitChoiceFocus=$("restored-clear");
    $("restored-banner").hidden=true;
    $("restored-home").appendChild(panel);
  }
  panel.hidden = false; renderVisitChoice();
  panel.scrollIntoView({behavior:scrollBehavior(),block:"start"});
  $("visit-choice-title").focus({preventScroll:true});
}
function handoffAnswerRecorded() {
  return state.capturedQuestion === state.question && !!state.capturedAnswer && handoffStage === "review";
}
function questionText(lang,key){return key === "pain_score" ? STR[lang].painAsk : STR[lang].questions[key];}
var handoffChildInit=false,handoffEditPresentation="";
function beginHandoffEdit(target) {
  if(!handoffMode || !target.closest || !target.closest("#handoff-child,#handoff-allergy-fields") || !/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))return;
  if(document.fullscreenElement && document.exitFullscreen){
    handoffEditPresentation=window.innerWidth>window.innerHeight?"landscape":"portrait";
    document.exitFullscreen().then(function(){syncStaffViewport();if(handoffMode && target.isConnected && target.getClientRects().length){target.focus({preventScroll:true});target.scrollIntoView({block:"center"});}}).catch(function(){});
  }
}
function finishHandoffForm() {
  renderAll();setHandoffStage("review");
  if(handoffEditPresentation){var target=handoffEditPresentation;handoffEditPresentation="";requestStaffPresentation(target);}
}
function lastRecordedQuestion() {
  for(var i=state.qaLog.length-1;i>=0;i--)if(currentQuestionAnswers(state.qaLog[i].q).length)return state.qaLog[i].q;
  return null;
}
function openHandoffQuestion(key,reask) {
  stopSpeech();state.question=key;markQuestionAsked(key);
  var answers=currentQuestionAnswers(key);
  state.capturedQuestion=answers.length && !reask?key:null;
  state.capturedAnswer=answers.length && !reask?answers[answers.length-1]:null;
  handoffStage=reask?"answer":questionState(key)==="clarify"?"clarify":hasQuestionRecord(key)&&answers.length?"review":"answer";
  handoffEditingAnswer=handoffStage==="answer";handoffChildInit=key==="child_weight_q";
  $("handoff-all-questions").hidden=true;$("handoff-more-questions").setAttribute("aria-expanded","false");
  renderAll();fillStaffOverlay();$("staff-scroll").scrollTop=0;$("handoff-context").focus({preventScroll:true});
  if(handoffStage==="answer" && !state.deafMode && typeof askClinicQuestion==="function")askClinicQuestion();
}
function requestHandoffHelp(kind) {
  stopSpeech();
  if(isCommunicationAnswer(kind))recordAnswer(state.question,kind);
  else {markQuestionAsked(state.question);state.questionHelp[state.question]=kind;}
  renderAll();setHandoffStage("clarify");
  if(kind==="other_allergy"){$("handoff-allergy-original").scrollIntoView({block:"center"});$("handoff-allergy-original").focus({preventScroll:true});}
}
function handoffText(id,key) {
  var el=$(id);appendBilingual(el,STR[state.patientLang][key],STR[state.clinicLang][key]);setLangDir(el,state.patientLang);
}
function renderHandoffForms() {
  var answer=handoffStage==="answer",clarify=handoffStage==="clarify",s=STR[state.patientLang];
  var help=state.questionHelp[state.question] || latestQuestionAnswer(state.question) || "dont_understand";
  $("handoff-clarify").hidden=!clarify || help==="other_allergy";
  if(clarify && help==="other_allergy")$("handoff-audio").hidden=true;
  var request=help==="other_allergy"?s.allergyOther:s.answers[help] || s.answers.dont_understand;
  var clinicRequest=help==="other_allergy"?STR[state.clinicLang].allergyOther:STR[state.clinicLang].answers[help] || STR[state.clinicLang].answers.dont_understand;
  appendBilingual($("handoff-clarify-request"),request,clinicRequest);setLangDir($("handoff-clarify-request"),state.patientLang);
  handoffText("handoff-clarify-hint","clarifyHint");
  appendBilingual($("handoff-help-write"),s.answers.write_down,STR[state.clinicLang].answers.write_down);
  appendBilingual($("handoff-help-interpreter"),s.answers.need_interpreter,STR[state.clinicLang].answers.need_interpreter);
  $("handoff-child").hidden=!answer || state.question!=="child_weight_q";
  [["age-label","childAge"],["age-unit-label","ageUnit"],["unit-label","ariaWeightUnit"]].forEach(function(pair){handoffText("handoff-child-"+pair[0],pair[1]);});
  var unit=$("handoff-child-unit").value;
  appendBilingual($("handoff-child-weight-label"),s.childWeight.replace(/kg|كغ/,unit),STR[state.clinicLang].childWeight.replace(/kg|كغ/,unit));
  $("handoff-child-weight").max=unit==="lb"?"330.7":"150";
  $("handoff-child-age-unit").options[0].textContent=s.ageYears;$("handoff-child-age-unit").options[1].textContent=s.ageMonths;
  handoffText("handoff-child-save","childSave");
  $("handoff-child-save").hidden=answer && state.question==="child_weight_q";
  if(handoffChildInit){
    var age=ageParts(state.childAge);$("handoff-child-age").value=age?age.n:"";$("handoff-child-age-unit").value=age&&age.unit || "years";
    $("handoff-child-age").removeAttribute("aria-invalid");$("handoff-child-age").removeAttribute("aria-describedby");
    syncCaptureWeight("handoff-child-");$("handoff-child-error").hidden=true;handoffChildInit=false;
  }
  $("handoff-allergy-other").hidden=state.question!=="allergy" || !answer && !clarify;
  $("handoff-allergy-fields").hidden=help!=="other_allergy";
  $("handoff-other-allergy").hidden=help==="other_allergy";
  $("handoff-allergy-save").hidden=help==="other_allergy" && (answer || clarify);
  handoffText("handoff-other-allergy","allergyOther");handoffText("handoff-allergy-label","allergyOriginal");
  handoffText("handoff-allergy-hint","originalHint");handoffText("handoff-allergy-save","saveOriginal");
  $("handoff-allergy-original").setAttribute("dir","auto");
}
function setHandoffStage(stage) {
  stopSpeech(); handoffStage = stage; handoffEditingAnswer = stage === "answer";
  fillStaffOverlay(); $("staff-scroll").scrollTop = 0;
  (stage === "choose" ? $("handoff-ask-title") : $("handoff-context")).focus({preventScroll:true});
}
function chooseHandoffQuestion() {
  setHandoffStage("choose");
}
var lastFocus = null,staffHistoryOwned=false,staffHistoryClosing=false;
var staffPresentationGeneration = 0, staffOrientationRequested = false, staffRotationHint = "";
var staffRotationTarget = "", staffRotationTimer = null, staffRotationChecking = false, staffPortraitFallback = false;
function staffDirectionMatches(target) {
  return target === "portrait" ? innerHeight > innerWidth : innerWidth > innerHeight;
}
function finishStaffRotation(generation, hint) {
  if (generation !== staffPresentationGeneration) return;
  staffPresentationGeneration++;
  clearTimeout(staffRotationTimer); staffRotationTimer = null;
  staffRotationTarget = ""; staffRotationChecking = false; staffRotationHint = hint || "";
  syncStaffViewport();
}
function recoverStaffRotation(generation, target) {
  if (generation !== staffPresentationGeneration || $("staff-overlay").hidden) return;
  clearTimeout(staffRotationTimer); staffRotationTimer = null;
  if (staffDirectionMatches(target)) { finishStaffRotation(generation); return; }
  if (target !== "portrait") { finishStaffRotation(generation,"cardRotateHint"); return; }
  // Release the old landscape lock. Some phones refuse a second orientation
  // lock; leaving native fullscreen restores their natural portrait viewport.
  if (screen.orientation && screen.orientation.unlock) {
    try { screen.orientation.unlock(); } catch (e) {}
  }
  staffOrientationRequested = false;
  staffPortraitFallback = true;
  var exit;
  try { exit = document.fullscreenElement && document.exitFullscreen ? document.exitFullscreen() : null; }
  catch (e) { exit = Promise.reject(e); }
  staffRotationTimer = setTimeout(function () { finishStaffRotation(generation,"cardPortraitHint"); },1000);
  Promise.resolve(exit).catch(function () { if (generation === staffPresentationGeneration) staffPortraitFallback = false; }).then(function () {
    finishStaffRotation(generation,staffDirectionMatches("portrait") ? "" : "cardPortraitHint");
  });
}
function layoutHandoffContext(height) {
  var overlay=$("staff-overlay"),context=$("handoff-context"),panel=$("handoff-panel"),scroll=$("staff-scroll");
  var view=window.visualViewport;
  height=height || (view && view.scale===1 && !document.fullscreenElement?view.height:innerHeight);
  // A short viewport cannot reserve a question, player and footer separately.
  // Keep the toolbar/footer fixed and let the complete question scroll with answers.
  var compact=height<=480;overlay.classList.toggle("handoff-compact",compact);
  if(handoffMode && handoffStage==="answer" && !compact){
    if(context.parentNode!==overlay)overlay.insertBefore(context,scroll);
  }else if(handoffMode && handoffStage==="review"){
    if(context.parentNode!==scroll)scroll.prepend(context);
  }else if(context.parentNode!==panel)panel.insertBefore(context,$("handoff-audio"));
}
function syncStaffViewport() {
  var overlay = $("staff-overlay");
  if (!overlay || overlay.hidden) return;
  var viewport = window.visualViewport;
  // Browser chrome changes the visible height without changing 100vh on
  // some Android versions. Preserve normal browser pinch zoom behavior.
  var editing=overlay.contains(document.activeElement) && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
  var keyboard=viewport && viewport.scale===1 && editing && viewport.height < window.innerHeight-80;
  var useVisual = viewport && viewport.scale === 1 && (!document.fullscreenElement || keyboard);
  overlay.classList.toggle("handoff-keyboard",!!keyboard);
  // The UA can force a fullscreen element's height. Reserve keyboard space
  // inside that element as well as sizing normal-browser presentations.
  overlay.style.setProperty("--staff-keyboard-inset",keyboard?Math.max(0,window.innerHeight-viewport.height-viewport.offsetTop)+"px":"0px");
  overlay.style.setProperty("--staff-height", (useVisual ? viewport.height : window.innerHeight) + "px");
  overlay.style.setProperty("--staff-top", (useVisual ? viewport.offsetTop : 0) + "px");
  layoutHandoffContext(useVisual?viewport.height:window.innerHeight);
  var landscape = window.innerWidth > window.innerHeight;
  if (staffRotationChecking && staffRotationTarget && staffDirectionMatches(staffRotationTarget)) {
    finishStaffRotation(staffPresentationGeneration); return;
  }
  if (staffRotationHint === "cardPortraitHint" && !landscape || staffRotationHint === "cardRotateHint" && landscape)
    staffRotationHint = "";
  var rotate = $("staff-rotate"), hint = $("staff-rotate-hint");
  if (rotate) {
    var label = STR[state.patientLang][staffRotationTarget ? "cardRotating" : landscape ? "cardPortrait" : "cardLandscape"];
    $("staff-rotate-label").textContent = label;
    rotate.setAttribute("aria-label",label);
    rotate.setAttribute("aria-busy",staffRotationTarget ? "true" : "false");
    rotate.disabled = !!staffRotationTarget;
    setLangDir(rotate, state.patientLang);
  }
  if (hint) {
    hint.textContent = STR[state.patientLang][staffRotationTarget ? "cardRotating" : staffRotationHint || "cardRotateHint"];
    setLangDir(hint, state.patientLang);
    hint.hidden = !staffRotationHint && !staffRotationTarget;
  }
}
function releaseStaffOrientation() {
  handoffEditPresentation="";
  staffPresentationGeneration++;
  clearTimeout(staffRotationTimer); staffRotationTimer = null;
  staffRotationTarget = ""; staffRotationChecking = false; staffPortraitFallback = false;
  if (staffOrientationRequested && screen.orientation && screen.orientation.unlock) {
    try { screen.orientation.unlock(); } catch (e) {}
  }
  staffOrientationRequested = false;
}
function requestStaffPresentation(target) {
  var overlay = $("staff-overlay"), generation = ++staffPresentationGeneration;
  clearTimeout(staffRotationTimer);
  target = target || "landscape";
  staffRotationTarget = target; staffRotationHint = ""; staffRotationChecking = false; staffPortraitFallback = false;
  staffRotationTimer = setTimeout(function () { recoverStaffRotation(generation,target); },2000);
  syncStaffViewport();
  var mobile = window.matchMedia("(pointer:coarse)").matches || Math.min(innerWidth,innerHeight) <= 600;
  var fullscreen;
  try {
    fullscreen = !document.fullscreenElement && overlay.requestFullscreen
      ? overlay.requestFullscreen({ navigationUI:"hide" }) : Promise.resolve();
  } catch (e) { fullscreen = Promise.reject(e); }
  // Fullscreen and screen rotation are separate APIs. A rejection must leave
  // the same usable card and controls, rather than rotating content with CSS.
  Promise.resolve(fullscreen).catch(function () {}).then(function () {
    if (generation !== staffPresentationGeneration || overlay.hidden) return;
    if (!mobile) { finishStaffRotation(generation); return; }
    if (!screen.orientation || !screen.orientation.lock) {
      recoverStaffRotation(generation,target); return;
    }
    staffOrientationRequested = true;
    var lock;
    try { lock = screen.orientation.lock(target); }
    catch (e) { lock = Promise.reject(e); }
    return Promise.resolve(lock).then(function () {
      if (generation === staffPresentationGeneration) { staffRotationChecking = true; syncStaffViewport(); }
    }, function () {
      recoverStaffRotation(generation,target);
    }).then(function () {
      if (overlay.hidden) {
        try { if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); } catch (e) {}
        return;
      }
      if (generation === staffPresentationGeneration) syncStaffViewport();
    });
  });
}
function renderStaffActions() {
  var presented=!$("staff-overlay").hidden && !handoffMode;
  var audioActive=presented && speechSession.active;
  var audioRetry=presented && !audioActive && (speechSession.retry || speechSession.skipped.length);
  var waiting=audioRetry && audioDownloading[speechSession.lang];
  var childForm=handoffMode && handoffStage==="answer" && state.question==="child_weight_q";
  var allergyForm=handoffMode && (handoffStage==="answer" || handoffStage==="clarify") && state.question==="allergy" && state.questionHelp.allergy==="other_allergy";
  var actions = handoffMode ? handoffStage === "clarify" ? ["answerAgain","handoffOther","backToCard"] : handoffStage === "review"
    ? ["chooseNextQuestion","changeAnswer","backToCard"]
    : ["handoffDone","handoffOther","backToCard"]
    : ["cardPlay","cardSlow","cardQuestions"];
  if(handoffMode && handoffStage==="answer" && MULTI_ANSWER_QUESTIONS.indexOf(state.question)>=0)actions[0]="reviewChoices";
  if(childForm)actions[0]="childSave";
  if(allergyForm){actions[0]="saveOriginal";if(handoffStage==="clarify")actions[1]="changeAnswer";}
  if(audioActive){actions[0]=speechSession.paused?"voiceResume":"voicePause";actions[1]="voiceStop";}
  else if(audioRetry)actions[0]=waiting?"voiceDownloading":"retrySpeech";
  var firstLang = handoffMode && handoffStage !== "answer" ? state.clinicLang : state.patientLang;
  var secondLang = firstLang === state.patientLang ? state.clinicLang : state.patientLang;
  $("staff-finish").textContent=STR[firstLang][handoffMode?"changePersonShort":"finishShort"];
  setLangDir($("staff-finish"),firstLang);
  [["staff-play-label",actions[0]],["staff-slow-label",actions[1]],["staff-questions-label",actions[2]],
    ["staff-translation-label","cardTranslation"],["staff-support-label","cardSupport"]].forEach(function (entry) {
    var el = $(entry[0]);
    if (el) {
      appendBilingual(el,STR[firstLang][entry[1]],STR[secondLang][entry[1]]);
      setLangDir(el.firstElementChild,firstLang); if(el.children[1])setLangDir(el.children[1],secondLang);
      if (el.children.length > 1) el.firstElementChild.appendChild(document.createTextNode(" "));
    }
  });
  ["staff-speak","staff-speak-slow","staff-ask-entry"].forEach(function (id, i) {
    var button = $(id);
    if (!button) return;
    var multi = MULTI_ANSWER_QUESTIONS.indexOf(state.question) >= 0;
    button.hidden = (!!pendingRestore && i===2) || handoffMode && (handoffStage === "choose" && i < 2 || handoffStage === "answer" && i === 0 && !multi && !childForm);
    button.disabled = handoffMode && handoffStage === "answer" && i === 0 && !childForm && !allergyForm && !currentQuestionAnswers(state.question).length || i<2 && !!waiting;
    var audioAction=audioActive?(i===0?(speechSession.paused?"resume":"pause"):i===1?"stop":""):audioRetry&&i===0?"retry":"";
    if(audioAction)button.dataset.speechAction=audioAction;else delete button.dataset.speechAction;
    button.setAttribute("aria-label",STR[state.patientLang][actions[i]] + " · " +
      STR[state.clinicLang][actions[i]] + (handoffMode && !handoffAnswerRecorded() && i < 2
        ? " · " + LANG_META[state.patientLang].name : ""));
  });
  var mainIcon=$("staff-speak").querySelector("svg"),slowIcon=$("staff-speak-slow").querySelector("svg");
  mainIcon.innerHTML=audioActive?(speechSession.paused?'<path d="m9 5 11 7-11 7Z"/>':'<path d="M8 5v14M16 5v14"/>'):audioRetry?'<path d="M20 7v5h-5M19 12a7 7 0 1 0-2 5"/>':'<path d="M4 9h4l5-4v14l-5-4H4zM17 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>';
  slowIcon.innerHTML=audioActive?'<rect x="6" y="6" width="12" height="12" rx="1"/>':'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l-3 2"/>';
  if ($("staff-support") && communicationRequest) $("staff-support").open = true;
}
function fillStaffOverlay() {
  var clinic = buildMessage(state.clinicLang);
  renderStaffPrivacy();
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
    var answeredQuestion = state.capturedQuestion || state.question;
    var answerText = currentQuestionAnswerText(state.clinicLang, answeredQuestion);
    capturedEl.textContent = answerText
      ? fill(STR[state.clinicLang].capturedAnswer, { answer: answerText }) +
        (state.clinicLang === state.patientLang ? ""
          : " · \u2066" + currentQuestionAnswerText(state.patientLang, answeredQuestion) + "\u2069") : "";
    setLangDir(capturedEl, state.clinicLang);
  }
  var patientMsg = buildMessage(state.patientLang);
  var own = $("staff-own");
  if (own) {
    own.textContent = STR[state.patientLang].inYourLang + ": " + patientMsg.main +
      (patientMsg.detail ? " " + patientMsg.detail : "");
    setLangDir(own, state.patientLang);
  }
  if ($("staff-translation")) $("staff-translation").hidden = state.patientLang === state.clinicLang;
  setLangDir(overlay, state.clinicLang);
  var timeEl = $("staff-time");
  if (timeEl) {
    var nowT = new Date();
    var tStr = "";
    try { tStr = nowT.toLocaleTimeString(LANG_META[state.clinicLang].speech, { hour: "2-digit", minute: "2-digit" }); }
    catch (e) { tStr = nowT.toISOString().slice(11, 16); }
    var flags = safetyFlags(state.clinicLang);
    timeEl.classList.toggle("has-flags", flags.length > 0);
    timeEl.textContent = STR[state.clinicLang].cardTime.replace("{time}", tStr) +
      flags.map(function (f) { return " · " + f; }).join("");
  }
  var panel = $("handoff-panel");
  if (panel) panel.hidden = !handoffMode || handoffStage === "review";
  var exit = $("staff-exit");
  if (exit) exit.textContent = handoffMode
    ? STR[state.patientLang].holdToExit + (state.clinicLang === state.patientLang || innerWidth <= 640 ? "" : " · " + STR[state.clinicLang].holdToExit)
    : STR[state.patientLang].exitStaff + (state.clinicLang === state.patientLang || innerWidth <= 640 ? "" : " · " + STR[state.clinicLang].exitStaff);
  overlay.classList.toggle("handoff-active",handoffMode);
  overlay.classList.toggle("handoff-answering",handoffMode && handoffStage === "answer");
  if(handoffMode)overlay.setAttribute("data-handoff-stage",handoffStage);else overlay.removeAttribute("data-handoff-stage");
  var questionContext=$("handoff-context");
  questionContext.hidden=!handoffMode || handoffStage === "choose";
  layoutHandoffContext();
  var staffControls = document.querySelector(".staff-controls");
  if (staffControls) staffControls.classList.toggle("handoff-active", handoffMode);
  renderHandoffAnswers();
  renderCommunicationAid();
  renderStaffActions();
}
var privacyReturnFocus = null;
function renderStaffPrivacy() {
  $("staff-privacy").setAttribute("aria-label",STR[state.patientLang].privacyShield+" / "+STR[state.clinicLang].privacyShield);
  var clinic = $("staff-privacy-clinic");
  if (clinic) {
    clinic.textContent = state.patientLang === state.clinicLang ? "" : STR[state.clinicLang].privacyShield;
    setLangDir(clinic, state.clinicLang);
    setLangDir($("staff-privacy").firstElementChild, state.patientLang);
  }
}
var modalIsolation = [];
function syncModalIsolation() {
  modalIsolation.forEach(function (entry) {
    [["inert",entry.inert],["aria-hidden",entry.aria]].forEach(function (attr) {
      if (attr[1] === null) entry.el.removeAttribute(attr[0]); else entry.el.setAttribute(attr[0],attr[1]);
    });
  });
  modalIsolation = [];
  var active = [$("privacy-overlay"), $("share-preview"), $("staff-overlay")].filter(function (el) { return el && !el.hidden; })[0];
  if (!active) return;
  // Isolate every sibling along the path, including nested fullscreen cards.
  for (var current = active; current && current !== document.body; current = current.parentElement) {
    Array.prototype.forEach.call(current.parentElement.children, function (el) {
      if (el === current || /^(SCRIPT|STYLE|LINK)$/.test(el.tagName)) return;
      modalIsolation.push({ el:el, inert:el.getAttribute("inert"), aria:el.getAttribute("aria-hidden") });
      el.setAttribute("inert", ""); el.setAttribute("aria-hidden", "true");
    });
  }
}
function showPrivacy() {
  var overlay = $("privacy-overlay");
  if (!overlay) return;
  if (!overlay.hidden) { refreshPrivacy(); return; }
  stopSpeech();
  releaseStaffWakeLock();
  // Native fullscreen only paints descendants of the fullscreen element.
  if (!$("staff-overlay").hidden) $("staff-overlay").appendChild(overlay);
  privacyReturnFocus = document.activeElement;
  document.body.classList.add("privacy-active");
  overlay.hidden = false;
  refreshPrivacy();
}
function refreshPrivacy() {
  var overlay = $("privacy-overlay");
  if (overlay.hidden) return;
  setLangDir(overlay, state.patientLang);
  overlay.setAttribute("aria-label", STR[state.patientLang].privacyBlurred);
  var revealClinic = $("privacy-reveal-clinic");
  if (revealClinic) {
    revealClinic.textContent = state.clinicLang === state.patientLang
      ? "" : STR[state.clinicLang].privacyBlurred;
    setLangDir(revealClinic, state.clinicLang);
  }
  var reveal = $("privacy-reveal");
  syncModalIsolation();
  if (reveal) reveal.focus();
}
function hidePrivacy() {
  var overlay = $("privacy-overlay");
  var wasShown = overlay && !overlay.hidden;
  document.body.classList.remove("privacy-active");
  if (overlay) {
    overlay.hidden = true;
    if (overlay.parentNode === $("staff-overlay")) document.body.appendChild(overlay);
  }
  syncModalIsolation();
  if (wasShown && !$("staff-overlay").hidden) { armBlurTimer(); requestStaffWakeLock(); }
  if (privacyReturnFocus && privacyReturnFocus.focus) privacyReturnFocus.focus({ preventScroll: true });
  privacyReturnFocus = null;
}
function armBlurTimer() {
  if (window.__bwBlurTimer) clearTimeout(window.__bwBlurTimer);
  window.__bwBlurTimer = setTimeout(function () {
    if (speechSession.active && !speechSession.paused) { armBlurTimer(); return; }
    if (!$("staff-overlay").hidden) showPrivacy();
  }, 45000);
}
function trapTab(e, container) {
  var focusable = Array.prototype.slice.call(container.querySelectorAll(
    "button:not([hidden]), [href], input, select, textarea, [tabindex]:not([tabindex='-1'])"))
    .filter(function (el) { return !el.hidden && !el.disabled && !el.closest("[inert]") && el.offsetParent !== null; });
  if (!focusable.length) return;
  var first = focusable[0], last = focusable[focusable.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  else if (focusable.indexOf(document.activeElement) < 0) { e.preventDefault(); first.focus(); }
}
function pushStaffHistory(){
  try { history.pushState({ bwOverlay:true }, ""); staffHistoryOwned=true; } catch (e) {}
}
function showToStaff(handoff) {
  if(pendingRestore && !state.interpreterRequest && !state.emergency){$("restored-continue").focus();return;}
  var wasHidden = $("staff-overlay").hidden;
  handoffMode = handoff === true;
  if(handoffMode)handoffStage = "choose";
  if (refreshKiosk) refreshKiosk();
  if (wasHidden && window.history && history.pushState) pushStaffHistory();
  staffOpenedAt = Date.now();
  lastFocus = document.activeElement;
  var overlay = $("staff-overlay");
  fillStaffOverlay();
  overlay.hidden = false;
  if (wasHidden) {
    $("staff-translation").open = false;
    $("staff-support").open = !!communicationRequest;
    staffRotationHint = "";
    handoffEditingAnswer = false;
  }
  document.body.classList.add("staff-presenting");
  syncStaffViewport();
  renderSpeechPlayer();
  overlay.classList.toggle("visual-alert", !!state.deafMode);
  recordCardShown();
  if (wasHidden) requestStaffPresentation();
  requestStaffWakeLock();
  overlay.classList.add("guarding");
  setTimeout(function () { overlay.classList.remove("guarding"); }, 900);
  var exitBtn = $("staff-exit");
  exitBtn.classList.add("guarding");
  exitBtn.setAttribute("aria-disabled", "true");
  setTimeout(function () {
    exitBtn.classList.remove("guarding");
    exitBtn.removeAttribute("aria-disabled");
  }, 900);
  overlay.scrollTop = $("staff-scroll").scrollTop = 0;
  exitBtn.focus({ preventScroll: true });
  syncModalIsolation();
  armBlurTimer();
}
function hideStaff(skipTimer) {
  if(staffHistoryOwned && history.state && history.state.bwOverlay){staffHistoryOwned=false;staffHistoryClosing=true;history.back();}
  closeVisitChoice(false);
  stopSpeech(); showSpeechStatus(""); clearCommunicationRequest();
  handoffMode = false;
  if (refreshKiosk && skipTimer !== true) refreshKiosk();
  // An asynchronous import or a native fullscreen exit can close the staff
  // card while it is shielded. Keep the shield until the user dismisses it.
  var shield = $("privacy-overlay");
  if (!shield.hidden && shield.parentNode === $("staff-overlay")) {
    document.body.appendChild(shield);
    privacyReturnFocus = lastFocus;
  }
  if (window.__bwBlurTimer) clearTimeout(window.__bwBlurTimer);
  $("staff-overlay").hidden = true;
  $("staff-overlay").classList.remove("handoff-active","handoff-answering");
  $("staff-overlay").removeAttribute("data-handoff-stage");
  document.body.classList.remove("staff-presenting");
  releaseStaffOrientation();
  window.__bwBlurTimer = null;
  syncModalIsolation();
  renderSpeechPlayer();
  var returnFocus = lastFocus;
  if (document.fullscreenElement) document.exitFullscreen().then(function () {
    if (!shield.hidden) { $("privacy-reveal").focus({ preventScroll: true }); return; }
    // Fullscreen exit can clear the focus restored below. Preserve a user's
    // intervening focus choice and never steal focus from a reopened sheet.
    var active = document.activeElement;
    if ($("staff-overlay").hidden && returnFocus && returnFocus.isConnected &&
        (active === document.body || active === document.documentElement || $("staff-overlay").contains(active)))
      returnFocus.focus({ preventScroll: true });
  }).catch(function () {});
  releaseStaffWakeLock();
  if (!shield.hidden) $("privacy-reveal").focus({ preventScroll: true });
  else if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
}

var shareDraft = null, shareReturnFocus = null;
function closeSharePreview() {
  var preview = $("share-preview");
  if (!preview) return;
  preview.hidden = true;
  $("share-preview-text").textContent = "";
  shareDraft = null;
  syncModalIsolation();
  if (shareReturnFocus && shareReturnFocus.isConnected) shareReturnFocus.focus({ preventScroll:true });
  shareReturnFocus = null;
}
function openSharePreview(linkFirst) {
  if (!syncPatientSession()) return;
  stopSpeech();
  var text = summaryText(), hash = encodeShareHash(text,state.patientLang,state.clinicLang);
  shareDraft = { text:text, hash:hash, revision:patientRevision, epoch:patientEpoch };
  var preview = $("share-preview"), link = $("share-preview-link"), limit = $("share-preview-limit");
  shareReturnFocus = document.activeElement;
  $("share-preview-text").textContent = text;
  setLangDir(preview,state.patientLang);
  $("share-preview-text").dir = "auto";
  link.hidden = location.protocol === "file:";
  link.disabled = !hash;
  limit.textContent = hash ? "" : STR[state.patientLang].shareTooLong;
  limit.hidden = !!hash;
  $("share-preview-send").hidden = typeof navigator.share !== "function";
  preview.hidden = false;
  (linkFirst && !link.disabled && !link.hidden ? link : $("share-preview-copy")).focus({ preventScroll:true });
  syncModalIsolation();
}
function sharePreviewAction(kind) {
  if (!syncPatientSession() || !shareDraft || shareDraft.revision !== patientRevision || shareDraft.epoch !== patientEpoch) return;
  var draft = shareDraft;
  function current() { return shareDraft === draft && draft.revision === patientRevision && patientSessionCurrent(); }
  function failed(message) {
    if (!current()) return;
    $("share-preview-limit").textContent = message;
    $("share-preview-limit").hidden = false;
    $("copy-status").textContent = message;
  }
  if (kind === "link" && (!draft.hash || location.protocol === "file:")) return;
  var text = kind === "link" ? location.origin + location.pathname + draft.hash : draft.text;
  function done(ok) {
    if (!current()) return;
    if (!ok) { failed(STR[state.patientLang].copyFailed); return; }
    closeSharePreview();
    $("copy-status").textContent = kind === "send" ? STR[state.patientLang].shareClosed
      : kind === "link" ? STR[state.patientLang].shareLinkCopied + " " + STR[state.patientLang].shareLinkWarning : STR[state.patientLang].copied;
    recordCardShown();
  }
  function copy() {
    if (!current()) return;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText)
        navigator.clipboard.writeText(text).then(function () { done(true); }).catch(function () { if (current()) done(fallbackCopy(text)); });
      else done(fallbackCopy(text));
    } catch (err) { if (current()) done(fallbackCopy(text)); }
  }
  if (kind === "send") {
    function shareError(err) {
      if (!err || err.name !== "AbortError") failed(STR[state.patientLang].shareFailed);
    }
    if (typeof navigator.share !== "function") { shareError(); return; }
    try {
      navigator.share({ title:"BridgeWords", text:text }).then(function () { done(true); }).catch(shareError);
    } catch (err) { shareError(err); }
    return;
  }
  copy();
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
/* The hosted app loads and caches one MP3 per language same-origin.
   Requests contain no patient text. The portable file embeds core
   phrases in window.__BW_CORE_AUDIO__. Other phrases need a matching
   device voice. Private text needs a local one. */
/* No third-party audio fallback: the deployment ships same-origin
   voice files, so playback never reveals language/timing to a CDN. */
var audioManifest = null, audioManifestPromise = null;
var cancelAudioManifestLoad = null;
var speakToken = 0, spriteAudio = null;
var speechSession = { active:false, paused:false, text:"", status:"", skipped:[] };
var audioReady = {}, audioDownloading = {}, audioDownloadErrors = {};
var audioDownloadProgress = {}, voiceDownloadPromises = {}, voicePersistenceRequested = false;
var voiceDownloadControllers = {};
var voicePersistenceGranted = false;
var audioReadinessRevision = {};
var voiceReadinessKnown = {}, voiceNoticeDismissed = false;
var AUDIO_CACHE = "bridgewords-audio-v49";
var VOICE_PRIMER = "data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==";
// Mobile browsers may drop media permission after an asynchronous manifest
// load. Start a short, muted in-memory sound during the tap on the same
// element that will play the selected recording. It contains no user data.
function primeSpriteAudio() {
  if (typeof Audio === "undefined") return;
  var a = spriteAudio || (spriteAudio = new Audio());
  a.muted = a.loop = true;
  if (a.src !== VOICE_PRIMER) a.src = VOICE_PRIMER;
  try { a.play().catch(function () {}); } catch (e) {}
}
localize({
  previewPatientVoice:["Preview my language","试听我的语言","Probar mi idioma","تجربة لغتي","Écouter ma langue","Nghe thử tiếng của tôi"],
  previewClinicVoice:["Preview staff language","试听医护语言","Probar idioma del personal","تجربة لغة الطاقم","Écouter la langue du personnel","Nghe thử tiếng nhân viên"],
  downloadVoiceHint:["Save voices before losing internet. Typed notes use this device’s voice only.","离线前请下载所需语言。手写补充只使用设备本地语音。","Descargue cada idioma para usarlo sin conexión. Las notas escritas solo usan voz local.","نزّل اللغات قبل العمل دون إنترنت. تستخدم الملاحظات المكتوبة صوتًا محليًا فقط.","Téléchargez les langues avant de passer hors ligne. Les notes saisies utilisent une voix locale.","Tải ngôn ngữ trước khi ngoại tuyến. Ghi chú nhập chỉ dùng giọng nói trên máy."],
  voiceDownload:["Download","下载","Descargar","تنزيل","Télécharger","Tải xuống"],
  voiceNoticeTitle:["Save voices before you need them","建议先下载语音","Descargue las voces antes de necesitarlas","نزّل الأصوات قبل الحاجة إليها","Téléchargez les voix à l’avance","Nên tải giọng nói trước"],
  voiceNoticeHint:["Read aloud without internet. You can use text now.","下载后可离线朗读，也可直接使用文字卡片。","Para escuchar sin conexión. Puede seguir usando el texto.","للاستماع دون إنترنت. يمكنك استخدام النص الآن.","Pour écouter hors ligne. Le texte reste utilisable.","Đọc ngoại tuyến. Bạn vẫn có thể dùng thẻ chữ ngay."],
  voiceNoticeAction:["Download selected voices","下载所选语音","Descargar voces elegidas","تنزيل الأصوات المختارة","Télécharger les voix choisies","Tải giọng đã chọn"],
  voiceNoticeDismiss:["Hide reminder","收起提示","Ocultar aviso","إخفاء التذكير","Masquer ce rappel","Ẩn nhắc nhở"],
  voiceReady:["Ready without internet","离线语音已就绪","Audio sin conexión listo","الصوت جاهز دون إنترنت","Audio hors ligne prêt","Đã sẵn sàng ngoại tuyến"],
  voiceNotReady:["Voice not downloaded","尚未下载语音","Audio sin descargar","الصوت غير منزّل","Audio non téléchargé","Chưa tải giọng nói"],
  voiceDownloading:["Downloading…","下载中…","Descargando…","جارٍ التنزيل…","Téléchargement…","Đang tải…"],
  voiceChecking:["Checking download…","正在校验…","Verificando…","جارٍ التحقق…","Vérification…","Đang kiểm tra…"],
  voiceWaitDownload:["Please wait, then tap Play.","下载完成后，再点播放。","Espere y pulse reproducir.","انتظر ثم اضغط تشغيل.","Patientez, puis lancez la lecture.","Chờ tải xong rồi chạm phát."],
  voiceStoredHint:["Saved in this browser for reuse after refresh. Clearing site data removes voices.","语音保存在此浏览器，刷新可复用；清理网站数据后需重新下载。","Guardado en este navegador tras actualizar. Borrar los datos elimina las voces.","يُحفظ الصوت في هذا المتصفح بعد التحديث. مسح بيانات الموقع يحذفه.","Conservé dans ce navigateur après actualisation. Effacer les données supprime les voix.","Lưu trong trình duyệt để dùng sau khi tải lại. Xóa dữ liệu web sẽ xóa giọng."],
  voicePersistentHint:["Browser storage protection enabled.","已启用浏览器持久存储。","Protección de almacenamiento activada.","تم تفعيل التخزين الدائم.","Stockage persistant activé.","Đã bật lưu trữ lâu dài."],
  voiceDownloadFailed:["Download failed. Retry.","下载失败，请重试。","Error al descargar. Reintente.","تعذر التنزيل. أعد المحاولة.","Échec du téléchargement. Réessayez.","Tải thất bại. Thử lại."],
  voiceCore:["Core phrases only","仅包含基础短句","Solo frases básicas","عبارات أساسية فقط","Phrases de base uniquement","Chỉ có câu cơ bản"],
  voicePlaying:["Playing","正在朗读","Reproduciendo","جارٍ التشغيل","Lecture en cours","Đang phát"],
  voicePaused:["Paused","已暂停","En pausa","متوقف مؤقتًا","En pause","Đã tạm dừng"],
  voiceDone:["Playback finished","朗读已结束","Reproducción terminada","انتهى التشغيل","Lecture terminée","Đã phát xong"],
  voiceSkipped:["This part was not read aloud. Check the text below.","以下内容未读出，请查看文字。","Esta parte no se leyó en voz alta. Revise el texto de abajo.","لم يُقرأ هذا الجزء بصوت عالٍ. راجع النص أدناه.","Cette partie n’a pas été lue. Vérifiez le texte ci-dessous.","Phần này chưa được đọc. Hãy xem nội dung bên dưới."],
  voicePause:["Pause","暂停","Pausar","إيقاف مؤقت","Pause","Tạm dừng"],
  voiceResume:["Resume","继续","Continuar","استئناف","Reprendre","Tiếp tục"],
  voiceStop:["Stop","停止","Detener","إيقاف","Arrêter","Dừng"],
  voiceClose:["Close playback","关闭播放面板","Cerrar reproducción","إغلاق التشغيل","Fermer la lecture","Đóng phát âm"],
  deviceVoiceHint:["Device voices for extra text","补充文字可用的系统语音","Voces del dispositivo para texto adicional","أصوات الجهاز للنص الإضافي","Voix de l’appareil pour le texte ajouté","Giọng máy cho nội dung bổ sung"],
  textReady:["Text ready without internet","文字可离线使用","Texto listo sin conexión","النص جاهز دون إنترنت","Texte prêt hors ligne","Văn bản có sẵn ngoại tuyến"],
  textPending:["Text storage not confirmed","尚未确认文字离线可用","Texto sin conexión sin confirmar","لم يتأكد حفظ النص","Texte hors ligne non confirmé","Chưa xác nhận lưu văn bản"],
  webOnline:["Online","已联网","En línea","متصل","En ligne","Có mạng"],
  webOffline:["No internet","当前离线","Sin conexión","دون إنترنت","Hors ligne","Ngoại tuyến"]
});
localize({
  soundGuideTitle:["Optional sound check","声音使用提示（可跳过）","Prueba de sonido opcional","تجربة الصوت اختيارية","Essai du son facultatif","Thử âm thanh nếu muốn"],
  soundGuideHint:["Try a sample. The first play may take a few seconds.","点一下试听。第一次可能需要等几秒。","Pruebe una frase. La primera vez puede tardar unos segundos.","جرّب عبارة. قد يستغرق التشغيل الأول بضع ثوانٍ.","Essayez une phrase. La première lecture peut prendre quelques secondes.","Nghe thử một câu. Lần đầu có thể mất vài giây."],
  soundGuideHeard:["I heard it","听到了","Lo oí","سمعت الصوت","J’ai entendu","Tôi đã nghe thấy"],
  soundGuideLater:["Later","稍后再试","Más tarde","لاحقًا","Plus tard","Để sau"],
  soundGuideNoSound:["No sound?","没声音怎么办？","¿Sin sonido?","لا يوجد صوت؟","Pas de son ?","Không có tiếng?"],
  soundGuideFix:["Raise media volume. Check internet. Tap again. Still silent? Show the card.","调高媒体音量，检查网络，再点一次试听。仍没声音时，请直接出示文字卡片。","Suba el volumen multimedia. Revise internet. Toque otra vez. ¿Sigue sin sonido? Muestre la tarjeta.","ارفع صوت الوسائط. تحقق من الإنترنت واضغط مجددًا. إذا لم تسمع، أرِ البطاقة.","Montez le volume multimédia. Vérifiez internet. Réessayez. Toujours sans son ? Montrez la carte.","Tăng âm lượng phương tiện. Kiểm tra mạng rồi thử lại. Vẫn im lặng? Đưa thẻ chữ."],
  soundGuideBrowser:["Inside another app? Open this page in your phone’s browser.","在微信等应用内打开时，可改用手机浏览器打开此页再试。","¿Está en otra aplicación? Abra esta página en el navegador del teléfono.","داخل تطبيق آخر؟ افتح الصفحة في متصفح الهاتف.","Dans une autre application ? Ouvrez cette page dans le navigateur du téléphone.","Đang mở trong ứng dụng khác? Hãy mở trang bằng trình duyệt điện thoại."],
  soundGuideUrgent:["In a hurry? Show your card. Sound is optional.","情况紧急？直接出示文字卡片，无需先试听。","¿Es urgente? Muestre la tarjeta. El sonido es opcional.","حالة عاجلة؟ أرِ البطاقة مباشرة. تجربة الصوت اختيارية.","C’est urgent ? Montrez la carte. Le son est facultatif.","Đang khẩn cấp? Đưa thẻ chữ ngay. Không cần thử âm thanh."],
  voicePreparing:["Preparing audio…","正在准备语音…","Preparando audio…","جارٍ تجهيز الصوت…","Préparation du son…","Đang chuẩn bị âm thanh…"]
});
localize({
  voiceNotStarted:["Tap once more to play","请再点一次播放","Toque otra vez para escuchar","اضغط مرة أخرى للتشغيل","Touchez encore pour écouter","Chạm lần nữa để phát"],
  voiceStillSilent:["Still no sound","仍未出声","Sigue sin sonido","لا يزال بلا صوت","Toujours sans son","Vẫn chưa có tiếng"],
  voiceHeardQuestion:["Did you hear it?","听到声音了吗？","¿Lo oyó?","هل سمعت الصوت؟","Avez-vous entendu ?","Bạn đã nghe thấy chưa?"],
  voiceVolumeHint:["No sound? Turn up media volume.","没听到？请调高媒体音量。","¿No lo oye? Suba el volumen multimedia.","لا تسمع؟ ارفع صوت الوسائط.","Pas de son ? Montez le volume multimédia.","Không nghe thấy? Tăng âm lượng phương tiện."],
  voiceUnheard:["I cannot hear it","没听到","No lo oigo","لا أسمع","Je n’entends pas","Tôi không nghe thấy"],
  voiceCheckNetwork:["Check your internet connection.","请检查网络连接。","Revise la conexión a internet.","تحقق من الاتصال بالإنترنت.","Vérifiez la connexion internet.","Kiểm tra kết nối mạng."],
  voicePlaying:["Playing","正在播放","Reproduciendo","جارٍ التشغيل","Lecture en cours","Đang phát"],
  staffVoiceSkipped:["Some words were not read","部分内容未朗读","Parte del texto no se leyó","بعض الكلام لم يُقرأ","Une partie n’a pas été lue","Một phần chưa được đọc"],
  retrySpeech:["Try again","再试一次","Reintentar","حاول مجددًا","Réessayer","Thử lại"],
  speechText:["Show text","出示文字","Mostrar texto","إظهار النص","Montrer le texte","Đưa thẻ chữ"],
  welcomeTitle:["How to use","三步使用","Cómo usar","طريقة الاستخدام","Comment utiliser","Cách dùng"],
  stepLang:["Choose language","选语言","Elija idioma","اختر اللغة","Choisir la langue","Chọn ngôn ngữ"],
  stepTap:["Choose symptoms","选症状","Elija síntomas","اختر الأعراض","Choisir les symptômes","Chọn triệu chứng"],
  stepShow:["Show staff","给医护看","Muestre al personal","أرِ الطاقم","Montrer au personnel","Cho nhân viên xem"],
  showStaff:["Show staff","给医护看","Mostrar al personal","أرِ الطاقم","Montrer au personnel","Cho nhân viên xem"],
  showCardNow:["Show staff","给医护看","Mostrar al personal","أرِ الطاقم","Montrer au personnel","Cho nhân viên xem"],
  soundGuideTitle:["Sound help","声音帮助","Ayuda con el sonido","المساعدة بالصوت","Aide pour le son","Trợ giúp âm thanh"],
  soundGuideHint:["Try a sample. Wait a few seconds.","点一下试听，稍等几秒。","Pruebe una frase. Espere unos segundos.","جرّب عبارة وانتظر بضع ثوانٍ.","Essayez une phrase. Attendez quelques secondes.","Nghe thử và đợi vài giây."],
  soundGuideLater:["Close help","收起帮助","Cerrar ayuda","إغلاق المساعدة","Fermer l’aide","Đóng trợ giúp"],
  soundGuideFix:["Turn up media volume, then try again.","调高媒体音量，再试一次。","Suba el volumen multimedia y reintente.","ارفع صوت الوسائط وحاول مجددًا.","Montez le volume multimédia et réessayez.","Tăng âm lượng phương tiện rồi thử lại."],
  soundGuideUrgent:["Urgent? Show text now.","情况紧急？直接出示文字。","¿Es urgente? Muestre el texto.","حالة عاجلة؟ أرِ النص الآن.","Urgent ? Montrez le texte.","Khẩn cấp? Đưa thẻ chữ ngay."]
});
var soundGuideLanguage="";
function renderSoundGuide() {
  var guide=$("sound-guide"), s=STR[state.patientLang];
  guide.hidden=state.deafMode;
  if(state.emergency || state.sharedCard || state.kiosk)guide.open=false;
  if(soundGuideLanguage!==state.clinicLang){
    soundGuideLanguage=state.clinicLang;
    $("sound-guide-heard").hidden=true;
    $("sound-guide-sample").hidden=true;
  }
  $("sound-guide-play").textContent="🔊 "+s.previewClinicVoice+" · "+LANG_META[state.clinicLang].name;
  $("sound-guide-sample").textContent=STR[state.clinicLang].help;
  setLangDir($("sound-guide-sample"),state.clinicLang);
}
function closeSoundGuide() {
  if(speechSession.source==="sound-check")stopSpeech();
  $("sound-guide").open=false;
  $("sound-guide-heard").hidden=true;
  $("sound-guide-sample").hidden=true;
  if(!state.kiosk)storage.set("bridgewords.soundGuide","1");
  document.querySelector("#sound-guide > summary").focus({preventScroll:true});
}
var heardLanguages={};
function reportUnheard() {
  var retry=speechSession.replay, attempt=speechSession.attempt, lang=speechSession.lang;
  if(!retry)return;
  if(!attempt){retry();return;}
  var card=speechSession.card, source=speechSession.source, segments=speechSession.segments, returnFocus=speechSession.returnFocus;
  stopSpeech();
  Object.assign(speechSession,{lang:lang,card:card,source:source,segments:segments,returnFocus:returnFocus,attempt:attempt,replay:retry,retry:retry,
    troubleshoot:true,status:STR[state.patientLang].voiceStillSilent});
  renderSpeechPlayer();
}
function confirmHeard() {
  heardLanguages[speechSession.lang]=true;
  if(speechSession.active){renderSpeechPlayer();return;}
  dismissSpeechPlayer();
}
function dismissSpeechPlayer() {
  var target=speechSession.returnFocus;
  var fallback=$($("staff-overlay").hidden ? "sticky-speak" : "staff-speak");
  stopSpeech();showSpeechStatus("");
  if(!target || target===document.body || target===document.documentElement || !target.isConnected || target.disabled ||
      target.closest("[hidden],[inert]") || !target.getClientRects().length)target=fallback;
  if(target && !target.closest("[hidden],[inert]"))target.focus({preventScroll:true});
}
function speechStarted() {
  speechSession.ready=true;speechSession.hadAudio=true;renderSpeechPlayer();
}
function voiceTransferText(lang) {
  var p=audioDownloadProgress[lang],s=STR[state.patientLang];
  if(!p)return s.voiceDownloading;
  return (p.phase==="checking"?s.voiceChecking:s.voiceDownloading)+
    (p.total>0?" "+Math.min(p.phase==="checking"?100:99,Math.floor(p.received/p.total*100))+"%":"");
}
function updateSpeechTransfer(el) {
  var waiting=!!(audioDownloading[speechSession.lang] && !speechSession.hadAudio &&
    (speechSession.retry || speechSession.active && !speechSession.ready));
  var progress=el.querySelector(".speech-download-progress"),hint=el.querySelector(".speech-download-hint");
  progress.hidden=hint.hidden=!waiting;
  el.setAttribute("aria-busy",waiting?"true":"false");
  var retry=el.querySelector('[data-speech-action="retry"]');
  if(retry){retry.disabled=waiting;retry.textContent=waiting?STR[state.patientLang].voiceDownloading:STR[state.patientLang].retrySpeech;}
  if(!waiting)return;
  var p=audioDownloadProgress[speechSession.lang];
  if(p && p.total>0){progress.max=p.total;progress.value=Math.min(p.received,p.total);}else progress.removeAttribute("value");
  hint.textContent=STR[state.patientLang].voiceWaitDownload;
  if(speechSession.retry)el.querySelector("strong").textContent=voiceTransferText(speechSession.lang);
}
function renderPageSpeechPlayer() {
  if(typeof document==="undefined")return;
  var el=$("speech-player"),bar=$("sticky-bar"),read=$("sticky-speak");
  if(!el || !bar || !read)return;
  var s=STR[state.patientLang],inStaff=!$("staff-overlay").hidden;
  var clinic=!!pendingRestore || document.body.classList.contains("clinic-mode");
  var test=speechSession.source==="sound-check";
  var hearing=!!(test && speechSession.replay && !heardLanguages[speechSession.lang] && speechSession.hadAudio && !speechSession.retry && !speechSession.skipped.length);
  var visible=!inStaff && !!(speechSession.active || speechSession.retry || speechSession.skipped.length || hearing);
  var active=visible && speechSession.active,retry=visible && !active && speechSession.retry;
  var lang=visible?speechSession.lang:state.clinicLang;
  [[read,active,retry,"speakLabel"],[$("speak"),active&&speechSession.card,retry&&speechSession.card,"speakAloud"]].forEach(function(entry){
    var button=entry[0],playing=entry[1],failed=entry[2],waiting=!!(failed&&audioDownloading[speechSession.lang]);
    var action=state.deafMode?"showTextInstead":playing?(speechSession.paused?"voiceResume":"voicePause"):failed?(waiting?"voiceDownloading":"retrySpeech"):entry[3];
    var voice=playing||failed||button===read&&visible?lang:state.clinicLang;
    button.querySelector("span").textContent=s[action];
    var language=button.querySelector(".speech-language");
    if(language){language.textContent=LANG_META[voice].name;setLangDir(language,voice);}
    button.setAttribute("aria-label",s[action]+" · "+LANG_META[voice].name);button.disabled=waiting;
    if(button.id==="speak"){
      button.querySelector("svg").toggleAttribute("hidden",state.deafMode);
      button.querySelector("path").setAttribute("d",playing?(speechSession.paused?"m9 5 11 7-11 7Z":"M8 5v14M16 5v14"):failed?"M20 7v5h-5M19 12a7 7 0 1 0-2 5":"M4 9h4l5-4v14l-5-4H4zM17 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14");
    }
  });
  if(!clinic && (active || retry))read.dataset.speechAction=active?(speechSession.paused?"resume":"pause"):"retry";else delete read.dataset.speechAction;
  bar.classList.toggle("has-speech",visible);
  var wasFocused=el.contains(document.activeElement);
  el.hidden=!visible;
  if(!visible){
    el.textContent="";el.dataset.mode="";
    if(wasFocused){var target=speechSession.returnFocus;if(!target || !target.isConnected || !target.getClientRects().length || target.closest("[hidden],[inert]"))target=clinic?$("speak-question"):read;if(target && !target.disabled)target.focus({preventScroll:true});}
    return;
  }
  var subject=test?s.voiceTest:speechSession.source==="question"?s.playCurrentQuestion:speechSession.card?s.cardPlay:"";
  var heading=active?(speechSession.paused?s.voicePaused:speechSession.ready?s.voicePlaying:s.voicePreparing)+
    (subject?" · "+subject:"")+" · "+LANG_META[lang].name+(speechSession.total?" · "+speechSession.index+" / "+speechSession.total:""):
    hearing?s.voiceHeardQuestion:speechSession.skipped.length && !retry?s.staffVoiceSkipped:speechSession.status;
  var mode=(active?(speechSession.paused?"paused":"active"):"done")+":"+clinic+":"+test;
  if(active && el.dataset.mode===mode){
    el.querySelector("strong").textContent=heading;
    el.querySelector(".speech-current").textContent=speechSession.text;
    updateSpeechTransfer(el);return;
  }
  var wasOpen=el.querySelector(".speech-context") && el.querySelector(".speech-context").open;
  el.textContent="";el.dataset.mode=mode;
  el.classList.toggle("speech-retry",!!retry);el.classList.toggle("speech-check",!!(hearing&&!active));
  setLangDir(el,state.patientLang);
  var context=document.createElement("details");context.className="speech-context";context.open=!!wasOpen;
  var summary=document.createElement("summary"),title=document.createElement("strong");title.textContent=heading;summary.appendChild(title);context.appendChild(summary);
  var body=document.createElement("div");body.className="speech-context-body";
  var text=document.createElement("p");text.className="speech-current";text.textContent=speechSession.text;setLangDir(text,lang);body.appendChild(text);
  var hint=document.createElement("p");hint.className="speech-hearing-hint";hint.textContent=s.voiceVolumeHint;body.appendChild(hint);
  var token=speakToken;
  function button(host,label,fn,action){var b=document.createElement("button");b.type="button";b.textContent=label;if(action)b.dataset.speechAction=action;b.addEventListener("click",fn);host.appendChild(b);return b;}
  function unheard(){if(token===speakToken)reportUnheard();}
  if(active && speechSession.replay && !retry)button(body,s.voiceUnheard,unheard,"unheard");
  if(speechSession.troubleshoot){var help=document.createElement("div");help.className="speech-troubleshoot";var advice=document.createElement("p");advice.textContent=s.soundGuideFix+" "+s.soundGuideBrowser;help.appendChild(advice);body.appendChild(help);}
  context.appendChild(body);el.appendChild(context);
  var controls=document.createElement("div");controls.className="speech-controls";
  if(active){
    if(clinic)button(controls,speechSession.paused?s.voiceResume:s.voicePause,toggleSpeechPause,"pause");
    button(controls,s.voiceStop,dismissSpeechPlayer,"stop");
  }else if(hearing){
    button(controls,s.soundGuideHeard,function(){if(token===speakToken)confirmHeard();},"heard");
    button(controls,s.voiceUnheard,unheard,"unheard");
  }else if(retry && clinic){
    var replay=retry;
    button(controls,s.retrySpeech,function(){if(speechSession.retry===replay && !audioDownloading[lang])replay();},"retry");
    if(speechSession.troubleshoot && speechSession.card)button(controls,s.speechText,function(){if(token===speakToken){stopSpeech();showToStaff();}},"text");
  }
  el.appendChild(controls);
  if(!active){var close=button(el,s.voiceClose,dismissSpeechPlayer);close.className="speech-dismiss";close.setAttribute("aria-label",s.voiceClose);close.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';}
  var progress=document.createElement("progress");progress.className="speech-download-progress";progress.hidden=true;progress.setAttribute("aria-label",s.voiceDownloading);el.appendChild(progress);
  var transferHint=document.createElement("p");transferHint.className="speech-download-hint";transferHint.hidden=true;el.appendChild(transferHint);
  if(speechSession.skipped.length && (!retry || speechSession.skipped.some(function(item){return item.urgent;}))){
    var unread=document.createElement("div");unread.className="speech-unspoken";
    var notice=document.createElement("p");notice.textContent=s.voiceSkipped;unread.appendChild(notice);
    [true,false].forEach(function(urgent){var lines=speechSession.skipped.filter(function(item){return item.urgent===urgent;});if(!lines.length)return;
      var detail=document.createElement("details"),label=document.createElement("summary"),list=document.createElement("p");setLangDir(detail,lang);label.textContent=LANG_META[lang].name+" ("+lines.length+")";list.textContent=lines.map(function(item){return item.text;}).join("\n");
      if(urgent){detail.open=true;detail.className="urgent-skipped";}detail.appendChild(label);detail.appendChild(list);unread.appendChild(detail);
    });el.appendChild(unread);
  }
  updateSpeechTransfer(el);
}
function readPageCard() {
  var current=speechSession.card || this===$("sticky-speak");
  if(current && speechSession.active){toggleSpeechPause();return;}
  if(current && speechSession.retry){if(!audioDownloading[speechSession.lang])speechSession.retry();return;}
  var msg=buildMessage(state.clinicLang);speakSegments(msg.speakParts,state.clinicLang);
}
function renderSpeechPlayer() {
  $("staff-overlay").classList.toggle("question-playing",speechSession.active && speechSession.source==="question");
  if (typeof document === "undefined") return;
  renderPageSpeechPlayer();
  var s = STR[state.patientLang];
  ["staff-speech-player"].forEach(function(id){
    var el=$(id); if(!el)return;
    var overlay=$("staff-overlay"), inStaff=overlay && !overlay.hidden;
    var merged=inStaff && !handoffMode;
    var unread=$("staff-unspoken");
    if(unread && (!inStaff || !speechSession.skipped.length)){unread.hidden=true;unread.textContent="";}
    el.hidden=!(speechSession.active || speechSession.retry || speechSession.skipped.length) || !inStaff;
    var playerHeading=speechSession.active?(speechSession.paused?s.voicePaused:speechSession.ready?s.voicePlaying:s.voicePreparing)+" · "+LANG_META[speechSession.lang].name+(speechSession.total?" · "+speechSession.index+" / "+speechSession.total:""):speechSession.status;
    if (!el.hidden && speechSession.active && el.dataset.mode === (speechSession.paused?"paused":"active")) {
      el.querySelector("strong").textContent=playerHeading;
      el.querySelector(".speech-current").textContent=speechSession.text;
      updateSpeechTransfer(el);
      return;
    }
    el.dataset.mode=el.hidden?"":speechSession.active?(speechSession.paused?"paused":"active"):"done";
    el.classList.toggle("speech-retry",!!speechSession.retry);
    el.innerHTML=""; if(el.hidden)return;
    if(unread){unread.textContent="";unread.hidden=true;}
    setLangDir(el, state.patientLang);
    var title=document.createElement("strong");
    title.textContent=playerHeading;
    el.appendChild(title);
    var transferProgress=document.createElement("progress");transferProgress.className="speech-download-progress";
    transferProgress.setAttribute("aria-label",s.voiceDownloading);transferProgress.hidden=true;el.appendChild(transferProgress);
    var transferHint=document.createElement("p");transferHint.className="speech-download-hint";transferHint.hidden=true;el.appendChild(transferHint);
    var text=document.createElement("p");text.className="speech-current";
    setLangDir(text, speechSession.lang);
    text.textContent=speechSession.text;if(!speechSession.retry)el.appendChild(text);
    if(speechSession.skipped.length && (!speechSession.retry || speechSession.skipped.some(function(item){return item.urgent;}))){
      appendBilingual(title,s.staffVoiceSkipped,STR[state.clinicLang].staffVoiceSkipped);
      var skippedHost=unread;
      skippedHost.hidden=false;var notice=document.createElement("p");appendBilingual(notice,s.voiceSkipped,STR[state.clinicLang].voiceSkipped);skippedHost.appendChild(notice);
      // Only the actual emergency phrase is safe to expand automatically.
      // A single request can also contain unspoken personal notes.
      [true, false].forEach(function (urgent) {
        var lines = speechSession.skipped.filter(function (item) { return item.urgent === urgent; });
        if (!lines.length) return;
        var detail=document.createElement("details"),summary=document.createElement("summary"),list=document.createElement("p");
        setLangDir(detail, speechSession.lang);
        setLangDir(list, speechSession.lang);
        summary.textContent=LANG_META[speechSession.lang].name + " (" + lines.length + ")";
        list.textContent=lines.map(function(item){return item.text;}).join("\n");
        if (urgent) {detail.open=true;detail.className="urgent-skipped";}
        detail.appendChild(summary);detail.appendChild(list);skippedHost.appendChild(detail);
      });
    }
    var controls=document.createElement("div");controls.className="speech-controls";
    function button(label,fn,action){var b=document.createElement("button");b.type="button";b.textContent=label;if(action)b.dataset.speechAction=action;b.addEventListener("click",fn);controls.appendChild(b);}
    var retry=speechSession.retry;
    if(retry){
      if(speechSession.troubleshoot){
        var help=document.createElement("div");help.className="speech-troubleshoot";
        var volume=document.createElement("p");volume.textContent=s.soundGuideFix;help.appendChild(volume);
        unread.hidden=false;unread.appendChild(help);
      }
      if(!merged)button(s.retrySpeech,function(){if(speechSession.retry===retry && !audioDownloading[speechSession.lang])retry();},"retry");
    }else if(!merged){
    if(speechSession.active)button(speechSession.paused?s.voiceResume:s.voicePause,toggleSpeechPause,"pause");
    button(speechSession.active?s.voiceStop:s.voiceClose,dismissSpeechPlayer,"stop");
    }
    if(retry || speechSession.skipped.length){
      var close=document.createElement("button");close.type="button";close.className="speech-dismiss";close.textContent="×";close.setAttribute("aria-label",s.voiceClose);
      close.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';
      close.addEventListener("click",dismissSpeechPlayer);el.appendChild(close);
    }
    el.appendChild(controls);
    updateSpeechTransfer(el);
  });
  renderStaffActions();
}
function toggleSpeechPause(){
  if(!speechSession.active)return;
  var token=speakToken, player=document.activeElement.closest(".speech-player");
  speechSession.paused=!speechSession.paused;
  try{
    if(speechSession.paused){if(spriteAudio)spriteAudio.pause();if(window.speechSynthesis)window.speechSynthesis.pause();}
    else {if(window.speechSynthesis)window.speechSynthesis.resume();if(speechSession.mode==="clip" && spriteAudio && spriteAudio.onplaying){
      var play=spriteAudio.play();
      if(play && play.catch)play.catch(function(){if(token===speakToken && !speechSession.paused)stopSpeech();});
    }}
  }catch(e){stopSpeech();}
  renderSpeechPlayer();
  if(player){var control=player.querySelector('.speech-controls [data-speech-action="pause"],.speech-controls button');if(control)control.focus({preventScroll:true});}
}
function sensitiveSpeech(text){
  var clean=normalizeSpeechText(text);
  return [state.allergyText,state.medText,state.showKind === "typed" || state.showKind === "address" ? state.showText : "",state.spellText].some(function(value){
    var secret=normalizeSpeechText(value||"");return secret && clean && (secret.indexOf(clean)>=0 || clean.indexOf(secret)>=0);
  });
}
function renderVoiceDownloads(){
  var wrap=$("voice-downloads");if(!wrap)return;
  var s=STR[state.patientLang];
  $("voice-preview-patient").textContent=s.previewPatientVoice+" · "+LANG_META[state.patientLang].name;
  $("voice-preview-clinic").textContent=s.previewClinicVoice+" · "+LANG_META[state.clinicLang].name;
  Object.keys(LANG_META).forEach(function(lang){
    var row=wrap.querySelector('[data-voice-language="'+lang+'"]');
    if(!row){
      row=document.createElement("div");row.className="voice-download-row";row.dataset.voiceLanguage=lang;
      var text=document.createElement("span");text.setAttribute("role","status");row.appendChild(text);
      var meter=document.createElement("progress");meter.hidden=true;row.appendChild(meter);
      if(!window.__BW_CORE_AUDIO__){
        var button=document.createElement("button");button.type="button";button.className="ghost";
        button.setAttribute("data-download-language",lang);button.addEventListener("click",function(){downloadVoice(lang);});row.appendChild(button);
      }
      wrap.appendChild(row);
    }
    var label=row.querySelector("span"),progress=row.querySelector("progress");
    var offlineVoiceReady = !!window.__BW_CORE_AUDIO__ || (!!navigator.serviceWorker && !!navigator.serviceWorker.controller);
    label.textContent=LANG_META[lang].name+" · "+(window.__BW_CORE_AUDIO__?s.voiceCore:audioDownloading[lang]?voiceTransferText(lang):offlineVoiceReady && audioReady[lang]?s.voiceReady:audioDownloadErrors[lang]?s.voiceDownloadFailed:s.voiceNotReady);
    progress.hidden=!audioDownloading[lang];progress.setAttribute("aria-label",LANG_META[lang].name+" · "+s.voiceDownloading);
    row.setAttribute("aria-busy",audioDownloading[lang]?"true":"false");
    var p=audioDownloadProgress[lang];
    if(p && p.total>0){progress.max=p.total;progress.value=Math.min(p.received,p.total);}else progress.removeAttribute("value");
    if(!window.__BW_CORE_AUDIO__){
      var button=row.querySelector("button");
      button.textContent=(audioDownloading[lang]?s.voiceDownloading:audioReady[lang]?s.voiceReady:s.voiceDownload)+" · "+LANG_META[lang].name;
      button.disabled=!!audioReady[lang] || !!audioDownloading[lang] || !("caches" in window) || location.protocol === "file:" || !offlineVoiceReady;
    }
  });
  var hint=$("voice-storage-hint");
  if(hint){hint.hidden=!!window.__BW_CORE_AUDIO__;hint.textContent=s.voiceStoredHint+(voicePersistenceGranted?" "+s.voicePersistentHint:"");}
  renderVoiceNotice();
  renderTaskSummary();
}
function selectedVoiceLanguages(){return [state.patientLang,state.clinicLang].filter(function(lang,i,list){return list.indexOf(lang)===i;});}
function renderVoiceNotice(){
  var notice=$("voice-notice");if(!notice)return;
  var langs=selectedVoiceLanguages(),missing=langs.filter(function(lang){return !audioReady[lang];});
  var busy=missing.some(function(lang){return !!audioDownloading[lang];});
  var hide=voiceNoticeDismissed || window.__BW_CORE_AUDIO__ || state.deafMode || state.kiosk || state.sharedCard || state.emergency ||
    document.body.classList.contains("clinic-mode") || !navigator.serviceWorker || !navigator.serviceWorker.controller || !("caches" in window) ||
    !missing.length || !busy && (navigator.onLine===false || !langs.every(function(lang){return voiceReadinessKnown[lang];}));
  if(hide && notice.contains(document.activeElement))$("lang-heading").focus({preventScroll:true});
  notice.hidden=!!hide;if(hide)return;
  var s=STR[state.patientLang],total=0,received=0;
  langs.forEach(function(lang){
    var info=audioManifest && audioManifest[lang],p=audioDownloadProgress[lang];
    if(info){total+=info.bytes;received+=audioReady[lang]?info.bytes:p?Math.min(p.received,info.bytes):0;}
  });
  $("voice-notice-summary").textContent=busy?s.voiceDownloading:s.voiceOptional;
  if(busy)notice.open=true;
  $("voice-notice-title").textContent=busy?s.voiceDownloading:s.voiceNoticeTitle;
  $("voice-notice-hint").textContent=s.voiceNoticeHint;
  $("voice-notice-languages").textContent=(busy?langs:missing).map(function(lang){return LANG_META[lang].name;}).join(" · ")+
    (busy && total?" · "+Math.min(99,Math.floor(received/total*100))+"%":"");
  var progress=$("voice-notice-progress");progress.hidden=!busy;progress.setAttribute("aria-label",s.voiceDownloading);
  if(total){progress.max=total;progress.value=received;}else progress.removeAttribute("value");
  var download=$("voice-notice-download");download.disabled=busy;download.textContent=busy?s.voiceDownloading:s.voiceNoticeAction;
  $("voice-notice-dismiss").textContent=s.voiceNoticeDismiss;
  notice.setAttribute("aria-busy",busy?"true":"false");
}
function requestVoicePersistence() {
  if(voicePersistenceRequested || !navigator.storage || !navigator.storage.persist)return;
  voicePersistenceRequested=true;
  try{Promise.resolve(navigator.storage.persist()).then(function(ok){voicePersistenceGranted=!!ok;renderVoiceDownloads();}).catch(function(){});}catch(e){}
}
function receiveVoiceTransfer(e) {
  var data=e.data;
  if(!data || e.source!==navigator.serviceWorker.controller || !audioManifest)return;
  if(data.type==="BW_AUDIO_SNAPSHOT" && Array.isArray(data.states) && Number.isFinite(data.revision)){
    var active={};
    data.states.forEach(function(item){active[item.file]=true;receiveVoiceTransfer({source:e.source,data:item});});
    Object.keys(audioDownloading).forEach(function(lang){
      var old=audioDownloadProgress[lang];
      if(!audioDownloading[lang] || !old || old.revision>data.revision || active[old.file])return;
      if(voiceDownloadControllers[lang])voiceDownloadControllers[lang].abort();
      audioDownloading[lang]=false;audioDownloadErrors[lang]=!audioReady[lang];
      audioDownloadProgress[lang]=Object.assign({},old,{phase:audioReady[lang]?"ready":"error",revision:data.revision});
      refreshVoiceReadiness(lang);
    });
    renderVoiceDownloads();renderSpeechPlayer();return;
  }
  if(data.type!=="BW_AUDIO_PROGRESS")return;
  var lang=Object.keys(audioManifest).filter(function(key){return audioManifest[key].file===data.file;})[0];
  if(!lang || ["downloading","checking","ready","error"].indexOf(data.phase)<0 ||
      data.total!==audioManifest[lang].bytes || !Number.isFinite(data.received) || data.received<0 || data.received>data.total || !Number.isFinite(data.revision))return;
  if(audioDownloadProgress[lang] && data.revision<=audioDownloadProgress[lang].revision)return;
  audioDownloadProgress[lang]=data;
  audioDownloading[lang]=data.phase==="downloading" || data.phase==="checking";
  audioDownloadErrors[lang]=data.phase==="error";
  if(data.phase==="ready"){nextVoiceReadinessRevision(lang);audioReady[lang]=true;voiceReadinessKnown[lang]=true;}
  renderVoiceDownloads();renderSpeechPlayer();updateOfflineBadge();
}
function requestVoiceTransferStatus() {
  if(navigator.serviceWorker && navigator.serviceWorker.controller){
    loadAudioManifest().then(function(){if(navigator.serviceWorker.controller)navigator.serviceWorker.controller.postMessage({type:"BW_AUDIO_STATUS"});});
  }
}
function validVoiceResponse(response, info){
  if(!response || response.status !== 200)return Promise.resolve(false);
  if(response.headers.get("X-BridgeWords-SHA256") === info.sha256)return Promise.resolve(true);
  return response.clone().arrayBuffer().then(function(data){
    if(data.byteLength !== info.bytes || !window.crypto || !crypto.subtle)return false;
    return crypto.subtle.digest("SHA-256",data).then(function(hash){
      return Array.from(new Uint8Array(hash)).map(function(n){return n.toString(16).padStart(2,"0");}).join("") === info.sha256;
    });
  }).catch(function(){return false;});
}
function nextVoiceReadinessRevision(lang){
  audioReadinessRevision[lang]=(audioReadinessRevision[lang]||0)+1;
  return audioReadinessRevision[lang];
}
function refreshVoiceReadiness(onlyLang){
  var revisions={};
  (onlyLang?[onlyLang]:Object.keys(LANG_META)).forEach(function(lang){
    revisions[lang]=nextVoiceReadinessRevision(lang);
  });
  if(typeof window === "undefined" || !("caches" in window))return Promise.resolve();
  // Cache Storage alone does not make a hosted file available offline. The
  // service worker must control this page so its fetch handler can serve the
  // cached MP3 after the network is gone. A first-load cache hit must not be
  // announced as ready before controllerchange.
  if (!window.__BW_CORE_AUDIO__ && (!navigator.serviceWorker || !navigator.serviceWorker.controller)) {
    Object.keys(audioReadinessRevision).forEach(nextVoiceReadinessRevision);
    Object.keys(audioReady).forEach(function(lang){ audioReady[lang] = false; });
    renderVoiceDownloads(); updateOfflineBadge();
    return Promise.resolve();
  }
  return loadAudioManifest().then(function(m){if(!m)return;return Promise.all((onlyLang?[onlyLang]:Object.keys(m)).map(function(lang){
    return caches.open(AUDIO_CACHE).then(function(c){return c.match(new URL("audio/"+m[lang].file,document.baseURI).href);})
      .then(function(hit){return validVoiceResponse(hit,m[lang]);}).then(function(ok){
        if(audioReadinessRevision[lang]===revisions[lang]){audioReady[lang]=ok;voiceReadinessKnown[lang]=true;}
      });
  }));}).then(function(){renderVoiceDownloads();updateOfflineBadge();}).catch(function(){});
}
function downloadVoice(lang){
  if(voiceDownloadPromises[lang])return voiceDownloadPromises[lang];
  if(audioDownloading[lang])return Promise.resolve();
  if (!window.__BW_CORE_AUDIO__ && (!navigator.serviceWorker || !navigator.serviceWorker.controller)) {
    audioDownloadErrors[lang] = true;
    renderVoiceDownloads();
    return Promise.resolve();
  }
  requestVoicePersistence();
  var controller=typeof AbortController!=="undefined"?new AbortController():null;
  voiceDownloadControllers[lang]=controller;
  nextVoiceReadinessRevision(lang);
  delete audioDownloadProgress[lang];
  audioDownloading[lang]=true;audioDownloadErrors[lang]=false;renderVoiceDownloads();
  var pending=loadAudioManifest().then(function(m){
    if(!m || !m[lang])throw Error("manifest");
    var url=new URL("audio/"+m[lang].file,document.baseURI).href;
    // The controlling worker serves a verified stored file before using the network.
    return fetch(url,controller?{signal:controller.signal}:{}).then(function(r){
      return validVoiceResponse(r,m[lang]).then(function(ok){
        if(!ok)throw Error("audio");
        return caches.open(AUDIO_CACHE).then(function(c){return c.put(url,r);});
      });
    });
  }).then(function(){
    // A completed download supersedes cache checks started before or during it.
    nextVoiceReadinessRevision(lang);audioReady[lang]=true;
  },function(){audioDownloadErrors[lang]=true;}).then(function(){audioDownloading[lang]=false;delete voiceDownloadPromises[lang];delete voiceDownloadControllers[lang];renderVoiceDownloads();renderSpeechPlayer();updateOfflineBadge();});
  voiceDownloadPromises[lang]=pending;
  return pending;
}
function releaseVoiceCopy() {
  if (speechSession.cancelCopy) speechSession.cancelCopy();
  if (speechSession.copyUrl) {
    URL.revokeObjectURL(speechSession.copyUrl);
    speechSession.copyUrl = null;
  }
}
// A failed Android media seek can keep failing at the same byte range.
// Use the verified whole file (served offline by sw.js when available).
function retryVoiceCopy(src, token, resume) {
  var info = audioManifest && audioManifest[speechSession.lang];
  if (!info || src !== "audio/" + info.file || typeof fetch !== "function" ||
      typeof URL.createObjectURL !== "function") return resume(src);
  var ctrl = typeof AbortController === "function" ? new AbortController() : null;
  var pending = true;
  function complete(blob) {
    if (!pending) return;
    pending = false;
    clearTimeout(timer);
    if (token !== speakToken) return;
    speechSession.cancelCopy = null;
    if (blob && blob.size === info.bytes) {
      try { speechSession.copyUrl = URL.createObjectURL(blob); } catch (e) {}
    }
    resume(speechSession.copyUrl || src);
  }
  speechSession.cancelCopy = function () {
    if (ctrl) ctrl.abort();
    complete(null);
  };
  var timer = setTimeout(speechSession.cancelCopy, 8000);
  fetch(src, ctrl ? {signal:ctrl.signal} : {}).then(function (r) {
    return validVoiceResponse(r, info).then(function (ok) { return ok ? r.blob() : null; });
  }).then(complete, function () { complete(null); });
}
function stopSpeech() {
  speakToken++;
  releaseVoiceCopy();
  if (speechSession.loadingManifest && cancelAudioManifestLoad) cancelAudioManifestLoad();
  speechSession={active:false,paused:false,text:"",status:"",skipped:[]};
  renderSpeechPlayer();
  if (spriteAudio) {
    spriteAudio.oncanplay = spriteAudio.onseeked = spriteAudio.onplaying = spriteAudio.onloadedmetadata = spriteAudio.onended = spriteAudio.onerror = null;
    spriteAudio.muted = true;
    spriteAudio.pause();
  }
  try {
    var synth = window.speechSynthesis;
    if (synth && (synth.speaking || synth.pending)) synth.cancel();
  } catch (e) {}
}
function handleSpeechVisibility() {
  if (speechSession.active && typeof document !== "undefined" && document.hidden) {
    // Background tabs throttle the sprite stop timer. Stop synchronously
    // before the browser can play beyond the selected phrase.
    stopSpeech();
    showSpeechStatus("");
  }
}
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
function audioSrcs(file) { return ["audio/" + file]; }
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
  // Compose lists and measurements from known clips, leaving free text to local voices.
  var decompose = function (part) {
    var clean = part.replace(/⚠/g, "").trim();
    if (str && (clean === str.allergyUnknown || clean === str.medsUnknown)) {
      // Use the recorded question followed by the explicit "I don't know" answer.
      var q = clean === str.allergyUnknown ? str.questions.allergy : str.questions.meds;
      var unsure = str.answers.not_sure;
      if (lookup(q) && lookup(unsure)) return [{clip:lookup(q), text:q}, {clip:lookup(unsure), text:unsure}];
    }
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
      // Never read an age unit or a second age component as kilograms.
      if (frags.length === 3 && nums && nums.length === 2 &&
          normalizeSpeechText(clean) === normalizeSpeechText(fill(str.childSentence,
            { age: nums[0], weight: nums[1] }))) {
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
    // The caregiver list uses a middle dot. Leave arbitrary typed text
    // containing the same punctuation intact.
    var dot = clean.indexOf(" · ");
    if (dot > 0 && str && [str.sumAllergies, str.sumMeds, str.sumConditions, str.sumNeeds]
        .indexOf(clean.slice(0, dot)) !== -1) colon = dot + 1;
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
        var prefixClip = lookup(prefix.replace(/[:：·\s]+$/, ""));
        // Read the category once when every list item has a recording.
        if (items.length > 1 && prefixClip) {
          var itemClips = items.map(function (item) {
            var clip = lookup(item);
            return clip ? { clip: clip, text: item } : null;
          });
          if (itemClips.every(Boolean))
            return [{ clip: prefixClip, text: prefix }].concat(itemClips);
        }
        if (singles.every(Boolean)) return singles;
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
  if (typeof fetch === "undefined" || location.protocol === "file:" || window.__BW_CORE_AUDIO__)
    return Promise.resolve(null);
  var ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
  // Bound both the request and JSON body read, including browsers where
  // abort is unavailable or cannot interrupt a service worker response.
  audioManifestPromise = new Promise(function (resolve) {
    var settled = false;
    function finish(manifest) {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      cancelAudioManifestLoad = audioManifestPromise = null;
      audioManifest = manifest;
      resolve(manifest);
    }
    cancelAudioManifestLoad = function () {
      finish(null);
      if (ctrl) ctrl.abort();
    };
    var timer = setTimeout(cancelAudioManifestLoad, 6000);
    Promise.resolve().then(function () {
      if (settled) return null;
      return fetch(VOICE_INDEX, ctrl ? { signal:ctrl.signal } : {});
    })
      .then(function (r) { return r && r.ok ? r.json() : null; })
      .then(finish, function () { finish(null); });
  });
  return audioManifestPromise;
}
function playClip(srcs, clip, rate, token, done, continuous) {
  var a = spriteAudio || (spriteAudio = new Audio());
  // Keep both guards: the leading silence allows mobile output to wake
  // before the first syllable, and the tail protects quiet final syllables.
  var clipStart = clip[0];
  var clipEnd = clip[0] + clip[1];
  a.muted = true; // seek below; never pause between queued clips
  var settled = false, started = false;
  var finish = function (ok, src, unavailable) {
    if (settled) return;
    settled = true;
    if (token === speakToken) {
      a.oncanplay = a.onseeked = a.onplaying = a.onloadedmetadata = a.onended = a.onerror = null;
      // A queued clip may be skipped. Mute at every boundary, even when
      // keeping the element running for the next seek.
      a.muted = true;
      if (!(ok && continuous)) a.pause();
      done(ok, src, unavailable, started);
    }
  };
  var activeAttempt = 0;
  var attempt = function (i, retry) {
    if (token !== speakToken || settled) return;
    var attemptId = ++activeAttempt;
    function current() { return token === speakToken && !settled && attemptId === activeAttempt; }
    if (i >= srcs.length) { finish(false, null, true); return; }
    var timer = null, watchdog = null;
    var clearTimers = function () {
      if (timer) clearTimeout(timer);
      if (watchdog) clearTimeout(watchdog);
      clearTimeout(startPoll);
    };
    a.onended = function () { if (!current()) return; clearTimers(); finish(started && a.currentTime >= clipEnd - 0.03, srcs[i]); };
    function mediaFailure() {
      if (!current()) return;
      clearTimers();
      // Android can lose a Range request between two phrases. Retry the
      // same muted seek once, without repeating any audible patient text.
      if (a.error && a.error.code === 2) {
        if (!started && !retry) {
          activeAttempt++;
          a.oncanplay = a.onseeked = a.onplaying = a.onloadedmetadata = a.onended = a.onerror = null;
          a.pause();
          return retryVoiceCopy(srcs[i], token, function (src) {
            srcs = srcs.slice();
            srcs[i] = src;
            attempt(i, true);
          });
        }
        return finish(false);
      }
      if (!started) attempt(i + 1); else finish(false);
    }
    a.onerror = mediaFailure;
    // Start timing on actual playback so buffering never consumes the clip.
    var seekRetries = 0, generation = 0, priming = false, seekIssued, startPoll;
    var end = clipEnd, lastTime = 0, lastProgress = 0;
    function checkEnd() {
      if (!current()) return;
      var now = Date.now();
      if(speechSession.paused){lastProgress=now;timer=setTimeout(checkEnd,200);return;}
      if (a.currentTime > lastTime) { lastTime = a.currentTime; lastProgress = now; }
      if (a.currentTime >= end || now - lastProgress > 8000) {
        finish(a.currentTime >= end, srcs[i]);
      } else timer = setTimeout(checkEnd, Math.max(20, Math.min(200, (end - a.currentTime) / a.playbackRate * 1000)));
    }
    function verifyPlaying() {
      if (!current()) return;
      if(speechSession.paused){a.pause();return;}
      // Some engines fire playing before the pending seek has completed.
      // currentTime can still change back to zero until seeked.
      if (priming || a.seeking) return;
      // Stay muted until the seek lands at the requested phrase. Allow resumes within it.
      if (!Number.isFinite(a.currentTime) || a.currentTime < clipStart - 0.15 ||
          a.currentTime > (started ? end : clipStart + Math.min(0.12, clip[1] / 4))) {
        a.muted = true;
        if (started) { clearTimers(); finish(false); return; }
        if (seekRetries < 2) {
          seekRetries++;
          a.pause();
          a.volume = 0;
          prepare(true);
          return;
        }
        // Still misplaced after retries: stay silent for this clip
        // rather than speak the wrong phrase.
        a.pause();
        clearTimers();
        finish(false);
        return;
      }
      if (!started) {
        started = true;
        clearTimeout(watchdog);
        clearTimeout(startPoll);
        a.onseeked = a.onloadedmetadata = null;
        lastProgress = Date.now();
        a.volume = 1;
        a.muted = false;
        speechStarted();
        checkEnd();
      }
    }
    a.onplaying = verifyPlaying;
    a.muted = true; // volume setters alone are ignored by some phones
    function start() {
      if(speechSession.paused)return;
      var id = ++generation;
      var p = a.play();
      if (p && p.then) p.then(function () {
        if (id === generation && seekIssued && !a.seeking && !a.paused) verifyPlaying();
      }).catch(function () {
        if (id === generation && !started && !speechSession.paused) mediaFailure();
      });
    }
    function seek() {
      if (!current()) return;
      priming = false;
      seekIssued = true;
      a.oncanplay = a.onloadedmetadata = null;
      a.playbackRate = rate && rate < 0.8 ? 0.75 : 1;
      try { a.currentTime = clipStart; } catch (e) { /* verify on playing */ }
      start();
      var pollTries = 0, pollStart = function () {
        if (started || !current()) return;
        if (!a.paused && !a.seeking) verifyPlaying();
        else if (++pollTries < 40) startPoll = setTimeout(pollStart, 50);
      };
      startPoll = setTimeout(pollStart, 50);
    }
    function prepare(reload) {
      seekIssued = false;
      a.onseeked = function () { if (seekIssued && !a.paused) verifyPlaying(); };
      // Keep the tap gesture by starting muted immediately. On a fresh
      // source, WebKit can discard a seek issued before canplay.
      if (reload || a.src !== new URL(srcs[i], document.baseURI).href) {
        a.loop = false;
        a.src = srcs[i];
      }
      if (a.readyState < 3) {
        priming = true;
        a.oncanplay = seek;
        start();
      } else if (reload) {
        a.onloadedmetadata = seek;
        a.load();
      } else seek();
    }
    // Reuse the loaded sprite: resetting src for every sentence
    // re-downloads/re-seeks and can lose the tap gesture on mobile.
    prepare(!!retry || !!a.error);
    // Watchdog: never hang the queue if the network stalls.
    function checkStart() {
      if (started || !current()) return;
      if (speechSession.paused) { watchdog = setTimeout(checkStart, 15000); return; }
      clearTimers(); a.pause(); attempt(i + 1);
    }
    watchdog = setTimeout(checkStart, 15000);
  };
  attempt(0);
}
function speak(text, lang, rate) {
  return speakSegments([text], lang, rate, "prompt");
}
function speakSegments(segments, lang, rate, source, attempt) {
  if (state.deafMode) { if (!handoffMode) showToStaff(); return false; }
  segments=(segments || []).slice();
  // Repeated taps while preparing the same card must not cancel its first attempt.
  if(speechSession.active && !speechSession.ready && !speechSession.hadAudio && speechSession.lang===lang &&
      JSON.stringify(speechSession.segments)===JSON.stringify(segments)){renderSpeechPlayer();return true;}
  if(speechSession.retry && audioDownloading[lang] && speechSession.lang===lang &&
      JSON.stringify(speechSession.segments)===JSON.stringify(segments)){renderSpeechPlayer();return false;}
  if(attempt===undefined && speechSession.retry && speechSession.lang===lang &&
      JSON.stringify(speechSession.segments)===JSON.stringify(segments))attempt=(speechSession.attempt || 0)+1;
  var returnFocus=speechSession.returnFocus;
  if(typeof document!=="undefined" && document.activeElement && document.activeElement.closest &&
      !document.activeElement.closest(".speech-player"))returnFocus=document.activeElement;
  stopSpeech();
  speechSession.returnFocus=returnFocus;
  if (!audioManifest && !window.__BW_CORE_AUDIO__ && location.protocol !== "file:")
    primeSpriteAudio();
  showSpeechStatus("");
  speechSession.lang=lang;
  speechSession.source=source;
  speechSession.attempt=attempt || 0;
  speechSession.segments=segments;
  var nextAttempt=speechSession.attempt+1;
  speechSession.replay=function(){speakSegments(segments,lang,rate,source,nextAttempt);};
  speechSession.card=source !== "prompt" && source !== "question" && source !== "sound-check";
  speechSession.active=true;renderSpeechPlayer();
  var token = speakToken;
  var run = function () {
    if (token !== speakToken) return;
    speechSession.loadingManifest = false;
    var builtin = builtinClips(lang), queue = [], emergencyQueue = [], familyAttributionReady = false;
    (segments || []).filter(Boolean).forEach(function (segment) {
      var parts = splitSentences(String(segment).replace(/⚠/g, ""));
      var items = builtin ? buildSpeechQueue(parts, builtin.clips, lang)
        : parts.map(function (text) { return { text: text }; });
      // Any card/question text can reveal health information (picked
      // allergies, conditions, blood type, sensitive scenarios, child
      // age/weight), so device-voice fallback is ALWAYS local-only:
      // a remote TTS voice must never receive it.
      var privateSegment = true;
      var urgent = !!(speechSession.card && state.emergency && segment === emergencyLine(lang));
      var familyPrefix = speechSession.card && forAnother() && segment === STR[lang].familyWords;
      var familyScenario = speechSession.card && forAnother() && state.scenario &&
        segment === STR[lang].scenarioPhrases[state.scenario];
      items.forEach(function(item){
        item.localOnly=privateSegment; item.urgent=urgent;
        item.familyPrefix=familyPrefix; item.familyScenario=familyScenario;
      });
      var target = urgent ? emergencyQueue : queue;
      target.push.apply(target, items);
    });
    // Do not delay emergency audio behind the caregiver's introduction.
    queue = emergencyQueue.concat(queue);
    var playedAny = false, failedAny = false, skipped=[], sources = builtin ? builtin.srcs : [];
    function next(i) {
      if (token !== speakToken) return;
      if (i >= queue.length) {
        if (spriteAudio) spriteAudio.pause();
        releaseVoiceCopy();
        speechSession.active=false;speechSession.paused=false;speechSession.text="";
        if (window.__bwBlurTimer) armBlurTimer();
        speechSession.skipped=skipped;
        // A queue can contain both successful clips and unsupported
        // device-voice text. Keep the final state explicit so a partial
        // playback is never announced as complete.
        speechSession.status=skipped.length ? STR[state.patientLang].voiceSkipped : STR[state.patientLang].voiceDone;
        if(!playedAny && failedAny && !speechSession.hadAudio){
          speechSession.troubleshoot=speechSession.attempt>0;
          speechSession.status=STR[state.patientLang][speechSession.troubleshoot?"voiceStillSilent":"voiceNotStarted"];
          speechSession.retry=speechSession.replay;
        }
        if(!failedAny && heardLanguages[lang])setTimeout(function(){if(token===speakToken){speechSession.status="";renderSpeechPlayer();}},1800);
        renderSpeechPlayer();if (audioManifest) refreshVoiceReadiness(lang);
        return;
      }
      if(speechSession.paused){setTimeout(function(){next(i);},150);return;}
      var item = queue[i];
      speechSession.ready=false;
      speechSession.index=i+1;speechSession.total=queue.length;
      speechSession.text=LANG_META[lang].name+" · "+item.text;renderSpeechPlayer();
      function advance(ok) {
        if (token !== speakToken) return;
        if (item.familyPrefix) familyAttributionReady = ok;
        if (ok) { playedAny = true; speechSession.hadAudio = true; }
        else {failedAny = true;skipped.push({text:item.text, urgent:item.urgent});}
        next(i + 1);
      }
      // These first-person scene phrases represent a family member's
      // own words. If that attribution was not heard, show the text.
      if (item.familyScenario && !familyAttributionReady) { advance(false); return; }
      function device() {
        if (token !== speakToken) return;
        if (spriteAudio) spriteAudio.pause();
        if (speechSession.deviceStalled) advance(false);
        else speakDevice(item.text, lang, rate, advance, item.localOnly);
      }
      speechSession.mode = item.clip && sources && sources.length ? "clip" : "device";
      var nextItem = queue[i + 1];
      if (item.clip && sources.length) playClip(sources, item.clip, rate, token, function (ok, src, unavailable, started) {
        if (token !== speakToken) return;
        if (ok) {
          if (src) sources = [src];
          advance(true);
        } else if (started) {
          // Report the interruption instead of repeating a partly heard phrase via TTS.
          advance(false);
        } else {
          // Only a failure of every source should disable the pack. A
          // misplaced seek or stalled clip says nothing about the next one.
          if (unavailable) sources = [];
          speechSession.mode="device";
          device();
        }
      }, !!(nextItem && nextItem.clip));
      else device();
    }
    next(0);
  };
  if (audioManifest || window.__BW_CORE_AUDIO__ || location.protocol === "file:") run();
  else {
    speechSession.loadingManifest = true;
    loadAudioManifest().then(run);
  }
  return true;
}
// Single queue for recorded clips and system speech. An engine accepting
// speak() does not imply it has finished, or even started, the utterance.
function speakDevice(text, lang, rate, done, localOnly) {
  var token = speakToken, synth = window.speechSynthesis;
  var timeout, utter, retried = false, finished = false;
  function complete(ok, stalled) {
    if (finished || token !== speakToken) return;
    finished = true;
    clearTimeout(timeout);
    if (utter) utter.onend = utter.onerror = utter.onstart = null;
    if (stalled) {
      speechSession.deviceStalled = true;
      try { synth.cancel(); } catch (e) {}
    }
    done(ok);
  }
  if (!synth || typeof SpeechSynthesisUtterance === "undefined") return complete(false);
  function attempt() {
    if (finished || token !== speakToken) return;
    if(speechSession.paused){timeout=setTimeout(attempt,150);return;}
    var voices = [];
    try { voices = synth.getVoices() || []; } catch (e) {}
    var voice = pickVoice(localOnly ? voices.filter(function(v){return v.localService === true;}) : voices, lang);
    // Some Android browsers initially expose an empty voice list. An
    // unqualified utterance can be read in the system's default language.
    if (!voice) {
      if (!voices.length && !retried) {
        retried = true;
        timeout = setTimeout(attempt, 750);
      } else complete(false);
      return;
    }
    var started = false, current = utter = new SpeechSynthesisUtterance(text);
    current.lang = voice.lang || LANG_META[lang].speech;
    current.rate = rate || 0.92;
    current.volume = 1;
    current.voice = voice;
    function valid() { return !finished && token === speakToken && current === utter; }
    current.onstart = function () { if (valid()) { started = true; speechStarted(); if(speechSession.paused)synth.pause(); } };
    current.onend = function () { if (valid()) complete(true); };
    current.onerror = function (ev) {
      if (!valid()) return;
      if (ev && (ev.error === "interrupted" || ev.error === "canceled")) {
        stopSpeech();
        return;
      }
      complete(false);
    };
    // Watchdog for engines that drop the utterance without an error event.
    // Never start another sentence or post an error while the phone is speaking.
    var waitingSince = Date.now();
    function check() {
      if (!valid()) return;
      if (speechSession.paused || synth.speaking) {
        waitingSince = Date.now();
        if (synth.speaking) started = true;
        timeout = setTimeout(check, 1000);
      } else if (synth.pending) {
        // Cancel before advancing so the queued text cannot start later,
        // overlap a recording, or play after a patient change.
        if (Date.now() - waitingSince >= 10000) return complete(false, true);
        timeout = setTimeout(check, 1000);
      } else if (started) complete(true);
      else if (!retried) { retried = true; attempt(); }
      else complete(false);
    }
    timeout = setTimeout(check, 2500);
    try {
      synth.speak(current);
      if (synth.paused && !speechSession.paused) synth.resume();
    } catch (e) { complete(false); }
  }
  attempt();
}
function renderVoiceDiagnostic() {
  var el = $("voice-diagnostic");
  if (!el) return;
  var voices = [];
  try {
    if ("speechSynthesis" in window) voices = window.speechSynthesis.getVoices() || [];
  } catch (e) { voices = []; }
  var d = voiceDiagnostic(voices.filter(function(v){return v.localService===true;}));
  el.textContent = STR[state.patientLang].deviceVoiceHint + " " + d.list +
    (document.body.classList.contains("in-wechat")
      ? " " + STR[state.patientLang].wechatHint : "");
}

function init() {
  var clinicOptions = new URLSearchParams(location.search);
  var savedKiosk = storage.get("bridgewords.kiosk") === "1";
  kioskFromLink = !savedKiosk && clinicOptions.get("shared") === "1";
  state.kiosk = savedKiosk || kioskFromLink;
  if (savedKiosk) clearPatientStorage();
  if (kioskFromLink) {
    // Returning to a personal session requires opening the ordinary site.
    $("kiosk-mode").disabled = true;
    $("start-over").hidden = true;
  }
  if (location.protocol === "file:") $("clinic-setup-link").hidden = true;
  [["easy","bridgewords.easyMode"],["sun","bridgewords.sunlight"],["motion","bridgewords.reduceMotion"]].forEach(function(pair) {
    if (clinicOptions.get(pair[0]) === "1") storage.set(pair[1], "1");
  });
  if (window.ResizeObserver) {
    new ResizeObserver(function () {
      document.documentElement.style.setProperty("--bar-height", ($("sticky-bar").offsetHeight + 8) + "px");
    }).observe($("sticky-bar"));
  }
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
  if (!(navigator.connection && navigator.connection.saveData)) loadAudioManifest();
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
  // Shared devices never restore an unreviewed pack for the next patient.
  if (earlyPack && !state.kiosk) registerLanguagePack(earlyPack);
  else if (earlyPack) { try { localStorage.removeItem("bridgewords.langPack"); } catch (e) {} }
  var savedPatient = storage.get("bridgewords.patientLang");
  var savedClinic = storage.get("bridgewords.clinicLang");
  savedPatient = clinicLanguage(clinicOptions.get("patient")) || savedPatient;
  savedClinic = clinicLanguage(clinicOptions.get("clinic")) || savedClinic;
  var detected = detectLang(navigator.languages || [navigator.language]);
  state.patientLang = detected || "en";
  if (STR[savedPatient]) state.patientLang = savedPatient;
  if (STR[savedClinic]) state.clinicLang = savedClinic;
  var recent = validSnapshot(safeParse(storage.get("bridgewords.recent"), null));
  // Older versions saved typed notes separately, sometimes without updating
  // the snapshot. Hold these too, even if they are the only saved input.
  var heldNotes = recent || snapshotState();
  oldNoteKeys.forEach(function (key) {
    var raw = storage.get("bridgewords." + key);
    if (raw == null) return;
    if (key === "allergies") heldNotes.allergyText = raw;
    else if (key === "medications") heldNotes.medText = raw;
    else if (!heldNotes[key].length) heldNotes[key] = safeParse(raw, []);
  });
  recent = validSnapshot(heldNotes);
  if (!STR[savedPatient]) state.patientLang = recent.patientLang;
  if (!STR[savedClinic]) state.clinicLang = recent.clinicLang;
  recent.patientLang = state.patientLang;
  recent.clinicLang = state.clinicLang;
  if (hasCardSelections(recent)) pendingRestore = recent;
  $("patient-lang").value = state.patientLang;
  $("clinic-lang").value = state.clinicLang;
  $("pain").value = state.pain == null ? 0 : state.pain;
  var restoredBanner = $("restored-banner");
  if (restoredBanner) restoredBanner.hidden = !pendingRestore;
  if(pendingRestore)window.addEventListener("pageshow",function(){
    requestAnimationFrame(function(){
      if(pendingRestore && !restoredBanner.hidden)window.scrollTo({top:0,behavior:"instant"});
    });
  },{once:true});

  $("patient-lang").addEventListener("change", function (e) {
    clearLanguagePrompt();
    state.patientLang = e.target.value;
    if (pendingRestore) pendingRestore.patientLang = state.patientLang;
    storage.set("bridgewords.patientLang", state.patientLang);
    renderAll();
  });
  $("clinic-lang").addEventListener("change", function (e) {
    state.clinicLang = e.target.value;
    if (pendingRestore) pendingRestore.clinicLang = state.clinicLang;
    storage.set("bridgewords.clinicLang", state.clinicLang);
    renderAll();
  });
  $("swap-langs").addEventListener("click", function () {
    clearLanguagePrompt();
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
      pushUndo();
      selectBodyArea(area, zone.getAttribute("data-side"));
      renderAll();
    });
  });

  var adjustingPain = false;
  $("pain").addEventListener("change", function () { adjustingPain = false; });
  $("pain").addEventListener("input", function (e) {
    if (!adjustingPain) pushUndo();
    adjustingPain = true;
    forgetAnswers(["pain_score"]);
    state.pain = Number(e.target.value);
    renderBodyControls();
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
      forgetAnswers([cfg[0] === "allergies" ? "allergy" : "meds"]);
      renderChrome();
      renderCard();
      renderWallet();
      renderClinic();
      saveRecent();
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
      var removed = ["allergy", "meds", "blood_thinners", "diabetes_bp"];
      if (pendingRestore) {
        pendingRestore.allergyText = pendingRestore.medText = "";
        pendingRestore.allergyPicks = pendingRestore.medPicks = pendingRestore.conditionPicks = [];
        pendingRestore.allergyStatus = pendingRestore.medStatus = null;
        pendingRestore.qaLog = pendingRestore.qaLog.filter(function (e) { return removed.indexOf(e.q) < 0; });
        if (removed.indexOf(pendingRestore.capturedQuestion) >= 0)
          pendingRestore.capturedQuestion = pendingRestore.capturedAnswer = null;
        if (!hasCardSelections(pendingRestore)) dismissRestore();
        else storage.set("bridgewords.recent", JSON.stringify(pendingRestore));
      }
      stopSpeech();
      $("allergies").value = $("medications").value = "";
      state.allergyText = ""; state.medText = "";
      state.allergyStatus = null; state.medStatus = null;
      state.allergyPicks = {}; state.medPicks = {}; state.conditionPicks = {};
      forgetAnswers(removed);
      undoStack = [];
      oldNoteKeys.forEach(function (key) { storage.remove("bridgewords." + key); });
      renderAll();
    });
  });

  $("speak").addEventListener("click", readPageCard);
  askClinicQuestion = function (manual) {
    stopSpeech();
    clearCommunicationRequest();
    markQuestionAsked(state.question);
    renderAll();
    if (isSensitiveQuestion(state.question) && !manual && !state.deafMode) return;
    if (state.deafMode) {
      showToStaff(true);openHandoffQuestion(state.question);return;
    }
    speakSegments([questionText(state.patientLang,state.question)], state.patientLang, undefined, "question");
  };
  $("speak-question").addEventListener("click", function () { askClinicQuestion(true); });
  ["patient-play-question", "handoff-play-question"].forEach(function (id) {
    $(id).addEventListener("click", function () { askClinicQuestion(true); });
  });
  $("handoff-slow-question").addEventListener("click",function(){speakSegments([questionText(state.patientLang,state.question)],state.patientLang,0.65,"question");});
  $("handoff-review-last").addEventListener("click",function(){var key=lastRecordedQuestion();if(key)openHandoffQuestion(key);});
  $("handoff-ask-again").addEventListener("click",function(){openHandoffQuestion(state.question,true);});
  $("handoff-help-request").addEventListener("click",function(){requestHandoffHelp("dont_understand");});
  $("handoff-help-write").addEventListener("click",function(){requestHandoffHelp("write_down");});
  $("handoff-help-interpreter").addEventListener("click",function(){requestHandoffHelp("need_interpreter");});
  $("handoff-other-allergy").addEventListener("click",function(){
    $("handoff-allergy-original").value=state.allergyText;$("handoff-allergy-error").hidden=true;requestHandoffHelp("other_allergy");
  });
  function saveHandoffAllergy(){
    var field=$("handoff-allergy-original"),text=field.value.trim();
    if(!text){field.setAttribute("aria-invalid","true");handoffText("handoff-allergy-error","originalRequired");$("handoff-allergy-error").hidden=false;field.focus();return;}
    pushUndo();state.allergyText=text.slice(0,120);state.allergyStatus=null;
    state.capturedQuestion="allergy";state.capturedAnswer="other_allergy";recordAnswer("allergy","other_allergy");
    field.removeAttribute("aria-invalid");$("handoff-allergy-error").hidden=true;finishHandoffForm();
  }
  $("handoff-allergy-save").addEventListener("click",saveHandoffAllergy);
  ["clinic-question-filter","handoff-question-filter"].forEach(function(id){$(id).addEventListener("change",function(){
    questionFilter=this.value;renderAll();if(!$("staff-overlay").hidden)fillStaffOverlay();
  });});
  $("handoff-child-weight").addEventListener("input",function(){delete this.dataset.saved;});
  $("handoff-child-unit").addEventListener("change",function(){
    var field=$("handoff-child-weight");if(state.childWeight && field.value===field.dataset.saved)syncCaptureWeight("handoff-child-");renderHandoffForms();
  });
  function saveHandoffChild(){
    var age=ageInput("handoff-child-"),weight=captureWeightKg("handoff-child-");
    showChildValidation("handoff-child-",age,weight,"handoff-child-error");
    if(!age || !weight){$(age?"handoff-child-weight":"handoff-child-age").focus();return;}
    pushUndo();state.capturedQuestion="child_weight_q";state.capturedAnswer="child:"+age+"|"+weight;
    recordAnswer("child_weight_q",state.capturedAnswer);$("handoff-child-error").hidden=true;finishHandoffForm();
  }
  $("handoff-child-save").addEventListener("click",saveHandoffChild);
  document.addEventListener("focusin",function(e){beginHandoffEdit(e.target);});
  $("choose-question").addEventListener("click", function () {
    $("question-search").scrollIntoView({behavior:scrollBehavior(),block:"start"});
    $("question-search").focus({preventScroll:true});
  });
  $("print-card").addEventListener("click", function () { recordCardShown(); window.print(); });

  $("view-patient").addEventListener("click", function () { setView(false); });
  $("view-clinic").addEventListener("click", function () { setView(true); });

  if (!window.__BW_CORE_AUDIO__ && "serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
    navigator.serviceWorker.addEventListener("message",receiveVoiceTransfer);
    requestVoiceTransferStatus();
    var hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register("sw.js", { updateViaCache:"none" }).then(function (reg) {
      if (reg.update) reg.update().catch(function () {});
    }).catch(function () { /* offline is best-effort */ });
    var swReloaded = false;
    navigator.serviceWorker.addEventListener("controllerchange", function () {
      requestVoiceTransferStatus();
      refreshShellStatus();
      refreshVoiceReadiness();
      if (!hadController || swReloaded) return; // first install: no reload needed
      if (state.sharedCard || hasPatientDetails()) {
        // Never reload away an unsaved/shared card for an update.
        // The new shell applies on the next manual reload / next patient.
        showSpeechStatus(STR[state.patientLang].updateReady);
        return;
      }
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
    $("consultation").scrollIntoView({behavior:scrollBehavior(),block:"start"});
  });
  var childSaveBtn = $("capture-child-save");
  $("capture-child-weight").addEventListener("input", function () { delete this.dataset.saved; });
  $("capture-child-unit").addEventListener("change", function () {
    updateWeightLabel();
    // Convert saved measurements only. The user may enter a new number first.
    var weight = $("capture-child-weight");
    if (state.childWeight && weight.value === weight.dataset.saved) syncCaptureWeight();
  });
  if (childSaveBtn) childSaveBtn.addEventListener("click", function () {
    var age = ageInput("capture-child-");
    var weight = captureWeightKg();
    if (age.indexOf("|") >= 0) age = "";
    if (!age || !weight) {
      showChildValidation("capture-child-",age,weight,"captured-answer");
      var hint = $("answer-confirm-hint"); if (hint) hint.hidden = true;
      (!age ? $("capture-child-age") : $("capture-child-weight")).focus();
      return;
    }
    $("capture-child-age").removeAttribute("aria-invalid");
    $("capture-child-weight").removeAttribute("aria-invalid");
    $("capture-child-age").removeAttribute("aria-describedby");
    $("capture-child-weight").removeAttribute("aria-describedby");
    pushUndo();
    state.capturedAnswer = "child:" + age + "|" + weight;
    state.capturedQuestion = "child_weight_q";
    recordAnswer("child_weight_q", state.capturedAnswer);
    syncCaptureWeight();
    renderAll();
  });
  $("copy-summary").addEventListener("click", function () {
    var text = summaryText();
    var lang = state.patientLang;
    function done(ok) {
      $("copy-status").textContent = ok ? STR[lang].copied : STR[lang].copyFailed;
      if (ok) recordCardShown();
    }
    copyPatientText(text, done);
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
    return !!t.closest(".selectable, .card-main, .card-detail, .card-notes, .staff-summary, .qa-log, #share-preview-text");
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
  var holdCanceled = false;
  function clearHold() {
    if (holdTimer) clearTimeout(holdTimer);
    if (holdRaf) cancelAnimationFrame(holdRaf);
    holdTimer = null; holdRaf = null; holdPointerId = null;
    var exitEl = $("staff-exit");
    exitEl.classList.remove("holding");
    exitEl.style.setProperty("--hold", "0");
  }
  function startHold(pointerId) {
    clearHold();
    holdCanceled = false;
    if (pointerId != null) holdPointerId = pointerId;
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
    try { $("staff-exit").setPointerCapture(e.pointerId); } catch (err) {}
    startHold(e.pointerId);
  });
  $("staff-exit").addEventListener("pointermove", function (e) {
    if (holdPointerId === null || e.pointerId !== holdPointerId) return;
    // Small finger drift keeps holding; sliding well off the button cancels.
    var r = $("staff-exit").getBoundingClientRect();
    if (e.clientX < r.left - 24 || e.clientX > r.right + 24 ||
        e.clientY < r.top - 24 || e.clientY > r.bottom + 24) {
      holdCanceled = true;
      clearHold();
    }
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
  $("staff-exit").addEventListener("blur", clearHold);
  ["pointerdown", "keydown", "scroll"].forEach(function (type) {
    $(type === "scroll" ? "staff-scroll" : "staff-overlay").addEventListener(type, function () {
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
    if (holdCanceled) { holdCanceled = false; return; }
    if (Date.now() - holdDoneAt < 600) return; // click trailing a completed hold
    if (Date.now() - staffOpenedAt < 900) return; // tremor double-tap guard
    if (!handoffMode) { hideStaff(); return; }
    var exitEl = $("staff-exit");
    exitEl.textContent = STR[state.patientLang].holdHint +
      (state.clinicLang === state.patientLang || innerWidth <= 640 ? "" : " · " + STR[state.clinicLang].holdHint);
    exitEl.style.setProperty("--hold", "1");
    exitEl.classList.add("holding");
    setTimeout(function () {
      exitEl.classList.remove("holding");
      exitEl.style.setProperty("--hold", "0");
      if (handoffMode && !$("staff-overlay").hidden) fillStaffOverlay();
    }, 1600);
  });
  document.addEventListener("fullscreenchange", function () {
    syncStaffViewport();
    if (!handoffMode && !staffPortraitFallback && !document.fullscreenElement && !$("staff-overlay").hidden) hideStaff();
  });
  window.addEventListener("resize", syncStaffViewport);
  window.addEventListener("orientationchange", syncStaffViewport);
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", syncStaffViewport);
    window.visualViewport.addEventListener("scroll", syncStaffViewport);
  }
  $("staff-rotate").addEventListener("click", function () {
    requestStaffPresentation(innerWidth > innerHeight ? "portrait" : "landscape");
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !$("privacy-overlay").hidden) { e.preventDefault(); hidePrivacy(); return; }
    if (e.key === "Escape" && !$("share-preview").hidden) { e.preventDefault(); closeSharePreview(); return; }
    if (e.key === "Escape" && !$("visit-choice").hidden) { e.preventDefault(); closeVisitChoice(); return; }
    if (e.key === "Escape" && !$("staff-overlay").hidden && !handoffMode) hideStaff();
    if (e.key === "Tab") {
      if (!$("privacy-overlay").hidden) trapTab(e, $("privacy-overlay"));
      else if (!$("share-preview").hidden) trapTab(e, $("share-preview"));
      else if (!$("staff-overlay").hidden) trapTab(e, $("staff-overlay"));
    }
  });
  document.addEventListener("visibilitychange", function () {
    handleSpeechVisibility();
    if(document.visibilityState==="visible"){requestVoiceTransferStatus();refreshVoiceReadiness();}
    if (document.visibilityState === "visible" && !$("staff-overlay").hidden &&
        navigator.wakeLock && navigator.wakeLock.request) {
      requestStaffWakeLock();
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
    applySnapshot(snap, true);
    $("patient-lang").value = state.patientLang;
    $("clinic-lang").value = state.clinicLang;
    $("pain").value = state.pain == null ? 0 : state.pain;
    syncInputsFromState();
    renderAll();
    openFoldsForSelections();
  });
  var startAgainBtn = $("start-again");
  restartSamePerson = function () {
    if (state.kiosk) { armErase(startAgainBtn, clearForNextPatient); return; }
    pushUndo();
    if (pendingRestore) dismissRestore();
    stopSpeech();
    communicationRequest = null;
    pendingRoleChange = null;
    state.symptom = null; state.otherSymptoms = []; state.area = null; state.bodySide = null; state.bodyView = "front"; state.pain = null; state.needs = {};
    state.duration = null; state.emergency = null; state.answer = null;
    state.scenario = null; state.number = "";
    state.painQuality = null; state.appointment = ""; state.temperature = "";
    state.showText = ""; state.showKind = ""; state.redFlag = false;
    state.interpreterRequest = false; state.spellText = "";
    state.childAge = ""; state.childWeight = ""; state.bloodType = "";
    state.teachBack = {}; state.teachBackAt = ""; state.consent = null;
    state.qaLog = []; state.askedQuestions = []; state.questionHelp = {}; questionFilter="all"; handoffEditPresentation=""; state.capturedAnswer = null; state.capturedQuestion = null;
    state.trend = null; state.sharedCard = false; state.pregnantAnswer = false;
    state.questionSearch = "";
    clearTypedDraft();
    $("pain").value = 0;
    syncInputsFromState();
    renderAll();
    window.scrollTo({ top: 0, behavior: scrollBehavior() });
  };
  if (startAgainBtn) startAgainBtn.addEventListener("click",restartSamePerson);
  ["change-person","staff-finish"].forEach(function(id){$(id).addEventListener("click",openVisitChoice);});
  $("visit-cancel").addEventListener("click",function(){closeVisitChoice();});
  $("visit-same").addEventListener("click",function(){
    if(state.kiosk)return;
    closeVisitChoice(false); if(!$("staff-overlay").hidden)hideStaff();
    if(pendingRestore){var prior=pendingRestore;dismissRestore();applySnapshot(prior);}
    restartSamePerson();
    if(document.body.classList.contains("clinic-mode"))setView(false);
    $("builder").scrollIntoView({behavior:scrollBehavior(),block:"start"});
    $("symptom-heading").focus({preventScroll:true});
  });
  $("visit-new").addEventListener("click",function(){
    if(!syncPatientSession())return;
    var button=$("visit-new");
    if(button.getAttribute("data-armed")==="1"){
      closeVisitChoice(false); if(clearVisitPatient)clearVisitPatient(); return;
    }
    button.setAttribute("data-armed","1");button.classList.add("armed");
    var count=loadFavorites().length;
    appendBilingual($("visit-new-label"),fill(STR[state.patientLang].eraseScope,{n:count}),fill(STR[state.clinicLang].eraseScope,{n:count}));
    clearTimeout(visitEraseTimer);visitEraseTimer=setTimeout(function(){
      button.removeAttribute("data-armed");button.classList.remove("armed");renderVisitChoice();
    },6000);
  });
  var giveBtn = $("give-phone");
  if (giveBtn) giveBtn.addEventListener("click", function () { showToStaff(true); });
  var clinicGiveBtn = $("clinic-give-phone");
  if (clinicGiveBtn) clinicGiveBtn.addEventListener("click", function () { showToStaff(true); });
  var askEntryBtn = $("staff-ask-entry");
  function returnToStaffCard(){
    stopSpeech(); handoffMode = false; handoffEditingAnswer = false;
    fillStaffOverlay(); $("staff-scroll").scrollTop = 0;
    askEntryBtn.focus({preventScroll:true});
  }
  if (askEntryBtn) askEntryBtn.addEventListener("click", function (event) {
    if (handoffMode) {
      returnToStaffCard();
      return;
    }
    stopSpeech(); handoffMode = true;
    handoffEditingAnswer = false;
    handoffStage = "choose";
    armKioskTimer();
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
    if(staffHistoryClosing){staffHistoryClosing=false;return;}
    var wasOwned=staffHistoryOwned;
    staffHistoryOwned=false;
    if (!$("privacy-overlay").hidden) hidePrivacy();
    else if (!$("share-preview").hidden) closeSharePreview();
    else if (!$("visit-choice").hidden) closeVisitChoice();
    else if (!$("staff-overlay").hidden) {
      if (!handoffMode) hideStaff();
      else if (handoffStage!=="choose") chooseHandoffQuestion();
      else returnToStaffCard();
    }
    // Replace the consumed entry only while a parent layer is still open.
    if(wasOwned && !$("staff-overlay").hidden)pushStaffHistory();
  });
  var stickySpeak = $("sticky-speak");
  if (stickySpeak) stickySpeak.addEventListener("click", readPageCard);
  var staffSpeak = $("staff-speak");
  if (staffSpeak) staffSpeak.addEventListener("click", function () {
    if (handoffMode) {
      if(state.question==="child_weight_q" && handoffStage==="answer")saveHandoffChild();
      else if(state.question==="allergy" && state.questionHelp.allergy==="other_allergy")saveHandoffAllergy();
      else if (handoffStage === "clarify") {handoffChildInit=state.question==="child_weight_q";setHandoffStage("answer");}
      else if (handoffStage === "review") chooseHandoffQuestion();
      else if (handoffStage === "answer" && currentQuestionAnswers(state.question).length) {
        var chosen=currentQuestionAnswers(state.question);
        chosen.forEach(function(key){recordAnswer(state.question,key);});
        state.capturedQuestion=state.question;state.capturedAnswer=chosen[chosen.length-1];
        renderAll();setHandoffStage(questionState(state.question)==="clarify"?"clarify":"review");
      }
      return;
    }
    if(speechSession.active){toggleSpeechPause();return;}
    var replay=speechSession.retry || (speechSession.skipped.length?speechSession.replay:null);
    if(replay){if(!audioDownloading[speechSession.lang])replay();return;}
    var msg = buildMessage(state.clinicLang);
    speakSegments(msg.speakParts, state.clinicLang);
  });
  var staffSlow = $("staff-speak-slow");
  if (staffSlow) staffSlow.addEventListener("click", function () {
    if (handoffMode) {
      setHandoffStage(handoffStage === "review" || handoffStage === "clarify" && state.question==="allergy" && state.questionHelp.allergy==="other_allergy" ? "answer" : "choose");
      return;
    }
    if(speechSession.active){dismissSpeechPlayer();return;}
    var msg = buildMessage(state.clinicLang);
    speakSegments(msg.speakParts, state.clinicLang, 0.65);
  });
  // Tremor guard + undo history: capture before the real handler runs.
  var lastTapKey = "", lastTapAt = 0;
  document.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target.closest(".tile,.chip,.pictogram,.teachback-chip,.handoff-answer,.handoff-question-btn,.pain-btn,.lang-button,.staff-lang-btn") : null;
    if (!t) return;
    var key = t.getAttribute("data-focus-key") || t.textContent;
    if (t.closest("#capture-answers, #handoff-answer-grid")) key = state.question + "-" + key;
    var now = Date.now();
    if (shouldIgnoreRepeatTap(lastTapKey, lastTapAt, key, now)) {
      e.preventDefault(); e.stopPropagation(); return;
    }
    lastTapKey = key; lastTapAt = now;
    // Reopening the same request changes the presentation only.
    if(t.matches('.emergency-chip[aria-pressed="true"]'))return;
    if (state.sharedCard && !t.closest("#capture-answers, #handoff-panel, #capture-pain, .lang-button")) {
      resetCardSelections();
      $("typed-input").value = "";
    }
    pushUndo();
  }, true);
  $("large-text").addEventListener("click", function () {
    var level = applyTextLevel((textLevel() + 1) % 3);
    if (level === 0) exitEasyPreset();
    renderChrome();
  });
  $("voice-preview-patient").addEventListener("click",function(){speak(STR[state.patientLang].help,state.patientLang);});
  $("voice-preview-clinic").addEventListener("click",function(){speak(STR[state.clinicLang].help,state.clinicLang);});
  $("sound-guide-play").addEventListener("click",function(){
    $("sound-guide-heard").hidden=false;
    $("sound-guide-sample").hidden=false;
    speakSegments([STR[state.clinicLang].help],state.clinicLang,undefined,"sound-check");
  });
  $("sound-guide-heard").addEventListener("click",function(){heardLanguages[state.clinicLang]=true;closeSoundGuide();});
  $("sound-guide-later").addEventListener("click",closeSoundGuide);
  refreshShellStatus();
  refreshVoiceReadiness();
  $("voice-notice-download").addEventListener("click",function(){
    selectedVoiceLanguages().filter(function(lang){return !audioReady[lang];}).forEach(downloadVoice);
  });
  $("voice-notice-dismiss").addEventListener("click",function(){voiceNoticeDismissed=true;renderVoiceNotice();});
  $("settings-menu").addEventListener("toggle",function(){
    if(this.open){refreshShellStatus();refreshVoiceReadiness();}
  });
  var voiceTestBtn = $("voice-test");
  if (voiceTestBtn) voiceTestBtn.addEventListener("click", function () {
    renderVoiceDiagnostic();
    speak(STR[state.patientLang].help, state.patientLang);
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
      var ok = storage.set("bridgewords.favorites", JSON.stringify(next));
      $("copy-status").textContent = STR[state.patientLang][ok ? "favoriteSaved" : "savedFailed"];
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
  document.querySelectorAll("[data-digit]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (state.number.length < 12) { pushUndo(); state.number += btn.getAttribute("data-digit"); }
      state.answer = null; state.scenario = null; state.emergency = null; state.showText = ""; state.showKind = ""; state.interpreterRequest = false;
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
  ["pageshow","online"].forEach(function(type){window.addEventListener(type,function(){requestVoiceTransferStatus();refreshVoiceReadiness();});});
  window.addEventListener("offline", updateOfflineBadge);
  window.addEventListener("offline", renderVoiceNotice);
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
    if(speechSession.source==="sound-check")stopSpeech();
    $("sound-guide").open=false;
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
    $("patient-lang").value = state.patientLang;
    $("clinic-lang").value = state.clinicLang;
    $("pain").value = state.pain == null ? 0 : state.pain;
    if ($("restored-banner")) $("restored-banner").hidden = true;
    syncInputsFromState();
    renderAll();
    openFoldsForSelections();
    pulseShowButton();
    var target=document.body.classList.contains("clinic-mode")?$("staff-summary-heading"):$("card-heading");
    target.focus({preventScroll:true});
    target.scrollIntoView({block:"center"});
  });
  var restoredClear = $("restored-clear");
  if (restoredClear) restoredClear.addEventListener("click", function () {
    openVisitChoice();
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
    fieldError($("appointment-input"), "");
    pushUndo();
    clearOverrides(); state.appointment = v; state.showKind = "appointment";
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
    fieldError($("temperature-input"), "");
    pushUndo();
    clearOverrides(); state.temperature = temp; state.showKind = "temperature";
    renderAll(); showToStaff();
  });
  [["temperature", "clearTemperature"], ["appointment", "clearAppointment"]].forEach(function (cfg) {
    var name = cfg[0], show = $(name + "-show");
    if (!show) return;
    var clear = document.createElement("button");
    clear.id = name + "-clear"; clear.type = "button"; clear.className = "ghost";
    clear.hidden = true; clear.setAttribute("data-i18n", cfg[1]);
    clear.addEventListener("click", function () {
      if (!state[name]) return;
      pushUndo();
      state[name] = "";
      if (state.showKind === name) state.showKind = "";
      var input = $(name + "-input");
      input.value = ""; input.removeAttribute("aria-invalid"); fieldError(input, "");
      renderAll();
      input.focus();
    });
    show.parentNode.insertAdjacentElement("afterend", clear);
  });
  var slowBtn = $("speak-slow");
  if (slowBtn) slowBtn.addEventListener("click", function () {
    var msg = buildMessage(state.clinicLang);
    speakSegments(msg.speakParts, state.clinicLang, 0.65);
  });
  var shareBtn = $("share-card");
  if (shareBtn) shareBtn.addEventListener("click", function () { openSharePreview(false); });
  var startOverBtn = $("start-over");
  if (startOverBtn) startOverBtn.addEventListener("click", function () {
    if (kioskFromLink) return;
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
      if (state.kiosk) { clearForNextPatient(); return; }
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
    state.number = "";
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
      patientLang: state.patientLang, clinicLang: state.clinicLang, who: state.who,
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
  var sharedPayload = state.kiosk ? null : decodeSharePayload(location.hash);
  if (state.kiosk && location.hash) { try { history.replaceState(null,"",location.pathname + location.search); } catch(e) {} }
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
    clearOverrides(); state.showText = v; state.showKind = "typed";clearTypedDraft(v);
    renderAll(); showToStaff();
  });
  var redFlagBtn = $("red-flag");
  if (redFlagBtn) redFlagBtn.addEventListener("click", function () {
    state.redFlag = !state.redFlag;
    if (state.redFlag) {
      state.number = "";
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
  $("quick-interpreter").addEventListener("click", function(){ $("interpreter-card").click(); });
  var interpCard = $("interpreter-card");
  if (interpCard) interpCard.addEventListener("click", function () {
    if(!state.interpreterRequest)pushUndo();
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
    if (state.deafMode) stopSpeech();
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
    var revision = ++patientRevision;
    file.text().then(function (text) {
      if (!syncPatientSession() || revision !== patientRevision) return;
      var profile = validateProfile(safeParse(text, null));
      var status = $("profile-status");
      if (!profile) { if (status) status.textContent = STR[state.patientLang].profileInvalid; return; }
      if (!window.confirm(STR[state.patientLang].importConfirm)) return;
      // Only a valid replacement starts a new patient session. Discard old
      // drafts and notify sibling tabs before writing the imported profile.
      if (!$("staff-overlay").hidden) hideStaff(true);
      wipePatientData({ keepPatientLang:true, keepPrefs:true, keepFavorites:true });
      suppressRecentOnce = false;
      state.patientLang = profile.patientLang; state.clinicLang = profile.clinicLang;
      state.who = profile.who;
      $("patient-lang").value = state.patientLang; $("clinic-lang").value = state.clinicLang;
      state.allergyText = profile.allergies; state.medText = profile.medications;
      state.allergyStatus = profile.allergyStatus; state.medStatus = profile.medStatus;
      state.bloodType = profile.bloodType;
      state.childAge = profile.childAge; state.childWeight = profile.childWeight;
      $("typed-input").value = "";
      $("allergies").value = profile.allergies; $("medications").value = profile.medications;
      state.allergyPicks = {}; profile.allergyPicks.forEach(function (k) { state.allergyPicks[k] = true; });
      state.medPicks = {}; profile.medPicks.forEach(function (k) { state.medPicks[k] = true; });
      state.conditionPicks = {}; profile.conditionPicks.forEach(function (k) { state.conditionPicks[k] = true; });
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
      refreshPrivacy();
      if (status) status.textContent = STR[state.patientLang].profileImported;
    }).catch(function () {
      if (revision !== patientRevision) return;
      var status = $("profile-status");
      if (status) status.textContent = STR[state.patientLang].profileInvalid;
    });
    importInput.value = "";
  });
  var shareLinkBtn = $("share-link");
  if (shareLinkBtn && location.protocol === "file:") shareLinkBtn.hidden = true;
  if (shareLinkBtn) shareLinkBtn.addEventListener("click", function () { openSharePreview(true); });
  $("share-preview-link").addEventListener("click", function () { sharePreviewAction("link"); });
  $("share-preview-copy").addEventListener("click", function () { sharePreviewAction("copy"); });
  $("share-preview-send").addEventListener("click", function () { sharePreviewAction("send"); });
  $("share-preview-close").addEventListener("click", closeSharePreview);
  var langpackInput = $("langpack-input");
  if (langpackInput) langpackInput.addEventListener("change", function () {
    var file = langpackInput.files && langpackInput.files[0];
    if (!file) return;
    if (state.kiosk || kioskFromLink) {
      var stK = $("langpack-status");
      if (stK) stK.textContent = STR[state.patientLang].langPackShared;
      langpackInput.value = ""; return;
    }
    var packRevision = patientRevision, packEpoch = patientEpoch;
    if (file.size > 1048576) {
      var st2 = $("langpack-status");
      if (st2) st2.textContent = STR[state.patientLang].langPackInvalid;
      langpackInput.value = ""; return;
    }
    file.text().then(function (text) {
      // A patient change during the async read must not receive this pack.
      if (packRevision !== patientRevision || packEpoch !== patientEpoch || state.kiosk) return;
      var pack = safeParse(text, null);
      var status = $("langpack-status");
      if (pack && !window.confirm(STR[state.patientLang].langPackConfirm +
          String(pack.name || pack.code || "").slice(0, 60))) return;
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
    link.textContent = STR[state.patientLang].callNow + " " + entry.number + " — " + countryName(entry, Number(countrySel.value), state.patientLang);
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
  [["child-age", "childAge"], ["child-age-unit", "childAge"], ["child-weight", "childWeight"]].forEach(function (cfg) {
    var el = $(cfg[0]);
    if (el) el.addEventListener("input", function () {
      forgetAnswers(["child_weight_q"]);
      state[cfg[1]] = cfg[1] === "childWeight" ? validChildWeight(el.value) : ageInput("child-");
      var input = cfg[1] === "childWeight" ? el : $("child-age");
      input.setAttribute("aria-invalid", input.value && !state[cfg[1]] ? "true" : "false");
      renderChrome(); renderCard(); renderClinic(); saveRecent();
    });
  });
  var btSel = $("blood-type");
  if (btSel) btSel.addEventListener("change", function () {
    pushUndo(); forgetAnswers(["blood_type_q"]); state.bloodType = btSel.value; renderAll();
  });
  function showKindCard(kind) {
    // Showing a confirmation or handover must not erase the calendar entry or reading.
    clearOverrides();
    state.showKind = kind;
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
    var lang = state.patientLang;
    var done = function (ok) { var st = $("journey-status"); if (st) st.textContent = ok ? STR[lang].familyUpdateDone : STR[lang].copyFailed; };
    copyPatientText(text, done);
  });
  var icsBtn = $("download-ics");
  if (icsBtn) icsBtn.addEventListener("click", function () {
    var appt = $("appointment-input").value;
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
  $("staff-privacy").addEventListener("click", showPrivacy);
  var prBtn = $("privacy-reveal");
  if (prBtn) prBtn.addEventListener("click", hidePrivacy);
  if (new URLSearchParams(location.search).get("view") === "clinic") setView(true);


  /* --- Staff round wiring --- */
  state.recentQuestions = safeParse(storage.get("bridgewords.recentQuestions"), []);
  if (!Array.isArray(state.recentQuestions)) state.recentQuestions = [];
  var qSearch = $("question-search");
  if (qSearch) qSearch.addEventListener("input", function () {
    state.questionSearch = qSearch.value;
    renderTiles();
  });
  var copyChartBtn = $("copy-chart");
  if (copyChartBtn) copyChartBtn.addEventListener("click", function () {
    var text = chartText(state.clinicLang);
    var lang = state.clinicLang;
    function done(ok) {
      var st = $("staff-status");
      if (st) st.textContent = ok ? STR[lang].copied : STR[lang].copyFailed;
      if (ok) recordCardShown();
    }
    copyPatientText(text, done);
  });
  var printSumBtn = $("print-summary");
  if (printSumBtn) printSumBtn.addEventListener("click", function () { recordCardShown(); window.print(); });
  var kioskTimer = null, kioskWarnTimer = null, kioskDeadline = 0;
  clearKioskTimers = function () {
    clearHold();
    if (kioskTimer) clearTimeout(kioskTimer);
    if (kioskWarnTimer) clearTimeout(kioskWarnTimer);
    kioskTimer = null; kioskWarnTimer = null; kioskDeadline = 0;
    lastTapKey = "";
    $("kiosk-warning").hidden = true;
  };
  function clearForNextPatient() {
    closeVisitChoice(false);
    clearKioskTimers();
    if (!$("staff-overlay").hidden) hideStaff(true);
    hidePrivacy();
    resetForNextPatient();
    renderAll();
    $("visit-status").textContent=STR[state.patientLang].nextPersonReady;
    $("visit-status").dataset.chooseLanguage="1";
    var language = $("patient-lang-buttons").querySelector('[aria-pressed="true"]');
    if (language) language.focus({ preventScroll:true });
    window.scrollTo({ top: 0, behavior: scrollBehavior() });
  }
  clearVisitPatient = clearForNextPatient;
  var nextBtn = $("next-patient");
  if (nextBtn) nextBtn.addEventListener("click", function () {
    armErase(nextBtn, clearForNextPatient, state.clinicLang);
  });
  refreshKiosk = armKioskTimer;
  function showKioskWarning() {
    var w = $("kiosk-warning");
    if (!w || !state.kiosk) return;
    w.textContent = "⏳ " + STR[state.patientLang].kioskWarning + " " + STR[state.patientLang].kioskKeep;
    setLangDir(w, state.patientLang); w.hidden = false;
  }
  function checkKioskDeadline() {
    if (!state.kiosk || !kioskDeadline || Date.now() < kioskDeadline) return false;
    // The timer can run before a queued storage event from another tab.
    if (!syncPatientSession()) return true;
    clearForNextPatient();
    return true;
  }
  function scheduleKiosk() {
    if (!state.kiosk || !kioskDeadline) return;
    var remaining = kioskDeadline - Date.now();
    if (remaining <= 0) { checkKioskDeadline(); return; }
    if (remaining <= 30000) showKioskWarning();
    else kioskWarnTimer = setTimeout(showKioskWarning, remaining - 30000);
    kioskTimer = setTimeout(checkKioskDeadline, remaining);
  }
  function armKioskTimer(event) {
    if (!syncPatientSession()) {
      if (event) {
        if (event.cancelable) event.preventDefault();
        event.stopImmediatePropagation();
      }
      return;
    }
    var expired = checkKioskDeadline();
    if (expired && event) {
      if (event.cancelable) event.preventDefault();
      event.stopImmediatePropagation();
    }
    if (kioskTimer) clearTimeout(kioskTimer);
    if (kioskWarnTimer) clearTimeout(kioskWarnTimer);
    $("kiosk-warning").hidden = true;
    if (!state.kiosk) { kioskDeadline = 0; return; }
    kioskDeadline = Date.now() + 180000;
    scheduleKiosk();
  }
  // Check elapsed wall time before a returning user's first input can extend it.
  ["click", "keydown", "input", "pointerdown", "touchstart", "scroll"].forEach(function (type) {
    document.addEventListener(type, armKioskTimer, { capture: true, passive: false });
  });
  function resumeKiosk() {
    if (document.visibilityState === "hidden") return;
    if (!syncPatientSession()) return;
    if (checkKioskDeadline()) return;
    if (kioskTimer) clearTimeout(kioskTimer);
    if (kioskWarnTimer) clearTimeout(kioskWarnTimer);
    scheduleKiosk();
  }
  document.addEventListener("visibilitychange", resumeKiosk);
  window.addEventListener("pageshow", resumeKiosk);
  var kioskBtn = $("kiosk-mode");
  if (kioskBtn) kioskBtn.addEventListener("click", function () {
    if (kioskFromLink) return;
    function toggleShared() {
      if (state.kiosk) {
        // Clear while the storage barrier is still in effect.
        clearForNextPatient();
        state.kiosk = false;
        storage.set("bridgewords.kiosk", "0");
        var query = new URL(location.href); query.searchParams.delete("shared");
        try { history.replaceState(null,"",query.pathname + query.search); } catch(e) {}
        suppressRecentOnce = true;
        renderAll();
      } else {
        state.kiosk = true;
        storage.set("bridgewords.kiosk", "1");
        clearForNextPatient();
      }
      armKioskTimer();
    }
    var hasPrivateData = hasCardSelections(snapshotState()) || pendingRestore || undoStack.length ||
      ["typed-input","address-input","interpreter-phone","child-age","child-weight","question-search"].some(function(id) {
        return !!$(id).value;
      }) || PATIENT_STORAGE_KEYS.some(function(key) {
        var raw = storage.get(key);
        if (!raw || raw === "[]" || raw === "-1") return false;
        return key !== "bridgewords.recent" || hasCardSelections(safeParse(raw,null));
      });
    if (hasPrivateData) armErase(kioskBtn, toggleShared, state.clinicLang);
    else toggleShared();
  });
  window.addEventListener("storage", function (e) {
    if (!kioskFromLink && (e.key === PATIENT_SESSION_KEY || e.key === null)) {
      syncPatientSession();
    }
    if (e.key === "bridgewords.kiosk" && e.newValue === "1" && !state.kiosk &&
        storage.get("bridgewords.kiosk") === "1") {
      state.kiosk = true;
      // Enabling shared mode already publishes a clear in the initiating tab.
      syncPatientSession(false, true);
    }
  });
  var setupLink = $("clinic-setup-link");
  if (setupLink) setupLink.addEventListener("click", function () {
    if (location.protocol === "file:") return;
    var url = clinicSetupUrl(location.href);
    function done(ok) { $("staff-status").textContent = ok ? STR[state.clinicLang].copied : STR[state.clinicLang].copyFailed; }
    if (navigator.clipboard && navigator.clipboard.writeText)
      navigator.clipboard.writeText(url).then(function(){done(true);}).catch(function(){done(fallbackCopy(url));});
    else done(fallbackCopy(url));
  });
  armKioskTimer();
  var savedCountry = storage.get("bridgewords.emergencyCountry");
  var countryEl = $("emergency-country");
  if (countryEl && savedCountry != null && /^\d+$/.test(savedCountry) &&
      EMERGENCY_NUMBERS[Number(savedCountry)])
    countryEl.value = savedCountry;

  $("running-version").textContent=STR[state.patientLang].appVersion+" · "+CACHE_VERSION.replace("bridgewords-","");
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
  [["typed-input", "typed-show"], ["address-input", "address-show"]].forEach(function (cfg) {
    var input = $(cfg[0]);
    if (!input) return;
    input.addEventListener("input", function () {
      if(cfg[0]==="typed-input"){typedDraft=input.value;renderTaskSummary();}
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
    if (el) el.addEventListener("input", function () {
      el.removeAttribute("aria-invalid");
      if ($(id + "-error")) fieldError(el, "");
    });
  });
  var painClear = $("pain-clear");
  if (painClear) painClear.addEventListener("click", function () {
    if (state.pain == null) return;
    pushUndo();
    forgetAnswers(["pain_score"]);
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
  if (!el && !message) return;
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
  else input.removeAttribute("aria-describedby");
}
function fallbackCopy(text) {
  var ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  var host = [$("privacy-overlay"), $("share-preview"), $("staff-overlay")].filter(function (el) { return el && !el.hidden; })[0] || document.body;
  var focused = document.activeElement;
  host.appendChild(ta);
  ta.select();
  var ok = false;
  try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
  ta.remove();
  if (focused && focused.isConnected) focused.focus({ preventScroll:true });
  return ok;
}

// A clipboard request may reject after the shared-device card has changed.
// Never let its fallback copy or completion message expose the prior patient.
function copyPatientText(text, done) {
  if (!syncPatientSession()) return;
  var revision = patientRevision, epoch = patientEpoch, settled = false;
  function current() {
    if (settled || !syncPatientSession()) return false;
    return patientRevision === revision && patientEpoch === epoch;
  }
  function finish(ok) {
    if (!current()) return;
    settled = true;
    done(!!ok);
  }
  function fallback() {
    if (current()) finish(fallbackCopy(text));
  }
  try {
    if (navigator.clipboard && navigator.clipboard.writeText)
      navigator.clipboard.writeText(text).then(function () { finish(true); }, fallback);
    else finish(fallbackCopy(text));
  } catch (e) { fallback(); }
}

var refreshKiosk = null;
function setView(clinic) {
  document.body.classList.toggle("clinic-mode", clinic);
  if (refreshKiosk) refreshKiosk();
  $("clinic-panel").hidden = !clinic;
  $("view-patient").classList.toggle("active", !clinic);
  $("view-clinic").classList.toggle("active", clinic);
  $("view-patient").setAttribute("aria-pressed", clinic ? "false" : "true");
  $("view-clinic").setAttribute("aria-pressed", clinic ? "true" : "false");
  renderAll();
  var target = pendingRestore ? ($("restored-banner").hidden ? $("visit-choice") : $("restored-banner")) :
    clinic ? $("staff-summary-heading") : $("builder");
  if (target) target.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
}

// Check the HTML before any initialization can read or write a patient's card.
// A query parameter in a script URL is not an immutable asset on every host.
var startupFailureShown = false;
// A stale worker can answer every navigation query with the same old HTML.
// Update it before initialization: init() is deliberately blocked on mismatch.
// This only updates app files; saved cards, settings and audio stay intact.
function updateStartupWorker() {
  if (window.__BW_CORE_AUDIO__ || !("serviceWorker" in navigator) ||
      !navigator.serviceWorker.controller || navigator.onLine === false)
    return Promise.resolve();
  return new Promise(function (resolve) {
    var done = false;
    var timer = setTimeout(finish, 8000);
    function finish() {
      if (done) return;
      done = true;
      clearTimeout(timer);
      navigator.serviceWorker.removeEventListener("controllerchange", finish);
      resolve();
    }
    navigator.serviceWorker.addEventListener("controllerchange", finish);
    try {
      navigator.serviceWorker.register("sw.js", { updateViaCache:"none" }).then(function (reg) {
        return (reg.update ? reg.update().catch(function () {}) : Promise.resolve()).then(function () {
          if (!reg.installing && !reg.waiting && reg.active === navigator.serviceWorker.controller) finish();
        });
      }).catch(finish);
    } catch (e) { finish(); }
  });
}
function showStartupFailure(mismatch) {
  if (startupFailureShown) return;
  startupFailureShown = true;
  if (window.__bwBlurTimer) clearTimeout(window.__bwBlurTimer);
  try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
  // Retain the old nodes for pending callbacks, but keep them inaccessible.
  var inactive = document.createElement("div");
  inactive.id = "startup-inactive";
  inactive.hidden = true;
  inactive.setAttribute("inert", "");
  inactive.setAttribute("aria-hidden", "true");
  inactive.style.display = "none";
  while (document.body.firstChild) inactive.appendChild(document.body.firstChild);
  document.body.className = "";
  document.body.appendChild(inactive);
  var main = document.createElement("main");
  main.id = "startup-failure";
  main.setAttribute("role", "alert");
  Object.assign(main.style, { display:"block", minHeight:"100vh", boxSizing:"border-box", padding:"24px 20px",
    maxWidth:"720px", margin:"0 auto", background:"#ffffff", color:"#172b3a", fontSize:"1.125rem", lineHeight:"1.6" });
  var heading = document.createElement("h1");
  heading.lang = "zh-Hans";
  heading.textContent = mismatch ? "页面版本未同步" : "页面未能完成加载";
  Object.assign(heading.style, { fontSize:"1.5rem", lineHeight:"1.3", margin:"0 0 20px" });
  heading.tabIndex = -1;
  main.appendChild(heading);
  function message(text, lang) {
    var p = document.createElement("p");
    p.lang = lang; p.textContent = text; p.style.margin = "0 0 16px"; main.appendChild(p);
  }
  var sharedFailure = !mismatch && state.kiosk;
  message(mismatch ? "请连接网络后重新加载页面。已保存的卡片和设置不会被清除。"
    : sharedFailure ? "共享设备模式已清除上一位患者的信息。设置仍会保留。请重新加载页面后再试。"
    : "请重新加载页面后再试。已保存的卡片和设置不会被清除。", "zh-Hans");
  message(mismatch ? "The page files are from different versions. Connect to the internet and reload. Your saved cards and settings will be kept."
    : sharedFailure ? "Shared-device mode cleared the previous patient's information. Settings are kept. Reload to try again."
    : "BridgeWords could not finish loading. Reload to try again. Your saved cards and settings will be kept.", "en");
  var retry = document.createElement("a");
  retry.id = "startup-retry";
  retry.textContent = "重新加载 / Reload";
  try {
    var url = new URL(location.href);
    url.searchParams.set("bw-update", CACHE_VERSION.replace("bridgewords-v", ""));
    url.searchParams.set("bw-retry", Date.now().toString(36));
    retry.href = url.href;
  } catch (e) { retry.href = location.href; }
  Object.assign(retry.style, { display:"inline-flex", alignItems:"center", minHeight:"48px",
    padding:"8px 20px", marginTop:"12px", borderRadius:"8px", background:"#0b5fa5", color:"#ffffff", fontWeight:"700" });
  main.appendChild(retry);
  document.body.appendChild(main);
  // Native link navigation and keyboard defaults remain usable even if init
  // already installed document-level event guards before it failed.
  ["click", "keydown", "pointerdown", "touchstart", "input", "scroll"].forEach(function (type) {
    window.addEventListener(type, function (event) { event.stopImmediatePropagation(); }, { capture:true });
  });
  heading.focus({ preventScroll:true });
}
function compatibleStartupShell() {
  var version = CACHE_VERSION.replace("bridgewords-v", "");
  if (document.documentElement.getAttribute("data-bridgewords-version") === version) return true;
  try {
    var url = new URL(location.href);
    // This survives reloads when sessionStorage is unavailable. A repeated
    // mismatch gets a working recovery page instead of another automatic load.
    if (/^https?:$/.test(url.protocol) && navigator.onLine !== false &&
        (url.searchParams.get("bw-update") !== version || url.searchParams.has("bw-retry"))) {
      url.searchParams.set("bw-update", version);
      url.searchParams.delete("bw-retry");
      updateStartupWorker().then(function () { location.replace(url.href); });
      return false;
    }
  } catch (e) { /* native retry remains available */ }
  showStartupFailure(true);
  return false;
}
function startApplication() {
  if (!compatibleStartupShell()) return;
  try { init(); } catch (e) {
    if (window.console) console.error("BridgeWords init:", e);
    showStartupFailure(false);
  }
}
if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", startApplication);
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    STR: STR, LANG_META: LANG_META, state: state, buildMessage: buildMessage, fill: fill,
    COMMUNICATION_COPY: COMMUNICATION_COPY, CAREGIVER_TEACHBACK_COPY: CAREGIVER_TEACHBACK_COPY, emergencyPhrase: emergencyPhrase,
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
    PATIENT_FLOW_COPY: PATIENT_FLOW_COPY,
    toggleSymptom: toggleSymptom, childText: childText, COMMON_SYMPTOMS: COMMON_SYMPTOMS, CORE_ANSWERS: CORE_ANSWERS, shouldIgnoreRepeatTap: shouldIgnoreRepeatTap,
    QUESTION_GROUPS: QUESTION_GROUPS, TOP_QUESTIONS: TOP_QUESTIONS, CAPTURE_ANSWERS: CAPTURE_ANSWERS,
    staffSummary: staffSummary, chartText: chartText, recordAnswer: recordAnswer,
    filterQuestions: filterQuestions, resetForNextPatient: resetForNextPatient, safetyFlags: safetyFlags,
    QUESTION_ANSWERS: QUESTION_ANSWERS, answerOptionsFor: answerOptionsFor,
    answerLabel: answerLabel, nextSuggestedQuestion: nextSuggestedQuestion,
    markQuestionAsked: markQuestionAsked, questionWasAsked: questionWasAsked, questionState: questionState,
    swapLanguages: swapLanguages, tempBoth: tempBoth, summaryText: summaryText,
    complaintText: complaintText, notesText: notesText, wipePatientData: wipePatientData,
    resetCardSelections: resetCardSelections, clinicSetupUrl: clinicSetupUrl, CACHE_VERSION: CACHE_VERSION,
    normalizeDigits: normalizeDigits, childAgeValue: childAgeValue,
    SPEECH_FRAGMENTS: SPEECH_FRAGMENTS, SYMPTOM_SENTENCES: SYMPTOM_SENTENCES, symptomSentence: symptomSentence, templatePrefix: templatePrefix, speakSegments: speakSegments
  };
}
