import { useState, useEffect, useRef, useCallback } from 'react'

/* eslint-disable @typescript-eslint/no-explicit-any */

const questions = [
  { cat: 'Anatomy', q: 'The erythrocytes of camels are uniquely oval/elliptical. What is the primary physiological advantage during dehydration?', opts: ['Increased surface area for O₂ exchange', 'Resistance to osmotic lysis and maintenance of blood viscosity', 'Enhanced phagocytosis by macrophages', 'Reduced rouleaux formation'], ans: 1, exp: 'Camel RBCs are oval and can swell to 240% of normal volume without lysing — critical during rapid rehydration. This prevents haemolysis even when plasma osmolality changes drastically.' },
  { cat: 'Physiology', q: 'A camel can lose up to what percentage of its body weight in water before showing signs of circulatory failure?', opts: ['10–15%', '20–25%', '30–35%', '40–45%'], ans: 2, exp: 'Camels tolerate water loss up to 30–35% of body weight (vs ~10–15% for most mammals), achieved through fluid sequestration in body tissues preventing haemoconcentration.' },
  { cat: 'Physiology', q: 'Metabolic oxidation of 1 kg of fat (stored in the hump) yields approximately how much metabolic water?', opts: ['0.5 L', '1.07 L', '1.5 L', '2.0 L'], ans: 1, exp: 'Oxidation of 1 kg fat yields ~1.07 L metabolic water. However, this comes at the cost of respiratory water loss, making it less efficient than traditionally believed.' },
  { cat: 'Anatomy', q: 'Highly convoluted nasal turbinates in camels primarily function as:', opts: ['Resonance chambers for vocalisation', 'Countercurrent heat-moisture exchangers', 'Sealable nostrils with mucous plugs', 'Submucosal glands with high secretory capacity'], ans: 1, exp: 'Camel nasal turbinates act as countercurrent heat-moisture exchangers — exhaled air is cooled and water condenses for reabsorption, saving up to 60% of respiratory water loss.' },
  { cat: 'Reproduction', q: 'The primary trigger for ovulation in female camels (induced ovulators) is:', opts: ['Rising oestrogen levels alone', 'LH surge triggered by coitus / seminal plasma β-NGF', 'Photoperiod-driven GnRH pulse', 'Progesterone withdrawal'], ans: 1, exp: 'A protein in seminal plasma — β-NGF — acts on the hypothalamus to trigger GnRH → LH surge → ovulation. This is a key exam fact.' },
  { cat: 'Reproduction', q: 'Average gestation length in the dromedary camel (Camelus dromedarius) is:', opts: ['300–315 days', '360–390 days', '390–420 days', '420–450 days'], ans: 1, exp: 'Dromedary gestation averages 360–390 days (~13 months). Bactrian camels have a slightly longer gestation of ~390–410 days.' },
  { cat: 'Diseases', q: 'The characteristic skin lesion that differentiates Camel Pox from mange is:', opts: ['Pruritic papules with yellow crust on the neck only', 'Pock-like nodular lesions with central umbilication progressing to scab', 'Diffuse alopecia with silvery scaling', 'Vesicles limited to the oral mucosa'], ans: 1, exp: 'Camel pox: macule→papule→vesicle→pustule→scab with central umbilication. Mange causes pruritic crusty non-umbilicated lesions without this pock progression.' },
  { cat: 'Diseases', q: 'Trypanosomiasis (Surra) in camels is primarily transmitted in the Indian subcontinent by:', opts: ['Glossina (tsetse fly)', 'Tabanus (horsefly) and Stomoxys (stable fly)', 'Culicoides species', 'Aedes mosquitoes'], ans: 1, exp: 'Surra (T. evansi) is mechanically transmitted by Tabanus and Stomoxys. Glossina is absent from the Indian subcontinent. Surra is the most economically important disease of camels in India.' },
  { cat: 'Diseases', q: 'Most reliable ante-mortem test for Surra with low parasitaemia:', opts: ['Direct peripheral blood smear', 'CATT/T. evansi (Card Agglutination Test)', 'Buffy coat examination', 'Complement Fixation Test'], ans: 1, exp: 'CATT/T. evansi is a rapid field-applicable serological test, more sensitive than direct microscopy in chronic low-parasitaemia cases.' },
  { cat: 'Pharmacology', q: 'Drug of choice for treatment of Surra (T. evansi) in camels in India:', opts: ['Diminazene aceturate (Berenil)', 'Isometamidium chloride', 'Melarsomine', 'Quinapyramine sulphate + chloride (Antrycide)'], ans: 3, exp: 'Quinapyramine (Antrycide) — sulphate (curative) + chloride (prophylactic) — is the traditional drug of choice for Surra in India.' },
  { cat: 'Physiology', q: 'Daily body temperature fluctuation in camels that reduces evaporative cooling needs:', opts: ['1–2°C', '2–4°C', '6–8°C', '10–12°C'], ans: 2, exp: 'Camels allow body temp to rise from ~34°C (early morning) to ~41°C (afternoon) — a 6–8°C daily fluctuation — storing heat instead of sweating it away, saving significant water.' },
  { cat: 'Anatomy', q: "Which structural feature of the camel's foot primarily distributes load on sandy terrain?", opts: ['Digitigrade stance with hooves', 'Semi-plantigrade stance with two-toed broad elastic pad', 'Unguligrade stance with a single hoof', 'Fused metacarpals with no digital pad'], ans: 1, exp: 'Camels have a semi-plantigrade stance with two digits (3rd and 4th) joined by a broad elastic pad, distributing weight over a large surface area to prevent sinking in sand.' },
  { cat: 'Nutrition', q: 'Which component of camel milk is relevant for humans with Type 1 diabetes and present at higher concentrations than in bovine milk?', opts: ['IgG antibodies', 'Lactoferrin', 'Insulin-like protein', 'Lysozyme'], ans: 2, exp: 'Camel milk contains an insulin-like protein resistant to acid hydrolysis that may pass through the GI tract intact and have hypoglycaemic effects. Also rich in vitamin C and unique single-chain nanobodies.' },
  { cat: 'Anatomy', q: 'The third stomach compartment of camels (analogous to abomasum) is called:', opts: ['Reticulum', 'Omasum', 'True glandular stomach (C3)', 'Duodenum bulb'], ans: 2, exp: 'Camels are pseudoruminants with C1 (rumen-like), C2 (reticulum-like), and C3 (true glandular stomach, analogous to abomasum). They lack an omasum.' },
  { cat: 'Diseases', q: 'MERS-CoV uses which receptor on human airway epithelial cells for entry?', opts: ['ACE-2', 'DPP-4 (CD26)', 'Sialic acid residues', 'CD4 receptor'], ans: 1, exp: 'MERS-CoV binds to DPP-4/CD26 — unlike SARS-CoV-2 which uses ACE-2. >90% of adult dromedaries in the Middle East have been exposed. A key One Health question.' },
  { cat: 'Reproduction', q: 'In a non-pregnant camel, the CL typically regresses by which day post-ovulation?', opts: ['Day 7–8', 'Day 12–14', 'Day 18–22', 'Day 28–30'], ans: 2, exp: 'The CL in non-pregnant camels has a lifespan of ~18–22 days post-ovulation. In pregnant camels, maternal recognition of pregnancy occurs around Day 8–12, maintaining the CL.' },
  { cat: 'Physiology', q: 'The carotid rete mirabile in camels operates as a countercurrent heat exchanger between:', opts: ['Carotid artery and jugular vein at the neck', 'Cavernous sinus and carotid rete mirabile at the brain base', 'Ophthalmic rete and cerebral arteries', 'Nasal venous plexus and basilar artery'], ans: 1, exp: 'Cool venous blood from the nasal mucosa (cavernous sinus) passes alongside warm arterial blood at the carotid rete, cooling it before it reaches the brain, protecting it from hyperthermia.' },
  { cat: 'Diseases', q: 'Most common cause of mange in Indian camels:', opts: ['Psoroptes cameli', 'Sarcoptes scabiei var. cameli', 'Demodex cameli', 'Chorioptes cameli'], ans: 1, exp: 'Sarcoptes scabiei var. cameli is the most economically significant cause of mange in India, causing intense pruritus, skin thickening, and production losses.' },
  { cat: 'Pharmacology', q: 'Most used and validated NSAIDs in camelids:', opts: ['Phenylbutazone only', 'Flunixin meglumine and Meloxicam', 'Aspirin at bovine doses', 'Carprofen at canine doses'], ans: 1, exp: 'Flunixin meglumine and Meloxicam are validated in camelids. Camels are pharmacokinetically different from cattle/horses, so extrapolating doses directly is unreliable.' },
  { cat: 'Physiology', q: 'Maximum urine osmolality achievable in a dehydrated camel:', opts: ['600–800 mOsm/kg', '1200–1500 mOsm/kg', '2800–3000 mOsm/kg', '4000–4500 mOsm/kg'], ans: 2, exp: 'Camels can concentrate urine to 2800–3000 mOsm/kg (vs ~1200 in cattle) via long loops of Henle and a highly efficient countercurrent multiplier in the renal medulla.' },
  { cat: 'Diseases', q: 'Most sensitive rapid field diagnostic for Haemorrhagic Septicaemia (Pasteurella multocida B:2) in camels:', opts: ['Blood culture on MacConkey agar', 'Passive Haemagglutination Test (PHAT)', 'Counter Immunoelectrophoresis (CIE)', 'Rose Bengal Plate Test'], ans: 1, exp: 'PHAT is the standard serological screening test for HS antibodies. Rose Bengal is for Brucella. Blood culture is too slow for field diagnosis.' },
  { cat: 'Anatomy', q: 'Callosities (pressure-bearing pads) in camels are located on:', opts: ['Medial limbs only', 'Sternal, carpal, tarsal, and elbow regions', 'Sternal region only', 'Dorsal neck for thermoregulation'], ans: 1, exp: "Callosities on the sternum, elbows, carpi, and tarsi are thickened keratinised pads that develop from pressure when the camel rests in the 'kuchh' (couched) position." },
  { cat: 'Nutrition', q: 'Which mineral deficiency is paradoxically common in camels grazing halophytic pastures?', opts: ['Sodium', 'Calcium', 'Copper', 'Iodine'], ans: 2, exp: 'Camels grazing halophytes frequently develop Copper deficiency. High sulphate and molybdenum in halophytes interfere with copper absorption. Signs: depigmentation, diarrhoea, poor fleece.' },
  { cat: 'Reproduction', q: 'Gold standard for confirming pregnancy in camels during the first trimester:', opts: ['Progesterone ELISA (>1 ng/mL)', 'Oestrone sulphate in urine', 'Transrectal ultrasonography (embryonic vesicle from Day 18–21)', 'eCG detection'], ans: 2, exp: 'Transrectal ultrasonography is the gold standard — embryonic vesicle detectable from Day 18–21 in the left uterine horn (camels carry in the left horn in ~99% of cases). eCG is not produced in camelids.' },
  { cat: 'Diseases', q: 'Principal vector of Rift Valley Fever in Sub-Saharan Africa and the Arabian Peninsula:', opts: ['Culicoides brevitarsis', 'Aedes and Culex mosquitoes', 'Phlebotomus sandflies', 'Simulium black flies'], ans: 1, exp: 'RVF is transmitted primarily by Aedes (primary amplifiers) and Culex mosquitoes. It causes hepatic necrosis, haemorrhage, and abortion storms in camels. RVF is a notifiable zoonosis.' },
  { cat: 'Physiology', q: 'Resting respiratory rate of a healthy adult dromedary camel:', opts: ['8–12 breaths/min', '16–24 breaths/min', '30–40 breaths/min', '5–8 breaths/min'], ans: 0, exp: 'Normal respiratory rate: 8–12 breaths/min (lower than cattle 15–30, horses 12–24). Normal rectal temp: 36.2–38.5°C (morning) to 41°C (afternoon); heart rate: 28–40 bpm.' },
  { cat: 'Diseases', q: 'Brucellosis in camels is primarily caused by:', opts: ['Brucella melitensis and Brucella abortus', 'Brucella canis exclusively', 'Brucella suis exclusively', 'Brucella ovis'], ans: 0, exp: 'Camels are susceptible to both B. melitensis (more common) and B. abortus. B. melitensis causes abortion, orchitis, and hygromata (bursitis of carpal/tarsal joints). Also a significant zoonosis via raw camel milk.' },
  { cat: 'Anatomy', q: "Which is TRUE regarding the camel's eye protection?", opts: ['Camels have no third eyelid', 'Well-developed nictitating membrane plus two rows of long interlocking eyelashes', 'Eye protection is solely by bony orbital prominence', 'Camels have four eyelids unique among mammals'], ans: 1, exp: 'Camels have a prominent nictitating membrane (third eyelid) sweeping horizontally, plus two rows of long interlocking eyelashes, providing exceptional protection against sandstorms.' },
  { cat: 'Clinical', q: 'A camel with progressive ataxia, blindness, and circling. CSF shows elevated protein. Top differential?', opts: ['Listeriosis', 'Polioencephalomalacia (Cerebrocortical Necrosis — CCN)', 'Trypanosomiasis (CNS stage)', 'Lead toxicity'], ans: 1, exp: 'PEM/CCN (thiamine/Vitamin B1 deficiency) is the top differential for acute neurological signs with high-protein CSF. Associated with high-grain diets. Response to parenteral thiamine (10–20 mg/kg IV/IM) is both diagnostic and therapeutic.' },
  { cat: 'Reproduction', q: "The extrusion of the 'dulaa' (soft palate sac) in male camels during breeding season is under the influence of:", opts: ['Cortisol', 'Testosterone', 'Prolactin', 'Oxytocin'], ans: 1, exp: 'The dulaa (palatal diverticulum extrusion) is a testosterone-driven secondary sexual characteristic during the rut. Used to attract females and establish dominance.' },
]

const TOTAL_TIME = 22 * 60 + 30
const Q_TIME = 45
const ADMIN_PW = 'ivsajaipur2024'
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
}

function fmtTime(s: number) {
  return `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`
}

function getRankBadge(pct: number) {
  if (pct >= 90) return { label: 'Camelologist', cls: 'gold-b' }
  if (pct >= 75) return { label: 'Clinician', cls: 'silver-b' }
  if (pct >= 60) return { label: 'Resident', cls: 'bronze-b' }
  if (pct >= 40) return { label: 'Intern', cls: 'green-b' }
  return { label: 'Novice', cls: 'muted-b' }
}

type Screen = 'entry' | 'quiz' | 'result' | 'leaderboard' | 'admin-login' | 'admin'

export default function QuizApp() {
  const [screen, setScreen] = useState<Screen>('entry')

  // Entry form
  const [entryName, setEntryName] = useState('')
  const [entryEmail, setEntryEmail] = useState('')
  const [entryYear, setEntryYear] = useState('')
  const [entryLc, setEntryLc] = useState('')
  const [formError, setFormError] = useState('')

  // Participant info saved at start
  const [participant, setParticipant] = useState<{ name: string; email: string; year: string; lc: string } | null>(null)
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

    const pct = Math.round((finalScore / 30) * 100)
    let rank: string, title: string, msg: string
    if (pct >= 90) { rank = '🏆 CAMELOLOGIST'; title = 'Outstanding!'; msg = 'You have mastered camel science. IVSA Jaipur salutes you!' }
    else if (pct >= 75) { rank = '🥇 CAMEL CLINICIAN'; title = 'Excellent Work!'; msg = "Strong performance. Review the missed questions and you're exam-ready." }
    else if (pct >= 60) { rank = '🥈 CAMEL RESIDENT'; title = 'Good Effort!'; msg = 'Solid foundation. Focus on physiology and diseases to push higher.' }
    else if (pct >= 40) { rank = '🥉 CAMEL INTERN'; title = 'Keep Going!'; msg = "You're building knowledge. Revisit the explanations carefully." }
    else { rank = '🐪 CAMEL NOVICE'; title = 'Just Getting Started!'; msg = "Camels are complex — don't give up. Retake after revision!" }

    const wrong = finalAnswers.filter((a, i) => a !== null && a !== -1 && a !== questions[i].ans).length
    setFinalTimeTaken(finalTime)
    finalScoreRef.current = finalScore
    finalTimeRef.current = finalTime
    setResultRank(rank)
    setResultTitle(title)
    setResultMsg(msg)

    const p = participantRef.current
    if (p) {
      try {
        await fetch('/api/participants', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: p.name, email: p.email, year: p.year, lc: p.lc,
            score: finalScore, timeSec: finalTime, rank, ts: Date.now(),
          }),
        })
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
    let remaining = TOTAL_TIME
    setTimeLeft(TOTAL_TIME)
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
    let remaining = Q_TIME
    setQTimeLeft(Q_TIME)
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
          if (next < 30) {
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
    if (!entryName || !entryEmail || !entryYear || !entryLc) {
      setFormError('⚠ Please fill in all fields.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(entryEmail)) {
      setFormError('⚠ Please enter a valid email.')
      return
    }
    setFormError('')
    const p = { name: entryName, email: entryEmail, year: entryYear, lc: entryLc }
    setParticipant(p)
    participantRef.current = p

    // Reset quiz
    const freshAnswers = new Array(30).fill(null)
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

    if (optIdx === questions[idx].ans) {
      scoreRef.current++
      setScore(scoreRef.current)
    }
  }

  // ── Navigate to next question ─────────────────────────────────────────────
  const goNext = () => {
    const next = currentRef.current + 1
    if (next < 30) {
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
  const adminLogin = () => {
    if (adminPw !== ADMIN_PW) { setAdminLoginError('Incorrect password. Try again.'); return }
    setAdminLoginError('')
    setAdminPw('')
    fetchEntries()
    setScreen('admin')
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
        body: JSON.stringify({ name: editName, email: editEmail, year: editYear, lc: editLc, score: editScore }),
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
    a.href = url; a.download = 'IVSA_Jaipur_Camelology_Quiz_Results.csv'; a.click()
    URL.revokeObjectURL(url)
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
          <img className="logo-img" src="https://i.imgur.com/wEhe1Be.png" alt="GreatVets" />
          <div className="logo-divider" />
          <img className="logo-img" src="https://i.imgur.com/1ABaJBZ.png" alt="IVSA Jaipur" />
        </div>
        <div className="brand-block">
          <div className="brand">Great<span>Vets</span> <span style={{ color: 'var(--muted)', fontWeight: 300 }}>×</span> <span style={{ color: '#fff' }}>IVSA Jaipur</span></div>
          <div className="brand-sub">Camelology Quiz</div>
        </div>
        <div className="header-right">
          {screen === 'quiz' && (
            <>
              <div id="timer" style={{ display: 'block', color: timeLeft <= 120 ? '#FF4D4D' : 'var(--warn)' }}>⏱ {fmtTime(timeLeft)}</div>
              <div id="score-display" style={{ display: 'block' }}>Score: <span>{score}</span>/30</div>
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
                <img className="entry-logo-img" src="https://i.imgur.com/wEhe1Be.png" alt="GreatVets" />
                <div className="entry-logo-divider">×</div>
                <img className="entry-logo-img" src="https://i.imgur.com/1ABaJBZ.png" alt="IVSA Jaipur" />
              </div>
              <div className="entry-tag">GreatVets × IVSA Jaipur</div>
              <h1>Camelology<br /><em>Deep Dive Quiz</em></h1>
              <p>30 high-yield questions on camel science — anatomy, physiology, diseases, reproduction &amp; more.</p>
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
              {formError && <p style={{ color: 'var(--wrong)', fontSize: '0.78rem', marginBottom: 8 }}>{formError}</p>}
              <button className="btn btn-primary btn-full" onClick={registerAndStart}>Register &amp; Start Quiz →</button>
            </div>
            <div className="entry-rules">
              <div className="rule-pill"><span>30</span> Questions, 1 at a time</div>
              <div className="rule-pill"><span>22:30</span> Total time limit</div>
              <div className="rule-pill"><span>45s</span> Per question timer</div>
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
              <span className="q-per-timer-label">Question {current + 1} of 30</span>
              <span className="q-per-timer-label" style={{ color: qTimeLeft <= 10 ? 'var(--wrong)' : 'var(--warn)' }}>{qTimeLeft}s</span>
            </div>
            <div className="q-per-timer-bar">
              <div className="q-per-timer-fill" style={{ width: `${(qTimeLeft / Q_TIME) * 100}%`, background: qTimeLeft <= 10 ? 'var(--wrong)' : 'var(--green)' }} />
            </div>
            <div className="progress-labels">
              <span>Overall Progress</span>
              <span>{Math.round((current / 30) * 100)}%</span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${(current / 30) * 100}%` }} />
            </div>
          </div>
          <main style={{ maxWidth: 700, margin: '0 auto', padding: '20px 20px 70px' }}>
            <QuestionCard
              q={questions[current]}
              idx={current}
              answered={answers[current]}
              onSelect={selectAnswer}
              onNext={goNext}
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
              <div className="result-total">out of 30</div>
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
            </div>
          </div>
        </div>
      )}

      {/* LEADERBOARD SCREEN */}
      {screen === 'leaderboard' && (
        <div id="leaderboard-screen" className="screen active">
          <div style={{ maxWidth: 760, margin: '0 auto', padding: '32px 20px 70px' }}>
            <div className="lb-header">
              <div style={{ fontSize: '0.67rem', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--green)', marginBottom: 8 }}>GreatVets × IVSA Jaipur</div>
              <h2>Quiz <em>Leaderboard</em></h2>
              <p style={{ color: 'var(--muted)', fontSize: '0.85rem', marginTop: 6 }}>{entries.length} participant{entries.length !== 1 ? 's' : ''} · Camelology Deep Dive</p>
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
                <button className="btn btn-ghost" onClick={() => setScreen('entry')}>Logout</button>
              </div>
            </div>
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
                    <th>#</th><th>Name</th><th>Email</th><th>Year</th><th>LC</th><th>Score</th><th>%</th><th>Time</th><th>Date</th><th>Actions</th>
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
            {editError && <p style={{ color: 'var(--wrong)', fontSize: '0.78rem', marginBottom: 8 }}>{editError}</p>}
            <div className="modal-btns">
              <button className="btn btn-ghost" onClick={() => setEditOpen(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={saveEdit}>Save Changes</button>
            </div>
          </div>
        </div>
      )}

      <footer>Made with 🐾 by <a href="https://greatvets.in" target="_blank" rel="noreferrer">GreatVets</a> × IVSA Jaipur · Learn. Connect. Grow.</footer>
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
}: {
  q: (typeof questions)[0]
  idx: number
  answered: number | null
  onSelect: (i: number) => void
  onNext: () => void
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
      {isAnswered && idx < 29 && (
        <div className="nav-row">
          <button className="btn btn-primary" onClick={onNext}>Next →</button>
        </div>
      )}
      {isAnswered && idx === 29 && (
        <div className="nav-row">
          <button className="btn btn-primary" onClick={onNext}>Submit Quiz →</button>
        </div>
      )}
    </div>
  )
}
