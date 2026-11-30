"use client";

import Link from "next/link";
import Image from "next/image";
import {
    ArrowRightIcon,
    BotIcon,
    CheckIcon,
    FileTextIcon,
    ListChecksIcon,
    MessageSquareTextIcon,
    MicIcon,
    SparklesIcon,
    VideoIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { BorderBeam } from "@/components/ui/border-beam";
import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { FadeIn, Pressable, Stagger, StaggerItem } from "@/components/motion/motion-primitives";
import { MAX_FREE_AGENTS, MAX_FREE_MEETINGS } from "@/modules/premium/constants";

const features = [
    {
        icon: BotIcon,
        title: "Your own AI agents",
        text: "Create agents with a name and instructions: a maths tutor, an interviewer, a language coach.",
    },
    {
        icon: MicIcon,
        title: "Live voice conversations",
        text: "Your agent joins the video call and talks with you in real time, powered by Gemini Live.",
    },
    {
        icon: SparklesIcon,
        title: "Automatic summaries",
        text: "Every meeting gets an overview and timestamped notes as soon as the call ends.",
    },
    {
        icon: FileTextIcon,
        title: "Searchable transcripts",
        text: "Read the full conversation with speaker names and find any moment with search.",
    },
    {
        icon: MessageSquareTextIcon,
        title: "Ask AI about a meeting",
        text: "Chat with your agent afterwards to clarify, recap or plan the next steps.",
    },
    {
        icon: ListChecksIcon,
        title: "Action items & export",
        text: "Follow-up tasks are extracted for you, and any meeting downloads as Markdown.",
    },
];

const steps = [
    { title: "Create an agent", text: "Describe how it should behave in plain words." },
    { title: "Start a meeting", text: "Join the call. Your agent joins too and talks with you." },
    { title: "Review everything", text: "Summary, transcript, recording and action items, ready when the call ends." },
];

export const LandingView = () => {
    return (
        <div className="min-h-svh bg-background">
            {/* Nav */}
            <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/70">
                <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 md:px-8">
                    <Link href="/" className="flex items-center gap-2.5">
                        <span className="flex size-9 items-center justify-center rounded-lg bg-sidebar">
                            <Image src="/logo.svg" alt="MeetMind" width={24} height={24} />
                        </span>
                        <span className="text-lg font-semibold tracking-tight">Meet.Mind</span>
                    </Link>
                    <nav className="hidden items-center gap-1 text-sm text-muted-foreground md:flex">
                        <a href="#features" className="rounded-md px-3 py-2 transition-colors hover:text-foreground">Features</a>
                        <a href="#how-it-works" className="rounded-md px-3 py-2 transition-colors hover:text-foreground">How it works</a>
                        <a href="#pricing" className="rounded-md px-3 py-2 transition-colors hover:text-foreground">Pricing</a>
                    </nav>
                    <div className="flex items-center gap-2">
                        <Button variant="ghost" asChild>
                            <Link href="/sign-in">Sign in</Link>
                        </Button>
                        <Button asChild className="transition-transform active:scale-95">
                            <Link href="/sign-up">Get started</Link>
                        </Button>
                    </div>
                </div>
            </header>

            <main>
                {/* Hero */}
                <section className="relative overflow-hidden">
                    <div aria-hidden className="pointer-events-none absolute -top-40 left-1/2 size-[40rem] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />
                    <div className="relative mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-4 pt-16 pb-20 md:px-8 lg:grid-cols-2 lg:pt-24">
                        <Stagger className="flex flex-col items-start gap-y-6">
                            <StaggerItem>
                                <span className="inline-flex items-center gap-2 rounded-full border bg-background px-3 py-1 text-xs font-medium text-muted-foreground">
                                    <span className="size-1.5 rounded-full bg-primary" />
                                    AI agents that join your video calls
                                </span>
                            </StaggerItem>
                            <StaggerItem>
                                <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
                                    Meetings with an AI that <span className="text-primary">listens, talks</span> and takes the notes.
                                </h1>
                            </StaggerItem>
                            <StaggerItem>
                                <p className="max-w-xl text-base text-muted-foreground sm:text-lg">
                                    Create your own AI agent, start a call, and talk to it like a person. When you hang up,
                                    MeetMind hands you the summary, transcript, recording and action items.
                                </p>
                            </StaggerItem>
                            <StaggerItem className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
                                <Button size="lg" asChild className="transition-transform active:scale-95">
                                    <Link href="/sign-up">
                                        Get started free
                                        <ArrowRightIcon />
                                    </Link>
                                </Button>
                                <Button size="lg" variant="outline" asChild>
                                    <a href="#how-it-works">See how it works</a>
                                </Button>
                            </StaggerItem>
                            <StaggerItem>
                                <p className="text-xs text-muted-foreground">
                                    Free plan: {MAX_FREE_AGENTS} agent and {MAX_FREE_MEETINGS} meetings. No card needed.
                                </p>
                            </StaggerItem>
                        </Stagger>

                        {/* Product preview (illustrative UI, not live data) */}
                        <FadeIn delay={0.2} className="relative">
                            <div className="surface relative overflow-hidden p-4 shadow-xl sm:p-5">
                                <BorderBeam size={160} duration={10} colorFrom="var(--primary)" colorTo="var(--sidebar)" />
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="relative flex aspect-video items-end overflow-hidden rounded-lg bg-sidebar p-3">
                                        <span className="absolute inset-0 flex items-center justify-center">
                                            <span className="flex size-14 items-center justify-center rounded-full bg-sidebar-accent">
                                                <BotIcon className="size-7 text-sidebar-foreground" />
                                            </span>
                                        </span>
                                        <span className="relative rounded bg-black/40 px-2 py-0.5 text-[11px] text-white">Maths Tutor</span>
                                    </div>
                                    <div className="relative flex aspect-video items-end overflow-hidden rounded-lg bg-muted p-3">
                                        <span className="absolute inset-0 flex items-center justify-center">
                                            <span className="flex size-14 items-center justify-center rounded-full bg-primary/15 text-lg font-semibold text-primary">
                                                You
                                            </span>
                                        </span>
                                        <span className="relative inline-flex items-center gap-1 rounded bg-black/40 px-2 py-0.5 text-[11px] text-white">
                                            <MicIcon className="size-3" /> Speaking
                                        </span>
                                    </div>
                                </div>
                                <div className="mt-3 flex flex-col gap-3 rounded-lg border p-4">
                                    <div className="flex items-center gap-2 text-sm font-medium">
                                        <SparklesIcon className="size-4 text-primary" />
                                        Summary ready
                                    </div>
                                    <div className="flex flex-col gap-2">
                                        <span className="h-2 w-full rounded-full bg-muted" />
                                        <span className="h-2 w-5/6 rounded-full bg-muted" />
                                        <span className="h-2 w-2/3 rounded-full bg-muted" />
                                    </div>
                                    <div className="flex flex-col gap-1.5 pt-1 text-sm">
                                        {["Solve exercises 4 to 10 in chapter 3", "Review the formula sheet before Friday"].map((item) => (
                                            <span key={item} className="flex items-center gap-2">
                                                <span className="flex size-4 items-center justify-center rounded border border-primary bg-primary text-primary-foreground">
                                                    <CheckIcon className="size-3" />
                                                </span>
                                                <span className="truncate text-muted-foreground">{item}</span>
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </FadeIn>
                    </div>
                </section>

                {/* Features */}
                <section id="features" className="scroll-mt-20 border-t bg-muted/40">
                    <ScrollReveal className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 py-20 md:px-8">
                        <div data-reveal className="flex max-w-2xl flex-col gap-3">
                            <span className="text-sm font-medium text-primary">Features</span>
                            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Everything a meeting leaves behind, done for you</h2>
                            <p className="text-muted-foreground">From the live conversation to the follow-up tasks, in one place.</p>
                        </div>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {features.map((feature) => (
                                <div key={feature.title} data-reveal>
                                    <Pressable className="h-full">
                                        <div className="surface-interactive flex h-full flex-col gap-3 p-6">
                                            <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                                <feature.icon className="size-5" />
                                            </span>
                                            <h3 className="font-semibold">{feature.title}</h3>
                                            <p className="text-sm text-muted-foreground">{feature.text}</p>
                                        </div>
                                    </Pressable>
                                </div>
                            ))}
                        </div>
                    </ScrollReveal>
                </section>

                {/* How it works */}
                <section id="how-it-works" className="scroll-mt-20">
                    <ScrollReveal className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 py-20 md:px-8">
                        <div data-reveal className="flex max-w-2xl flex-col gap-3">
                            <span className="text-sm font-medium text-primary">How it works</span>
                            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">From idea to meeting notes in three steps</h2>
                        </div>
                        <ol className="grid grid-cols-1 gap-4 md:grid-cols-3">
                            {steps.map((step, index) => (
                                <li key={step.title} data-reveal className="surface flex flex-col gap-3 p-6">
                                    <span className="flex size-9 items-center justify-center rounded-full bg-sidebar text-sm font-semibold text-sidebar-foreground">
                                        {index + 1}
                                    </span>
                                    <h3 className="font-semibold">{step.title}</h3>
                                    <p className="text-sm text-muted-foreground">{step.text}</p>
                                </li>
                            ))}
                        </ol>
                    </ScrollReveal>
                </section>

                {/* Pricing teaser */}
                <section id="pricing" className="scroll-mt-20 border-t bg-muted/40">
                    <ScrollReveal className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 py-20 md:px-8">
                        <div data-reveal className="flex max-w-2xl flex-col gap-3">
                            <span className="text-sm font-medium text-primary">Pricing</span>
                            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Start free, upgrade when you need more</h2>
                        </div>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div data-reveal className="surface flex flex-col gap-5 p-6">
                                <div className="flex flex-col gap-1">
                                    <h3 className="text-xl font-semibold">Free</h3>
                                    <p className="text-sm text-muted-foreground">Try MeetMind with no card.</p>
                                </div>
                                <ul className="flex flex-col gap-2.5 text-sm">
                                    {[`${MAX_FREE_AGENTS} AI agent`, `${MAX_FREE_MEETINGS} meetings`, "Summaries, transcripts and recordings", "Ask AI and action items"].map((item) => (
                                        <li key={item} className="flex items-center gap-2.5">
                                            <CheckIcon className="size-4 text-primary" />
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                                <Button variant="outline" asChild className="mt-auto">
                                    <Link href="/sign-up">Get started</Link>
                                </Button>
                            </div>
                            <div data-reveal className="relative flex flex-col gap-5 overflow-hidden rounded-xl bg-linear-to-br from-[#093C23] to-[#051B16] p-6 text-white shadow-xl">
                                <BorderBeam size={140} duration={8} colorFrom="var(--primary)" colorTo="#F5B797" />
                                <div className="flex flex-col gap-1">
                                    <h3 className="text-xl font-semibold">Pro</h3>
                                    <p className="text-sm text-neutral-300">For people who meet every day.</p>
                                </div>
                                <ul className="flex flex-col gap-2.5 text-sm">
                                    {["Unlimited agents", "Unlimited meetings", "Everything in Free", "Manage billing anytime"].map((item) => (
                                        <li key={item} className="flex items-center gap-2.5">
                                            <CheckIcon className="size-4 text-[#F5B797]" />
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                                <Button asChild className="mt-auto">
                                    <Link href="/sign-up">Start free, upgrade later</Link>
                                </Button>
                            </div>
                        </div>
                    </ScrollReveal>
                </section>

                {/* Final CTA */}
                <section className="px-4 py-20 md:px-8">
                    <ScrollReveal>
                        <div data-reveal className="mx-auto flex w-full max-w-5xl flex-col items-center gap-6 rounded-2xl bg-radial from-sidebar-accent to-sidebar px-6 py-14 text-center text-white">
                            <VideoIcon className="size-8 text-sidebar-primary" />
                            <h2 className="max-w-2xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                                Your next meeting can take its own notes.
                            </h2>
                            <p className="max-w-xl text-sidebar-foreground/80">
                                Create an agent in a minute and start your first call.
                            </p>
                            <div className="flex flex-col gap-3 sm:flex-row">
                                <Button size="lg" asChild className="transition-transform active:scale-95">
                                    <Link href="/sign-up">
                                        Get started free
                                        <ArrowRightIcon />
                                    </Link>
                                </Button>
                                <Button size="lg" variant="outline" asChild className="border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white">
                                    <Link href="/sign-in">I already have an account</Link>
                                </Button>
                            </div>
                        </div>
                    </ScrollReveal>
                </section>
            </main>

            <footer className="border-t">
                <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-muted-foreground sm:flex-row md:px-8">
                    <div className="flex items-center gap-2">
                        <span className="flex size-7 items-center justify-center rounded-md bg-sidebar">
                            <Image src="/logo.svg" alt="" width={18} height={18} />
                        </span>
                        <span className="font-medium text-foreground">Meet.Mind</span>
                    </div>
                    <div className="flex items-center gap-4">
                        <Link href="/sign-in" className="hover:text-foreground">Sign in</Link>
                        <Link href="/sign-up" className="hover:text-foreground">Sign up</Link>
                        <span>© {new Date().getFullYear()} MeetMind</span>
                    </div>
                </div>
            </footer>
        </div>
    );
};
