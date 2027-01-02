import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "What StarStomp does with your email address when you sign up for news about the game.",
  alternates: { canonical: "/privacy" },
};

export default function Privacy() {
  const contact = <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;

  return (
    <main className="legal">
      <article>
        <Link href="/">Back to StarStomp</Link>
        <h1>Privacy Policy</h1>
        <p>Last updated: 2 January 2027</p>
        <p>
          This policy covers the StarStomp website. “We” means the makers of StarStomp. The game will
          have its own policy when it comes out.
        </p>

        <h2>What we collect</h2>
        <ul>
          <li>
            <strong>Your email address</strong>, if you type it into the sign-up form.
          </li>
          <li>
            <strong>Basic technical details</strong>, such as your IP address and browser type. Our
            website host records these to run the site and block spam.
          </li>
          <li>
            <strong>Anonymous visit statistics</strong>, such as which page was viewed, the site that
            linked to it, the rough location, and the type of device and browser. These aren’t tied to
            your name, email address or IP address.
          </li>
          <li>
            <strong>Whether our emails are opened or clicked</strong>. Our email service can record
            this.
          </li>
        </ul>
        <p>This website has no adverts and no advertising or analytics cookies.</p>

        <h2>How we use it</h2>
        <p>
          We use your email address to send you news about StarStomp, such as when it launches. We do
          this because you asked us to by signing up. We don’t sell your details or use them to
          advertise other companies.
        </p>
        <p>We use the visit statistics to see how many people visit and where they come from.</p>

        <h2>Who handles it for us</h2>
        <ul>
          <li>
            <a href="https://sendpulse.com/legal/pp">SendPulse</a> stores our mailing list and sends our
            emails.
          </li>
          <li>
            <a href="https://vercel.com/legal/privacy-policy">Vercel</a> hosts this website and counts visits
            to it.
          </li>
        </ul>
        <p>
          These companies may store or handle your details outside your own country. We may also share
          details if the law requires it.
        </p>

        <h2>How long we keep it</h2>
        <p>
          We keep your email address until you ask us to delete it, or until we no longer need the
          list. If you unsubscribe, we stop emailing you.
        </p>

        <h2>Your choices</h2>
        <p>
          You can unsubscribe with the link in any of our emails. You can also ask for a copy of your
          details, or ask us to correct or delete them, by writing to {contact}. If you aren’t happy
          with our answer, you can complain to the privacy regulator where you live.
        </p>

        <h2>Children</h2>
        <p>
          The sign-up form isn’t meant for children under 13. If you’re under 13, please ask a parent
          or guardian to sign up instead. If you think a child has given us their email address, tell
          us and we’ll delete it.
        </p>

        <h2>Changes and contact</h2>
        <p>
          If this policy changes, we’ll update this page and the date at the top. For any question
          about privacy, write to {contact}.
        </p>
      </article>
    </main>
  );
}
