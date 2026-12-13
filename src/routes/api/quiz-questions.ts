import { createFileRoute } from '@tanstack/react-router'
import { db } from '../../../db/index.js'
import { quizQuestions, quizEvents } from '../../../db/schema.js'
import { asc, eq, and } from 'drizzle-orm'
export const Route=createFileRoute('/api/quiz-questions')({server:{handlers:{GET:async()=>{try{const[e]=await db.select({id:quizEvents.id}).from(quizEvents).where(eq(quizEvents.isActive,true)).limit(1);if(!e)return Response.json([]);return Response.json(await db.select().from(quizQuestions).where(and(eq(quizQuestions.status,'published'),eq(quizQuestions.eventId,e.id))).orderBy(asc(quizQuestions.id)))}catch(error){console.error(error);return Response.json([])}}}}})
