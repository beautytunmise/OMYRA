import { useEffect, useState } from "react";
import {
  NavLink,
  Routes,
  Route,
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import {
  LayoutDashboard,
  FlaskConical,
  Repeat2,
  BookOpen,
  ShoppingBasket,
  ScanLine,
  Activity,
  Users,
  BrainCircuit,
  GraduationCap,
  BellRing,
  UserRound,
  Search,
  Bell,
  Menu,
  X,
  ArrowRight,
  Clock3,
  Users2,
  ChevronRight,
  Plus,
  Trash2,
  Pencil,
  Bookmark,
  Save,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import foodCollectionImage from "../assets/recipes/vegetable-stir-fry.jpg";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { recipes, calculateRecipe, calculateRecipePerServing } from "../data/recipes.js";
import { useStore } from "../store/useStore.js";
import { isAdminEmail } from "../services/users/userDirectory.js";
import { Guide, Basket, Profile } from "./UtilityPages.jsx";
import {
  NutriTrack,
  FamilyNutrition,
  FeedingAlarm,
  FoodIntelligence,
  NutriScan,
  FoodSubstitution,
  FoodStorage,
  NutriGapAlert,
  RecipeCreator,
  NutriEducate,
  FoodRescue,
  FoodQualityWatch,
} from "./FeaturesBase.jsx";
import logo from "../assets/logo.png";
import SurpriseMe from "./SurpriseMe.jsx";

const navGroups = [
  [
    "WORKSPACE",
    [
      [LayoutDashboard, "Overview", ""],
      [FlaskConical, "Nutri-Recipe Lab", "recipe-lab/explore"],
    ],
  ],
  [
    "INTELLIGENCE",
    [
      [Repeat2, "Nutri-Transform", "transform"],
      [BookOpen, "Nutri-Guide", "nutri-guide"],
      [ShoppingBasket, "Smart Food Basket", "smart-food-basket"],
    ],
  ],
  [
    "MORE",
    [
      [ScanLine, "Nutri-Scan", "scan"],
      [Activity, "Nutri-Track", "track"],
      [Users, "Family Nutrition", "family"],
      [BrainCircuit, "Food Intelligence", "intelligence"],
      [GraduationCap, "Nutri-Educate", "educate"],
      [BellRing, "Feeding Alarm", "alarm"],
    ],
  ],
  [
    "TOOLS",
    [
      [Repeat2, "Food Substitution", "substitution"],
      [BrainCircuit, "Food Storage", "storage"],
      [BellRing, "Nutri-Gap Alert", "gap-alert"],
      [Activity, "Food Rescue", "food-rescue"],
      [ShieldCheck, "Food Quality Watch", "quality-watch"],
    ],
  ],
  ["ACCOUNT", [[UserRound, "Profile", "profile"]]],
];

function Shell() {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const user = useStore((s) => s.user);
  const navigate = useNavigate();
  const term = search.trim().toLowerCase();
  const matches = term ? recipes.filter((recipe) =>
    [recipe.name, recipe.description, recipe.cuisine, recipe.category, ...recipe.ingredients.map((item) => item.name)]
      .join(" ").toLowerCase().includes(term)
  ).slice(0, 6) : [];
  const suggestions = term && !matches.length ? recipes.filter((recipe) =>
    term.split(/\s+/).some((word) => [recipe.name, recipe.description, recipe.cuisine, recipe.category, ...recipe.ingredients.map((item) => item.name)]
      .join(" ").toLowerCase().includes(word))
  ).slice(0, 3) : [];
  const openSearch = (value = search) => {
    const query = value.trim();
    if (!query) return;
    const exact = recipes.find((recipe) => recipe.name.toLowerCase() === query.toLowerCase());
    setSearch("");
    navigate(exact ? `/dashboard/recipe-lab/recipe/${exact.id}` : `/dashboard/recipe-lab/explore?search=${encodeURIComponent(query)}`);
  };
  return (
    <div className="dashboard-shell">
      <aside className={open ? "sidebar open" : "sidebar"}>
        <div className="sidebar-head">
          <Link to="/dashboard" className="brand">
            <img src={logo} className="w-15" />
            <span>OMYRA</span>
          </Link>
          <button
            className="icon-button sidebar-close"
            onClick={() => setOpen(false)}
          >
            <X />
          </button>
        </div>
        <nav>
          <Link className="sidebar-surprise-banner" to="/dashboard/surprise-me" onClick={() => setOpen(false)}>
          <span className="sidebar-surprise-icon"><Sparkles size={16} /></span>
          <span className="sidebar-surprise-copy"><small>NEED AN IDEA?</small><strong>Surprise me</strong><em>Search global dishes</em></span>
          <ArrowRight size={15} />
        </Link>
          {navGroups.map(([label, items]) => (
            <div className="nav-group" key={label}>
              <span>{label}</span>
              {items.map(([Icon, name, path]) => (
                <NavLink
                  key={name}
                  to={`/dashboard${path ? "/" + path : ""}`}
                  end={path === ""}
                  onClick={() => setOpen(false)}
                >
                  <Icon />
                  <em>{name}</em>
                </NavLink>
              ))}
            </div>
          ))}
          {isAdminEmail(user.email) && (
            <div className="nav-group">
              <span>ADMINISTRATION</span>
              <NavLink to="/admin" onClick={() => setOpen(false)}>
                <ShieldCheck />
                <em>User directory</em>
              </NavLink>
            </div>
          )}
        </nav>
      </aside>
      {open && (
        <button
          className="sidebar-overlay"
          onClick={() => setOpen(false)}
          aria-label="Close navigation"
        />
      )}
      <div className="dashboard-main">
        <header className="dashboard-header">
          <button
            className="icon-button mobile-menu"
            onClick={() => setOpen(true)}
          >
            <Menu />
          </button>
          <div className="header-search search-with-results">
            <Search />
            <input value={search} onChange={(event) => setSearch(event.target.value)} onKeyDown={(event) => event.key === "Enter" && openSearch()} placeholder="Search recipes, ingredients..." aria-label="Search recipes and ingredients" />
            {term && (matches.length || suggestions.length) > 0 && <div className="header-search-results">
              <span>{matches.length ? "Recipes" : "Did you mean"}</span>
              {(matches.length ? matches : suggestions).map((recipe) => <button key={recipe.id} onClick={() => openSearch(recipe.name)}>{recipe.name}<small>{recipe.cuisine}</small></button>)}
            </div>}
            {term && !matches.length && !suggestions.length && <div className="header-search-results"><span>No recipe found</span><p>Try a dish name, ingredient, or cuisine.</p></div>}
          </div>
          <div className="header-actions">
            <button className="icon-button" aria-label="Notifications">
              <Bell />
              <i />
            </button>
            <Link
              className="header-profile"
              to="/dashboard/profile"
              aria-label="Open profile"
            >
              <div className="avatar">
                {String(user.name || "OM")
                  .split(" ")
                  .map((part) => part[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </div>
              <div>
                <strong>{user.name}</strong>
                <span>Member</span>
              </div>
            </Link>
          </div>
        </header>
        <div className="dashboard-content">
          <Routes>
            <Route path="/" element={<Overview />} />
            <Route path="/recipe-lab/explore" element={<Explore />} />
            <Route path="/surprise-me" element={<SurpriseMe />} />
            <Route path="/recipe-lab/recipe/:id" element={<RecipeDetails />} />
            <Route path="/recipe-lab/nutrition" element={<Nutrition />} />
            <Route path="/recipe-lab/create" element={<RecipeCreator />} />
            <Route path="/transform" element={<Transform />} />
            <Route path="/transform/edit" element={<TransformEdit />} />
            <Route path="/transform/comparison" element={<Comparison />} />
            <Route path="/nutri-guide" element={<Guide />} />
            <Route path="/smart-food-basket" element={<Basket />} />
            <Route path="/track" element={<NutriTrack />} />
            <Route path="/family" element={<FamilyNutrition />} />
            <Route path="/alarm" element={<FeedingAlarm />} />
            <Route path="/intelligence" element={<FoodIntelligence />} />
            <Route path="/scan" element={<NutriScan />} />
            <Route path="/substitution" element={<FoodSubstitution />} />
            <Route path="/storage" element={<FoodStorage />} />
            <Route path="/gap-alert" element={<NutriGapAlert />} />
            <Route path="/educate" element={<NutriEducate />} />
            <Route path="/food-rescue" element={<FoodRescue />} />
            <Route path="/quality-watch" element={<FoodQualityWatch />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="*" element={<Placeholder />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}
export default Shell;

function PageHead({ eyebrow, title, description, action }) {
  return (
    <div className="page-head">
      <div>
        {eyebrow && <span className="section-kicker">{eyebrow}</span>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action}
    </div>
  );
}

function Overview() {
  const navigate = useNavigate();
  return (
    <>
      <PageHead
        title="Welcome to OMYRA"
        description="Explore your food, understand your nutrition and make better-informed choices."
      />
      <section className="welcome-banner">
        <div>
          <span>YOUR FOOD INTELLIGENCE WORKSPACE</span>
          <h2>
            Turn every meal into
            <br />a clearer decision.
          </h2>
          <button
            className="button cream"
            onClick={() => navigate("/dashboard/recipe-lab/explore")}
          >
            Explore recipes <ArrowRight size={17} />
          </button>
        </div>
        <img src={foodCollectionImage} alt="Fresh meal ingredients" />
      </section>
      <section className="dashboard-section">
        <div className="dashboard-section-head">
          <h2>Featured innovations</h2>
          <span>Primary tools</span>
        </div>
        <div className="feature-dashboard-grid">
          <Link
            to="/dashboard/recipe-lab/explore"
            className="feature-dashboard lab-feature"
          >
            <div className="feature-icon">
              <FlaskConical />
            </div>
            <div>
              <span>NUTRI-RECIPE LAB</span>
              <h3>Explore recipes</h3>
              <p>Discover meals and inspect their nutritional profile.</p>
            </div>
            <ArrowRight />
          </Link>
          <Link
            to="/dashboard/transform"
            className="feature-dashboard transform-feature"
          >
            <div className="feature-icon">
              <Repeat2 />
            </div>
            <div>
              <span>NUTRI-TRANSFORM</span>
              <h3>Transform a recipe</h3>
              <p>Change ingredients and compare nutrition objectively.</p>
            </div>
            <ArrowRight />
          </Link>
        </div>
      </section>
      <section className="dashboard-section">
        <div className="dashboard-section-head">
          <h2>Quick access</h2>
        </div>
        <div className="quick-grid">
          {[
            ["Nutri-Guide", BookOpen, "/dashboard/nutri-guide"],
            [
              "Smart Food Basket",
              ShoppingBasket,
              "/dashboard/smart-food-basket",
            ],
            ["Nutri-Scan", ScanLine, "/dashboard/scan"],
            ["Nutri-Track", Activity, "/dashboard/track"],
          ].map(([name, Icon, path]) => (
            <Link to={path} className="quick-card" key={name}>
              <Icon />
              <strong>{name}</strong>
              <ChevronRight />
            </Link>
          ))}
        </div>
      </section>
      <section className="insight-grid">
        <article>
          <span className="section-kicker">FOOD INSIGHT</span>
          <h3>Fibre and everyday meals</h3>
          <p>
            Fibre contributes to digestive regularity and may support meal
            satisfaction. Its role varies across the wider diet.
          </p>
          <Link to="/dashboard/nutri-guide">
            Read guide <ArrowRight size={15} />
          </Link>
        </article>
        <article>
          <span className="section-kicker">YOUR WORKSPACE</span>
          <h3>Recent activity</h3>
          <p>
            No personal activity is recorded yet. Explore a recipe or run a
            transformation to begin your workspace.
          </p>
        </article>
      </section>
    </>
  );
}

function Explore() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("search") || "";
  const [category, setCategory] = useState("All");
  const [cuisine, setCuisine] = useState("All");
  const savedRecipes = useStore((s) => s.savedRecipes);
  const availableRecipes = [
    ...recipes,
    ...savedRecipes.filter((saved) => !recipes.some((recipe) => recipe.id === saved.id)),
  ];
  const categories = [...new Set(availableRecipes.map((recipe) => recipe.category))]
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b));
  const cuisines = [...new Set(availableRecipes.map((recipe) => recipe.cuisine))]
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b));
  const searchTerm = query.trim().toLowerCase();
  const filtered = availableRecipes.filter(
    (r) =>
      (category === "All" || r.category === category) &&
      (cuisine === "All" || r.cuisine === cuisine) &&
      (!searchTerm ||
        [
          r.name,
          r.cuisine,
          r.category,
          r.description,
          ...(r.ingredients || []).map((ingredient) => ingredient.name),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(searchTerm)),
  );
  const hasFilters = Boolean(searchTerm || category !== "All" || cuisine !== "All");

  return (
    <>
      <PageHead
        eyebrow="NUTRI-RECIPE LAB"
        title="Explore recipes"
        description="Discover meals from diverse food cultures and inspect their nutritional composition."
      />
      <div className="recipe-toolbar">
        <Link className="button primary" to="/dashboard/recipe-lab/create">
          Create recipe
        </Link>
        <label className="search-box">
          <Search />
          <input
            value={query}
            onChange={(event) => {
              const nextParams = new URLSearchParams(searchParams);
              const nextQuery = event.target.value;
              if (nextQuery.trim()) nextParams.set("search", nextQuery);
              else nextParams.delete("search");
              setSearchParams(nextParams, { replace: true });
            }}
            placeholder="Search recipes or ingredients"
          />
        </label>
        <label className="recipe-cuisine-filter">
          <span>Cuisine</span>
          <select value={cuisine} onChange={(event) => setCuisine(event.target.value)}>
            <option value="All">All cuisines</option>
            {cuisines.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="filter-row">
        <button
          className={category === "All" ? "active" : ""}
          onClick={() => setCategory("All")}
          aria-pressed={category === "All"}
        >
          All categories
        </button>
        {categories.map((item) => (
          <button
            key={item}
            className={category === item ? "active" : ""}
            onClick={() => setCategory(item)}
            aria-pressed={category === item}
          >
            {item}
          </button>
        ))}
      </div>
      <div className="recipe-results">
        <span>{filtered.length} {filtered.length === 1 ? "recipe" : "recipes"}</span>
        {hasFilters && (
          <button
            type="button"
            className="recipe-clear-filters"
            onClick={() => {
              setCategory("All");
              setCuisine("All");
              setSearchParams({}, { replace: true });
            }}
          >
            <X size={14} /> Clear filters
          </button>
        )}
      </div>
      <div className="recipe-grid">
        {filtered.map((r) => {
          const n = calculateRecipePerServing(r);
          return (
            <article className="recipe-card" key={r.id}>
              <Link to={`/dashboard/recipe-lab/recipe/${r.id}`}>
                <img src={r.image} alt={r.name} />
              </Link>
              <div className="recipe-card-body">
                <div className="recipe-meta">
                  <span>
                    <Clock3 /> {r.time} min
                  </span>
                  <span>
                    <Users2 /> {r.servings} servings
                  </span>
                </div>
                <h3>{r.name}</h3>
                <p>{r.description}</p>
                <div className="recipe-tags">
                  <span>{r.category}</span>
                  <span>{r.cuisine}</span>
                </div>
                <div className="nutrition-preview">
                  <span className="nutrition-basis">PER SERVING</span>
                  <span>
                    <b>{Math.round(n.energy)}</b> kcal
                  </span>
                  <span>
                    <b>{Math.round(n.protein)}g</b> protein
                  </span>
                  <span>
                    <b>{Math.round(n.fibre)}g</b> fibre
                  </span>
                </div>
                <Link
                  className="recipe-link"
                  to={`/dashboard/recipe-lab/recipe/${r.id}`}
                >
                  View recipe <ArrowRight size={16} />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
      {filtered.length === 0 && (
        <div className="empty-state">
          <Search />
          <h3>No recipes found</h3>
          <p>Try another name or category.</p>
        </div>
      )}
    </>
  );
}

function RecipeDetails() {
  const { id } = useParams();
  const savedRecipes = useStore((s) => s.savedRecipes);
  const r = recipes.find((x) => x.id === id) || savedRecipes.find((x) => x.id === id) || recipes[0];
  const setSelected = useStore((s) => s.setSelectedRecipe);
  const isSaved = savedRecipes.some((recipe) => recipe.id === r.id);
  const saveRecipe = useStore((s) => s.saveRecipe);
  const removeSavedRecipe = useStore((s) => s.removeSavedRecipe);
  useEffect(() => setSelected(r), [id, r, setSelected]);
  const n = calculateRecipePerServing(r);
  return (
    <>
      <Link className="back-link" to="/dashboard/recipe-lab/explore">
        ← Explore recipes
      </Link>
      <div className="recipe-detail-head">
        <img src={r.image} alt={r.name} />
        <div>
          <span className="section-kicker">
            {r.cuisine} · {r.category}
          </span>
          <h1>{r.name}</h1>
          <p>{r.description}</p>
          <div className="detail-meta">
            <span>
              <Clock3 /> Prep {r.time} min
            </span>
            <span>
              <Users2 /> {r.servings} servings
            </span>
          </div>
          <button
            className="button secondary"
            type="button"
            aria-pressed={isSaved}
            aria-label={isSaved ? `Remove ${r.name} from saved recipes` : `Save ${r.name}`}
            onClick={() => isSaved ? removeSavedRecipe(r.id) : saveRecipe(r)}
          >
            <Bookmark size={15} /> {isSaved ? "Saved" : "Save recipe"}
          </button>{" "}
          <Link className="button primary" to="/dashboard/transform">
            Transform this recipe <ArrowRight size={17} />
          </Link>
        </div>
      </div>
      <div className="detail-layout">
        <section>
          <PageHead eyebrow="INGREDIENTS" title="Recipe ingredients" />
          <div className="ingredient-list">
            {r.ingredients.map((i) => (
              <div className="ingredient-row" key={i.id}>
                <span className="ingredient-dot" />
                <div>
                  <strong>{i.name}</strong>
                  <small>Illustrative nutritional data</small>
                </div>
                <b>
                  {i.qty} {i.unit}
                </b>
              </div>
            ))}
          </div>
        </section>
        <aside className="nutrition-panel">
          <span className="section-kicker">ESTIMATE PER SERVING</span>
          <h2>
            {Math.round(n.energy)} <small>kcal</small>
          </h2>
          <div className="macro-list">
            <div>
              <span>Protein</span>
              <strong>{n.protein.toFixed(1)} g</strong>
            </div>
            <div>
              <span>Carbohydrates</span>
              <strong>{n.carbs.toFixed(1)} g</strong>
            </div>
            <div>
              <span>Fat</span>
              <strong>{n.fat.toFixed(1)} g</strong>
            </div>
            <div>
              <span>Fibre</span>
              <strong>{n.fibre.toFixed(1)} g</strong>
            </div>
          </div>
          <p>
            Values are illustrative demonstration estimates, not verified
            food-composition records.
          </p>
        </aside>
      </div>
    </>
  );
}

function Nutrition() {
  const r = recipes[0];
  const n = calculateRecipePerServing(r);
  const data = [
    { name: "Protein", value: n.protein },
    { name: "Carbs", value: n.carbs },
    { name: "Fat", value: n.fat },
  ];
  const colors = ["#173B2D", "#C6A45C", "#D9A36C"];
  return (
    <>
      <PageHead
        eyebrow="NUTRI-RECIPE LAB"
        title="Nutritional breakdown"
        description={`Illustrative per-serving composition for ${r.name}. Values are estimates.`}
      />
      <div className="nutrition-overview">
        <article>
          <span>Energy per serving</span>
          <strong>{Math.round(n.energy)} kcal</strong>
        </article>
        <article>
          <span>Protein</span>
          <strong>{n.protein.toFixed(1)} g</strong>
        </article>
        <article>
          <span>Carbohydrates</span>
          <strong>{n.carbs.toFixed(1)} g</strong>
        </article>
        <article>
          <span>Fat</span>
          <strong>{n.fat.toFixed(1)} g</strong>
        </article>
      </div>
      <div className="chart-grid">
        <article>
          <h3>Macronutrient distribution</h3>
          <div className="chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  innerRadius={58}
                  outerRadius={82}
                  paddingAngle={3}
                >
                  {data.map((_, i) => (
                    <Cell key={i} fill={colors[i]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </article>
        <article>
          <h3>Ingredient contribution · full recipe</h3>
          <div className="chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={r.ingredients.map((i) => ({
                  name: i.name.split(" ")[0],
                  energy: Math.round((i.nutrition.energy * i.qty) / 100),
                }))}
              >
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="energy" fill="#173B2D" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>
      </div>
    </>
  );
}

function Placeholder() {
  return (
    <div className="empty-state large">
      <BrainCircuit />
      <h1>Module ready for expansion</h1>
      <p>
        This navigation destination is part of the OMYRA ecosystem and is ready
        for its dedicated experience.
      </p>
      <Link className="button primary" to="/dashboard">
        Return to dashboard
      </Link>
    </div>
  );
}

function useSelectedRecipe() {
  const id = useStore((s) => s.selectedRecipeId);
  const savedRecipes = useStore((s) => s.savedRecipes);
  return recipes.find((r) => r.id === id) || savedRecipes.find((r) => r.id === id) || recipes[0];
}
function Transform() {
  const r = useSelectedRecipe();
  const original = useStore((s) => s.originalIngredients);
  const transformed = useStore((s) => s.transformedIngredients);
  const setRecipe = useStore((s) => s.setSelectedRecipe);
  useEffect(() => {
    if (!original.length) setRecipe(r);
  }, [original.length, r, setRecipe]);
  const transformedData = calculateRecipe(
    transformed.length ? transformed : r.ingredients,
  );
  return (
    <>
      <PageHead
        eyebrow="NUTRI-TRANSFORM"
        title="Transform a recipe"
        description="Change ingredients and compare the nutritional composition."
      />
      <div className="transform-layout">
        <section className="transform-selection">
          <span className="section-kicker">SELECTED RECIPE</span>
          <div className="selected-recipe">
            <img src={r.image} alt="" />
            <div>
              <h3>{r.name}</h3>
              <p>
                {r.cuisine} · {r.servings} servings
              </p>
            </div>
            <Link to="/dashboard/recipe-lab/explore">Change</Link>
          </div>
          <div className="transform-columns">
            <div>
              <span>ORIGINAL</span>
              {(original.length ? original : r.ingredients)
                .slice(0, 5)
                .map((i) => (
                  <div className="mini-ingredient" key={i.id}>
                    <span>{i.name}</span>
                    <b>
                      {i.qty}
                      {i.unit}
                    </b>
                  </div>
                ))}
            </div>
            <div>
              <span>MODIFIED</span>
              {(transformed.length ? transformed : r.ingredients)
                .slice(0, 5)
                .map((i) => (
                  <div className="mini-ingredient" key={i.id}>
                    <span>{i.name}</span>
                    <b>
                      {i.qty}
                      {i.unit}
                    </b>
                  </div>
                ))}
            </div>
          </div>
          <Link
            className="button secondary full"
            to="/dashboard/transform/edit"
          >
            <Pencil size={16} /> Edit ingredients
          </Link>
        </section>
        <aside className="transform-summary">
          <span className="section-kicker">CURRENT ESTIMATE</span>
          <h2>
            {Math.round(transformedData.energy)} <small>kcal</small>
          </h2>
          <div className="change-row">
            <span>Protein</span>
            <strong>{transformedData.protein.toFixed(1)}g</strong>
          </div>
          <div className="change-row">
            <span>Carbs</span>
            <strong>{transformedData.carbs.toFixed(1)}g</strong>
          </div>
          <div className="change-row">
            <span>Fat</span>
            <strong>{transformedData.fat.toFixed(1)}g</strong>
          </div>
          <div className="change-row">
            <span>Fibre</span>
            <strong>{transformedData.fibre.toFixed(1)}g</strong>
          </div>
          <Link
            className="button primary full"
            to="/dashboard/transform/comparison"
          >
            Analyse transformation <ArrowRight size={17} />
          </Link>
        </aside>
      </div>
    </>
  );
}

function TransformEdit() {
  const r = useSelectedRecipe();
  const original = useStore((s) => s.originalIngredients);
  const transformed = useStore((s) => s.transformedIngredients);
  const setTransformed = useStore((s) => s.setTransformedIngredients);
  const reset = useStore((s) => s.resetTransformation);
  const navigate = useNavigate();
  const [items, setItems] = useState(
    transformed.length
      ? structuredClone(transformed)
      : structuredClone(r.ingredients),
  );
  const update = (id, qty) =>
    setItems(
      items.map((i) =>
        i.id === id ? { ...i, qty: Math.max(0, Number(qty) || 0) } : i,
      ),
    );
  const remove = (id) => setItems(items.filter((i) => i.id !== id));
  const add = () =>
    setItems([
      ...items,
      {
        id: "custom-" + Date.now(),
        name: "Brown rice alternative",
        qty: 100,
        unit: "g",
        nutrition: {
          energy: 123,
          protein: 2.7,
          carbs: 25.6,
          fat: 1,
          fibre: 1.6,
        },
      },
    ]);
  const save = () => {
    setTransformed(items);
    navigate("/dashboard/transform");
  };
  return (
    <>
      <PageHead
        eyebrow="INGREDIENT EDITOR"
        title="Edit ingredients"
        description="Adjust quantities or remove ingredients. Changes stay in this transformation workflow."
      />
      <div className="editor-layout">
        <section className="editor-list">
          <div className="editor-head">
            <strong>{r.name}</strong>
            <button onClick={add}>
              <Plus /> Add ingredient
            </button>
          </div>
          {items.map((i) => (
            <div className="editor-row" key={i.id}>
              <div className="ingredient-dot" />
              <div className="editor-name">
                <strong>{i.name}</strong>
                <span>
                  {i.qty > 0 ? "Structured ingredient" : "Removed quantity"}
                </span>
              </div>
              <label>
                <span>Quantity</span>
                <input
                  type="number"
                  min="0"
                  value={i.qty}
                  onChange={(e) => update(i.id, e.target.value)}
                />
              </label>
              <label>
                <span>Unit</span>
                <select
                  value={i.unit}
                  onChange={(e) =>
                    setItems(
                      items.map((x) =>
                        x.id === i.id ? { ...x, unit: e.target.value } : x,
                      ),
                    )
                  }
                >
                  <option>g</option>
                  <option>kg</option>
                  <option>ml</option>
                  <option>l</option>
                </select>
              </label>
              <button
                className="icon-button danger"
                onClick={() => remove(i.id)}
                aria-label={`Remove ${i.name}`}
              >
                <Trash2 />
              </button>
            </div>
          ))}
        </section>
        <aside className="editor-actions">
          <h3>Changes are local</h3>
          <p>
            This demo recalculates from the structured sample nutrition values
            attached to ingredients.
          </p>
          <button
            className="button secondary full"
            onClick={() => {
              reset();
              setItems(
                structuredClone(original.length ? original : r.ingredients),
              );
            }}
          >
            <RotateCcw size={16} /> Reset
          </button>
          <button className="button primary full" onClick={save}>
            <Save size={16} /> Save changes
          </button>
          <button
            className="text-button"
            onClick={() => navigate("/dashboard/transform")}
          >
            Cancel
          </button>
        </aside>
      </div>
    </>
  );
}

function Comparison() {
  const r = useSelectedRecipe();
  const storeOriginal = useStore((s) => s.originalIngredients);
  const transformed = useStore((s) => s.transformedIngredients);
  const original = storeOriginal.length ? storeOriginal : r.ingredients;
  const originalData = calculateRecipe(original);
  const transformedData = calculateRecipe(
    transformed.length ? transformed : original,
  );
  const navigate = useNavigate();
  const keys = [
    ["Energy", "energy", "kcal"],
    ["Protein", "protein", "g"],
    ["Carbohydrates", "carbs", "g"],
    ["Fat", "fat", "g"],
    ["Fibre", "fibre", "g"],
  ];
  return (
    <>
      <PageHead
        eyebrow="NUTRI-TRANSFORM"
        title="Nutritional comparison"
        description="Compare the original and transformed recipe using structured sample values."
      />
      <div className="comparison-grid">
        {keys.map(([label, key, unit]) => {
          const before = originalData[key] || 0;
          const after = transformedData[key] || 0;
          const diff = after - before;
          const pct = before ? Math.round((diff / before) * 100) : 0;
          return (
            <article className="comparison-card" key={key}>
              <span>{label}</span>
              <div>
                <div>
                  <small>Original</small>
                  <strong>
                    {before.toFixed(label === "Energy" ? 0 : 1)} {unit}
                  </strong>
                </div>
                <i>→</i>
                <div>
                  <small>Transformed</small>
                  <strong>
                    {after.toFixed(label === "Energy" ? 0 : 1)} {unit}
                  </strong>
                </div>
              </div>
              <b className={diff < 0 ? "difference down" : "difference"}>
                {diff >= 0 ? "+" : ""}
                {diff.toFixed(label === "Energy" ? 0 : 1)} {unit} ·{" "}
                {pct >= 0 ? "+" : ""}
                {pct}%
              </b>
            </article>
          );
        })}
      </div>
      <div className="summary-band">
        <div>
          <span className="section-kicker">OBJECTIVE SUMMARY</span>
          <h2>Changes in context</h2>
          <p>
            {transformed.length === original.length
              ? "Ingredient quantities or substitutions changed the nutrient totals."
              : `The ingredient list changed from ${original.length} to ${transformed.length} entries.`}{" "}
            Increases and decreases are shown numerically without automatically
            labelling them as good or bad.
          </p>
        </div>
        <button
          className="button secondary"
          onClick={() =>
            useStore.getState().saveTransformation({
              id: "transform-" + Date.now(),
              name: r.name,
              original,
              transformed,
              createdAt: new Date().toISOString(),
            })
          }
        >
          <Bookmark size={16} /> Save transformation
        </button>
      </div>
      <div className="comparison-actions">
        <button
          className="button secondary"
          onClick={() => navigate("/dashboard/transform/edit")}
        >
          Back to edit ingredients
        </button>
        <button
          className="button primary"
          onClick={() => navigate("/dashboard/transform")}
        >
          Start new transformation
        </button>
      </div>
    </>
  );
}
