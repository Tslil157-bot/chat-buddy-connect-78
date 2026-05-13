/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'

export interface TemplateEntry {
  component: React.ComponentType<any>
  subject: string | ((data: Record<string, any>) => string)
  to?: string
  displayName?: string
  previewData?: Record<string, any>
}

import { template as trialReminder } from './trial-reminder.tsx'
import { template as trialExpired } from './trial-expired.tsx'
import { template as newLeadNotification } from './new-lead-notification.tsx'
import { template as welcomeOnboarding } from './welcome-onboarding.tsx'
import { template as renewalReminder } from './renewal-reminder.tsx'

export const TEMPLATES: Record<string, TemplateEntry> = {
  'trial-reminder': trialReminder,
  'trial-expired': trialExpired,
  'new-lead-notification': newLeadNotification,
  'welcome-onboarding': welcomeOnboarding,
  'renewal-reminder': renewalReminder,
}
