import { useState, useEffect, useRef, useCallback } from 'react'
import AdminManager from './AdminManager.js'

/* eslint-disable @typescript-eslint/no-explicit-any */

const questions = [
  {
    "cat": "Anatomy",
    "q": "In the adult ruminant, which structure forms the principal site of microbial fermentation?",
    "opts": [
      "Abomasum",
      "Rumen",
      "Omasum",
      "Duodenum"
    ],
    "ans": 1,
    "exp": "The rumen is the major fermentation chamber. Its anaerobic microbiota digest structural carbohydrates and produce volatile fatty acids, which are major energy sources for the host."
  },
  {
    "cat": "Physiology",
    "q": "Which hormone is primarily responsible for milk ejection (let-down) in domestic mammals?",
    "opts": [
      "Prolactin",
      "Oestrogen",
      "Oxytocin",
      "Progesterone"
    ],
    "ans": 2,
    "exp": "Oxytocin released from the posterior pituitary contracts myoepithelial cells around mammary alveoli and ducts, causing milk ejection. Prolactin primarily supports milk synthesis."
  },
  {
    "cat": "Biochemistry",
    "q": "Which enzyme catalyses the rate-limiting step of glycolysis?",
    "opts": [
      "Hexokinase",
      "Phosphofructokinase-1",
      "Pyruvate kinase",
      "Lactate dehydrogenase"
    ],
    "ans": 1,
    "exp": "Phosphofructokinase-1 converts fructose-6-phosphate to fructose-1,6-bisphosphate. It is a major regulatory and rate-limiting enzyme of glycolysis."
  },
  {
    "cat": "Nutrition",
    "q": "A classic early clinical sign of vitamin A deficiency in young animals is:",
    "opts": [
      "Night blindness",
      "Haemoglobinuria",
      "Rickets",
      "Goitre"
    ],
    "ans": 0,
    "exp": "Vitamin A is essential for retinal photopigment function and epithelial integrity. Impaired dark adaptation (night blindness) can be an early sign."
  },
  {
    "cat": "Genetics",
    "q": "The phenotypic expression of a trait influenced by many genes, each with a small effect, is called:",
    "opts": [
      "Mendelian inheritance",
      "Polygenic inheritance",
      "Incomplete dominance",
      "Sex-linked inheritance"
    ],
    "ans": 1,
    "exp": "Quantitative traits such as milk yield, growth rate and many fertility traits are generally polygenic and are also influenced by environment."
  },
  {
    "cat": "Animal Breeding",
    "q": "Heritability in the narrow sense is the proportion of phenotypic variance attributable to:",
    "opts": [
      "Environmental variance",
      "Additive genetic variance",
      "Dominance variance only",
      "Total genetic variance including epistasis"
    ],
    "ans": 1,
    "exp": "Narrow-sense heritability (h²) is additive genetic variance divided by total phenotypic variance. It helps predict response to selection."
  },
  {
    "cat": "Pathology",
    "q": "Which type of necrosis is classically associated with cerebral infarction?",
    "opts": [
      "Coagulative",
      "Caseous",
      "Liquefactive",
      "Fat"
    ],
    "ans": 2,
    "exp": "Ischaemic injury in the brain typically produces liquefactive necrosis because enzymatic digestion rapidly softens and liquefies the tissue."
  },
  {
    "cat": "Pathology",
    "q": "A granuloma is primarily composed of:",
    "opts": [
      "Neutrophils and fibrin only",
      "Epithelioid macrophages, often with giant cells and lymphocytes",
      "Mature adipocytes",
      "Erythrocytes and platelets"
    ],
    "ans": 1,
    "exp": "Granulomatous inflammation is a chronic inflammatory pattern dominated by activated (epithelioid) macrophages, often accompanied by multinucleated giant cells and lymphocytes."
  },
  {
    "cat": "Microbiology",
    "q": "Which bacterial structure is the principal target of penicillin and other beta-lactam antibiotics?",
    "opts": [
      "30S ribosomal subunit",
      "Peptidoglycan cross-linking enzymes (PBPs)",
      "DNA gyrase",
      "Folate reductase"
    ],
    "ans": 1,
    "exp": "Beta-lactams bind penicillin-binding proteins and inhibit peptidoglycan cross-linking, weakening the bacterial cell wall."
  },
  {
    "cat": "Microbiology",
    "q": "The standard method used to sterilise heat-stable culture media by saturated steam under pressure is:",
    "opts": [
      "Hot-air oven",
      "Autoclaving",
      "Membrane filtration",
      "UV exposure"
    ],
    "ans": 1,
    "exp": "Autoclaving uses saturated steam under pressure. A commonly used cycle is 121°C at approximately 15 psi for a validated holding time."
  },
  {
    "cat": "Parasitology",
    "q": "The infective stage of most gastrointestinal strongyle nematodes acquired by grazing ruminants is:",
    "opts": [
      "Egg",
      "L1 larva",
      "L3 larva",
      "Adult worm"
    ],
    "ans": 2,
    "exp": "For many trichostrongyle nematodes, the ensheathed third-stage larva (L3) is the infective stage and is ingested from contaminated pasture."
  },
  {
    "cat": "Parasitology",
    "q": "The intermediate host of Fasciola gigantica is typically a:",
    "opts": [
      "Freshwater lymnaeid snail",
      "Earthworm",
      "Mosquito",
      "Tick"
    ],
    "ans": 0,
    "exp": "Fasciola species require freshwater lymnaeid snails as intermediate hosts. Metacercariae on aquatic vegetation are ingested by the definitive host."
  },
  {
    "cat": "Pharmacology",
    "q": "Which route of administration completely avoids first-pass hepatic metabolism?",
    "opts": [
      "Oral",
      "Sublingual",
      "Intragastric",
      "Enteral feeding tube"
    ],
    "ans": 1,
    "exp": "Sublingual absorption enters systemic venous circulation and largely bypasses initial portal delivery to the liver. Not every drug is suitable for this route."
  },
  {
    "cat": "Pharmacology",
    "q": "The therapeutic index is commonly expressed as:",
    "opts": [
      "ED50/TD50",
      "TD50/ED50",
      "LD50/ED50 minus one",
      "Clearance/volume of distribution"
    ],
    "ans": 1,
    "exp": "The therapeutic index is conventionally TD50 divided by ED50. A larger value generally indicates a wider separation between toxic and effective doses."
  },
  {
    "cat": "Veterinary Medicine",
    "q": "A cow with left-sided abdominal distension, a high-pitched ping on auscultation and reduced milk yield should be investigated first for:",
    "opts": [
      "Left displaced abomasum",
      "Uterine torsion",
      "Traumatic reticuloperitonitis only",
      "Milk fever"
    ],
    "ans": 0,
    "exp": "A left-sided ping in the typical paralumbar region with compatible history is strongly suggestive of left displaced abomasum. Confirm with a complete clinical examination."
  },
  {
    "cat": "Veterinary Medicine",
    "q": "In a dog with suspected parvoviral enteritis, which finding is commonly associated with the disease?",
    "opts": [
      "Marked leukopenia",
      "Persistent polycythaemia",
      "Hypercalcaemia",
      "Eosinophilia"
    ],
    "ans": 0,
    "exp": "Canine parvovirus damages intestinal crypt cells and lymphoid tissue; leukopenia, particularly neutropenia/lymphopenia, is a common supportive finding."
  },
  {
    "cat": "Veterinary Medicine",
    "q": "A common cause of acute ruminal tympany in cattle after grazing lush legume pasture is:",
    "opts": [
      "Frothy bloat",
      "Abomasal ulcer",
      "Simple indigestion from low fibre only",
      "Johne's disease"
    ],
    "ans": 0,
    "exp": "Soluble proteins and other plant factors in lush legumes can stabilise foam, trapping fermentation gas and producing frothy bloat."
  },
  {
    "cat": "Veterinary Surgery",
    "q": "The principal purpose of aseptic surgical technique is to:",
    "opts": [
      "Eliminate all inflammation",
      "Prevent microbial contamination of the surgical field",
      "Accelerate anaesthetic induction",
      "Reduce tissue oxygen demand"
    ],
    "ans": 1,
    "exp": "Aseptic technique aims to prevent introduction of microorganisms into the surgical wound through preparation, sterilisation, draping and disciplined handling."
  },
  {
    "cat": "Veterinary Surgery",
    "q": "Which suture pattern is commonly selected to achieve apposition while providing a relatively secure continuous closure of an uncomplicated skin incision?",
    "opts": [
      "Simple continuous",
      "Purse-string",
      "Ford interlocking in every case",
      "Lembert"
    ],
    "ans": 0,
    "exp": "A simple continuous pattern is commonly used for skin or subcutaneous closure when appropriate. Pattern choice depends on tissue, tension, location and surgeon preference."
  },
  {
    "cat": "Reproduction",
    "q": "In the cow, the usual site of fertilisation is the:",
    "opts": [
      "Uterine body",
      "Cervix",
      "Ampullary-isthmic junction of the oviduct",
      "Ovarian bursa"
    ],
    "ans": 2,
    "exp": "Fertilisation normally occurs near the ampullary-isthmic junction of the oviduct. The early embryo then travels towards the uterus."
  },
  {
    "cat": "Reproduction",
    "q": "The primary hormone secreted by the corpus luteum in the non-pregnant and pregnant cow is:",
    "opts": [
      "Oestrogen",
      "Progesterone",
      "FSH",
      "Oxytocin"
    ],
    "ans": 1,
    "exp": "The corpus luteum secretes progesterone, which prepares and maintains the uterine environment and suppresses oestrous behaviour and ovulation."
  },
  {
    "cat": "Preventive Medicine",
    "q": "The main purpose of a vaccine booster dose is to:",
    "opts": [
      "Cause primary infection",
      "Re-expose the immune system to strengthen immunological memory and response",
      "Replace innate immunity",
      "Neutralise all maternal antibodies immediately"
    ],
    "ans": 1,
    "exp": "A booster re-stimulates antigen-specific memory cells, generally increasing the magnitude and/or duration of protective immunity."
  },
  {
    "cat": "Epidemiology",
    "q": "Incidence proportion measures:",
    "opts": [
      "All existing cases at a point in time",
      "New cases occurring in an at-risk population over a specified period",
      "Deaths among diagnosed cases only",
      "The proportion of animals vaccinated"
    ],
    "ans": 1,
    "exp": "Incidence proportion (risk) is the number of new cases during a defined period divided by the population at risk at the start of that period."
  },
  {
    "cat": "Public Health",
    "q": "The most appropriate routine control measure to reduce human risk from bovine milk-borne zoonotic pathogens is:",
    "opts": [
      "Adding water to milk",
      "Pasteurisation and hygienic handling",
      "Storing milk at room temperature",
      "Boiling only after prolonged storage"
    ],
    "ans": 1,
    "exp": "Validated pasteurisation combined with hygienic milking, storage and transport substantially reduces exposure to milk-borne pathogens."
  },
  {
    "cat": "One Health",
    "q": "The One Health approach recognises that human health is closely connected with:",
    "opts": [
      "Animal health and the environment",
      "Human medicine alone",
      "Wildlife conservation alone",
      "Food production only"
    ],
    "ans": 0,
    "exp": "One Health is an integrated approach recognising the interdependence of human, animal and ecosystem health, supporting coordinated surveillance and prevention."
  },
  {
    "cat": "Clinical Pathology",
    "q": "Which leukocyte is typically the most numerous in the peripheral blood of healthy adult dogs?",
    "opts": [
      "Eosinophil",
      "Neutrophil",
      "Basophil",
      "Monocyte"
    ],
    "ans": 1,
    "exp": "Neutrophils are normally the predominant circulating leukocyte in dogs. Interpret the differential count with the absolute cell counts and clinical context."
  },
  {
    "cat": "Clinical Pathology",
    "q": "A markedly increased packed cell volume together with increased total plasma protein most strongly suggests:",
    "opts": [
      "Dehydration/haemoconcentration",
      "Acute blood loss",
      "Iron deficiency anaemia",
      "Overhydration"
    ],
    "ans": 0,
    "exp": "Reduced plasma volume can increase both PCV and total protein concentration. Interpret alongside hydration status, clinical findings and repeat testing."
  },
  {
    "cat": "Imaging",
    "q": "On a standard radiograph, gas is generally represented by which radiographic opacity?",
    "opts": [
      "Metal opaque",
      "Mineral opaque",
      "Soft-tissue/fluid opaque",
      "Radiolucent"
    ],
    "ans": 3,
    "exp": "Gas attenuates fewer X-rays than soft tissue, so it appears radiolucent (dark) on a conventional radiograph."
  },
  {
    "cat": "Anaesthesiology",
    "q": "The principal purpose of pre-anaesthetic assessment is to:",
    "opts": [
      "Select a fixed drug protocol for every patient",
      "Identify patient-specific risks and plan safe anaesthesia",
      "Avoid monitoring during surgery",
      "Guarantee absence of complications"
    ],
    "ans": 1,
    "exp": "Pre-anaesthetic assessment evaluates history, physical status, concurrent disease and procedure-related risks to guide stabilisation, drug selection and monitoring."
  },
  {
    "cat": "Clinical Reasoning",
    "q": "A diagnostic test with high sensitivity is especially useful when the aim is to:",
    "opts": [
      "Rule out disease when the test is negative, in an appropriate setting",
      "Confirm disease from any positive result",
      "Measure disease severity",
      "Replace clinical examination"
    ],
    "ans": 0,
    "exp": "A highly sensitive test has few false negatives. A negative result can help rule out disease when pre-test probability and test characteristics are considered (SnNout principle)."
  }
]

const TOTAL_TIME = 22 * 60 + 30
const Q_TIME = 45
const OPT_KEYS = ['A', 'B', 'C', 'D']

interface Entry {
  id?: number
  name: string
  email: string
  year: string
  lc: string
  score: number
  timeSec: number
  rank: string
  ts: number
  paymentReference?: string
  paymentStatus?: string
  registrationFee?: number
}

function fmtTime(s: number) {
  return `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`
}

function getRankBadge(pct: number) {
  if (pct >= 90) return { label: 'Veterinary Scholar', cls: 'gold-b' }
  if (pct >= 75) return { label: 'Clinician', cls: 'silver-b' }
  if (pct >= 60) return { label: 'Resident', cls: 'bronze-b' }
  if (pct >= 40) return { label: 'Intern', cls: 'green-b' }
  return { label: 'Novice', cls: 'muted-b' }
}

type Screen = 'entry' | 'quiz' | 'result' | 'leaderboard' | 'admin-login' | 'admin'

export default function QuizApp() {
  const [screen, setScreen] = useState<Screen>('entry')
  const [savedParticipantId, setSavedParticipantId] = useState<number | null>(null)

  const [eventConfig, setEventConfig] = useState<any>({ title: 'GreatVets Quiz Championship', subtitle: 'Veterinary Science Challenge', description: '', greatvetsLogoUrl: 'https://i.imgur.com/wEhe1Be.png', partnerEnabled: false, partnerName: '', partnerLogoUrl: '', totalTimeSeconds: TOTAL_TIME, questionTimeSeconds: Q_TIME, questionCount: 30 })
  const eventConfigRef = useRef(eventConfig)
  const [quizQuestionSet, setQuizQuestionSet] = useState(questions)
  const quizQuestionSetRef = useRef(questions)
  useEffect(() => {
    Promise.all([
      fetch('/api/event-settings').then(r => r.json()).catch(() => null),
      fetch('/api/quiz-questions').then(r => r.json()).catch(() => []),
    ]).then(([config, published]) => {
      if (config) { setEventConfig((current: any) => ({ ...current, ...config })); eventConfigRef.current = { ...eventConfigRef.current, ...config } }
      if (Array.isArray(published) && published.length) {
        const selected = published.slice(0, Number(config?.questionCount || 30)).map((q: any) => ({ cat: q.category, q: q.question, opts: q.options, ans: q.correctOption, exp: q.explanation }))
        if (selected.length) { setQuizQuestionSet(selected); quizQuestionSetRef.current = selected }
      }
    })
  }, [])

  // Entry form
  const [entryName, setEntryName] = useState('')
  const [entryEmail, setEntryEmail] = useState('')
  const [entryYear, setEntryYear] = useState('')
  const [entryLc, setEntryLc] = useState('')
  const [entryPaymentRef, setEntryPaymentRef] = useState('')
  const [formError, setFormError] = useState('')

  // Participant info saved at start
  const [participant, setParticipant] = useState<{ name: string; email: string; year: string; lc: string; paymentReference: string } | null>(null)
  const participantRef = useRef<typeof participant>(null)

  // Quiz state — also kept in refs for timer callbacks
  const [current, setCurrent] = useState(0)
  const currentRef = useRef(0)
  const [score, setScore] = useState(0)
  const scoreRef = useRef(0)
  const [answers, setAnswers] = useState<(number | null)[]>(new Array(30).fill(null))
  const answersRef = useRef<(number | null)[]>(new Array(30).fill(null))
  const [timeLeft, setTimeLeft] = useState(TOTAL_TIME)
  const [qTimeLeft, setQTimeLeft] = useState(Q_TIME)
  const startTimeRef = useRef(0)
  const [finalTimeTaken, setFinalTimeTaken] = useState(0)

  // Result
  const [resultRank, setResultRank] = useState('')
  const [resultTitle, setResultTitle] = useState('')
  const [resultMsg, setResultMsg] = useState('')
  const finalScoreRef = useRef(0)
  const finalTimeRef = useRef(0)

  // Timer ids
  const mainTimerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const qTimerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // Leaderboard / admin
  const [entries, setEntries] = useState<Entry[]>([])
  const [adminPw, setAdminPw] = useState('')
  const [adminLoginError, setAdminLoginError] = useState('')
  const [adminSearch, setAdminSearch] = useState('')

  // Edit modal
  const [editOpen, setEditOpen] = useState(false)
  const [editEntry, setEditEntry] = useState<Entry | null>(null)
  const [editName, setEditName] = useState('')
  const [editEmail, setEditEmail] = useState('')
  const [editYear, setEditYear] = useState('')
  const [editLc, setEditLc] = useState('')
  const [editScore, setEditScore] = useState(0)
  const [editPaymentReference, setEditPaymentReference] = useState('')
  const [editPaymentStatus, setEditPaymentStatus] = useState('not_required')
  const [editError, setEditError] = useState('')

  // Sync refs with state
  useEffect(() => { currentRef.current = current }, [current])
  useEffect(() => { scoreRef.current = score }, [score])
  useEffect(() => { answersRef.current = answers }, [answers])
  useEffect(() => { participantRef.current = participant }, [participant])

  // Cleanup on unmount
  useEffect(() => () => {
    if (mainTimerRef.current) clearInterval(mainTimerRef.current)
    if (qTimerRef.current) clearInterval(qTimerRef.current)
  }, [])

  const fetchEntries = useCallback(async () => {
    try {
      const res = await fetch('/api/participants')
      if (res.ok) setEntries(await res.json())
    } catch (e) {
      console.error(e)
    }
  }, [])

  // ── Submit quiz (save to DB) ──────────────────────────────────────────────
  const doSubmit = useCallback(async (finalScore: number, finalTime: number, finalAnswers: (number | null)[]) => {
    if (mainTimerRef.current) clearInterval(mainTimerRef.current)
    if (qTimerRef.current) clearInterval(qTimerRef.current)

    const activeQuestions = quizQuestionSetRef.current
    const maxScore = activeQuestions.length * Math.max(1, Number(eventConfigRef.current.marksPerQuestion || 1))
    const pct = Math.max(0, Math.round((finalScore / Math.max(1, maxScore)) * 100))
    let rank: string, title: string, msg: string
    if (pct >= 90) { rank = '🏆 VETERINARY SCHOLAR'; title = 'Outstanding!'; msg = 'Excellent command of veterinary science. GreatVets salutes you!' }
    else if (pct >= 75) { rank = '🥇 CLINICAL ACHIEVER'; title = 'Excellent Work!'; msg = "Strong performance. Review the missed questions and you're exam-ready." }
    else if (pct >= 60) { rank = '🥈 VET SCIENCE ACHIEVER'; title = 'Good Effort!'; msg = 'Solid foundation. Focus on physiology and diseases to push higher.' }
    else if (pct >= 40) { rank = '🥉 VET SCIENCE LEARNER'; title = 'Keep Going!'; msg = "You're building knowledge. Revisit the explanations carefully." }
    else { rank = '📚 VET SCIENCE BEGINNER'; title = 'Just Getting Started!'; msg = "Every strong clinician starts with the basics. Review and try again!" }

    const wrong = finalAnswers.filter((a, i) => a !== null && a !== -1 && a !== activeQuestions[i]?.ans).length
    setFinalTimeTaken(finalTime)
    finalScoreRef.current = finalScore
    finalTimeRef.current = finalTime
    setResultRank(rank)
    setResultTitle(title)
    setResultMsg(msg)

    const p = participantRef.current
    if (p) {
      try {
        const response = await fetch('/api/participants', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: p.name, email: p.email, year: p.year, lc: p.lc,
            score: finalScore, timeSec: finalTime, rank, ts: Date.now(),
            paymentReference: p.paymentReference || '',
            paymentStatus: eventConfigRef.current.registrationMode === 'paid' ? 'pending' : 'not_required',
            registrationFee: eventConfigRef.current.registrationMode === 'paid' ? Number(eventConfigRef.current.registrationFee || 0) : 0,
          }),
        })
        if (!response.ok) throw new Error('Result could not be saved. Certificate is unavailable until the result is recorded.')
        const saved = await response.json()
        setSavedParticipantId(Number(saved.id) || null)
      } catch (e) {
        console.error('Failed to save result:', e)
      }
    }

    setScore(finalScore)
    setAnswers(finalAnswers)
    setScreen('result')
    // unused: wrong kept for result breakdown
    void wrong
  }, [])

  // ── Start main timer ──────────────────────────────────────────────────────
  const startMainTimer = useCallback(() => {
    if (mainTimerRef.current) clearInterval(mainTimerRef.current)
    let remaining = eventConfigRef.current.totalTimeSeconds || TOTAL_TIME
    setTimeLeft(remaining)
    mainTimerRef.current = setInterval(() => {
      remaining--
      setTimeLeft(remaining)
      if (remaining <= 0) {
        clearInterval(mainTimerRef.current!)
        if (qTimerRef.current) clearInterval(qTimerRef.current)
        const snap = [...answersRef.current]
        doSubmit(scoreRef.current, Math.round((Date.now() - startTimeRef.current) / 1000), snap)
      }
    }, 1000)
  }, [doSubmit])

  // ── Start per-question timer ──────────────────────────────────────────────
  const startQTimer = useCallback((qIndex: number) => {
    if (qTimerRef.current) clearInterval(qTimerRef.current)
    let remaining = eventConfigRef.current.questionTimeSeconds || Q_TIME
    setQTimeLeft(remaining)
    qTimerRef.current = setInterval(() => {
      remaining--
      setQTimeLeft(remaining)
      if (remaining <= 0) {
        clearInterval(qTimerRef.current!)
        // auto-skip
        const snap = [...answersRef.current]
        snap[qIndex] = -1
        answersRef.current = snap
        setAnswers([...snap])
        setTimeout(() => {
          const next = qIndex + 1
          if (next < quizQuestionSetRef.current.length) {
            currentRef.current = next
            setCurrent(next)
            startQTimer(next)
          } else {
            doSubmit(scoreRef.current, Math.round((Date.now() - startTimeRef.current) / 1000), [...answersRef.current])
          }
        }, 1400)
      }
    }, 1000)
  }, [doSubmit]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Register and start quiz ───────────────────────────────────────────────
  const registerAndStart = () => {
    if (!entryName || !entryEmail || !entryYear || !entryLc || (eventConfig.registrationMode === 'paid' && !entryPaymentRef.trim())) {
      setFormError(eventConfig.registrationMode === 'paid' ? '⚠ Please complete all fields and enter your UPI transaction reference.' : '⚠ Please fill in all fields.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(entryEmail)) {
      setFormError('⚠ Please enter a valid email.')
      return
    }
    setFormError('')
    const p = { name: entryName, email: entryEmail, year: entryYear, lc: entryLc, paymentReference: entryPaymentRef.trim() }
    setParticipant(p)
    participantRef.current = p

    // Reset quiz
    const freshAnswers = new Array(quizQuestionSetRef.current.length).fill(null)
    answersRef.current = freshAnswers
    scoreRef.current = 0
    currentRef.current = 0
    setAnswers(freshAnswers)
    setScore(0)
    setCurrent(0)
    startTimeRef.current = Date.now()

    setScreen('quiz')
    startMainTimer()
    startQTimer(0)
  }

  // ── Select answer ─────────────────────────────────────────────────────────
  const selectAnswer = (optIdx: number) => {
    const idx = currentRef.current
    if (answersRef.current[idx] !== null) return
    if (qTimerRef.current) clearInterval(qTimerRef.current)

    const snap = [...answersRef.current]
    snap[idx] = optIdx
    answersRef.current = snap
    setAnswers([...snap])

    if (optIdx === quizQuestionSetRef.current[idx].ans) {
      scoreRef.current += Number(eventConfigRef.current.marksPerQuestion || 1)
    } else if (Number(eventConfigRef.current.negativeMarks || 0) > 0) {
      scoreRef.current -= Number(eventConfigRef.current.negativeMarks)
    }
    setScore(scoreRef.current)
  }

  // ── Navigate to next question ─────────────────────────────────────────────
  const goNext = () => {
    const next = currentRef.current + 1
    if (next < quizQuestionSetRef.current.length) {
      currentRef.current = next
      setCurrent(next)
      if (answersRef.current[next] === null) startQTimer(next)
    } else {
      doSubmit(scoreRef.current, Math.round((Date.now() - startTimeRef.current) / 1000), [...answersRef.current])
    }
  }

  // ── Show leaderboard ──────────────────────────────────────────────────────
  const goLeaderboard = () => {
    fetchEntries()
    setScreen('leaderboard')
  }

  // ── Admin ─────────────────────────────────────────────────────────────────
  const adminLogin = async () => {
    setAdminLoginError('')
    try {
      const response = await fetch('/api/admin/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: adminPw }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Admin login failed.')
      setAdminPw('')
      await fetchEntries()
      setScreen('admin')
    } catch (error) {
      setAdminLoginError(error instanceof Error ? error.message : 'Admin login failed.')
    }
  }

  const deleteEntry = async (entry: Entry) => {
    if (!confirm('Delete this participant entry? This cannot be undone.')) return
    if (!entry.id) return
    try {
      await fetch(`/api/participants/${entry.id}`, { method: 'DELETE' })
      await fetchEntries()
    } catch (e) { console.error(e) }
  }

  const openEdit = (entry: Entry) => {
    setEditEntry(entry)
    setEditName(entry.name)
    setEditEmail(entry.email)
    setEditYear(entry.year)
    setEditLc(entry.lc)
    setEditScore(entry.score)
    setEditPaymentReference(entry.paymentReference || '')
    setEditPaymentStatus(entry.paymentStatus || 'not_required')
    setEditError('')
    setEditOpen(true)
  }

  const saveEdit = async () => {
    if (!editName || !editEmail || !editLc || editScore < 0 || editScore > 30) {
      setEditError('⚠ All fields required. Score must be 0–30.')
      return
    }
    if (!editEntry?.id) return
    try {
      await fetch(`/api/participants/${editEntry.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: editName, email: editEmail, year: editYear, lc: editLc, score: editScore, paymentReference: editPaymentReference, paymentStatus: editPaymentStatus }),
      })
      setEditOpen(false)
      await fetchEntries()
    } catch (e) { console.error(e) }
  }

  const exportCSV = () => {
    if (!entries.length) { alert('No data to export.'); return }
    const headers = ['Rank', 'Name', 'Email', 'Year', 'IVSA LC', 'Score', 'Percentage', 'Time Taken', 'Date']
    const rows = entries.map((e, i) => [
      i + 1,
      `"${(e.name || '').replace(/"/g, '""')}"`,
      `"${(e.email || '').replace(/"/g, '""')}"`,
      `"${(e.year || '').replace(/"/g, '""')}"`,
      `"${(e.lc || '').replace(/"/g, '""')}"`,
      e.score,
      Math.round((e.score / 30) * 100) + '%',
      fmtTime(e.timeSec),
      e.ts ? `"${new Date(e.ts).toLocaleString('en-IN')}"` : '',
    ])
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = 'GreatVets_Veterinary_Science_Quiz_Results.csv'; a.click()
    URL.revokeObjectURL(url)
  }

  const printCertificate = () => {
    if (!savedParticipantId) return
    const p = participantRef.current
    if (!p) return
    const esc = (value: unknown) => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char] || char))
    const config = eventConfigRef.current
    const total = quizQuestionSetRef.current.length * Math.max(1, Number(config.marksPerQuestion || 1))
    const certificateNo = `GV-${new Date().getFullYear()}-${String(savedParticipantId).padStart(6, '0')}`
    const dateLabel = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
    const popup = window.open('', '_blank')
    if (!popup) { alert('Please allow pop-ups to print your certificate.'); return }
    popup.opener = null
    popup.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>GreatVets Certificate</title><style>
      @page{size:landscape;margin:12mm}*{box-sizing:border-box}body{margin:0;background:#f4f6f2;color:#172019;font-family:Georgia,'Times New Roman',serif}
      .sheet{min-height:180mm;border:8px double #263b25;padding:18mm 20mm;text-align:center;position:relative;background:#fff}
      .brand{font:800 18px Arial,sans-serif;letter-spacing:5px;color:#4b751e;text-transform:uppercase}
      .eyebrow{font:700 11px Arial,sans-serif;letter-spacing:4px;text-transform:uppercase;margin-top:18px;color:#66735f}
      h1{font-size:42px;margin:12px 0;color:#1e3020;font-weight:500}
      .name{font-size:34px;font-weight:700;border-bottom:1px solid #9aaa8e;display:inline-block;padding:0 30px 8px;margin:12px 0}
      .copy{font:16px/1.7 Arial,sans-serif;color:#39463a;max-width:760px;margin:12px auto}
      .event{font-weight:700;color:#263b25}
      .score{font:700 16px Arial,sans-serif;margin:16px auto;color:#4b751e}
      .footer{display:flex;justify-content:space-between;align-items:end;margin-top:28px;font:11px Arial,sans-serif;color:#536050}
      .seal{border:2px solid #78945c;border-radius:50%;width:72px;height:72px;display:grid;place-items:center;margin:0 auto;color:#4b751e;font:700 10px Arial,sans-serif;letter-spacing:1px}
      @media print{body{background:#fff}.sheet{min-height:0;height:180mm}}
    </style></head><body><main class="sheet">
      <div class="brand">GreatVets</div><div class="eyebrow">Certificate of Participation</div><h1>Certificate</h1>
      <p class="copy">This certificate is proudly presented to</p><div class="name">${esc(p.name)}</div>
      <p class="copy">for successfully completing the <span class="event">${esc(config.eventName || config.title || 'GreatVets Quiz Championship')}</span>, an online veterinary science knowledge competition organised by GreatVets.</p>
      <div class="score">Score: ${esc(score)} / ${esc(total)} &nbsp; · &nbsp; Time: ${esc(fmtTime(finalTimeTaken))}</div>
      <div class="seal">GREAT<br>VETS</div>
      <div class="footer"><span>Certificate ID: ${esc(certificateNo)}</span><span>Issued: ${esc(dateLabel)}</span><span>greatvets.in</span></div>
    </main><script>window.onload=()=>setTimeout(()=>window.print(),350)</script></body></html>`)
    popup.document.close()
  }

  const retakeQuiz = () => {
    setEntryName(participant?.name || '')
    setEntryEmail(participant?.email || '')
    setEntryYear(participant?.year || '')
    setEntryLc(participant?.lc || '')
    setScreen('entry')
  }

  // ── Result computations ───────────────────────────────────────────────────
  const finalScore = score
  const wrong = answers.filter((a, i) => a !== null && a !== -1 && a !== questions[i].ans).length

  // ── Leaderboard rendering ─────────────────────────────────────────────────
  const renderPodium = () => {
    if (!entries.length) return null
    const top3 = entries.slice(0, 3)
    const medals = [
      { cls: 'first', medal: '🥇', scoreColor: 'var(--gold)' },
      { cls: 'second', medal: '🥈', scoreColor: 'var(--silver)' },
      { cls: 'third', medal: '🥉', scoreColor: 'var(--bronze)' },
    ]
    const disp = top3.length === 1 ? [top3[0]] : top3.length === 2 ? [top3[1], top3[0]] : [top3[1], top3[0], top3[2]]
    const dispM = top3.length === 1 ? [medals[0]] : top3.length === 2 ? [medals[1], medals[0]] : [medals[1], medals[0], medals[2]]
    return disp.map((e, i) => {
      const m = dispM[i]
      const pct = Math.round((e.score / 30) * 100)
      const isYou = participant?.name === e.name && e.ts && (Date.now() - e.ts) < 15000
      return (
        <div key={e.id ?? i} className={`podium-card ${m.cls}`}>
          <div className="podium-medal">{m.medal}</div>
          <div className="podium-name">{e.name}{isYou && <span className="you-tag">YOU</span>}</div>
          <div className="podium-info">{e.year}<br />{e.lc}</div>
          <div className="podium-score" style={{ color: m.scoreColor }}>{e.score}/30</div>
          <div className="podium-pct">{pct}% · {fmtTime(e.timeSec)}</div>
        </div>
      )
    })
  }

  const filteredEntries = entries.filter(e => {
    const q = adminSearch.toLowerCase()
    return !q || e.name.toLowerCase().includes(q) || (e.email || '').toLowerCase().includes(q) || (e.lc || '').toLowerCase().includes(q)
  })

  const rankColors = ['gold', 'silver', 'bronze']

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <>
      {/* HEADER */}
      <header>
        <div className="logo-wrap">
          <img className="logo-img" src={eventConfig.greatvetsLogoUrl || "https://i.imgur.com/wEhe1Be.png"} alt="GreatVets" />
          {eventConfig.partnerEnabled && <><div className="logo-divider" /><img className="logo-img" src={eventConfig.partnerLogoUrl || "https://i.imgur.com/1ABaJBZ.png"} alt={eventConfig.partnerName || "Collaboration partner"} /></>}
        </div>
        <div className="brand-block">
          <div className="brand">Great<span>Vets</span>{eventConfig.partnerEnabled && <> <span style={{ color: 'var(--muted)', fontWeight: 300 }}>×</span> <span style={{ color: '#fff' }}>{eventConfig.partnerName}</span></>}</div>
          <div className="brand-sub">{eventConfig.subtitle}</div>
        </div>
        <div className="header-right">
          {screen === 'quiz' && (
            <>
              <div id="timer" style={{ display: 'block', color: timeLeft <= 120 ? '#FF4D4D' : 'var(--warn)' }}>⏱ {fmtTime(timeLeft)}</div>
              <div id="score-display" style={{ display: 'block' }}>Score: <span>{score}</span>/{quizQuestionSet.length * Math.max(1, Number(eventConfig.marksPerQuestion || 1))}</div>
            </>
          )}
          <button className="btn-admin-header" onClick={() => { setAdminPw(''); setAdminLoginError(''); setScreen('admin-login') }}>🔐 Admin</button>
          <button className="btn-admin-header" onClick={goLeaderboard}>🏆 Leaderboard</button>
        </div>
      </header>

      {/* ENTRY SCREEN */}
      {screen === 'entry' && (
        <div id="entry-screen" className="screen active">
          <div style={{ maxWidth: 540, margin: '0 auto', padding: '36px 20px' }}>
            <div className="entry-hero">
              <div className="entry-logos">
                <img className="entry-logo-img" src={eventConfig.greatvetsLogoUrl || "https://i.imgur.com/wEhe1Be.png"} alt="GreatVets" />
                {eventConfig.partnerEnabled && <><div className="entry-logo-divider">×</div><img className="entry-logo-img" src={eventConfig.partnerLogoUrl || "https://i.imgur.com/1ABaJBZ.png"} alt={eventConfig.partnerName || "Collaboration partner"} /></>}
              </div>
              <div className="entry-tag">GreatVets{eventConfig.partnerEnabled ? ` × ${eventConfig.partnerName}` : ''}</div>
              <h1>{eventConfig.title}</h1>
              <p>{eventConfig.description || `${quizQuestionSet.length} questions across veterinary science.`}</p>
            </div>
            <div className="entry-form">
              <h3>📋 Participant Registration</h3>
              <div className="form-group">
                <label>Full Name *</label>
                <input type="text" placeholder="e.g. Priya Sharma" maxLength={60} value={entryName} onChange={e => setEntryName(e.target.value)} />
              </div>
              <div className="form-group">
                <label>Email ID *</label>
                <input type="email" placeholder="e.g. priya@example.com" value={entryEmail} onChange={e => setEntryEmail(e.target.value)} />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Year of Study *</label>
                  <select value={entryYear} onChange={e => setEntryYear(e.target.value)}>
                    <option value="">Select year</option>
                    <option>1st Year</option><option>2nd Year</option><option>3rd Year</option>
                    <option>4th Year</option><option>5th Year (Intern)</option>
                    <option>Postgraduate</option><option>Faculty / Observer</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>IVSA LC (Your College) *</label>
                  <input type="text" placeholder="e.g. RAJUVAS Bikaner" maxLength={80} value={entryLc} onChange={e => setEntryLc(e.target.value)} />
                </div>
              </div>
              {eventConfig.registrationMode === 'paid' && <div style={{ background: '#101820', border: '1px solid #34414b', borderRadius: 12, padding: 16, margin: '14px 0' }}>
                <h3 style={{ color: 'var(--green)', marginTop: 0 }}>Registration fee: ₹{eventConfig.registrationFee}</h3>
                {eventConfig.upiQrUrl && <img src={eventConfig.upiQrUrl} alt="UPI payment QR code" style={{ display: 'block', width: 190, maxWidth: '100%', margin: '10px auto', borderRadius: 8, background: '#fff', padding: 8 }} />}
                {eventConfig.upiId && <p style={{ textAlign: 'center', color: '#fff' }}>UPI ID: <strong>{eventConfig.upiId}</strong></p>}
                <p style={{ color: 'var(--muted)', fontSize: 13 }}>{eventConfig.paymentInstructions || 'Pay using the QR code or UPI ID, then enter your transaction reference below.'}</p>
                <label>UPI transaction reference / UTR *</label>
                <input type="text" placeholder="Enter payment reference" maxLength={120} value={entryPaymentRef} onChange={e => setEntryPaymentRef(e.target.value)} />
                <p style={{ color: 'var(--muted)', fontSize: 11, marginTop: 7 }}>Payment remains pending until a GreatVets admin verifies it.</p>
              </div>}
              {formError && <p style={{ color: 'var(--wrong)', fontSize: '0.78rem', marginBottom: 8 }}>{formError}</p>}
              <button className="btn btn-primary btn-full" onClick={registerAndStart}>Register &amp; Start Quiz →</button>
            </div>
            <div className="entry-rules">
              <div className="rule-pill"><span>{quizQuestionSet.length}</span> Questions, 1 at a time</div>
              <div className="rule-pill"><span>{fmtTime(eventConfig.totalTimeSeconds || TOTAL_TIME)}</span> Total time limit</div>
              <div className="rule-pill"><span>{eventConfig.questionTimeSeconds || Q_TIME}s</span> Per question timer</div>
              <div className="rule-pill"><span>+1</span> per correct answer</div>
              <div className="rule-pill"><span>💡</span> Explanations after each</div>
              <div className="rule-pill"><span>🏆</span> Live leaderboard at end</div>
            </div>
          </div>
        </div>
      )}

      {/* QUIZ SCREEN */}
      {screen === 'quiz' && (
        <div id="quiz-screen" className="screen active">
          <div className="progress-bar-wrap">
            <div className="q-per-timer">
              <span className="q-per-timer-label">Question {current + 1} of {quizQuestionSet.length}</span>
              <span className="q-per-timer-label" style={{ color: qTimeLeft <= 10 ? 'var(--wrong)' : 'var(--warn)' }}>{qTimeLeft}s</span>
            </div>
            <div className="q-per-timer-bar">
              <div className="q-per-timer-fill" style={{ width: `${(qTimeLeft / Math.max(1, eventConfig.questionTimeSeconds || Q_TIME)) * 100}%`, background: qTimeLeft <= 10 ? 'var(--wrong)' : 'var(--green)' }} />
            </div>
            <div className="progress-labels">
              <span>Overall Progress</span>
              <span>{Math.round((current / Math.max(1, quizQuestionSet.length)) * 100)}%</span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${(current / 30) * 100}%` }} />
            </div>
          </div>
          <main style={{ maxWidth: 700, margin: '0 auto', padding: '20px 20px 70px' }}>
            <QuestionCard
              q={quizQuestionSet[current]}
              idx={current}
              answered={answers[current]}
              onSelect={selectAnswer}
              onNext={goNext}
              total={quizQuestionSet.length}
            />
          </main>
        </div>
      )}

      {/* RESULT SCREEN */}
      {screen === 'result' && (
        <div id="result-screen" className="screen active">
          <div style={{ maxWidth: 560, margin: '0 auto', padding: '44px 20px', textAlign: 'center' }}>
            <div className="result-circle">
              <div className="result-score">{finalScore}</div>
              <div className="result-total">out of {quizQuestionSet.length * Math.max(1, Number(eventConfig.marksPerQuestion || 1))}</div>
            </div>
            <div className="rank-badge">{resultRank}</div>
            <h2>{resultTitle}</h2>
            <p style={{ color: 'var(--muted)', fontSize: '0.9rem', marginBottom: 20 }}>{resultMsg}</p>
            <div className="result-breakdown">
              <div className="rb-item c"><div className="rb-num">{finalScore}</div><div className="rb-label">Correct</div></div>
              <div className="rb-item w"><div className="rb-num">{wrong}</div><div className="rb-label">Incorrect</div></div>
              <div className="rb-item t"><div className="rb-num">{fmtTime(finalTimeTaken)}</div><div className="rb-label">Time</div></div>
            </div>
            <div className="result-btns">
              <button className="btn btn-primary" onClick={goLeaderboard}>View Leaderboard 🏆</button>
              <button className="btn btn-ghost" onClick={() => setScreen('quiz')}>Review Answers</button>
              {savedParticipantId && <button className="btn btn-primary" onClick={printCertificate}>Print / Save Certificate</button>}
            </div>
            {!savedParticipantId && <p style={{ color: 'var(--muted)', fontSize: '0.78rem', marginTop: 12 }}>Your result could not be recorded, so a certificate is not available yet.</p>}
          </div>
        </div>
      )}

      {/* LEADERBOARD SCREEN */}
      {screen === 'leaderboard' && (
        <div id="leaderboard-screen" className="screen active">
          <div style={{ maxWidth: 760, margin: '0 auto', padding: '32px 20px 70px' }}>
            <div className="lb-header">
              <div style={{ fontSize: '0.67rem', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--green)', marginBottom: 8 }}>GreatVets{eventConfig.partnerEnabled ? ` × ${eventConfig.partnerName}` : ''}</div>
              <h2>Quiz <em>Leaderboard</em></h2>
              <p style={{ color: 'var(--muted)', fontSize: '0.85rem', marginTop: 6 }}>{entries.length} participant{entries.length !== 1 ? 's' : ''} · {eventConfig.eventName || eventConfig.title}</p>
            </div>
            <div className="lb-podium">{renderPodium()}</div>
            {!entries.length ? (
              <div className="lb-empty">No participants yet. Be the first to complete the quiz!</div>
            ) : (
              <div className="lb-table">
                <div className="lb-table-header">
                  <div>Rank</div><div>Participant</div><div>Year</div><div>Score</div><div>Badge</div>
                </div>
                <div>
                  {entries.map((e, i) => {
                    const pct = Math.round((e.score / 30) * 100)
                    const b = getRankBadge(pct)
                    const isYou = participant?.name === e.name && e.ts && (Date.now() - e.ts) < 15000
                    return (
                      <div key={e.id ?? i} className={`lb-row${isYou ? ' highlight' : ''}`}>
                        <div className={`lb-rank ${i < 3 ? rankColors[i] : ''}`}>{i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}</div>
                        <div>
                          <div className="lb-name">{e.name}{isYou && <span className="you-tag">YOU</span>}</div>
                          <div className="lb-sub">{fmtTime(e.timeSec)}</div>
                        </div>
                        <div className="lb-year">{e.year}</div>
                        <div className="lb-score-val">{e.score}/30</div>
                        <div><span className={`lb-badge ${b.cls}`}>{b.label}</span></div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
            <div className="lb-actions">
              <button className="btn btn-primary" onClick={retakeQuiz}>Retake Quiz</button>
              <button className="btn btn-ghost" onClick={() => setScreen('entry')}>New Participant</button>
            </div>
          </div>
        </div>
      )}

      {/* ADMIN LOGIN SCREEN */}
      {screen === 'admin-login' && (
        <div id="admin-login-screen" className="screen active">
          <div style={{ maxWidth: 400, margin: '0 auto', padding: '60px 20px' }}>
            <h2 style={{ fontFamily: "'Montserrat',sans-serif", fontWeight: 900, fontSize: '1.5rem', color: '#fff', marginBottom: 6 }}>🔐 Admin Access</h2>
            <p style={{ color: 'var(--muted)', fontSize: '0.85rem', marginBottom: 24 }}>Enter admin password to manage participant data.</p>
            <div className="form-group">
              <label>Password</label>
              <input type="password" placeholder="Enter password" value={adminPw} onChange={e => setAdminPw(e.target.value)} onKeyDown={e => e.key === 'Enter' && adminLogin()} />
            </div>
            {adminLoginError && <p style={{ color: 'var(--wrong)', fontSize: '0.78rem', marginBottom: 8 }}>{adminLoginError}</p>}
            <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
              <button className="btn btn-primary" onClick={adminLogin}>Login →</button>
              <button className="btn btn-ghost" onClick={() => setScreen('entry')}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* ADMIN SCREEN */}
      {screen === 'admin' && (
        <div id="admin-screen" className="screen active">
          <div style={{ maxWidth: 960, margin: '0 auto', padding: '28px 20px 70px' }}>
            <div className="admin-top">
              <h2>⚙️ Admin Dashboard</h2>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button className="btn btn-primary" onClick={exportCSV}>⬇ Export CSV</button>
                <button className="btn btn-ghost" onClick={goLeaderboard}>🏆 Leaderboard</button>
                <button className="btn btn-ghost" onClick={async () => { await fetch('/api/admin/session', { method: 'DELETE' }); setScreen('entry') }}>Logout</button>
              </div>
            </div>
            <AdminManager />
            <div className="admin-stats">
              <div className="stat-card"><div className="stat-num">{entries.length}</div><div className="stat-label">Total Participants</div></div>
              <div className="stat-card"><div className="stat-num">{entries.length ? Math.round(entries.reduce((s, e) => s + e.score, 0) / entries.length) : 0}</div><div className="stat-label">Avg Score</div></div>
              <div className="stat-card"><div className="stat-num">{entries.length ? entries[0].score : 0}</div><div className="stat-label">Top Score</div></div>
              <div className="stat-card"><div className="stat-num">{new Set(entries.map(e => e.lc)).size}</div><div className="stat-label">Unique LCs</div></div>
            </div>
            <div className="search-bar">
              <input type="text" placeholder="Search by name, email, LC…" value={adminSearch} onChange={e => setAdminSearch(e.target.value)} />
            </div>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>#</th><th>Name</th><th>Email</th><th>Year</th><th>College</th><th>Score</th><th>%</th><th>Payment</th><th>Time</th><th>Date</th><th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEntries.map((e, i) => {
                    const pct = Math.round((e.score / 30) * 100)
                    const d = e.ts ? new Date(e.ts).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—'
                    return (
                      <tr key={e.id ?? i}>
                        <td>{i + 1}</td>
                        <td><strong>{e.name}</strong></td>
                        <td style={{ color: 'var(--muted)', fontSize: '0.78rem' }}>{e.email || '—'}</td>
                        <td>{e.year}</td>
                        <td style={{ maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={e.lc}>{e.lc}</td>
                        <td><span className="score-pill">{e.score}/30</span></td>
                        <td style={{ color: 'var(--muted)' }}>{pct}%</td>
                        <td><span className="score-pill">{e.paymentStatus || 'not_required'}</span></td>
                        <td>{fmtTime(e.timeSec)}</td>
                        <td style={{ color: 'var(--muted)', fontSize: '0.75rem', whiteSpace: 'nowrap' }}>{d}</td>
                        <td>
                          <div className="admin-btns">
                            <button className="btn-sm edit" onClick={() => openEdit(e)}>✏ Edit</button>
                            <button className="btn-sm del" onClick={() => deleteEntry(e)}>🗑 Del</button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
              {!filteredEntries.length && <div style={{ textAlign: 'center', padding: 28, color: 'var(--muted)' }}>No participants yet.</div>}
            </div>
          </div>
        </div>
      )}

      {/* EDIT MODAL */}
      {editOpen && (
        <div className="modal-overlay open" onClick={e => e.target === e.currentTarget && setEditOpen(false)}>
          <div className="modal">
            <h3>✏️ Edit Participant</h3>
            <div className="form-group"><label>Name</label><input type="text" maxLength={60} value={editName} onChange={e => setEditName(e.target.value)} /></div>
            <div className="form-group"><label>Email</label><input type="email" value={editEmail} onChange={e => setEditEmail(e.target.value)} /></div>
            <div className="form-row">
              <div className="form-group">
                <label>Year</label>
                <select value={editYear} onChange={e => setEditYear(e.target.value)}>
                  <option>1st Year</option><option>2nd Year</option><option>3rd Year</option>
                  <option>4th Year</option><option>5th Year (Intern)</option><option>Postgraduate</option><option>Faculty / Observer</option>
                </select>
              </div>
              <div className="form-group"><label>LC</label><input type="text" maxLength={80} value={editLc} onChange={e => setEditLc(e.target.value)} /></div>
            </div>
            <div className="form-group"><label>Score (0–30)</label><input type="number" min={0} max={30} value={editScore} onChange={e => setEditScore(parseInt(e.target.value))} /></div>
            <div className="form-group"><label>UPI transaction reference</label><input type="text" maxLength={120} value={editPaymentReference} onChange={e => setEditPaymentReference(e.target.value)} /></div>
            <div className="form-group"><label>Payment verification</label><select value={editPaymentStatus} onChange={e => setEditPaymentStatus(e.target.value)}><option value="not_required">Not required</option><option value="pending">Pending</option><option value="verified">Verified</option><option value="rejected">Rejected</option></select></div>
            {editError && <p style={{ color: 'var(--wrong)', fontSize: '0.78rem', marginBottom: 8 }}>{editError}</p>}
            <div className="modal-btns">
              <button className="btn btn-ghost" onClick={() => setEditOpen(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={saveEdit}>Save Changes</button>
            </div>
          </div>
        </div>
      )}

      <footer>Made with 🐾 by <a href="https://greatvets.in" target="_blank" rel="noreferrer">GreatVets</a>{eventConfig.partnerEnabled ? ` × ${eventConfig.partnerName}` : ''} · Learn. Connect. Grow.</footer>
    </>
  )
}

// ── Sub-component for a single question card ─────────────────────────────────
function QuestionCard({
  q,
  idx,
  answered,
  onSelect,
  onNext,
  total,
}: {
  q: (typeof questions)[0]
  idx: number
  answered: number | null
  onSelect: (i: number) => void
  onNext: () => void
  total: number
}) {
  const isAnswered = answered !== null
  const autoSkip = answered === -1
  return (
    <div className="question-card" key={idx}>
      <div className="q-header">
        <div className="q-num">Q{idx + 1}</div>
        <div>
          <div className="q-cat">{q.cat}</div>
          <div className="q-text">{q.q}</div>
        </div>
      </div>
      <div className="options">
        {q.opts.map((opt, i) => {
          let cls = 'option'
          if (isAnswered) {
            if (i === q.ans) cls += ' correct'
            else if (i === answered) cls += ' wrong'
          }
          return (
            <button key={i} className={cls} disabled={isAnswered} onClick={() => onSelect(i)}>
              <span className="opt-key">{OPT_KEYS[i]}</span>
              <span>{opt}</span>
            </button>
          )
        })}
      </div>
      {isAnswered && (
        <div className="explanation show">
          {autoSkip
            ? <><strong>⏰ Time up!</strong> Correct answer: {OPT_KEYS[q.ans]}. {q.exp}</>
            : <><strong>💡 Explanation:</strong> {q.exp}</>}
        </div>
      )}
      {isAnswered && idx < total - 1 && (
        <div className="nav-row">
          <button className="btn btn-primary" onClick={onNext}>Next →</button>
        </div>
      )}
      {isAnswered && idx === total - 1 && (
        <div className="nav-row">
          <button className="btn btn-primary" onClick={onNext}>Submit Quiz →</button>
        </div>
      )}
    </div>
  )
}
