import { client } from './client'

export async function getLandingPageContent() {
  try {
    const data = await client.fetch(`*[_type == "landingPage"][0]`)
    return data || null
  } catch (error) {
    console.error('Error fetching landing page:', error)
    return null
  }
}

export async function getSystemMessages() {
  try {
    const data = await client.fetch(`*[_type == "systemMessages"][0]`)
    return data || null
  } catch (error) {
    console.error('Error fetching system messages:', error)
    return null
  }
}

export async function getPlanSettings() {
  try {
    const data = await client.fetch(`*[_type == "planSettings"][0]`)
    return data || null
  } catch (error) {
    console.error('Error fetching plan settings:', error)
    return null
  }
}