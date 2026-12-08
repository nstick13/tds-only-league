import Link from "next/link";

/**
 * Title banners for the Box Score (newspaper masthead), Arcade Blitz (lit
 * cabinet marquee) and Monday Night (TV score bug) themes. Both render in the app shell above the nav
 * and are hidden unless their theme is active (see globals.css); when one
 * shows, the nav's own "TD's Only" wordmark is hidden so the name isn't
 * there twice.
 */
export function ThemeMasthead() {
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "America/New_York",
  });

  return (
    <>
      <div className="masthead-paper">
        <div className="max-w-5xl mx-auto px-4">
          <div className="masthead-paper-top">
            <span>Late Edition</span>
            <span>TDs Only. No Field Goals. No Excuses.</span>
            <span>Price 25¢</span>
          </div>
          <Link href="/" className="masthead-paper-title">
            The TD&apos;s Only Times
          </Link>
          <div className="masthead-paper-dateline">
            <span>Vol. I</span>
            <span>{today}</span>
            <span>All the Scores Fit to Print</span>
          </div>
        </div>
      </div>

      <div className="bug-mnf">
        <span className="bug-mnf-live">● Live</span>
        <Link href="/" className="bug-mnf-title">
          TD&apos;s Only
        </Link>
        <span className="bug-mnf-tag">Monday Night</span>
        <span className="bug-mnf-ticker">TDs only · no field goals · no excuses</span>
      </div>

      <div className="marquee-arcade">
        <Link href="/" className="marquee-arcade-title">
          TD&apos;s Only
        </Link>
        <span className="marquee-arcade-blink">Press Start</span>
        <span className="marquee-arcade-credit">Credit 01</span>
      </div>
    </>
  );
}
