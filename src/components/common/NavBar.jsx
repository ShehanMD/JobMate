
import { useState, useRef, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";

import {
  Menu,
  X,
  ChevronDown,
  LayoutDashboard,
  UserRound,
  LogOut,
  Bell,
  ArrowLeft,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import "./Navbar.css";

// ======================================
// FIND JOBS MENU - JOB TYPES
// ======================================

const findJobsMenu = [
  { label: "All Job Vacancies", path: "/jobs" },
  { label: "Full-time", path: "/jobs?type=Full-time" },
  { label: "Part-time", path: "/jobs?type=Part-time" },
  { label: "Internship Opportunities", path: "/jobs?type=Internship" },
  { label: "Contract", path: "/jobs?type=Contract" },
  { label: "Freelance", path: "/jobs?type=Freelance" },
];

// ======================================
// SKILLED WORKERS MENU - WORKER SKILLS
// ======================================

const skilledWorkersMenu = [
  {
    label: "Electricians",
    path: "/workers?category=Electrician",
  },
  {
    label: "Plumbers",
    path: "/workers?category=Plumber",
  },
  {
    label: "Carpenters",
    path: "/workers?category=Carpenter",
  },
  {
    label: "Painters",
    path: "/workers?category=Painter",
  },
  {
    label: "Technicians",
    path: "/workers?category=Technician",
  },
  {
    label: "Construction Workers",
    path: "/workers?category=Construction%20Worker",
  },
  {
    label: "Masons",
    path: "/workers?category=Mason",
  },
  {
    label: "Welders",
    path: "/workers?category=Welder",
  },
  {
    label: "Mechanics",
    path: "/workers?category=Mechanic",
  },
  {
    label: "Others",
    path: "/workers?category=Other",
  },
];

// ======================================
// NAVBAR
// ======================================

function Navbar() {
  const [openDropdown, setOpenDropdown] = useState(null);

  const toggleDropdown = (menuName) => {
    setOpenDropdown(
      openDropdown === menuName ? null : menuName
    );
  };

  const [menuOpen, setMenuOpen] = useState(false);

  const [profileOpen, setProfileOpen] = useState(false);

  const {
    currentUser,
    userData,
    isAdmin,
    logout,
  } = useAuth();

  const navigate = useNavigate();

  const profileRef = useRef(null);

  const [notifOpen, setNotifOpen] = useState(false);

  const notifRef = useRef(null);

  // ======================================
  // NOTIFICATIONS
  // ======================================

  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: "Welcome to PattaJobs!",
      message: "Complete your profile to get better job matches.",
      time: "Just now",
      read: false,
    },
  ]);

  const unreadCount = notifications.filter(
    (n) => !n.read
  ).length;

  // ======================================
  // CLOSE MOBILE MENU
  // ======================================

  const closeMenu = () => {
    setMenuOpen(false);
    setOpenDropdown(null);
  };

  // ======================================
  // OUTSIDE CLICK HANDLER
  // ======================================

  useEffect(() => {
    const handleClick = (e) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(e.target)
      ) {
        setProfileOpen(false);
      }

      if (
        notifRef.current &&
        !notifRef.current.contains(e.target)
      ) {
        setNotifOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClick);

    return () => {
      document.removeEventListener("mousedown", handleClick);
    };
  }, []);

  // ======================================
  // LOGOUT
  // ======================================

  const handleLogout = async () => {
    try {
      await logout();

      setProfileOpen(false);

      closeMenu();

      navigate("/");
    } catch (error) {
      console.error(error);
    }
  };

  // ======================================
  // DASHBOARD AND PROFILE PATHS
  // ======================================

  const dashboardPath = isAdmin
    ? "/admin/dashboard"
    : userData?.role === "worker"
      ? "/worker-dashboard"
      : "/dashboard";

  const profilePath = isAdmin
    ? "/admin/dashboard"
    : "/profile";

  // ======================================
  // RENDER
  // ======================================

  return (
    <nav className="navbar">

      <div className="navbar-container">

        {/* LOGO */}

        <NavLink
          to="/"
          className="navbar-logo"
          onClick={closeMenu}
        >
          <span className="logo-text">
            Patta<span className="logo-accent">Jobs</span>
          </span>
        </NavLink>

        {/* ======================================
            NAVIGATION LINKS
        ====================================== */}

        <div
          className={`navbar-links ${
            menuOpen ? "active" : ""
          }`}
        >

          {/* HOME */}

          <NavLink
            to="/"
            end
            onClick={closeMenu}
            className={({ isActive }) =>
              isActive
                ? "nav-item active"
                : "nav-item"
            }
          >
            Home
          </NavLink>

          {/* ======================================
              FIND JOBS DROPDOWN
          ====================================== */}

          <div
            className={`nav-dropdown ${
              openDropdown === "jobs" ? "open" : ""
            }`}
          >

            <NavLink
              to="/jobs"
              onClick={(e) => {
                if (window.innerWidth <= 900) {
                  e.preventDefault();
                  toggleDropdown("jobs");
                } else {
                  closeMenu();
                }
              }}
              className={({ isActive }) =>
                isActive
                  ? "nav-item active"
                  : "nav-item"
              }
            >
              Find Jobs

              <ChevronDown
                size={14}
                className="dropdown-arrow"
              />
            </NavLink>

            <div className="nav-dropdown-menu">

              {findJobsMenu.map((item, index) => (
                <NavLink
                  key={index}
                  to={item.path}
                  onClick={closeMenu}
                  className="dropdown-item"
                >
                  {item.label}
                </NavLink>
              ))}

            </div>

          </div>

          {/* ======================================
              SKILLED WORKERS DROPDOWN
          ====================================== */}

          <div
            className={`nav-dropdown ${
              openDropdown === "workers" ? "open" : ""
            }`}
          >

            <NavLink
              to="/workers"
              onClick={(e) => {
                if (window.innerWidth <= 900) {
                  e.preventDefault();
                  toggleDropdown("workers");
                } else {
                  closeMenu();
                }
              }}
              className={({ isActive }) =>
                isActive
                  ? "nav-item active"
                  : "nav-item"
              }
            >
              Skilled Workers

              <ChevronDown
                size={14}
                className="dropdown-arrow"
              />
            </NavLink>

            <div className="nav-dropdown-menu">

              {skilledWorkersMenu.map((item, index) => (
                <NavLink
                  key={index}
                  to={item.path}
                  onClick={closeMenu}
                  className="dropdown-item"
                >
                  {item.label}
                </NavLink>
              ))}

            </div>

          </div>

          {/* ABOUT */}

          <NavLink
            to="/about"
            onClick={closeMenu}
            className="nav-item"
          >
            About
          </NavLink>

          {/* CONTACT */}

          <NavLink
            to="/contact"
            onClick={closeMenu}
            className="nav-item"
          >
            Contact
          </NavLink>

          {/* MOBILE LOGIN / SIGNUP */}

          {!currentUser && (
            <div className="mobile-actions">

              <NavLink
                to="/login"
                onClick={closeMenu}
                className="signin-btn"
              >
                Sign In
              </NavLink>

              <NavLink
                to="/register"
                onClick={closeMenu}
                className="signup-btn"
              >
                Sign Up
              </NavLink>

            </div>
          )}

        </div>

        {/* ======================================
            RIGHT SIDE ACTIONS
        ====================================== */}

        <div className="navbar-actions">

          {!currentUser ? (

            <>
              <NavLink
                to="/login"
                className="signin-btn"
              >
                Sign In
              </NavLink>

              <NavLink
                to="/register"
                className="signup-btn"
              >
                Sign Up
              </NavLink>
            </>

          ) : (

            <>

              {/* ======================================
                  NOTIFICATIONS
              ====================================== */}

              <div
                className="pj-notif-wrapper"
                ref={notifRef}
              >

                <button
                  type="button"
                  className="pj-notif-btn"
                  onClick={() => {
                    setNotifOpen((prev) => !prev);
                    setProfileOpen(false);
                  }}
                  aria-label="Notifications"
                >

                  <Bell
                    size={21}
                    strokeWidth={2}
                  />

                  {unreadCount > 0 && (
                    <span className="pj-notif-badge">
                      {unreadCount}
                    </span>
                  )}

                </button>

                {notifOpen && (

                  <div className="pj-notif-popup">

                    <div className="pj-notif-header">

                      <div className="pj-notif-title-wrap">

                        <button
                          type="button"
                          className="pj-notif-back-btn"
                          onClick={() => setNotifOpen(false)}
                          aria-label="Close notifications"
                        >
                          <ArrowLeft
                            size={18}
                            strokeWidth={2.2}
                          />
                        </button>

                        <h4>Notifications</h4>

                      </div>

                    </div>

                    <div className="pj-notif-list">

                      {notifications.map((item) => (

                        <div
                          key={item.id}
                          className={`pj-notif-item ${
                            !item.read ? "unread" : ""
                          }`}
                          onClick={() =>
                            setNotifications((prev) =>
                              prev.map((n) =>
                                n.id === item.id
                                  ? { ...n, read: true }
                                  : n
                              )
                            )
                          }
                        >

                          <div className="pj-notif-item-top">

                            <strong>{item.title}</strong>

                            <span>{item.time}</span>

                          </div>

                          <p>{item.message}</p>

                        </div>

                      ))}

                    </div>

                  </div>

                )}

              </div>

              {/* ======================================
                  PROFILE MENU
              ====================================== */}

              <div
                className="profile-menu"
                ref={profileRef}
              >

                <button
                  type="button"
                  className="profile-trigger"
                  onClick={() => {
                    setProfileOpen((prev) => !prev);
                    setNotifOpen(false);
                  }}
                >

                  {currentUser.photoURL ? (

                    <img
                      src={currentUser.photoURL}
                      alt="Profile"
                      className="navbar-avatar"
                    />

                  ) : (

                    <div className="navbar-avatar-placeholder">
                      <UserRound size={19} />
                    </div>

                  )}

                  <span>
                    {userData?.name ||
                      currentUser.displayName ||
                      "My Account"}
                  </span>

                  <ChevronDown size={15} />

                </button>

                {profileOpen && (

                  <div className="profile-dropdown">

                    <div className="dropdown-user-info">

                      <strong>
                        {userData?.name || "User"}
                      </strong>

                      <small>{currentUser.email}</small>

                    </div>

                    {(isAdmin ||
                      userData?.role === "worker") && (

                      <NavLink
                        to={dashboardPath}
                        onClick={() => setProfileOpen(false)}
                      >
                        <LayoutDashboard size={17} />
                        Dashboard
                      </NavLink>

                    )}

                    <NavLink
                      to={profilePath}
                      onClick={() => setProfileOpen(false)}
                    >
                      <UserRound size={17} />
                      Your Profile
                    </NavLink>

                    <button onClick={handleLogout}>
                      <LogOut size={17} />
                      Sign Out
                    </button>

                  </div>

                )}

              </div>

            </>

          )}

        </div>

        {/* ======================================
            MOBILE MENU BUTTON
        ====================================== */}

        <button
          type="button"
          className="menu-toggle"
          onClick={() => {
            setMenuOpen((prev) => !prev);
            setOpenDropdown(null);
          }}
          aria-label="Toggle menu"
        >

          {menuOpen ? (
            <X size={24} />
          ) : (
            <Menu size={24} />
          )}

        </button>

      </div>

    </nav>
  );
}

export default Navbar;
