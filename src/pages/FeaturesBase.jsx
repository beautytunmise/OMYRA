import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Plus,
  Trash2,
  Bell,
  Users,
  Camera,
  ShieldCheck,
  Utensils,
  Check,
  ArrowRight,
  ArrowLeftRight,
  RefreshCw,
} from "lucide-react";
import { useStore } from "../store/useStore.js";
import foodCollectionImage from "../assets/recipes/vegetable-stir-fry.jpg";
import { searchFoods } from "../data/food/foodDatabase.js";
import {
  calculateNutritionPerServing,
  calculateRecipeNutrition,
  compareNutrition,
} from "../services/nutrition/nutritionCalculator.js";
import { createWorker } from "tesseract.js";

const PageHead = ({ eyebrow, title, description }) => (
  <div className="page-head">
    <div>
      {eyebrow && <span className="section-kicker">{eyebrow}</span>}
      <h1>{title}</h1>
      {description && <p>{description}</p>}
    </div>
  </div>
);

const cleanOcrText = (value) =>
  value
    .split(/\r?\n/)
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter((line, index, lines) => line.length > 1 && lines.indexOf(line) === index)
    .join("\n");

const foodTerms = [
  "nutrition", "ingredients", "calories", "energy", "protein", "fat",
  "carbohydrate", "carbs", "fibre", "fiber", "sodium", "serving", "food",
];

const findLocalFoodMatches = (text) => {
  const normalized = text.toLowerCase();
  return searchFoods()
    .map((food) => ({
      ...food,
      matchScore: [food.name, ...(food.altNames || [])].reduce(
        (score, name) => score || (normalized.includes(name.toLowerCase()) ? 1 : 0),
        0,
      ),
    }))
    .filter((food) => food.matchScore > 0)
    .slice(0, 6);
};

export function NutriTrack() {
  const records = useStore((s) => s.mealRecords);
  const add = useStore((s) => s.addMealRecord);
  const remove = useStore((s) => s.removeMealRecord);
  const [name, setName] = useState("Jollof Rice");
  const [qty, setQty] = useState(300);
  const submit = (event) => {
    event.preventDefault();
    add({
      id: "meal-" + Date.now(),
      name,
      qty: Number(qty) || 0,
      unit: "g",
      createdAt: new Date().toISOString(),
    });
  };
  const total = records.reduce((sum, r) => sum + (r.qty || 0) * 3.5, 0);
  return (
    <>
      <PageHead
        eyebrow="NUTRI-TRACK"
        title="Meal records"
        description="Track locally entered meal quantities. This demo does not make medical assessments."
      />
      <div className="feature-two-column">
        <section>
          <form className="basket-form" onSubmit={submit}>
            <label>
              <span>Meal or food</span>
              <input value={name} onChange={(e) => setName(e.target.value)} />
            </label>
            <label>
              <span>Quantity (g)</span>
              <input
                type="number"
                min="1"
                value={qty}
                onChange={(e) => setQty(e.target.value)}
              />
            </label>
            <button className="button primary">
              <Plus size={16} /> Add record
            </button>
          </form>
          <div className="record-list">
            {records.length === 0 ? (
              <div className="empty-state">
                <Utensils />
                <h3>No meal records</h3>
                <p>Add an entry to begin this local tracking period.</p>
              </div>
            ) : (
              records.map((r) => (
                <div className="record-row" key={r.id}>
                  <div>
                    <strong>{r.name}</strong>
                    <span>
                      {r.qty} g · {new Date(r.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <button
                    className="icon-button danger"
                    onClick={() => remove(r.id)}
                    aria-label="Delete meal record"
                  >
                    <Trash2 />
                  </button>
                </div>
              ))
            )}
          </div>
        </section>
        <aside className="basket-summary">
          <span className="section-kicker">LOCAL PERIOD TOTAL</span>
          <h2>
            {Math.round(total)} <small>kcal est.</small>
          </h2>
          <p>
            This value is an illustrative multiplier, not a verified nutritional
            result.
          </p>
        </aside>
      </div>
    </>
  );
}

export function FamilyNutrition() {
  const profiles = useStore((s) => s.familyProfiles);
  const add = useStore((s) => s.addFamilyProfile);
  const remove = useStore((s) => s.removeFamilyProfile);
  const [name, setName] = useState("");
  const submit = (event) => {
    event.preventDefault();
    if (!name.trim()) return;
    add({
      id: "family-" + Date.now(),
      name: name.trim(),
      preference: "Balanced",
    });
    setName("");
  };
  return (
    <>
      <PageHead
        eyebrow="FAMILY NUTRITION"
        title="Family profiles"
        description="Create general meal-planning profiles. Avoid entering sensitive medical information."
      />
      <form className="basket-form family-form" onSubmit={submit}>
        <label>
          <span>Profile name</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Household meal plan"
          />
        </label>
        <button className="button primary">
          <Users size={16} /> Add profile
        </button>
      </form>
      <div className="family-grid">
        {profiles.map((profile) => (
          <article className="family-card" key={profile.id}>
            <div className="profile-avatar">
              {profile.name.slice(0, 1).toUpperCase()}
            </div>
            <h3>{profile.name}</h3>
            <p>{profile.preference} preference</p>
            <button
              className="icon-button danger"
              onClick={() => remove(profile.id)}
              aria-label="Remove profile"
            >
              <Trash2 />
            </button>
          </article>
        ))}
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
  const submit = (event) => {
    event.preventDefault();
    add({ id: "reminder-" + Date.now(), label, time, enabled: true });
  };
  const requestNotifications = async () => {
    if (!("Notification" in window)) {
      alert(
        "Browser notifications are not supported here. The reminder will remain visible in the app.",
      );
      return;
    }
    await Notification.requestPermission();
  };
  return (
    <>
      <PageHead
        eyebrow="FEEDING ALARM"
        title="Meal reminders"
        description="Create schedule reminders with browser notification support when available."
      />
      <div className="feature-two-column">
        <section>
          <form className="basket-form" onSubmit={submit}>
            <label>
              <span>Reminder</span>
              <input value={label} onChange={(e) => setLabel(e.target.value)} />
            </label>
            <label>
              <span>Time</span>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
              />
            </label>
            <button className="button primary">
              <Plus size={16} /> Add reminder
            </button>
          </form>
          <button className="text-button" onClick={requestNotifications}>
            <Bell size={15} /> Enable browser notifications
          </button>
          <div className="record-list">
            {reminders.map((r) => (
              <div className="record-row" key={r.id}>
                <label className="toggle">
                  <input
                    type="checkbox"
                    checked={r.enabled}
                    onChange={(e) =>
                      update(r.id, { enabled: e.target.checked })
                    }
                  />
                  <i />
                </label>
                <div>
                  <strong>{r.label}</strong>
                  <span>{r.time}</span>
                </div>
                <button
                  className="icon-button danger"
                  onClick={() => remove(r.id)}
                >
                  <Trash2 />
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}

export function FoodIntelligence() {
  const [query, setQuery] = useState("");
  const foods = searchFoods();
  const [selected, setSelected] = useState(() => foods[0] ?? null);
  const [compare, setCompare] = useState(() => foods[1] ?? null);
  const results = searchFoods(query);

  const formatNutrient = (key, value) => {
    if (value == null) return "Not available";
    return `${Number(value).toFixed(key === "energy" ? 0 : 1)} ${key === "energy" ? "kcal" : "g"}`;
  };

  return (
    <div className="food-intelligence">
      <PageHead
        eyebrow="FOOD INTELLIGENCE"
        title="Food composition"
        description="Explore reference nutrition data and compare foods on the same serving basis."
      />
      <div className="food-search-row">
        <label className="search-box">
          <Search />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search foods, categories, or preparation"
            aria-label="Search the food database"
          />
        </label>
        <span className="food-result-count">{results.length} {results.length === 1 ? "food" : "foods"}</span>
      </div>
      <div className="food-intelligence-layout">
        <section className="food-catalog" aria-label="Food results">
          <div className="food-catalog-heading">
            <div><span className="section-kicker">FOOD DATABASE</span><strong>Browse foods</strong></div>
            <span>Reference / 100 g</span>
          </div>
          {results.length === 0 ? (
            <div className="food-empty-state"><Search /><strong>No matching foods</strong><span>Try a different food name or category.</span></div>
          ) : results.map((food) => (
            <article className={`food-catalog-row${selected?.id === food.id ? " is-selected" : ""}`} key={food.id}>
              <button
                type="button"
                className="food-select-button"
                aria-pressed={selected?.id === food.id}
                onClick={() => setSelected(food)}
              >
                <span className="food-select-copy"><strong>{food.name}</strong><span>{food.category} · {food.preparationState}</span></span>
                <span className="food-energy">{formatNutrient("energy", food.nutrition.energy)}</span>
              </button>
              <button
                type="button"
                className="food-compare-button"
                aria-label={`Compare ${food.name}`}
                aria-pressed={compare?.id === food.id}
                onClick={() => setCompare(food)}
                title={`Compare ${food.name}`}
              ><ArrowLeftRight size={15} /><span>{compare?.id === food.id ? "Comparing" : "Compare"}</span></button>
            </article>
          ))}
        </section>

        {selected ? (
          <aside className="food-detail-panel" aria-live="polite">
            <div className="food-detail-topline"><span className="section-kicker">SELECTED FOOD</span><span className="food-source-badge">USDA reference</span></div>
            <h2>{selected.name}</h2>
            <p className="food-detail-subtitle">{selected.category} <span>·</span> {selected.preparationState}</p>
            <div className="food-meta-grid">
              <div><span>Preparation</span><strong>{selected.preparationState}</strong></div>
              <div><span>Region</span><strong>{selected.region}</strong></div>
              <div><span>Serving basis</span><strong>{selected.referenceServing} {selected.unit}</strong></div>
            </div>
            <div className="food-nutrients">
              <div className="food-nutrients-heading"><strong>Nutrition</strong><span>per {selected.referenceServing} {selected.unit}</span></div>
              {Object.entries(selected.nutrition).map(([key, value]) => (
                <div className="food-nutrient-row" key={key}><span>{key}</span><strong>{formatNutrient(key, value)}</strong></div>
              ))}
            </div>
            <p className="food-source-note">{selected.sourceReference}. Actual values vary by variety, brand, and preparation.</p>
          </aside>
        ) : (
          <aside className="food-detail-panel food-no-selection"><Search /><strong>Select a food to view its nutrition profile.</strong></aside>
        )}
      </div>
      {compare && selected && (
        <section className="food-comparison" aria-label="Nutrient comparison">
          <div className="food-comparison-heading"><div><span className="section-kicker">SIDE-BY-SIDE</span><h2>Nutrition comparison</h2></div><span>Per 100 g</span></div>
          {selected.id === compare.id ? (
            <p className="food-comparison-prompt">Choose “Compare” beside another food to see the differences.</p>
          ) : (
            <div className="food-comparison-table-wrap">
              <table className="food-comparison-table">
                <thead><tr><th scope="col">Nutrient</th><th scope="col">{selected.name}</th><th scope="col">{compare.name}</th></tr></thead>
                <tbody>{Object.keys(selected.nutrition).map((key) => (
                  <tr key={key}><th scope="row">{key}</th><td>{formatNutrient(key, selected.nutrition[key])}</td><td>{formatNutrient(key, compare.nutrition[key])}</td></tr>
                ))}</tbody>
              </table>
            </div>
          )}
          <p className="food-comparison-footnote">Generic food-composition references; not a substitute for product labels or individualized nutrition advice.</p>
        </section>
      )}
    </div>
  );
}

export function NutriScan() {
  const [preview, setPreview] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [extractedText, setExtractedText] = useState("");
  const [labels, setLabels] = useState([]);
  const [matchedFoods, setMatchedFoods] = useState([]);
  const fileInputRef = useRef(null);

  const customEndpoint = import.meta.env.VITE_NUTRI_SCAN_ENDPOINT;

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const resizeImage = (file) =>
    new Promise((resolve, reject) => {
      const image = new Image();
      const source = URL.createObjectURL(file);

      image.onload = () => {
        const maxSize = 1600;
        const scale = Math.min(
          1,
          maxSize / Math.max(image.width, image.height),
        );
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);
        canvas
          .getContext("2d")
          .drawImage(image, 0, 0, canvas.width, canvas.height);

        canvas.toBlob(
          (blob) => {
            URL.revokeObjectURL(source);
            blob
              ? resolve(blob)
              : reject(new Error("The selected image could not be processed."));
          },
          "image/jpeg",
          0.88,
        );
      };

      image.onerror = () => {
        URL.revokeObjectURL(source);
        reject(new Error("The selected image could not be read."));
      };
      image.src = source;
    });

  const blobToBase64 = (blob) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result).split(",")[1]);
      reader.onerror = () =>
        reject(new Error("The image could not be encoded."));
      reader.readAsDataURL(blob);
    });

  const fileChanged = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError("");
    setExtractedText("");
    setLabels([]);
    setMatchedFoods([]);

    if (!file.type.startsWith("image/")) {
      setError("Choose a valid image file.");
      event.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("Choose an image smaller than 10 MB.");
      event.target.value = "";
      return;
    }

    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
    setStatus("ready");
  };

  const clearScan = () => {
    setSelectedFile(null);
    setPreview("");
    setStatus("idle");
    setError("");
    setExtractedText("");
    setLabels([]);
    setMatchedFoods([]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const analyseImage = async () => {
    if (!selectedFile) {
      setError("Select an image before analysing.");
      return;
    }

    setStatus("analysing");
    setError("");

    try {
      const imageBlob = await resizeImage(selectedFile);
      let resultText = "";
      let resultLabels = [];
      let ocrConfidence = 0;

      if (customEndpoint) {
        const formData = new FormData();
        formData.append("image", imageBlob, "scan.jpg");

        const response = await fetch(customEndpoint, {
          method: "POST",
          body: formData,
        });

        if (!response.ok) {
          throw new Error(`Image analysis failed (${response.status}).`);
        }

        const result = await response.json();
        resultText = result.text || result.fullText || "";
        const providerLabels = Array.isArray(result.labels)
          ? result.labels
          : Array.isArray(result.entities)
            ? result.entities
            : [];

        resultLabels = providerLabels
          .map((label) =>
            typeof label === "string"
              ? { name: label, score: null }
              : {
                  name: label.name || label.description || "",
                  score: label.score ?? label.confidence ?? null,
                },
          )
          .filter((label) => label.name);
      } else {
        const worker = await createWorker("eng");
        try {
          const result = await worker.recognize(imageBlob);
          resultText = result.data.text?.trim() || "";
          ocrConfidence = result.data.confidence || 0;
        } finally {
          await worker.terminate();
        }
      }

      resultText = cleanOcrText(resultText);
      const localMatches = findLocalFoodMatches(resultText);
      const containsFoodLanguage = foodTerms.some((term) =>
        resultText.toLowerCase().includes(term),
      );

      if (!resultText && localMatches.length === 0) {
        throw new Error(
          "No readable food or nutrition-label content was found. Upload a clear photo of food or a nutrition label.",
        );
      }

      if (ocrConfidence < 18 && localMatches.length === 0 && !containsFoodLanguage) {
        throw new Error(
          "This image could not be verified as food content. Try a sharper, well-lit photo of the dish or its label.",
        );
      }

      setExtractedText(resultText);
      setLabels(resultLabels);

      const textSource = [
        resultText,
        ...resultLabels.map((label) => label.name),
      ]
        .join(" ")
        .toLowerCase();

      setMatchedFoods(localMatches);
      setStatus("complete");
    } catch (caught) {
      setStatus("error");
      setError(caught?.message || "The image could not be analysed.");
    }
  };

  return (
    <>
      <PageHead
        eyebrow="NUTRI-SCAN"
        title="Image analysis"
        description="Read food and nutrition-label text privately in your browser, then match it against the local food database."
      />

      <div className="scan-layout">
        <section>
          {!preview ? (
            <label className="scan-upload">
              <Camera />
              <strong>Upload a food or label image</strong>
              <span>PNG, JPG or WEBP · Maximum 10 MB</span>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                capture="environment"
                onChange={fileChanged}
              />
            </label>
          ) : (
            <div className="scan-preview-panel">
              <img
                className="scan-preview"
                src={preview}
                alt="Selected scan preview"
              />
              <div className="scan-preview-actions">
                <button
                  type="button"
                  className="button secondary compact"
                  onClick={() => fileInputRef.current?.click()}
                >
                  Replace image
                </button>
                <button
                  type="button"
                  className="icon-button danger"
                  onClick={clearScan}
                  aria-label="Remove selected image"
                >
                  <Trash2 />
                </button>
              </div>
              <input
                ref={fileInputRef}
                className="scan-hidden-input"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                capture="environment"
                onChange={fileChanged}
              />
            </div>
          )}

          {error && (
            <div className="form-error scan-error" role="alert">
              {error}
            </div>
          )}

          {preview && (
            <button
              type="button"
              className="button primary full scan-analyse"
              onClick={analyseImage}
              disabled={status === "analysing"}
            >
              {status === "analysing" ? "Analysing image..." : "Analyse image"}
            </button>
          )}

          {status === "complete" && (
            <div className="scan-results">
              {extractedText && (
                <section>
                  <span className="section-kicker">EXTRACTED TEXT</span>
                  <p className="scan-extracted-text">{extractedText}</p>
                </section>
              )}

              {labels.length > 0 && (
                <section>
                  <span className="section-kicker">DETECTED LABELS</span>
                  <div className="scan-label-list">
                    {labels.slice(0, 8).map((label) => (
                      <span key={label.name}>
                        {label.name}
                        {label.score != null &&
                          ` ${Math.round(label.score * 100)}%`}
                      </span>
                    ))}
                  </div>
                </section>
              )}

              {matchedFoods.length > 0 && (
                <section>
                  <span className="section-kicker">LOCAL FOOD MATCHES</span>
                  {matchedFoods.map((food) => (
                    <div className="scan-food-match" key={food.id}>
                      <div>
                        <strong>{food.name}</strong>
                        <span>{food.category}</span>
                      </div>
                      <b>{food.nutrition.energy} kcal / 100g</b>
                    </div>
                  ))}
                </section>
              )}

              {!extractedText &&
                labels.length === 0 &&
                matchedFoods.length === 0 && (
                  <p>No readable food or nutrition information was detected.</p>
                )}
            </div>
          )}
        </section>
      </div>
    </>
  );
}

export function FoodSubstitution() {
  const foods = searchFoods();
  const [selectedId, setSelectedId] = useState(() => foods[0]?.id ?? "");
  const [alternativeId, setAlternativeId] = useState("");
  const selected = foods.find((food) => food.id === selectedId) ?? foods[0] ?? null;
  const alternatives = selected
    ? foods.filter((food) => food.category === selected.category && food.id !== selected.id)
    : [];
  const alternative = alternatives.find((food) => food.id === alternativeId) ?? alternatives[0] ?? null;
  const nutrients = [
    ["Energy", "energy", "kcal"],
    ["Protein", "protein", "g"],
    ["Carbohydrates", "carbohydrates", "g"],
    ["Fat", "fat", "g"],
    ["Fibre", "fibre", "g"],
  ];
  const comparison = selected && alternative
    ? compareNutrition(
        [{ ...selected, qty: selected.referenceServing, unit: selected.unit }],
        [{ ...alternative, qty: selected.referenceServing, unit: alternative.unit }],
      )
    : null;
  const formatNutrient = (value, key) =>
    typeof value === "number" ? value.toFixed(key === "energy" ? 0 : 1) : "Unavailable";
  const formatChange = (value, key) => {
    if (typeof value !== "number") return "Unavailable";
    const sign = value > 0 ? "+" : value < 0 ? "−" : "";
    return `${sign}${formatNutrient(Math.abs(value), key)}`;
  };

  return (
    <div className="food-substitution">
      <PageHead
        eyebrow="FOOD SUBSTITUTION"
        title="Find a practical food swap"
        description="Compare generic food-composition references and consider how each option fits your recipe."
      />

      <div className="substitution-workspace">
        <label className="substitution-source">
          <span>Starting food</span>
          <select
            value={selected?.id ?? ""}
            disabled={!foods.length}
            onChange={(event) => {
              setAlternativeId("");
              setSelectedId(event.target.value);
            }}
          >
            {foods.map((food) => <option value={food.id} key={food.id}>{food.name}</option>)}
          </select>
          {selected && <small>{selected.category} · {selected.preparationState}</small>}
        </label>
        <section className="substitution-candidate-section" aria-label="Alternative foods">
          <div className="substitution-section-heading">
            <div><span className="section-kicker">CATEGORY MATCHES</span><strong>{selected?.category ?? "Food alternatives"}</strong></div>
            <span>{alternatives.length} {alternatives.length === 1 ? "option" : "options"}</span>
          </div>
          {alternatives.length ? (
            <div className="substitution-candidates">
              {alternatives.map((food) => (
                <button
                  type="button"
                  className={`substitution-card${alternative?.id === food.id ? " active" : ""}`}
                  key={food.id}
                  aria-pressed={alternative?.id === food.id}
                  onClick={() => setAlternativeId(food.id)}
                >
                  <span className="substitution-card-label">{food.preparationState}</span>
                  <h3>{food.name}</h3>
                  <strong>{formatNutrient(food.nutrition.energy, "energy")} <small>kcal / 100 g</small></strong>
                  <span className="substitution-card-region">{food.region}</span>
                  <small>{alternative?.id === food.id ? "Selected for comparison" : "Compare this food"}</small>
                </button>
              ))}
            </div>
          ) : (
            <div className="substitution-empty-state">
              <strong>No same-category options in this reference set</strong>
              <span>Choose another starting food to explore available comparisons.</span>
            </div>
          )}
        </section>
      </div>

      {selected && alternative && (
        <section className="substitution-detail" aria-label={`Nutrition comparison: ${selected.name} and ${alternative.name}`}>
          <div className="substitution-detail-heading">
            <div><span className="section-kicker">NUTRIENT COMPARISON</span><h2>{selected.name} <small>and</small> {alternative.name}</h2></div>
            <span className="substitution-serving">Equal weight · per 100 g</span>
          </div>
          <div className="substitution-food-meta">
            <span><strong>{selected.name}</strong> · {selected.preparationState}</span>
            <span><strong>{alternative.name}</strong> · {alternative.preparationState}</span>
          </div>
          <div className="substitution-table-wrap">
            <table className="substitution-table">
              <thead><tr><th scope="col">Nutrient</th><th scope="col">{selected.name}</th><th scope="col">{alternative.name}</th><th scope="col">Difference</th></tr></thead>
              <tbody>{nutrients.map(([label, key, unit]) => {
                const change = comparison?.[key]?.difference;
                const percentage = comparison?.[key]?.percentage;
                return (
                  <tr key={key}>
                    <th scope="row">{label}</th>
                    <td>{formatNutrient(selected.nutrition[key], key)} <small>{unit}</small></td>
                    <td>{formatNutrient(alternative.nutrition[key], key)} <small>{unit}</small></td>
                    <td><strong>{formatChange(change, key)} <small>{unit}</small></strong>{typeof percentage === "number" && <span>{percentage > 0 ? "+" : ""}{percentage.toFixed(0)}%</span>}</td>
                  </tr>
                );
              })}</tbody>
            </table>
          </div>
          <p className="substitution-context-note">Same-category foods are comparison candidates, not guaranteed one-to-one recipe replacements. Consider texture, cooking time, allergies, dietary needs, and portion size. Reference values are generic and rounded; preparation and variety affect actual nutrition.</p>
          <a className="substitution-source-link" href="https://fdc.nal.usda.gov/" target="_blank" rel="noreferrer">Reference source: USDA FoodData Central <ArrowRight size={14} /></a>
        </section>
      )}
    </div>
  );
}

export function FoodStorage() {
  const [category, setCategory] = useState("Vegetables");
  const guidance = {
    Vegetables:
      "Keep leafy vegetables cool and dry. Follow official local food-safety guidance for storage times.",
    Fruits:
      "Store whole fruit according to type; refrigerate cut fruit promptly.",
    Protein:
      "Keep perishable protein foods refrigerated or frozen and observe safe temperatures.",
    Grains:
      "Store grains in a cool, dry, sealed container to limit pests and moisture.",
  };
  return (
    <>
      <PageHead
        eyebrow="FOOD STORAGE INTELLIGENCE"
        title="Storage and preservation"
        description="General food-safety education, not a guarantee of food condition."
      />
      <label className="search-box">
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          {Object.keys(guidance).map((key) => (
            <option key={key}>{key}</option>
          ))}
        </select>
      </label>
      <div className="summary-band">
        <div>
          <span className="section-kicker">GENERAL GUIDANCE</span>
          <h2>{category}</h2>
          <p>{guidance[category]}</p>
        </div>
        <ShieldCheck />
      </div>
    </>
  );
}

export function NutriGapAlert() {
  const records = useStore((s) => s.mealRecords);
  const foods = searchFoods();
  const nutrients = [
    ["Energy", "energy", "kcal"],
    ["Protein", "protein", "g"],
    ["Carbohydrates", "carbohydrates", "g"],
    ["Fat", "fat", "g"],
    ["Fibre", "fibre", "g"],
  ];
  const analyzedRecords = records.map((record) => {
    const name = String(record.name || "").trim().toLowerCase();
    const food = foods.find((item) => [item.name, ...(item.altNames || [])]
      .some((foodName) => foodName.toLowerCase() === name));
    const quantity = Number(record.qty);
    const validQuantity = Number.isFinite(quantity) && quantity > 0;
    const totals = food && validQuantity
      ? calculateRecipeNutrition([{
          ...food,
          qty: quantity,
          unit: record.unit || "g",
        }])
      : null;
    return { ...record, food, totals };
  });
  const matchedRecords = analyzedRecords.filter((record) => record.totals);
  const unmatchedRecords = analyzedRecords.filter((record) => !record.totals);
  const coverage = records.length ? Math.round((matchedRecords.length / records.length) * 100) : 0;
  const loggedDays = new Set(records.map((record) => {
    const timestamp = Date.parse(record.createdAt);
    return Number.isFinite(timestamp) ? new Date(timestamp).toDateString() : null;
  }).filter(Boolean)).size;
  const matchedDays = new Set(matchedRecords.map((record) => {
    const timestamp = Date.parse(record.createdAt);
    return Number.isFinite(timestamp) ? new Date(timestamp).toDateString() : null;
  }).filter(Boolean)).size;
  const totals = nutrients.reduce((result, [, key]) => {
    result[key] = matchedRecords.reduce((sum, record) => sum + (record.totals[key] ?? 0), 0);
    return result;
  }, {});
  const formatNutrient = (value, key) =>
    typeof value === "number"
      ? value.toLocaleString(undefined, { maximumFractionDigits: key === "energy" ? 0 : 1 })
      : "Unavailable";
  const statusTitle = !records.length
    ? "No meal data to assess"
    : unmatchedRecords.length
      ? "Some food records need a reference match"
      : "All saved foods matched to reference data";

  return (
    <div className="gap-alert-page">
      <PageHead
        eyebrow="NUTRI-GAP ALERT"
        title="Nutrition data coverage"
        description="Review what your saved meal records can estimate, and where the data is incomplete."
      />

      <section className={`gap-alert-status${unmatchedRecords.length ? " has-gaps" : ""}`} aria-live="polite">
        <div>
          <span className="section-kicker">RECORD MATCHING</span>
          <h2>{statusTitle}</h2>
          <p>{!records.length
            ? "Log meals in Nutri-Track to create a reference-based summary. No intake pattern is inferred from an empty log."
            : `${matchedRecords.length} of ${records.length} saved meal entries match a food reference. Unmatched entries are excluded from nutrient estimates.`}</p>
          {!records.length && <Link className="gap-alert-link" to="/dashboard/track">Open Nutri-Track <ArrowRight size={15} /></Link>}
        </div>
        <div className="gap-alert-score"><strong>{coverage}%</strong><span>matched records</span></div>
      </section>

      <section className="gap-alert-stats" aria-label="Meal data summary">
        <article><span>MEAL ENTRIES</span><strong>{records.length}</strong><p>All saved records</p></article>
        <article><span>LOGGED DAYS</span><strong>{loggedDays}</strong><p>Distinct dates recorded</p></article>
        <article><span>UNMATCHED</span><strong>{unmatchedRecords.length}</strong><p>Not included in estimates</p></article>
      </section>

      <div className="gap-alert-content">
        <section className="gap-alert-nutrients">
          <div className="gap-alert-heading">
            <div><span className="section-kicker">ESTIMATED INTAKE</span><h2>Known nutrient totals</h2></div>
            <span>Matched entries only</span>
          </div>
          <div className="gap-alert-table-wrap">
            <table className="gap-alert-table">
              <thead><tr><th scope="col">Nutrient</th><th scope="col">All matched entries</th><th scope="col">Per matched logged day</th></tr></thead>
              <tbody>{nutrients.map(([label, key, unit]) => (
                <tr key={key}>
                  <th scope="row">{label}</th>
                  <td data-label="All matched entries">{matchedRecords.length ? formatNutrient(totals[key], key) : "—"} <small>{matchedRecords.length ? unit : ""}</small></td>
                  <td data-label="Per matched logged day">{matchedDays ? formatNutrient(totals[key] / matchedDays, key) : "—"} <small>{matchedDays ? unit : ""}</small></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
          <p className="gap-alert-footnote">Per-day values include only days with at least one matched food. Unmatched meals and unrecorded foods are not counted.</p>
        </section>

        <aside className="gap-alert-limitations">
          <span className="section-kicker">DATA LIMITATIONS</span>
          <h2>What this alert can tell you</h2>
          <ul>
            <li>It estimates energy, protein, carbohydrates, fat, and fibre from matched food references.</li>
            <li>The current records do not contain complete micronutrient values, so iron, calcium, sodium, and potassium gaps cannot be assessed.</li>
            <li>Food matches and logged quantities do not establish dietary adequacy or diagnose a deficiency.</li>
          </ul>
          <a href="https://fdc.nal.usda.gov/" target="_blank" rel="noreferrer">USDA FoodData Central reference <ArrowRight size={14} /></a>
        </aside>
      </div>

      {unmatchedRecords.length > 0 && (
        <section className="gap-alert-unmatched">
          <div className="gap-alert-heading"><div><span className="section-kicker">NEEDS REVIEW</span><h2>Unmatched meal entries</h2></div><span>{unmatchedRecords.length} excluded</span></div>
          <ul>{unmatchedRecords.slice(0, 6).map((record) => <li key={record.id}><strong>{record.name || "Unnamed food"}</strong><span>{record.qty} {record.unit || "g"}</span></li>)}</ul>
          {unmatchedRecords.length > 6 && <p>And {unmatchedRecords.length - 6} more unmatched entries.</p>}
        </section>
      )}

      <section className="gap-alert-source-note">
        <ShieldCheck size={18} />
        <p>Reference values are generic estimates per 100 g and vary by variety, brand, preparation, and logged portion. Use product labels or a qualified professional for individualized guidance.</p>
      </section>
    </div>
  );
}

export function RecipeCreator() {
  const foods = searchFoods();
  const saveRecipe = useStore((s) => s.saveRecipe);
  const [name, setName] = useState("");
  const [servings, setServings] = useState(2);
  const [ingredients, setIngredients] = useState([]);
  const [savedRecipeId, setSavedRecipeId] = useState("");
  const addIngredient = (food) =>
    setIngredients((items) => [
      ...items,
      {
        id: food.id + "-" + Date.now(),
        name: food.name,
        qty: 100,
        unit: food.unit,
        density: food.density,
        nutrition: food.nutrition,
      },
    ]);
  const save = (event) => {
    event.preventDefault();
    if (!name.trim() || !ingredients.length) return;
    const id = "user-" + Date.now();
    saveRecipe({
      id,
      name: name.trim(),
      cuisine: "User-created",
      category: "Custom recipe",
      time: 30,
      servings: Number(servings) || 1,
      image:
        foodCollectionImage,
      description:
        "A locally created recipe using the available structured demo food records.",
      status: "Illustrative demo data",
      ingredients,
    });
    setSavedRecipeId(id);
  };
  const totals = calculateNutritionPerServing(ingredients, servings);
  return (
    <>
      <PageHead
        eyebrow="NUTRI-RECIPE LAB"
        title="Create a recipe"
        description="Build a local recipe from the demonstration food database."
      />
      <div className="feature-two-column">
        <form className="profile-form" onSubmit={save}>
          <h3>Recipe details</h3>
          <div className="form-grid">
            <label>
              <span>Recipe name</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </label>
            <label>
              <span>Serving count</span>
              <input
                type="number"
                min="1"
                value={servings}
                onChange={(e) => setServings(e.target.value)}
              />
            </label>
          </div>
          <h3>Ingredients</h3>
          <div className="recipe-food-list">
            {ingredients.map((item) => (
              <div className="record-row" key={item.id}>
                <div>
                  <strong>{item.name}</strong>
                </div>
                <input
                  type="number"
                  min="1"
                  value={item.qty}
                  onChange={(e) =>
                    setIngredients((items) =>
                      items.map((i) =>
                        i.id === item.id
                          ? { ...i, qty: Number(e.target.value) || 0 }
                          : i,
                      ),
                    )
                  }
                />
                <button
                  type="button"
                  className="icon-button danger"
                  onClick={() =>
                    setIngredients((items) =>
                      items.filter((i) => i.id !== item.id),
                    )
                  }
                >
                  <Trash2 />
                </button>
              </div>
            ))}
          </div>
          <button className="button primary" type="submit">
            <Plus size={16} /> Save recipe
          </button>
          {savedRecipeId && <p className="saved-message" role="status">Recipe saved locally. <Link to={`/dashboard/recipe-lab/recipe/${savedRecipeId}`}>View recipe</Link></p>}
        </form>
        <aside>
          <h3>Add from food database</h3>
          <div className="food-picker">
            {foods.map((food) => (
              <button
                key={food.id}
                onClick={() => addIngredient(food)}
                type="button"
              >
                <span>{food.name}</span>
                <Plus />
              </button>
            ))}
          </div>
          <div className="nutrition-panel">
            <span className="section-kicker">ESTIMATE PER SERVING</span>
            <h2>{totals.energy?.toFixed(0) ?? "Unavailable"} kcal</h2>
            <p>Protein {totals.protein?.toFixed(1) ?? "Unavailable"} g</p>
            <p>
              Carbohydrates {totals.carbohydrates?.toFixed(1) ?? "Unavailable"}{" "}
              g
            </p>
            <p>Fat {totals.fat?.toFixed(1) ?? "Unavailable"} g</p>
          </div>
        </aside>
      </div>
    </>
  );
}

export function NutriEducate() {
  const [completed, setCompleted] = useState([]);
  const [selected, setSelected] = useState(null);
  const lessons = [
    { title: "Reading a food label", description: "Ingredients, serving size and % Daily Value", id: "label", level: "Foundation", time: "5 min", body: "Start with the serving size and servings per container, then compare calories and nutrients using the same serving size. A % Daily Value of 5% or less is generally considered low, while 20% or more is generally considered high on the U.S. Nutrition Facts label.", source: "U.S. Food and Drug Administration", sourceUrl: "https://www.fda.gov/food/nutrition-facts-label/how-understand-and-use-nutrition-facts-label" },
    { title: "Understanding protein", description: "Functions, food sources and practical variety", id: "protein", level: "Foundation", time: "6 min", body: "Protein supports growth, maintenance and repair. Sources include beans and other pulses, eggs, fish, meat, dairy, nuts and seeds. Pairing different foods across the day can help create variety; individual needs differ by age, health, body size and activity.", source: "General nutrition education" },
    { title: "Building a varied plate", description: "Food groups, fibre and meal variety", id: "plate", level: "Practical", time: "7 min", body: "A varied eating pattern can include vegetables, fruits, pulses, whole grains and a source of protein. WHO guidance says carbohydrates should come primarily from whole grains, vegetables, fruits and pulses, and people over 10 should aim for at least 25 g of naturally occurring fibre daily.", source: "World Health Organization", sourceUrl: "https://www.who.int/news-room/fact-sheets/detail/healthy-diet" },
  ];
  const progress = Math.round((completed.length / lessons.length) * 100);
  return (
    <>
      <PageHead
        eyebrow="NUTRI-EDUCATE"
        title="Learning activities"
        description="Practical, evidence-informed lessons for understanding food choices."
      />
      <div className="educate-hero">
        <div><span className="section-kicker">YOUR LEARNING PATH</span><h2>Build confidence one concept at a time.</h2><p>Complete the short lessons below to create a useful foundation for reading food information and planning varied meals.</p></div>
        <div className="educate-progress"><strong>{progress}%</strong><span>{completed.length} of {lessons.length} complete</span><i><b style={{ width: `${progress}%` }} /></i></div>
      </div>
      <div className="guide-grid">
        {lessons.map((lesson, index) => (
          <article className="guide-card" key={lesson.id}>
            <div>
              <span>LESSON {String(index + 1).padStart(2, "0")} · {lesson.level} · {lesson.time}</span>
              <h3>{lesson.title}</h3>
              <p>{lesson.description}</p>
              <button type="button" onClick={() => setSelected(lesson)}>
                Open lesson <ArrowRight />
              </button>
              <button
                type="button" className="lesson-complete"
                onClick={() => setCompleted((items) => items.includes(lesson.id) ? items.filter((item) => item !== lesson.id) : [...items, lesson.id])}
              >
                {completed.includes(lesson.id) ? (
                  <>
                    <Check /> Completed
                  </>
                ) : (
                  <>
                    Mark complete <ArrowRight />
                  </>
                )}
              </button>
            </div>
          </article>
        ))}
      </div>
      {selected && <div className="education-modal" role="dialog" aria-modal="true" aria-labelledby="lesson-title">
        <button type="button" onClick={() => setSelected(null)} aria-label="Close lesson">×</button>
        <span className="section-kicker">{selected.level} · {selected.time}</span><h2 id="lesson-title">{selected.title}</h2><p>{selected.body}</p>
        <div className="lesson-source"><strong>Source note</strong><span>{selected.source}. This is general education, not personalised medical advice.</span>{selected.sourceUrl && <a href={selected.sourceUrl} target="_blank" rel="noreferrer">Read the source ↗</a>}</div>
        <button type="button" className="button primary" onClick={() => { setCompleted((items) => items.includes(selected.id) ? items : [...items, selected.id]); setSelected(null); }}>Mark lesson complete</button>
      </div>}
    </>
  );
}

export function FoodRescue() {
  const [checkedSteps, setCheckedSteps] = useState([]);
  const handoffSteps = [
    "Record the food, quantity, and preparation or harvest date",
    "Label ingredients and known allergens",
    "Confirm storage history and required temperature control",
    "Arrange a prompt handoff with a verified local recipient",
  ];
  const completedSteps = checkedSteps.length;

  return (
    <div className="food-rescue-page">
      <PageHead
        eyebrow="FOOD RESCUE"
        title="Keep good food in use"
        description="Prevent avoidable waste, share surplus safely, and make the next best use of food."
      />

      <section className="rescue-impact" aria-labelledby="rescue-impact-title">
        <div className="rescue-impact-lead">
          <span className="section-kicker">GLOBAL BASELINE · 2022</span>
          <h2 id="rescue-impact-title">1.05 billion tonnes</h2>
          <p>of food were wasted worldwide in 2022, including inedible parts. That is almost one-fifth of food available to consumers.</p>
          <a href="https://www.unep.org/en/news-and-stories/press-release/world-squanders-over-1-billion-meals-day-un-report" target="_blank" rel="noreferrer">
            Source: UNEP Food Waste Index 2024 <ArrowRight size={14} />
          </a>
        </div>
        <div className="rescue-impact-stats" aria-label="Food waste by sector in 2022">
          <div><strong>60%</strong><span>Households</span></div>
          <div><strong>28%</strong><span>Food service</span></div>
          <div><strong>12%</strong><span>Retail</span></div>
        </div>
      </section>

      <div className="rescue-content-grid">
        <section className="rescue-breakdown" aria-labelledby="rescue-breakdown-title">
          <div className="rescue-section-heading">
            <div><span className="section-kicker">WHERE ACTION COUNTS</span><h2 id="rescue-breakdown-title">Food waste by sector</h2></div>
            <span>Share of reported total</span>
          </div>
          {[
            ["Households", 60],
            ["Food service", 28],
            ["Retail", 12],
          ].map(([label, value]) => (
            <div className="rescue-sector" key={label}>
              <div><span>{label}</span><strong>{value}%</strong></div>
              <div className="rescue-sector-track" role="meter" aria-label={`${label} share`} aria-valuenow={value} aria-valuemin="0" aria-valuemax="100"><i style={{ width: `${value}%` }} /></div>
            </div>
          ))}
          <p className="rescue-source-note">UNEP Food Waste Index Report 2024; estimates describe 2022 and include edible and inedible parts.</p>
        </section>

        <section className="rescue-playbook" aria-labelledby="rescue-playbook-title">
          <div className="rescue-section-heading">
            <div><span className="section-kicker">A PRACTICAL PLAYBOOK</span><h2 id="rescue-playbook-title">Rescue in three steps</h2></div>
          </div>
          <article><span>01</span><div><h3>Prevent at source</h3><p>Check stock before shopping, plan realistic portions, and move older safe items to the front.</p></div></article>
          <article><span>02</span><div><h3>Redistribute early</h3><p>Contact a verified local food bank or community partner before food reaches its safe-use limit. Share clear quantity, ingredient, allergen, and storage details.</p></div></article>
          <article><span>03</span><div><h3>Recover what remains</h3><p>Use locally accepted composting or organics collection for unavoidable scraps. Keep edible food out of the bin where safe redistribution is possible.</p></div></article>
        </section>
      </div>

      <div className="rescue-action-grid">
        <section className="rescue-checklist" aria-labelledby="rescue-checklist-title">
          <div className="rescue-section-heading">
            <div><span className="section-kicker">BEFORE A HANDOFF</span><h2 id="rescue-checklist-title">Safe sharing checklist</h2></div>
            <span>{completedSteps} of {handoffSteps.length} checked</span>
          </div>
          <div className="rescue-progress" aria-hidden="true"><i style={{ width: `${(completedSteps / handoffSteps.length) * 100}%` }} /></div>
          {handoffSteps.map((step, index) => {
            const isChecked = checkedSteps.includes(index);
            return (
              <label className={`rescue-check-row${isChecked ? " is-checked" : ""}`} key={step}>
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => setCheckedSteps((current) => isChecked ? current.filter((item) => item !== index) : [...current, index])}
                />
                <span className="rescue-check-mark"><Check size={14} /></span>
                <span>{step}</span>
              </label>
            );
          })}
        </section>

        <aside className="rescue-safety-note">
          <ShieldCheck size={21} />
          <span className="section-kicker">FOOD SAFETY FIRST</span>
          <h2>When in doubt, don’t donate it.</h2>
          <p>Never share food with uncertain storage history, damaged packaging, or signs of spoilage. Follow local food-safety and donation rules.</p>
          <p className="rescue-safety-detail">USDA guidance for the United States: refrigerate leftovers within 2 hours (1 hour above 90°F); keep cold food at or below 40°F. Local guidance may differ.</p>
          <a href="https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/leftovers-and-food-safety" target="_blank" rel="noreferrer">
            Read USDA safe-handling guidance <ArrowRight size={14} />
          </a>
        </aside>
      </div>

      <footer className="rescue-data-footer">
        <span>DATA & FURTHER READING</span>
        <a href="https://wedocs.unep.org/handle/20.500.11822/45230" target="_blank" rel="noreferrer">UNEP Food Waste Index Report 2024</a>
        <a href="https://www.fao.org/platform-food-loss-waste/flw-data/en/" target="_blank" rel="noreferrer">FAO Food Loss and Waste Database</a>
      </footer>
    </div>
  );
}

export function FoodQualityWatch() {
  const [records, setRecords] = useState([]);
  const [feedDate, setFeedDate] = useState("");
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [classification, setClassification] = useState("All classes");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetch("https://api.fda.gov/food/enforcement.json?limit=20&sort=report_date:desc", {
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) throw new Error(`FDA data request failed (${response.status}).`);
        return response.json();
      })
      .then((payload) => {
        setRecords(Array.isArray(payload.results) ? payload.results : []);
        setFeedDate(payload.meta?.last_updated || "");
        setStatus("ready");
        setError("");
      })
      .catch((requestError) => {
        if (requestError.name === "AbortError") return;
        setStatus("error");
        setError(requestError.message || "The FDA data feed could not be reached.");
      });
    return () => controller.abort();
  }, [refreshKey]);

  const searchTerm = query.trim().toLowerCase();
  const filteredRecords = records.filter((record) => {
    const recordClass = record.classification || "Not yet classified";
    const matchesClass = classification === "All classes" || recordClass === classification;
    const searchable = [
      record.product_description,
      record.reason_for_recall,
      record.recalling_firm,
      record.distribution_pattern,
      record.code_info,
      record.recall_number,
      record.city,
      record.state,
    ].filter(Boolean).join(" ").toLowerCase();
    return matchesClass && (!searchTerm || searchable.includes(searchTerm));
  });
  const classOneCount = records.filter((record) => record.classification === "Class I").length;
  const refresh = () => {
    setStatus("loading");
    setError("");
    setRefreshKey((key) => key + 1);
  };

  const formatDate = (value) => {
    const digits = String(value || "");
    if (!/^\d{8}$/.test(digits)) return "Date unavailable";
    const date = new Date(`${digits.slice(0, 4)}-${digits.slice(4, 6)}-${digits.slice(6, 8)}T00:00:00`);
    return date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
  };

  return (
    <div className="quality-watch-page">
      <PageHead
        eyebrow="FOOD QUALITY WATCH"
        title="FDA food enforcement reports"
        description="Browse recent U.S. food recall records from the FDA dataset. Check official notices for current consumer instructions."
      />

      <section className="quality-feed-banner" aria-label="FDA dataset status">
        <div>
          <span className="section-kicker">UNITED STATES · FDA RECALL ENTERPRISE SYSTEM</span>
          <h2>Published food enforcement records</h2>
          <p>Records are updated weekly and may not reflect a recall's current lifecycle. This feed is a reference, not a real-time safety alert.</p>
          <a href="https://www.fda.gov/safety/recalls-market-withdrawals-safety-alerts" target="_blank" rel="noreferrer">View current FDA recall notices <ArrowRight size={14} /></a>
        </div>
        <div className="quality-feed-metrics">
          <article><span>RECORDS LOADED</span><strong>{records.length}</strong></article>
          <article><span>CLASS I IN THIS SET</span><strong>{classOneCount}</strong></article>
          <article><span>FDA DATA AS OF</span><strong>{feedDate ? formatDate(feedDate.replaceAll("-", "")) : "—"}</strong></article>
        </div>
      </section>

      <div className="quality-toolbar">
        <label className="search-box">
          <Search />
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search product, firm, lot, or reason" aria-label="Search FDA food enforcement records" />
        </label>
        <label className="quality-class-filter">
          <span>Hazard classification</span>
          <select value={classification} onChange={(event) => setClassification(event.target.value)}>
            <option>All classes</option>
            <option>Class I</option>
            <option>Class II</option>
            <option>Class III</option>
            <option>Not yet classified</option>
          </select>
        </label>
        <button className="button secondary quality-refresh" type="button" onClick={refresh} disabled={status === "loading"}>
          <RefreshCw size={15} /> {status === "loading" ? "Loading" : "Refresh"}
        </button>
      </div>

      <div className="quality-results-head">
        <span>{filteredRecords.length} shown <i>·</i> {records.length} recent records loaded</span>
        <a href="https://www.fda.gov/safety/recalls-market-withdrawals-safety-alerts/enforcement-reports" target="_blank" rel="noreferrer">FDA enforcement report <ArrowRight size={14} /></a>
      </div>

      {status === "loading" && records.length === 0 && (
        <div className="quality-feed-state" role="status"><RefreshCw size={18} /><strong>Loading FDA records</strong><span>Connecting to the openFDA food enforcement feed…</span></div>
      )}
      {status === "error" && records.length === 0 && (
        <div className="quality-feed-state is-error" role="alert"><ShieldCheck size={20} /><strong>FDA records are unavailable</strong><span>{error}</span><button type="button" className="button secondary" onClick={refresh}>Try again</button></div>
      )}
      {status === "error" && records.length > 0 && <p className="quality-stale-note" role="status">Refresh failed. Showing the records previously loaded in this session.</p>}
      {status === "ready" && filteredRecords.length === 0 && (
        <div className="quality-feed-state"><Search size={18} /><strong>No matching records</strong><span>Try a different search or hazard class.</span><button type="button" className="text-button" onClick={() => { setQuery(""); setClassification("All classes"); }}>Clear filters</button></div>
      )}

      <section className="quality-record-list" aria-label="Recent FDA food enforcement records" aria-live="polite">
        {filteredRecords.map((record) => {
          const recordClass = record.classification || "Not yet classified";
          const classStyle = recordClass.toLowerCase().replaceAll(" ", "-");
          return (
            <article className="quality-record" key={`${record.recall_number || "record"}-${record.event_id || record.report_date}`}>
              <div className="quality-record-topline">
                <span className={`quality-class-badge ${classStyle}`}>{recordClass}</span>
                <span className="quality-record-status">Reported status: {record.status || "Not stated"}</span>
              </div>
              <h2>{record.product_description || "Product description not provided"}</h2>
              <p className="quality-recall-reason"><strong>Reason</strong>{record.reason_for_recall || "No reason provided in the record."}</p>
              <dl className="quality-record-meta">
                <div><dt>Recalling firm</dt><dd>{record.recalling_firm || "Not stated"}</dd></div>
                <div><dt>Report date</dt><dd>{formatDate(record.report_date)}</dd></div>
                <div><dt>Distribution</dt><dd>{record.distribution_pattern || [record.city, record.state, record.country].filter(Boolean).join(", ") || "Not stated"}</dd></div>
                <div><dt>Recall number</dt><dd>{record.recall_number || record.event_id || "Not stated"}</dd></div>
              </dl>
              {record.code_info && <p className="quality-code-info"><strong>Lot / code information</strong>{record.code_info}</p>}
            </article>
          );
        })}
      </section>

      <aside className="quality-data-note">
        <ShieldCheck size={19} />
        <div><strong>Use this feed as a reference</strong><p>openFDA data is updated weekly, may be unvalidated, and does not track a recall through its lifecycle. The reported status can be stale. Confirm product details, lot codes, and current instructions on FDA’s official notice or with your local food-safety authority. Hazard classes describe FDA’s assessment; they do not prove a specific product is in your area.</p></div>
        <a href="https://open.fda.gov/apis/food/enforcement/" target="_blank" rel="noreferrer">Dataset details <ArrowRight size={14} /></a>
      </aside>
    </div>
  );
}
