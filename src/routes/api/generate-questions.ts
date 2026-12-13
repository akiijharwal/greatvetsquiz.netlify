import { createFileRoute } from '@tanstack/react-router'
import { db } from '../../../db/index.js'
import { quizEvents, quizQuestions } from '../../../db/schema.js'
import { eq } from 'drizzle-orm'
import { isAdminRequest } from '../../server/admin-auth.js'

type GeneratedQuestion = { category: string; question: string; options: string[]; correctOption: number; explanation: string; difficulty: 'easy' | 'medium' | 'hard' }
const responseSchema = {
  type: 'object',
  properties: {
    questions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          category: { type: 'string' },
          question: { type: 'string' },
          options: { type: 'array', items: { type: 'string' } },
          correctOption: { type: 'integer' },
          explanation: { type: 'string' },
          difficulty: { type: 'string', enum: ['easy', 'medium', 'hard'] },
        },
        required: ['category', 'question', 'options', 'correctOption', 'explanation', 'difficulty'],
      },
    },
  },
  required: ['questions'],
}

function extractText(data: any): string {
  return (data?.candidates?.[0]?.content?.parts ?? []).map((part: any) => typeof part.text === 'string' ? part.text : '').join('').trim()
}
function validateGenerated(value: any, expected: number): GeneratedQuestion[] {
  if (!value || !Array.isArray(value.questions) || value.questions.length !== expected) throw new Error('Gemini returned an incomplete question set. Try a smaller batch.')
  const questions: GeneratedQuestion[] = value.questions.map((q: any) => {
    const options = Array.isArray(q.options) ? q.options.map((v: unknown) => String(v).trim()) : []
    const correctOption = Number(q.correctOption)
    if (!String(q.question ?? '').trim() || options.length !== 4 || options.some((v: string) => !v) || !Number.isInteger(correctOption) || correctOption < 0 || correctOption > 3 || !String(q.explanation ?? '').trim()) {
      throw new Error('Gemini returned a question that failed validation. Nothing was saved; please generate again.')
    }
    return {
      category: String(q.category || 'General Veterinary Science').slice(0, 100),
      question: String(q.question).trim().slice(0, 2000),
      options: options.map((v: string) => v.slice(0, 500)),
      correctOption,
      explanation: String(q.explanation).trim().slice(0, 3000),
      difficulty: ['easy', 'medium', 'hard'].includes(q.difficulty) ? q.difficulty : 'medium',
    }
  })
  const seen = new Set<string>()
  for (const q of questions) {
    const key = q.question.toLowerCase().replace(/\s+/g, ' ').trim()
    if (seen.has(key)) throw new Error('Gemini generated duplicate questions. Nothing was saved; please generate again.')
    seen.add(key)
  }
  return questions
}

export const Route = createFileRoute('/api/generate-questions')({
  server: { handlers: {
    POST: async ({ request }) => {
      if (!(await isAdminRequest(request))) return Response.json({ error: 'Unauthorized' }, { status: 401 })
      const apiKey = process.env.GEMINI_API_KEY
      if (!apiKey) return Response.json({ error: 'Gemini is not configured yet. Add GEMINI_API_KEY in Netlify environment variables.' }, { status: 503 })
      try {
        const body = await request.json()
        const subject = String(body.subject ?? '').trim().slice(0, 120)
        const difficulty = ['mixed', 'easy', 'medium', 'hard'].includes(body.difficulty) ? body.difficulty : 'mixed'
        const count = Math.max(1, Math.min(20, Math.floor(Number(body.count) || 5)))
        if (!subject) return Response.json({ error: 'Enter a subject or topic.' }, { status: 400 })
        const [event] = await db.select({ id: quizEvents.id }).from(quizEvents).where(eq(quizEvents.isActive, true)).limit(1)
        if (!event) return Response.json({ error: 'Create and activate a quiz event first.' }, { status: 409 })

        const model = process.env.GEMINI_MODEL || 'gemini-3.8-flash'
        const prompt = [
          'Create original, high-quality multiple-choice questions for an India-wide BVSc & AH undergraduate veterinary science quiz.',
          'Audience: veterinary undergraduate students across India. Use precise, standard veterinary terminology and clinically relevant facts where appropriate.',
          'Subject/topic: ' + subject,
          'Difficulty requested: ' + difficulty + (difficulty === 'mixed' ? ' (balanced mix of easy, medium and hard)' : ''),
          'Generate exactly ' + count + ' distinct questions.',
          'Each question must have exactly four plausible options, one and only one defensibly correct answer, and a concise teaching explanation that explains the correct answer and, where useful, why common distractors are wrong.',
          'Avoid ambiguous wording, trick questions, repeated concepts, unsupported claims, invented drug doses, and questions dependent on rapidly changing guidelines unless the relevant context is included.',
          'For clinical or pharmacology topics, ensure species, route, units and context are unambiguous. Do not invent references or citations.',
          'Set correctOption to the zero-based index (0 to 3) of the correct option. Do not mark any question as published.',
          'Return only the structured JSON requested.',
        ].join('\\n')

        const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: 'application/json', responseJsonSchema: responseSchema, maxOutputTokens: 12000 },
          }),
          signal: AbortSignal.timeout(90000),
        })
        const payload = await response.json().catch(() => ({}))
        if (!response.ok) {
          console.error('Gemini API error', response.status, payload?.error?.message)
          const message = response.status === 401 || response.status === 403
            ? 'Gemini rejected the API key. Check that GEMINI_API_KEY is valid and enabled for the Gemini API.'
            : response.status === 429
              ? 'Gemini rate limit or quota reached. Wait a little and try again.'
              : 'Gemini could not generate questions right now. Please try again.'
          return Response.json({ error: message }, { status: response.status === 429 ? 429 : 502 })
        }
        const finishReason = payload?.candidates?.[0]?.finishReason
        if (finishReason && finishReason !== 'STOP') return Response.json({ error: 'Gemini did not finish the full question set (' + finishReason + '). No questions were saved; try a smaller batch.' }, { status: 502 })
        const text = extractText(payload)
        if (!text) return Response.json({ error: 'Gemini returned no question text. Please retry with a smaller batch.' }, { status: 502 })
        let parsed: any
        try { parsed = JSON.parse(text) } catch { return Response.json({ error: 'Gemini returned invalid JSON. No questions were saved; please retry.' }, { status: 502 }) }
        const generated = validateGenerated(parsed, count)

        const saved = await db.insert(quizQuestions).values(generated.map(q => ({
          ...q,
          eventId: event.id,
          status: 'draft',
          updatedAt: new Date(),
        }))).returning()
        return Response.json({ created: saved.length, questions: saved, message: saved.length + ' questions saved as drafts. Review every answer before publishing.' }, { status: 201 })
      } catch (error) {
        console.error('Question generation failed', error)
        const message = error instanceof Error && (error.message.includes('Gemini returned') || error.message.includes('duplicate') || error.message.includes('validation'))
          ? error.message
          : 'Question generation failed. Check the Gemini model and API key configuration, then try again.'
        return Response.json({ error: message }, { status: 500 })
      }
    },
  } },
})
