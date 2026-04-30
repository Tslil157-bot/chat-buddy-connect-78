import * as React from 'npm:react@18.3.1'
import {
  Body, Container, Head, Heading, Html, Preview, Text, Button, Hr, Section, Link, Row, Column,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = "NXTCHAT"

interface TrialReminderProps {
  customerName?: string
  daysLeft?: number
  planName?: string
  planPrice?: string
  upgradeUrl?: string
  leadsUsed?: number
  leadsLimit?: number
}

const TrialReminderEmail = ({ customerName, daysLeft, planName, planPrice, upgradeUrl, leadsUsed, leadsLimit }: TrialReminderProps) => {
  const urgency = daysLeft === 1 ? 'אחרון' : daysLeft === 3 ? 'אחרונים' : '';
  const greeting = customerName ? `שלום ${customerName}` : 'שלום';
  
  return (
    <Html lang="he" dir="rtl">
      <Head />
      <Preview>
        {daysLeft === 1
          ? `⏰ יום אחרון לתקופת הניסיון שלך ב-${SITE_NAME}!`
          : `נותרו ${daysLeft} ימים לתקופת הניסיון שלך ב-${SITE_NAME}`}
      </Preview>
      <Body style={main}>
        <Container style={container}>
          <Section style={headerSection}>
            <Heading style={logo}>{SITE_NAME}</Heading>
          </Section>
          
          <Heading style={h1}>
            {daysLeft === 1
              ? '⏰ יום אחרון לתקופת הניסיון!'
              : daysLeft === 3
                ? '⚡ נותרו 3 ימים אחרונים!'
                : `📅 נותרו ${daysLeft} ימים לתקופת הניסיון`}
          </Heading>
          
          <Text style={text}>
            {greeting},
          </Text>
          
          <Text style={text}>
            {daysLeft === 1
              ? 'היום הוא היום האחרון של תקופת הניסיון שלך. כדי להמשיך ליהנות מהשירות ללא הפסקה, שדרג את החבילה שלך עכשיו.'
              : `נותרו ${daysLeft} ימים לתקופת הניסיון החינמית שלך. כדי להמשיך ליהנות מכל היתרונות, מומלץ לשדרג בהקדם.`}
          </Text>

          {planName && (
            <Section style={planBox}>
              <Text style={planTitle}>החבילה שבחרת: {planName}</Text>
              {planPrice && <Text style={planPriceStyle}>₪{planPrice}/חודש</Text>}
            </Section>
          )}

          {typeof leadsUsed === 'number' && (
            <Section style={usageBox}>
              <Text style={usageTitle}>📊 צריכת הלידים שלך החודש</Text>
              <Text style={usageNumbers}>
                {leadsUsed} / {leadsLimit === -1 || !leadsLimit ? '∞' : leadsLimit} לידים
              </Text>
              {leadsLimit && leadsLimit !== -1 && leadsUsed >= leadsLimit * 0.8 && (
                <Text style={usageWarning}>
                  ⚠️ {leadsUsed >= leadsLimit ? 'הגעת למגבלת הלידים!' : 'אתה מתקרב למגבלה!'} שדרג כדי לקבל יותר לידים
                </Text>
              )}
            </Section>
          )}

          <Section style={ctaSection}>
            <Button style={ctaButton} href={upgradeUrl || 'https://chat.nxtpro-ai.com/upgrade'}>
              🚀 שדרג עכשיו
            </Button>
          </Section>

          <Text style={subText}>
            אם לא תשדרג, הצ'אט החכם באתר שלך יופסק בסיום תקופת הניסיון.
          </Text>

          <Hr style={hr} />

          {/* Mini survey */}
          <Section style={surveyBox}>
            <Text style={surveyTitle}>📝 איך החוויה שלך עד עכשיו?</Text>
            <Text style={surveySubtitle}>נשמח לדעת מה דעתך על {SITE_NAME} — לחץ על מספר הכוכבים</Text>
            <Section style={{ textAlign: 'center' as const, margin: '12px 0 6px' }}>
              <Row>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Column key={n} align="center">
                    <Link
                      href={`https://chat.nxtpro-ai.com/feedback?source=trial-reminder&rating=${n}`}
                      style={starLink}
                    >
                      ⭐
                    </Link>
                  </Column>
                ))}
              </Row>
            </Section>
            <Text style={surveyHint}>
              <Link href="https://chat.nxtpro-ai.com/feedback?source=trial-reminder" style={surveyMoreLink}>
                ספר/י לנו יותר במשוב מורחב ←
              </Link>
            </Text>
          </Section>

          <Hr style={hr} />

          <Text style={footer}>
            בברכה, צוות {SITE_NAME}
          </Text>
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: TrialReminderEmail,
  subject: (data: Record<string, any>) => 
    data.daysLeft === 1
      ? `⏰ יום אחרון! תקופת הניסיון שלך ב-NXTCHAT מסתיימת היום`
      : `📅 נותרו ${data.daysLeft} ימים לתקופת הניסיון שלך ב-NXTCHAT`,
  displayName: 'תזכורת סיום ניסיון',
  previewData: { customerName: 'ישראל', daysLeft: 7, planName: 'מתקדם', planPrice: '700', leadsUsed: 38, leadsLimit: 50 },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: "'Heebo', Arial, sans-serif" }
const container = { padding: '30px 25px', maxWidth: '520px', margin: '0 auto' }
const headerSection = { textAlign: 'center' as const, marginBottom: '24px' }
const logo = { fontSize: '28px', fontWeight: '900', color: '#7c3aed', margin: '0' }
const h1 = { fontSize: '22px', fontWeight: '800', color: '#1a1a2e', margin: '0 0 20px', textAlign: 'center' as const }
const text = { fontSize: '15px', color: '#444444', lineHeight: '1.7', margin: '0 0 16px' }
const planBox = { backgroundColor: '#f5f3ff', borderRadius: '12px', padding: '16px 20px', margin: '20px 0', textAlign: 'center' as const }
const planTitle = { fontSize: '16px', fontWeight: '700', color: '#7c3aed', margin: '0 0 4px' }
const planPriceStyle = { fontSize: '28px', fontWeight: '900', color: '#1a1a2e', margin: '0' }
const ctaSection = { textAlign: 'center' as const, margin: '28px 0' }
const ctaButton = { backgroundColor: '#7c3aed', color: '#ffffff', padding: '14px 32px', borderRadius: '12px', fontSize: '16px', fontWeight: '700', textDecoration: 'none' }
const subText = { fontSize: '13px', color: '#888888', lineHeight: '1.5', margin: '0 0 20px', textAlign: 'center' as const }
const hr = { borderColor: '#eeeeee', margin: '20px 0' }
const footer = { fontSize: '12px', color: '#999999', margin: '0', textAlign: 'center' as const }
const usageBox = { backgroundColor: '#fef9f0', borderRadius: '12px', padding: '16px 20px', margin: '20px 0', textAlign: 'center' as const, border: '1px solid #fde8c8' }
const usageTitle = { fontSize: '14px', fontWeight: '700', color: '#92400e', margin: '0 0 8px' }
const usageNumbers = { fontSize: '26px', fontWeight: '900', color: '#1a1a2e', margin: '0 0 6px' }
const usageWarning = { fontSize: '13px', fontWeight: '600', color: '#dc2626', margin: '6px 0 0' }
const surveyBox = { backgroundColor: '#f8fafc', borderRadius: '12px', padding: '16px 20px', margin: '12px 0 20px', textAlign: 'center' as const, border: '1px solid #e2e8f0' }
const surveyTitle = { fontSize: '15px', fontWeight: '700', color: '#1a1a2e', margin: '0 0 4px' }
const surveySubtitle = { fontSize: '13px', color: '#64748b', margin: '0 0 8px' }
const starLink = { fontSize: '28px', textDecoration: 'none', display: 'inline-block', padding: '4px 6px' }
const surveyHint = { fontSize: '12px', color: '#64748b', margin: '8px 0 0', textAlign: 'center' as const }
const surveyMoreLink = { color: '#7c3aed', textDecoration: 'underline', fontWeight: '600' }
