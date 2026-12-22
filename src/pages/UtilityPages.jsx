import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  ArrowRight,
  Plus,
  Trash2,
  Check,
  User,
  Bell,
  Lock,
  Shield,
  LockKeyhole,
  LogOut,
} from "lucide-react";
import { useStore } from "../store/useStore.js";
import { authService } from "../services/auth/authService.js";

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
  const articles = [
    {
      title: "Understanding macronutrients",
      category: "Macronutrients",
      time: "6 min",
      copy: "Protein, carbohydrate and fat provide different kinds of nutritional function and energy.",
      image:
        "https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=700&q=85",
    },
    {
      title: "How to read a balanced plate",
      category: "Balanced diet",
      time: "5 min",
      copy: "A practical way to consider variety, proportion and food groups across a meal.",
      image:
        "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=700&q=85",
    },
    {
      title: "Fibre in everyday foods",
      category: "Food groups",
      time: "4 min",
      copy: "Learn where fibre naturally occurs and why food diversity matters.",
      image:
        "https://images.unsplash.com/photo-1506484389443-7f01d8d4fca3?auto=format&fit=crop&w=700&q=85",
    },
  ];
  const filtered = articles.filter(
    (a) =>
      (category === "All" || a.category === category) &&
      a.title.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <>
      <PageHead
        eyebrow="NUTRI-GUIDE"
        title="Food and nutrition education"
        description="Reliable, understandable foundations for making sense of food."
      />
      <div className="recipe-toolbar">
        <label className="search-box">
          <Search />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search nutrition topics"
          />
        </label>
      </div>
      <div className="filter-row">
        {[
          "All",
          "Macronutrients",
          "Micronutrients",
          "Balanced diet",
          "Food groups",
          "Food selection",
        ].map((c) => (
          <button
            key={c}
            className={category === c ? "active" : ""}
            onClick={() => setCategory(c)}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="guide-grid">
        {filtered.map((a) => (
          <article className="guide-card" key={a.title}>
            <img src={a.image} alt="" />
            <div>
              <span>
                {a.category} · {a.time}
              </span>
              <h3>{a.title}</h3>
              <p>{a.copy}</p>
              <button onClick={() => setSelected(a)}>
                Read article <ArrowRight size={15} />
              </button>
            </div>
          </article>
        ))}
      </div>
      {selected && (
        <div className="education-modal">
          <button onClick={() => setSelected(null)} aria-label="Close article">
            ×
          </button>
          <span className="section-kicker">{selected.category}</span>
          <h2>{selected.title}</h2>
          <p>
            {selected.copy} OMYRA presents this as general educational context,
            not individual medical advice. References should be checked through
            a configured credible nutrition source.
          </p>
        </div>
      )}
      <div className="education-note">
        <strong>Educational information</strong>
        <p>
          OMYRA content is for general education and is not personalised medical
          advice.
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
  return (
    <>
      <PageHead
        eyebrow="SMART FOOD BASKET"
        title="Food basket"
        description="Organise ingredients and shopping items by category."
      />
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
            {basket.filter((i) => i.purchased).length} / {basket.length}
          </h2>
          <p>items purchased</p>
          <div className="basket-progress">
            <i
              style={{
                width: `${basket.length ? (basket.filter((i) => i.purchased).length / basket.length) * 100 : 0}%`,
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
  const setAuthenticated = useStore((s) => s.setAuthenticated);
  const stored = useStore((s) => s.user);
  const savedRecipes = useStore((s) => s.savedRecipes);
  const savedTransformations = useStore((s) => s.savedTransformations);
  const update = useStore((s) => s.updateProfile);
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

  const logout = () => {
    authService.logout();
    setAuthenticated(false);
    navigate("/login");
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
                onClick={logout}
              >
                <LogOut /> Log out
              </button>
              <button
                type="button"
                className="profile-action-link danger"
                onClick={() => {
                  if (window.confirm("Clear local OMYRA workspace data?")) {
                    localStorage.removeItem("omyra-workspace");
                    authService.logout();
                    setAuthenticated(false);
                    navigate("/login");
                  }
                }}
              >
                <LogOut /> Delete local workspace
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
