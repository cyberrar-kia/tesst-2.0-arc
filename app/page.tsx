import PaystackButton from "@/components/PaystackButton";
import Link from "next/link";

const learnItems = [
  "Build production-ready projects from scratch, not just tutorials",
  "Master core concepts with depth, clarity, and real-world context",
  "Apply your skills to practical scenarios from day one",
  "Learn professional workflows used by top practitioners globally",
  "Understand how to monetize and deploy your skills internationally",
  "Develop a self-improvement framework to keep growing independently",
];

const features = [
  {
    icon: "⚡",
    title: "Accelerated Learning",
    desc: "Structured modules designed to get you results 3× faster than self-study.",
  },
  {
    icon: "🎯",
    title: "Outcome-Focused",
    desc: "Every lesson maps to a real skill you can use, show, or sell immediately.",
  },
  {
    icon: "🤖",
    title: "AI-Enhanced",
    desc: "Leverage AI tools woven into the curriculum to amplify your capabilities.",
  },
  {
    icon: "🌍",
    title: "Global-Ready Skills",
    desc: "Skills calibrated for the international market — clients, jobs, and beyond.",
  },
  {
    icon: "🎓",
    title: "Certificate of Completion",
    desc: "Earn a recognized certificate upon completing the full course.",
  },
  {
    icon: "💬",
    title: "Private Community",
    desc: "Join a curated community of driven students and direct instructor access.",
  },
];

const testimonials = [
  {
    name: "Chidi A.",
    role: "Software Developer, Lagos",
    text: "This completely changed how I approach my craft. The quality and depth are unlike anything else available at this price point.",
    stars: 5,
  },
  {
    name: "Amaka O.",
    role: "Freelancer, Abuja",
    text: "Within three weeks of completing the course I landed my first international client. The ROI is undeniable.",
    stars: 5,
  },
  {
    name: "Tunde B.",
    role: "Graduate, Port Harcourt",
    text: "Finally a course that doesn't waste your time. Straight to the point, real-world application, zero fluff.",
    stars: 5,
  },
];

const faqs = [
  {
    q: "How do I access the course after paying?",
    a: "After payment, create your account on the registration page using the same email. Your access is activated automatically upon enrollment.",
  },
  {
    q: "What does the monthly fee cover?",
    a: "The ₦40,000 enrollment gives you immediate full access. The ₦5,000/month subscription keeps your access active. Cancel anytime.",
  },
  {
    q: "What happens if I miss a renewal?",
    a: "Your account is paused. Simply renew from your dashboard to restore full access instantly — your progress is preserved.",
  },
  {
    q: "Is there a refund policy?",
    a: "Due to the digital nature of the content, all sales are final. Please reach out via email for any concerns before purchasing.",
  },
  {
    q: "How long is the course?",
    a: "The curriculum is self-paced. Most students complete it in 4–8 weeks depending on their pace and availability.",
  },
];

function Stars({ count }: { count: number }) {
  return (
    <div className="flex gap-0.5 mb-4">
      {Array.from({ length: count }).map((_, i) => (
        <span key={i} className="text-[#7C6EF0] text-sm">★</span>
      ))}
    </div>
  );
}

export default function LandingPage() {
  return (
    <div
      className="min-h-screen relative overflow-x-hidden"
      style={{ background: "#080810", color: "#F0EEF8" }}
    >
      {/* Ambient glow bg */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 80% 50% at 50% -20%, rgba(124,110,240,0.12) 0%, transparent 60%)",
        }}
        aria-hidden="true"
      />

      {/* NAV */}
      <nav
        className="relative z-10 border-b px-6 py-5 flex items-center justify-between max-w-6xl mx-auto"
        style={{ borderColor: "#1A1A2E" }}
      >
        <span
          className="font-display font-black text-xl tracking-tight"
          style={{ fontFamily: "Syne, sans-serif" }}
        >
          JOSHUA
          <span style={{ color: "#7C6EF0" }}>-AI</span>
        </span>
        <Link
          href="/login"
          className="text-sm transition-colors"
          style={{ color: "#8B87A8" }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.color = "#F0EEF8")
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.color = "#8B87A8")
          }
        >
          Already enrolled? Log in →
        </Link>
      </nav>

      {/* HERO */}
      <section className="relative z-10 max-w-4xl mx-auto px-6 pt-28 pb-24 text-center">
        <div
          className="inline-flex items-center gap-2 text-xs font-semibold px-4 py-2 rounded-full mb-10 tracking-widest uppercase"
          style={{
            background: "rgba(124,110,240,0.08)",
            border: "1px solid rgba(124,110,240,0.2)",
            color: "#A598FF",
          }}
        >
          <span
            className="w-1.5 h-1.5 rounded-full animate-pulse"
            style={{ background: "#7C6EF0" }}
          />
          Now Enrolling — Limited Spots
        </div>

        <h1
          className="font-display text-6xl md:text-8xl font-black mb-6 leading-[0.9] tracking-tight"
          style={{ fontFamily: "Syne, sans-serif" }}
        >
          <span style={{ color: "#F0EEF8" }}>My</span>{" "}
          <span
            style={{
              background:
                "linear-gradient(135deg, #A598FF 0%, #7C6EF0 50%, #5B8AF0 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            Course
          </span>
          <br />
          <span style={{ color: "#4A4668", fontSize: "0.55em" }}>
            by JOSHUA-AI
          </span>
        </h1>

        <p
          className="text-lg md:text-xl max-w-2xl mx-auto mb-12 leading-relaxed"
          style={{ color: "#8B87A8" }}
        >
          A premium, structured learning experience designed to take you from
          zero to confident practitioner — faster than you thought possible.
        </p>

        <div className="flex flex-col items-center gap-4">
          <PaystackButton />
          <p className="text-xs" style={{ color: "#4A4668" }}>
            ₦40,000 one-time enrollment · then ₦5,000/month to keep access ·
            cancel anytime
          </p>
        </div>

        {/* Stats row */}
        <div
          className="flex items-center justify-center gap-8 mt-16 pt-12 border-t"
          style={{ borderColor: "#1A1A2E" }}
        >
          {[
            { value: "500+", label: "Students Enrolled" },
            { value: "4.9★", label: "Average Rating" },
            { value: "100%", label: "Self-Paced" },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <div
                className="text-2xl font-bold"
                style={{ fontFamily: "Syne, sans-serif", color: "#F0EEF8" }}
              >
                {stat.value}
              </div>
              <div className="text-xs mt-1" style={{ color: "#4A4668" }}>
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* WHAT YOU'LL LEARN */}
      <section
        className="relative z-10 max-w-5xl mx-auto px-6 py-24 border-t"
        style={{ borderColor: "#1A1A2E" }}
      >
        <div className="text-center mb-16">
          <p
            className="text-xs font-semibold tracking-widest uppercase mb-4"
            style={{ color: "#7C6EF0" }}
          >
            Curriculum
          </p>
          <h2
            className="text-4xl md:text-5xl font-black"
            style={{ fontFamily: "Syne, sans-serif" }}
          >
            What You&apos;ll Learn
          </h2>
        </div>
        <div className="grid md:grid-cols-2 gap-3">
          {learnItems.map((item, i) => (
            <div
              key={i}
              className="flex items-start gap-4 rounded-2xl p-5 transition-all"
              style={{
                background: "#0E0E1A",
                border: "1px solid #1A1A2E",
              }}
            >
              <span
                className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5"
                style={{ background: "rgba(124,110,240,0.15)", color: "#A598FF" }}
              >
                ✓
              </span>
              <span className="text-sm leading-relaxed" style={{ color: "#C8C4E8" }}>
                {item}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section
        className="relative z-10 max-w-5xl mx-auto px-6 py-24 border-t"
        style={{ borderColor: "#1A1A2E" }}
      >
        <div className="text-center mb-16">
          <p
            className="text-xs font-semibold tracking-widest uppercase mb-4"
            style={{ color: "#7C6EF0" }}
          >
            Why JOSHUA-AI
          </p>
          <h2
            className="text-4xl md:text-5xl font-black"
            style={{ fontFamily: "Syne, sans-serif" }}
          >
            Not Just a Course.
            <br />
            A System.
          </h2>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {features.map((f, i) => (
            <div
              key={i}
              className="rounded-2xl p-7 transition-all"
              style={{
                background: "#0E0E1A",
                border: "1px solid #1A1A2E",
              }}
            >
              <span className="text-3xl mb-5 block">{f.icon}</span>
              <h3
                className="font-bold text-base mb-2"
                style={{ color: "#F0EEF8" }}
              >
                {f.title}
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: "#8B87A8" }}>
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* INSTRUCTOR */}
      <section
        className="relative z-10 max-w-4xl mx-auto px-6 py-24 border-t"
        style={{ borderColor: "#1A1A2E" }}
      >
        <div
          className="rounded-3xl p-10 md:p-14 flex flex-col md:flex-row items-start gap-10"
          style={{
            background: "#0E0E1A",
            border: "1px solid #1A1A2E",
          }}
        >
          <div
            className="w-20 h-20 rounded-2xl flex items-center justify-center text-4xl shrink-0"
            style={{ background: "rgba(124,110,240,0.15)" }}
          >
            👨‍💻
          </div>
          <div>
            <p
              className="text-xs font-semibold tracking-widest uppercase mb-3"
              style={{ color: "#7C6EF0" }}
            >
              Your Instructor
            </p>
            <h3
              className="text-3xl font-black mb-4"
              style={{ fontFamily: "Syne, sans-serif", color: "#F0EEF8" }}
            >
              Joshua Ovbiagele
            </h3>
            <p className="text-sm leading-relaxed max-w-xl" style={{ color: "#8B87A8" }}>
              Full-stack developer, digital entrepreneur, and founder of Elite
              Traffic Media. Joshua has built production-grade applications for
              international clients across the UK, Nigeria, and beyond. He
              teaches with a practitioner&apos;s mindset — real code, real results,
              zero fluff. His students don&apos;t just learn, they ship.
            </p>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section
        className="relative z-10 max-w-5xl mx-auto px-6 py-24 border-t"
        style={{ borderColor: "#1A1A2E" }}
      >
        <div className="text-center mb-16">
          <p
            className="text-xs font-semibold tracking-widest uppercase mb-4"
            style={{ color: "#7C6EF0" }}
          >
            Social Proof
          </p>
          <h2
            className="text-4xl md:text-5xl font-black"
            style={{ fontFamily: "Syne, sans-serif" }}
          >
            Student Results
          </h2>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {testimonials.map((t, i) => (
            <div
              key={i}
              className="rounded-2xl p-7"
              style={{
                background: "#0E0E1A",
                border: "1px solid #1A1A2E",
              }}
            >
              <Stars count={t.stars} />
              <p
                className="text-sm leading-relaxed mb-6 italic"
                style={{ color: "#C8C4E8" }}
              >
                &ldquo;{t.text}&rdquo;
              </p>
              <div>
                <p className="font-semibold text-sm" style={{ color: "#F0EEF8" }}>
                  {t.name}
                </p>
                <p className="text-xs mt-0.5" style={{ color: "#4A4668" }}>
                  {t.role}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* PRICING */}
      <section
        className="relative z-10 max-w-3xl mx-auto px-6 py-24 border-t"
        style={{ borderColor: "#1A1A2E" }}
      >
        <div className="text-center mb-16">
          <p
            className="text-xs font-semibold tracking-widest uppercase mb-4"
            style={{ color: "#7C6EF0" }}
          >
            Pricing
          </p>
          <h2
            className="text-4xl md:text-5xl font-black"
            style={{ fontFamily: "Syne, sans-serif" }}
          >
            Simple, Honest Pricing
          </h2>
          <p className="mt-4 text-sm" style={{ color: "#8B87A8" }}>
            One enrollment fee. A small monthly fee to keep access active.
          </p>
        </div>

        <div
          className="rounded-3xl p-10 md:p-14 text-center relative overflow-hidden"
          style={{
            background: "#0E0E1A",
            border: "1px solid rgba(124,110,240,0.3)",
          }}
        >
          {/* Glow */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "radial-gradient(ellipse 60% 40% at 50% 0%, rgba(124,110,240,0.08) 0%, transparent 70%)",
            }}
            aria-hidden="true"
          />
          <div className="relative">
            <p
              className="text-xs font-semibold tracking-widest uppercase mb-6"
              style={{ color: "#7C6EF0" }}
            >
              Full Access
            </p>
            <div
              className="font-black leading-none mb-2"
              style={{
                fontFamily: "Syne, sans-serif",
                fontSize: "clamp(3rem, 8vw, 5rem)",
                color: "#F0EEF8",
              }}
            >
              ₦40,000
            </div>
            <p className="text-sm mb-2" style={{ color: "#8B87A8" }}>
              one-time enrollment
            </p>
            <p className="text-sm font-semibold mb-10" style={{ color: "#A598FF" }}>
              + ₦5,000/month to maintain access
            </p>

            <div
              className="flex flex-col gap-2.5 text-sm mb-12 max-w-xs mx-auto text-left"
              style={{ color: "#8B87A8" }}
            >
              {[
                "Complete course access immediately",
                "All future content updates included",
                "Private student community",
                "Certificate of completion",
                "Cancel subscription anytime",
              ].map((item, i) => (
                <span key={i} className="flex items-center gap-3">
                  <span style={{ color: "#7C6EF0" }}>✓</span> {item}
                </span>
              ))}
            </div>

            <PaystackButton />
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section
        className="relative z-10 max-w-3xl mx-auto px-6 py-24 border-t"
        style={{ borderColor: "#1A1A2E" }}
      >
        <div className="text-center mb-16">
          <p
            className="text-xs font-semibold tracking-widest uppercase mb-4"
            style={{ color: "#7C6EF0" }}
          >
            FAQ
          </p>
          <h2
            className="text-4xl md:text-5xl font-black"
            style={{ fontFamily: "Syne, sans-serif" }}
          >
            Common Questions
          </h2>
        </div>
        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <div
              key={i}
              className="rounded-2xl p-7"
              style={{ background: "#0E0E1A", border: "1px solid #1A1A2E" }}
            >
              <h4
                className="font-semibold mb-3"
                style={{ color: "#F0EEF8", fontFamily: "Syne, sans-serif" }}
              >
                {faq.q}
              </h4>
              <p className="text-sm leading-relaxed" style={{ color: "#8B87A8" }}>
                {faq.a}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* FINAL CTA */}
      <section
        className="relative z-10 max-w-3xl mx-auto px-6 py-24 border-t text-center"
        style={{ borderColor: "#1A1A2E" }}
      >
        <h2
          className="font-black mb-6"
          style={{
            fontFamily: "Syne, sans-serif",
            fontSize: "clamp(2.5rem, 6vw, 4.5rem)",
            lineHeight: "1",
          }}
        >
          The best time
          <br />
          to start is now.
        </h2>
        <p className="text-lg mb-12" style={{ color: "#8B87A8" }}>
          Enroll today and get full access within minutes.
        </p>
        <PaystackButton />
      </section>

      {/* FOOTER */}
      <footer
        className="relative z-10 border-t px-6 py-10 text-center"
        style={{ borderColor: "#1A1A2E" }}
      >
        <p
          className="font-display font-black text-lg mb-4"
          style={{ fontFamily: "Syne, sans-serif" }}
        >
          JOSHUA<span style={{ color: "#7C6EF0" }}>-AI</span>
        </p>
        <p className="text-xs mb-2" style={{ color: "#4A4668" }}>
          © 2026 JOSHUA-AI · All rights reserved
        </p>
        <Link
          href="/login"
          className="text-xs transition-colors"
          style={{ color: "#4A4668" }}
        >
          Already enrolled? Log in →
        </Link>
      </footer>
    </div>
  );
}
