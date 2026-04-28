import { useState, useRef, useEffect, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Mic, StopCircle, Play, Volume2, ChevronLeft, ChevronRight, RotateCcw, Trophy, ArrowRight, Ear, CheckCircle, XCircle } from 'lucide-react'
import { recordingService } from '../services/api'
import { ARABIC_LETTERS, WORDS_BY_LETTER, SENTENCES, PRONUNCIATION_TIPS } from '../data/exercises'

const LEVELS = [
  { id: 'letters', label_ar: 'الحروف', label_en: 'Letters' },
  { id: 'words', label_ar: 'الكلمات', label_en: 'Words' },
  { id: 'sentences', label_ar: 'الجمل', label_en: 'Sentences' },
]

function WaveformCanvas({ audioData, isRecording }) {
  const canvasRef = useRef()
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const width = canvas.width
    const height = canvas.height
    ctx.clearRect(0, 0, width, height)
    if (audioData.length > 0) {
      const sliceWidth = width / audioData.length
      let x = 0
      for (let i = 0; i < audioData.length; i++) {
        const v = audioData[i] / 128.0
        const barHeight = v * height / 2
        ctx.fillStyle = isRecording ? '#EF4444' : '#534AB7'
        ctx.fillRect(x, height / 2 - barHeight / 2, sliceWidth, barHeight)
        x += sliceWidth
      }
    } else {
      ctx.strokeStyle = '#E5E7EB'
      ctx.lineWidth = 1
      const barCount = Math.floor(width / 4)
      for (let i = 0; i < barCount; i++) {
        const barHeight = (Math.random() * 40 + 15)
        ctx.strokeRect(i * 4 + 1, height / 2 - barHeight / 2, 2, barHeight)
      }
    }
  }, [audioData, isRecording])
  return <canvas ref={canvasRef} width={300} height={80} className="w-full h-20 rounded-xl bg-gradient-to-r from-slate-50 to-blue-50" />
}

// Text-to-Speech helper
function speakText(text, lang = 'ar-SA') {
  if (!window.speechSynthesis) {
    toast.error('المتصفح لا يدعم النطق')
    return
  }
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = lang
  utterance.rate = 0.8
  utterance.pitch = 1
  const voices = window.speechSynthesis.getVoices()
  const arVoice = voices.find(v => v.lang.includes('ar'))
  if (arVoice) utterance.voice = arVoice
  window.speechSynthesis.speak(utterance)
}

export default function ExercisesPage() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const isAr = i18n.language === 'ar'

  const [currentLevel, setCurrentLevel] = useState('letters')
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isRecording, setIsRecording] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [audioBlob, setAudioBlob] = useState(null)
  const [audioData, setAudioData] = useState([])
  const [recordingDuration, setRecordingDuration] = useState(0)
  const [recognizedText, setRecognizedText] = useState('')
  const [analysisResult, setAnalysisResult] = useState(null)
  const [showTip, setShowTip] = useState(true)
  const [completedExercises, setCompletedExercises] = useState([])
  const [selectedWord, setSelectedWord] = useState(null)

  const mediaRecorderRef = useRef(null)
  const audioContextRef = useRef(null)
  const analyserRef = useRef(null)
  const dataArrayRef = useRef(null)
  const streamRef = useRef(null)
  const animationFrameRef = useRef(null)
  const startTimeRef = useRef(null)
  const intervalRef = useRef(null)
  const recognitionRef = useRef(null)

  // Get current exercise
  const getCurrentExercise = useCallback(() => {
    if (currentLevel === 'letters') {
      const letter = ARABIC_LETTERS[currentIndex]
      return {
        id: `letter-${letter.letter}`,
        text: `${letter.letter} ${letter.letter} ${letter.letter}`,
        displayText: letter.letter,
        subtext: `${letter.name} — ${isAr ? 'مثال' : 'Example'}: ${letter.example}`,
        tip: PRONUNCIATION_TIPS[letter.letter],
        type: 'letters',
        letter: letter.letter,
      }
    }
    if (currentLevel === 'words') {
      if (selectedWord) {
        const letter = ARABIC_LETTERS.find(l => l.letter === selectedWord.letter)
        return {
          id: `word-${selectedWord.word}`,
          text: selectedWord.word,
          displayText: selectedWord.word,
          subtext: `${isAr ? 'حرف' : 'Letter'}: ${selectedWord.letter} (${letter?.name || ''})`,
          tip: PRONUNCIATION_TIPS[selectedWord.letter],
          type: 'words',
          letter: selectedWord.letter,
        }
      }
      const letter = ARABIC_LETTERS[currentIndex]
      const words = WORDS_BY_LETTER[letter.letter] || []
      return {
        id: `letter-words-${letter.letter}`,
        text: words[0] || letter.example,
        displayText: letter.letter,
        subtext: `${letter.name} — ${isAr ? 'اختر كلمة للتدريب' : 'Choose a word to practice'}`,
        tip: PRONUNCIATION_TIPS[letter.letter],
        type: 'words',
        letter: letter.letter,
        words: words,
      }
    }
    const sentence = SENTENCES[currentIndex % SENTENCES.length]
    return {
      id: `sentence-${currentIndex}`,
      text: sentence,
      displayText: sentence,
      subtext: isAr ? 'اقرأ الجملة ببطء ووضوح' : 'Read the sentence slowly and clearly',
      tip: isAr ? 'ركز على نطق كل حرف بشكل صحيح' : 'Focus on pronouncing each letter correctly',
      type: 'sentences',
    }
  }, [currentLevel, currentIndex, selectedWord, isAr])

  const exercise = getCurrentExercise()
  const maxIndex = currentLevel === 'letters' ? ARABIC_LETTERS.length :
    currentLevel === 'sentences' ? SENTENCES.length :
    ARABIC_LETTERS.length

  // Init speech recognition
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition()
      recognitionRef.current.lang = 'ar-SA'
      recognitionRef.current.continuous = false
      recognitionRef.current.interimResults = true
      recognitionRef.current.maxAlternatives = 1
    }
  }, [])

  // Permissions
  useEffect(() => {
    navigator.mediaDevices.getUserMedia({ audio: true })
      .then(stream => { streamRef.current = stream })
      .catch(err => {
        toast.error(isAr ? 'يرجى السماح بالوصول للميكروفون' : 'Please allow microphone access')
      })
    return () => {
      if (streamRef.current) streamRef.current.getTracks().forEach(track => track.stop())
    }
  }, [])

  // Listen to correct pronunciation
  const handleListen = () => {
    speakText(exercise.text, 'ar-SA')
  }

  // Start recording with real speech recognition
  const startRecording = async () => {
    try {
      setRecognizedText('')
      setAnalysisResult(null)

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      mediaRecorderRef.current = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus',
        audioBitsPerSecond: 64000,
      })

      const chunks = []
      mediaRecorderRef.current.ondataavailable = e => chunks.push(e.data)
      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' })
        setAudioBlob(blob)
      }

      // Start speech recognition
      if (recognitionRef.current) {
        recognitionRef.current.onresult = (event) => {
          let finalTranscript = ''
          for (let i = event.resultIndex; i < event.results.length; i++) {
            if (event.results[i].isFinal) {
              finalTranscript += event.results[i][0].transcript
            }
          }
          if (finalTranscript) {
            setRecognizedText(finalTranscript)
          }
        }
        recognitionRef.current.onerror = (event) => {
          console.error('Speech recognition error:', event.error)
        }
        recognitionRef.current.onend = () => {
          setIsListening(false)
        }
        recognitionRef.current.start()
        setIsListening(true)
      }

      // Audio visualization
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)()
      analyserRef.current = audioContextRef.current.createAnalyser()
      const source = audioContextRef.current.createMediaStreamSource(stream)
      source.connect(analyserRef.current)
      analyserRef.current.fftSize = 256
      const bufferLength = analyserRef.current.frequencyBinCount
      dataArrayRef.current = new Uint8Array(bufferLength)

      setIsRecording(true)
      mediaRecorderRef.current.start()
      startTimeRef.current = Date.now()

      intervalRef.current = setInterval(() => {
        setRecordingDuration(Math.floor((Date.now() - startTimeRef.current) / 1000))
      }, 100)

      const visualize = () => {
        analyserRef.current.getByteFrequencyData(dataArrayRef.current)
        setAudioData(Array.from(dataArrayRef.current).map(v => v / 255).slice(0, 50))
        animationFrameRef.current = requestAnimationFrame(visualize)
      }
      visualize()
    } catch (err) {
      toast.error(isAr ? 'خطأ في بدء التسجيل' : 'Error starting recording')
      console.error(err)
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current?.state === 'recording') {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
      if (intervalRef.current) clearInterval(intervalRef.current)
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current)
      if (streamRef.current) streamRef.current.getTracks().forEach(track => track.stop())
      if (recognitionRef.current) {
        try { recognitionRef.current.stop() } catch (e) {}
      }
      setRecordingDuration(0)
      setAudioData([])
      setIsListening(false)
    }
  }

  // Analyze and upload
  const handleAnalyze = async () => {
    if (!audioBlob) return
    setIsUploading(true)

    const formData = new FormData()
    formData.append('audio', audioBlob, `recording-${Date.now()}.webm`)
    formData.append('targetText', exercise.text)
    formData.append('exerciseType', exercise.type)
    formData.append('targetLanguage', 'ar')
    formData.append('recognizedText', recognizedText || '')

    try {
      const response = await recordingService.upload(formData)
      toast.success(isAr ? 'تم التحليل بنجاح!' : 'Analysis complete!')
      setAnalysisResult(response.data.recording)
      setCompletedExercises(prev => [...prev, exercise.id])
      setAudioBlob(null)
    } catch (err) {
      toast.error(isAr ? 'خطأ في رفع الصوت' : 'Upload error')
    } finally {
      setIsUploading(false)
    }
  }

  const playRecording = () => {
    if (audioBlob) {
      const audio = new Audio(URL.createObjectURL(audioBlob))
      audio.play()
    }
  }

  const handleNext = () => {
    if (currentIndex < maxIndex - 1) {
      setCurrentIndex(currentIndex + 1)
      setSelectedWord(null)
      resetExercise()
    }
  }

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1)
      setSelectedWord(null)
      resetExercise()
    }
  }

  const resetExercise = () => {
    setAnalysisResult(null)
    setAudioBlob(null)
    setRecognizedText('')
    setShowTip(true)
  }

  const handleRetry = () => {
    resetExercise()
  }

  const handleLevelChange = (level) => {
    setCurrentLevel(level)
    setCurrentIndex(0)
    setSelectedWord(null)
    resetExercise()
  }

  const handleSelectWord = (word, letter) => {
    setSelectedWord({ word, letter })
    resetExercise()
  }

  const isCompleted = completedExercises.includes(exercise.id)

  // Compare target vs recognized for display
  const getComparison = () => {
    if (!analysisResult) return null
    const target = analysisResult.targetText || ''
    const heard = analysisResult.transcription?.text || recognizedText || ''
    const targetChars = target.split('')
    const heardChars = heard.split('')
    return targetChars.map((char, i) => ({
      char,
      correct: heardChars[i] === char,
      heard: heardChars[i] || '',
    }))
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 py-6 px-4 animate-fade-in">
      <div className="max-w-4xl mx-auto">
        {/* Page Title */}
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            {isAr ? 'تمرين النطق' : 'Pronunciation Practice'}
          </h1>
          <p className="text-sm text-gray-500">{isAr ? 'استمع ثم نطق بصوتك واحصل على التقييم' : 'Listen then speak and get feedback'}</p>
        </div>

        {/* Level Selector */}
        <div className="flex gap-2 mb-6 justify-center">
          {LEVELS.map(level => (
            <button key={level.id} onClick={() => handleLevelChange(level.id)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                currentLevel === level.id
                  ? 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-lg'
                  : 'bg-white text-gray-600 hover:bg-indigo-50 border border-gray-200'
              }`}>
              {isAr ? level.label_ar : level.label_en}
            </button>
          ))}
        </div>

        {/* Progress Bar */}
        <div className="mb-6">
          <div className="flex justify-between text-xs text-gray-500 mb-1">
            <span>{isAr ? 'التقدم' : 'Progress'}: {currentIndex + 1} / {maxIndex}</span>
            <span>{Math.round(((currentIndex + 1) / maxIndex) * 100)}%</span>
          </div>
          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all" style={{ width: `${((currentIndex + 1) / maxIndex) * 100}%` }} />
          </div>
        </div>

        {/* Exercise Card */}
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-xl border border-white/50 mb-6">
          {/* Navigation */}
          <div className="flex items-center justify-between mb-4">
            <button onClick={handlePrev} disabled={currentIndex === 0} className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 disabled:opacity-30 transition-all">
              <ChevronLeft size={20} />
            </button>
            <div className="text-center flex-1 mx-4">
              {isCompleted && (
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                  <Trophy size={12} /> {isAr ? 'مكتمل' : 'Completed'}
                </span>
              )}
            </div>
            <button onClick={handleNext} disabled={currentIndex >= maxIndex - 1} className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 disabled:opacity-30 transition-all">
              <ChevronRight size={20} />
            </button>
          </div>

          {/* Main Text Display */}
          <div className="text-center mb-4">
            <div className="text-5xl md:text-6xl font-black bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-transparent mb-3 tracking-wide leading-tight">
              {exercise.displayText}
            </div>
            <div className="text-gray-500 text-sm">{exercise.subtext}</div>
          </div>

          {/* Listen Button */}
          <div className="flex justify-center mb-4">
            <button
              onClick={handleListen}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all font-bold"
            >
              <Volume2 size={20} />
              {isAr ? '🔊 استمع للنطق الصحيح' : '🔊 Listen to correct pronunciation'}
            </button>
          </div>

          {/* Pronunciation Tip */}
          {showTip && exercise.tip && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-4">
              <div className="flex items-start gap-2">
                <Ear size={18} className="text-amber-500 mt-0.5 flex-shrink-0" />
                <div>
                  <div className="text-xs font-bold text-amber-700 mb-1">{isAr ? '💡 نصيحة النطق' : '💡 Pronunciation Tip'}</div>
                  <div className="text-sm text-gray-700">{exercise.tip}</div>
                </div>
              </div>
              <button onClick={() => setShowTip(false)} className="text-xs text-amber-600 mt-2 hover:underline">
                {isAr ? 'إخفاء' : 'Hide'}
              </button>
            </div>
          )}

          {/* Word Selection for Words Level */}
          {currentLevel === 'words' && exercise.words && !selectedWord && (
            <div className="mb-4">
              <h3 className="text-sm font-bold text-gray-600 mb-2 text-center">{isAr ? 'اختر كلمة للتدريب:' : 'Choose a word to practice:'}</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {exercise.words.map((word, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSelectWord(word, exercise.letter)}
                    className="p-3 rounded-xl bg-indigo-50 text-indigo-700 font-bold text-lg hover:bg-indigo-100 border border-indigo-200 transition-all hover:shadow-md"
                  >
                    {word}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Waveform */}
          <WaveformCanvas audioData={audioData} isRecording={isRecording} />

          {/* Timer */}
          <div className="text-center my-4">
            <div className="text-xl font-mono font-bold text-indigo-600">
              00:{recordingDuration.toString().padStart(2, '0')}
            </div>
            {isListening && (
              <div className="text-xs text-emerald-600 mt-1 animate-pulse">
                {isAr ? '🎤 يستمع إليك...' : '🎤 Listening...'}
              </div>
            )}
          </div>

          {/* Recording Controls */}
          <div className="flex justify-center gap-3 mb-4">
            {!isRecording ? (
              <button
                onClick={startRecording}
                disabled={!streamRef.current || isUploading}
                className="flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 text-white shadow-xl hover:shadow-2xl hover:-translate-y-0.5 transition-all disabled:opacity-50 font-bold text-lg"
              >
                <Mic size={24} />
                {isAr ? 'ابدأ التسجيل' : 'Start Recording'}
              </button>
            ) : (
              <button
                onClick={stopRecording}
                className="flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-br from-red-500 to-rose-500 text-white shadow-xl hover:shadow-2xl hover:-translate-y-0.5 transition-all font-bold text-lg"
              >
                <StopCircle size={24} />
                {isAr ? 'إيقاف' : 'Stop'}
              </button>
            )}
          </div>

          {/* Recognized Text Preview */}
          {recognizedText && !analysisResult && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 mb-4 text-center">
              <div className="text-xs text-blue-600 mb-1">{isAr ? 'ما سمعناه:' : 'We heard:'}</div>
              <div className="font-bold text-blue-800 text-lg">{recognizedText}</div>
            </div>
          )}

          {/* Playback & Analyze Controls */}
          {audioBlob && !analysisResult && (
            <div className="flex justify-center gap-2">
              <button onClick={playRecording} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 text-white hover:bg-emerald-600 transition-all text-sm">
                <Play size={16} /> {isAr ? 'تشغيل تسجيلي' : 'Play my recording'}
              </button>
              <button
                onClick={handleAnalyze}
                disabled={isUploading}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 text-white hover:shadow-lg transition-all text-sm disabled:opacity-50"
              >
                {isUploading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    {isAr ? 'جاري التحليل...' : 'Analyzing...'}
                  </>
                ) : (
                  <>
                    <CheckCircle size={16} /> {isAr ? 'حلل نطقي' : 'Analyze my pronunciation'}
                  </>
                )}
              </button>
            </div>
          )}

          {isUploading && !audioBlob && (
            <div className="text-center py-4">
              <div className="inline-flex items-center gap-2 text-indigo-600">
                <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                {isAr ? 'جاري التحليل...' : 'Analyzing...'}
              </div>
            </div>
          )}
        </div>

        {/* Analysis Results */}
        {analysisResult && analysisResult.analysis && (
          <div className="bg-white/90 backdrop-blur-sm rounded-3xl p-6 shadow-2xl border-2 border-indigo-100 mb-6">
            <h2 className="text-xl font-bold text-center mb-4 bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              {isAr ? '📊 نتيجة التحليل' : '📊 Analysis Result'}
            </h2>

            {/* Recognized Text Alert */}
            {recognizedText && (
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 mb-4">
                <div className="text-xs text-blue-600 mb-1">{isAr ? 'ما سمعناه منك:' : 'What we heard from you:'}</div>
                <div className="font-bold text-blue-800 text-lg">{recognizedText}</div>
              </div>
            )}

            {/* Letter-by-letter Comparison */}
            {getComparison() && (
              <div className="mb-4">
                <h3 className="font-bold text-gray-800 mb-2 text-sm">{isAr ? 'مقارنة حرف بحرف:' : 'Letter by letter comparison:'}</h3>
                <div className="flex flex-wrap gap-1 justify-center">
                  {getComparison().map((item, i) => (
                    <div key={i} className={`flex flex-col items-center p-2 rounded-lg ${item.correct ? 'bg-green-100 border border-green-200' : 'bg-red-100 border border-red-200'}`}>
                      <span className="text-lg font-bold">{item.char}</span>
                      {!item.correct && item.heard && (
                        <span className="text-xs text-red-600">{item.heard}</span>
                      )}
                      {item.correct ? <CheckCircle size={14} className="text-green-600 mt-1" /> : <XCircle size={14} className="text-red-600 mt-1" />}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Scores Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
              {[
                { label: isAr ? 'الدقة' : 'Accuracy', value: analysisResult.analysis.accuracyScore, color: 'indigo' },
                { label: isAr ? 'الطلاقة' : 'Fluency', value: analysisResult.analysis.fluencyScore, color: 'purple' },
                { label: isAr ? 'الاكتمال' : 'Completeness', value: analysisResult.analysis.completenessScore, color: 'emerald' },
                { label: isAr ? 'النطق العام' : 'Overall', value: analysisResult.analysis.pronunciationScore, color: 'amber' },
              ].map((s, i) => (
                <div key={i} className={`bg-${s.color}-50 rounded-2xl p-3 text-center`}>
                  <div className={`text-2xl font-bold text-${s.color}-600`}>{s.value}%</div>
                  <div className="text-xs text-gray-500">{s.label}</div>
                </div>
              ))}
            </div>

            {/* Difficult Letters */}
            {analysisResult.analysis.words && analysisResult.analysis.words.length > 0 && (
              <div className="mb-4">
                <h3 className="font-bold text-gray-800 mb-2 text-sm">{isAr ? 'الحروف التي تحتاج تدريباً:' : 'Letters needing practice:'}</h3>
                <div className="flex flex-wrap gap-2">
                  {analysisResult.analysis.words.map((w, i) => (
                    <span key={i} className={`px-3 py-1 rounded-full text-sm font-medium ${
                      w.errorType !== 'None' ? 'bg-red-100 text-red-700 border border-red-200' : 'bg-green-100 text-green-700 border border-green-200'
                    }`}>
                      {w.letter || w.word} ({w.score}%)
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* AI Feedback */}
            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-4 border border-indigo-100 mb-4">
              <div className="text-sm font-bold text-indigo-700 mb-1">{isAr ? '💡 نصيحة د. نُطقي' : '💡 Dr. NutqAI Tip'}</div>
              <p className="text-gray-700 text-sm">{analysisResult.analysis.feedback}</p>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button onClick={handleRetry} className="flex-1 py-3 rounded-xl bg-gray-100 text-gray-700 font-medium hover:bg-gray-200 transition-all flex items-center justify-center gap-2">
                <RotateCcw size={16} /> {isAr ? 'إعادة المحاولة' : 'Retry'}
              </button>
              <button onClick={handleListen} className="flex-1 py-3 rounded-xl bg-emerald-100 text-emerald-700 font-medium hover:bg-emerald-200 transition-all flex items-center justify-center gap-2">
                <Volume2 size={16} /> {isAr ? 'استمع مرة أخرى' : 'Listen again'}
              </button>
              <button onClick={handleNext} disabled={currentIndex >= maxIndex - 1} className="flex-1 py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 text-white font-medium hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50">
                {isAr ? 'التالي' : 'Next'} <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* Quick Letter Grid for Letters Level */}
        {currentLevel === 'letters' && (
          <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-4 border border-white/50">
            <h3 className="text-sm font-bold text-gray-600 mb-3">{isAr ? 'الحروف' : 'Letters'}</h3>
            <div className="grid grid-cols-7 gap-2">
              {ARABIC_LETTERS.map((l, i) => (
                <button
                  key={l.letter}
                  onClick={() => { setCurrentIndex(i); setSelectedWord(null); resetExercise() }}
                  className={`aspect-square rounded-xl text-lg font-bold transition-all ${
                    i === currentIndex
                      ? 'bg-gradient-to-br from-indigo-500 to-purple-500 text-white shadow-lg'
                      : completedExercises.includes(`letter-${l.letter}`)
                      ? 'bg-green-100 text-green-700 border border-green-200'
                      : 'bg-gray-50 text-gray-700 hover:bg-indigo-50 border border-gray-200'
                  }`}
                >
                  {l.letter}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Tips Footer */}
        <div className="mt-6 text-center text-xs text-gray-500 space-y-1">
          <p>• {isAr ? 'استمع للنطق الصحيح أولاً' : 'Listen to correct pronunciation first'}</p>
          <p>• {isAr ? 'تحدث بوضوح وبهدوء' : 'Speak clearly and calmly'}</p>
          <p>• {isAr ? 'ركز على الحرف المستهدف' : 'Focus on target sound'}</p>
        </div>
      </div>
    </div>
  )
}

