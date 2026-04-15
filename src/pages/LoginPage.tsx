import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "@/stores/authStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff, ShoppingBag, Sparkles } from "lucide-react";
import loginHero from "@/assets/login-hero.jpg";

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    await new Promise(r => setTimeout(r, 300));
    const result = login(username, password);
    if (result.success) {
      navigate("/pos");
    } else {
      setError(result.error || "Login failed");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex">
      {/* Left — hero image */}
      <div className="hidden lg:flex lg:w-3/5 relative overflow-hidden">
        <img src={loginHero} alt="Cosmetics retail" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-background/20 to-background" />
        <div className="absolute bottom-10 left-10 right-16">
          <p className="font-display text-4xl font-bold text-white leading-tight drop-shadow-lg">
            Where Beauty Meets<br />
            <span className="text-brand-400">Smart Retail</span>
          </p>
          <p className="mt-3 text-white/80 text-lg">
            Professional POS system built for cosmetics retail excellence.
          </p>
        </div>
      </div>

      {/* Right — login form */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 lg:px-12 bg-background">
        {/* Logo */}
        <div className="w-full max-w-md">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-11 h-11 brand-gradient rounded-xl flex items-center justify-center shadow-lg shadow-brand-500/30">
              <ShoppingBag className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground tracking-tight">GlowPOS</h1>
              <p className="text-xs text-muted-foreground">Cosmetics Retail Management</p>
            </div>
          </div>

          {/* Form */}
          <div className="glass-card p-8">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-foreground">Welcome back</h2>
              <p className="text-muted-foreground mt-1 text-sm">Sign in to your account to continue</p>
            </div>

            {error && (
              <div className="mb-4 px-4 py-3 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="username" className="text-sm font-medium">Username</Label>
                <Input
                  id="username"
                  type="text"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="Enter your username"
                  required
                  autoFocus
                  className="h-11 bg-secondary border-border/60 focus:border-primary"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm font-medium">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPass ? "text" : "password"}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    className="h-11 bg-secondary border-border/60 focus:border-primary pr-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full h-11 brand-gradient text-white font-semibold shadow-lg shadow-brand-500/30 hover:shadow-brand-500/50 transition-all"
              >
                {loading ? "Signing in..." : "Sign In"}
              </Button>
            </form>

            {/* Demo credentials */}
            <div className="mt-6 p-4 rounded-lg bg-secondary/60 border border-border/40">
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-3.5 h-3.5 text-primary" />
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Demo Credentials</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => { setUsername("admin"); setPassword("admin123"); }}
                  className="text-left p-3 rounded-lg bg-background/60 border border-border/40 hover:border-primary/40 transition-colors"
                >
                  <p className="text-xs font-semibold text-foreground">Admin</p>
                  <p className="text-xs text-muted-foreground mt-0.5">admin / admin123</p>
                </button>
                <button
                  type="button"
                  onClick={() => { setUsername("cashier1"); setPassword("cashier123"); }}
                  className="text-left p-3 rounded-lg bg-background/60 border border-border/40 hover:border-primary/40 transition-colors"
                >
                  <p className="text-xs font-semibold text-foreground">Cashier</p>
                  <p className="text-xs text-muted-foreground mt-0.5">cashier1 / cashier123</p>
                </button>
              </div>
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-muted-foreground">
            GlowPOS v1.0 — Offline-first retail management
          </p>
        </div>
      </div>
    </div>
  );
}
