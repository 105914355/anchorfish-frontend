function Footer() {
  return (
    <footer className="page-footer">
      {/* Phones drop the bar and put the copyright on its own line (App.css) */}
      <p className="page-footer__text">
        <span>Stay cautious. No check can guarantee a link is safe.</span>
        <span className="page-footer__bar" aria-hidden="true"> | </span>
        <span>Anchorfish Studios &copy; {new Date().getFullYear()}</span>
      </p>
    </footer>
  );
}

export default Footer;
