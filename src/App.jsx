
import { useState } from "react";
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
} from "lucide-react";
import "./App.css";

const resources = [
  {
    id: 1,
    title: "Programming Lab",
    category: "Programming",
    description: "Java, Python and C programming experiments.",
    icon: Code,
    materials: ["Java Programming Manual", "Python Lab Exercises", "C Programming Experiments"],
  },
  {
    id: 2,
    title: "Database Lab",
    category: "Database",
    description: "SQL queries, database concepts and practicals.",
    icon: Database,
    materials: ["SQL Lab Manual", "MySQL Queries", "Database Exercises"],
  },
  {
    id: 3,
    title: "Web Technology Lab",
    category: "Web Development",
    description: "HTML, CSS, JavaScript and React resources.",
    icon: FlaskConical,
    materials: ["HTML and CSS Manual", "JavaScript Programs", "React Practical Guide"],
  },
  {
    id: 4,
    title: "AI & ML Lab",
    category: "Artificial Intelligence",
    description: "Machine learning algorithms and AI experiments.",
    icon: Brain,
    materials: ["Python AI Programs", "Machine Learning Manual", "AI Lab Exercises"],
  },
  {
    id: 5,
    title: "Lab Manuals",
    category: "Documents",
    description: "Access your subject-wise lab manuals.",
    icon: FileText,
    materials: ["Semester Lab Manuals", "Practical Record Format", "Lab Instructions"],
  },
];

function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [username, setUsername] = useState("");
  const [activePage, setActivePage] = useState("Dashboard");
  const [search, setSearch] = useState("");
  const [selectedResource, setSelectedResource] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const filteredResources = resources.filter((resource) =>
    `${resource.title} ${resource.category} ${resource.description} ${resource.materials.join(" ")}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const navigation = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Lab Resources", icon: BookOpen },
    { name: "Notices", icon: Bell },
  ];

  const openPage = (page) => {
    setActivePage(page);
    setSelectedResource(null);
    setSearch("");
    setMenuOpen(false);
  };

  if (!loggedIn) {
    return (
      <div className="login-page">
        <div className="login-box">
          <div className="login-logo"><BookOpen size={34} /></div>
          <h1>Student Lab Portal</h1>
          <p>Access your laboratory learning resources</p>
          <form onSubmit={(e) => {
            e.preventDefault();
            if (username.trim()) setLoggedIn(true);
          }}>
            <label>Student Name</label>
            <input
              type="text"
              placeholder="Enter your name"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
            <button className="login-button" type="submit">Login to Dashboard</button>
          </form>
          <small>Student Learning Resource Portal</small>
        </div>
      </div>
    );
  }

  return (
    <div className="app-layout">
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon"><BookOpen /></div>
          <div><h2>Lab Portal</h2><span>STUDENT DASHBOARD</span></div>
          <button className="close-menu" onClick={() => setMenuOpen(false)}><X /></button>
        </div>

        <p className="nav-heading">MENU</p>
        <nav>
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.name}
                className={`nav-link ${activePage === item.name ? "active" : ""}`}
                onClick={() => openPage(item.name)}
              >
                <Icon size={19} /> {item.name}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="student-mini">
            <div className="avatar">{username.charAt(0).toUpperCase()}</div>
            <div><strong>{username}</strong><span>Student</span></div>
          </div>
          <button className="logout-link" onClick={() => {
            setLoggedIn(false);
            setUsername("");
            setActivePage("Dashboard");
          }}>
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>

      {menuOpen && <div className="mobile-overlay" onClick={() => setMenuOpen(false)} />}

      <main className="main-content">
        <header className="topbar">
          <button className="menu-button" onClick={() => setMenuOpen(true)}><Menu /></button>
          <div className="breadcrumb"><Home size={16} /> / {activePage}</div>
          <div className="topbar-right">
            <span className="welcome-user">Welcome, {username}</span>
            <div className="avatar">{username.charAt(0).toUpperCase()}</div>
          </div>
        </header>

        <div className="page-content">
          <section className="welcome-banner">
            <div>
              <span className="eyebrow">STUDENT LEARNING SPACE</span>
              <h1>{selectedResource ? selectedResource.title : activePage === "Dashboard" ? "Welcome to Your Dashboard!" : activePage}</h1>
              <p>
                {selectedResource
                  ? selectedResource.description
                  : "Explore your laboratory resources, manuals and learning materials."}
              </p>
            </div>
            <div className="banner-icon"><FlaskConical size={76} /></div>
          </section>

          {activePage === "Notices" ? (
            <section className="notices-section">
              <h2>Latest Notices</h2>
              <div className="notice-card">
                <Bell />
                <div><strong>Welcome to Student Lab Portal</strong><p>Explore the available laboratory resources and practical materials.</p></div>
              </div>
              <div className="notice-card">
                <FileText />
                <div><strong>Lab Manual Resources</strong><p>Subject-wise lab manuals are available in the Lab Resources section.</p></div>
              </div>
            </section>
          ) : selectedResource ? (
            <section className="resource-details">
              <button className="back-button" onClick={() => setSelectedResource(null)}>← Back to Resources</button>
              <h2>Available Materials</h2>
              {selectedResource.materials.map((material, index) => (
                <div className="material-item" key={material}>
                  <FileText />
                  <span>{material}</span>
                  <span className="material-label">Resource {index + 1}</span>
                </div>
              ))}
              <p className="info-note">These are sample resource names. PDF downloads can be added when the actual files are available.</p>
            </section>
          ) : (
            <>
              <div className="section-heading">
                <div>
                  <h2>{activePage === "Dashboard" ? "Explore Your Labs" : "All Lab Resources"}</h2>
                  <p>Find the materials you need for your practical sessions.</p>
                </div>
                <span className="resource-count">{filteredResources.length} Resources</span>
              </div>

              <div className="search-box">
                <Search size={20} />
                <input
                  type="search"
                  placeholder="Search labs, subjects or materials..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                {search && <button onClick={() => setSearch("")}>Clear</button>}
              </div>

              <div className="resource-grid">
                {filteredResources.map((resource) => {
                  const Icon = resource.icon;
                  return (
                    <article className="resource-card" key={resource.id}>
                      <div className="resource-icon"><Icon size={27} /></div>
                      <span className="resource-category">{resource.category}</span>
                      <h3>{resource.title}</h3>
                      <p>{resource.description}</p>
                      <button className="access-button" onClick={() => setSelectedResource(resource)}>
                        Access Resources <ArrowRight size={17} />
                      </button>
                    </article>
                  );
                })}
                {filteredResources.length === 0 && (
                  <div className="empty-state">
                    <Search size={34} />
                    <h3>No resources found</h3>
                    <p>Try searching with another lab or subject name.</p>
                    <button onClick={() => setSearch("")}>Clear Search</button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
        <footer>© 2026 Student Lab Portal. All rights reserved.</footer>
      </main>
    </div>
  );
}

export default App;
