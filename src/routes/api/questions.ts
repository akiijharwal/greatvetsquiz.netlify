import { createFileRoute } from '@tanstack/react-router'
import { db } from '../../../db/index.js'
import { quizQuestions } from '../../../db/schema.js'
import { desc, eq } from 'drizzle-orm'
import { isAdminRequest } from '../../server/admin-auth.js'
function validateQuestion(b: any) {
  const options = Array.isArray(b.options) ? b.options.map((v: unknown) => String(v).trim()).filter(Boolean) : []
  const correctOption = Number(b.correctOption)
  if (!String(b.question || '').trim() || options.length !== 4 || !Number.isInteger(correctOption) || correctOption < 0 || correctOption > 3) return null
  return { category: String(b.category || 'General Veterinary Science').slice(0,100), question: String(b.question).trim().slice(0,2000), options, correctOption, explanation: String(b.explanation || '').slice(0,3000), difficulty: ['easy','medium','hard'].includes(b.difficulty) ? b.difficulty : 'medium', status: b.status === 'published' ? 'published' : 'draft', updatedAt: new Date() }
}
export const Route = createFileRoute('/api/questions')({
  server: { handlers: {
    GET: async ({ request }) => { if (!(await isAdminRequest(request))) return Response.json({ error: 'Unauthorized' }, { status: 401 }); return Response.json(await db.select().from(quizQuestions).orderBy(desc(quizQuestions.updatedAt))) },
    POST: async ({ request }) => { if (!(await isAdminRequest(request))) return Response.json({ error: 'Unauthorized' }, { status: 401 }); const value = validateQuestion(await request.json()); if (!value) return Response.json({ error: 'A question and exactly four options with a valid correct answer are required.' }, { status: 400 }); const [row] = await db.insert(quizQuestions).values(value).returning(); return Response.json(row,{status:201}) },
    PUT: async ({ request }) => { if (!(await isAdminRequest(request))) return Response.json({ error: 'Unauthorized' }, { status: 401 }); const b = await request.json(); const id = Number(b.id); const value = validateQuestion(b); if (!Number.isInteger(id) || id <= 0 || !value) return Response.json({ error: 'Invalid question data.' }, { status: 400 }); const [row] = await db.update(quizQuestions).set(value).where(eq(quizQuestions.id,id)).returning(); return row ? Response.json(row) : Response.json({error:'Question not found.'},{status:404}) },
    DELETE: async ({ request }) => { if (!(await isAdminRequest(request))) return Response.json({ error: 'Unauthorized' }, { status: 401 }); const id = Number((await request.json()).id); if (!Number.isInteger(id) || id <= 0) return Response.json({error:'Invalid question id.'},{status:400}); await db.delete(quizQuestions).where(eq(quizQuestions.id,id)); return new Response(null,{status:204}) },
  } },
})
