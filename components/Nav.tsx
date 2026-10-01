export default function Nav() {
  return (
    <nav className="site-nav">
      <div className="brand">ATHARVA</div>
      <div className="links">
        {/* Root-relative so they still work from /work/[slug] */}
        <a href="/#work">Work</a>
        <a href="/#about">About</a>
        <a href="/#contact">Contact</a>
      </div>
    </nav>
  );
}
