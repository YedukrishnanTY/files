"use client";

import React, { useEffect } from "react";
import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const { data: session } = useSession();
  const router = useRouter();

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState("");

  // ✅ Redirect if already logged in
  useEffect(() => {
    if (session) {
      router.push("/");
    }
  }, [session, router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    const res = await signIn("credentials", {
      redirect: false,
      email,
      password,
    });

    if (res?.error) {
      setError("Invalid email or password");
    } else {
      router.push("/"); // ✅ after login go root
    }
  };

  if (session) return null; // prevents flicker while redirecting

  return (
    <div className="flex items-center justify-center min-h-screen">
      <form
        onSubmit={handleLogin}
        className="flex flex-col gap-4 m-auto items-start p-8 py-12 w-80 sm:w-[352px] text-foreground rounded-lg shadow-xl border border-border bg-card"
      >
        <p className="text-2xl font-medium m-auto">
          <span className="text-primary">User</span> Login
        </p>

        {error && <p className="text-red-500 text-sm">{error}</p>}

        <div className="w-full">
          <p>Email</p>
          <input
            onChange={(e) => setEmail(e.target.value)}
            value={email}
            placeholder="type here"
            className="border border-border rounded w-full p-2 mt-1 outline-none focus:ring-2 focus:ring-primary bg-background text-foreground"
            type="email"
            required
          />
        </div>

        <div className="w-full">
          <p>Password</p>
          <input
            onChange={(e) => setPassword(e.target.value)}
            value={password}
            placeholder="type here"
            className="border border-border rounded w-full p-2 mt-1 outline-none focus:ring-2 focus:ring-primary bg-background text-foreground"
            type="password"
            required
          />
        </div>

        <p>
          Don’t have an account?{" "}
          <a href="/signup" className="text-primary cursor-pointer">
            click here
          </a>
        </p>

        <button
          type="submit"
          className="bg-primary hover:opacity-90 transition-all text-primary-foreground w-full py-2 rounded-md cursor-pointer"
        >
          Login
        </button>
      </form>
    </div>
  );
}
