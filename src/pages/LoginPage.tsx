import { useState, type FormEvent } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { Wrench } from "lucide-react";
import { toast } from "sonner";
import { auth } from "../lib/firebase";
import { Input } from "@/components/ui/input";

export const LoginPage = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await signInWithEmailAndPassword(auth, email.trim(), password);
            setPassword("");
            toast.success("Signed in to Prater Ops");
        } catch (error: any) {
            console.error("Login failed:", error);
            toast.error(error?.message || "Invalid email or password");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-stone-950 text-stone-100 flex items-center justify-center px-6 relative overflow-hidden">
            <div className="absolute top-[-15%] left-[20%] w-[45%] h-[45%] rounded-full bg-emerald-500/10 blur-[130px] pointer-events-none" />

            <div className="w-full max-w-md dark-liquid-glass rounded-2xl p-8 border border-white/10 shadow-2xl space-y-6 relative z-10">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-400/30 flex items-center justify-center">
                        <Wrench className="w-5 h-5 text-emerald-400" />
                    </div>
                    <div>
                        <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-emerald-400">
                            Operations Access
                        </p>
                        <h1 className="text-xl font-bold tracking-tight text-white">
                            Prater <span className="text-emerald-400 font-semibold">Plumbing LLC</span>
                        </h1>
                    </div>
                </div>

                <p className="text-xs font-mono text-stone-400 leading-relaxed">
                    Sign in with your Firebase Auth credentials to access real-time
                    Firestore inventory, procurement, and the Company Agent.
                </p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-1.5">
                        <label className="block text-xs font-mono uppercase tracking-wider text-stone-400">
                            Email
                        </label>
                        <Input
                            type="email"
                            required
                            autoComplete="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="dispatch@praterplumbing.com"
                            className="h-11 bg-stone-950/80 border-white/10 text-sm text-white placeholder:text-stone-600 focus-visible:border-emerald-400/50"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label className="block text-xs font-mono uppercase tracking-wider text-stone-400">
                            Password
                        </label>
                        <Input
                            type="password"
                            required
                            autoComplete="current-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter password"
                            className="h-11 bg-stone-950/80 border-white/10 text-sm text-white placeholder:text-stone-600 focus-visible:border-emerald-400/50"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full py-3 rounded-xl text-xs font-bold uppercase tracking-wider bg-emerald-600 hover:bg-emerald-500 text-white disabled:opacity-40 transition-all"
                    >
                        {isSubmitting ? "Signing In..." : "Sign In to Dashboard"}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default LoginPage;