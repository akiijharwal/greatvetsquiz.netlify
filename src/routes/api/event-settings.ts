import { createFileRoute } from '@tanstack/react-router'
import { db } from '../../../db/index.js'
import { eventSettings } from '../../../db/schema.js'
import { isAdminRequest } from '../../server/admin-auth.js'
const defaults = { id: 1, title: 'GreatVets Quiz Championship', subtitle: 'Veterinary Science Challenge', description: '', eventName: 'GreatVets Quiz Championship', eventDate: '', greatvetsLogoUrl: '', partnerEnabled: false, partnerName: '', partnerLogoUrl: '', registrationMode: 'free', registrationFee: 0, upiId: '', upiQrUrl: '', paymentInstructions: '', totalTimeSeconds: 1350, questionTimeSeconds: 45, questionCount: 30, marksPerQuestion: 1, negativeMarks: 0 }
export const Route = createFileRoute('/api/event-settings')({
  server: { handlers: {
    GET: async () => { try { const [row] = await db.select().from(eventSettings).limit(1); return Response.json(row ?? defaults) } catch (error) { console.error(error); return Response.json(defaults) } },
    PUT: async ({ request }) => {
      if (!(await isAdminRequest(request))) return Response.json({ error: 'Unauthorized' }, { status: 401 })
      try {
        const b = await request.json()
        const value = {
          title: String(b.title ?? defaults.title).slice(0,120), subtitle: String(b.subtitle ?? defaults.subtitle).slice(0,160),
          description: String(b.description ?? '').slice(0,2000), eventName: String(b.eventName ?? defaults.eventName).slice(0,120),
          eventDate: String(b.eventDate ?? '').slice(0,40), greatvetsLogoUrl: String(b.greatvetsLogoUrl ?? '').slice(0,1000),
          partnerEnabled: b.partnerEnabled === true, partnerName: String(b.partnerName ?? '').slice(0,120), partnerLogoUrl: String(b.partnerLogoUrl ?? '').slice(0,1000),
          registrationMode: b.registrationMode === 'paid' ? 'paid' : 'free',
          registrationFee: Math.max(0,Math.min(100000,Math.floor(Number(b.registrationFee)||0))),
          upiId: String(b.upiId ?? '').slice(0,120), upiQrUrl: String(b.upiQrUrl ?? '').slice(0,1000), paymentInstructions: String(b.paymentInstructions ?? '').slice(0,1000),
          totalTimeSeconds: Math.max(60,Math.min(7200,Math.floor(Number(b.totalTimeSeconds)||1350))),
          questionTimeSeconds: Math.max(5,Math.min(600,Math.floor(Number(b.questionTimeSeconds)||45))),
          questionCount: Math.max(1,Math.min(200,Math.floor(Number(b.questionCount)||30))),
          marksPerQuestion: Math.max(0,Math.min(100,Number(b.marksPerQuestion)||0)), negativeMarks: Math.max(0,Math.min(100,Number(b.negativeMarks)||0)),
          updatedAt: new Date(),
        }
        if (value.registrationMode === 'paid' && value.registrationFee <= 0) return Response.json({ error: 'Enter a registration fee greater than zero for paid events.' }, { status: 400 })
        const [saved] = await db.insert(eventSettings).values({ id: 1, ...value }).onConflictDoUpdate({ target: eventSettings.id, set: value }).returning()
        return Response.json(saved)
      } catch (error) { console.error(error); return Response.json({ error: 'Unable to save event settings' }, { status: 500 }) }
    },
  } },
})
