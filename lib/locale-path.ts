export function localizedPath(pathname: string, locale = "en") {
  if (!pathname.startsWith("/")) {
    return `/${locale}/${pathname}`
  }

  if (pathname === "/") {
    return `/${locale}`
  }

  if (pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`) {
    return pathname
  }

  return `/${locale}${pathname}`
}