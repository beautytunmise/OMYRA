import { useEffect, useRef, useState } from "react";
import { Plus, Trash2, Bell, Search, Utensils } from "lucide-react";
import { useStore } from "../store/useStore.js";
import { searchFoods } from "../data/food/foodDatabase.js";
import { calculateRecipeNutrition } from "../services/nutrition/nutritionCalculator.js";
import "./FeaturePages.css";

// Pages not rewritten here come from your original file.
export {
  FamilyNutrition, NutriScan, FoodSubstitution, FoodStorage, NutriGapAlert,
  RecipeCreator, NutriEducate, FoodRescue, FoodQualityWatch,
} from "./FeaturesBase.jsx";

const PageHead = ({ eyebrow, title, description }) => (
  <div className="page-head">
    <div>
      <span className="section-kicker">{eyebrow}</span>
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
  </div>
);

const findFood = (name) =>
  searchFoods().find((f) => f.name.toLowerCase() === name.trim().toLowerCase());

const energyFor = (record) => {
  const food = findFood(record.name);
  if (!food) return null;
  const totals = calculateRecipeNutrition([
    { name: food.name, qty: record.qty, unit: "g", density: food.density, nutrition: food.nutrition },
  ]);
  return totals.energy ?? null;
};

export function NutriTrack() {
  const records = useStore((s) => s.mealRecords);
  const add = useStore((s) => s.addMealRecord);
  const remove = useStore((s) => s.removeMealRecord);
  const [name, setName] = useState("");
  const [qty, setQty] = useState("300");

  const submit = (event) => {
    event.preventDefault();
    if (!name.trim() || !(Number(qty) > 0)) return;
    add({
      id: "meal-" + Date.now(),
      name: findFood(name)?.name || name.trim(),
      qty: Number(qty),
      unit: "g",
      createdAt: new Date().toISOString(),
    });
    setName("");
  };

  const energies = records.map(energyFor);
  const total = energies.reduce((sum, e) => sum + (e || 0), 0);
  const missing = energies.filter((e) => e === null).length;
  const today = new Date().toDateString();
  const todayTotal = records.reduce((sum, record) => {
    if (new Date(record.createdAt).toDateString() !== today) return sum;
    return sum + (energyFor(record) || 0);
  }, 0);

  return (
    <>
      <PageHead eyebrow="NUTRI-TRACK" title="Meal records"
        description="Track meal quantities. This demo does not make medical assessments." />
      <div className="track-overview">
        <div><span className="section-kicker">TODAY</span><strong>{Math.round(todayTotal)} <small>kcal est.</small></strong><p>Estimated energy logged today</p></div>
        <div><span className="section-kicker">ALL RECORDS</span><strong>{records.length}</strong><p>{records.length === 1 ? "meal record" : "meal records"} saved</p></div>
        <div><span className="section-kicker">DATA COVERAGE</span><strong>{records.length ? Math.round(((records.length - missing) / records.length) * 100) : 0}%</strong><p>{missing ? `${missing} record${missing === 1 ? "" : "s"} need food data` : "All records have estimates"}</p></div>
      </div>
      <div className="feature-two-column">
        <section>
          <form className="basket-form" onSubmit={submit}>
            <label>
              <span>Meal or food</span>
              <input list="food-names" value={name} required
                placeholder="Start typing a food" onChange={(e) => setName(e.target.value)} />
              <datalist id="food-names">
                {searchFoods().map((f) => <option key={f.id} value={f.name} />)}
              </datalist>
            </label>
            <label>
              <span>Quantity (g)</span>
              <input type="number" min="1" inputMode="numeric" required
                value={qty} onChange={(e) => setQty(e.target.value)} />
            </label>
            <button type="submit" className="button primary"><Plus size={16} /> Add record</button>
          </form>
          <div className="record-list">
            {records.length === 0 ? (
              <div className="empty-state">
                <Utensils />
                <h3>No meal records</h3>
                <p>Add your first meal above.</p>
              </div>
            ) : (
              records.map((r, i) => (
                <div className="record-row" key={r.id}>
                  <div>
                    <strong>{r.name}</strong>
                    <span>
                      {r.qty} g · {energies[i] === null ? "no energy data" : `${Math.round(energies[i])} kcal est.`}
                      · {new Date(r.createdAt).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}
                    </span>
                  </div>
                  <button className="icon-button danger" onClick={() => remove(r.id)}
                    aria-label={`Delete ${r.name}`}>
                    <Trash2 />
                  </button>
                </div>
              ))
            )}
          </div>
        </section>
        <aside className="basket-summary">
          <span className="section-kicker">TOTAL FOR ALL RECORDS</span>
          <h2>{Math.round(total)} <small>kcal est.</small></h2>
          <p>
            Estimated from the demo food database.
            {missing > 0 && ` ${missing} record(s) without data are not counted.`}
          </p>
        </aside>
      </div>
    </>
  );
}

export function FeedingAlarm() {
  const reminders = useStore((s) => s.reminders);
  const add = useStore((s) => s.addReminder);
  const update = useStore((s) => s.updateReminder);
  const remove = useStore((s) => s.removeReminder);
  const [label, setLabel] = useState("Breakfast");
  const [time, setTime] = useState("07:30");
  const [message, setMessage] = useState("");
  const fired = useRef(new Set());

  useEffect(() => {
    const check = () => {
      const now = new Date();
      const current = now.toTimeString().slice(0, 5);
      reminders.forEach((r) => {
        const key = `${r.id}-${now.toDateString()}-${r.time}`;
        if (!r.enabled || r.time !== current || fired.current.has(key)) return;
        fired.current.add(key);
        setMessage(`Time for ${r.label}.`);
        try {
          if (window.Notification?.permission === "granted") new Notification(`Time for ${r.label}`);
        } catch {
          // Some mobile browsers block this; the on-page message still shows.
        }
      });
    };
    check();
    const timer = setInterval(check, 10000);
    return () => clearInterval(timer);
  }, [reminders]);

  const submit = (event) => {
    event.preventDefault();
    if (!label.trim() || !time) return;
    add({ id: "reminder-" + Date.now(), label: label.trim(), time, enabled: true });
    setMessage(`Reminder set for ${time}.`);
  };

  const enableNotifications = async () => {
    if (!("Notification" in window)) {
      setMessage("This browser does not support notifications. Reminders will show on this page.");
      return;
    }
    const permission = await Notification.requestPermission();
    setMessage(permission === "granted"
      ? "Notifications are on."
      : "Notifications are off. You can allow them in your browser settings.");
  };

  return (
    <>
      <PageHead eyebrow="FEEDING ALARM" title="Meal reminders"
        description="Reminders only sound while this page is open." />
      <section>
        <form className="basket-form" onSubmit={submit}>
          <label>
            <span>Reminder</span>
            <input value={label} required onChange={(e) => setLabel(e.target.value)} />
          </label>
          <label>
            <span>Time</span>
            <input type="time" value={time} required onChange={(e) => setTime(e.target.value)} />
          </label>
          <button className="button primary"><Plus size={16} /> Add reminder</button>
        </form>
        <button className="text-button" onClick={enableNotifications}>
          <Bell size={15} /> Enable browser notifications
        </button>
        {message && <p className="fp-message" role="status">{message}</p>}
        <div className="record-list">
          {reminders.length === 0 && <p>No reminders yet.</p>}
          {reminders.map((r) => (
            <div className="record-row" key={r.id}>
              <label className="toggle">
                <input type="checkbox" checked={r.enabled} aria-label={`Turn on ${r.label}`}
                  onChange={(e) => update(r.id, { enabled: e.target.checked })} />
                <i />
              </label>
              <div>
                <strong>{r.label}</strong>
                <span>{r.time}</span>
              </div>
              <button className="icon-button danger" onClick={() => remove(r.id)}
                aria-label={`Delete ${r.label}`}>
                <Trash2 />
              </button>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

export function FoodIntelligence() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(() => searchFoods()[0]);
  const [compare, setCompare] = useState(() => searchFoods()[1]);
  const results = searchFoods(query);
  const show = (food, key) =>
    food.nutrition[key] == null ? "Unavailable" : `${food.nutrition[key]} ${key === "energy" ? "kcal" : "g"}`;

  return (
    <>
      <PageHead eyebrow="FOOD INTELLIGENCE" title="Food search and comparison"
        description="Pick a food, set it as the comparison item, then pick another." />
      <div className="recipe-toolbar">
        <label className="search-box">
          <Search />
          <input type="search" value={query} aria-label="Search foods"
            placeholder="Search foods and alternatives" onChange={(e) => setQuery(e.target.value)} />
        </label>
      </div>
      <div className="feature-two-column">
        <section className="food-results">
          {results.length === 0 && <p>No food matches “{query}”.</p>}
          {results.map((food) => (
            <button type="button" key={food.id} aria-pressed={selected.id === food.id}
              className={selected.id === food.id ? "active" : ""} onClick={() => setSelected(food)}>
              <div>
                <strong>{food.name}</strong>
                <span>{food.category}, {food.preparationState}</span>
              </div>
              <span className="status-chip">{food.status}</span>
            </button>
          ))}
        </section>
        <aside className="nutrition-panel">
          <span className="section-kicker">SELECTED FOOD</span>
          <h2>{selected.name}</h2>
          <div className="macro-list">
            {Object.keys(selected.nutrition).map((key) => (
              <div key={key}><span>{key}</span><strong>{show(selected, key)}</strong></div>
            ))}
          </div>
          <p>Source: {selected.sourceReference}</p>
          <button type="button" className="button cream full" onClick={() => setCompare(selected)}>
            Use as comparison item
          </button>
          <small className="data-note">Reference values per {selected.referenceServing}{selected.unit}. Confirm against a verified food-composition source before clinical use.</small>
        </aside>
      </div>
      {compare && (
        <div className="fp-compare">
          <table>
            <thead>
              <tr><th>Nutrient</th><th>{selected.name}</th><th>{compare.name}</th></tr>
            </thead>
            <tbody>
              {Object.keys(selected.nutrition).map((key) => (
                <tr key={key}>
                  <th>{key}</th><td>{show(selected, key)}</td><td>{show(compare, key)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
