import { db } from '@/lib/db'
import { NextResponse } from 'next/server'
import ZAI from 'z-ai-web-dev-sdk'

export async function GET() {
  try {
    const user = await db.user.findFirst({ where: { email: 'admin@socialsell.com' } })
    if (!user) {
      return NextResponse.json([])
    }
    const posts = await db.generatedPost.findMany({
      where: { userId: user.id },
      include: { product: true, page: true },
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json(posts)
  } catch (error) {
    console.error('Posts GET error:', error)
    return NextResponse.json({ error: 'Failed to fetch posts' }, { status: 500 })
  }
}

async function generatePostWithAI(productName: string, postType: string, tone: string, targetAudience: string, keyPoints: string) {
  const zai = await ZAI.create()

  const toneMap: Record<string, string> = {
    professional: 'professional and business-like',
    casual: 'casual and friendly',
    enthusiastic: 'enthusiastic and exciting',
    urgent: 'urgent with a sense of scarcity',
    storytelling: 'storytelling with a personal touch',
  }

  const typeMap: Record<string, string> = {
    product: 'product showcase',
    promotional: 'promotional offer',
    engagement: 'engagement post to boost interaction',
    announcement: 'important announcement',
    sale: 'flash sale or discount offer',
  }

  const systemPrompt = `You are an expert Facebook marketing content creator for a Bangladeshi e-commerce business. You create engaging, high-converting Facebook posts that drive sales. Always use emojis, clear formatting, and a call to action. Write in Benglish (Bengali written in English letters) mixed with English as that's popular in Bangladesh. Keep the post concise but compelling. Include relevant hashtags at the end.`

  const userPrompt = `Create a Facebook post with the following details:
- Product: ${productName}
- Post Type: ${typeMap[postType] || 'product showcase'}
- Tone: ${toneMap[tone] || 'professional'}
- Target Audience: ${targetAudience || 'General Bangladeshi customers'}
${keyPoints ? `- Additional Key Points: ${keyPoints}` : ''}

The post should:
1. Have an attention-grabbing opening with emojis
2. Highlight key product features/benefits (use bullet points with ✅ or similar)
3. Include price or pricing info
4. Have a clear call to action (comment, inbox, call)
5. Use relevant hashtags
6. Be formatted for Facebook (short paragraphs, emojis, line breaks)`

  const completion = await zai.chat.completions.create({
    messages: [
      { role: 'assistant', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    thinking: { type: 'disabled' },
  })

  return completion.choices[0]?.message?.content || 'Failed to generate post content.'
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { generate, productId, pageId, title, content, postType, tone, targetAudience, keyPoints, status } = body

    let user = await db.user.findFirst({ where: { email: 'admin@socialsell.com' } })
    if (!user) {
      user = await db.user.create({ data: { email: 'admin@socialsell.com', name: 'Admin User' } })
    }

    if (generate) {
      // AI generation mode
      let productName = 'our product'
      if (productId) {
        const product = await db.product.findUnique({ where: { id: productId } })
        if (product) productName = product.name
      }

      const aiContent = await generatePostWithAI(
        productName,
        postType || 'product',
        tone || 'casual',
        targetAudience || '',
        keyPoints || ''
      )

      const post = await db.generatedPost.create({
        data: {
          userId: user.id,
          pageId,
          productId,
          title: title || `AI Generated: ${postType || 'product'} post`,
          content: aiContent,
          postType: postType || 'product',
          status: 'draft',
        },
      })

      return NextResponse.json(post, { status: 201 })
    } else {
      // Manual save mode
      if (!title || !content) {
        return NextResponse.json({ error: 'Title and content are required' }, { status: 400 })
      }

      const post = await db.generatedPost.create({
        data: {
          userId: user.id,
          pageId,
          productId,
          title,
          content,
          postType: postType || 'product',
          status: status || 'draft',
        },
      })

      return NextResponse.json(post, { status: 201 })
    }
  } catch (error) {
    console.error('Posts POST error:', error)
    return NextResponse.json({ error: 'Failed to create post' }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 })
    }

    const body = await request.json()
    const post = await db.generatedPost.update({
      where: { id },
      data: body,
    })
    return NextResponse.json(post)
  } catch (error) {
    console.error('Posts PATCH error:', error)
    return NextResponse.json({ error: 'Failed to update post' }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 })
    }

    await db.generatedPost.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Posts DELETE error:', error)
    return NextResponse.json({ error: 'Failed to delete post' }, { status: 500 })
  }
}
