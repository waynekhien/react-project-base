import type { I18N_NAMESPACES } from '../constants/i18n.constant.ts'
import type { I18N_RESOURCES } from '../lib/i18n.ts'

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: typeof I18N_NAMESPACES.COMMON
    resources: (typeof I18N_RESOURCES)['en']
    returnNull: false
  }
}
