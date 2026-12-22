import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Mail, ChevronDown } from "lucide-react";

const pageHeader = (kicker, title, text) => (
  <header className="public-page-header">
    <div>
      <span className="section-kicker">{kicker}</span>
      <h1>{title}</h1>
      <p>{text}</p>
    </div>
    <Link className="button primary" to="/dashboard">
      Explore OMYRA <ArrowRight size={17} />
    </Link>
  </header>
);

export function AboutPage() {
  return (
    <main className="public-content">
      {pageHeader(
        "ABOUT OMYRA",
        "Food knowledge, made usable.",
        "OMYRA is a global food and nutritional intelligence platform for understanding recipes, ingredients and the choices behind everyday meals.",
      )}
      <section className="public-copy-grid">
        <article>
          <span className="section-kicker">MISSION</span>
          <h2>Make food information understandable.</h2>
          <p>
            OMYRA connects recipe discovery, nutritional composition and
            ingredient modification in one practical workspace.
          </p>
        </article>
        <article>
          <span className="section-kicker">VISION</span>
          <h2>Better-informed food choices worldwide.</h2>
          <p>
            The platform is designed to grow across cuisines, local ingredients
            and national food-composition datasets.
          </p>
        </article>
      </section>
    </main>
  );
}

export function FeaturesPage() {
  const features = [
    [
      "Nutri-Recipe Lab",
      "Explore structured recipes and nutritional summaries",
      "/dashboard/recipe-lab/explore",
    ],
    [
      "Nutri-Transform",
      "Modify ingredients and compare nutrient totals",
      "/dashboard/transform",
    ],
    [
      "Nutri-Guide",
      "Learn about food groups and balanced meals",
      "/dashboard/nutri-guide",
    ],
    [
      "Smart Food Basket",
      "Organise and track shopping items",
      "/dashboard/smart-food-basket",
    ],
    [
      "Nutri-Track",
      "Record meals and view the period summary",
      "/dashboard/track",
    ],
    [
      "Food Intelligence",
      "Search and compare local food records",
      "/dashboard/intelligence",
    ],
  ];
  return (
    <main className="public-content">
      {pageHeader(
        "PLATFORM FEATURES",
        "One connected food workspace.",
        "Discover the tools designed to make nutritional information easier to explore and use.",
      )}
      <section className="feature-page-grid">
        {features.map(([title, copy, path]) => (
          <Link to={path} className="feature-page-card" key={title}>
            <h3>{title}</h3>
            <p>{copy}</p>
            <span>
              Open feature <ArrowRight size={15} />
            </span>
          </Link>
        ))}
      </section>
    </main>
  );
}

export function SciencePage() {
  return (
    <main className="public-content">
      {pageHeader(
        "OUR SCIENCE",
        "Methodology and limitations",
        "OMYRA separates reference data, calculated estimates and user-entered information.",
      )}
      <section className="science-grid">
        <article>
          <h2>Calculation method</h2>
          <p>
            Nutritional totals are calculated from ingredient quantities,
            reference nutrient values and consistent measurement conversions.
          </p>
        </article>
        <article>
          <h2>Data transparency</h2>
          <p>
            Demonstration records are visibly labelled and must not be
            interpreted as verified food-composition measurements.
          </p>
        </article>
        <article>
          <h2>Preparation assumptions</h2>
          <p>
            Cooking state, edible portion, yield and density can change
            nutritional values. OMYRA identifies uncertainty instead of assuming
            every state is identical.
          </p>
        </article>
      </section>
      <div className="science-sources">
        <strong>Potential reference sources</strong>
        <p>
          USDA FoodData Central, FAO/INFOODS, and reputable national
          food-composition datasets where API terms and data availability permit
          use.
        </p>
      </div>
    </main>
  );
}

export function FAQPage() {
  const items = [
    [
      "Where do OMYRA’s nutrition values come from?",
      "Demonstration values in this build are stored locally and clearly labelled as illustrative.",
    ],
    [
      "Can OMYRA replace medical or dietetic advice?",
      "No. Content is educational and should not be treated as personal diagnosis or treatment.",
    ],
    [
      "Do user records leave this browser?",
      "The current demo stores workspace records in local browser storage and does not send them to a backend.",
    ],
    [
      "Can I edit ingredients?",
      "Yes. Nutri-Transform supports quantity changes, removal and additions from the structured demo dataset.",
    ],
  ];
  const [open, setOpen] = useState(0);
  return (
    <main className="public-content">
      {pageHeader(
        "FAQ",
        "Questions about OMYRA",
        "Clear answers about the platform, data and current demo status.",
      )}
      <section className="faq-list">
        {items.map(([q, a], index) => (
          <article key={q}>
            <button onClick={() => setOpen(open === index ? -1 : index)}>
              <strong>{q}</strong>
              <ChevronDown className={open === index ? "rotated" : ""} />
            </button>
            {open === index && <p>{a}</p>}
          </article>
        ))}
      </section>
    </main>
  );
}

export function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const submit = (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const message = String(data.get("message") || "").trim();
    if (!name || !email || !message) {
      setError("Please complete every field.");
      return;
    }
    setError("");
    const drafts = JSON.parse(
      localStorage.getItem("omyra-contact-drafts") || "[]",
    );
    localStorage.setItem(
      "omyra-contact-drafts",
      JSON.stringify([
        { name, email, message, createdAt: new Date().toISOString() },
        ...drafts,
      ]),
    );
    setSubmitted(true);
    event.currentTarget.reset();
  };
  return (
    <main className="public-content">
      {pageHeader(
        "CONTACT",
        "Start a conversation",
        "Submit a local draft in this demo. No message is sent until a real submission destination is configured.",
      )}
      <div className="contact-layout">
        <section>
          <Mail />
          <h2>Demo contact form</h2>
          <p>Draft submissions are saved only in this browser.</p>
        </section>
        <form className="auth-form contact-form" onSubmit={submit}>
          {error && (
            <div className="form-error" role="alert">
              {error}
            </div>
          )}
          <label>
            Name
            <input name="name" required />
          </label>
          <label>
            Email
            <input name="email" type="email" required />
          </label>
          <label>
            Message
            <textarea name="message" required rows="5" />
          </label>
          <button className="button primary full">Save draft</button>
          {submitted && (
            <p className="saved-message">Contact draft saved locally.</p>
          )}
        </form>
      </div>
    </main>
  );
}
