// Seeds a demo tenant so the app is usable right after `prisma migrate`.
// Run with: npm run db:seed
import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

const db = new PrismaClient()

const DEMO_EMAIL = "demo@socialsell.com"
const DEMO_PASSWORD = process.env.SEED_DEMO_PASSWORD || "demo12345"
const ADMIN_EMAIL = "owner@socialsell.com"
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || "admin12345"

async function seedDemo() {
  const existing = await db.user.findUnique({ where: { email: DEMO_EMAIL } })
  if (existing) {
    console.log(`Demo user ${DEMO_EMAIL} already exists, skipping.`)
    return
  }

  const password = await bcrypt.hash(DEMO_PASSWORD, 12)

  const user = await db.user.create({
    data: { email: DEMO_EMAIL, name: "Demo Seller", password, provider: "credentials" },
  })

  const [fashionPage, gadgetPage] = await Promise.all([
    db.fbPage.create({
      data: {
        userId: user.id,
        pageId: "demo-page-1",
        pageName: "My Fashion Store",
        accessToken: "demo-token-1",
        category: "E-commerce",
        fanCount: 15200,
      },
    }),
    db.fbPage.create({
      data: {
        userId: user.id,
        pageId: "demo-page-2",
        pageName: "Tech Gadgets BD",
        accessToken: "demo-token-2",
        category: "E-commerce",
        fanCount: 8500,
      },
    }),
  ])

  const products = await Promise.all([
    db.product.create({ data: { userId: user.id, name: "Premium Cotton T-Shirt", description: "High quality cotton t-shirt available in multiple colors", price: 599, category: "Clothing", stockQuantity: 150 } }),
    db.product.create({ data: { userId: user.id, name: "Wireless Earbuds Pro", description: "Bluetooth 5.3 wireless earbuds with noise cancellation", price: 1250, category: "Electronics", stockQuantity: 75 } }),
    db.product.create({ data: { userId: user.id, name: "Organic Face Wash", description: "Natural ingredients face wash for all skin types", price: 350, category: "Beauty", stockQuantity: 200 } }),
    db.product.create({ data: { userId: user.id, name: "Leather Wallet", description: "Genuine leather wallet with RFID protection", price: 899, category: "Accessories", stockQuantity: 50 } }),
    db.product.create({ data: { userId: user.id, name: "Smart Watch X1", description: "Fitness tracking smart watch with heart rate monitor", price: 2499, category: "Electronics", stockQuantity: 30 } }),
  ])

  const [tshirtPost, earbudsPost] = await Promise.all([
    db.generatedPost.create({
      data: {
        userId: user.id,
        pageId: fashionPage.id,
        productId: products[0].id,
        title: "New Arrival: Premium Cotton T-Shirts! 🎽",
        content: "🔥 **JUST ARRIVED!** Premium Cotton T-Shirts\n\n✅ 100% Premium Cotton\n✅ Multiple Colors Available\n✅ Comfortable & Durable\n\n💰 Price: Only 599 BDT!\n\n📦 Order Now via Comment or Inbox!",
        postType: "product",
        status: "published",
        likesCount: 245,
        commentsCount: 38,
        sharesCount: 12,
        publishedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      },
    }),
    db.generatedPost.create({
      data: {
        userId: user.id,
        pageId: gadgetPage.id,
        productId: products[1].id,
        title: "Special Offer: Wireless Earbuds Pro 🔊",
        content: "🎉 **MEGA SALE** - Wireless Earbuds Pro\n\n🎵 Bluetooth 5.3\n🎵 Active Noise Cancellation\n🎵 24hr Battery Life\n\n❌ Old Price: 1800 BDT\n✅ **Sale Price: 1250 BDT!**",
        postType: "promotional",
        status: "published",
        likesCount: 412,
        commentsCount: 67,
        sharesCount: 28,
        publishedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      },
    }),
  ])

  const comments = await Promise.all([
    db.fbComment.create({ data: { postId: tshirtPost.id, pageId: fashionPage.id, commentId: "c1", authorName: "Rahim Ahmed", authorId: "u1", content: "I want to order 2 pieces, white color", isAutoReplied: true, autoReplyText: "Thank you for your interest! Please provide your delivery address and phone number. 🛍️", sentiment: "positive", isOrder: true } }),
    db.fbComment.create({ data: { postId: tshirtPost.id, pageId: fashionPage.id, commentId: "c2", authorName: "Fatima Begum", authorId: "u2", content: "Price ki thik ache? Original cotton na?", sentiment: "neutral" } }),
    db.fbComment.create({ data: { postId: earbudsPost.id, pageId: gadgetPage.id, commentId: "c3", authorName: "Karim Hossain", authorId: "u3", content: "Black color ace ki? Size M", isAutoReplied: true, autoReplyText: "Yes, Black color and Size M are both available!", sentiment: "positive", isOrder: true } }),
    db.fbComment.create({ data: { postId: earbudsPost.id, pageId: gadgetPage.id, commentId: "c4", authorName: "Nusrat Jahan", authorId: "u4", content: "Eta ki original? Warranty ace?", sentiment: "neutral" } }),
  ])

  const orders = await Promise.all([
    db.order.create({ data: { userId: user.id, productId: products[0].id, commentId: comments[0].id, customerName: "Rahim Ahmed", customerPhone: "01712345678", customerAddress: "House 12, Road 5, Dhanmondi, Dhaka", quantity: 2, totalPrice: 1198, status: "delivered", paymentStatus: "confirmed", paymentMethod: "bKash" } }),
    db.order.create({ data: { userId: user.id, productId: products[0].id, commentId: comments[2].id, customerName: "Karim Hossain", customerPhone: "01898765432", customerAddress: "Flat 3B, Building 7, Gulshan, Dhaka", quantity: 1, totalPrice: 599, status: "shipped", paymentStatus: "paid", paymentMethod: "Nagad" } }),
    db.order.create({ data: { userId: user.id, productId: products[1].id, customerName: "Tanvir Islam", customerPhone: "01611223344", customerAddress: "Village Char, PO Bagerhat, Khulna", quantity: 3, totalPrice: 3750, status: "processing", paymentStatus: "pending", paymentMethod: "Cash on Delivery" } }),
    db.order.create({ data: { userId: user.id, productId: products[4].id, customerName: "Sakib Hasan", customerPhone: "01566778899", customerAddress: "House 45, Sector 7, Uttara, Dhaka", quantity: 1, totalPrice: 2499, status: "confirmed", paymentStatus: "paid", paymentMethod: "bKash" } }),
  ])

  await Promise.all([
    db.revenue.create({ data: { userId: user.id, orderId: orders[0].id, amount: 1198, source: "bKash", method: "bKash Payment", note: "Payment for T-shirt order", confirmedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) } }),
    db.revenue.create({ data: { userId: user.id, orderId: orders[1].id, amount: 599, source: "Nagad", method: "Nagad Payment", note: "Payment received via Nagad", confirmedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) } }),
    db.revenue.create({ data: { userId: user.id, orderId: orders[3].id, amount: 2499, source: "bKash", method: "bKash Payment", note: "Smart Watch payment", confirmedAt: new Date() } }),
  ])

  await db.marketingPlan.create({
    data: {
      userId: user.id,
      title: "Winter Collection Launch Campaign",
      objective: "Launch winter collection and achieve 500 orders in the first month",
      content: "# Winter Collection Launch Campaign 🧥\n\n## Week 1: Awareness\n- 2 posts per day\n- Teaser posts with countdown\n\n## Week 2: Engagement\n- Facebook Live session\n- Comment-to-win giveaway\n\n## Week 3: Conversion\n- Flash sale announcements\n- Limited time bundle offers\n\n## KPIs\n- Target: 500 orders\n- Target Revenue: 150,000 BDT",
      targetAudience: "Men and women aged 18-35 in Bangladesh",
      budget: "5000 BDT",
      duration: "4 Weeks",
      status: "active",
    },
  })

  await db.appSettings.createMany({
    data: [
      { userId: user.id, key: "businessName", value: "My Fashion Store" },
      { userId: user.id, key: "businessPhone", value: "01712345678" },
      { userId: user.id, key: "businessAddress", value: "Dhanmondi, Dhaka" },
      { userId: user.id, key: "currency", value: "BDT" },
    ],
  })

  console.log("Seeded demo tenant.")
  console.log(`  email:    ${DEMO_EMAIL}`)
  console.log(`  password: ${DEMO_PASSWORD}`)
}

async function seedAdmin() {
  const existing = await db.user.findUnique({ where: { email: ADMIN_EMAIL } })
  if (existing) {
    if (existing.role !== "admin") {
      await db.user.update({ where: { id: existing.id }, data: { role: "admin" } })
      console.log(`Promoted ${ADMIN_EMAIL} to admin.`)
    } else {
      console.log(`Admin user ${ADMIN_EMAIL} already exists.`)
    }
    return
  }

  await db.user.create({
    data: {
      email: ADMIN_EMAIL,
      name: "Platform Owner",
      password: await bcrypt.hash(ADMIN_PASSWORD, 12),
      provider: "credentials",
      role: "admin",
    },
  })
  console.log("Seeded platform owner.")
  console.log(`  email:    ${ADMIN_EMAIL}`)
  console.log(`  password: ${ADMIN_PASSWORD}`)
}

async function main() {
  await seedDemo()
  await seedAdmin()
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(async () => {
    await db.$disconnect()
  })
