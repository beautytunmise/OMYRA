import { Link } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  Search,
  Leaf,
  Globe2,
  FlaskConical,
  ShieldCheck,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";
import logo from "../assets/logo.png";
import efoRiroImage from "../assets/recipes/efo-riro.jpg";
import jollofRiceImage from "../assets/recipes/jollof-rice.jpg";

export default function PublicApp() {
  const [open, setOpen] = useState(false);
  const nav = [
    ["Home", "#home"],
    ["About", "#about"],
    ["Features", "#features"],
    ["How It Works", "#how"],
    ["Contact", "#contact"],
  ];
  return (
    <div className="public-shell">
      <header className="public-nav">
        <Link to="/" className="brand">
          <img src={logo} className="w-15" />
          <span>OMYRA</span>
        </Link>
        <nav className={open ? "nav-links open" : "nav-links"}>
          {nav.map(([n, h]) => (
            <a key={n} href={h} onClick={() => setOpen(false)}>
              {n}
            </a>
          ))}
        </nav>
        <div className="nav-actions">
          <Link className="text-link" to="/login">
            Sign In
          </Link>
          <Link className="button primary compact" to="/register">
            Get Started
          </Link>
        </div>
        <button
          className="icon-button menu-button"
          onClick={() => setOpen(!open)}
          aria-label="Toggle navigation"
        >
          {open ? <X /> : <Menu />}
        </button>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-copy">
            <div className="eyebrow">
              <span></span> GLOBAL FOOD INTELLIGENCE
            </div>
            <h1>
              Understand Your Food.
              <br />
              <em>Transform Your Nutrition.</em>
            </h1>
            <p>
              Discover the science behind every meal. Explore ingredients,
              understand nutritional composition and make more informed food
              decisions with OMYRA.
            </p>
            <div className="hero-actions">
              <Link className="button primary" to="/dashboard">
                Explore OMYRA <ArrowRight size={18} />
              </Link>
              <a className="button secondary" href="#how">
                Discover How It Works
              </a>
            </div>
          </div>
          <div className="hero-visual">
            <div className="hero-image-wrap">
              <img
                src={efoRiroImage}
                alt="Colourful nutritious meal"
              />
              <span className="image-credit">FOOD COMPOSITION, VISUALISED</span>
            </div>
            <div className="floating-analysis">
              <div className="analysis-head">
                <span>Meal analysis</span>
                <BarChart3 size={16} />
              </div>
              <strong>Balanced profile</strong>
              <div className="macro-row">
                <span>
                  <b>24g</b>Protein
                </span>
                <span>
                  <b>68g</b>Carbs
                </span>
                <span>
                  <b>18g</b>Fat
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="home-surprise-banner" aria-label="Surprise me recipe discovery">
          <div className="home-surprise-copy">
            <span className="section-kicker">GLOBAL FOOD SEARCH</span>
            <h2>What should we cook today?</h2>
            <p>Explore dishes across cuisines and ingredients, or let OMYRA choose a recipe for you.</p>
            <Link className="button cream" to="/surprise-me">Surprise me <ArrowRight size={17} /></Link>
          </div>
          <img src={jollofRiceImage} alt="A bowl of jollof rice" loading="lazy" />
        </section>

        <section className="trust-strip" id="about">
          <p>Built around three pillars</p>
          <div>
            <span>
              <FlaskConical />
              Food science
            </span>
            <span>
              <BarChart3 />
              Clear analysis
            </span>
            <span>
              <Leaf />
              Better choices
            </span>
            <span>
              <Globe2 />
              Global cuisines
            </span>
          </div>
        </section>

        <section className="feature-section" id="features">
          <div className="section-heading">
            <div>
              <span className="section-kicker">PRIMARY INNOVATIONS</span>
              <h2>From understanding to action</h2>
            </div>
            <p>
              Two connected tools turn food data into practical, understandable
              decisions.
            </p>
          </div>
          <div className="innovation-grid">
            <article className="innovation-card lab">
              <div className="innovation-art">
                <img
                  src={jollofRiceImage}
                  alt="Jollof rice"
                />
                <div className="dish-label">
                  <span>Recipe insight</span>
                  <strong>Jollof Rice</strong>
                </div>
              </div>
              <div className="innovation-copy">
                <span>01 / NUTRI-RECIPE LAB</span>
                <h3>Explore the science behind every recipe.</h3>
                <p>
                  Search cuisines, inspect ingredients and understand the
                  nutritional composition of a meal.
                </p>
                <Link to="/dashboard/recipe-lab/explore">
                  Open Recipe Lab <ArrowRight size={17} />
                </Link>
              </div>
            </article>
            <article className="innovation-card transform">
              <div className="innovation-art transform-art">
                <div className="ingredient-line">
                  <span>Original</span>
                  <strong>White rice · 300g</strong>
                  <i>→</i>
                  <strong>Brown rice · 300g</strong>
                  <span>Compared</span>
                </div>
                <div className="comparison-bars">
                  <div>
                    <span>Protein</span>
                    <b>
                      <i style={{ width: "58%" }}></i>
                    </b>
                    <em>+4g</em>
                  </div>
                  <div>
                    <span>Fibre</span>
                    <b>
                      <i style={{ width: "72%" }}></i>
                    </b>
                    <em>+5g</em>
                  </div>
                </div>
              </div>
              <div className="innovation-copy">
                <span>02 / NUTRI-TRANSFORM</span>
                <h3>See what changes when ingredients change.</h3>
                <p>
                  Modify quantities, substitute ingredients and compare the
                  resulting nutritional profile.
                </p>
                <Link to="/dashboard/transform">
                  Open Nutri-Transform <ArrowRight size={17} />
                </Link>
              </div>
            </article>
          </div>
        </section>

        <section className="how-section" id="how">
          <div className="section-heading">
            <div>
              <span className="section-kicker">HOW OMYRA WORKS</span>
              <h2>Four steps from meal to meaning</h2>
            </div>
          </div>
          <div className="steps">
            <article>
              <b>01</b>
              <Search />
              <h3>Discover</h3>
              <p>Explore recipes across cultures and food categories.</p>
            </article>
            <article>
              <b>02</b>
              <FlaskConical />
              <h3>Analyse</h3>
              <p>Review ingredients and nutritional composition.</p>
            </article>
            <article>
              <b>03</b>
              <Leaf />
              <h3>Transform</h3>
              <p>Change quantities or substitute ingredients.</p>
            </article>
            <article>
              <b>04</b>
              <BarChart3 />
              <h3>Compare</h3>
              <p>Understand the nutritional differences objectively.</p>
            </article>
          </div>
        </section>

        <section className="credibility">
          <div>
            <span className="section-kicker">FOOD INTELLIGENCE</span>
            <h2>Science you can understand.</h2>
            <p>
              OMYRA brings structured food data and clear interpretation
              together, so users can make informed decisions without turning
              everyday meals into complicated science.
            </p>
          </div>
          <div className="credibility-list">
            <article>
              <ShieldCheck />
              <div>
                <h3>Transparent data</h3>
                <p>
                  Calculated estimates are clearly distinguished from
                  unavailable or illustrative values.
                </p>
              </div>
            </article>
            <article>
              <Globe2 />
              <div>
                <h3>Built for global food</h3>
                <p>
                  Designed to expand across cuisines, local ingredients and
                  regional food datasets.
                </p>
              </div>
            </article>
          </div>
        </section>

        <section className="cta" id="contact">
          <div>
            <span>THE SCIENCE OF BETTER FOOD. EVERYWHERE.</span>
            <h2>Make your next meal an informed one.</h2>
          </div>
          <Link className="button cream" to="/register">
            Get Started <ArrowRight size={18} />
          </Link>
        </section>
      </main>
      <footer className="footer">
        <div className="brand light">
          <img src={logo} className="w-12" />
          <span>OMYRA</span>
        </div>
        <p>Global Food & Nutritional Intelligence</p>
        <p>Professor Ayodele Awojobi Design Competition · PAADC 9.0</p>
      </footer>
    </div>
  );
}
