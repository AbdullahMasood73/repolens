import { AuthForm } from "@/components/auth-form";
import { Logo } from "@/components/logo";
export default function SignUpPage() { return <main className="min-h-screen grid-bg"><div className="p-6"><Logo /></div><div className="flex justify-center px-5 pt-16"><AuthForm mode="sign-up" /></div></main>; }
