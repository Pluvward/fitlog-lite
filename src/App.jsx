import { useEffect, useState } from "react";
import "./App.css";



const STORAGE_KEYS = {
  MEALS: "fitlog_meals",
  WORKOUTS: "fitlog_workouts",
};

function loadArrayFromStorage(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (err) {
    console.error("Error reading from localStorage", err);
    return [];
  }
}

function saveArrayToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error("Error writing to localStorage", err);
  }
}


function getTodayString() {
  const d = new Date();
  // pad month/day with leading 0
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

function isDateInLastNDays(dateStr, n) {
  if (!dateStr) return false;
  const today = new Date(getTodayString());
  const target = new Date(dateStr);
  const diffMs = today - target;
  const diffDays = diffMs / (1000 * 60 * 60 * 24);
  return diffDays >= 0 && diffDays <= n;
}


function App() {

  const [meals, setMeals] = useState([]);
  const [workouts, setWorkouts] = useState([]);


  const [activeTab, setActiveTab] = useState("dashboard");


  const [dashboardFilter, setDashboardFilter] = useState("today");


  useEffect(() => {
    const storedMeals = loadArrayFromStorage(STORAGE_KEYS.MEALS);
    const storedWorkouts = loadArrayFromStorage(STORAGE_KEYS.WORKOUTS);
    setMeals(storedMeals);
    setWorkouts(storedWorkouts);
  }, []);


  useEffect(() => {
    saveArrayToStorage(STORAGE_KEYS.MEALS, meals);
  }, [meals]);


  useEffect(() => {
    saveArrayToStorage(STORAGE_KEYS.WORKOUTS, workouts);
  }, [workouts]);


  function handleAddMeal(newMeal) {

    const mealWithId = { ...newMeal, id: Date.now() + Math.random() };
    setMeals((prev) => [...prev, mealWithId]);
  }

  function handleUpdateMeal(updatedMeal) {
    setMeals((prev) =>
      prev.map((m) => (m.id === updatedMeal.id ? updatedMeal : m))
    );
  }

  function handleDeleteMeal(id) {
    setMeals((prev) => prev.filter((m) => m.id !== id));
  }

  // For workouts
  function handleAddWorkout(newWorkout) {
    const workoutWithId = { ...newWorkout, id: Date.now() + Math.random() };
    setWorkouts((prev) => [...prev, workoutWithId]);
  }

  function handleUpdateWorkout(updatedWorkout) {
    setWorkouts((prev) =>
      prev.map((w) => (w.id === updatedWorkout.id ? updatedWorkout : w))
    );
  }

  function handleDeleteWorkout(id) {
    setWorkouts((prev) => prev.filter((w) => w.id !== id));
  }



  const todayStr = getTodayString();

  function filterByDashboard(entries) {
    if (dashboardFilter === "today") {
      return entries.filter((e) => e.date === todayStr);
    } else if (dashboardFilter === "week") {
      return entries.filter((e) => isDateInLastNDays(e.date, 7));
    } else {
      // "all"
      return entries;
    }
  }

  const filteredMeals = filterByDashboard(meals);
  const filteredWorkouts = filterByDashboard(workouts);

  // Sum calories + protein from meals
  const totalCalories = filteredMeals.reduce(
    (sum, m) => sum + Number(m.calories || 0),
    0
  );
  const totalProtein = filteredMeals.reduce(
    (sum, m) => sum + Number(m.protein || 0),
    0
  );

  // Count workouts
  const workoutCount = filteredWorkouts.length;

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>FitLog Lite</h1>
      </header>

      {/* TAB BUTTONS */}
      <nav className="tab-nav">
        <button
          className={activeTab === "dashboard" ? "tab active" : "tab"}
          onClick={() => setActiveTab("dashboard")}
        >
          Dashboard
        </button>
        <button
          className={activeTab === "meals" ? "tab active" : "tab"}
          onClick={() => setActiveTab("meals")}
        >
          Meals
        </button>
        <button
          className={activeTab === "workouts" ? "tab active" : "tab"}
          onClick={() => setActiveTab("workouts")}
        >
          Workouts
        </button>
      </nav>

      <main className="main-content">
        {activeTab === "dashboard" && (
          <Dashboard
            totalCalories={totalCalories}
            totalProtein={totalProtein}
            workoutCount={workoutCount}
            dashboardFilter={dashboardFilter}
            setDashboardFilter={setDashboardFilter}
          />
        )}

        {activeTab === "meals" && (
          <MealsSection
            meals={meals}
            onAddMeal={handleAddMeal}
            onUpdateMeal={handleUpdateMeal}
            onDeleteMeal={handleDeleteMeal}
          />
        )}

        {activeTab === "workouts" && (
          <WorkoutsSection
            workouts={workouts}
            onAddWorkout={handleAddWorkout}
            onUpdateWorkout={handleUpdateWorkout}
            onDeleteWorkout={handleDeleteWorkout}
          />
        )}
      </main>
    </div>
  );
}


function Dashboard({
  totalCalories,
  totalFat,
  totalProtein,
  workoutCount,
  dashboardFilter,
  setDashboardFilter,
}) {
  return (
    <section>
      <h2>Dashboard Summary</h2>

      <div className="filter-row">
        <span>Filter:</span>
        <button
          className={dashboardFilter === "today" ? "pill active" : "pill"}
          onClick={() => setDashboardFilter("today")}
        >
          Today
        </button>
        <button
          className={dashboardFilter === "week" ? "pill active" : "pill"}
          onClick={() => setDashboardFilter("week")}
        >
          This Week
        </button>
        <button
          className={dashboardFilter === "all" ? "pill active" : "pill"}
          onClick={() => setDashboardFilter("all")}
        >
          All
        </button>
      </div>

      <div className="cards-row">
        <div className="stat-card">
          <h3>Calories</h3>
          <p className="stat-number">{totalCalories}</p>
        </div>
        <div className="stat-card">
          <h3>Protein (g)</h3>
          <p className="stat-number">{totalProtein}</p>
        </div>
        <div className="stat-card">
          <h3>Workouts</h3>
          <p className="stat-number">{workoutCount}</p>
        </div>
      </div>
    </section>
  );
}



function MealsSection({ meals, onAddMeal, onUpdateMeal, onDeleteMeal }) {
  const [foodName, setFoodName] = useState("");
  const [calories, setCalories] = useState("");
  const [protein, setProtein] = useState("");
  const [carbs, setCarbs] = useState("");
  const [fat, setFat] = useState("");
  const [date, setDate] = useState(getTodayString());


  const [editingMealId, setEditingMealId] = useState(null);

  function resetForm() {
    setFoodName("");
    setCalories("");
    setProtein("");
    setCarbs("");
    setFat("");
    setDate(getTodayString());
    setEditingMealId(null);
  }

  function handleSubmit(e) {
    e.preventDefault();

    //require name & calories
    if (!foodName.trim() || !calories) {
      alert("Please enter at least a food name and calories.");
      return;
    }

    const mealData = {
      foodName,
      calories: Number(calories),
      protein: Number(protein || 0),
      carbs: Number(carbs || 0),
      fat: Number(fat || 0),
      date,
    };

    if (editingMealId === null) {
      // ADD mode
      onAddMeal(mealData);
    } else {
      // EDIT mode
      onUpdateMeal({ ...mealData, id: editingMealId });
    }

    resetForm();
  }

  function handleEditClick(meal) {
    setFoodName(meal.foodName);
    setCalories(meal.calories);
    setProtein(meal.protein);
    setCarbs(meal.carbs);
    setFat(meal.fat);
    setDate(meal.date);
    setEditingMealId(meal.id);
  }

  function handleCancelEdit() {
    resetForm();
  }

  return (
    <section>
      <h2>Meals</h2>

      <form className="simple-form" onSubmit={handleSubmit}>
        <h3>{editingMealId ? "Edit Meal" : "Add Meal"}</h3>

        <div className="form-row">
          <label>
            Food Name
            <input
              type="text"
              value={foodName}
              onChange={(e) => setFoodName(e.target.value)}
              placeholder="e.g. Chicken & rice"
            />
          </label>

          <label>
            Calories
            <input
              type="number"
              value={calories}
              onChange={(e) => setCalories(e.target.value)}
              min="0"
            />
          </label>

          <label>
            Protein (g)
            <input
              type="number"
              value={protein}
              onChange={(e) => setProtein(e.target.value)}
              min="0"
            />
          </label>

          <label>
            Carbs (g)
            <input
              type="number"
              value={carbs}
              onChange={(e) => setCarbs(e.target.value)}
              min="0"
            />
          </label>

          <label>
            Fat (g)
            <input
              type="number"
              value={fat}
              onChange={(e) => setFat(e.target.value)}
              min="0"
            />
          </label>

          <label>
            Date
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </label>
        </div>

        <div className="form-actions">
          <button type="submit">
            {editingMealId ? "Save Changes" : "Add Meal"}
          </button>
          {editingMealId && (
            <button type="button" className="secondary" onClick={handleCancelEdit}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="list-container">
        <h3>Meal Entries</h3>
        {meals.length === 0 ? (
          <p className="empty-text">No meals yet. Add your first one above.</p>
        ) : (
          <table className="simple-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Food</th>
                <th>Cal</th>
                <th>P</th>
                <th>C</th>
                <th>F</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {meals.map((meal) => (
                <tr key={meal.id}>
                  <td>{meal.date}</td>
                  <td>{meal.foodName}</td>
                  <td>{meal.calories}</td>
                  <td>{meal.protein}</td>
                  <td>{meal.carbs}</td>
                  <td>{meal.fat}</td>
                  <td>
                    <button
                      type="button"
                      className="link-button"
                      onClick={() => handleEditClick(meal)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="link-button danger"
                      onClick={() => onDeleteMeal(meal.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}


function WorkoutsSection({
  workouts,
  onAddWorkout,
  onUpdateWorkout,
  onDeleteWorkout,
}) {
  const [exerciseName, setExerciseName] = useState("");
  const [sets, setSets] = useState("");
  const [reps, setReps] = useState("");
  const [weight, setWeight] = useState("");
  const [date, setDate] = useState(getTodayString());
  const [editingWorkoutId, setEditingWorkoutId] = useState(null);

  function resetForm() {
    setExerciseName("");
    setSets("");
    setReps("");
    setWeight("");
    setDate(getTodayString());
    setEditingWorkoutId(null);
  }

  function handleSubmit(e) {
    e.preventDefault();

    if (!exerciseName.trim()) {
      alert("Please enter an exercise name.");
      return;
    }

    const workoutData = {
      exerciseName,
      sets: Number(sets || 0),
      reps: Number(reps || 0),
      weight: Number(weight || 0),
      date,
    };

    if (editingWorkoutId === null) {
      onAddWorkout(workoutData);
    } else {
      onUpdateWorkout({ ...workoutData, id: editingWorkoutId });
    }

    resetForm();
  }

  function handleEditClick(workout) {
    setExerciseName(workout.exerciseName);
    setSets(workout.sets);
    setReps(workout.reps);
    setWeight(workout.weight);
    setDate(workout.date);
    setEditingWorkoutId(workout.id);
  }

  function handleCancelEdit() {
    resetForm();
  }

  return (
    <section>
      <h2>Workouts</h2>

      <form className="simple-form" onSubmit={handleSubmit}>
        <h3>{editingWorkoutId ? "Edit Workout" : "Add Workout"}</h3>

        <div className="form-row">
          <label>
            Exercise
            <input
              type="text"
              value={exerciseName}
              onChange={(e) => setExerciseName(e.target.value)}
              placeholder="e.g. Bench Press"
            />
          </label>

          <label>
            Sets
            <input
              type="number"
              value={sets}
              onChange={(e) => setSets(e.target.value)}
              min="0"
            />
          </label>

          <label>
            Reps
            <input
              type="number"
              value={reps}
              onChange={(e) => setReps(e.target.value)}
              min="0"
            />
          </label>

          <label>
            Weight (lbs)
            <input
              type="number"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              min="0"
            />
          </label>

          <label>
            Date
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </label>
        </div>

        <div className="form-actions">
          <button type="submit">
            {editingWorkoutId ? "Save Changes" : "Add Workout"}
          </button>
          {editingWorkoutId && (
            <button type="button" className="secondary" onClick={handleCancelEdit}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="list-container">
        <h3>Workout Entries</h3>
        {workouts.length === 0 ? (
          <p className="empty-text">
            No workouts yet. Log a set/reps/weight above.
          </p>
        ) : (
          <table className="simple-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Exercise</th>
                <th>Sets</th>
                <th>Reps</th>
                <th>Weight</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {workouts.map((w) => (
                <tr key={w.id}>
                  <td>{w.date}</td>
                  <td>{w.exerciseName}</td>
                  <td>{w.sets}</td>
                  <td>{w.reps}</td>
                  <td>{w.weight}</td>
                  <td>
                    <button
                      type="button"
                      className="link-button"
                      onClick={() => handleEditClick(w)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="link-button danger"
                      onClick={() => onDeleteWorkout(w.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}

export default App;
