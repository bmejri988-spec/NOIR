import { hasLocale } from "next-intl"
import { getRequestConfig } from "next-intl/server"
import { routing } from "@/i18n/routing"
import enMessages from "@/messages/en.json"
import frMessages from "@/messages/fr.json"

const messagesByLocale = {
	en: enMessages,
	fr: frMessages,
} as const

export default getRequestConfig(async ({ requestLocale }) => {
	const requested = await requestLocale
	const locale = hasLocale(routing.locales, requested)
		? requested
		: routing.defaultLocale

	return {
		locale,
		messages: messagesByLocale[locale],
	}
})
