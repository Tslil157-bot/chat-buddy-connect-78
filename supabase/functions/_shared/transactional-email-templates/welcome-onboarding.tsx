import * as React from 'npm:react@18.3.1'
import {
  Body, Container, Head, Heading, Html, Preview, Text, Button, Section, Hr,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = "NxtChat"
const DASHBOARD_URL = "https://chat-buddy-connect-78.lovable.app/auth"
const FEEDBACK_URL = "https://chat-buddy-connect-78.lovable.app/feedback?source=welcome_email"

interface WelcomeOnboardingProps {
  customerName?: string
  businessName?: string
  email?: string
  password?: string
  embedCode?: string
  dashboardUrl?: string
}

const WelcomeOnboardingEmail = ({
  customerName = 'לקוח יקר',
  businessName = 'העסק שלך',
  email = '',
  password = '',
  embedCode = '',
  dashboardUrl = DASHBOARD_URL,
}: WelcomeOnboardingProps) => (
  <Html lang="he" dir="rtl">
    <Head />
    <Preview>ברוכים הבאים ל-{SITE_NAME}! הכל מוכן להתחיל 🚀</Preview>
    <Body style={main}>
      <Container style={container}>
        {/* Header */}
        <Section style={headerSection}>
          <Text style={headerEmoji}>🚀</Text>
          <Heading style={h1}>ברוכים הבאים ל-{SITE_NAME}!</Heading>
          <Text style={subtitle}>
            שלום {customerName}, שמחים שהצטרפת! הנה כל מה שצריך כדי להתחיל
          </Text>
        </Section>

        <Hr style={divider} />

        {/* Credentials */}
        <Section style={sectionBox}>
          <Text style={sectionTitle}>🔑 פרטי ההתחברות שלך</Text>
          <Section style={credentialsBox}>
            <Text style={credentialRow}>
              <strong>אימייל:</strong> {email}
            </Text>
            <Text style={credentialRow}>
              <strong>סיסמה:</strong> {password}
            </Text>
          </Section>
          <Text style={tipText}>
            💡 מומלץ לשמור את הפרטים במקום בטוח. תוכל/י לשנות סיסמה מתי שתרצה/י.
          </Text>
        </Section>

        {/* Quick Start Guide */}
        <Section style={sectionBox}>
          <Text style={sectionTitle}>📋 מדריך מהיר — 3 צעדים להתחלה</Text>

          <Section style={stepBox}>
            <Text style={stepNumber}>1</Text>
            <Text style={stepContent}>
              <strong>אמת/י את המייל</strong><br />
              שלחנו מייל אימות נפרד — לחץ/י על הלינק שבו כדי לאשר.
            </Text>
          </Section>

          <Section style={stepBox}>
            <Text style={stepNumber}>2</Text>
            <Text style={stepContent}>
              <strong>התחבר/י לדשבורד</strong><br />
              אחרי האימות, היכנס/י עם המייל והסיסמה שלמעלה. הצ'אט כבר מוכן ומותאם לעסק שלך!
            </Text>
          </Section>

          <Section style={stepBox}>
            <Text style={stepNumber}>3</Text>
            <Text style={stepContent}>
              <strong>הטמע/י את הסקריפט באתר</strong><br />
              העתק/י את קוד ההטמעה מהדשבורד והדבק/י אותו באתר שלך — שורת קוד אחת וזהו!
            </Text>
          </Section>
        </Section>

        {/* Embed Code */}
        {embedCode && (
          <Section style={sectionBox}>
            <Text style={sectionTitle}>💻 קוד ההטמעה שלך</Text>
            <Text style={tipText}>
              הדבק/י את הקוד הבא בתוך {'<head>'} של האתר שלך:
            </Text>
            <Section style={codeBox}>
              <Text style={codeText}>{embedCode}</Text>
            </Section>
            <Text style={tipText}>
              📖 מדריכי הטמעה מפורטים לכל פלטפורמה (WordPress, Wix, Shopify ועוד) זמינים בדשבורד תחת "קוד הטמעה"
            </Text>
          </Section>
        )}

        {/* CTA */}
        <Section style={ctaSection}>
          <Button style={ctaButton} href={dashboardUrl}>
            כניסה לדשבורד →
          </Button>
        </Section>

        <Hr style={divider} />

        {/* Feedback Survey */}
        <Section style={feedbackBox}>
          <Text style={feedbackTitle}>💬 איך החוויה שלך עד כה?</Text>
          <Text style={feedbackText}>
            המשוב שלך חשוב לנו ועוזר לנו להשתפר. ייקח לך פחות מדקה.
          </Text>
          <Text style={{ textAlign: 'center', margin: '12px 0 0' }}>
            <a href={FEEDBACK_URL} style={feedbackLink}>
              ספר/י לנו מה חשבת →
            </a>
          </Text>
        </Section>

        <Hr style={divider} />

        {/* Support */}
        <Text style={footerText}>
          צריך/ה עזרה? אנחנו כאן בשבילך!<br />
          📧 support@chat.nxtpro-ai.com
        </Text>
        <Text style={footerBrand}>
          {SITE_NAME} — צ'אט חכם שמגדיל לידים
        </Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: WelcomeOnboardingEmail,
  subject: (data: Record<string, any>) =>
    `ברוכים הבאים ל-NxtChat, ${data.customerName || 'לקוח יקר'}! 🚀`,
  displayName: 'ברוכים הבאים — אונבורדינג',
  previewData: {
    customerName: 'ישראל',
    businessName: 'סטודיו לעיצוב',
    email: 'israel@example.com',
    password: '••••••',
    embedCode: '<script src="https://chat-buddy-connect-78.lovable.app/widget.js" data-business-id="abc123" defer></script>',
  },
} satisfies TemplateEntry

// Styles
const main: React.CSSProperties = {
  backgroundColor: '#ffffff',
  fontFamily: "'Heebo', Arial, sans-serif",
  direction: 'rtl',
}

const container: React.CSSProperties = {
  padding: '30px 25px',
  maxWidth: '580px',
  margin: '0 auto',
}

const headerSection: React.CSSProperties = {
  textAlign: 'center',
  padding: '10px 0 20px',
}

const headerEmoji: React.CSSProperties = {
  fontSize: '48px',
  margin: '0 0 10px',
}

const h1: React.CSSProperties = {
  fontSize: '26px',
  fontWeight: '800',
  color: '#1a1a2e',
  margin: '0 0 8px',
}

const subtitle: React.CSSProperties = {
  fontSize: '15px',
  color: '#6b7280',
  lineHeight: '1.6',
  margin: '0',
}

const divider: React.CSSProperties = {
  borderColor: '#e5e7eb',
  margin: '24px 0',
}

const sectionBox: React.CSSProperties = {
  margin: '20px 0',
}

const sectionTitle: React.CSSProperties = {
  fontSize: '17px',
  fontWeight: '700',
  color: '#1a1a2e',
  margin: '0 0 12px',
}

const credentialsBox: React.CSSProperties = {
  backgroundColor: '#f3f0ff',
  borderRadius: '10px',
  padding: '16px 20px',
  border: '1px solid #e0d4fc',
}

const credentialRow: React.CSSProperties = {
  fontSize: '14px',
  color: '#1a1a2e',
  margin: '4px 0',
  lineHeight: '1.8',
}

const tipText: React.CSSProperties = {
  fontSize: '13px',
  color: '#6b7280',
  lineHeight: '1.6',
  margin: '10px 0 0',
}

const stepBox: React.CSSProperties = {
  display: 'flex',
  marginBottom: '14px',
}

const stepNumber: React.CSSProperties = {
  backgroundColor: '#7c3aed',
  color: '#ffffff',
  width: '28px',
  height: '28px',
  borderRadius: '50%',
  textAlign: 'center',
  lineHeight: '28px',
  fontSize: '14px',
  fontWeight: '700',
  marginLeft: '12px',
  flexShrink: 0,
}

const stepContent: React.CSSProperties = {
  fontSize: '14px',
  color: '#374151',
  lineHeight: '1.6',
  margin: '0',
}

const codeBox: React.CSSProperties = {
  backgroundColor: '#1a1a2e',
  borderRadius: '8px',
  padding: '14px 16px',
  margin: '10px 0',
}

const codeText: React.CSSProperties = {
  fontFamily: "'Courier New', monospace",
  fontSize: '12px',
  color: '#a5f3fc',
  lineHeight: '1.5',
  margin: '0',
  direction: 'ltr',
  textAlign: 'left',
  wordBreak: 'break-all',
}

const ctaSection: React.CSSProperties = {
  textAlign: 'center',
  padding: '10px 0',
}

const ctaButton: React.CSSProperties = {
  backgroundColor: '#7c3aed',
  color: '#ffffff',
  padding: '14px 36px',
  borderRadius: '10px',
  fontSize: '16px',
  fontWeight: '700',
  textDecoration: 'none',
  display: 'inline-block',
}

const footerText: React.CSSProperties = {
  fontSize: '13px',
  color: '#9ca3af',
  textAlign: 'center',
  lineHeight: '1.6',
  margin: '0 0 8px',
}

const footerBrand: React.CSSProperties = {
  fontSize: '12px',
  color: '#d1d5db',
  textAlign: 'center',
  margin: '0',
}

const feedbackBox: React.CSSProperties = {
  backgroundColor: '#fdf4ff',
  border: '1px solid #f0abfc',
  borderRadius: '12px',
  padding: '18px 20px',
  textAlign: 'center',
  margin: '8px 0',
}

const feedbackTitle: React.CSSProperties = {
  fontSize: '16px',
  fontWeight: '700',
  color: '#86198f',
  margin: '0 0 6px',
}

const feedbackText: React.CSSProperties = {
  fontSize: '13px',
  color: '#6b7280',
  lineHeight: '1.5',
  margin: '0',
}

const feedbackLink: React.CSSProperties = {
  display: 'inline-block',
  backgroundColor: '#a21caf',
  color: '#ffffff',
  padding: '10px 22px',
  borderRadius: '8px',
  fontSize: '14px',
  fontWeight: '700',
  textDecoration: 'none',
}
