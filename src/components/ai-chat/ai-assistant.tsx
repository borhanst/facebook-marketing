"use client"

import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport, type UIMessage } from "ai"
import { useState, useRef, useEffect, useCallback, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  MessageSquare,
  X,
  Send,
  Bot,
  User,
  Sparkles,
  Minimize2,
  Trash2,
  Loader2,
  Copy,
  Check,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

const QUICK_PROMPTS = [
  { label: "How to boost sales?", emoji: "📈" },
  { label: "Write a product post", emoji: "✍️" },
  { label: "Analyze my revenue", emoji: "📊" },
  { label: "Marketing tips", emoji: "💡" },
]

function getMessageText(message: UIMessage): string {
  return message.parts
    .filter((part) => part.type === "text")
    .map((part) => part.text)
    .join("")
}

function MessageBubble({
  message,
  isLatest,
}: {
  message: { id: string; role: string; content: string }
  isLatest: boolean
}) {
  const isUser = message.role === "user"
  const [copied, setCopied] = useState(false)

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(message.content)
    setCopied(true)
    toast.success("Copied to clipboard")
    setTimeout(() => setCopied(false), 2000)
  }, [message.content])

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={cn("flex gap-3 group", isUser && "flex-row-reverse")}
    >
      {/* Avatar */}
      <div
        className={cn(
          "w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-1",
          isUser
            ? "bg-gradient-to-br from-emerald-500 to-teal-600"
            : "bg-gradient-to-br from-violet-500 to-purple-600"
        )}
      >
        {isUser ? (
          <User className="w-4 h-4 text-white" />
        ) : (
          <Bot className="w-4 h-4 text-white" />
        )}
      </div>

      {/* Bubble */}
      <div
        className={cn(
          "relative max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
          isUser
            ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-tr-md"
            : "bg-card border border-border/50 rounded-tl-md"
        )}
      >
        <p className="whitespace-pre-wrap break-words">{message.content}</p>

        {/* Copy button (AI messages only) */}
        {!isUser && message.content && (
          <button
            onClick={handleCopy}
            className="absolute -bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-card border border-border/50 rounded-md p-1 shadow-sm hover:bg-muted/80"
          >
            {copied ? (
              <Check className="w-3 h-3 text-emerald-400" />
            ) : (
              <Copy className="w-3 h-3 text-muted-foreground" />
            )}
          </button>
        )}
      </div>
    </motion.div>
  )
}

function TypingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -5 }}
      className="flex gap-3 items-start"
    >
      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center flex-shrink-0">
        <Bot className="w-4 h-4 text-white" />
      </div>
      <div className="bg-card border border-border/50 rounded-2xl rounded-tl-md px-4 py-3">
        <div className="flex items-center gap-1.5">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="w-2 h-2 rounded-full bg-muted-foreground/40"
              animate={{ y: [0, -6, 0] }}
              transition={{
                duration: 0.6,
                repeat: Infinity,
                delay: i * 0.15,
                ease: "easeInOut",
              }}
            />
          ))}
        </div>
      </div>
    </motion.div>
  )
}

export function AIAssistant() {
  const [isOpen, setIsOpen] = useState(false)
  const [hasError, setHasError] = useState<string | null>(null)
  const [input, setInput] = useState("")
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  const transport = useMemo(
    () => new DefaultChatTransport({ api: "/api/ai/chat" }),
    []
  )

  const { messages, sendMessage, status, setMessages, stop } = useChat({
    transport,
    onError: (err) => {
      const msg =
        err.message?.includes("GROQ_API_KEY")
          ? "Groq API key not configured. Please add GROQ_API_KEY to your .env file."
          : "Something went wrong. Please try again."
      setHasError(msg)
    },
    onFinish: () => {
      setHasError(null)
      // Focus input after AI responds
      setTimeout(() => inputRef.current?.focus(), 100)
    },
  })

  const isLoading = status === "submitted" || status === "streaming"

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, isLoading])

  // Focus input when panel opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 300)
    }
  }, [isOpen])

  // Clear error when user starts typing
  const handleInputChangeWrapped = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (hasError) setHasError(null)
    setInput(e.target.value)
  }

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return
    sendMessage({ text: input })
    setInput("")
  }

  const handleQuickPrompt = (prompt: string) => {
    if (isLoading) return
    sendMessage({ text: prompt })
  }

  const handleClear = () => {
    setMessages([])
    setHasError(null)
    toast.success("Chat cleared")
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      onSubmit(e)
    }
  }

  return (
    <>
      {/* Floating Action Button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsOpen(true)}
            className="fixed bottom-24 right-6 z-50 w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/50 transition-shadow duration-300 flex items-center justify-center btn-press md:bottom-8"
            aria-label="Open AI Assistant"
          >
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
            >
              <MessageSquare className="w-6 h-6" />
            </motion.div>
            {/* Pulse ring */}
            <span className="absolute inset-0 rounded-2xl border-2 border-emerald-400/40 animate-ping" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed bottom-0 right-0 z-50 w-full h-full sm:bottom-6 sm:right-6 sm:w-[400px] sm:h-[600px] sm:max-h-[80vh] sm:rounded-2xl bg-background/95 backdrop-blur-xl border border-border/50 shadow-2xl shadow-black/20 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-border/50 bg-gradient-to-r from-emerald-600/10 via-transparent to-violet-500/10">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 via-teal-500 to-violet-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
                    <Sparkles className="w-5 h-5 text-white" />
                  </div>
                  <motion.div
                    className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-background"
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-foreground">
                  SocialSell AI
                </h3>
                  <p className="text-[11px] text-emerald-400 font-medium">
                    Powered by Groq · Online
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 rounded-lg hover:bg-muted/50"
                  onClick={handleClear}
                  title="Clear chat"
                >
                  <Trash2 className="w-4 h-4 text-muted-foreground" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 rounded-lg hover:bg-muted/50 sm:hidden"
                  onClick={() => setIsOpen(false)}
                >
                  <Minimize2 className="w-4 h-4 text-muted-foreground" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 rounded-lg hover:bg-muted/50 hidden sm:flex"
                  onClick={() => setIsOpen(false)}
                >
                  <X className="w-4 h-4 text-muted-foreground" />
                </Button>
              </div>
            </div>

            {/* Messages */}
            <div
              ref={scrollRef}
              className="flex-1 overflow-y-auto px-4 py-4 space-y-4 scroll-area-smooth"
            >
              {messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full gap-6 text-center">
                  {/* Empty state */}
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.1 }}
                    className="relative"
                  >
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-emerald-500/20 via-teal-500/10 to-violet-500/20 flex items-center justify-center">
                      <Sparkles className="w-10 h-10 text-emerald-400" />
                    </div>
                    <div className="absolute -inset-4 rounded-3xl bg-gradient-to-br from-emerald-500/5 to-violet-500/5 blur-xl" />
                  </motion.div>

                  <motion.div
                    initial={{ y: 10, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.2 }}
                  >
                    <h3 className="text-base font-semibold text-foreground">
                      Hey there! 👋
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1 max-w-[260px]">
                      I&apos;m your SocialSell AI assistant. Ask me anything about
                      selling on Facebook!
                    </p>
                  </motion.div>

                  {/* Quick prompts */}
                  <motion.div
                    initial={{ y: 10, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="grid grid-cols-2 gap-2 w-full max-w-[280px]"
                  >
                    {QUICK_PROMPTS.map((prompt) => (
                      <button
                        key={prompt.label}
                        onClick={() => handleQuickPrompt(prompt.label)}
                        className="flex items-center gap-2 p-2.5 rounded-xl bg-card border border-border/50 hover:border-emerald-500/30 hover:bg-emerald-500/5 transition-all duration-200 text-left group cursor-pointer"
                      >
                        <span className="text-base">{prompt.emoji}</span>
                        <span className="text-xs font-medium text-muted-foreground group-hover:text-foreground transition-colors">
                          {prompt.label}
                        </span>
                      </button>
                    ))}
                  </motion.div>
                </div>
              ) : (
                <>
                  {messages.map((msg, i) => (
                    <MessageBubble
                      key={msg.id}
                      message={{
                        id: msg.id,
                        role: msg.role,
                        content: getMessageText(msg),
                      }}
                      isLatest={i === messages.length - 1}
                    />
                  ))}
                  {isLoading && <TypingIndicator />}
                </>
              )}
            </div>

            {/* Error message */}
            <AnimatePresence>
              {hasError && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="px-4 py-2 bg-rose-500/10 border-t border-rose-500/20"
                >
                  <p className="text-xs text-rose-400">{hasError}</p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Input Area */}
            <form onSubmit={onSubmit} className="border-t border-border/50 p-3">
              <div className="flex items-end gap-2 bg-muted/30 rounded-xl border border-border/50 focus-within:border-emerald-500/30 focus-within:shadow-[0_0_0_2px_oklch(0.6_0.15_165/10%)] transition-all duration-200 px-3 py-2">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={handleInputChangeWrapped}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask SocialSell AI..."
                  rows={1}
                  className="flex-1 resize-none bg-transparent border-none outline-none text-sm text-foreground placeholder:text-muted-foreground/50 max-h-32 py-1"
                  style={{
                    height: "auto",
                    minHeight: "24px",
                  }}
                  onInput={(e) => {
                    const target = e.target as HTMLTextAreaElement
                    target.style.height = "auto"
                    target.style.height = Math.min(target.scrollHeight, 128) + "px"
                  }}
                />
                <div className="flex items-center gap-1">
                  {isLoading && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 rounded-lg hover:bg-muted/50"
                      onClick={stop}
                      title="Stop generating"
                    >
                      <div className="w-3 h-3 rounded-full bg-rose-500" />
                    </Button>
                  )}
                  <Button
                    type="submit"
                    size="icon"
                    disabled={!input.trim() || isLoading}
                    className="h-8 w-8 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-200 btn-press"
                  >
                    {isLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </div>
              <p className="text-[10px] text-muted-foreground/40 mt-1.5 text-center">
                Powered by Groq · Llama 3.3 70B
              </p>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
