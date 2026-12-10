import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container siteNotFound">
      <div className="siteNotFoundHeading">
        <p>Page not found</p>
        <h1>We couldn’t find that page.</h1>
        <p>The page may have moved or no longer be available. You can browse the shop or return to the homepage.</p>
      </div>
      <div className="siteNotFoundActions">
        <Link href="/shop" className="siteNotFoundPrimary">Browse the shop <span aria-hidden="true">→</span></Link>
        <Link href="/" className="siteNotFoundSecondary">Back to home</Link>
      </div>
    </div>
  );
}
