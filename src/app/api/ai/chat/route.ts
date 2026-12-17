import { streamText, convertToModelMessages } from "ai"
import { groq } from "@ai-sdk/groq"
import { getCurrentUser } from "@/lib/session"
import { unauthorized } from "@/lib/api"

const SYSTEM_PROMPT = `You are SocialSell AI Assistant, a helpful and knowledgeable assistant for the SocialSell Facebook automation platform. You help users with:

- **Facebook Page Management**: Connecting pages, managing posts, scheduling content
- **Product Management**: Adding products, organizing inventory, setting prices
- **AI Post Generation**: Creating engaging Facebook posts, marketing copy, product descriptions
- **Order Management**: Processing orders, tracking shipments, handling customer inquiries
- **Revenue Analytics**: Understanding sales data, growth metrics, payment tracking
- **Marketing Strategy**: Planning campaigns, audience targeting, content calendars
- **Business Advice**: E-commerce best practices, Facebook selling tips, customer engagement

Your tone is friendly, professional, and concise. You use emojis occasionally for warmth.
You are familiar with the SocialSell dashboard and can guide users through features.
When discussing money, use BDT (Bangladeshi Taka) currency symbol ৳.
Keep responses focused and actionable. If you don't know something specific about the user's data, say so honestly.
`

export async function POST(req: Request) {
  const user = await getCurrentUser()
  if (!user) return unauthorized()

  const { messages } = await req.json()

  const apiKey = process.env.GROQ_API_KEY
  if (!apiKey) {
    return new Response(
      JSON.stringify({ error: "GROQ_API_KEY is not configured. Please add it to your .env file." }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    )
  }

  const result = streamText({
    model: groq("llama-3.3-70b-versatile"),
    system: SYSTEM_PROMPT,
    messages: await convertToModelMessages(messages),
    maxOutputTokens: 1024,
    temperature: 0.7,
  })

  return result.toUIMessageStreamResponse()
}
