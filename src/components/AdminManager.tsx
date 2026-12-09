import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'

type Settings = {
  title: string; subtitle: string; description: string; eventName: string; eventDate: string
  greatvetsLogoUrl: string; partnerEnabled: boolean; partnerName: string; partnerLogoUrl: string
  registrationMode: 'free' | 'paid'; registrationFee: number; upiId: string; upiQrUrl: string; paymentInstructions: string
  totalTimeSeconds: number; questionTimeSeconds: number; questionCount: number; marksPerQuestion: number; negativeMarks: number
}
type QuizEvent = { id: number; name: string; status: string; isActive: boolean; createdAt?: string }
type Question = { id?: number; category: string; question: string; options: string[]; correctOption: number; explanation: string; difficulty: string; status: string }
const defaults: Settings = {
  title: 'GreatVets Quiz Championship', subtitle: 'Veterinary Science Challenge', description: '',
  eventName: 'GreatVets Quiz Championship', eventDate: '', greatvetsLogoUrl: 'https://i.imgur.com/wEhe1Be.png',
  partnerEnabled: false, partnerName: '', partnerLogoUrl: '', registrationMode: 'free', registrationFee: 0,
  upiId: '', upiQrUrl: '', paymentInstructions: '', totalTimeSeconds: 1350, questionTimeSeconds: 45,
  questionCount: 30, marksPerQuestion: 1, negativeMarks: 0,
}
const field: CSSProperties = { width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid #343b43', background: '#111820', color: '#f4f7f8', marginTop: 5 }
const label: React.CSSProperties = { display: 'block', color: '#aab4bd', fontSize: 12, fontWeight: 700, marginBottom: 12 }
const section: React.CSSProperties = { background: '#111820', border: '1px solid #28333d', borderRadius: 14, padding: 18, margin: '18px 0' }
const button: React.CSSProperties = { border: 0, borderRadius: 8, padding: '10px 15px', background: '#b7f34a', color: '#10150b', fontWeight: 800, cursor: 'pointer' }

export default function AdminManager() {
  const [settings, setSettings] = useState<Settings>(defaults)
  const [questions, setQuestions] = useState<Question[]>([])
  const [events, setEvents] = useState<QuizEvent[]>([])
  const [draft, setDraft] = useState<Question>({ category: 'General Veterinary Science', question: '', options: ['', '', '', ''], correctOption: 0, explanation: '', difficulty: 'medium', status: 'draft' })
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [editingId, setEditingId] = useState<number | undefined>()
  const [aiSubject, setAiSubject] = useState('General Veterinary Science')
  const [aiDifficulty, setAiDifficulty] = useState('mixed')
  const [aiCount, setAiCount] = useState(5)
  useEffect(() => {
    fetch('/api/event-settings').then(r => r.json()).then(v => setSettings({ ...defaults, ...v })).catch(() => setMessage('Could not load event settings.'))
    loadQuestions()
    loadEvents()
  }, [])
  async function loadEvents() {
    const r = await fetch('/api/events')
    if (r.ok) setEvents(await r.json())
  }
  async function activateEvent(id: number) {
    setBusy(true); setMessage('')
    try { const r = await fetch('/api/events', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, action: 'activate' }) }); const d = await r.json(); if (!r.ok) throw new Error(d.error || 'Could not activate event'); const s = await fetch('/api/event-settings').then(x => x.json()); setSettings({ ...defaults, ...s }); await loadEvents(); await loadQuestions(); setMessage('Active event switched. Its settings and question bank are now loaded.') } catch(e) { setMessage(e instanceof Error ? e.message : 'Could not activate event.') } finally { setBusy(false) }
  }
  async function createEvent() {
    const name = window.prompt('Name for the new GreatVets quiz event:')
    if (!name?.trim()) return
    setBusy(true); setMessage('')
    try { const r = await fetch('/api/events', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: name.trim() }) }); const d = await r.json(); if (!r.ok) throw new Error(d.error || 'Could not create event'); await activateEvent(d.id); setMessage('New event created and activated. Review its settings before announcing registration.') } catch(e) { setMessage(e instanceof Error ? e.message : 'Could not create event.') } finally { setBusy(false) }
  }
  async function loadQuestions() {
    const r = await fetch('/api/questions')
    if (r.ok) setQuestions(await r.json())
  }
  function update<K extends keyof Settings>(key: K, value: Settings[K]) { setSettings(s => ({ ...s, [key]: value })) }
  async function saveSettings() {
    setBusy(true); setMessage('')
    try {
      const r = await fetch('/api/event-settings', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(settings) })
      const data = await r.json()
      if (!r.ok) throw new Error(data.error || 'Could not save settings')
      setSettings({ ...defaults, ...data }); setMessage('Event settings saved.')
    } catch (e) { setMessage(e instanceof Error ? e.message : 'Save failed.') } finally { setBusy(false) }
  }
  async function generateQuestions() {
    setBusy(true); setMessage('Generating questions with Gemini…')
    try {
      const r = await fetch('/api/generate-questions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ subject: aiSubject, difficulty: aiDifficulty, count: aiCount }) })
      const data = await r.json()
      if (!r.ok) throw new Error(data.error || 'Gemini generation failed')
      await loadQuestions(); setMessage(data.message || 'Questions generated as drafts. Review them before publishing.')
    } catch (e) { setMessage(e instanceof Error ? e.message : 'Gemini generation failed.') } finally { setBusy(false) }
  }
  function setOption(index: number, value: string) { setDraft(d => ({ ...d, options: d.options.map((v, i) => i === index ? value : v) })) }
  async function saveQuestion() {
    setBusy(true); setMessage('')
    try {
      const r = await fetch('/api/questions', { method: editingId ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...draft, id: editingId }) })
      const data = await r.json()
      if (!r.ok) throw new Error(data.error || 'Could not save question')
      setDraft({ category: 'General Veterinary Science', question: '', options: ['', '', '', ''], correctOption: 0, explanation: '', difficulty: 'medium', status: 'draft' })
      setEditingId(undefined); await loadQuestions(); setMessage('Question saved to the bank.')
    } catch (e) { setMessage(e instanceof Error ? e.message : 'Save failed.') } finally { setBusy(false) }
  }
  async function removeQuestion(id?: number) {
    if (!id || !confirm('Delete this question permanently?')) return
    const r = await fetch('/api/questions', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) })
    if (r.ok) { await loadQuestions(); setMessage('Question deleted.') }
  }
  function editQuestion(q: Question) { setDraft({ ...q, options: [...q.options] }); setEditingId(q.id) }
  const input = (value: string | number, onChange: (v: string) => void, type = 'text') => <input style={field} type={type} value={value} onChange={e => onChange(e.target.value)} />
  return <div>
    <section style={section}>
      <h3 style={{ color: '#b7f34a', marginTop: 0 }}>Monthly competitions</h3>
      <p style={{ color: '#87939e', fontSize: 12, lineHeight: 1.5 }}>Each competition keeps its own settings, fee, questions and participants. Activating another event archives the current one without deleting its records.</p>
      <button style={button} disabled={busy} onClick={createEvent}>Create and activate next event</button>
      <div style={{ display: 'grid', gap: 8, marginTop: 14 }}>
        {events.map(ev => <div key={ev.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, borderTop: '1px solid #28333d', paddingTop: 9 }}>
          <div><strong style={{ color: '#f4f7f8' }}>{ev.name}</strong><div style={{ color: '#87939e', fontSize: 12 }}>Event #{ev.id} · {ev.status}{ev.isActive ? ' · currently active' : ''}</div></div>
          {!ev.isActive && <button style={{ ...button, padding: '7px 10px' }} disabled={busy} onClick={() => activateEvent(ev.id)}>Activate</button>}
        </div>)}
      </div>
    </section>
    <section style={section}>
      <h3 style={{ color: '#b7f34a', marginTop: 0 }}>Event & branding settings</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 12 }}>
        <label style={label}>Event heading{input(settings.title, v => update('title', v))}</label>
        <label style={label}>Subtitle{input(settings.subtitle, v => update('subtitle', v))}</label>
        <label style={label}>Event name{input(settings.eventName, v => update('eventName', v))}</label>
        <label style={label}>Event date{input(settings.eventDate, v => update('eventDate', v))}</label>
        <label style={label}>GreatVets logo URL{input(settings.greatvetsLogoUrl, v => update('greatvetsLogoUrl', v))}</label>
      </div>
      <label style={label}>Event description<textarea style={{ ...field, minHeight: 75 }} value={settings.description} onChange={e => update('description', e.target.value)} /></label>
      <label style={{ ...label, display: 'flex', alignItems: 'center', gap: 9 }}><input type="checkbox" checked={settings.partnerEnabled} onChange={e => update('partnerEnabled', e.target.checked)} /> Enable collaboration partner for this event</label>
      {settings.partnerEnabled && <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 12 }}>
        <label style={label}>Partner name{input(settings.partnerName, v => update('partnerName', v))}</label>
        <label style={label}>Partner logo URL{input(settings.partnerLogoUrl, v => update('partnerLogoUrl', v))}</label>
      </div>}
    </section>
    <section style={section}>
      <h3 style={{ color: '#b7f34a', marginTop: 0 }}>Registration & payment</h3>
      <label style={label}>Registration type<select style={field} value={settings.registrationMode} onChange={e => update('registrationMode', e.target.value as 'free' | 'paid')}><option value="free">Free registration</option><option value="paid">Paid registration</option></select></label>
      {settings.registrationMode === 'paid' && <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 12 }}>
        <label style={label}>Fee per participant (₹){input(settings.registrationFee, v => update('registrationFee', Number(v)), 'number')}</label>
        <label style={label}>UPI ID{input(settings.upiId, v => update('upiId', v))}</label>
        <label style={label}>UPI QR image URL{input(settings.upiQrUrl, v => update('upiQrUrl', v))}</label>
        <label style={label}>Payment instructions<textarea style={{ ...field, minHeight: 70 }} value={settings.paymentInstructions} onChange={e => update('paymentInstructions', e.target.value)} /></label>
      </div>}
      <p style={{ color: '#87939e', fontSize: 12 }}>Payment confirmation must be checked by an admin. A submitted UPI reference alone is not proof of payment.</p>
    </section>
    <section style={section}>
      <h3 style={{ color: '#b7f34a', marginTop: 0 }}>Quiz configuration</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: 12 }}>
        <label style={label}>Total time (minutes){input(Math.round(settings.totalTimeSeconds / 60), v => update('totalTimeSeconds', Number(v) * 60), 'number')}</label>
        <label style={label}>Time per question (seconds){input(settings.questionTimeSeconds, v => update('questionTimeSeconds', Number(v)), 'number')}</label>
        <label style={label}>Question count{input(settings.questionCount, v => update('questionCount', Number(v)), 'number')}</label>
        <label style={label}>Marks per correct answer{input(settings.marksPerQuestion, v => update('marksPerQuestion', Number(v)), 'number')}</label>
        <label style={label}>Negative marks{input(settings.negativeMarks, v => update('negativeMarks', Number(v)), 'number')}</label>
      </div>
    </section>
    <button style={button} disabled={busy} onClick={saveSettings}>{busy ? 'Saving…' : 'Save event settings'}</button>
    <section style={section}>
      <h3 style={{ color: '#b7f34a', marginTop: 0 }}>Gemini question generator</h3>
      <p style={{ color: '#87939e', fontSize: 12, lineHeight: 1.5 }}>Generate original veterinary MCQs for the active competition. Gemini saves them as drafts only. Review the question, all four options, correct answer and explanation before publishing.</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 12 }}>
        <label style={label}>Subject / topic{input(aiSubject, setAiSubject)}</label>
        <label style={label}>Difficulty<select style={field} value={aiDifficulty} onChange={e => setAiDifficulty(e.target.value)}><option value="mixed">Mixed</option><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select></label>
        <label style={label}>Number of questions<select style={field} value={aiCount} onChange={e => setAiCount(Number(e.target.value))}>{[5, 10, 15, 20].map(n => <option key={n} value={n}>{n}</option>)}</select></label>
      </div>
      <button style={button} disabled={busy || !aiSubject.trim()} onClick={generateQuestions}>{busy ? 'Please wait…' : 'Generate draft questions with Gemini'}</button>
    </section>
    <section style={section}>
      <h3 style={{ color: '#b7f34a', marginTop: 0 }}>Question bank <span style={{ color: '#87939e', fontSize: 13 }}>({questions.length})</span></h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 12 }}>
        <label style={label}>Subject / category{input(draft.category, v => setDraft(d => ({ ...d, category: v })))}</label>
        <label style={label}>Difficulty<select style={field} value={draft.difficulty} onChange={e => setDraft(d => ({ ...d, difficulty: e.target.value }))}><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select></label>
        <label style={label}>Status<select style={field} value={draft.status} onChange={e => setDraft(d => ({ ...d, status: e.target.value }))}><option value="draft">Draft</option><option value="published">Published</option></select></label>
      </div>
      <label style={label}>Question<textarea style={{ ...field, minHeight: 75 }} value={draft.question} onChange={e => setDraft(d => ({ ...d, question: e.target.value }))} /></label>
      {draft.options.map((o, i) => <label key={i} style={label}>Option {String.fromCharCode(65+i)}{input(o, v => setOption(i, v))}</label>)}
      <label style={label}>Correct answer<select style={field} value={draft.correctOption} onChange={e => setDraft(d => ({ ...d, correctOption: Number(e.target.value) }))}>{draft.options.map((_, i) => <option value={i} key={i}>{String.fromCharCode(65+i)}</option>)}</select></label>
      <label style={label}>Explanation<textarea style={{ ...field, minHeight: 70 }} value={draft.explanation} onChange={e => setDraft(d => ({ ...d, explanation: e.target.value }))} /></label>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><button style={button} disabled={busy} onClick={saveQuestion}>{editingId ? 'Update question' : 'Add question to bank'}</button>{editingId && <button style={{ ...button, background: '#38434d', color: '#fff' }} onClick={() => { setEditingId(undefined); setDraft({ category: 'General Veterinary Science', question: '', options: ['', '', '', ''], correctOption: 0, explanation: '', difficulty: 'medium', status: 'draft' }) }}>Cancel edit</button>}</div>
      <div style={{ marginTop: 16, display: 'grid', gap: 8 }}>
        {questions.map(q => <div key={q.id} style={{ borderTop: '1px solid #28333d', paddingTop: 10, display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center' }}>
          <div><strong style={{ color: '#f4f7f8' }}>{q.question}</strong><div style={{ color: '#87939e', fontSize: 12 }}>{q.category} · {q.difficulty} · {q.status}</div></div>
          <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}><button style={{ ...button, padding: '7px 9px' }} onClick={() => editQuestion(q)}>Edit</button><button style={{ ...button, padding: '7px 9px', background: '#532b31', color: '#fff' }} onClick={() => removeQuestion(q.id)}>Delete</button></div>
        </div>)}
      </div>
    </section>
    {message && <p role="status" style={{ color: '#b7f34a', fontWeight: 700 }}>{message}</p>}
  </div>
}
