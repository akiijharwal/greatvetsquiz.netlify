import { createFileRoute } from '@tanstack/react-router'
import QuizApp from '../components/QuizApp'

export const Route = createFileRoute('/')({
  component: QuizApp,
})
