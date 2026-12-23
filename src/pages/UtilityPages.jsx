import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  CookingPot,
  Droplets,
  ExternalLink,
  Leaf,
  Search,
  Plus,
  Trash2,
  Check,
  User,
  Bell,
  Scale,
  Wheat,
  X,
  Lock,
  Shield,
  LockKeyhole,
  LogOut,
} from "lucide-react";
import { useStore } from "../store/useStore.js";
import { searchFoods } from "../data/food/foodDatabase.js";
import {
  guideArticles,
  guideHighlights,
  guideSource,
} from "../data/guideArticles.js";
import { authService } from "../services/auth/authService.js";
import { signOutFirebase } from "../services/firebase/firebaseAuth.js";

function PageHead({ eyebrow, title, description }) {
  return (
    <div className="page-head">
      <div>
        {eyebrow && <span className="section-kicker">{eyebrow}</span>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
    </div>
  );
}

export function Guide() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [selected, setSelected] = useState(null);
  const categories = [...new Set(guideArticles.map((article) => article.category))];
  const searchTerm = query.trim().toLowerCase();
  const filtered = guideArticles.filter((article) => {
    const searchableText = [
      article.title,
      article.category,
      article.summary,
      ...article.takeaways,
    ]
      .join(" ")
      .toLowerCase();

    return (
      (category === "All" || article.category === category) &&
      (!searchTerm || searchableText.includes(searchTerm))
    );
  });
  const GuideIcon = {
    balance: Scale,
    produce: Leaf,
    fibre: Wheat,
    sugar: Droplets,
    salt: CookingPot,
    fats: Droplets,
    grains: Wheat,
  };

  useEffect(() => {
    if (!selected) return undefined;

    const closeOnEscape = (event) => {
      if (event.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [selected]);

  return (
    <>
      <PageHead
        eyebrow="NUTRI-GUIDE"
        title="Nutrition, with context"
        description="Evidence-based guidance, translated into clear everyday reference points."
      />
      <section className="guide-intro-band" aria-label="Guide overview and source">
        <div>
          <span className="section-kicker">RESEARCH-LED REFERENCE</span>
          <h2>Useful facts. Clear limits. Sources you can check.</h2>
          <p>
            Recommendations below summarize population-level guidance. Needs
            vary with age, health, activity, pregnancy and local food context.
          </p>
        </div>
        <div className="guide-source-box">
          <BookOpen aria-hidden="true" />
          <div>
            <strong>{guideSource.name}</strong>
            <span>{guideSource.title} · Updated {guideSource.updated}</span>
            <a href={guideSource.url} target="_blank" rel="noreferrer">
              Open source <ExternalLink size={14} />
            </a>
          </div>
        </div>
      </section>

      <section className="guide-facts" aria-label="WHO nutrition reference points">
        {guideHighlights.map((fact) => (
          <article className="guide-fact" key={fact.label}>
            <strong>{fact.value}</strong>
            <span>{fact.label}</span>
            <small>{fact.context}</small>
          </article>
        ))}
      </section>

      <div className="guide-controls">
        <label className="search-box">
          <Search aria-hidden="true" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search topics, foods or guidance"
            aria-label="Search nutrition guidance"
          />
        </label>
        <span>{filtered.length} {filtered.length === 1 ? "topic" : "topics"}</span>
      </div>
      <div className="filter-row" role="group" aria-label="Filter by topic">
        {["All", ...categories].map((item) => (
          <button
            type="button"
            key={item}
            className={category === item ? "active" : ""}
            aria-pressed={category === item}
            onClick={() => setCategory(item)}
          >
            {item === "All" ? "All topics" : item}
          </button>
        ))}
      </div>
      <div className="guide-grid">
        {filtered.map((article) => {
          const Icon = GuideIcon[article.icon] || BookOpen;
          return (
            <article className="guide-card" key={article.id}>
              <div className="guide-card-topline">
                <span className="guide-category">{article.category}</span>
                <span className="guide-card-icon">
                  <Icon aria-hidden="true" />
                </span>
              </div>
              <div className="guide-card-metric">
                <strong>{article.metric}</strong>
                <span>{article.metricLabel}</span>
              </div>
              <h3>{article.title}</h3>
              <p>{article.summary}</p>
              <div className="guide-card-footer">
                <span>{article.readTime} · WHO</span>
                <button type="button" onClick={() => setSelected(article)}>
                  Read guidance <ArrowRight size={15} />
                </button>
              </div>
            </article>
          );
        })}
      </div>
      {filtered.length === 0 && (
        <div className="empty-state">
          <Search aria-hidden="true" />
          <h3>No guidance found</h3>
          <p>Try a different search term or topic.</p>
        </div>
      )}
      {selected && (
        <div
          className="guide-dialog-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelected(null);
          }}
        >
          <section
            className="guide-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="guide-dialog-title"
          >
            <button
              className="guide-dialog-close"
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Close guidance"
            >
              <X />
            </button>
            <span className="guide-category">{selected.category}</span>
            <h2 id="guide-dialog-title">{selected.title}</h2>
            <p className="guide-dialog-summary">{selected.summary}</p>
            <h3>What the guidance says</h3>
            <ul>
              {selected.takeaways.map((takeaway) => (
                <li key={takeaway}>{takeaway}</li>
              ))}
            </ul>
            <div className="guide-dialog-source">
              <BookOpen aria-hidden="true" />
              <div>
                <strong>{guideSource.name}: {guideSource.title}</strong>
                <span>Updated {guideSource.updated}</span>
              </div>
              <a href={guideSource.url} target="_blank" rel="noreferrer">
                View source <ExternalLink size={14} />
              </a>
            </div>
          </section>
        </div>
      )}
      <div className="education-note">
        <strong>General education, not personal medical advice</strong>
        <p>
          Reference values are population guidance from WHO. Individual needs
          can differ; consult a qualified health professional for personal advice.
        </p>
      </div>
    </>
  );
}

export function Basket() {
  const basket = useStore((s) => s.basket);
  const add = useStore((s) => s.addBasketItem);
  const remove = useStore((s) => s.removeBasketItem);
  const toggle = useStore((s) => s.toggleBasketItem);
  const update = useStore((s) => s.updateBasketItem);
  const clearPurchased = useStore((s) => s.clearPurchased);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Vegetables");
  const [basketSearch, setBasketSearch] = useState("");
  const submit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    add({
      id: "b" + Date.now(),
      name: name.trim(),
      qty: "1 item",
      category,
      purchased: false,
    });
    setName("");
  };
  const categories = [
    "Grains",
    "Vegetables",
    "Fruits",
    "Protein sources",
    "Dairy",
    "Oils and fats",
  ];
  const purchasedCount = basket.filter((item) => item.purchased).length;
  const suggestedItems = searchFoods(basketSearch).filter(
    (food) => !basket.some((item) => item.name.toLowerCase() === food.name.toLowerCase()),
  ).slice(0, 5);
  return (
    <>
      <PageHead
        eyebrow="SMART FOOD BASKET"
        title="Food basket"
        description="Organise ingredients and shopping items by category."
      />
      <div className="basket-insights">
        <div><span className="section-kicker">THIS LIST</span><strong>{basket.length} items</strong><small>{purchasedCount} completed</small></div>
        <div><span className="section-kicker">NEXT STEP</span><strong>{basket.length - purchasedCount} to shop</strong><small>Keep your weekly plan moving</small></div>
        <div><span className="section-kicker">TIP</span><strong>Shop by section</strong><small>Group produce and pantry items together</small></div>
      </div>
      <div className="basket-layout">
        <section>
          <form className="basket-form" onSubmit={submit}>
            <label>
              <span>Food item</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Add an ingredient"
              />
            </label>
            <label>
              <span>Category</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <button className="button primary" type="submit">
              <Plus size={16} /> Add item
            </button>
          </form>
          <div className="basket-suggestions">
            <div><strong>Add from food records</strong><span>Quickly add common ingredients</span></div>
            <input value={basketSearch} onChange={(e) => setBasketSearch(e.target.value)} placeholder="Find an ingredient" aria-label="Find an ingredient" />
            <div className="basket-suggestion-list">
              {suggestedItems.map((food) => <button key={food.id} type="button" onClick={() => { add({ id: `b${Date.now()}${food.id}`, name: food.name, qty: `1 ${food.unit}`, category: food.category, purchased: false }); setBasketSearch(""); }}>{food.name}<Plus size={14} /></button>)}
            </div>
          </div>
          <div className="basket-groups">
            {categories.map((categoryName) => {
              const items = basket.filter((i) => i.category === categoryName);
              if (!items.length) return null;
              return (
                <section className="basket-group" key={categoryName}>
                  <h3>{categoryName}</h3>
                  {items.map((item) => (
                    <div
                      className={
                        item.purchased ? "basket-row purchased" : "basket-row"
                      }
                      key={item.id}
                    >
                      <button
                        className="basket-check"
                        onClick={() => toggle(item.id)}
                        aria-label={`Mark ${item.name} purchased`}
                      >
                        {item.purchased && <Check />}
                      </button>
                      <div>
                        <strong>{item.name}</strong>
                        <input
                          className="basket-qty"
                          value={item.qty}
                          onChange={(e) =>
                            update(item.id, { qty: e.target.value })
                          }
                          aria-label={`Quantity for ${item.name}`}
                        />
                      </div>
                      <button
                        className="icon-button danger"
                        onClick={() => remove(item.id)}
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 />
                      </button>
                    </div>
                  ))}
                </section>
              );
            })}
          </div>
        </section>
        <aside className="basket-summary">
          <span className="section-kicker">LIST SUMMARY</span>
          <h2>
            {purchasedCount} / {basket.length}
          </h2>
          <p>items purchased</p>
          <div className="basket-progress">
            <i
              style={{
                width: `${basket.length ? (purchasedCount / basket.length) * 100 : 0}%`,
              }}
            />
          </div>
          <button className="button cream full" onClick={clearPurchased}>
            Clear purchased
          </button>
        </aside>
      </div>
    </>
  );
}

export function Profile() {
  const navigate = useNavigate();
  const stored = useStore((s) => s.user);
  const savedRecipes = useStore((s) => s.savedRecipes);
  const savedTransformations = useStore((s) => s.savedTransformations);
  const update = useStore((s) => s.updateProfile);
  const setAuthenticated = useStore((s) => s.setAuthenticated);
  const [form, setForm] = useState({
    name: stored.name || "",
    email: stored.email || "",
    preferredCuisine: stored.preferredCuisine || "West African",
    dietaryPreference: stored.dietaryPreference || "Balanced",
    notifications: stored.notifications !== false,
  });
  const [activeTab, setActiveTab] = useState("personal");
  const [saved, setSaved] = useState(false);

  const initials = String(form.name || "OM")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const submit = (event) => {
    event.preventDefault();

    if (!form.name.trim() || !form.email.trim()) return;

    update({
      name: form.name.trim(),
      email: form.email.trim(),
      preferredCuisine: form.preferredCuisine,
      dietaryPreference: form.dietaryPreference,
      notifications: form.notifications,
    });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  };

  const tabs = [
    ["personal", User, "Personal information"],
    ["preferences", Shield, "Food preferences"],
    ["notifications", Bell, "Notifications"],
    ["privacy", LockKeyhole, "Privacy and account"],
  ];

  const handleLogout = async () => {
    try {
      await signOutFirebase();
    } finally {
      authService.logout();
      setAuthenticated(false);
      navigate("/login", { replace: true });
    }
  };

  return (
    <>
      <PageHead
        eyebrow="ACCOUNT"
        title="My profile"
        description="Manage your personal details and OMYRA preferences."
      />

      <div className="profile-layout">
        <aside className="profile-card">
          <div className="profile-avatar-wrap">
            <div className="profile-avatar">{initials}</div>
          </div>
          <h2>{form.name || "OMYRA member"}</h2>
          <p>{form.email}</p>

          <nav aria-label="Profile sections">
            {tabs.map(([id, Icon, label]) => (
              <button
                type="button"
                key={id}
                className={activeTab === id ? "active" : ""}
                onClick={() => setActiveTab(id)}
              >
                <Icon />
                {label}
              </button>
            ))}
          </nav>
        </aside>

        <form className="profile-form" onSubmit={submit}>
          {activeTab === "personal" && (
            <section>
              <h3>Personal information</h3>
              <p className="profile-section-copy">
                Update the details used across your workspace.
              </p>
              <div className="form-grid">
                <label>
                  <span>Full name</span>
                  <input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    autoComplete="name"
                    required
                  />
                </label>
                <label>
                  <span>Email address</span>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                    autoComplete="email"
                    required
                  />
                </label>
              </div>
            </section>
          )}

          {activeTab === "preferences" && (
            <section>
              <h3>Food preferences</h3>
              <p className="profile-section-copy">
                Set the defaults that fit how you plan and explore meals.
              </p>
              <div className="form-grid">
                <label>
                  <span>Preferred cuisine</span>
                  <select
                    value={form.preferredCuisine}
                    onChange={(e) =>
                      setForm({ ...form, preferredCuisine: e.target.value })
                    }
                  >
                    <option>West African</option>
                    <option>Nigerian</option>
                    <option>Asian</option>
                    <option>European</option>
                  </select>
                </label>
                <label>
                  <span>Dietary preference</span>
                  <select
                    value={form.dietaryPreference}
                    onChange={(e) =>
                      setForm({ ...form, dietaryPreference: e.target.value })
                    }
                  >
                    <option>Balanced</option>
                    <option>Vegetarian</option>
                    <option>High protein</option>
                    <option>No preference</option>
                  </select>
                </label>
              </div>
              <div className="profile-workspace-summary">
                <strong>Saved in this workspace</strong>
                <span>{savedRecipes.length} saved recipes</span>
                <span>{savedTransformations.length} saved transformations</span>
              </div>
            </section>
          )}

          {activeTab === "notifications" && (
            <section>
              <h3>Notifications</h3>
              <div className="setting-row">
                <div>
                  <strong>Product and food updates</strong>
                  <span>
                    Receive reminders and nutrition insight notifications
                  </span>
                </div>
                <label className="toggle">
                  <input
                    type="checkbox"
                    checked={form.notifications}
                    onChange={(e) =>
                      setForm({ ...form, notifications: e.target.checked })
                    }
                  />
                  <i />
                </label>
              </div>
            </section>
          )}

          {activeTab === "privacy" && (
            <section>
              <h3>Privacy and account</h3>
              <p className="profile-section-copy">
                Your demo workspace is stored only in this browser.
              </p>
              <button
                type="button"
                className="profile-action-link"
                onClick={handleLogout}
              >
                <LogOut /> Logout
              </button>
            </section>
          )}

          <div className="profile-actions">
            {activeTab !== "privacy" && (
              <button className="button primary" type="submit">
                Save changes
              </button>
            )}
            {saved && (
              <span className="saved-message">
                <Check /> Saved
              </span>
            )}
          </div>
        </form>
      </div>
    </>
  );
}
