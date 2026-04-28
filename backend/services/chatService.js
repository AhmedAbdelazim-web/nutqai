// AI Speech Therapist - Comprehensive responses with user context

const pronunciationTips = {
  ar: {
    'ا': 'حرف الألف: افتح فمك واضغط على الحنك السفلي. اجعل الصوت ينطلق بسهولة. كرر: "آ-أ-إ"',
    'ب': 'حرف الباء: أغلق شفتيك ثم افتحهما بقوة مع دفع الهواء. كرر: "با-بي-بو"',
    'ت': 'حرف التاء: ضع طرف لسانك خلف أسنانك العليا وادفع الهواء. كرر: "تا-تي-تو"',
    'ث': 'حرف الثاء: ضع طرف لسانك بين أسنانك قليلاً وادفع الهواء بخفة. كرر: "ثا-ثي-ثو"',
    'ج': 'حرف الجيم: اجعل وسط لسانك يلامس سقف فمك. كرر: "جا-جي-جو"',
    'ح': 'حرف الحاء: اجعل الهواء يخرج من وسط الحلق بسلاسة. كرر: "حا-حي-حو"',
    'خ': 'حرف الخاء: اجعل الهواء يخرج من خلف الحلق باحتكاك خفيف. كرر: "خا-خي-خو"',
    'د': 'حرف الدال: ضع طرف لسانك خلف أسنانك العليا وادفع الهواء بقوة. كرر: "دا-دي-دو"',
    'ذ': 'حرف الذال: ضع طرف لسانك بين أسنانك قليلاً. كرر: "ذا-ذي-ذو"',
    'ر': 'حرف الراء: اضغط بطرف لسانك على الثة العليا ثم انزلق للخلف. كرر: "را-ري-رو"',
    'ز': 'حرف الزاي: ضع طرف لسانك خلف أسنانك العليا. كرر: "زا-زي-زو"',
    'س': 'حرف السين: ضع طرف لسانك خلف أسنانك السفلى. كرر: "سا-سي-سو"',
    'ش': 'حرف الشين: ارفع وسط لسانك للأعلى وقربه من سقف فمك. كرر: "شا-شي-شو"',
    'ص': 'حرف الصاد: اضغط بلسانك على الثة العليا مع شدّة. كرر: "صا-صي-صو"',
    'ض': 'حرف الضاد: أغلق فمك ثم افتحه بقوة مع صوت جهوري. كرر: "ضا-ضي-ضو"',
    'ط': 'حرف الطاء: أغلق فمك تماماً ثم افتحه بانفجار. كرر: "طا-طي-طو"',
    'ظ': 'حرف الظاء: اضغط بلسانك على الثة العليا مع شدّة. كرر: "ظا-ظي-ظو"',
    'ع': 'حرف العين: اضغط على وسط الحلق قليلاً مع خروج صوت عميق. كرر: "عا-عي-عو"',
    'غ': 'حرف الغين: شبيه بالعين لكن مع اهتزاز أقوى في الحلق. كرر: "غا-غي-غو"',
    'ف': 'حرف الفاء: ضع أسنانك السفلى على شفتك العليا. كرر: "فا-في-فو"',
    'ق': 'حرف القاف: اضغط بجذر لسانك على الحنك الناعم خلف الثة. كرر: "قا-قي-قو"',
    'ك': 'حرف الكاف: ارفع خلف لسانك ليلامس سقف فمك. كرر: "كا-كي-كو"',
    'ل': 'حرف اللام: ضع طرف لسانك على الثة العليا. كرر: "لا-لي-لو"',
    'م': 'حرف الميم: أغلق شفتيك وادفع الهواء من أنفك. كرر: "ما-مي-مو"',
    'ن': 'حرف النون: ضع طرف لسانك على الثة العليا. كرر: "نا-ني-نو"',
    'ه': 'حرف الهاء: اجعل الهواء يخرج من الحلق بسلاسة. كرر: "ها-هي-هو"',
    'و': 'حرف الواو: قرب شفتيك من بعضهما. كرر: "وَ-وِ-وُ"',
    'ي': 'حرف الياء: ارفع وسط لسانك للأعلى. كرر: "يا-يي-يو"',
  },
  en: {
    'r': 'R sound: Curl your tongue slightly back and vibrate it. Repeat: "ra-ree-roo"',
    's': 'S sound: Place tongue behind upper teeth. Repeat: "sa-see-soo"',
    'th': 'TH sound: Put tongue between teeth. Repeat: "tha-thee-thoo"',
    'l': 'L sound: Touch tongue tip to upper teeth ridge. Repeat: "la-lee-loo"',
    'sh': 'SH sound: Round lips and push air slowly. Repeat: "sha-she-shoo"',
    'f': 'F sound: Bite lower lip gently. Repeat: "fa-fee-foo"',
    'v': 'V sound: Like F but with voice. Repeat: "va-vee-voo"',
  }
}

const generalAdvice = {
  ar: [
    'نصيحة: تدرب 15 دقيقة يومياً أفضل من ساعة مرة واحدة في الأسبوع.',
    'حاول تسجيل صوتك والاستماع إليه. هذا يساعدك على ملاحظة الأخطاء بنفسك.',
    'اقرأ نصاً قصيراً بصوت عالٍ كل يوم. القراءة تُحسّن النطق بشكل كبير.',
    'تأكد من فتح فمك بشكل كافٍ عند النطق بالحروف الثقيلة.',
    'الاسترخاء مهم! توتر الفك يؤثر على وضوح النطق.',
    'شرب الماء بانتظام يساعد على ترطيب الحلق وتحسين النطق.',
    'تمرين الاستنشاق والزفير يقوي عضلات التنفس المساعدة للنطق.',
    'حاول التحدث ببطء أولاً، ثم زد السرعة تدريجياً مع الحفاظ على الوضوح.',
  ],
  en: [
    'Tip: 15 minutes daily practice is better than one hour weekly.',
    'Try recording yourself and listening back. This helps you notice mistakes.',
    'Read a short text aloud every day. Reading greatly improves pronunciation.',
    'Make sure to open your mouth wide enough for heavy sounds.',
    'Relaxation is important! Jaw tension affects speech clarity.',
    'Drink water regularly to keep your throat hydrated.',
    'Breathing exercises strengthen the muscles used for speech.',
    'Start speaking slowly, then gradually increase speed while maintaining clarity.',
  ]
}

const encouragements = {
  ar: [
    'رائع! كل تكرار يجعلك أفضل. استمر! 💪',
    'أحسنت! ألاحظ تحسناً في نطقك. تابع! ⭐',
    'ممتاز! أنت تتقدم بخطى ثابتة. فخور بك! 🎉',
    'جميل جداً! الحرف أصبح أوضح. كرّر مرة أخرى! ✨',
    'تحسن ملحوظ! استمر في التدريب اليومي. 🌟',
    'ممتاز! صوتك أصبح أكثر وضوحاً. استمر في هذا الأداء! 🏆',
  ],
  en: [
    'Great! Every repetition makes you better. Keep going! 💪',
    'Well done! I notice improvement in your pronunciation. Continue! ⭐',
    'Excellent! You are making steady progress. Proud of you! 🎉',
    'Very nice! The sound is clearer now. Repeat once more! ✨',
    'Noticeable improvement! Keep up the daily practice. 🌟',
    'Excellent! Your voice is becoming clearer. Keep it up! 🏆',
  ]
}

const difficultyOrder = {
  ar: ['ا', 'ب', 'ت', 'د', 'ذ', 'ر', 'ز', 'س', 'ش', 'ص', 'ض', 'ط', 'ظ', 'ع', 'غ', 'ف', 'ق', 'ك', 'ل', 'م', 'ن', 'ه', 'و', 'ي', 'ج', 'ح', 'خ', 'ث'],
}

function getRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}

function extractLetters(message, language = 'ar') {
  const letters = []
  if (language === 'ar') {
    const arabicLetters = Object.keys(pronunciationTips.ar)
    for (const l of arabicLetters) {
      if (message.includes(l)) letters.push(l)
    }
  } else {
    const enKeys = Object.keys(pronunciationTips.en)
    for (const k of enKeys) {
      if (message.toLowerCase().includes(k)) letters.push(k)
    }
  }
  return letters
}

function buildResponse(message, language = 'ar', context = {}) {
  const msg = message.toLowerCase().trim()
  const lang = language === 'ar' ? 'ar' : 'en'
  const tips = pronunciationTips[lang]
  const advice = generalAdvice[lang]
  const encouragement = encouragements[lang]
  
  const mentionedLetters = extractLetters(message, lang)
  const difficultLetters = context.difficultLetters || []
  const recentAccuracy = context.recentAccuracy || 0
  const totalSessions = context.totalSessions || 0
  
  // Greeting
  if (msg.length < 10 || /^(مرحب|أهلا|سلام|هلا|hello|hi|hey|good)/.test(msg)) {
    let welcome = 'مرحباً! أنا د. نُطقي 👨‍⚕️، أخصائي التخاطب الذكي.'
    if (lang === 'en') welcome = 'Hello! I am Dr. NutqAI 👨‍⚕️, your AI speech therapist.'
    
    if (totalSessions > 0) {
      welcome += ` لقد أكملت ${totalSessions} جلسات حتى الآن. `
      if (recentAccuracy > 80) welcome += 'أداؤك ممتاز! 🌟'
      else if (recentAccuracy > 60) welcome += 'أداؤك جيد ويتحسن يوماً بعد يوم! 📈'
      else welcome += 'نحن في طريقنا للتحسن معاً! 💪'
    } else {
      welcome += ' كيف يمكنني مساعدتك اليوم؟'
    }
    
    return welcome + '\n\nيمكنك أن تسألني عن:\n• تمارين لحرف معين\n• تقييم نطقك\n• نصائح للتحسن'
  }
  
  // Exercise request
  if (/تمرين|exercise|practice|تمارين|help/.test(msg)) {
    if (mentionedLetters.length > 0) {
      const letter = mentionedLetters[0]
      return tips[letter] || 'لنبدأ بالتدريج. اختر حرفاً واحداً وكرره عشر مرات ببطء ووضوح.'
    }
    
    if (difficultLetters.length > 0) {
      const letter = difficultLetters[0]
      const tip = tips[letter]
      if (tip) return `بناءً على تقدمك، أرى أن حرف "${letter}" يحتاج لمزيد من التدريب.\n\n${tip}`
    }
    
    return lang === 'ar' 
      ? 'ما الحرف الذي تريد التمرن عليه؟ يمكنك كتابة الحرف مباشرة (مثل: راء، قاف، خاء)'
      : 'Which sound would you like to practice? You can type the letter directly.'
  }
  
  // Assessment/evaluation request
  if (/تقييم|assessment|result|score|grade|نتيجة/.test(msg)) {
    if (difficultLetters.length > 0) {
      const lettersStr = difficultLetters.join('، ')
      return `بناءً على تقدمك، أنصحك بالتركيز على الحروف التالية: ${lettersStr}\n\nحاول تكرار كل حرف 10 مرات يومياً مع الاستماع للنموذج الصحيح.`
    }
    if (recentAccuracy > 0) {
      if (recentAccuracy >= 80) return `أداؤك العام ${recentAccuracy}% - ممتاز! 🌟 استمر في هذا المستوى الرائع.`
      if (recentAccuracy >= 60) return `أداؤك العام ${recentAccuracy}% - جيد جداً! 📈 مع الممارسة ستصل للتميز.`
      return `أداؤك العام ${recentAccuracy}% - لا تيأس! 💪 كل جلسة تجعلك أفضل. ركز على الحروف الأساسية أولاً.`
    }
    return 'لم يتم تسجيل أي بيانات بعد. ابدأ بتمارين النطق لتحصل على تقييم مخصص!'
  }
  
  // Recording/performance feedback
  if (/سجلت|تسجيل|recorded|recording|done|finished|أداء/.test(msg)) {
    let response = getRandom(encouragement)
    if (difficultLetters.length > 0) {
      response += `\n\nأنصحك بالتركيز على: ${difficultLetters.join('، ')}`
    }
    response += `\n\n${getRandom(advice)}`
    return response
  }
  
  // Progress question
  if (/تقدم|progress|كيف أنا|how am i|مستواي/.test(msg)) {
    if (totalSessions === 0) {
      return 'لم تبدأ جلسات التدريب بعد. اذهب إلى صفحة التمارين وابدأ رحلتك! 🚀'
    }
    let response = `لقد أكملت ${totalSessions} جلسة حتى الآn. `
    if (recentAccuracy >= 80) response += 'أنت في المستوى المتقدم! 🏆'
    else if (recentAccuracy >= 60) response += 'أنت في المستوى المتوسط. استمر! 📈'
    else response += 'أنت في المستوى المبتدئ. لا تستعجل، التحسن يأتي بالتدريب! 💪'
    
    if (difficultLetters.length > 0) {
      response += `\n\nالحروف التي تحتاج تدريباً: ${difficultLetters.join('، ')}`
    }
    return response
  }
  
  // Difficult letters question
  if (/صعب|difficult|hard|صعوبة|أخطائي|mistakes/.test(msg)) {
    if (difficultLetters.length > 0) {
      return `الحروف التي تحتاج تدريباً أكثر: ${difficultLetters.join('، ')}\n\n${getRandom(advice)}`
    }
    return 'سجل بعض التمارين أولاً لأستطيع تحديد الحروف التي تحتاج تحسيناً.'
  }
  
  // Advice request
  if (/نصيحة|advice|tip|نصائح|suggestion/.test(msg)) {
    return getRandom(advice)
  }
  
  // Encouragement request
  if (/شجع|motivate|encourage|محبط|frustrated|صعب/.test(msg)) {
    return getRandom(encouragement) + '\n\n' + getRandom(advice)
  }
  
  // Specific letter mentioned without context
  if (mentionedLetters.length > 0) {
    const letter = mentionedLetters[0]
    const tip = tips[letter]
    if (tip) {
      let response = tip
      if (difficultLetters.includes(letter)) {
        response = `أرى أنك تعمل على حرف "${letter}" وهو أحد الحروف التي تحتاج تدريباً.\n\n${tip}`
      }
      return response
    }
  }
  
  // Default responses
  const defaults = [
    ...encouragement,
    ...advice,
    lang === 'ar' 
      ? 'يمكنك اختيار تمرين من صفحة التمارين والبدء فوراً. ما الحرف الذي تريد التركيز عليه؟'
      : 'You can choose an exercise from the exercises page. Which sound do you want to focus on?',
    lang === 'ar'
      ? 'ما الحرف الذي تشعر بصعوبة في نطقه؟ سأساعدك في تدريبه خطوة بخطوة.'
      : 'Which sound do you find difficult? I will help you practice it step by step.',
  ]
  
  return getRandom(defaults)
}

module.exports = { buildResponse, pronunciationTips }

