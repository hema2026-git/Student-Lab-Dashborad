
import { useState, useEffect } from "react";

import {
  LayoutDashboard,
  BookOpen,
  Bell,
  Search,
  LogOut,
  Menu,
  X,
  FlaskConical,
  Database,
  Code,
  Brain,
  FileText,
  ArrowRight,
  Home,
  BarChart3,
} from "lucide-react";

import "./App.css";
import Analytics from "./Analytics";

// Existing lab resources
const resources = [
  {
    id: 1,
    title: "Programming Lab",
    category: "Programming",
    description: "Java, Python and C programming experiments.",
    icon: Code,
    materials: [
      "Java Programming Manual",
      "Python Lab Exercises",
      "C Programming Experiments",
    ],
  },
  {
    id: 2,
    title: "Database Lab",
    category: "Database",
    description: "SQL queries, database concepts and practicals.",
    icon: Database,
    materials: [
      "SQL Lab Manual",
      "MySQL Queries",
      "Database Exercises",
    ],
  },
  {
    id: 3,
    title: "Web Technology Lab",
    category: "Web Development",
    description: "HTML, CSS, JavaScript and React resources.",
    icon: FlaskConical,
    materials: [
      "HTML and CSS Manual",
      "JavaScript Programs",
      "React Practical Guide",
    ],
  },
  {
    id: 4,
    title: "AI & ML Lab",
    category: "Artificial Intelligence",
    description: "Machine learning algorithms and AI experiments.",
    icon: Brain,
    materials: [
      "Python AI Programs",
      "Machine Learning Manual",
      "AI Lab Exercises",
    ],
  },
  {
    id: 5,
    title: "Lab Manuals",
    category: "Documents",
    description: "Access your subject-wise lab manuals.",
    icon: FileText,
    materials: [
      "Semester Lab Manuals",
      "Practical Record Format",
      "Lab Instructions",
    ],
  },
];

function App() {
  // Login states
  const [loggedIn, setLoggedIn] = useState(false);
  const [username, setUsername] = useState("");

  // Navigation states
  const [activePage, setActivePage] = useState("Dashboard");
  const [search, setSearch] = useState("");
  const [selectedResource, setSelectedResource] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  // Existing Notices API states
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [apiSearch, setApiSearch] = useState("");
  const [selectedUser, setSelectedUser] = useState("all");

  // Fetch Notices API data
  useEffect(() => {
    const fetchPosts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          "https://jsonplaceholder.typicode.com/posts"
        );

        if (!response.ok) {
          throw new Error("Failed to fetch data");
        }

        const data = await response.json();

        setPosts(data);
      } catch (err) {
        setError("Unable to load posts. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, []);

  // Search existing lab resources
  const filteredResources = resources.filter((resource) =>
    `${resource.title} ${resource.category} ${resource.description} ${resource.materials.join(
      " "
    )}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // Search and filter API posts
  const filteredPosts = posts.filter((post) => {
    const matchesSearch =
      post.title.toLowerCase().includes(apiSearch.toLowerCase()) ||
      post.body.toLowerCase().includes(apiSearch.toLowerCase());

    const matchesUser =
      selectedUser === "all" ||
      post.userId.toString() === selectedUser;

    return matchesSearch && matchesUser;
  });

  // Sidebar navigation
  const navigation = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Lab Resources", icon: BookOpen },
    { name: "Analytics", icon: BarChart3 },
    { name: "Notices", icon: Bell },
  ];

  // Navigation function
  const openPage = (page) => {
    setActivePage(page);
    setSelectedResource(null);
    setSearch("");
    setApiSearch("");
    setSelectedUser("all");
    setMenuOpen(false);
  };

  // Login page
  if (!loggedIn) {
    return (
      <div className="login-page">
        <div className="login-box">
          <div className="login-logo">
            <BookOpen size={34} />
          </div>

          <h1>Student Lab Portal</h1>

          <p>Access your laboratory learning resources</p>

          <form
            onSubmit={(e) => {
              e.preventDefault();

              if (username.trim()) {
                setLoggedIn(true);
              }
            }}
          >
            <label>Student Name</label>

            <input
              type="text"
              placeholder="Enter your name"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />

            <button className="login-button" type="submit">
              Login to Dashboard
            </button>
          </form>

          <small>Student Learning Resource Portal</small>
        </div>
      </div>
    );
  }

  return (
    <div className="app-layout">

      {/* Sidebar */}
      <aside
        className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}
      >
        <div className="brand">
          <div className="brand-icon">
            <BookOpen />
          </div>

          <div>
            <h2>Lab Portal</h2>
            <span>STUDENT DASHBOARD</span>
          </div>

          <button
            className="close-menu"
            onClick={() => setMenuOpen(false)}
          >
            <X />
          </button>
        </div>

        <p className="nav-heading">MENU</p>

        <nav>
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`nav-link ${
                  activePage === item.name ? "active" : ""
                }`}
                onClick={() => openPage(item.name)}
              >
                <Icon size={19} />
                {item.name}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="student-mini">
            <div className="avatar">
              {username.charAt(0).toUpperCase()}
            </div>

            <div>
              <strong>{username}</strong>
              <span>Student</span>
            </div>
          </div>

          <button
            className="logout-link"
            onClick={() => {
              setLoggedIn(false);
              setUsername("");
              setActivePage("Dashboard");
              setSelectedResource(null);
            }}
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {/* Mobile overlay */}
      {menuOpen && (
        <div
          className="mobile-overlay"
          onClick={() => setMenuOpen(false)}
        />
      )}

      {/* Main content */}
      <main className="main-content">

        {/* Topbar */}
        <header className="topbar">
          <button
            className="menu-button"
            onClick={() => setMenuOpen(true)}
          >
            <Menu />
          </button>

          <div className="breadcrumb">
            <Home size={16} />
            / {activePage}
          </div>

          <div className="topbar-right">
            <span className="welcome-user">
              Welcome, {username}
            </span>

            <div className="avatar">
              {username.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <div className="page-content">

          {/* Welcome banner */}
          <section className="welcome-banner">
            <div>
              <span className="eyebrow">
                STUDENT LEARNING SPACE
              </span>

              <h1>
                {selectedResource
                  ? selectedResource.title
                  : activePage === "Dashboard"
                  ? "Welcome to Your Dashboard!"
                  : activePage}
              </h1>

              <p>
                {selectedResource
                  ? selectedResource.description
                  : "Explore your laboratory resources, manuals and learning materials."}
              </p>
            </div>

            <div className="banner-icon">
              <FlaskConical size={76} />
            </div>
          </section>

          {/* Analytics page */}
          {activePage === "Analytics" ? (

            <Analytics />

          ) : activePage === "Notices" ? (

            /* Existing API Notices page */
            <section className="api-section">

              <h2>API Notices</h2>

              <p>
                Latest posts fetched from a public REST API.
              </p>

              {/* API Search and Filter */}
              <div className="api-controls">

                <div className="api-search">
                  <Search size={19} />

                  <input
                    type="search"
                    placeholder="Search posts..."
                    value={apiSearch}
                    onChange={(e) => setApiSearch(e.target.value)}
                  />
                </div>

                <select
                  value={selectedUser}
                  onChange={(e) => setSelectedUser(e.target.value)}
                >
                  <option value="all">All Users</option>

                  {Array.from({ length: 10 }, (_, index) => (
                    <option
                      key={index + 1}
                      value={String(index + 1)}
                    >
                      User {index + 1}
                    </option>
                  ))}
                </select>

              </div>

              {/* Loading message */}
              {loading && (
                <div className="api-message">
                  Loading posts...
                </div>
              )}

              {/* Error message */}
              {error && (
                <div className="api-message error-message">
                  <p>{error}</p>

                  <button
                    onClick={() => window.location.reload()}
                  >
                    Try Again
                  </button>
                </div>
              )}

              {/* Display API data */}
              {!loading && !error && (
                <>
                  <p className="api-result-count">
                    {filteredPosts.length} posts found
                  </p>

                  <div className="api-post-grid">

                    {filteredPosts.map((post) => (
                      <article
                        className="api-post-card"
                        key={post.id}
                      >
                        <span className="post-user">
                          User {post.userId}
                        </span>

                        <h3>{post.title}</h3>

                        <p>{post.body}</p>

                        <small>
                          Post ID: {post.id}
                        </small>
                      </article>
                    ))}

                    {filteredPosts.length === 0 && (
                      <div className="empty-state">
                        <Search size={34} />

                        <h3>No posts found</h3>

                        <p>
                          Try another search or select a different user.
                        </p>

                        <button
                          onClick={() => {
                            setApiSearch("");
                            setSelectedUser("all");
                          }}
                        >
                          Clear Filters
                        </button>
                      </div>
                    )}

                  </div>
                </>
              )}

            </section>

          ) : selectedResource ? (

            /* Selected resource details */
            <section className="resource-details">

              <button
                className="back-button"
                onClick={() => setSelectedResource(null)}
              >
                ← Back to Resources
              </button>

              <h2>Available Materials</h2>

              {selectedResource.materials.map(
                (material, index) => (
                  <div className="material-item" key={material}>
                    <FileText />

                    <span>{material}</span>

                    <span className="material-label">
                      Resource {index + 1}
                    </span>
                  </div>
                )
              )}

              <p className="info-note">
                These are sample resource names. PDF downloads
                can be added when the actual files are available.
              </p>

            </section>

          ) : (

            /* Dashboard and Lab Resources */
            <>
              <div className="section-heading">
                <div>
                  <h2>
                    {activePage === "Dashboard"
                      ? "Explore Your Labs"
                      : "All Lab Resources"}
                  </h2>

                  <p>
                    Find the materials you need for your practical sessions.
                  </p>
                </div>

                <span className="resource-count">
                  {filteredResources.length} Resources
                </span>
              </div>

              {/* Existing resource search */}
              <div className="search-box">
                <Search size={20} />

                <input
                  type="search"
                  placeholder="Search labs, subjects or materials..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />

                {search && (
                  <button onClick={() => setSearch("")}>
                    Clear
                  </button>
                )}
              </div>

              {/* Resource cards */}
              <div className="resource-grid">

                {filteredResources.map((resource) => {
                  const Icon = resource.icon;

                  return (
                    <article
                      className="resource-card"
                      key={resource.id}
                    >
                      <div className="resource-icon">
                        <Icon size={27} />
                      </div>

                      <span className="resource-category">
                        {resource.category}
                      </span>

                      <h3>{resource.title}</h3>

                      <p>{resource.description}</p>

                      <button
                        className="access-button"
                        onClick={() => setSelectedResource(resource)}
                      >
                        Access Resources
                        <ArrowRight size={17} />
                      </button>
                    </article>
                  );
                })}

                {filteredResources.length === 0 && (
                  <div className="empty-state">
                    <Search size={34} />

                    <h3>No resources found</h3>

                    <p>
                      Try searching with another lab or subject name.
                    </p>

                    <button onClick={() => setSearch("")}>
                      Clear Search
                    </button>
                  </div>
                )}

              </div>
            </>
          )}

        </div>

        <footer>
          © 2026 Student Lab Portal. All rights reserved.
        </footer>

      </main>
    </div>
  );
}

export default App;
