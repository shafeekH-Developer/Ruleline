import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BRAND } from "@/lib/brand";

export const metadata = { title: "Privacy" };

// The email address shown on this page.
const CONTACT_EMAIL = "shafeekjr67@gmail.com";

const UPDATED = "6 December 2026";

export default function PrivacyPage() {
  const gmailLink = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
    CONTACT_EMAIL
  )}&su=${encodeURIComponent(`${BRAND.name} question`)}`;

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <div className="mx-auto max-w-2xl px-4 py-8">
        <Link
          href="/"
          className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border bg-surface px-4 text-sm font-medium transition hover:bg-surface-2"
        >
          <ArrowLeft size={16} />
          Back to home
        </Link>

        <h1 className="mt-6 text-3xl font-bold">Privacy</h1>
        <p className="mt-1 text-sm text-muted">Last updated: {UPDATED}</p>

        <p className="mt-6">
          {BRAND.name} is a demo project for Class 8 to 12 students. We keep
          the information we collect as small as possible, and this page says
          in plain words what it is and what happens to it.
        </p>

        <div className="mt-8 space-y-8">
          <section>
            <h2 className="text-xl font-semibold">What we keep</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5">
              <li>
                <strong>Your account:</strong> your name, email address, class
                and language. Your password is never stored. We keep only a
                scrambled version (a hash) that cannot be turned back into your
                password.
              </li>
              <li>
                <strong>What you make:</strong> your AI chats, notes, quizzes
                and scores, flashcard decks and review progress, and study
                tasks. You can see all of it in the app.
              </li>
              <li>
                <strong>Safety records:</strong> short-lived counters that stop
                one person using too many AI questions, failed login counts
                that protect your account from guessing, and email codes that
                expire after a few minutes.
              </li>
            </ul>
            <p className="mt-3">
              We do not show ads, we do not sell any information, and we do not
              use tracking or analytics cookies.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold">Cookies and browser storage</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5">
              <li>
                One cookie keeps you logged in. It is needed for the app to
                work, and it is removed when you log out.
              </li>
              <li>
                Your light or dark theme choice is saved in your browser so the
                app remembers it.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold">AI and other services</h2>
            <p className="mt-3">
              To answer your questions, what you type (and any text you paste)
              is sent to Google&apos;s Gemini AI service. Google&apos;s terms
              for its free AI service say that content sent to it may be used
              to improve Google&apos;s products, so{" "}
              <strong>
                never type personal details such as your phone number, address,
                school name or passwords
              </strong>
              . We also use an email service to send your verification and
              password reset codes, and a database service and a hosting service
              to store and run the app.
            </p>
            <p className="mt-3">
              AI can make mistakes. Check important points with your textbook or
              teacher.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold">Deleting your data</h2>
            <p className="mt-3">
              You can delete your account at any time in{" "}
              <strong>Settings</strong>. This permanently removes your account,
              chats, notes, quizzes, flashcard decks, tasks and usage records.
              It cannot be undone. You can also delete single notes, quizzes,
              decks, tasks and chats whenever you like.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold">Students under 18</h2>
            <p className="mt-3">
              Most students in Class 8 to 12 are under 18. If you are under 18,
              please use {BRAND.name} together with the permission of a parent
              or guardian.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold">Questions</h2>
            <p className="mt-3">
              If you have a question about your data, or want help deleting
              your account, write to{" "}
              <a
                href={gmailLink}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium underline"
              >
                {CONTACT_EMAIL}
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}