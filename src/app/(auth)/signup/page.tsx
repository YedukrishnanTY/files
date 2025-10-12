"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { signIn, useSession } from "next-auth/react";

export default function SignupPage() {
  const { data: session } = useSession();
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  // ✅ Redirect if already logged in
  useEffect(() => {
    if (session) {
      router.push("/");
    }
  }, [session, router]);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Signup failed");
        return;
      }

      // ✅ Auto-login after signup
      const loginRes = await signIn("credentials", {
        redirect: false,
        email,
        password,
      });

      if (loginRes?.error) {
        setError("Signup successful but auto-login failed. Please log in manually.");
      } else {
        router.push("/"); // ✅ go root
      }
    } catch (err) {
      console.error(err);
      setError("Something went wrong");
    }
  };

  if (session) return null; // prevent flicker

  return (
    <div className="flex items-center justify-center min-h-screen">
      <form
        onSubmit={handleSignup}
        className="flex flex-col gap-4 m-auto items-start p-8 py-12 w-80 sm:w-[352px] text-foreground rounded-lg shadow-xl border border-border bg-card"
      >
        <p className="text-2xl font-medium m-auto">
          <span className="text-primary">User</span> Sign Up
        </p>

        {error && <p className="text-red-500 text-sm">{error}</p>}

        <div className="w-full">
          <p>Name</p>
          <input
            onChange={(e) => setName(e.target.value)}
            value={name}
            placeholder="type here"
            className="border border-border rounded w-full p-2 mt-1 outline-none focus:ring-2 focus:ring-primary bg-background text-foreground"
            type="text"
            required
          />
        </div>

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
          Already have an account?{" "}
          <a href="/login" className="text-primary cursor-pointer">
            click here
          </a>
        </p>

        <button
          type="submit"
          className="bg-primary hover:opacity-90 transition-all text-primary-foreground w-full py-2 rounded-md cursor-pointer"
        >
          Create Account
        </button>
      </form>
    </div>
  );
}
