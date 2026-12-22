import { useEffect, useRef, useState } from "react";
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
} from "lucide-react";
import { useStore } from "../store/useStore.js";
import { searchFoods } from "../data/food/foodDatabase.js";
import {
  calculateRecipeNutrition,
  compareNutrition,
} from "../services/nutrition/nutritionCalculator.js";

const PageHead = ({ eyebrow, title, description }) => (
  <div className="page-head">
    <div>
      {eyebrow && <span className="section-kicker">{eyebrow}</span>}
      <h1>{title}</h1>
      {description && <p>{description}</p>}
    </div>
  </div>
);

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
  const [selected, setSelected] = useState(searchFoods()[0]);
  const [compare, setCompare] = useState(searchFoods()[1]);
  const results = searchFoods(query);
  return (
    <>
      <PageHead
        eyebrow="FOOD INTELLIGENCE"
        title="Food search and comparison"
        description="Explore structured demonstration food records and their data status."
      />
      <div className="recipe-toolbar">
        <label className="search-box">
          <Search />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search foods and alternatives"
          />
        </label>
      </div>
      <div className="feature-two-column">
        <section className="food-results">
          {results.map((food) => (
            <button
              className={selected?.id === food.id ? "active" : ""}
              key={food.id}
              onClick={() => setSelected(food)}
            >
              <div>
                <strong>{food.name}</strong>
                <span>
                  {food.category} · {food.preparationState}
                </span>
              </div>
              <span className="status-chip">{food.status}</span>
            </button>
          ))}
        </section>
        <aside className="nutrition-panel">
          <span className="section-kicker">SELECTED FOOD</span>
          <h2>{selected?.name}</h2>
          <div className="macro-list">
            {Object.entries(selected?.nutrition || {}).map(([key, value]) => (
              <div key={key}>
                <span>{key}</span>
                <strong>
                  {value ?? "Unavailable"} {key === "energy" ? "kcal" : "g"}
                </strong>
              </div>
            ))}
          </div>
          <p>Source: {selected?.sourceReference}</p>
          <button
            className="button cream full"
            onClick={() => setCompare(selected)}
          >
            Set comparison item
          </button>
        </aside>
      </div>
      {compare && selected && (
        <div className="summary-band">
          <div>
            <span className="section-kicker">FOOD COMPARISON</span>
            <h2>
              {selected.name} vs {compare.name}
            </h2>
            <p>
              {Object.entries(selected.nutrition)
                .map(
                  ([key, value]) =>
                    `${key}: ${value ?? "unavailable"}${key === "energy" ? " kcal" : " g"}`,
                )
                .join(" · ")}
            </p>
          </div>
        </div>
      )}
    </>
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

  const visionKey = import.meta.env.VITE_GOOGLE_VISION_API_KEY;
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

    if (!visionKey && !customEndpoint) {
      setError(
        "Connect a provider by adding VITE_GOOGLE_VISION_API_KEY or VITE_NUTRI_SCAN_ENDPOINT.",
      );
      return;
    }

    setStatus("analysing");
    setError("");

    try {
      const imageBlob = await resizeImage(selectedFile);
      let resultText = "";
      let resultLabels = [];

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
        const base64 = await blobToBase64(imageBlob);
        const response = await fetch(
          `https://vision.googleapis.com/v1/images:annotate?key=${encodeURIComponent(visionKey)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              requests: [
                {
                  image: { content: base64 },
                  features: [
                    { type: "TEXT_DETECTION", maxResults: 1 },
                    { type: "LABEL_DETECTION", maxResults: 12 },
                  ],
                },
              ],
            }),
          },
        );

        if (!response.ok) {
          const providerError = await response.json().catch(() => null);
          throw new Error(
            providerError?.error?.message ||
              `Google Vision analysis failed (${response.status}).`,
          );
        }

        const result = await response.json();
        const annotation = result.responses?.[0];

        if (annotation?.error) {
          throw new Error(
            annotation.error.message || "Provider analysis failed.",
          );
        }

        resultText = annotation?.fullTextAnnotation?.text?.trim() || "";
        resultLabels = (annotation?.labelAnnotations || []).map((label) => ({
          name: label.description,
          score: label.score,
        }));
      }

      setExtractedText(resultText);
      setLabels(resultLabels);

      const textSource = [
        resultText,
        ...resultLabels.map((label) => label.name),
      ]
        .join(" ")
        .toLowerCase();

      setMatchedFoods(
        searchFoods()
          .filter((food) =>
            [food.name, ...(food.altNames || [])].some((name) =>
              textSource.includes(name.toLowerCase()),
            ),
          )
          .slice(0, 6),
      );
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
        description="Recognise food or nutrition-label text with a third-party image provider."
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

        <aside className="scan-status">
          <span className="section-kicker">SERVICE STATUS</span>
          <h2>
            {status === "analysing"
              ? "Analysing"
              : visionKey || customEndpoint
                ? "Provider ready"
                : "Provider not configured"}
          </h2>
          <p>
            {visionKey
              ? "Google Cloud Vision processes this image for text and label detection."
              : customEndpoint
                ? "The configured image-analysis endpoint processes this image."
                : "Add VITE_GOOGLE_VISION_API_KEY or VITE_NUTRI_SCAN_ENDPOINT to enable analysis."}
          </p>
          <div className="scan-status-note">
            <ShieldCheck />
            <p>
              Images are sent only to the selected provider. Do not scan private
              or sensitive documents.
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}

export function FoodSubstitution() {
  const [selected, setSelected] = useState(searchFoods()[0]);
  const alternatives = searchFoods().filter(
    (food) => food.category === selected.category && food.id !== selected.id,
  );
  const comparison = compareNutrition(
    [
      {
        ...selected,
        qty: selected.referenceServing,
        unit: selected.unit,
        nutrition: selected.nutrition,
      },
    ],
    [
      ...(alternatives[0]
        ? [
            {
              ...alternatives[0],
              qty: selected.referenceServing,
              unit: alternatives[0].unit,
              nutrition: alternatives[0].nutrition,
            },
          ]
        : []),
    ],
  );
  return (
    <>
      <PageHead
        eyebrow="FOOD SUBSTITUTION"
        title="Explore ingredient alternatives"
        description="Compare available local records without claiming one substitute is universally healthier."
      />
      <div className="substitution-layout">
        <select
          value={selected.id}
          onChange={(e) =>
            setSelected(
              searchFoods().find((food) => food.id === e.target.value) ||
                selected,
            )
          }
        >
          {searchFoods().map((food) => (
            <option value={food.id} key={food.id}>
              {food.name}
            </option>
          ))}
        </select>
        {alternatives.length ? (
          alternatives.slice(0, 4).map((food) => (
            <article className="family-card" key={food.id}>
              <h3>{food.name}</h3>
              <p>
                {food.category} · {food.preparationState}
              </p>
              <strong>{food.nutrition.energy} kcal / 100g</strong>
            </article>
          ))
        ) : (
          <p>No alternative with the same category is available.</p>
        )}
      </div>
      <div className="education-note">
        <strong>Comparison status</strong>
        <p>
          Data coverage is incomplete. Nutritional differences do not imply
          suitability for an individual diet.
        </p>
        {comparison.energy && (
          <p>
            Energy difference:{" "}
            {comparison.energy.difference?.toFixed(1) ?? "Unavailable"} kcal
          </p>
        )}
      </div>
    </>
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
  const periodRecords = records.filter((r) => r.createdAt);
  return (
    <>
      <PageHead
        eyebrow="NUTRI-GAP ALERT"
        title="Intake pattern overview"
        description="A transparent estimate based only on available meal records."
      />
      <div className="summary-band">
        <div>
          <span className="section-kicker">DATA SUFFICIENCY</span>
          <h2>
            {periodRecords.length
              ? "Limited pattern available"
              : "Insufficient information"}
          </h2>
          <p>
            {periodRecords.length
              ? `${periodRecords.length} local meal record(s) are available. This sample cannot establish nutrient adequacy or a medical condition.`
              : "Add meal records to provide a period summary. No pattern can be calculated without data."}
          </p>
        </div>
      </div>
    </>
  );
}

export function RecipeCreator() {
  const foods = searchFoods();
  const saveRecipe = useStore((s) => s.saveRecipe);
  const [name, setName] = useState("");
  const [servings, setServings] = useState(2);
  const [ingredients, setIngredients] = useState([]);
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
    saveRecipe({
      id: "user-" + Date.now(),
      name: name.trim(),
      cuisine: "User-created",
      category: "Custom recipe",
      time: 30,
      servings: Number(servings) || 1,
      image:
        "https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=900&q=85",
      description:
        "A locally created recipe using the available structured demo food records.",
      status: "Illustrative demo data",
      ingredients,
    });
  };
  const totals = calculateRecipeNutrition(ingredients);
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
            <span className="section-kicker">CALCULATED ESTIMATE</span>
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
  const lessons = [
    ["Reading a food label", "Ingredients and serving information", "label"],
    ["Understanding protein", "Protein functions and food sources", "protein"],
    ["Building a varied plate", "Food groups and meal variety", "plate"],
  ];
  return (
    <>
      <PageHead
        eyebrow="NUTRI-EDUCATE"
        title="Learning activities"
        description="Short educational lessons with local completion tracking."
      />
      <div className="guide-grid">
        {lessons.map(([title, description, id]) => (
          <article className="guide-card" key={id}>
            <div>
              <span>Educational lesson</span>
              <h3>{title}</h3>
              <p>{description}</p>
              <button
                onClick={() =>
                  setCompleted((items) =>
                    items.includes(id)
                      ? items.filter((item) => item !== id)
                      : [...items, id],
                  )
                }
              >
                {completed.includes(id) ? (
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
    </>
  );
}

export function FoodRescue() {
  return (
    <>
      <PageHead
        eyebrow="FOOD RESCUE"
        title="Reduce food waste"
        description="Practical general guidance, without invented donation opportunities."
      />
      <div className="feature-page-grid">
        <article className="feature-page-card">
          <h3>Plan before shopping</h3>
          <p>
            Check stored food, build a list and use recipe portions to reduce
            excess purchases.
          </p>
        </article>
        <article className="feature-page-card">
          <h3>Store promptly</h3>
          <p>
            Cool and refrigerate perishable foods according to official local
            food-safety guidance.
          </p>
        </article>
        <article className="feature-page-card">
          <h3>Use safe leftovers</h3>
          <p>
            Label, cool and reheat leftovers appropriately. Discard food that
            may be unsafe rather than tasting to judge it.
          </p>
        </article>
      </div>
    </>
  );
}

export function FoodQualityWatch() {
  return (
    <>
      <PageHead
        eyebrow="FOOD QUALITY WATCH"
        title="Food quality and safety education"
        description="General education distinguished from official product alerts."
      />
      <div className="summary-band">
        <div>
          <span className="section-kicker">CURRENT STATUS</span>
          <h2>No verified product alert is connected</h2>
          <p>
            This platform does not simulate live recall or inspection data.
            Connect an authoritative API or official source before presenting
            product-specific alerts.
          </p>
        </div>
        <ShieldCheck />
      </div>
    </>
  );
}
