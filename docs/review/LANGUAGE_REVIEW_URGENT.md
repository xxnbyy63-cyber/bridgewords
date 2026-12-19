# Urgent phrase and communication review worksheet

Recorded on 2026-12-18.

## Scope and status

This worksheet supports review by a qualified medical interpreter or language professional together with a clinician familiar with the care setting. Every item below is pending human professional review. The notes are software-level language screening observations. They do not establish clinical accuracy, cultural suitability, spoken quality, or medical approval.

The wording was captured from the built-in dictionaries in `app.js` for this iteration. Caregiver phrases are selected through `emergencyPhrase` whenever the card is for someone other than the speaker. They apply to child, parent, spouse or partner, and other family modes. A relationship sentence is prepended to the displayed and spoken card. Review that complete card as well as each standalone clip.

Source SHA-256 at capture is `af16c443e77ae0468920def835c1d2742532b5c1c1ff7e8583017399875b0187`. Later text or audio changes require a fresh comparison. This worksheet records the baseline phrases and does not automatically approve new controls or future language packs.

The internal key `suicidal_help` must not be treated as a diagnosis or proof of suicidal intent. Its displayed wording requests help for possible self-harm.

The shared ambulance request has no separate caregiver variant and is outside the seven-variant matrix. It still needs the language and pronunciation review described in [language review status](../../LANGUAGE_REVIEW.md).

## Cross-language review priorities

- Confirm that urgent wording refers to the patient, including when the device holder is a caregiver.
- Preserve uncertainty, symptom severity, and time. Asking for urgent help must not require users to complete a checklist or wait for audio.
- Review the distinction between a current seizure and an established epilepsy diagnosis in Chinese, Arabic, French, and Vietnamese.
- Review the French caregiver self-harm wording for scope and the Arabic stroke terminology for specificity.
- Review pregnancy wording without inferring gender identity, gestational age, labor, bleeding, or pain severity beyond the selected statement.
- Check regional vocabulary, literacy, respectful forms, Arabic text direction, punctuation, and synthetic speech of abbreviations and slash-separated alternatives.
- Keep the written card available and visibly identify text that was not spoken.
- A patient may need private help away from relatives. A caregiver report must not be recorded as the patient's consent or understanding.

## How to complete each row

For each item, record retain or revise, the revised wording when applicable, the reason, reviewer names and qualifications, locale, and date. Check patient and caregiver wording separately. If revised, update the source dictionary, normalized audio key, audio clip, single-file subset, tests, and this worksheet together.

For audio, listen to the actual built-in voice and record word accuracy, comprehensibility, language and region, clip onset and ending, volume, and the complete card sequence. Passing a file-integrity or playback test does not complete this step.

## Urgent phrase matrix

The intended meaning labels are editorial aids in English. The source text columns reproduce the baseline dictionaries exactly.

### English — `en`

| Key and intended meaning | Patient wording | Caregiver wording | Review focus | Decision, reviewer, locale, date |
| --- | --- | --- | --- | --- |
| `help_now` — Asking for immediate help | I need help right now! | Urgent help needed | Check that urgency and the speaker remain clear without implying a confirmed diagnosis.  | Pending / ___ |
| `cant_breathe` — Unable to breathe | I cannot breathe! | Unable to breathe | Retain severe breathing difficulty. Check that the wording does not mean ordinary shortness of breath or a past episode.  | Pending / ___ |
| `faint` — About to faint | I feel like I am going to faint. | About to faint | Preserve feeling about to faint. Do not change this to already unconscious or a past faint.  | Pending / ___ |
| `pregnant_pain` — Pregnancy with pain | I am pregnant and in pain. | Pregnant and in pain | Retain pregnancy plus pain without adding bleeding, labor, pain location, or severity.  | Pending / ___ |
| `stroke_signs` — Possible stroke with observable symptoms | I may be having a stroke: face drooping, weak arm, hard to speak! | Possible stroke. Face drooping, weak arm, trouble speaking | Retain possibility rather than diagnosis. Check that the face, arm, and speech examples do not imply all three must be present.  | Pending / ___ |
| `seizure_now` — Seizure happening now | I am having a seizure (fits)! | Seizure in progress | Describe the current event. Check whether wording implies an established epilepsy diagnosis. The patient version includes the regional word 'fits'. Assess reading level and stigma in the intended locale. | Pending / ___ |
| `suicidal_help` — Possible self-harm and immediate help | I might hurt myself. Please keep me safe and help now! | Risk of self-harm. Please help now | Retain possible self-harm, urgency, dignity, and help-seeking. Do not infer suicidal intent or classify risk from the button key.  | Pending / ___ |

### Simplified Chinese — `zh`

| Key and intended meaning | Patient wording | Caregiver wording | Review focus | Decision, reviewer, locale, date |
| --- | --- | --- | --- | --- |
| `help_now` — Asking for immediate help | 我现在就需要帮助！ | 患者紧急求助 | Check that urgency and the speaker remain clear without implying a confirmed diagnosis.  | Pending / ___ |
| `cant_breathe` — Unable to breathe | 我喘不上气！ | 无法呼吸 | Retain severe breathing difficulty. Check that the wording does not mean ordinary shortness of breath or a past episode.  | Pending / ___ |
| `faint` — About to faint | 我感觉要晕倒了。 | 快要晕倒 | Preserve feeling about to faint. Do not change this to already unconscious or a past faint.  | Pending / ___ |
| `pregnant_pain` — Pregnancy with pain | 我怀孕了，而且很痛。 | 怀孕且有疼痛 | Retain pregnancy plus pain without adding bleeding, labor, pain location, or severity. The patient version adds 很痛, which emphasizes severity compared with English 'in pain'. The caregiver version has no such emphasis. | Pending / ___ |
| `stroke_signs` — Possible stroke with observable symptoms | 我可能中风了：脸歪、手没力、说话困难！ | 可能中风，嘴歪、手臂无力、说话困难 | Retain possibility rather than diagnosis. Check that the face, arm, and speech examples do not imply all three must be present. Check that 手没力 communicates arm weakness and does not restrict the symptom to the hand. The caregiver version explicitly says 手臂. | Pending / ___ |
| `seizure_now` — Seizure happening now | 我正在抽搐（癫痫发作）！ | 正在抽搐 | Describe the current event. Check whether wording implies an established epilepsy diagnosis. The patient version parenthetically labels the event 癫痫发作. Confirm whether this introduces a diagnosis beyond observed convulsions. | Pending / ___ |
| `suicidal_help` — Possible self-harm and immediate help | 我可能会伤害自己，请保护我安全，现在就帮我！ | 有自伤风险，请立即帮助 | Retain possible self-harm, urgency, dignity, and help-seeking. Do not infer suicidal intent or classify risk from the button key.  | Pending / ___ |

### Spanish — `es`

| Key and intended meaning | Patient wording | Caregiver wording | Review focus | Decision, reviewer, locale, date |
| --- | --- | --- | --- | --- |
| `help_now` — Asking for immediate help | ¡Necesito ayuda ahora mismo! | Se necesita ayuda urgente | Check that urgency and the speaker remain clear without implying a confirmed diagnosis.  | Pending / ___ |
| `cant_breathe` — Unable to breathe | ¡No puedo respirar! | No puede respirar | Retain severe breathing difficulty. Check that the wording does not mean ordinary shortness of breath or a past episode.  | Pending / ___ |
| `faint` — About to faint | Siento que me voy a desmayar. | A punto de desmayarse | Preserve feeling about to faint. Do not change this to already unconscious or a past faint.  | Pending / ___ |
| `pregnant_pain` — Pregnancy with pain | Estoy embarazada y tengo dolor. | Embarazo con dolor | Retain pregnancy plus pain without adding bleeding, labor, pain location, or severity.  | Pending / ___ |
| `stroke_signs` — Possible stroke with observable symptoms | ¡Puede ser un ictus: cara caída, brazo débil, cuesta hablar! | Posible ictus. Cara caída, brazo débil, dificultad para hablar | Retain possibility rather than diagnosis. Check that the face, arm, and speech examples do not imply all three must be present. Ictus is region-dependent. Confirm comprehension in the deployment region and the intended alternative term. | Pending / ___ |
| `seizure_now` — Seizure happening now | ¡Estoy teniendo una convulsión! | Convulsión en curso | Describe the current event. Check whether wording implies an established epilepsy diagnosis.  | Pending / ___ |
| `suicidal_help` — Possible self-harm and immediate help | Podría hacerme daño. Por favor, manténgame seguro/a y ayúdeme ahora! | Riesgo de autolesión. Ayuda urgente | Retain possible self-harm, urgency, dignity, and help-seeking. Do not infer suicidal intent or classify risk from the button key. Patient text uses seguro/a and an unmatched closing exclamation mark. Check spoken handling of the slash and respectful gendered wording. | Pending / ___ |

### Arabic — `ar`

| Key and intended meaning | Patient wording | Caregiver wording | Review focus | Decision, reviewer, locale, date |
| --- | --- | --- | --- | --- |
| `help_now` — Asking for immediate help | أحتاج إلى مساعدة الآن! | مساعدة عاجلة | Check that urgency and the speaker remain clear without implying a confirmed diagnosis.  | Pending / ___ |
| `cant_breathe` — Unable to breathe | لا أستطيع التنفس! | لا يستطيع التنفس | Retain severe breathing difficulty. Check that the wording does not mean ordinary shortness of breath or a past episode. Caregiver text uses masculine singular يستطيع. Check respectful inclusive usage for all patients and whether the visible identity provides sufficient context. | Pending / ___ |
| `faint` — About to faint | أشعر أنني سأفقد الوعي. | على وشك الإغماء | Preserve feeling about to faint. Do not change this to already unconscious or a past faint.  | Pending / ___ |
| `pregnant_pain` — Pregnancy with pain | أنا حامل وأشعر بالألم. | حمل مع ألم | Retain pregnancy plus pain without adding bleeding, labor, pain location, or severity.  | Pending / ___ |
| `stroke_signs` — Possible stroke with observable symptoms | قد تكون جلطة: وجه متدلٍّ وذراع ضعيفة وصعوبة كلام! | سكتة محتملة. تدلي الوجه وضعف الذراع وصعوبة الكلام | Retain possibility rather than diagnosis. Check that the face, arm, and speech examples do not imply all three must be present. Patient جلطة and caregiver سكتة may be broader or less explicit than a brain stroke. The symptom list helps, but a qualified reviewer should assess the complete phrase. | Pending / ___ |
| `seizure_now` — Seizure happening now | أنا في نوبة صرع! | تشنج الآن | Describe the current event. Check whether wording implies an established epilepsy diagnosis. The patient version names صرع, epilepsy. The caregiver version describes a convulsion. Check that the intended symptom report does not become a diagnosis. | Pending / ___ |
| `suicidal_help` — Possible self-harm and immediate help | قد أؤذي نفسي. من فضلك حافظ على سلامتي وساعدني الآن! | خطر إيذاء النفس. ساعدوا فورًا | Retain possible self-harm, urgency, dignity, and help-seeking. Do not infer suicidal intent or classify risk from the button key.  | Pending / ___ |

### French — `fr`

| Key and intended meaning | Patient wording | Caregiver wording | Review focus | Decision, reviewer, locale, date |
| --- | --- | --- | --- | --- |
| `help_now` — Asking for immediate help | J’ai besoin d’aide tout de suite ! | Aide urgente | Check that urgency and the speaker remain clear without implying a confirmed diagnosis.  | Pending / ___ |
| `cant_breathe` — Unable to breathe | Je ne peux pas respirer ! | Impossible de respirer | Retain severe breathing difficulty. Check that the wording does not mean ordinary shortness of breath or a past episode.  | Pending / ___ |
| `faint` — About to faint | J’ai l’impression que je vais m’évanouir. | Sur le point de s’évanouir | Preserve feeling about to faint. Do not change this to already unconscious or a past faint.  | Pending / ___ |
| `pregnant_pain` — Pregnancy with pain | Je suis enceinte et j’ai mal. | Grossesse avec douleur | Retain pregnancy plus pain without adding bleeding, labor, pain location, or severity.  | Pending / ___ |
| `stroke_signs` — Possible stroke with observable symptoms | Peut-être un AVC : visage tombant, bras faible, parole difficile ! | AVC possible. Visage affaissé, bras faible, difficulté à parler | Retain possibility rather than diagnosis. Check that the face, arm, and speech examples do not imply all three must be present. AVC is an abbreviation. Check comprehension and the pronunciation of the abbreviation in the chosen voice. | Pending / ___ |
| `seizure_now` — Seizure happening now | Je fais une crise d’épilepsie ! | Convulsions en cours | Describe the current event. Check whether wording implies an established epilepsy diagnosis. The patient version names épilepsie. The caregiver version describes convulsions. Check whether a diagnosis is being added. | Pending / ___ |
| `suicidal_help` — Possible self-harm and immediate help | Je pourrais me faire du mal. Gardez-moi en sécurité et aidez-moi maintenant ! | Risque d’automutilation. Aide urgente | Retain possible self-harm, urgency, dignity, and help-seeking. Do not infer suicidal intent or classify risk from the button key. Caregiver automutilation can suggest self-mutilation and may be narrower than general self-harm. Patient wording is broader. Resolve this scope difference before clinical approval. | Pending / ___ |

### Vietnamese — `vi`

| Key and intended meaning | Patient wording | Caregiver wording | Review focus | Decision, reviewer, locale, date |
| --- | --- | --- | --- | --- |
| `help_now` — Asking for immediate help | Tôi cần giúp đỡ ngay bây giờ! | Cần trợ giúp khẩn cấp | Check that urgency and the speaker remain clear without implying a confirmed diagnosis.  | Pending / ___ |
| `cant_breathe` — Unable to breathe | Tôi không thở được! | Không thở được | Retain severe breathing difficulty. Check that the wording does not mean ordinary shortness of breath or a past episode.  | Pending / ___ |
| `faint` — About to faint | Tôi cảm thấy sắp ngất. | Sắp ngất | Preserve feeling about to faint. Do not change this to already unconscious or a past faint.  | Pending / ___ |
| `pregnant_pain` — Pregnancy with pain | Tôi đang mang thai và bị đau. | Đang mang thai và bị đau | Retain pregnancy plus pain without adding bleeding, labor, pain location, or severity.  | Pending / ___ |
| `stroke_signs` — Possible stroke with observable symptoms | Có thể tôi bị đột quỵ: mặt xệ, tay yếu, khó nói! | Có thể đột quỵ. Méo mặt, yếu tay, khó nói | Retain possibility rather than diagnosis. Check that the face, arm, and speech examples do not imply all three must be present. Check the regionally familiar wording for facial droop and whether tay is understood as the whole arm. | Pending / ___ |
| `seizure_now` — Seizure happening now | Tôi đang co giật (động kinh)! | Đang co giật | Describe the current event. Check whether wording implies an established epilepsy diagnosis. The patient version parenthetically names động kinh, epilepsy. The caregiver version describes convulsions. Check diagnostic implication. | Pending / ___ |
| `suicidal_help` — Possible self-harm and immediate help | Tôi có thể tự làm hại mình. Xin giữ tôi an toàn và giúp ngay! | Có nguy cơ tự gây hại. Xin giúp ngay | Retain possible self-harm, urgency, dignity, and help-seeking. Do not infer suicidal intent or classify risk from the button key.  | Pending / ___ |

## Baseline communication and understanding

Existing understanding phrases assert that the patient understands. Showing them must remain an explicit patient choice. Selecting a topic because staff mentioned it is insufficient evidence of comprehension. A tick or timestamp cannot substitute for asking a patient to explain a plan in their own words.

The original `teachBackHint` asked users to select topics after staff explained them. The six rows below now show the active wording after the app replaces that earlier instruction with `COMMUNICATION_COPY[lang].reviewHint`. The new prompt asks users to choose only what they understand and invites another explanation. Review the selection, explicit confirmation, summary, and changed-topic behavior together.

The baseline `listenAgain` replays device audio. It does not ask staff to repeat their own words. No dedicated staff-repeat request appears in the captured answer dictionary. The current iteration adds that separate request through `COMMUNICATION_COPY.repeat`. Its text and review fields appear below.

The baseline interpreter request asks for an interpreter without explicitly saying qualified medical interpreter. The current iteration adds an explicit professional request through `COMMUNICATION_COPY.interpreter`. Some settings labels group interpreter and family phone numbers. Family help and professional medical interpretation have different suitability for consent, private matters, and important decisions. Review the complete path so that selecting family assistance does not falsely imply that professional interpretation has been arranged.

### English communication phrases

| Source key | Current text | Review focus | Decision, reviewer, locale, date |
| --- | --- | --- | --- |
| `answers.dont_understand` | I don’t understand | Preserve a neutral request for help. Do not interpret as refusal or agreement. | Pending / ___ |
| `answers.speak_slowly` | Please speak slowly. | Ask staff to slow their speech. This is separate from device playback speed and asking for repetition. | Pending / ___ |
| `answers.need_interpreter` | I need an interpreter. | Check whether professional medical interpretation is explicit enough for the setting. | Pending / ___ |
| `interpreterPhrase` | Please call an interpreter for {language}. I need help to talk with you. | Verify the requested language is the patient's language. Review the inserted language name in the complete sentence. | Pending / ___ |
| `scenarioPhrases.consent_interpreter` | I need a person to translate before I say yes. | Asking for interpretation before consent must not become agreement or a requirement to agree afterward. | Pending / ___ |
| `teachBackHint` | Only choose what you understand. Ask staff to explain again if you need help. | Review selection wording for pressure to claim understanding. | Pending / ___ |
| `teachBackConfirm` | I understand: {items}. Thank you. | Explicit patient affirmation only. Review each inserted topic and combinations, including medicine and warning signs. | Pending / ___ |
| `sumTeachBack` | Going home — patient confirmed | Check that summaries distinguish selected topics from explicit understanding confirmation. | Pending / ___ |
| `consentAsk` | Ask again with a person to translate | Keep an interpreter request separate from consent, refusal, and understanding. | Pending / ___ |

### Simplified Chinese communication phrases

| Source key | Current text | Review focus | Decision, reviewer, locale, date |
| --- | --- | --- | --- |
| `answers.dont_understand` | 我听不懂 | Preserve a neutral request for help. Do not interpret as refusal or agreement. | Pending / ___ |
| `answers.speak_slowly` | 请说慢一点。 | Ask staff to slow their speech. This is separate from device playback speed and asking for repetition. | Pending / ___ |
| `answers.need_interpreter` | 我需要翻译人员。 | Check whether professional medical interpretation is explicit enough for the setting. | Pending / ___ |
| `interpreterPhrase` | 请为{language}叫一位翻译人员。我需要帮助才能和您沟通。 | Verify the requested language is the patient's language. Review the inserted language name in the complete sentence. | Pending / ___ |
| `scenarioPhrases.consent_interpreter` | 在我同意之前，我需要一位翻译的人。 | Asking for interpretation before consent must not become agreement or a requirement to agree afterward. | Pending / ___ |
| `teachBackHint` | 只选择自己已经听懂的内容。没听懂时，可以请医护再解释。 | Review selection wording for pressure to claim understanding. | Pending / ___ |
| `teachBackConfirm` | 我听懂了：{items}。谢谢。 | Explicit patient affirmation only. Review each inserted topic and combinations, including medicine and warning signs. | Pending / ___ |
| `sumTeachBack` | 回家 — 患者已确认 | Check that summaries distinguish selected topics from explicit understanding confirmation. | Pending / ___ |
| `consentAsk` | 请带翻译人员再问一次 | Keep an interpreter request separate from consent, refusal, and understanding. | Pending / ___ |

### Spanish communication phrases

| Source key | Current text | Review focus | Decision, reviewer, locale, date |
| --- | --- | --- | --- |
| `answers.dont_understand` | No entiendo | Preserve a neutral request for help. Do not interpret as refusal or agreement. | Pending / ___ |
| `answers.speak_slowly` | Hable despacio, por favor. | Ask staff to slow their speech. This is separate from device playback speed and asking for repetition. | Pending / ___ |
| `answers.need_interpreter` | Necesito un intérprete. | Check whether professional medical interpretation is explicit enough for the setting. | Pending / ___ |
| `interpreterPhrase` | Por favor, llamen a un intérprete de {language}. Necesito ayuda para hablar con ustedes. | Verify the requested language is the patient's language. Review the inserted language name in the complete sentence. | Pending / ___ |
| `scenarioPhrases.consent_interpreter` | Necesito una persona que traduzca antes de decir que sí. | Asking for interpretation before consent must not become agreement or a requirement to agree afterward. | Pending / ___ |
| `teachBackHint` | Elija solo lo que entiende. Pida al personal que lo explique de nuevo si necesita ayuda. | Review selection wording for pressure to claim understanding. | Pending / ___ |
| `teachBackConfirm` | Entiendo: {items}. Gracias. | Explicit patient affirmation only. Review each inserted topic and combinations, including medicine and warning signs. | Pending / ___ |
| `sumTeachBack` | Ir a casa — paciente confirmó | Check that summaries distinguish selected topics from explicit understanding confirmation. | Pending / ___ |
| `consentAsk` | Pregunte otra vez con una persona que traduzca | Keep an interpreter request separate from consent, refusal, and understanding. | Pending / ___ |

### Arabic communication phrases

| Source key | Current text | Review focus | Decision, reviewer, locale, date |
| --- | --- | --- | --- |
| `answers.dont_understand` | لا أفهم | Preserve a neutral request for help. Do not interpret as refusal or agreement. | Pending / ___ |
| `answers.speak_slowly` | من فضلك تكلم/تكلمي ببطء. | Ask staff to slow their speech. This is separate from device playback speed and asking for repetition. | Pending / ___ |
| `answers.need_interpreter` | أحتاج إلى مترجم. | Check whether professional medical interpretation is explicit enough for the setting. | Pending / ___ |
| `interpreterPhrase` | من فضلك اتصلوا بمترجم للغة {language}. أحتاج مساعدة للكلام معكم. | Verify the requested language is the patient's language. Review the inserted language name in the complete sentence. | Pending / ___ |
| `scenarioPhrases.consent_interpreter` | أحتاج شخصًا يترجم قبل أن أقول نعم. | Asking for interpretation before consent must not become agreement or a requirement to agree afterward. | Pending / ___ |
| `teachBackHint` | اختر فقط ما فهمته. اطلب من الطاقم الشرح مرة أخرى إذا احتجت إلى مساعدة. | Review selection wording for pressure to claim understanding. | Pending / ___ |
| `teachBackConfirm` | أفهم: {items}. شكرًا. | Explicit patient affirmation only. Review each inserted topic and combinations, including medicine and warning signs. | Pending / ___ |
| `sumTeachBack` | العودة للبيت — أكّد المريض | Check that summaries distinguish selected topics from explicit understanding confirmation. | Pending / ___ |
| `consentAsk` | اسأل مرة أخرى مع شخص يترجم | Keep an interpreter request separate from consent, refusal, and understanding. | Pending / ___ |

### French communication phrases

| Source key | Current text | Review focus | Decision, reviewer, locale, date |
| --- | --- | --- | --- |
| `answers.dont_understand` | Je ne comprends pas | Preserve a neutral request for help. Do not interpret as refusal or agreement. | Pending / ___ |
| `answers.speak_slowly` | Parlez lentement, s’il vous plaît. | Ask staff to slow their speech. This is separate from device playback speed and asking for repetition. | Pending / ___ |
| `answers.need_interpreter` | J’ai besoin d’un interprète. | Check whether professional medical interpretation is explicit enough for the setting. | Pending / ___ |
| `interpreterPhrase` | Appelez un interprète en {language}, s’il vous plaît. J’ai besoin d’aide pour vous parler. | Verify the requested language is the patient's language. Review the inserted language name in the complete sentence. | Pending / ___ |
| `scenarioPhrases.consent_interpreter` | Il me faut une personne qui traduit avant de dire oui. | Asking for interpretation before consent must not become agreement or a requirement to agree afterward. | Pending / ___ |
| `teachBackHint` | Choisissez seulement ce que vous comprenez. Demandez au personnel de réexpliquer si besoin. | Review selection wording for pressure to claim understanding. | Pending / ___ |
| `teachBackConfirm` | Je comprends : {items}. Merci. | Explicit patient affirmation only. Review each inserted topic and combinations, including medicine and warning signs. | Pending / ___ |
| `sumTeachBack` | Retour à la maison — patient a confirmé | Check that summaries distinguish selected topics from explicit understanding confirmation. | Pending / ___ |
| `consentAsk` | Redemandez avec une personne qui traduit | Keep an interpreter request separate from consent, refusal, and understanding. | Pending / ___ |

### Vietnamese communication phrases

| Source key | Current text | Review focus | Decision, reviewer, locale, date |
| --- | --- | --- | --- |
| `answers.dont_understand` | Tôi không hiểu | Preserve a neutral request for help. Do not interpret as refusal or agreement. | Pending / ___ |
| `answers.speak_slowly` | Xin nói chậm lại. | Ask staff to slow their speech. This is separate from device playback speed and asking for repetition. | Pending / ___ |
| `answers.need_interpreter` | Xin cho tôi thông dịch viên. | Check whether professional medical interpretation is explicit enough for the setting. | Pending / ___ |
| `interpreterPhrase` | Xin gọi thông dịch viên tiếng {language}. Tôi cần giúp để trao đổi. | Verify the requested language is the patient's language. Review the inserted language name in the complete sentence. | Pending / ___ |
| `scenarioPhrases.consent_interpreter` | Tôi cần người dịch trước khi nói đồng ý. | Asking for interpretation before consent must not become agreement or a requirement to agree afterward. | Pending / ___ |
| `teachBackHint` | Chỉ chọn những điều bạn đã hiểu. Nhờ nhân viên giải thích lại nếu cần. | Review selection wording for pressure to claim understanding. | Pending / ___ |
| `teachBackConfirm` | Tôi hiểu: {items}. Cảm ơn. | Explicit patient affirmation only. Review each inserted topic and combinations, including medicine and warning signs. | Pending / ___ |
| `sumTeachBack` | Về nhà — bệnh nhân đã xác nhận | Check that summaries distinguish selected topics from explicit understanding confirmation. | Pending / ___ |
| `consentAsk` | Hỏi lại với người phiên dịch | Keep an interpreter request separate from consent, refusal, and understanding. | Pending / ___ |

## Current iteration communication controls

This section captures the exported `COMMUNICATION_COPY` and the six updated `STR.teachBackEmpty` prompts added in this iteration. All 60 entries remain pending professional human review. Their software-level semantic screening found the same four request intents across the six languages. This finding does not approve clinical use or pronunciation.

The source SHA-256 for this additional capture is `1880a2c190c68e7a60476b4b27cc497e18592e0529d40fea159f046bb7d33ed1`.

The current implementation keeps these requests in a temporary variable separate from medical answers, consent, and selected symptoms. It displays the request before playback. Playback is started through a separate control. Choosing a request does not set `teachBackAt`. These are static implementation observations and still need end-to-end validation in the intended care setting.

The departure guidance in each language matches the active `STR[lang].teachBackHint` shown above. The summary now requires an explicit confirmation timestamp before including an understanding statement. Changing a selected topic clears that timestamp. The current empty-selection prompts ask users to choose only what they understand. Confirm this complete interaction and the initial static HTML with intended users in a browser.

These requests are defined for six built-in languages. Added language packs need equivalent reviewed wording and a matching speech language. The current control implementation falls back to English text, sets its language to English, and explicitly selects English for playback. Verify that behavior in the target browser when using an added language pack.

The existing interpreter and family-phone settings remain a separate route. Important medical discussions and consent still require appropriate professional interpretation. A request cannot establish that a qualified interpreter is present.

### English current communication controls

| Exported key | Captured text | Review focus | Decision, reviewer, locale, date |
| --- | --- | --- | --- |
| `COMMUNICATION_COPY.en.title` | Help with understanding | Check that the heading describes help with mutual understanding without implying comprehension or interpreter availability. | Pending / ___ |
| `COMMUNICATION_COPY.en.hint` | Show a request. Sound starts only when you tap Play. | Clarify that choosing a request displays text and that audio starts only after the patient chooses Play. Match the actual translated play-button label. | Pending / ___ |
| `COMMUNICATION_COPY.en.repeat` | Please say that again. | Ask the staff member to repeat their message. Keep this distinct from replaying the device recording. | Pending / ___ |
| `COMMUNICATION_COPY.en.dont_understand` | I do not understand. | Preserve a neutral report of difficulty understanding. Do not record it as a refusal, lack of capacity, or agreement. | Pending / ___ |
| `COMMUNICATION_COPY.en.check` | Please tell me what you understood from my message. | Ask the staff member to restate what they understood from the patient's message. This does not state that the patient understands the care plan. | Pending / ___ |
| `COMMUNICATION_COPY.en.interpreter` | Please get a qualified medical interpreter. | Request a qualified medical interpreter. This neither confirms a connection nor gives consent. Review the locally appropriate qualification term and language or dialect request. | Pending / ___ |
| `COMMUNICATION_COPY.en.play` | Play this request | Make clear that this control speaks the selected request in the staff language. No automatic playback should occur upon selecting text. | Pending / ___ |
| `COMMUNICATION_COPY.en.clear` | Clear this request | Clear and stop the temporary request without implying that medical selections, notes, answers, or consent have been erased. | Pending / ___ |
| `COMMUNICATION_COPY.en.reviewHint` | Only choose what you understand. Ask staff to explain again if you need help. | Only select material already understood. Review for freedom to ask for another explanation without pressure to affirm comprehension. | Pending / ___ |
| `STR.en.teachBackEmpty` | Choose only the topics you understand. | Ask users to choose only topics they understand. An empty selection must remain valid and must not imply agreement, refusal, or clinical capacity. | Pending / ___ |

### Simplified Chinese current communication controls

| Exported key | Captured text | Review focus | Decision, reviewer, locale, date |
| --- | --- | --- | --- |
| `COMMUNICATION_COPY.zh.title` | 帮助彼此听明白 | Check that the heading describes help with mutual understanding without implying comprehension or interpreter availability. | Pending / ___ |
| `COMMUNICATION_COPY.zh.hint` | 点选后显示请求。点击播放才会发声。 | Clarify that choosing a request displays text and that audio starts only after the patient chooses Play. Match the actual translated play-button label. | Pending / ___ |
| `COMMUNICATION_COPY.zh.repeat` | 请再说一遍。 | Ask the staff member to repeat their message. Keep this distinct from replaying the device recording. | Pending / ___ |
| `COMMUNICATION_COPY.zh.dont_understand` | 我没有听懂。 | Preserve a neutral report of difficulty understanding. Do not record it as a refusal, lack of capacity, or agreement. | Pending / ___ |
| `COMMUNICATION_COPY.zh.check` | 请告诉我，您理解我刚才表达的是什么意思。 | Ask the staff member to restate what they understood from the patient's message. This does not state that the patient understands the care plan. The current iteration retains this sentence and its matching audio. The sentence is long and nested. Review with people who have limited literacy. | Pending / ___ |
| `COMMUNICATION_COPY.zh.interpreter` | 请找一位有资质的医疗口译员。 | Request a qualified medical interpreter. This neither confirms a connection nor gives consent. Review the locally appropriate qualification term and language or dialect request. | Pending / ___ |
| `COMMUNICATION_COPY.zh.play` | 播放这条请求 | Make clear that this control speaks the selected request in the staff language. No automatic playback should occur upon selecting text. | Pending / ___ |
| `COMMUNICATION_COPY.zh.clear` | 清除这条请求 | Clear and stop the temporary request without implying that medical selections, notes, answers, or consent have been erased. | Pending / ___ |
| `COMMUNICATION_COPY.zh.reviewHint` | 只选择自己已经听懂的内容。没听懂时，可以请医护再解释。 | Only select material already understood. Review for freedom to ask for another explanation without pressure to affirm comprehension. | Pending / ___ |
| `STR.zh.teachBackEmpty` | 请只选择自己已经听懂的内容。 | Ask users to choose only topics they understand. An empty selection must remain valid and must not imply agreement, refusal, or clinical capacity. | Pending / ___ |

### Spanish current communication controls

| Exported key | Captured text | Review focus | Decision, reviewer, locale, date |
| --- | --- | --- | --- |
| `COMMUNICATION_COPY.es.title` | Ayuda para entendernos | Check that the heading describes help with mutual understanding without implying comprehension or interpreter availability. | Pending / ___ |
| `COMMUNICATION_COPY.es.hint` | Muestre una petición. Solo sonará al tocar Reproducir. | Clarify that choosing a request displays text and that audio starts only after the patient chooses Play. Match the actual translated play-button label. | Pending / ___ |
| `COMMUNICATION_COPY.es.repeat` | Por favor, repita lo que dijo. | Ask the staff member to repeat their message. Keep this distinct from replaying the device recording. | Pending / ___ |
| `COMMUNICATION_COPY.es.dont_understand` | No entiendo. | Preserve a neutral report of difficulty understanding. Do not record it as a refusal, lack of capacity, or agreement. | Pending / ___ |
| `COMMUNICATION_COPY.es.check` | Por favor, dígame qué entendió de mi mensaje. | Ask the staff member to restate what they understood from the patient's message. This does not state that the patient understands the care plan. | Pending / ___ |
| `COMMUNICATION_COPY.es.interpreter` | Por favor, consiga un intérprete médico cualificado. | Request a qualified medical interpreter. This neither confirms a connection nor gives consent. Review the locally appropriate qualification term and language or dialect request. | Pending / ___ |
| `COMMUNICATION_COPY.es.play` | Reproducir esta petición | Make clear that this control speaks the selected request in the staff language. No automatic playback should occur upon selecting text. | Pending / ___ |
| `COMMUNICATION_COPY.es.clear` | Borrar esta petición | Clear and stop the temporary request without implying that medical selections, notes, answers, or consent have been erased. | Pending / ___ |
| `COMMUNICATION_COPY.es.reviewHint` | Elija solo lo que entiende. Pida al personal que lo explique de nuevo si necesita ayuda. | Only select material already understood. Review for freedom to ask for another explanation without pressure to affirm comprehension. | Pending / ___ |
| `STR.es.teachBackEmpty` | Elija solo los temas que entiende. | Ask users to choose only topics they understand. An empty selection must remain valid and must not imply agreement, refusal, or clinical capacity. | Pending / ___ |

### Arabic current communication controls

| Exported key | Captured text | Review focus | Decision, reviewer, locale, date |
| --- | --- | --- | --- |
| `COMMUNICATION_COPY.ar.title` | لنفهم بعضنا | Check that the heading describes help with mutual understanding without implying comprehension or interpreter availability. | Pending / ___ |
| `COMMUNICATION_COPY.ar.hint` | اختر طلبًا لعرضه. لن يبدأ الصوت حتى تضغط تشغيل. | Clarify that choosing a request displays text and that audio starts only after the patient chooses Play. Match the actual translated play-button label. | Pending / ___ |
| `COMMUNICATION_COPY.ar.repeat` | من فضلك أعد ما قلته. | Ask the staff member to repeat their message. Keep this distinct from replaying the device recording. The imperative uses a masculine singular address. Check respectful and inclusive conventions in the intended locale and dialect. | Pending / ___ |
| `COMMUNICATION_COPY.ar.dont_understand` | لا أفهم. | Preserve a neutral report of difficulty understanding. Do not record it as a refusal, lack of capacity, or agreement. | Pending / ___ |
| `COMMUNICATION_COPY.ar.check` | من فضلك أخبرني بما فهمته من كلامي. | Ask the staff member to restate what they understood from the patient's message. This does not state that the patient understands the care plan. | Pending / ___ |
| `COMMUNICATION_COPY.ar.interpreter` | من فضلك اطلب مترجمًا شفهيًا طبيًا مؤهلًا. | Request a qualified medical interpreter. This neither confirms a connection nor gives consent. Review the locally appropriate qualification term and language or dialect request. The phrase explicitly uses oral medical interpretation and qualification. Check pronunciation of شفهيًا and the local professional term. | Pending / ___ |
| `COMMUNICATION_COPY.ar.play` | تشغيل هذا الطلب | Make clear that this control speaks the selected request in the staff language. No automatic playback should occur upon selecting text. | Pending / ___ |
| `COMMUNICATION_COPY.ar.clear` | مسح هذا الطلب | Clear and stop the temporary request without implying that medical selections, notes, answers, or consent have been erased. | Pending / ___ |
| `COMMUNICATION_COPY.ar.reviewHint` | اختر فقط ما فهمته. اطلب من الطاقم الشرح مرة أخرى إذا احتجت إلى مساعدة. | Only select material already understood. Review for freedom to ask for another explanation without pressure to affirm comprehension. | Pending / ___ |
| `STR.ar.teachBackEmpty` | اختر فقط المواضيع التي فهمتها. | Ask users to choose only topics they understand. An empty selection must remain valid and must not imply agreement, refusal, or clinical capacity. | Pending / ___ |

### French current communication controls

| Exported key | Captured text | Review focus | Decision, reviewer, locale, date |
| --- | --- | --- | --- |
| `COMMUNICATION_COPY.fr.title` | Pour mieux se comprendre | Check that the heading describes help with mutual understanding without implying comprehension or interpreter availability. | Pending / ___ |
| `COMMUNICATION_COPY.fr.hint` | Affichez une demande. Le son démarre uniquement si vous touchez Écouter. | Clarify that choosing a request displays text and that audio starts only after the patient chooses Play. Match the actual translated play-button label. | Pending / ___ |
| `COMMUNICATION_COPY.fr.repeat` | Pouvez-vous répéter, s’il vous plaît ? | Ask the staff member to repeat their message. Keep this distinct from replaying the device recording. The polite question form preserves a request. | Pending / ___ |
| `COMMUNICATION_COPY.fr.dont_understand` | Je ne comprends pas. | Preserve a neutral report of difficulty understanding. Do not record it as a refusal, lack of capacity, or agreement. | Pending / ___ |
| `COMMUNICATION_COPY.fr.check` | Dites-moi ce que vous avez compris de mon message, s’il vous plaît. | Ask the staff member to restate what they understood from the patient's message. This does not state that the patient understands the care plan. | Pending / ___ |
| `COMMUNICATION_COPY.fr.interpreter` | Faites appel à un interprète médical qualifié, s’il vous plaît. | Request a qualified medical interpreter. This neither confirms a connection nor gives consent. Review the locally appropriate qualification term and language or dialect request. | Pending / ___ |
| `COMMUNICATION_COPY.fr.play` | Écouter cette demande | Make clear that this control speaks the selected request in the staff language. No automatic playback should occur upon selecting text. | Pending / ___ |
| `COMMUNICATION_COPY.fr.clear` | Effacer cette demande | Clear and stop the temporary request without implying that medical selections, notes, answers, or consent have been erased. | Pending / ___ |
| `COMMUNICATION_COPY.fr.reviewHint` | Choisissez seulement ce que vous comprenez. Demandez au personnel de réexpliquer si besoin. | Only select material already understood. Review for freedom to ask for another explanation without pressure to affirm comprehension. | Pending / ___ |
| `STR.fr.teachBackEmpty` | Choisissez seulement les sujets que vous comprenez. | Ask users to choose only topics they understand. An empty selection must remain valid and must not imply agreement, refusal, or clinical capacity. | Pending / ___ |

### Vietnamese current communication controls

| Exported key | Captured text | Review focus | Decision, reviewer, locale, date |
| --- | --- | --- | --- |
| `COMMUNICATION_COPY.vi.title` | Giúp hiểu rõ nhau | Check that the heading describes help with mutual understanding without implying comprehension or interpreter availability. | Pending / ___ |
| `COMMUNICATION_COPY.vi.hint` | Chọn yêu cầu để hiển thị. Chỉ có âm thanh khi bạn chạm nút Phát. | Clarify that choosing a request displays text and that audio starts only after the patient chooses Play. Match the actual translated play-button label. The current wording describes sound starting and uses the same Phát label as the play control. | Pending / ___ |
| `COMMUNICATION_COPY.vi.repeat` | Xin vui lòng nói lại. | Ask the staff member to repeat their message. Keep this distinct from replaying the device recording. | Pending / ___ |
| `COMMUNICATION_COPY.vi.dont_understand` | Tôi không hiểu. | Preserve a neutral report of difficulty understanding. Do not record it as a refusal, lack of capacity, or agreement. | Pending / ___ |
| `COMMUNICATION_COPY.vi.check` | Xin cho tôi biết quý vị đã hiểu điều tôi vừa nói như thế nào. | Ask the staff member to restate what they understood from the patient's message. This does not state that the patient understands the care plan. | Pending / ___ |
| `COMMUNICATION_COPY.vi.interpreter` | Xin mời một thông dịch viên y tế có chuyên môn. | Request a qualified medical interpreter. This neither confirms a connection nor gives consent. Review the locally appropriate qualification term and language or dialect request. Có chuyên môn refers to professional expertise. Confirm whether a local qualification or accredited-interpreter term is needed. | Pending / ___ |
| `COMMUNICATION_COPY.vi.play` | Phát yêu cầu này | Make clear that this control speaks the selected request in the staff language. No automatic playback should occur upon selecting text. | Pending / ___ |
| `COMMUNICATION_COPY.vi.clear` | Xóa yêu cầu này | Clear and stop the temporary request without implying that medical selections, notes, answers, or consent have been erased. | Pending / ___ |
| `COMMUNICATION_COPY.vi.reviewHint` | Chỉ chọn những điều bạn đã hiểu. Nhờ nhân viên giải thích lại nếu cần. | Only select material already understood. Review for freedom to ask for another explanation without pressure to affirm comprehension. | Pending / ___ |
| `STR.vi.teachBackEmpty` | Chỉ chọn những nội dung bạn đã hiểu. | Ask users to choose only topics they understand. An empty selection must remain valid and must not imply agreement, refusal, or clinical capacity. | Pending / ___ |

### Additional review observations

- Across the six languages, the check request asks staff to reflect the patient's message. Test this direction of communication in role-play without automatically recording mutual understanding.
- The Chinese check wording and matching audio are retained in this iteration. Its nested phrasing still needs comprehension testing with the intended reading level.
- Arabic wording should be reviewed in the intended region and heard aloud. Formal Arabic text may be understood differently from local clinical speech.
- The Vietnamese hint now describes when sound starts and names the Phát control. It remains pending professional review.
- The new professional-interpreter request improves specificity. Check local terminology for qualifications and accreditation without promising an unavailable service.
- Do not interpret the request to repeat, the request for an interpreter, or clearing a request as clinical consent. A patient may choose another communication method or ask for private help.

## Current iteration caregiver understanding controls

The exported `CAREGIVER_TEACHBACK_COPY` adds six-language wording for family and caregiver modes. All 36 entries below remain pending professional human review. No reviewer has established clinical accuracy, cultural suitability, reading accessibility, or pronunciation.

The source SHA-256 at this capture is `9f002a06d2c7cb1e05550ae387189ad01fbee6176f13e2eabc27eb44dce91f90`.

The patient's existing understanding wording remains available for a card for the speaker. A card for a child, parent, spouse or partner, or another family member uses the caregiver wording and summary label below. A caregiver's confirmation does not establish the patient's understanding or clinical consent. Review the complete card, including its relationship sentence and every selected topic.

These six built-in languages have caregiver understanding wording. Added language packs currently have no equivalent export. They do not provide this family confirmation until matching reviewed wording and speech handling are supplied. Verify the controls, empty state, and explanation in both patient and staff language when one language lacks support.

Changing the selected topic or the person the card is for clears the confirmation timestamp. The summary requires an explicit confirmation timestamp before including this statement. Confirm that changing an identity never transfers a previous person's affirmation to another patient.

### English caregiver understanding

| Exported key | Captured text | Review focus | Decision, reviewer, locale, date |
| --- | --- | --- | --- |
| `CAREGIVER_TEACHBACK_COPY.en.template` | I understand the instructions for this patient: {items}. Thank you. | Affirm only that the caregiver understands the instructions for the patient. Keep this separate from patient understanding, clinical consent, or staff verification of comprehension. Verify every inserted item in the complete sentence. | Pending / ___ |
| `CAREGIVER_TEACHBACK_COPY.en.items.medicine` | how to give this patient's medicine | Describe giving medicine to the patient. Do not change the caregiver into the person taking the medicine or add dose, timing, route, or medical advice. | Pending / ___ |
| `CAREGIVER_TEACHBACK_COPY.en.items.warning` | danger signs that mean this patient should return | Describe danger signs requiring the patient's return for care. Do not add a diagnosis or imply all signs must occur. | Pending / ___ |
| `CAREGIVER_TEACHBACK_COPY.en.items.followup` | this patient's next visit | Refer to the patient's next visit without transferring the appointment to the caregiver. | Pending / ___ |
| `CAREGIVER_TEACHBACK_COPY.en.items.cost` | the cost | Refer to the cost without implying acceptance of a charge, contract, or treatment. | Pending / ___ |
| `CAREGIVER_TEACHBACK_COPY.en.summaryLabel` | Going home — caregiver confirmed | Identify the caregiver as the person who confirmed understanding. Do not label this as the patient confirming or giving consent. | Pending / ___ |

### Simplified Chinese caregiver understanding

| Exported key | Captured text | Review focus | Decision, reviewer, locale, date |
| --- | --- | --- | --- |
| `CAREGIVER_TEACHBACK_COPY.zh.template` | 我听懂了对这位患者的说明：{items}。谢谢。 | Affirm only that the caregiver understands the instructions for the patient. Keep this separate from patient understanding, clinical consent, or staff verification of comprehension. Verify every inserted item in the complete sentence. | Pending / ___ |
| `CAREGIVER_TEACHBACK_COPY.zh.items.medicine` | 给这位患者用药的方法 | Describe giving medicine to the patient. Do not change the caregiver into the person taking the medicine or add dose, timing, route, or medical advice. | Pending / ___ |
| `CAREGIVER_TEACHBACK_COPY.zh.items.warning` | 需要让这位患者再次就医的危险信号 | Describe danger signs requiring the patient's return for care. Do not add a diagnosis or imply all signs must occur. | Pending / ___ |
| `CAREGIVER_TEACHBACK_COPY.zh.items.followup` | 这位患者的复诊安排 | Refer to the patient's next visit without transferring the appointment to the caregiver. | Pending / ___ |
| `CAREGIVER_TEACHBACK_COPY.zh.items.cost` | 费用 | Refer to the cost without implying acceptance of a charge, contract, or treatment. | Pending / ___ |
| `CAREGIVER_TEACHBACK_COPY.zh.summaryLabel` | 回家 — 家属已确认 | Identify the caregiver as the person who confirmed understanding. Do not label this as the patient confirming or giving consent. | Pending / ___ |

### Spanish caregiver understanding

| Exported key | Captured text | Review focus | Decision, reviewer, locale, date |
| --- | --- | --- | --- |
| `CAREGIVER_TEACHBACK_COPY.es.template` | Entiendo las indicaciones para la persona a mi cuidado: {items}. Gracias. | Affirm only that the caregiver understands the instructions for the patient. Keep this separate from patient understanding, clinical consent, or staff verification of comprehension. Verify every inserted item in the complete sentence. | Pending / ___ |
| `CAREGIVER_TEACHBACK_COPY.es.items.medicine` | cómo darle los medicamentos a esta persona | Describe giving medicine to the patient. Do not change the caregiver into the person taking the medicine or add dose, timing, route, or medical advice. | Pending / ___ |
| `CAREGIVER_TEACHBACK_COPY.es.items.warning` | las señales de peligro por las que debe volver | Describe danger signs requiring the patient's return for care. Do not add a diagnosis or imply all signs must occur. | Pending / ___ |
| `CAREGIVER_TEACHBACK_COPY.es.items.followup` | su próxima visita | Refer to the patient's next visit without transferring the appointment to the caregiver. | Pending / ___ |
| `CAREGIVER_TEACHBACK_COPY.es.items.cost` | el coste | Refer to the cost without implying acceptance of a charge, contract, or treatment. | Pending / ___ |
| `CAREGIVER_TEACHBACK_COPY.es.summaryLabel` | Ir a casa — acompañante confirmó | Identify the caregiver as the person who confirmed understanding. Do not label this as the patient confirming or giving consent. | Pending / ___ |

### Arabic caregiver understanding

| Exported key | Captured text | Review focus | Decision, reviewer, locale, date |
| --- | --- | --- | --- |
| `CAREGIVER_TEACHBACK_COPY.ar.template` | أفهم التعليمات الخاصة بهذا المريض: {items}. شكرًا. | Affirm only that the caregiver understands the instructions for the patient. Keep this separate from patient understanding, clinical consent, or staff verification of comprehension. Verify every inserted item in the complete sentence. | Pending / ___ |
| `CAREGIVER_TEACHBACK_COPY.ar.items.medicine` | كيفية إعطاء الدواء لهذا المريض | Describe giving medicine to the patient. Do not change the caregiver into the person taking the medicine or add dose, timing, route, or medical advice. | Pending / ___ |
| `CAREGIVER_TEACHBACK_COPY.ar.items.warning` | علامات الخطر التي تستدعي عودته للرعاية | Describe danger signs requiring the patient's return for care. Do not add a diagnosis or imply all signs must occur. | Pending / ___ |
| `CAREGIVER_TEACHBACK_COPY.ar.items.followup` | موعد زيارته القادمة | Refer to the patient's next visit without transferring the appointment to the caregiver. | Pending / ___ |
| `CAREGIVER_TEACHBACK_COPY.ar.items.cost` | التكلفة | Refer to the cost without implying acceptance of a charge, contract, or treatment. | Pending / ___ |
| `CAREGIVER_TEACHBACK_COPY.ar.summaryLabel` | العودة للبيت — أكّد مقدّم الرعاية | Identify the caregiver as the person who confirmed understanding. Do not label this as the patient confirming or giving consent. | Pending / ___ |

### French caregiver understanding

| Exported key | Captured text | Review focus | Decision, reviewer, locale, date |
| --- | --- | --- | --- |
| `CAREGIVER_TEACHBACK_COPY.fr.template` | Je comprends les consignes pour cette personne : {items}. Merci. | Affirm only that the caregiver understands the instructions for the patient. Keep this separate from patient understanding, clinical consent, or staff verification of comprehension. Verify every inserted item in the complete sentence. | Pending / ___ |
| `CAREGIVER_TEACHBACK_COPY.fr.items.medicine` | comment lui donner ses médicaments | Describe giving medicine to the patient. Do not change the caregiver into the person taking the medicine or add dose, timing, route, or medical advice. | Pending / ___ |
| `CAREGIVER_TEACHBACK_COPY.fr.items.warning` | les signes de danger qui nécessitent son retour | Describe danger signs requiring the patient's return for care. Do not add a diagnosis or imply all signs must occur. | Pending / ___ |
| `CAREGIVER_TEACHBACK_COPY.fr.items.followup` | son prochain rendez-vous | Refer to the patient's next visit without transferring the appointment to the caregiver. | Pending / ___ |
| `CAREGIVER_TEACHBACK_COPY.fr.items.cost` | le coût | Refer to the cost without implying acceptance of a charge, contract, or treatment. | Pending / ___ |
| `CAREGIVER_TEACHBACK_COPY.fr.summaryLabel` | Retour à la maison — accompagnant a confirmé | Identify the caregiver as the person who confirmed understanding. Do not label this as the patient confirming or giving consent. | Pending / ___ |

### Vietnamese caregiver understanding

| Exported key | Captured text | Review focus | Decision, reviewer, locale, date |
| --- | --- | --- | --- |
| `CAREGIVER_TEACHBACK_COPY.vi.template` | Tôi đã hiểu hướng dẫn dành cho người bệnh này: {items}. Cảm ơn. | Affirm only that the caregiver understands the instructions for the patient. Keep this separate from patient understanding, clinical consent, or staff verification of comprehension. Verify every inserted item in the complete sentence. | Pending / ___ |
| `CAREGIVER_TEACHBACK_COPY.vi.items.medicine` | cách cho người bệnh này dùng thuốc | Describe giving medicine to the patient. Do not change the caregiver into the person taking the medicine or add dose, timing, route, or medical advice. | Pending / ___ |
| `CAREGIVER_TEACHBACK_COPY.vi.items.warning` | những dấu hiệu nguy hiểm cần đưa người bệnh này quay lại cơ sở y tế | Describe danger signs requiring the patient's return for care. Do not add a diagnosis or imply all signs must occur. | Pending / ___ |
| `CAREGIVER_TEACHBACK_COPY.vi.items.followup` | lần tái khám của người bệnh này | Refer to the patient's next visit without transferring the appointment to the caregiver. | Pending / ___ |
| `CAREGIVER_TEACHBACK_COPY.vi.items.cost` | chi phí | Refer to the cost without implying acceptance of a charge, contract, or treatment. | Pending / ___ |
| `CAREGIVER_TEACHBACK_COPY.vi.summaryLabel` | Về nhà — người chăm sóc đã xác nhận | Identify the caregiver as the person who confirmed understanding. Do not label this as the patient confirming or giving consent. | Pending / ___ |

### Caregiver review observations

- Check whether each regional term describes the intended family member or caregiver and remains distinct from the patient. Spanish and French use an accompanying-person term.
- Arabic uses generic masculine grammatical forms. Check respectful local usage and the complete relationship sentence for all patients and caregivers.
- Check the length of each complete sentence when all four items are selected. Test comprehension with people who have limited literacy.
- Listen to the actual new template segments, each topic, and their joined sequence with the existing thank-you audio. Review natural pauses, word accuracy, spoken quality, and language consistency.
- An explicit caregiver confirmation must remain optional. Asking for repetition or an interpreter must not be recorded as consent or a refusal.

## Review completion record

- Source version and SHA-256
- Language, country or region, and dialect
- Language reviewer and qualifications
- Clinician or qualified medical interpreter and relevant setting
- Patient and caregiver wording decisions
- Final pronunciation review and voice identifier
- Recorded audio and manifest identifiers
- Complete card sequence and phone or browser tested
- Patient comprehension and private-response observations
- Remaining limitations and next review date
- Explicit human sign-off and date

No reviewer names, qualifications, or sign-off have been recorded for this worksheet. All rows remain pending.

## Blood type audio review

A qualified reviewer must listen to each of `A+`, `A-`, `B+`, `B-`, `AB+`, `AB-`, `O+`, and `O-` in English, Simplified Chinese, Spanish, Arabic, French, and Vietnamese. For each of the 48 recordings, confirm that every letter and the correct positive or negative designation are spoken clearly. Keep the written card visible for comparison throughout playback. Neither the card nor the audio establishes blood type. Do not use either for clinical decisions. All 48 listening checks remain pending.
