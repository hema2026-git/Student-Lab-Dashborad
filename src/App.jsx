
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
  Clock,
  Trash2,
} from "lucide-react";

import "./App.css";
import Analytics from "./Analytics";
import Login from "./components/Login";
import Register from "./components/Register";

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

// Activity Tracking using LocalStorage
const saveActivity = (user, action) => {
  try {
    const activities = JSON.parse(
      localStorage.getItem("recentActivities") || "[]"
    );

    const newActivity = {
      id: Date.now(),
      name: user?.full_name || "Student",
      email: user?.email || "",
      action,
      date: new Date().toLocaleDateString(),
      time: new Date().toLocaleTimeString(),
    };

    activities.unshift(newActivity);

    localStorage.setItem(
      "recentActivities",
      JSON.stringify(activities.slice(0, 50))
    );
  } catch (error) {
    console.error("Unable to save activity:", error);
  }
};

function App() {
  // Authentication states
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");

    try {
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [loggedIn, setLoggedIn] = useState(() => {
    return !!localStorage.getItem("access_token");
  });

  const [authPage, setAuthPage] = useState("login");

  const username = user?.full_name || "";

  // Recent Activity state
  const [recentActivities, setRecentActivities] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("recentActivities") || "[]"
      );
    } catch {
      return [];
    }
  });

  // Notification states
  const [notifications, setNotifications] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("notifications") || "[]"
      );
    } catch {
      return [];
    }
  });

  const [showNotifications, setShowNotifications] = useState(false);

  // Add a new notification
  const addNotification = (message) => {
    const newNotification = {
      id: Date.now(),
      message,
      date: new Date().toLocaleDateString(),
      time: new Date().toLocaleTimeString(),
      read: false,
    };

    setNotifications((previous) => {
      const updated = [newNotification, ...previous].slice(0, 30);

      localStorage.setItem(
        "notifications",
        JSON.stringify(updated)
      );

      return updated;
    });
  };

  // Open and close notification panel
  const toggleNotifications = () => {
    const nextState = !showNotifications;

    setShowNotifications(nextState);

    // Mark notifications as read when the panel is opened
    if (nextState) {
      setNotifications((previous) => {
        const updated = previous.map((notification) => ({
          ...notification,
          read: true,
        }));

        localStorage.setItem(
          "notifications",
          JSON.stringify(updated)
        );

        return updated;
      });
    }
  };

  // Clear all notifications
  const clearNotifications = () => {
    setNotifications([]);
    localStorage.removeItem("notifications");
  };

  // Unread notification count
  const unreadCount = notifications.filter(
    (notification) => !notification.read
  ).length;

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

  // Handle successful login
  const handleLogin = (userData) => {
    setUser(userData);
    setLoggedIn(true);

    // Save login activity
    saveActivity(userData, "Login");

    setRecentActivities((previous) => {
      try {
        return JSON.parse(
          localStorage.getItem("recentActivities") || "[]"
        );
      } catch {
        return previous;
      }
    });

    // Add login notification
    const name = userData?.full_name || "Student";
    addNotification(`Welcome, ${name}! You have successfully logged in.`);
  };

  // Handle logout
  const handleLogout = () => {
    // Save logout activity before clearing user details
    saveActivity(user, "Logout");

    try {
      setRecentActivities(
        JSON.parse(
          localStorage.getItem("recentActivities") || "[]"
        )
      );
    } catch {
      // Keep the existing activity state if parsing fails
    }

    localStorage.removeItem("access_token");
    localStorage.removeItem("user");

    setUser(null);
    setLoggedIn(false);
    setAuthPage("login");
    setActivePage("Dashboard");
    setSelectedResource(null);
    setShowNotifications(false);
  };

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
    `${resource.title} ${resource.category} ${
      resource.description
    } ${resource.materials.join(" ")}`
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
    { name: "Recent Activity", icon: Clock },
  ];

  // Navigation function
  const openPage = (page) => {
    setActivePage(page);
    setSelectedResource(null);
    setSearch("");
    setApiSearch("");
    setSelectedUser("all");
    setMenuOpen(false);
    setShowNotifications(false);
  };

  // Show Login or Registration page
  if (!loggedIn) {
    return authPage === "login" ? (
      <Login
        onLogin={handleLogin}
        onShowRegister={() => setAuthPage("register")}
      />
    ) : (
      <Register
        onShowLogin={() => setAuthPage("login")}
      />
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
            onClick={handleLogout}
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

            {/* Notification Bell */}
            <div
              style={{
                position: "relative",
                display: "inline-flex",
                alignItems: "center",
              }}
            >
              <button
                onClick={toggleNotifications}
                title="Notifications"
                aria-label="Open notifications"
                style={{
                  position: "relative",
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  padding: "8px",
                  color: "#2563eb",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Bell size={22} />

                {unreadCount > 0 && (
                  <span
                    style={{
                      position: "absolute",
                      top: "0px",
                      right: "0px",
                      minWidth: "17px",
                      height: "17px",
                      borderRadius: "50%",
                      background: "#ef4444",
                      color: "white",
                      fontSize: "10px",
                      fontWeight: "bold",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      padding: "0 4px",
                    }}
                  >
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Panel */}
              {showNotifications && (
                <div
                  style={{
                    position: "absolute",
                    top: "45px",
                    right: "0",
                    width: "320px",
                    maxWidth: "85vw",
                    background: "#ffffff",
                    borderRadius: "12px",
                    boxShadow: "0 8px 30px rgba(0,0,0,0.15)",
                    border: "1px solid #e2e8f0",
                    zIndex: 1000,
                    overflow: "hidden",
                  }}
                >
                  {/* Panel Header */}
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "15px",
                      borderBottom: "1px solid #e5e7eb",
                    }}
                  >
                    <h3
                      style={{
                        margin: 0,
                        fontSize: "16px",
                        color: "#17233d",
                      }}
                    >
                      Notifications
                    </h3>

                    <button
                      onClick={() => setShowNotifications(false)}
                      aria-label="Close notifications"
                      style={{
                        background: "transparent",
                        border: "none",
                        cursor: "pointer",
                        color: "#64748b",
                      }}
                    >
                      <X size={19} />
                    </button>
                  </div>

                  {/* Clear All */}
                  {notifications.length > 0 && (
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "flex-end",
                        padding: "8px 12px",
                        borderBottom: "1px solid #f1f5f9",
                      }}
                    >
                      <button
                        onClick={clearNotifications}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "5px",
                          background: "transparent",
                          border: "none",
                          color: "#dc2626",
                          fontSize: "12px",
                          fontWeight: "600",
                          cursor: "pointer",
                        }}
                      >
                        <Trash2 size={14} />
                        Clear All
                      </button>
                    </div>
                  )}

                  {/* Notification List */}
                  <div
                    style={{
                      maxHeight: "350px",
                      overflowY: "auto",
                    }}
                  >
                    {notifications.length === 0 ? (
                      <div
                        style={{
                          padding: "30px 15px",
                          textAlign: "center",
                          color: "#71809a",
                        }}
                      >
                        <Bell
                          size={30}
                          style={{ marginBottom: "10px" }}
                        />

                        <p style={{ margin: 0 }}>
                          No notifications available.
                        </p>
                      </div>
                    ) : (
                      notifications.map((notification) => (
                        <div
                          key={notification.id}
                          style={{
                            padding: "13px 15px",
                            borderBottom: "1px solid #f1f5f9",
                            background: notification.read
                              ? "#ffffff"
                              : "#eff6ff",
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              alignItems: "flex-start",
                              gap: "10px",
                            }}
                          >
                            <Bell
                              size={17}
                              color="#2563eb"
                              style={{ flexShrink: 0, marginTop: "2px" }}
                            />

                            <div style={{ flex: 1 }}>
                              <p
                                style={{
                                  margin: "0 0 6px",
                                  fontSize: "13px",
                                  color: "#334155",
                                  lineHeight: "1.5",
                                }}
                              >
                                {notification.message}
                              </p>

                              <small
                                style={{
                                  color: "#94a3b8",
                                  fontSize: "11px",
                                }}
                              >
                                {notification.date} at {notification.time}
                              </small>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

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

          {/* Recent Activity page */}
          {activePage === "Recent Activity" ? (

            <section className="api-section">
              <h2>Recent Activity</h2>

              <p>
                History of student login and logout activities.
              </p>

              {recentActivities.length === 0 ? (
                <p>No activities recorded yet.</p>
              ) : (
                recentActivities.map((activity) => (
                  <div
                    key={activity.id}
                    className="material-item"
                    style={{ marginBottom: "12px" }}
                  >
                    <Clock size={20} />

                    <div>
                      <strong>{activity.name}</strong>

                      <p>
                        {activity.action} - {activity.date} at{" "}
                        {activity.time}
                      </p>

                      <small>{activity.email}</small>
                    </div>
                  </div>
                ))
              )}
            </section>

          ) : activePage === "Analytics" ? (

            /* Analytics page */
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
