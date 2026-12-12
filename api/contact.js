import { handleContact } from '../server/contactHandler.js'

// Vercel serverless function: /api/contact
export default function handler(req, res) {
  return handleContact(req, res)
}
