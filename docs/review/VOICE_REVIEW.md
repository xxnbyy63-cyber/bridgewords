# 六语言句稿与配音检查

本稿保留早期收集的 49 处语言建议，供 v72 专业语言审校参考。下表是建议记录，不表示当前版本已采用建议用语。v72 使用现有中文 v65 录音和其他五种语言 v49 录音。中文轻声和首尾保护已做技术修复，母语医疗语言审校仍待完成。

## 早期发现与建议背景

- 播放器原先固定提前截去片段尾部最多 60 毫秒，末尾辅音可能损失。修复版播放到完整片段结束。
- 中文使用统一的“我有{症状}”模板，产生“我有发烧”“我有小便时痛”等不自然表达。常用症状适合使用完整句子。
- 中文本地配音脚本逐位处理数字，10 会读成“一零”。痛评分数等数量需要按数值表达，电话号码等标识需要逐位表达。
- 法语、英语、越南语等也有模板与词性搭配问题，详见下面逐句建议。

## 原有录音覆盖

|语言|录音映射|单文件核心录音|
|---|---:|---:|
|en|518|168|
|zh|520|168|
|es|513|167|
|ar|515|167|
|fr|515|167|
|vi|510|167|

v72 六个音频文件合计 24,714,974 字节。技术核对涵盖句稿、录音映射、边界与播放行为，专业人工听审和母语医疗语言审校仍待完成。

## 逐句修改建议

|语言|位置|原句|建议稿|
|---|---|---|---|
|en|symptom.bleeding|I have bleeding.|I’m bleeding.|
|en|symptom.allergic|I have allergy reaction.|I’m having an allergic reaction.|
|zh|symptom.chest_pain|我有胸痛。|我胸口痛。|
|zh|symptom.fever|我有发烧。|我发烧了。|
|zh|symptom.cough|我有咳嗽。|我咳嗽。|
|zh|symptom.headache|我有头痛。|我头痛。|
|zh|symptom.stomach_pain|我有肚子痛。|我肚子痛。|
|zh|symptom.bleeding|我有出血。|我在出血。|
|zh|symptom.injury|我有外伤。|我受伤了。|
|zh|symptom.breathing|我有呼吸困难。|我呼吸困难。|
|zh|symptom.allergic|我有过敏反应。|我出现了过敏反应。|
|zh|symptom.toothache|我有牙痛。|我牙痛。|
|zh|symptom.sore_throat|我有喉咙痛。|我喉咙痛。|
|zh|symptom.ear_pain|我有耳朵痛。|我耳朵痛。|
|zh|symptom.rash|我有皮疹。|我起了皮疹。|
|zh|symptom.diarrhea|我有拉肚子。|我拉肚子。|
|zh|symptom.eye_pain|我有眼睛痛。|我眼睛痛。|
|zh|symptom.vision_change|我眼睛看不清了。|我的视力有变化。|
|zh|symptom.urination_pain|我有小便时痛。|我小便时会痛。|
|zh|symptom.back_pain|我有背痛。|我背痛。|
|zh|symptom.joint_pain|我有关节痛。|我关节痛。|
|zh|symptom.weakness_numbness|我没力气，或者发麻。|我觉得没力气，或者身体发麻。|
|zh|help|我需要帮助。我不太会说这里的语言。|我需要帮助。我不太会说当地的语言。|
|zh|noSymptom|请帮助我。我需要医疗救治。|请帮帮我。我需要医疗帮助。|
|zh|areaSentence|问题在我的{area}。|我不舒服的部位是{area}。|
|zh|painSentence|我的疼痛程度是 10 分中的 {n} 分。|我的疼痛是{n}分（满分10分）。|
|zh|question.allergy|您对什么药物过敏吗？|您有药物过敏吗？|
|es|symptom.dizziness|Tengo mareo.|Tengo mareos.|
|es|symptom.allergic|Tengo reacción alérgica.|Tengo una reacción alérgica.|
|es|symptom.urination_pain|Tengo dolor al orinar.|Me duele al orinar.|
|es|symptom.weakness_numbness|Me siento con debilidad o entumecimiento.|Siento debilidad o entumecimiento.|
|ar|symptom.allergic|أعاني من تفاعل حساسية.|لديّ رد فعل تحسّسي.|
|fr|symptom.chest_pain|J’ai une douleur à la poitrine.|J’ai mal à la poitrine.|
|fr|symptom.cough|J’ai une toux.|Je tousse.|
|fr|symptom.headache|J’ai un mal de tête.|J’ai mal à la tête.|
|fr|symptom.stomach_pain|J’ai un mal au ventre.|J’ai mal au ventre.|
|fr|symptom.dizziness|J’ai étourdissement.|J’ai des vertiges.|
|fr|symptom.bleeding|J’ai un saignement.|Je saigne.|
|fr|symptom.allergic|J’ai réaction allergique.|J’ai une réaction allergique.|
|fr|symptom.toothache|J’ai un mal de dents.|J’ai mal aux dents.|
|fr|symptom.sore_throat|J’ai un mal de gorge.|J’ai mal à la gorge.|
|fr|symptom.ear_pain|J’ai un mal d’oreille.|J’ai mal à l’oreille.|
|fr|symptom.rash|J’ai une éruption.|J’ai une éruption cutanée.|
|fr|symptom.diarrhea|J’ai diarrhée.|J’ai la diarrhée.|
|fr|symptom.fainted|Je me suis évanoui.|J’ai perdu connaissance.|
|fr|symptom.urination_pain|J’ai douleur quand j’urine.|J’ai mal quand j’urine.|
|fr|symptom.weakness_numbness|Je me sens faible ou engourdi.|Je ressens de la faiblesse ou des engourdissements.|
|vi|symptom.nausea|Tôi bị muốn nôn.|Tôi buồn nôn, có thể sẽ nôn.|
|vi|symptom.weakness_numbness|Tôi bị yếu hoặc tê.|Tôi thấy yếu hoặc tê bì.|

## 配音方案

建议继续采用完整句稿、预制录音、同源离线播放的架构。常用就医表达先统一审核，再制作录音并逐条对齐文字与片段时间。这样能减少手机内置语音服务缺少语言或读错语言的问题。

|方案|适用情况|仍需完成|
|---|---|---|
|母语医疗口译人员录音|优先保证自然语气与医疗表达|确认地区用语与授权，逐条听审，制作离线音频包|
|Sound 插件生成整句录音|希望替换现有合成音色|添加 Sound 插件，选音色，母语听审，核验全部句子与时间映射|
|项目现有本地 Piper|希望沿用本地构建流程|明确选用 Piper，先规范完整句稿与中文数字、多音字、停顿，再生成候选并听审|
|手机本地系统语音|临时输入等动态文字|匹配本地语言，验证目标设备语音是否可用|

中文建议以自然普通话、清晰中速、平稳语气为目标。疼痛分数、左右侧、过敏否定、血型字母及阴阳性应逐项听审。其余五种语言同样需要审核这些医疗关键信息。

小米自带浏览器和真实 iPhone 的听感与后台恢复行为仍需实机验证。浏览器引擎测试覆盖软件行为，不能代替这些设备的实际听审。
