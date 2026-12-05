import process from 'node:process'
import { neon } from '@neondatabase/serverless'
import { Resend } from 'resend'
import { withCommunityCors } from '../../../../community-cors.ts'
import { createOutlookMailHandler } from '../../../../outlook-mail.ts'
import { verifyTurnstile } from '../../../../turnstile.ts'

const postMail = createOutlookMailHandler({
  isConfigured: () => Boolean(process.env.DATABASE_URL && process.env.RESEND_API_KEY && process.env.TURNSTILE_SECRET_KEY),
  verify: verifyTurnstile,
  reserveSend: async () => {
    const sql = neon(process.env.DATABASE_URL!)
    const result = await sql`
      INSERT INTO outlook_mail_limit (id, day, daily_count, minute_started_at, minute_count)
      VALUES (1, (now() AT TIME ZONE 'UTC')::date, 1, now(), 1)
      ON CONFLICT (id) DO UPDATE SET
        day = (now() AT TIME ZONE 'UTC')::date,
        daily_count = CASE
          WHEN outlook_mail_limit.day <> (now() AT TIME ZONE 'UTC')::date THEN 1
          ELSE outlook_mail_limit.daily_count + 1
        END,
        minute_started_at = CASE
          WHEN outlook_mail_limit.minute_started_at <= now() - interval '1 minute' THEN now()
          ELSE outlook_mail_limit.minute_started_at
        END,
        minute_count = CASE
          WHEN outlook_mail_limit.minute_started_at <= now() - interval '1 minute' THEN 1
          ELSE outlook_mail_limit.minute_count + 1
        END
      WHERE (outlook_mail_limit.day <> (now() AT TIME ZONE 'UTC')::date OR outlook_mail_limit.daily_count < 20)
        AND (outlook_mail_limit.minute_started_at <= now() - interval '1 minute' OR outlook_mail_limit.minute_count < 3)
      RETURNING id
    `
    return result.length > 0
  },
  send: async ({ replyTo, subject, body }) => {
    const resend = new Resend(process.env.RESEND_API_KEY)
    const { data, error } = await resend.emails.send({
      from: process.env.RESEND_FROM || 'Outlook Express <onboarding@resend.dev>',
      to: 'zixing8284@gmail.com',
      replyTo,
      subject,
      text: body,
    })
    if (error) {
      console.error('Resend rejected Outlook mail:', error.name)
      return false
    }
    // eslint-disable-next-line no-console
    console.info('Outlook mail accepted:', data.id)
    return true
  },
})

export const POST = withCommunityCors(postMail)
export const OPTIONS = withCommunityCors(async () => new Response(null))
