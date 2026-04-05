import * as React from 'npm:react@18.3.1'
import {
  Body, Container, Head, Heading, Html, Preview, Text, Button, Hr, Section,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = "NXTCHAT"

interface TrialExpiredProps {
  customerName?: string
  planName?: string
}

const plans = [
  { name: 'בסיסי', price: '500', leads: '50', color: '#7c3aed' },
  { name: 'מתקדם', price: '700', leads: '200', color: '#2563eb' },
  { name: 'פרימיום', price: '1,000', leads: 'ללא הגבלה', color: '#d97706' },
]

const TrialExpiredEmail = ({ customerName }: TrialExpiredProps) => {
  const greeting = customerName ? `שלום ${customerName}` : 'שלום'

  return (
    <Html lang="he" dir="rtl">
      <Head />
      <Preview>תקופת הניסיון שלך ב-{SITE_NAME} הסתיימה — בחר חבילה והמשך לקבל לידים!</Preview>
      <Body style={main}>
        <Container style={container}>
          <Section style={headerSection}>
            <Heading style={logo}>{SITE_NAME}</Heading>
          </Section>

          <Heading style={h1}>⏰ תקופת הניסיון הסתיימה</Heading>

          <Text style={text}>{greeting},</Text>

          <Text style={text}>
            תקופת הניסיון החינמית שלך הסתיימה והצ'אט החכם באתר שלך הופסק.
            כדי להמשיך לקבל לידים ולקוחות חדשים, בחר את החבילה המתאימה לך:
          </Text>

          {plans.map((plan) => (
            <Section key={plan.name} style={{ ...planCard, borderRight: `4px solid ${plan.color}` }}>
              <Text style={planName}>{plan.name}</Text>
              <Text style={planPrice}>₪{plan.price}<span style={perMonth}>/חודש</span></Text>
              <Text style={planLeads}>עד {plan.leads} לידים בחודש</Text>
            </Section>
          ))}

          <Section style={ctaSection}>
            <Button style={ctaButton} href="https://chat-buddy-connect-78.lovable.app/upgrade">
              🚀 בחר חבילה והתחל עכשיו
            </Button>
          </Section>

          <Text style={subText}>
            יש לך שאלות? צור קשר עם הצוות שלנו ב-support@chat.nxtpro-ai.com
          </Text>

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
  component: TrialExpiredEmail,
  subject: `⏰ תקופת הניסיון שלך ב-NXTCHAT הסתיימה — בחר חבילה`,
  displayName: 'סיום תקופת ניסיון',
  previewData: { customerName: 'ישראל' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: "'Heebo', Arial, sans-serif" }
const container = { padding: '30px 25px', maxWidth: '520px', margin: '0 auto' }
const headerSection = { textAlign: 'center' as const, marginBottom: '24px' }
const logo = { fontSize: '28px', fontWeight: '900', color: '#7c3aed', margin: '0' }
const h1 = { fontSize: '22px', fontWeight: '800', color: '#1a1a2e', margin: '0 0 20px', textAlign: 'center' as const }
const text = { fontSize: '15px', color: '#444444', lineHeight: '1.7', margin: '0 0 16px' }
const planCard = { backgroundColor: '#f9fafb', borderRadius: '12px', padding: '16px 20px', margin: '12px 0', borderLeft: 'none' }
const planName = { fontSize: '18px', fontWeight: '800', color: '#1a1a2e', margin: '0 0 4px' }
const planPrice = { fontSize: '24px', fontWeight: '900', color: '#7c3aed', margin: '0 0 4px' }
const perMonth = { fontSize: '14px', fontWeight: '400', color: '#666' }
const planLeads = { fontSize: '13px', color: '#666', margin: '0' }
const ctaSection = { textAlign: 'center' as const, margin: '28px 0' }
const ctaButton = { backgroundColor: '#7c3aed', color: '#ffffff', padding: '14px 32px', borderRadius: '12px', fontSize: '16px', fontWeight: '700', textDecoration: 'none' }
const subText = { fontSize: '13px', color: '#888888', lineHeight: '1.5', margin: '0 0 20px', textAlign: 'center' as const }
const hr = { borderColor: '#eeeeee', margin: '20px 0' }
const footer = { fontSize: '12px', color: '#999999', margin: '0', textAlign: 'center' as const }
