import { createFileRoute } from '@tanstack/react-router'
import { db } from '../../../db/index.js'
import { quizQuestions } from '../../../db/schema.js'
import { asc, eq } from 'drizzle-orm'

export const Route = createFileRoute('/api/quiz-questions')({
  server: {
    handlers: {
      GET: async () => {
        try {
          const rows = await db.select().from(quizQuestions).where(eq(quizQuestions.status, 'published')).orderBy(asc(quizQuestions.id))
          return Response.json(rows)
        } catch (error) {
          console.error(error)
          return Response.json([])
        }
      },
    },
  },
})
