import 'server-only'
import { getMenuByLocation } from './data'

export async function getHeaderNav() {
  const items = await getMenuByLocation('header')
  return items.map((item) => ({
    name: item.label,
    href: item.url,
  }))
}

export async function getFooterNav() {
  const items = await getMenuByLocation('footer')
  return items.map((item) => ({
    name: item.label,
    href: item.url,
  }))
}
