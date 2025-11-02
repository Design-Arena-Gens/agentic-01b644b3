const QUOTES: { author: string; text: string }[] = [
  {
    author: "Yoshida Kenkō",
    text: "Leaving something incomplete makes it interesting, and gives one the feeling that there is room for growth."
  },
  {
    author: "Daisaku Ikeda",
    text: "With love and patience, nothing is impossible."
  },
  {
    author: "Ryōkan",
    text: "Too lazy to be ambitious, I let the world take care of itself."
  },
  {
    author: "Shunryū Suzuki",
    text: "In the beginner’s mind there are many possibilities, in the expert’s mind there are few."
  },
  {
    author: "Sen no Rikyū",
    text: "Let there be no offense beyond what the incense smoke may show."
  },
  {
    author: "Yūgyō Monogatari",
    text: "Slowly, slowly, smoke rises, revealing the shape of the wind."
  }
];

const QuoteArchive = () => {
  const today = new Date();
  const dayOfYear = Math.floor(
    (Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) -
      Date.UTC(today.getFullYear(), 0, 0)) /
      24 /
      60 /
      60 /
      1000
  );
  const featured = QUOTES[dayOfYear % QUOTES.length];

  return (
    <section className="quote-card">
      <header className="section-head">
        <h2>Daily Reflection</h2>
        <p className="section-subtext">
          Let a thought dissolve with the incense. A new quote rises each day.
        </p>
      </header>

      <div className="quote-featured">
        <blockquote>
          <p>{featured.text}</p>
          <footer>— {featured.author}</footer>
        </blockquote>
      </div>

      <div className="quote-archive">
        {QUOTES.map((quote) => (
          <blockquote
            key={`${quote.author}-${quote.text.slice(0, 12)}`}
            className="archive-item"
          >
            <p>{quote.text}</p>
            <footer>— {quote.author}</footer>
          </blockquote>
        ))}
      </div>
    </section>
  );
};

export default QuoteArchive;
