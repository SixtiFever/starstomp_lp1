"use client";

import Link from "next/link";
import { useState } from "react";
import HeroVideo from "./HeroVideo";
import ShootingStars from "./ShootingStars";
import SignupForm from "./SignupForm";
import ZippyScene from "./ZippyScene";

/** The whole page: sky at the back, the gameplay video, Zippy on his planet, then the words and the form. */
export default function LandingPage() {
  // Goes up by one per sign-up. ShootingStars sends a gold star from Zippy to Home each time.
  const [signals, setSignals] = useState(0);

  return (
    <main className="page">
      <ShootingStars signals={signals} />

      <HeroVideo />

      <div className="home" id="home-star">
        <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
          <path d="M13 0 15.6 10.4 26 13 15.6 15.6 13 26 10.4 15.6 0 13 10.4 10.4Z" />
        </svg>
      </div>

      <ZippyScene />

      <div className="intro">
        <img className="logo" src="/logo.webp" alt="StarStomp" width={1040} height={600} />
        <h1>
          <span>Zippy the time travelling alien is lost.</span>{" "}
          <span className="plea">Help him get home!</span>
        </h1>
        <p>
          Run through mysterious worlds across distant galaxies to get Zippy back to his home
          planet.
        </p>
      </div>

      <div className="signup">
        <SignupForm onSuccess={() => setSignals((n) => n + 1)} />
        <p className="fine">
          We’ll email you StarStomp news. <Link href="/privacy">Privacy policy</Link>
        </p>
        <div className="stores">
          <span>Coming soon to</span>
          <span className="store">App Store</span>
          <span className="store">Google Play</span>
        </div>
      </div>
    </main>
  );
}
