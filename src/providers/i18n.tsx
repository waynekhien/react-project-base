import { useEffect } from 'react'
import type { PropsWithChildren } from 'react'
import { I18nextProvider } from 'react-i18next'
import { LAYOUT_SETTINGS_STORAGE_KEY } from '../constants/layout-settings.constant.ts'
import { configureDateLocale } from '../lib/date.ts'
import i18n from '../lib/i18n.ts'
import { parseLayoutSettingsJson } from '../lib/layout-settings-storage.ts'
import { useAppDispatch, useAppSelector } from '../store/hooks.ts'
import { layoutSettingsHydrated } from '../store/slices/layout-settings.slice.ts'

function I18nProvider({ children }: PropsWithChildren) {
  const dispatch = useAppDispatch()
  const locale = useAppSelector((state) => state.layoutSettings.locale)

  useEffect(() => {
    if (i18n.resolvedLanguage !== locale) {
      void i18n.changeLanguage(locale)
    }

    configureDateLocale(locale)
    document.documentElement.lang = locale
  }, [locale])

  useEffect(() => {
    function handleStorageChange(event: StorageEvent): void {
      if (event.storageArea !== window.localStorage || event.key !== LAYOUT_SETTINGS_STORAGE_KEY) {
        return
      }

      const nextSettings = parseLayoutSettingsJson(event.newValue)
      dispatch(layoutSettingsHydrated(nextSettings))
    }

    window.addEventListener('storage', handleStorageChange)
    return () => {
      window.removeEventListener('storage', handleStorageChange)
    }
  }, [dispatch])

  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>
}

export default I18nProvider
