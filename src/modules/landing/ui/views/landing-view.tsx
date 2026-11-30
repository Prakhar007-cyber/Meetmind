"use client";

import Link from "next/link";
import Image from "next/image";
import {
    ArrowRightIcon,
    ArrowUpRightIcon,
    BotIcon,
    CheckIcon,
    FileDownIcon,
    MessageSquareTextIcon,
    MicIcon,
    SearchIcon,
    SparklesIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { BorderBeam } from "@/components/ui/border-beam";
import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { FadeIn, Pressable, Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { MAX_FREE_AGENTS, MAX_FREE_MEETINGS } from "@/modules/premium/constants";

// Static waveform heights for the "live voice" illustrations (no animation).
const WAVE = [6, 14, 22, 12, 28, 18, 34, 20, 10, 26, 16, 30, 12, 22, 8, 18, 26, 14, 6];

const Waveform = ({ className }: { className?: string }) => (
    <div className={cn("flex items-center gap-[3px]", className)} aria-hidden>
        {WAVE.map((height, index) => (
            <span key={index} className="w-[3px] rounded-full bg-current" style={{ height }} />
        ))}
    </div>
);

const SectionLabel = ({ index, children }: { index: string; children: React.ReactNode }) => (
    <span className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
        {index} <span className="mx-1 text-border">/</span> {children}
    </span>
);

const DotGrid = ({ className }: { className?: string }) => (
    <div
        aria-hidden
        className={cn(
            "pointer-events-none absolute inset-0 bg-[radial-gradient(circle,var(--color-border)_1px,transparent_1px)] [background-size:22px_22px]",
            className
        )}
    />
);

const transcript = [
    { who: "Tutor", time: "00:42", text: "Let's start with quadratic equations." },
    { who: "You", time: "00:51", text: "Can you explain the discriminant again?" },
    { who: "Tutor", time: "01:05", text: "Sure. It's b² − 4ac, and it tells you…" },
];

export const LandingView = () => {
    return (
        <div className="min-h-svh overflow-x-clip bg-background">
            {/* Floating pill nav */}
            <header className="sticky top-0 z-40 px-4 pt-4">
                <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between gap-3 rounded-full border bg-background/75 pl-2 pr-2 shadow-sm backdrop-blur-md supports-[backdrop-filter]:bg-background/60">
                    <Link href="/" className="flex items-center gap-2.5 pl-1">
                        <span className="flex size-9 items-center justify-center rounded-full bg-sidebar">
                            <Image src="/logo.svg" alt="MeetMind" width={22} height={22} />
                        </span>
                        <span className="text-base font-semibold tracking-tight">Meet.Mind</span>
                    </Link>
                    <nav className="hidden items-center text-sm text-muted-foreground md:flex">
                        {[["#features", "Features"], ["#how-it-works", "How it works"], ["#pricing", "Pricing"]].map(([href, label]) => (
                            <a key={href} href={href} className="rounded-full px-4 py-2 transition-colors hover:bg-muted hover:text-foreground">
                                {label}
                            </a>
                        ))}
                    </nav>
                    <div className="flex items-center gap-1">
                        <Button variant="ghost" asChild className="rounded-full">
                            <Link href="/sign-in">Sign in</Link>
                        </Button>
                        <Button asChild className="rounded-full transition-transform active:scale-95">
                            <Link href="/sign-up">Get started</Link>
                        </Button>
                    </div>
                </div>
            </header>

            <main>
                {/* Hero */}
                <section className="relative -mt-18 pt-18">
                    <DotGrid className="[mask-image:radial-gradient(ellipse_70%_60%_at_50%_30%,black,transparent)]" />
                    <div className="relative mx-auto flex w-full max-w-6xl flex-col items-center px-4 pt-20 pb-16 text-center md:px-8 md:pt-28">
                        <Stagger className="flex flex-col items-center gap-y-7">
                            <StaggerItem>
                                <span className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-xs">
                                    <MicIcon className="size-3.5" />
                                    Your AI agent joins the call and talks back
                                </span>
                            </StaggerItem>
                            <StaggerItem>
                                <h1 className="max-w-4xl text-5xl font-semibold leading-[1.02] tracking-tight text-balance sm:text-6xl lg:text-7xl">
                                    Meetings that{" "}
                                    <span className="font-display text-[1.12em] font-normal italic tracking-normal">remember</span>{" "}
                                    everything you said.
                                </h1>
                            </StaggerItem>
                            <StaggerItem>
                                <p className="max-w-2xl text-base text-muted-foreground sm:text-lg">
                                    Create an AI agent, start a video call and just talk. When you hang up, the summary,
                                    transcript, recording and action items are already waiting for you.
                                </p>
                            </StaggerItem>
                            <StaggerItem className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
                                <Button size="lg" asChild className="h-12 rounded-full px-6 transition-transform active:scale-95">
                                    <Link href="/sign-up">
                                        Start for free
                                        <ArrowRightIcon />
                                    </Link>
                                </Button>
                                <Button size="lg" variant="outline" asChild className="h-12 rounded-full px-6">
                                    <a href="#how-it-works">How it works</a>
                                </Button>
                            </StaggerItem>
                            <StaggerItem>
                                <p className="font-mono text-xs text-muted-foreground">
                                    Free: {MAX_FREE_AGENTS} agent · {MAX_FREE_MEETINGS} meetings · no card
                                </p>
                            </StaggerItem>
                        </Stagger>

                        {/* Product window (illustrative UI, not live data) */}
                        <FadeIn delay={0.25} className="relative mt-16 w-full max-w-5xl">
                            <div className="relative overflow-hidden rounded-2xl border bg-card text-left shadow-2xl shadow-zinc-900/10">
                                <BorderBeam size={220} duration={12} colorFrom="#d4d4d8" colorTo="#52525b" />
                                <div className="flex items-center gap-3 border-b bg-muted/60 px-4 py-3">
                                    <div className="flex gap-1.5">
                                        <span className="size-3 rounded-full bg-zinc-300" />
                                        <span className="size-3 rounded-full bg-zinc-300" />
                                        <span className="size-3 rounded-full bg-zinc-300" />
                                    </div>
                                    <span className="mx-auto truncate rounded-md border bg-background px-3 py-1 font-mono text-[11px] text-muted-foreground">
                                        meetmind.app/meetings/algebra-session
                                    </span>
                                </div>
                                <div className="grid grid-cols-1 gap-4 p-4 md:grid-cols-5 md:p-5">
                                    <div className="flex flex-col gap-3 md:col-span-3">
                                        <div className="relative flex aspect-video flex-col items-center justify-center gap-4 overflow-hidden rounded-xl bg-sidebar text-sidebar-foreground">
                                            <span className="flex size-16 items-center justify-center rounded-full bg-sidebar-accent ring-8 ring-white/5">
                                                <BotIcon className="size-8" />
                                            </span>
                                            <Waveform className="h-9 text-sidebar-foreground/70" />
                                            <span className="absolute bottom-3 left-3 rounded-md bg-black/40 px-2 py-1 text-[11px] text-white">
                                                Algebra Tutor · speaking
                                            </span>
                                            <span className="absolute right-3 bottom-3 flex aspect-video w-24 items-center justify-center rounded-md border border-white/10 bg-zinc-700 text-xs font-medium text-white sm:w-32">
                                                You
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex flex-col gap-3 md:col-span-2">
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm font-semibold">Live transcript</span>
                                            <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                                                <span className="size-1.5 rounded-full bg-red-500" /> REC
                                            </span>
                                        </div>
                                        {transcript.map((line) => (
                                            <div key={line.time} className="flex gap-2.5 rounded-lg border bg-background p-2.5">
                                                <span className={cn(
                                                    "flex size-6 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold",
                                                    line.who === "You" ? "bg-zinc-200 text-zinc-700" : "bg-sidebar text-sidebar-foreground"
                                                )}>
                                                    {line.who === "You" ? "Y" : <BotIcon className="size-3.5" />}
                                                </span>
                                                <div className="min-w-0 text-xs">
                                                    <span className="font-medium">{line.who}</span>
                                                    <span className="ml-1.5 font-mono text-muted-foreground">{line.time}</span>
                                                    <p className="mt-0.5 text-muted-foreground">{line.text}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                            {/* Floating result chips */}
                            <div className="absolute -left-6 top-1/3 hidden items-center gap-2 rounded-xl border bg-card px-3 py-2 text-sm shadow-lg lg:flex">
                                <SparklesIcon className="size-4" /> Summary ready
                            </div>
                            <div className="absolute -right-6 bottom-12 hidden items-center gap-2 rounded-xl border bg-card px-3 py-2 text-sm shadow-lg lg:flex">
                                <CheckIcon className="size-4" /> 3 action items
                            </div>
                        </FadeIn>
                    </div>
                </section>

                {/* Use cases */}
                <section className="border-y bg-card">
                    <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-center gap-x-8 gap-y-3 px-4 py-6 text-sm text-muted-foreground md:px-8">
                        <span className="font-mono text-xs uppercase tracking-[0.2em]">Built for</span>
                        {["Tutoring sessions", "Mock interviews", "Language practice", "Coaching calls", "Study groups"].map((useCase) => (
                            <span key={useCase} className="font-display text-xl italic text-foreground/80">{useCase}</span>
                        ))}
                    </div>
                </section>

                {/* Features: bento grid */}
                <section id="features" className="scroll-mt-24">
                    <ScrollReveal className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-4 py-24 md:px-8">
                        <div data-reveal className="flex max-w-2xl flex-col gap-4">
                            <SectionLabel index="01">Features</SectionLabel>
                            <h2 className="text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
                                Everything a meeting leaves behind,{" "}
                                <span className="font-display font-normal italic">handled.</span>
                            </h2>
                        </div>

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                            {/* Live voice (wide) */}
                            <div data-reveal className="md:col-span-2">
                                <Pressable className="h-full">
                                    <div className="relative flex h-full min-h-72 flex-col justify-between overflow-hidden rounded-2xl bg-sidebar p-7 text-sidebar-foreground">
                                        <div className="flex flex-col gap-2">
                                            <MicIcon className="size-5" />
                                            <h3 className="text-xl font-semibold text-white">Talk to your agent, live</h3>
                                            <p className="max-w-md text-sm text-sidebar-foreground/70">
                                                It joins the video call as a participant, listens and answers out loud in real time.
                                            </p>
                                        </div>
                                        <Waveform className="mt-8 h-10 text-sidebar-foreground/60" />
                                    </div>
                                </Pressable>
                            </div>

                            {/* Custom agents */}
                            <div data-reveal>
                                <Pressable className="h-full">
                                    <div className="surface-interactive flex h-full flex-col gap-5 p-7">
                                        <div className="flex flex-col gap-2">
                                            <BotIcon className="size-5" />
                                            <h3 className="text-xl font-semibold">Agents with a personality</h3>
                                            <p className="text-sm text-muted-foreground">Write instructions in plain words.</p>
                                        </div>
                                        <div className="mt-auto flex flex-col gap-2">
                                            {["Maths tutor", "Interviewer", "Spanish coach"].map((agent, index) => (
                                                <span key={agent} className={cn("flex items-center gap-2.5 rounded-lg border bg-background px-3 py-2 text-sm", index === 1 && "ml-4", index === 2 && "ml-8")}>
                                                    <span className="size-2 rounded-full bg-zinc-400" />
                                                    {agent}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </Pressable>
                            </div>

                            {/* Summary */}
                            <div data-reveal>
                                <Pressable className="h-full">
                                    <div className="surface-interactive flex h-full flex-col gap-5 p-7">
                                        <div className="flex flex-col gap-2">
                                            <SparklesIcon className="size-5" />
                                            <h3 className="text-xl font-semibold">Instant summaries</h3>
                                            <p className="text-sm text-muted-foreground">An overview plus timestamped notes.</p>
                                        </div>
                                        <div className="mt-auto flex flex-col gap-2 rounded-lg border bg-background p-4">
                                            <span className="font-mono text-xs text-muted-foreground">### Overview</span>
                                            <span className="h-1.5 w-full rounded-full bg-muted" />
                                            <span className="h-1.5 w-4/5 rounded-full bg-muted" />
                                            <span className="mt-1 font-mono text-xs text-muted-foreground">### Notes · 00:11 – 00:46</span>
                                            <span className="h-1.5 w-3/5 rounded-full bg-muted" />
                                        </div>
                                    </div>
                                </Pressable>
                            </div>

                            {/* Transcript search */}
                            <div data-reveal>
                                <Pressable className="h-full">
                                    <div className="surface-interactive flex h-full flex-col gap-5 p-7">
                                        <div className="flex flex-col gap-2">
                                            <SearchIcon className="size-5" />
                                            <h3 className="text-xl font-semibold">Searchable transcripts</h3>
                                            <p className="text-sm text-muted-foreground">Every word, every speaker.</p>
                                        </div>
                                        <div className="mt-auto flex flex-col gap-2 text-sm">
                                            <span className="flex items-center gap-2 rounded-lg border bg-background px-3 py-2 text-muted-foreground">
                                                <SearchIcon className="size-3.5" /> discriminant
                                            </span>
                                            <p className="text-muted-foreground">
                                                “It&apos;s b² − 4ac, the <mark className="rounded bg-zinc-200 px-1 text-foreground">discriminant</mark> tells you…”
                                            </p>
                                        </div>
                                    </div>
                                </Pressable>
                            </div>

                            {/* Ask AI */}
                            <div data-reveal>
                                <Pressable className="h-full">
                                    <div className="surface-interactive flex h-full flex-col gap-5 p-7">
                                        <div className="flex flex-col gap-2">
                                            <MessageSquareTextIcon className="size-5" />
                                            <h3 className="text-xl font-semibold">Ask AI afterwards</h3>
                                            <p className="text-sm text-muted-foreground">Chat with the agent about the meeting.</p>
                                        </div>
                                        <div className="mt-auto flex flex-col gap-2 text-xs">
                                            <span className="self-end rounded-2xl rounded-br-sm bg-primary px-3 py-2 text-primary-foreground">What should I practise?</span>
                                            <span className="self-start rounded-2xl rounded-bl-sm border bg-background px-3 py-2">Problems 4–10 in chapter 3.</span>
                                        </div>
                                    </div>
                                </Pressable>
                            </div>

                            {/* Action items + export (wide) */}
                            <div data-reveal className="md:col-span-3">
                                <Pressable className="h-full">
                                    <div className="surface-interactive grid h-full grid-cols-1 gap-6 p-7 md:grid-cols-2 md:items-center">
                                        <div className="flex flex-col gap-2">
                                            <FileDownIcon className="size-5" />
                                            <h3 className="text-xl font-semibold">Action items, then export</h3>
                                            <p className="max-w-md text-sm text-muted-foreground">
                                                Follow-up tasks are pulled out of the conversation for you to tick off, and any meeting downloads as a Markdown file.
                                            </p>
                                        </div>
                                        <div className="flex flex-col gap-2">
                                            {[
                                                { text: "Solve exercises 4 to 10 in chapter 3", done: true },
                                                { text: "Send notes on quadratic equations", done: false },
                                                { text: "Review the formula sheet before Friday", done: false },
                                            ].map((item) => (
                                                <span key={item.text} className="flex items-center gap-3 rounded-lg border bg-background px-3 py-2.5 text-sm">
                                                    <span className={cn("flex size-4 shrink-0 items-center justify-center rounded border", item.done && "border-primary bg-primary text-primary-foreground")}>
                                                        {item.done && <CheckIcon className="size-3" />}
                                                    </span>
                                                    <span className={cn("truncate", item.done && "text-muted-foreground line-through")}>{item.text}</span>
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </Pressable>
                            </div>
                        </div>
                    </ScrollReveal>
                </section>

                {/* How it works: dark band */}
                <section id="how-it-works" className="scroll-mt-24 bg-sidebar text-sidebar-foreground">
                    <ScrollReveal className="mx-auto flex w-full max-w-6xl flex-col gap-14 px-4 py-24 md:px-8">
                        <div data-reveal className="flex max-w-2xl flex-col gap-4">
                            <span className="font-mono text-xs uppercase tracking-[0.2em] text-sidebar-foreground/60">
                                02 <span className="mx-1 text-sidebar-foreground/30">/</span> How it works
                            </span>
                            <h2 className="text-4xl font-semibold leading-tight tracking-tight text-white sm:text-5xl">
                                Three steps. <span className="font-display font-normal italic">Zero note-taking.</span>
                            </h2>
                        </div>
                        <ol className="grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-8">
                            {[
                                { title: "Create an agent", text: "Give it a name and describe how it should behave." },
                                { title: "Start a meeting", text: "Join the call. Your agent joins too and talks with you." },
                                { title: "Review everything", text: "Summary, transcript, recording and action items, ready when you hang up." },
                            ].map((step, index) => (
                                <li key={step.title} data-reveal className="flex flex-col gap-3 border-t border-sidebar-border pt-6">
                                    <span className="font-display text-6xl italic leading-none text-white/90">0{index + 1}</span>
                                    <h3 className="text-lg font-semibold text-white">{step.title}</h3>
                                    <p className="text-sm text-sidebar-foreground/70">{step.text}</p>
                                </li>
                            ))}
                        </ol>
                    </ScrollReveal>
                </section>

                {/* Pricing */}
                <section id="pricing" className="scroll-mt-24">
                    <ScrollReveal className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-4 py-24 md:px-8">
                        <div data-reveal className="flex max-w-2xl flex-col gap-4">
                            <SectionLabel index="03">Pricing</SectionLabel>
                            <h2 className="text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
                                Start free. <span className="font-display font-normal italic">Upgrade when it clicks.</span>
                            </h2>
                        </div>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div data-reveal className="surface flex flex-col gap-6 p-8">
                                <div className="flex flex-col gap-1">
                                    <h3 className="font-display text-4xl italic">Free</h3>
                                    <p className="text-sm text-muted-foreground">Try everything, no card needed.</p>
                                </div>
                                <ul className="flex flex-col gap-3 text-sm">
                                    {[`${MAX_FREE_AGENTS} AI agent`, `${MAX_FREE_MEETINGS} meetings`, "Summaries, transcripts & recordings", "Ask AI and action items"].map((item) => (
                                        <li key={item} className="flex items-center gap-3">
                                            <CheckIcon className="size-4 text-muted-foreground" />
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                                <Button variant="outline" size="lg" asChild className="mt-auto h-12 rounded-full">
                                    <Link href="/sign-up">Get started</Link>
                                </Button>
                            </div>
                            <div data-reveal className="relative flex flex-col gap-6 overflow-hidden rounded-xl bg-linear-to-br from-zinc-800 to-zinc-950 p-8 text-white shadow-xl">
                                <BorderBeam size={160} duration={9} colorFrom="#e4e4e7" colorTo="#71717a" />
                                <div className="flex flex-col gap-1">
                                    <h3 className="font-display text-4xl italic">Pro</h3>
                                    <p className="text-sm text-zinc-400">For people who meet every day.</p>
                                </div>
                                <ul className="flex flex-col gap-3 text-sm">
                                    {["Unlimited agents", "Unlimited meetings", "Everything in Free", "Manage billing anytime"].map((item) => (
                                        <li key={item} className="flex items-center gap-3">
                                            <CheckIcon className="size-4 text-zinc-400" />
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                                <Button size="lg" asChild className="mt-auto h-12 rounded-full bg-white text-zinc-900 hover:bg-zinc-200">
                                    <Link href="/sign-up">Start free, upgrade later</Link>
                                </Button>
                            </div>
                        </div>
                    </ScrollReveal>
                </section>

                {/* Final CTA */}
                <section className="relative overflow-hidden border-t">
                    <DotGrid className="[mask-image:radial-gradient(ellipse_60%_70%_at_50%_50%,black,transparent)]" />
                    <ScrollReveal className="relative mx-auto flex w-full max-w-4xl flex-col items-center gap-7 px-4 py-28 text-center md:px-8">
                        <h2 data-reveal className="text-4xl font-semibold leading-tight tracking-tight text-balance sm:text-6xl">
                            Your next meeting can{" "}
                            <span className="font-display font-normal italic">take its own notes.</span>
                        </h2>
                        <div data-reveal className="flex flex-col gap-3 sm:flex-row">
                            <Button size="lg" asChild className="h-12 rounded-full px-6 transition-transform active:scale-95">
                                <Link href="/sign-up">
                                    Create your first agent
                                    <ArrowRightIcon />
                                </Link>
                            </Button>
                            <Button size="lg" variant="ghost" asChild className="h-12 rounded-full px-6">
                                <Link href="/sign-in">
                                    I have an account
                                    <ArrowUpRightIcon />
                                </Link>
                            </Button>
                        </div>
                    </ScrollReveal>
                </section>
            </main>

            <footer className="border-t bg-card">
                <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-muted-foreground sm:flex-row md:px-8">
                    <div className="flex items-center gap-2">
                        <span className="flex size-7 items-center justify-center rounded-full bg-sidebar">
                            <Image src="/logo.svg" alt="" width={16} height={16} />
                        </span>
                        <span className="font-medium text-foreground">Meet.Mind</span>
                    </div>
                    <div className="flex items-center gap-5">
                        <Link href="/sign-in" className="transition-colors hover:text-foreground">Sign in</Link>
                        <Link href="/sign-up" className="transition-colors hover:text-foreground">Sign up</Link>
                        <span>© {new Date().getFullYear()} MeetMind</span>
                    </div>
                </div>
            </footer>
        </div>
    );
};
