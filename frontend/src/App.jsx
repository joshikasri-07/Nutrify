
import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Leaf,
  LayoutDashboard,
  Utensils,
  ClipboardList,
  LogOut,
  Search,
  Plus,
  Flame,
  Beef,
  Wheat,
  Droplets,
  User,
  Lock,
  Mail,
  Menu,
  X,
  Apple,
  Activity,
  CalendarDays
} from "lucide-react";

// Backend URL - keep your backend unchanged
const API = "https://nutrify-hfoe.onrender.com/api";

// const API ="http://localhost:7777/api";
// Decode the JWT token
function decodeToken(token) {
  try {
    const payload = token.split(".")[1];
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(
      Math.ceil(base64.length / 4) * 4,
      "="
    );

    return JSON.parse(atob(padded));
  } catch {
    return null;
  }
}

function App() {
  // Authentication states
  const [token, setToken] = useState(
    localStorage.getItem("token") || ""
  );

  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem("user");

      if (savedUser) {
        return JSON.parse(savedUser);
      }

      const savedToken = localStorage.getItem("token");

      return savedToken ? decodeToken(savedToken) : null;
    } catch {
      return null;
    }
  });

  // Application states
  const [page, setPage] = useState(
    localStorage.getItem("token") ? "dashboard" : "login"
  );

  const [foods, setFoods] = useState([]);
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [quantity, setQuantity] = useState({});
  const [message, setMessage] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  // Authentication form
  const [authData, setAuthData] = useState({
    Name: "",
    Age: "",
    email: "",
    password: "",
    height: "",
    weight: ""
  });

  // Admin food form
  const [foodData, setFoodData] = useState({
    name: "",
    category: "",
    image: "",
    servingSize: "",
    servingUnit: "g",
    calories: "",
    protein: "",
    carbs: "",
    fats: "",
    fiber: "",
    sugar: "",
    saturatedFat: "",
    cholesterol: "",
    sodium: "",
    potassium: "",
    vitaminC: "",
    calcium: "",
    iron: "",
    foodType: "Vegetarian"
  });

  const headers = {
    Authorization: `Bearer ${token}`
  };

  // Notification
  const notify = (text) => {
    setMessage(text);

    setTimeout(() => {
      setMessage("");
    }, 3000);
  };

  // Load foods and user's tracking records
  const loadData = async () => {
    if (!token || !user?.id) return;

    setLoading(true);

    try {
      const [foodResponse, trackResponse] = await Promise.all([
        axios.get(`${API}/foods/foods`, { headers }),
        axios.get(`${API}/tracks/mytrack/${user.id}`, { headers })
      ]);

      setFoods(foodResponse.data);
      setTracks(trackResponse.data);
    } catch (error) {
      notify(
        error.response?.data?.message || "Unable to load data"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token && user?.id) {
      loadData();
    }
  }, [token, user?.id]);

  // Handle authentication form inputs
  const handleAuthChange = (e) => {
    setAuthData({
      ...authData,
      [e.target.name]: e.target.value
    });
  };

  // Registration
  const register = async (e) => {
    e.preventDefault();

    try {
      await axios.post(`${API}/users/register`, {
        ...authData,
        Age: Number(authData.Age),
        height: Number(authData.height),
        weight: Number(authData.weight),
        role: "user"
      });

      notify("Registration successful! Please login.");

      setAuthData({
        Name: "",
        Age: "",
        email: "",
        password: "",
        height: "",
        weight: ""
      });

      setPage("login");
    } catch (error) {
      notify(
        error.response?.data?.message || "Registration failed"
      );
    }
  };

  // Login
  const login = async (e) => {
    e.preventDefault();

    try {
      const response = await axios.post(`${API}/users/login`, {
        email: authData.email,
        password: authData.password
      });

      const receivedToken = response.data.token;

      if (!receivedToken) {
        notify(response.data.message || "Login failed");
        return;
      }

      const decodedUser = decodeToken(receivedToken);

      if (!decodedUser?.id) {
        notify("Invalid login token");
        return;
      }

      localStorage.setItem("token", receivedToken);
      localStorage.setItem("user", JSON.stringify(decodedUser));

      setToken(receivedToken);
      setUser(decodedUser);
      setPage("dashboard");

      notify("Welcome to Nutrify!");
    } catch (error) {
      notify(
        error.response?.data?.message || "Login failed"
      );
    }
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setToken("");
    setUser(null);
    setFoods([]);
    setTracks([]);
    setPage("login");

    notify("Logged out successfully");
  };

  // Add food to daily tracking
  const addFood = async (food) => {
    const qty = Number(quantity[food._id] || 1);

    if (!qty || qty < 1) {
      notify("Enter a valid quantity");
      return;
    }

    try {
      await axios.post(
        `${API}/tracks//addfoodTrack`,
        {
          userId: user.id,
          foodId: food._id,
          quantity: String(qty),
          date: new Date().toLocaleDateString()
        },
        { headers }
      );

      notify(`${food.name} added successfully!`);

      await loadData();
    } catch (error) {
      notify(
        error.response?.data?.message || "Could not add food"
      );
    }
  };

  // Admin: Add new food
  const addNewFood = async (e) => {
    e.preventDefault();

    try {
      const numericFields = [
        "servingSize",
        "calories",
        "protein",
        "carbs",
        "fats",
        "fiber",
        "sugar",
        "saturatedFat",
        "cholesterol",
        "sodium",
        "potassium",
        "vitaminC",
        "calcium",
        "iron"
      ];

      const newFood = { ...foodData };

      numericFields.forEach((field) => {
        newFood[field] = Number(newFood[field]);
      });

      await axios.post(
        `${API}/foods/addNewFood`,
        newFood,
        { headers }
      );

      notify("Food added successfully!");

      setFoodData({
        name: "",
        category: "",
        image: "",
        servingSize: "",
        servingUnit: "g",
        calories: "",
        protein: "",
        carbs: "",
        fats: "",
        fiber: "",
        sugar: "",
        saturatedFat: "",
        cholesterol: "",
        sodium: "",
        potassium: "",
        vitaminC: "",
        calcium: "",
        iron: "",
        foodType: "Vegetarian"
      });

      await loadData();
    } catch (error) {
      notify(
        error.response?.data?.message || "Unable to add food"
      );
    }
  };

  // Today's tracking records
  const today = new Date().toLocaleDateString();

  const todaysTracks = tracks.filter(
    (item) => item.date === today
  );

  // Find the food belonging to a tracking record
  const getFood = (item) => {
    return foods.find((food) => food._id === item.foodId);
  };

  // Calculate today's nutrition totals
  const totals = todaysTracks.reduce(
    (sum, item) => {
      const food = getFood(item);

      if (!food) return sum;

      const qty = Number(item.quantity) || 1;

      return {
        calories: sum.calories + Number(food.calories || 0) * qty,
        protein: sum.protein + Number(food.protein || 0) * qty,
        carbs: sum.carbs + Number(food.carbs || 0) * qty,
        fats: sum.fats + Number(food.fats || 0) * qty,
        fiber: sum.fiber + Number(food.fiber || 0) * qty
      };
    },
    {
      calories: 0,
      protein: 0,
      carbs: 0,
      fats: 0,
      fiber: 0
    }
  );

  // Filter foods using search
  const filteredFoods = foods.filter((food) =>
    food.name?.toLowerCase().includes(search.toLowerCase())
  );

  // Update food form inputs
  const handleFoodChange = (e) => {
    setFoodData({
      ...foodData,
      [e.target.name]: e.target.value
    });
  };

  // Navigation
  const navigate = (selectedPage) => {
    setPage(selectedPage);
    setMenuOpen(false);
  };

  // Login and Registration screens
  if (!token || !user?.id) {
    return (
      <div className="auth-page">
        <div className="auth-decoration">
          <div className="auth-circle circle-one"></div>
          <div className="auth-circle circle-two"></div>
        </div>

        <div className="auth-card">
          <div className="brand auth-brand">
            <div className="brand-icon">
              <Leaf size={26} />
            </div>
            <h1>Nutrify</h1>
          </div>

          <p className="auth-subtitle">
            Eat better. Feel better. Live healthier.
          </p>

          {page === "register" ? (
            <>
              <h2>Create your account</h2>
              <p className="muted">
                Start your healthy lifestyle today.
              </p>

              <form onSubmit={register}>
                <label>Full Name</label>
                <input
                  name="Name"
                  placeholder="Enter your name"
                  value={authData.Name}
                  onChange={handleAuthChange}
                  required
                />

                <label>Age</label>
                <input
                  type="number"
                  name="Age"
                  placeholder="Enter your age"
                  value={authData.Age}
                  onChange={handleAuthChange}
                  required
                />

                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  value={authData.email}
                  onChange={handleAuthChange}
                  required
                />

                <label>Password</label>
                <input
                  type="password"
                  name="password"
                  placeholder="Create a password"
                  value={authData.password}
                  onChange={handleAuthChange}
                  required
                />

                <div className="form-row">
                  <div>
                    <label>Height (cm)</label>
                    <input
                      type="number"
                      name="height"
                      placeholder="Height"
                      value={authData.height}
                      onChange={handleAuthChange}
                      required
                    />
                  </div>

                  <div>
                    <label>Weight (kg)</label>
                    <input
                      type="number"
                      name="weight"
                      placeholder="Weight"
                      value={authData.weight}
                      onChange={handleAuthChange}
                      required
                    />
                  </div>
                </div>

                <button className="primary-btn full-btn">
                  Create Account
                </button>
              </form>

              <p className="auth-switch">
                Already have an account?{" "}
                <button onClick={() => setPage("login")}>
                  Login
                </button>
              </p>
            </>
          ) : (
            <>
              <h2>Welcome back!</h2>
              <p className="muted">
                Login to continue your nutrition journey.
              </p>

              <form onSubmit={login}>
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  value={authData.email}
                  onChange={handleAuthChange}
                  required
                />

                <label>Password</label>
                <input
                  type="password"
                  name="password"
                  placeholder="Enter your password"
                  value={authData.password}
                  onChange={handleAuthChange}
                  required
                />

                <button className="primary-btn full-btn">
                  Login
                </button>
              </form>

              <p className="auth-switch">
                Don't have an account?{" "}
                <button onClick={() => setPage("register")}>
                  Register
                </button>
              </p>
            </>
          )}
        </div>

        {message && (
          <div className="toast">{message}</div>
        )}
      </div>
    );
  }

  // Main application
  return (
    <div className="app-container">

      {/* Sidebar */}
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon">
            <Leaf size={25} />
          </div>
          <h2>Nutrify</h2>

          <button
            className="close-menu"
            onClick={() => setMenuOpen(false)}
          >
            <X />
          </button>
        </div>

        <p className="sidebar-label">MENU</p>

        <nav>
          <button
            className={page === "dashboard" ? "nav-item active" : "nav-item"}
            onClick={() => navigate("dashboard")}
          >
            <LayoutDashboard size={19} />
            Dashboard
          </button>

          <button
            className={page === "foods" ? "nav-item active" : "nav-item"}
            onClick={() => navigate("foods")}
          >
            <Utensils size={19} />
            Foods
          </button>

          <button
            className={page === "tracks" ? "nav-item active" : "nav-item"}
            onClick={() => navigate("tracks")}
          >
            <ClipboardList size={19} />
            My Tracking
          </button>

          {user.role === "admin" && (
            <button
              className={page === "admin" ? "nav-item active" : "nav-item"}
              onClick={() => navigate("admin")}
            >
              <Plus size={19} />
              Add Food
            </button>
          )}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <div className="user-avatar">
              <User size={20} />
            </div>

            <div>
              <strong>{user.email?.split("@")[0] || "User"}</strong>
              <span>{user.role || "user"}</span>
            </div>
          </div>

          <button className="logout-btn" onClick={logout}>
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="main-content">

        <header className="topbar">
          <button
            className="menu-toggle"
            onClick={() => setMenuOpen(true)}
          >
            <Menu />
          </button>

          <div>
            <h2>
              {page === "dashboard" && "Dashboard"}
              {page === "foods" && "Explore Foods"}
              {page === "tracks" && "My Food Tracking"}
              {page === "admin" && "Add New Food"}
            </h2>

            <p>Welcome to your healthy space!</p>
          </div>

          <div className="topbar-user">
            <div className="user-avatar">
              <User size={19} />
            </div>
          </div>
        </header>

        {loading && (
          <p className="loading-text">Loading your data...</p>
        )}

        {/* DASHBOARD */}
        {page === "dashboard" && (
          <section className="page-content">

            <div className="welcome-banner">
              <div>
                <span className="welcome-tag">
                  YOUR HEALTH JOURNEY
                </span>

                <h1>
                  Hello, {user.email?.split("@")[0] || "there"}!
                </h1>

                <p>
                  Small healthy choices make a big difference.
                  Keep tracking your meals!
                </p>
              </div>

              <div className="welcome-illustration">
                <Apple size={90} />
              </div>
            </div>

            <div className="section-heading">
              <div>
                <h2>Today's Nutrition</h2>
                <p>Your nutritional summary for today.</p>
              </div>

              <span className="date-label">
                <CalendarDays size={16} />
                {today}
              </span>
            </div>

            <div className="nutrition-grid">

              <NutritionCard
                icon={<Flame />}
                title="Calories"
                value={Math.round(totals.calories)}
                unit="kcal"
              />

              <NutritionCard
                icon={<Beef />}
                title="Protein"
                value={totals.protein.toFixed(1)}
                unit="g"
              />

              <NutritionCard
                icon={<Wheat />}
                title="Carbs"
                value={totals.carbs.toFixed(1)}
                unit="g"
              />

              <NutritionCard
                icon={<Droplets />}
                title="Fats"
                value={totals.fats.toFixed(1)}
                unit="g"
              />

              <NutritionCard
                icon={<Activity />}
                title="Fiber"
                value={totals.fiber.toFixed(1)}
                unit="g"
              />

            </div>

            <div className="section-heading">
              <div>
                <h2>Today's Food</h2>
                <p>Foods you have added today.</p>
              </div>

              <button
                className="text-btn"
                onClick={() => navigate("tracks")}
              >
                View all
              </button>
            </div>

            <div className="track-list">
              {todaysTracks.length === 0 ? (
                <Empty
                  title="No food tracked today"
                  desc="Explore foods and add your first meal."
                  action={() => navigate("foods")}
                />
              ) : (
                todaysTracks.map((item) => (
                  <TrackRow
                    key={item._id}
                    item={item}
                    food={getFood(item)}
                  />
                ))
              )}
            </div>

            <button
              className="primary-btn add-food-cta"
              onClick={() => navigate("foods")}
            >
              <Plus size={18} />
              Add Food
            </button>

          </section>
        )}

        {/* FOODS PAGE */}
        {page === "foods" && (
          <section className="page-content">

            <div className="page-intro">
              <h1>Discover Healthy Foods</h1>
              <p>
                Explore food items and track your daily nutrition.
              </p>
            </div>

            <div className="search-box">
              <Search size={20} />

              <input
                type="text"
                placeholder="Search for food..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {filteredFoods.length === 0 ? (
              <Empty
                title="No foods found"
                desc="Try searching with another food name."
              />
            ) : (
              <div className="food-grid">
                {filteredFoods.map((food) => (
                  <div className="food-card" key={food._id}>

                    <div className="food-image">
                      {food.image ? (
                        <img
                          src={food.image}
                          alt={food.name}
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      ) : (
                        <Apple size={55} />
                      )}
                    </div>

                    <div className="food-card-content">
                      <div className="food-title-row">
                        <h3>{food.name}</h3>

                        <span className="food-type">
                          {food.foodType || "Food"}
                        </span>
                      </div>

                      <p className="food-category">
                        {food.category}
                      </p>

                      <div className="food-calories">
                        <Flame size={17} />
                        <strong>{food.calories} kcal</strong>
                        <span>
                          / {food.servingSize} {food.servingUnit}
                        </span>
                      </div>

                      <div className="food-macros">
                        <span>
                          Protein
                          <strong>{food.protein}g</strong>
                        </span>

                        <span>
                          Carbs
                          <strong>{food.carbs}g</strong>
                        </span>

                        <span>
                          Fats
                          <strong>{food.fats}g</strong>
                        </span>
                      </div>

                      <div className="quantity-row">
                        <label>Quantity</label>

                        <input
                          type="number"
                          min="1"
                          value={quantity[food._id] || 1}
                          onChange={(e) =>
                            setQuantity({
                              ...quantity,
                              [food._id]: e.target.value
                            })
                          }
                        />
                      </div>

                      <button
                        className="primary-btn full-btn"
                        onClick={() => addFood(food)}
                      >
                        <Plus size={17} />
                        Add to Track
                      </button>
                    </div>

                  </div>
                ))}
              </div>
            )}

          </section>
        )}

        {/* TRACKING PAGE */}
        {page === "tracks" && (
          <section className="page-content">

            <div className="page-intro">
              <h1>My Food History</h1>
              <p>
                All your recorded food entries.
              </p>
            </div>

            <div className="track-summary">
              <div>
                <span>Total Entries</span>
                <h2>{tracks.length}</h2>
              </div>

              <div>
                <span>Today's Entries</span>
                <h2>{todaysTracks.length}</h2>
              </div>

              <div>
                <span>Today's Calories</span>
                <h2>{Math.round(totals.calories)} kcal</h2>
              </div>
            </div>

            <div className="section-heading">
              <h2>All Entries</h2>
            </div>

            <div className="track-list">
              {tracks.length === 0 ? (
                <Empty
                  title="Your track is empty"
                  desc="Add food items to start tracking."
                  action={() => navigate("foods")}
                />
              ) : (
                [...tracks].reverse().map((item) => (
                  <div className="track-line" key={item._id}>
                    <TrackRow
                      item={item}
                      food={getFood(item)}
                    />
                  </div>
                ))
              )}
            </div>

          </section>
        )}

        {/* ADMIN PAGE */}
        {page === "admin" && user.role === "admin" && (
          <section className="page-content">

            <div className="page-intro">
              <h1>Add a New Food</h1>
              <p>
                Enter the food details and nutritional information.
              </p>
            </div>

            <form className="admin-form" onSubmit={addNewFood}>

              <h3>Basic Information</h3>

              <div className="admin-form-grid">

                <FormField
                  label="Food Name"
                  name="name"
                  value={foodData.name}
                  onChange={handleFoodChange}
                  required
                />

                <FormField
                  label="Category"
                  name="category"
                  value={foodData.category}
                  onChange={handleFoodChange}
                  required
                />

                <FormField
                  label="Image URL"
                  name="image"
                  value={foodData.image}
                  onChange={handleFoodChange}
                />

                <FormField
                  label="Serving Size"
                  name="servingSize"
                  type="number"
                  value={foodData.servingSize}
                  onChange={handleFoodChange}
                  required
                />

                <div className="field-group">
                  <label>Serving Unit</label>
                  <select
                    name="servingUnit"
                    value={foodData.servingUnit}
                    onChange={handleFoodChange}
                  >
                    <option value="g">Grams (g)</option>
                    <option value="ml">Millilitres (ml)</option>
                    <option value="piece">Piece</option>
                    <option value="cup">Cup</option>
                  </select>
                </div>

                <div className="field-group">
                  <label>Food Type</label>
                  <select
                    name="foodType"
                    value={foodData.foodType}
                    onChange={handleFoodChange}
                  >
                    <option value="Vegetarian">Vegetarian</option>
                    <option value="Non-Vegetarian">
                      Non-Vegetarian
                    </option>
                  </select>
                </div>

              </div>

              <h3>Nutritional Information</h3>

              <div className="admin-form-grid">

                {[
                  ["calories", "Calories (kcal)"],
                  ["protein", "Protein (g)"],
                  ["carbs", "Carbs (g)"],
                  ["fats", "Fats (g)"],
                  ["fiber", "Fiber (g)"],
                  ["sugar", "Sugar (g)"],
                  ["saturatedFat", "Saturated Fat (g)"],
                  ["cholesterol", "Cholesterol (mg)"],
                  ["sodium", "Sodium (mg)"],
                  ["potassium", "Potassium (mg)"],
                  ["vitaminC", "Vitamin C (mg)"],
                  ["calcium", "Calcium (mg)"],
                  ["iron", "Iron (mg)"]
                ].map(([name, label]) => (
                  <FormField
                    key={name}
                    label={label}
                    name={name}
                    type="number"
                    value={foodData[name]}
                    onChange={handleFoodChange}
                    required
                  />
                ))}

              </div>

              <button className="primary-btn admin-submit">
                <Plus size={18} />
                Add Food to Database
              </button>

            </form>

          </section>
        )}

      </main>

      {menuOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setMenuOpen(false)}
        ></div>
      )}

      {message && (
        <div className="toast">
          {message}
        </div>
      )}

    </div>
  );
}

// Nutrition summary card
function NutritionCard({ icon, title, value, unit }) {
  return (
    <div className="nutrition-card">
      <div className="nutrition-icon">
        {icon}
      </div>

      <p>{title}</p>

      <h2>
        {value} <span>{unit}</span>
      </h2>
    </div>
  );
}

// Food tracking row
function TrackRow({ item, food }) {
  if (!food) return null;

  const qty = Number(item.quantity) || 1;

  return (
    <div className="track-row">
      <div className="track-food-icon">
        <Utensils size={19} />
      </div>

      <div className="track-details">
        <strong>{food.name}</strong>
        <span>
          {item.date} · Quantity: {qty} serving(s)
        </span>
      </div>

      <strong className="track-kcal">
        {Math.round(Number(food.calories || 0) * qty)} kcal
      </strong>
    </div>
  );
}

// Empty state
function Empty({ title, desc, action }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        <Apple size={35} />
      </div>

      <h3>{title}</h3>
      <p>{desc}</p>

      {action && (
        <button
          className="primary-btn"
          onClick={action}
        >
          Explore Foods
        </button>
      )}
    </div>
  );
}

// Reusable admin form field
function FormField({
  label,
  name,
  type = "text",
  value,
  onChange,
  required = false
}) {
  return (
    <div className="field-group">
      <label>{label}</label>

      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        min={type === "number" ? "0" : undefined}
        step={type === "number" ? "any" : undefined}
      />
    </div>
  );
}

export default App;
