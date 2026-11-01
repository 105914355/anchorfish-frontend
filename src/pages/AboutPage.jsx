function AboutPage() {
  return (
    <main className="information-page about-page" id="about">
      <section className="about-copy" aria-labelledby="about-title">
        <h1 id="about-title">About Have I Been Phished</h1>
        <p>
          Paste a link you&apos;re unsure about and we&apos;ll score how likely
          it is to be a phishing site, using a machine-learning model trained on
          known phishing and safe URLs. We look at the link itself and never
          open it.
        </p>
      </section>
    </main>
  );
}

export default AboutPage;
