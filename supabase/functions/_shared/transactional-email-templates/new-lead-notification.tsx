import * as React from 'npm:react@18.3.1'
import {
  Body, Container, Head, Heading, Html, Preview, Text, Section, Hr,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = "ChatFlow"

interface NewLeadNotificationProps {
  businessName?: string
  leadName?: string
  leadPhone?: string
  leadEmail?: string
  triggerType?: string
  sourceUrl?: string
  collectedSummary?: string
}

const NewLeadNotificationEmail = ({
  businessName = 'העסק שלך',
  leadName,
  leadPhone,
  leadEmail,
  triggerType = 'chat',
  sourceUrl,
  collectedSummary,
}: NewLeadNotificationProps) => (
  <Html lang="he" dir="rtl">
    <Head />
    <Preview>🔔 ליד חדש התקבל ב-{businessName}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={headerSection}>
          <Heading style={h1}>🔔 ליד חדש!</Heading>
          <Text style={subtitle}>התקבל ליד חדש בעסק <strong>{businessName}</strong></Text>
        </Section>

        <Hr style={divider} />

        <Section style={detailsSection}>
          {leadName && (
            <Text style={detailRow}>
              <span style={detailLabel}>שם:</span> {leadName}
            </Text>
          )}
          {leadPhone && (
            <Text style={detailRow}>
              <span style={detailLabel}>טלפון:</span> {leadPhone}
            </Text>
          )}
          {leadEmail && (
            <Text style={detailRow}>
              <span style={detailLabel}>אימייל:</span> {leadEmail}
            </Text>
          )}
          <Text style={detailRow}>
            <span style={detailLabel}>סוג:</span> {triggerType === 'exit_intent' ? 'Exit Intent' : triggerType === 'chat' ? 'צ׳אט' : triggerType}
          </Text>
          {sourceUrl && (
            <Text style={detailRow}>
              <span style={detailLabel}>דף מקור:</span> {sourceUrl}
            </Text>
          )}
        </Section>

        {collectedSummary && (
          <>
            <Hr style={divider} />
            <Section style={detailsSection}>
              <Text style={detailLabel}>פרטים שנאספו:</Text>
              <Text style={summaryText}>{collectedSummary}</Text>
            </Section>
          </>
        )}

        <Hr style={divider} />

        <Text style={footer}>
          התראה זו נשלחה מ-{SITE_NAME} • היכנסו לדשבורד לצפייה בפרטים המלאים
        </Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: NewLeadNotificationEmail,
  subject: (data: Record<string, any>) =>
    `🔔 ליד חדש ב-${data.businessName || 'העסק שלך'}${data.leadName ? ` - ${data.leadName}` : ''}`,
  displayName: 'התראת ליד חדש',
  previewData: {
    businessName: 'צליל הירדן',
    leadName: 'ישראל ישראלי',
    leadPhone: '050-1234567',
    triggerType: 'chat',
    sourceUrl: 'https://example.com/landing',
    collectedSummary: 'מעוניין בחבילה העסקית, תקציב: 500-1000 ש"ח',
  },
} satisfies TemplateEntry

const main: React.CSSProperties = { backgroundColor: '#ffffff', fontFamily: 'Arial, Helvetica, sans-serif' }
const container: React.CSSProperties = { padding: '20px 25px', maxWidth: '520px', margin: '0 auto' }
const headerSection: React.CSSProperties = { textAlign: 'center', padding: '20px 0 10px' }
const h1: React.CSSProperties = { fontSize: '24px', fontWeight: 'bold', color: '#7c3aed', margin: '0 0 8px' }
const subtitle: React.CSSProperties = { fontSize: '16px', color: '#374151', margin: '0' }
const divider: React.CSSProperties = { borderColor: '#e5e7eb', margin: '16px 0' }
const detailsSection: React.CSSProperties = { padding: '4px 0' }
const detailRow: React.CSSProperties = { fontSize: '15px', color: '#1f2937', margin: '6px 0', lineHeight: '1.6' }
const detailLabel: React.CSSProperties = { fontWeight: 'bold', color: '#6b7280' }
const summaryText: React.CSSProperties = { fontSize: '14px', color: '#4b5563', lineHeight: '1.6', whiteSpace: 'pre-wrap' as const }
const footer: React.CSSProperties = { fontSize: '12px', color: '#9ca3af', textAlign: 'center', margin: '20px 0 0' }
