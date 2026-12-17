import { NextResponse } from "next/server"
import { Prisma } from "@prisma/client"
import type { z } from "zod"

export function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
}

export function forbidden() {
  return NextResponse.json({ error: "Forbidden" }, { status: 403 })
}

export function notFound(entity = "Resource") {
  return NextResponse.json({ error: `${entity} not found` }, { status: 404 })
}

export function badRequest(message: string, issues?: unknown) {
  return NextResponse.json(
    issues === undefined ? { error: message } : { error: message, issues },
    { status: 400 }
  )
}

export function serverError(context: string, error: unknown) {
  console.error(`${context} error:`, error)
  return NextResponse.json({ error: "Something went wrong" }, { status: 500 })
}

/** True for Prisma's "record to update/delete does not exist" (P2025). */
export function isNotFoundError(error: unknown) {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2025"
  )
}

type ParseResult<T> =
  | { success: true; data: T }
  | { success: false; response: NextResponse }

/** Safe-parse an untrusted request body against a zod schema. */
export function parseWith<S extends z.ZodType>(
  schema: S,
  body: unknown
): ParseResult<z.infer<S>> {
  const result = schema.safeParse(body)
  if (!result.success) {
    return {
      success: false,
      response: badRequest("Invalid request body", result.error.issues),
    }
  }
  return { success: true, data: result.data }
}
