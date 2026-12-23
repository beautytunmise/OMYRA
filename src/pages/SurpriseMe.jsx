import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowLeft, ArrowRight, Clock3, Globe2, Search, Shuffle, Users2 } from "lucide-react";
import { recipes, calculateRecipePerServing } from "../data/recipes.js";

export default function SurpriseMe() {
  const location = useLocation();
  const [query, setQuery] = useState("");
  const [cuisine, setCuisine] = useState("All cuisines");
  const [pickedId, setPickedId] = useState("");
  const isDashboard = location.pathname.startsWith("/dashboard");
  const cuisines = [...new Set(recipes.map((recipe) => recipe.cuisine).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b));
  const searchTerm = query.trim().toLowerCase();
  const results = recipes.filter((recipe) => {
    const matchesCuisine = cuisine === "All cuisines" || recipe.cuisine === cuisine;
    const searchable = [
      recipe.name,
      recipe.cuisine,
      recipe.category,
      recipe.description,
      ...(recipe.ingredients || []).map((ingredient) => ingredient.name),
    ].filter(Boolean).join(" ").toLowerCase();
    return matchesCuisine && (!searchTerm || searchable.includes(searchTerm));
  });
  const picked = results.find((recipe) => recipe.id === pickedId);

  const pickRecipe = () => {
    if (!results.length) return;
    const options = results.length > 1
      ? results.filter((recipe) => recipe.id !== pickedId)
      : results;
    const next = options[Math.floor(Math.random() * options.length)];
    setPickedId(next.id);
  };

  const clearSearch = () => {
    setQuery("");
    setCuisine("All cuisines");
    setPickedId("");
  };

  return (
    <main className={`surprise-page${isDashboard ? " is-dashboard" : " is-public"}`}>
      <Link className="surprise-back-link" to={isDashboard ? "/dashboard" : "/"}>
        <ArrowLeft size={15} /> {isDashboard ? "Dashboard" : "OMYRA home"}
      </Link>
      <section className="surprise-heading">
        <span className="section-kicker"><Globe2 size={14} /> GLOBAL FOOD SEARCH</span>
        <h1>What should we cook today?</h1>
        <p>Search dishes, ingredients, and cuisines from the OMYRA recipe collection, or let chance choose your next meal.</p>
      </section>

      <section className="surprise-controls" aria-label="Search global recipes">
        <label className="surprise-search">
          <Search size={18} />
          <input
            type="search"
            value={query}
            aria-label="Search dishes, ingredients, or cuisines"
            placeholder="Try a dish, ingredient, or cuisine"
            onChange={(event) => {
              setQuery(event.target.value);
              setPickedId("");
            }}
          />
        </label>
        <label className="surprise-cuisine">
          <span>Cuisine</span>
          <select value={cuisine} onChange={(event) => { setCuisine(event.target.value); setPickedId(""); }}>
            <option>All cuisines</option>
            {cuisines.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
        <button className="button primary surprise-pick-button" type="button" onClick={pickRecipe} disabled={!results.length}>
          <Shuffle size={16} /> Surprise me
        </button>
      </section>

      <div className="surprise-results-heading">
        <span>{results.length} {results.length === 1 ? "recipe" : "recipes"}</span>
        {(query || cuisine !== "All cuisines") && <button type="button" onClick={clearSearch}>Clear search</button>}
      </div>

      {picked && (
        <section className="surprise-picked" aria-live="polite" aria-label="Your surprise recipe">
          <img src={picked.image} alt={picked.name} />
          <div className="surprise-picked-copy">
            <span className="section-kicker">YOUR PICK · {picked.cuisine}</span>
            <h2>{picked.name}</h2>
            <p>{picked.description}</p>
            <div className="surprise-recipe-meta">
              <span><Clock3 size={15} /> {picked.time} min</span>
              <span><Users2 size={15} /> {picked.servings} servings</span>
            </div>
            <Link className="button cream" to={`/dashboard/recipe-lab/recipe/${picked.id}`}>
              Open recipe <ArrowRight size={16} />
            </Link>
          </div>
          <div className="surprise-picked-nutrition">
            <span>EST. PER SERVING</span>
            <strong>{Math.round(calculateRecipePerServing(picked).energy)} <small>kcal</small></strong>
          </div>
        </section>
      )}

      {results.length ? (
        <section className="surprise-recipe-grid" aria-label="Recipe search results">
          {results.map((recipe) => {
            const nutrition = calculateRecipePerServing(recipe);
            return (
              <article className={`surprise-recipe-card${picked?.id === recipe.id ? " is-picked" : ""}`} key={recipe.id}>
                <Link className="surprise-recipe-image" to={`/dashboard/recipe-lab/recipe/${recipe.id}`}>
                  <img src={recipe.image} alt={recipe.name} loading="lazy" />
                </Link>
                <div className="surprise-card-body">
                  <span>{recipe.cuisine} · {recipe.category}</span>
                  <h2>{recipe.name}</h2>
                  <p>{recipe.description}</p>
                  <div className="surprise-card-footer">
                    <span>{recipe.time} min · {Math.round(nutrition.energy)} kcal / serving</span>
                    <Link to={`/dashboard/recipe-lab/recipe/${recipe.id}`} aria-label={`View ${recipe.name}`}><ArrowRight size={17} /></Link>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      ) : (
        <div className="surprise-empty-state">
          <Search size={20} />
          <h2>No recipes match that search</h2>
          <p>Try a broader ingredient or choose another cuisine.</p>
          <button type="button" className="button secondary" onClick={clearSearch}>Show all recipes</button>
        </div>
      )}
    </main>
  );
}