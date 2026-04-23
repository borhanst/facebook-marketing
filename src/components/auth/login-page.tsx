"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { signIn } from "next-auth/react"
import { toast } from "sonner"
import {
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  Facebook,
  ArrowRight,
  Sparkles,
  ShoppingBag,
  TrendingUp,
  Zap,
  Loader2,
  CheckCircle2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Card, CardContent, CardHeader } from "@/components/ui/card"

const features = [
  {
    icon: ShoppingBag,
    title: "Smart Product Management",
    desc: "Organize and track your entire product catalog",
  },
  {
    icon: TrendingUp,
    title: "Revenue Analytics",
    desc: "Real-time insights into your business growth",
  },
  {
    icon: Zap,
    title: "AI-Powered Posts",
    desc: "Generate engaging content automatically",
  },
]

export function LoginPage() {
  const [isLogin, setIsLogin] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isFacebookLoading, setIsFacebookLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!isLogin && !formData.name.trim()) {
      newErrors.name = "Name is required"
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required"
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email"
    }

    if (!formData.password) {
      newErrors.password = "Password is required"
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters"
    }

    if (!isLogin && formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateForm()) return

    setIsLoading(true)

    try {
      if (isLogin) {
        const result = await signIn("credentials", {
          email: formData.email.toLowerCase(),
          password: formData.password,
          redirect: false,
        })

        if (result?.error) {
          toast.error(result.error)
        } else {
          toast.success("Welcome back! Redirecting...")
        }
      } else {
        // Register
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: formData.email.toLowerCase(),
            password: formData.password,
            name: formData.name,
          }),
        })

        const data = await res.json()

        if (res.ok) {
          toast.success("Account created! Signing you in...")
          // Auto sign in after registration
          await signIn("credentials", {
            email: formData.email.toLowerCase(),
            password: formData.password,
            redirect: false,
          })
        } else {
          toast.error(data.error || "Registration failed")
        }
      }
    } catch {
      toast.error("Something went wrong. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleFacebookLogin = async () => {
    setIsFacebookLoading(true)
    try {
      await signIn("facebook", { callbackUrl: "/" })
    } catch {
      toast.error("Facebook login is not configured yet. Please contact admin.")
    } finally {
      setIsFacebookLoading(false)
    }
  }

  const switchMode = () => {
    setIsLogin(!isLogin)
    setErrors({})
    setFormData({ name: "", email: "", password: "", confirmPassword: "" })
  }

  const inputClasses =
    "glass-input h-11 rounded-lg px-4 text-sm transition-all duration-200"

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated background orbs */}
      <div className="fixed inset-0 pointer-events-none">
        <motion.div
          className="absolute w-[500px] h-[500px] rounded-full opacity-20 blur-[120px]"
          style={{
            background:
              "radial-gradient(circle, oklch(0.65 0.18 165), transparent 70%)",
          }}
          animate={{
            x: [0, 80, -40, 0],
            y: [0, -60, 40, 0],
            scale: [1, 1.1, 0.95, 1],
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
          initial={{ top: "-10%", left: "-5%" }}
        />
        <motion.div
          className="absolute w-[400px] h-[400px] rounded-full opacity-15 blur-[100px]"
          style={{
            background:
              "radial-gradient(circle, oklch(0.55 0.15 195), transparent 70%)",
          }}
          animate={{
            x: [0, -60, 40, 0],
            y: [0, 80, -40, 0],
            scale: [1, 0.9, 1.05, 1],
          }}
          transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
          initial={{ bottom: "-10%", right: "-5%" }}
        />
        <motion.div
          className="absolute w-[300px] h-[300px] rounded-full opacity-10 blur-[80px]"
          style={{
            background:
              "radial-gradient(circle, oklch(0.6 0.12 150), transparent 70%)",
          }}
          animate={{
            x: [0, 50, -30, 0],
            y: [0, -40, 50, 0],
          }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
          initial={{ top: "40%", left: "50%" }}
        />
      </div>

      {/* Floating sparkle particles */}
      {[...Array(8)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1.5 h-1.5 rounded-full bg-emerald-400/30"
          animate={{
            y: [0, -30, -60],
            opacity: [0, 0.6, 0],
            scale: [0, 1, 0.5],
          }}
          transition={{
            duration: 3 + i * 0.5,
            repeat: Infinity,
            delay: i * 0.8,
            ease: "easeOut",
          }}
          initial={{
            left: `${15 + i * 10}%`,
            top: `${70 + Math.sin(i) * 15}%`,
          }}
        />
      ))}

      <div className="w-full max-w-5xl grid lg:grid-cols-2 gap-8 items-center relative z-10">
        {/* Left side - Branding & Features */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="hidden lg:block"
        >
          <div className="mb-8">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="flex items-center gap-3 mb-4"
            >
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/30">
                <ShoppingBag className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-3xl font-bold">
                <span className="text-gradient-emerald">SocialSell</span>
              </h1>
            </motion.div>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-lg text-muted-foreground leading-relaxed max-w-md"
            >
              AI-powered Facebook selling automation. Connect your pages, generate
              posts, manage orders, and grow your business — all in one place.
            </motion.p>
          </div>

          <div className="space-y-4">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.15 }}
                className="flex items-start gap-4 p-4 rounded-xl glass-card hover:scale-[1.02] transition-transform duration-300 cursor-default"
              >
                <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center flex-shrink-0">
                  <feature.icon className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm text-foreground">
                    {feature.title}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {feature.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Social proof */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="mt-8 flex items-center gap-3"
          >
            <div className="flex -space-x-2">
              {["AK", "RM", "SN", "TK"].map((initials, i) => (
                <div
                  key={i}
                  className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-[10px] font-bold text-white border-2 border-background"
                >
                  {initials}
                </div>
              ))}
            </div>
            <div>
              <p className="text-xs font-medium text-foreground">
                Trusted by 2,000+ sellers
              </p>
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Sparkles
                    key={i}
                    className="w-3 h-3 text-amber-400 fill-amber-400"
                  />
                ))}
                <span className="text-[10px] text-muted-foreground ml-1">
                  4.9/5 rating
                </span>
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* Right side - Auth Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <Card className="w-full max-w-md mx-auto glass-card border-animate overflow-hidden">
            {/* Card header gradient line */}
            <div className="h-1 bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-400" />

            <CardHeader className="pb-2 pt-6 px-6">
              <div className="flex items-center gap-2 mb-1 lg:hidden">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
                  <ShoppingBag className="w-4 h-4 text-white" />
                </div>
                <span className="font-bold text-gradient-emerald">
                  SocialSell
                </span>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={isLogin ? "login" : "register"}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  transition={{ duration: 0.2 }}
                >
                  <h2 className="text-xl font-bold">
                    {isLogin ? "Welcome back" : "Create account"}
                  </h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    {isLogin
                      ? "Sign in to your SocialSell dashboard"
                      : "Get started with SocialSell for free"}
                  </p>
                  {/* Demo credentials hint */}
                  {isLogin && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.4 }}
                      className="mt-3 p-2.5 rounded-lg bg-emerald-500/5 border border-emerald-500/15"
                    >
                      <p className="text-[11px] text-muted-foreground">
                        <span className="font-medium text-emerald-400">Demo:</span>{" "}
                        demo@socialsell.com / demo123
                      </p>
                    </motion.div>
                  )}
                </motion.div>
              </AnimatePresence>
            </CardHeader>

            <CardContent className="px-6 pb-6">
              {/* Facebook Login Button */}
              <Button
                variant="outline"
                className="w-full h-11 gap-3 rounded-lg bg-[#1877F2] hover:bg-[#1877F2]/90 text-white border-none hover:border-none transition-all duration-200 mb-4 btn-press"
                onClick={handleFacebookLogin}
                disabled={isFacebookLoading}
              >
                {isFacebookLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Facebook className="w-4 h-4" />
                )}
                Continue with Facebook
              </Button>

              {/* Divider */}
              <div className="relative my-4">
                <Separator />
                <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-card px-3 text-xs text-muted-foreground">
                  or continue with email
                </span>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                <AnimatePresence mode="wait">
                  {!isLogin && (
                    <motion.div
                      key="name-field"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Label
                        htmlFor="name"
                        className="text-xs font-medium text-muted-foreground mb-1.5 block"
                      >
                        Full Name
                      </Label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/50" />
                        <Input
                          id="name"
                          placeholder="John Doe"
                          className={`${inputClasses} pl-10`}
                          value={formData.name}
                          onChange={(e) =>
                            setFormData({ ...formData, name: e.target.value })
                          }
                          disabled={isLoading}
                        />
                      </div>
                      {errors.name && (
                        <p className="text-xs text-rose-400 mt-1">
                          {errors.name}
                        </p>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>

                <div>
                  <Label
                    htmlFor="email"
                    className="text-xs font-medium text-muted-foreground mb-1.5 block"
                  >
                    Email Address
                  </Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/50" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="you@example.com"
                      className={`${inputClasses} pl-10`}
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      disabled={isLoading}
                    />
                  </div>
                  {errors.email && (
                    <p className="text-xs text-rose-400 mt-1">{errors.email}</p>
                  )}
                </div>

                <div>
                  <Label
                    htmlFor="password"
                    className="text-xs font-medium text-muted-foreground mb-1.5 block"
                  >
                    Password
                  </Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/50" />
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      className={`${inputClasses} pl-10 pr-10`}
                      value={formData.password}
                      onChange={(e) =>
                        setFormData({ ...formData, password: e.target.value })
                      }
                      disabled={isLoading}
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground/50 hover:text-muted-foreground transition-colors"
                      onClick={() => setShowPassword(!showPassword)}
                      tabIndex={-1}
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="text-xs text-rose-400 mt-1">
                      {errors.password}
                    </p>
                  )}
                </div>

                <AnimatePresence mode="wait">
                  {!isLogin && (
                    <motion.div
                      key="confirm-password-field"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Label
                        htmlFor="confirmPassword"
                        className="text-xs font-medium text-muted-foreground mb-1.5 block"
                      >
                        Confirm Password
                      </Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/50" />
                        <Input
                          id="confirmPassword"
                          type={showPassword ? "text" : "password"}
                          placeholder="••••••••"
                          className={`${inputClasses} pl-10`}
                          value={formData.confirmPassword}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              confirmPassword: e.target.value,
                            })
                          }
                          disabled={isLoading}
                        />
                        {formData.confirmPassword &&
                          formData.password === formData.confirmPassword && (
                            <motion.div
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              className="absolute right-3 top-1/2 -translate-y-1/2"
                            >
                              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                            </motion.div>
                          )}
                      </div>
                      {errors.confirmPassword && (
                        <p className="text-xs text-rose-400 mt-1">
                          {errors.confirmPassword}
                        </p>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Forgot password (login only) */}
                {isLogin && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      className="text-xs text-emerald-400 hover:text-emerald-300 transition-colors"
                      onClick={() =>
                        toast.info("Password reset feature coming soon!", {
                          description:
                            "Please contact support if you need help.",
                        })
                      }
                    >
                      Forgot password?
                    </button>
                  </div>
                )}

                {/* Submit Button */}
                <Button
                  type="submit"
                  className="w-full h-11 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-medium transition-all duration-300 shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 btn-press btn-cta-shine"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{
                        duration: 1,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                    >
                      <Loader2 className="w-4 h-4" />
                    </motion.div>
                  ) : (
                    <>
                      {isLogin ? "Sign In" : "Create Account"}
                      <ArrowRight className="w-4 h-4 ml-1" />
                    </>
                  )}
                </Button>
              </form>

              {/* Switch mode */}
              <div className="mt-6 text-center">
                <p className="text-sm text-muted-foreground">
                  {isLogin
                    ? "Don't have an account?"
                    : "Already have an account?"}{" "}
                  <button
                    type="button"
                    onClick={switchMode}
                    className="text-emerald-400 hover:text-emerald-300 font-medium transition-colors"
                  >
                    {isLogin ? "Sign up" : "Sign in"}
                  </button>
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Terms */}
          <p className="text-center text-[10px] text-muted-foreground/60 mt-4 max-w-md mx-auto">
            By continuing, you agree to our{" "}
            <button className="underline hover:text-muted-foreground transition-colors">
              Terms of Service
            </button>{" "}
            and{" "}
            <button className="underline hover:text-muted-foreground transition-colors">
              Privacy Policy
            </button>
          </p>
        </motion.div>
      </div>
    </div>
  )
}
