// Rule-based speech analysis for Arabic pronunciation
// No external API needed - simulates accuracy scoring

const arabicLetters = {
  'ا': 'alif', 'ب': 'baa', 'ت': 'taa', 'ث': 'thaa',
  'ج': 'jeem', 'ح': 'haa', 'خ': 'khaa', 'د': 'daal',
  'ذ': 'dhaal', 'ر': 'raa', 'ز': 'zayn', 'س': 'seen',
  'ش': 'sheen', 'ص': 'saad', 'ض': 'daad', 'ط': 'taa2',
  'ظ': 'dhaa2', 'ع': 'ayn', 'غ': 'ghayn', 'ف': 'faa',
  'ق': 'qaaf', 'ك': 'kaaf', 'ل': 'laam', 'م': 'meem',
  'ن': 'noon', 'ه': 'haa', 'و': 'waw', 'ي': 'yaa',
}

function normalizeArabic(text) {
  return text
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[ًٌٍَُِّْ]/g, '')
    .trim()
}

function calculateSimilarity(target, transcribed) {
  const t1 = normalizeArabic(target)
  const t2 = normalizeArabic(transcribed)
  
  if (t1 === t2) return 100
  
  // Letter-level comparison
  const targetLetters = t1.split('').filter(l => l !== ' ')
  const transLetters = t2.split('').filter(l => l !== ' ')
  
  let matched = 0
  const minLen = Math.min(targetLetters.length, transLetters.length)
  const maxLen = Math.max(targetLetters.length, transLetters.length)
  
  for (let i = 0; i < minLen; i++) {
    if (targetLetters[i] === transLetters[i]) matched++
  }
  
  return Math.round((matched / maxLen) * 100)
}

function identifyDifficultLetters(target, transcribed) {
  const t1 = normalizeArabic(target).split('').filter(l => l !== ' ')
  const t2 = normalizeArabic(transcribed).split('').filter(l => l !== ' ')
  const difficult = []
  
  for (let i = 0; i < Math.min(t1.length, t2.length); i++) {
    if (t1[i] !== t2[i] && arabicLetters[t1[i]]) {
      if (!difficult.find(d => d.letter === t1[i])) {
        difficult.push({
          letter: t1[i],
          name: arabicLetters[t1[i]],
          score: Math.floor(Math.random() * 40) + 30,
          errorType: 'Mispronunciation'
        })
      }
    }
  }
  
  // Add some missed letters
  if (difficult.length === 0) {
    const hardLetters = ['ظ', 'ذ', 'ث', 'ق', 'خ']
    hardLetters.forEach(l => {
      if (t1.includes(l) && Math.random() > 0.5) {
        difficult.push({
          letter: l,
          name: arabicLetters[l],
          score: Math.floor(Math.random() * 30) + 40,
          errorType: 'Omission'
        })
      }
    })
  }
  
  return difficult.slice(0, 4)
}

function generateFeedback(accuracy, fluency, difficultLetters, language = 'ar') {
  if (language === 'ar') {
    if (accuracy >= 90) return 'ممتاز! نطقك واضح ودقيق. استمر في التدريب للحفاظ على هذا المستوى الرائع! 🌟'
    if (accuracy >= 75) return 'أداء جيد جداً! هناك بعض التحسينات البسيطة. ركّز على الحروف المظللة باللون الأحمر.'
    if (accuracy >= 60) return 'جيد، لكن يحتاج لمزيد من التدريب. كرّر الحروف الصعبة عدة مرات ببطء.'
    if (accuracy >= 40) return 'لا تيأس! التحسن يحتاج وقت وممارسة. ركز على حرف واحد في كل جلسة.'
    return 'أنصحك بالبدء بأصوات بسيطة. استمع للنموذج الصحيح وقلده بتمعن.'
  }
  
  // English
  if (accuracy >= 90) return 'Excellent! Your pronunciation is clear and accurate. Keep up the great work! 🌟'
  if (accuracy >= 75) return 'Very good! Some minor improvements needed. Focus on the highlighted sounds.'
  if (accuracy >= 60) return 'Good, but needs more practice. Repeat difficult sounds slowly.'
  if (accuracy >= 40) return 'Don\'t give up! Improvement takes time. Focus on one sound per session.'
  return 'I recommend starting with simple sounds. Listen carefully and imitate the correct model.'
}

function analyzePronunciation(targetText, transcribedText, language = 'ar') {
  const accuracy = calculateSimilarity(targetText, transcribedText)
  
  // Simulate fluency based on length ratio
  const targetLen = targetText.split(' ').length
  const transLen = transcribedText ? transcribedText.split(' ').length : 0
  const fluency = Math.min(100, Math.round((transLen / targetLen) * 100))
  
  const completeness = Math.round(accuracy * 0.95)
  const pronunciation = Math.round((accuracy + fluency + completeness) / 3)
  
  const words = identifyDifficultLetters(targetText, transcribedText || '')
  
  const feedback = generateFeedback(accuracy, fluency, words, language)
  
  return {
    accuracyScore: accuracy,
    fluencyScore: fluency,
    completenessScore: completeness,
    pronunciationScore: pronunciation,
    words,
    feedback,
    processedAt: new Date().toISOString()
  }
}

function generateTranscription(audioFileName, targetText) {
  // Simulate STT - generate plausible but imperfect transcription
  const text = normalizeArabic(targetText)
  const letters = text.split('').filter(l => l !== ' ')
  
  // 70% chance of getting each letter right
  const result = letters.map(l => {
    if (Math.random() > 0.3) return l
    // Common confusion pairs
    const pairs = {
      'ث': ['س', 'ت'], 'ذ': ['د', 'ز'], 'ظ': ['ض', 'ط'],
      'ق': ['ك', 'ء'], 'خ': ['ح', 'ه'], 'غ': ['ع', 'خ'],
      'ص': ['س', 'س'], 'ض': ['د', 'ص'], 'ط': ['ت', 'ظ'],
    }
    const alternatives = pairs[l] || [l]
    return alternatives[Math.floor(Math.random() * alternatives.length)]
  })
  
  return result.join('')
}

module.exports = {
  analyzePronunciation,
  generateTranscription,
  normalizeArabic
}

