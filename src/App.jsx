import axios from "axios";
import React, { useState, useEffect, createContext, useContext, useMemo } from 'react';
import "./App.css";
import { 
  Menu, X, Home, LayoutDashboard, FileText, User, Settings, 
  LogOut, PlusCircle, Search, Filter, AlertCircle, CheckCircle, 
  Clock, XCircle, ChevronRight, FileEdit, Trash2, ArrowLeft,
  Mail, Lock, Phone, Hash, BookOpen, GraduationCap, Building, Eye,
  BarChart3, Users, ShieldAlert, KeyRound, Megaphone, Flag
} from 'lucide-react';

// --- MOCK DATABASE (Simulating MongoDB) ---
const INITIAL_USERS = [
  {
    id: 'u1',
    name: 'Admin System',
    username: '4Star', // Specific Admin Username
    password: 'Teamwork', // Specific Admin Password
    role: 'admin',
    recoveryPhone: '7226989675',
    email: 'admin@campuscare.edu',
    isActive: true
  },
  {
    id: 'u2',
    name: 'Rahul Sharma',
    studentId: 'CS2024001',
    email: 'rahul@student.edu',
    password: 'password123',
    phone: '9876543210',
    department: 'Computer Science',
    course: 'B.Tech',
    semester: '6th',
    role: 'student',
    isActive: true
  },
  {
    id: 'u3',
    name: 'Priya Patel',
    studentId: 'EE2024045',
    email: 'priya@student.edu',
    password: 'password123',
    phone: '9876543211',
    department: 'Electrical Engineering',
    course: 'B.Tech',
    semester: '4th',
    role: 'student',
    isActive: true
  }
];

const INITIAL_COMPLAINTS = [
  {
    id: 'CC-2026-0001',
    studentId: 'u2',
    studentName: 'Rahul Sharma',
    studentEmail: 'rahul@student.edu',
    title: 'Wi-Fi not working in Hostel Block B',
    category: 'Internet / Wi-Fi',
    description: 'The Wi-Fi router on the 3rd floor of Hostel Block B has been offline since yesterday evening.',
    location: 'Hostel Block B, 3rd Floor',
    priority: 'High',
    status: 'Pending',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(), // 2 days ago
    updatedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    assignedDepartment: '',
    assignedTo: '',
    adminRemark: '',
    resolvedAt: null
  },
  {
    id: 'CC-2026-0002',
    studentId: 'u3',
    studentName: 'Priya Patel',
    studentEmail: 'priya@student.edu',
    title: 'Broken desk in Lecture Hall 4',
    category: 'Classroom',
    description: 'Desk number 15 in LH-4 is broken and unusable.',
    location: 'Lecture Hall 4',
    priority: 'Low',
    status: 'In Progress',
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    assignedDepartment: 'Maintenance',
    assignedTo: 'John Doe',
    adminRemark: 'Maintenance team has been notified and will replace it today.',
    resolvedAt: null
  },
  {
    id: 'CC-2026-0003',
    studentId: 'u2',
    studentName: 'Rahul Sharma',
    studentEmail: 'rahul@student.edu',
    title: 'Water cooler empty',
    category: 'Water Supply',
    description: 'Water cooler near the CS department lab is empty since morning.',
    location: 'CS Dept, 2nd Floor',
    priority: 'Medium',
    status: 'Resolved',
    createdAt: new Date(Date.now() - 86400000 * 10).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 9).toISOString(),
    assignedDepartment: 'Maintenance',
    assignedTo: 'Ramesh',
    adminRemark: 'Water supply restored.',
    resolvedAt: new Date(Date.now() - 86400000 * 9).toISOString()
  }
];

// --- APP CONTEXT (Simulating Global State & Backend API) ---
const AppContext = createContext();

const AppProvider = ({ children }) => {
  const [users, setUsers] = useState(INITIAL_USERS);
  const [complaints, setComplaints] = useState([]);
  const [students, setStudents] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };  
useEffect(() => {
  const loadStudents = async () => {
  try {
    const response = await fetch("https://campus-care-nyfl.onrender.com/api/students");
    const result = await response.json();

    if (result.success) {
      setStudents(result.students);
    }
  } catch (error) {
    console.error("Failed to load students:", error);
  }
};
  const loadComplaints = async () => {
    try {
      const response = await fetch("https://campus-care-nyfl.onrender.com/api/complaints");
      const result = await response.json();

      if (result.success) {
        setComplaints(result.complaints);
      }
    } catch (error) {
      console.log("Failed to load complaints:", error.message);
    }
  };

  loadComplaints();
  loadStudents(); 
}, []);
  // Helper to generate IDs
  const generateComplaintId = () => {
    const year = new Date().getFullYear();
    const count = complaints.length + 1;
    return `CC-${year}-${count.toString().padStart(4, '0')}`;
  };

  // --- MOCK API METHODS ---
  const api = {
    // Auth
    
login: async (email, password) => {
  const response = await fetch(`${API_BASE}/api/auth/student-login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ email, password })
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Invalid email or password");
  }

  const loggedInStudent = {
    ...result.student,
    role: "student"
  };

  setCurrentUser(loggedInStudent);

  setStudents(prev => [
    loggedInStudent,
    ...prev.filter(s => s.id !== loggedInStudent.id)
  ]);

  return loggedInStudent;
},
    adminLogin: async (username, password) => {
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          const admin = users.find(u => u.username === username && u.role === 'admin');
          if (admin && admin.password === password) {
            setCurrentUser(admin);
            resolve(admin);
          } else {
            reject(new Error('Invalid username or password.'));
          }
        }, 500);
      });
    },
    register: async (userData) => {
  const studentData = {
    ...userData,
    id: `STU-${Date.now()}`,
    isActive: true
  };

  const response = await fetch(`${API_BASE}/api/auth/student-register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(studentData)
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Student registration failed");
  }

  setStudents(prev => [
    result.student,
    ...prev.filter(s => s.id !== result.student.id)
  ]);

  return result.student;
},
    logout: () => {
      setCurrentUser(null);
      showToast('Logged out successfully');
    },
    verifyAdminRecovery: async (phone) => {
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          const admin = users.find(u => u.role === 'admin' && u.recoveryPhone === phone);
          if (admin) resolve(true);
          else reject(new Error('Mobile number verification failed.'));
        }, 500);
      });
    },
    resetAdminCredentials: async (phone, newUsername, newPassword) => {
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          let updated = false;
          setUsers(users.map(u => {
            if (u.role === 'admin' && u.recoveryPhone === phone) {
              updated = true;
              return { ...u, username: newUsername, password: newPassword };
            }
            return u;
          }));
          if (updated) resolve(true);
          else reject(new Error('Failed to update credentials.'));
        }, 500);
      });
    },

    // Complaints (Student)
    createComplaint: async (data) => {
  const response = await fetch("https://campus-care-nyfl.onrender.com/api/complaints", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      ...data,
      studentId: currentUser.id,
      studentName: currentUser.name,
      studentEmail: currentUser.email,
    }),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to create complaint");
  }

  setComplaints((prev) => [result.complaint, ...prev]);

  return result.complaint;
},
    updateComplaint: async (id, data) => {
  const response = await fetch(
    `https://campus-care-nyfl.onrender.com/api/complaints/${id}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to update complaint");
  }

  setComplaints((prev) =>
    prev.map((c) => (c.id === id ? result.complaint : c))
  );

  return result.complaint;
},
   deleteComplaint: async (id) => {
  const response = await fetch(
    `https://campus-care-nyfl.onrender.com/api/complaints/${id}`,
    {
      method: "DELETE",
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to delete complaint");
  }

  setComplaints((prev) => prev.filter((c) => c.id !== id));

  return true;
},

    // Admin Operations
    adminUpdateComplaint: async (id, data) => {
  const response = await fetch(
    `https://campus-care-nyfl.onrender.com/api/complaints/${id}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to update complaint");
  }

  setComplaints((prev) =>
    prev.map((c) => (c.id === id ? result.complaint : c))
  );

  return result.complaint;
},
    updateAdminSettings: async (currentPassword, newUsername, newPassword) => {
       return new Promise((resolve, reject) => {
         setTimeout(() => {
           if (currentUser.password !== currentPassword) {
             return reject(new Error('Current password is incorrect.'));
           }
           const updatedAdmin = { ...currentUser, username: newUsername, password: newPassword };
           setUsers(users.map(u => u.id === currentUser.id ? updatedAdmin : u));
           setCurrentUser(updatedAdmin);
           resolve(true);
         }, 500);
       })
    }
  };

  return (
    <AppContext.Provider value={{ users, complaints, students, currentUser, api, showToast }}>
      {children}
      {/* Toast Notification Layer */}
      {toast && (
        <div className="fixed bottom-4 right-4 z-50 flex items-center p-4 mb-4 text-white rounded-lg shadow bg-gray-800 animate-slide-up">
          <div className="inline-flex items-center justify-center flex-shrink-0 w-8 h-8 rounded-lg bg-gray-700">
            {toast.type === 'success' ? <CheckCircle className="w-5 h-5 text-green-400" /> : <AlertCircle className="w-5 h-5 text-red-400" />}
          </div>
          <div className="ml-3 text-sm font-normal">{toast.message}</div>
        </div>
      )}
    </AppContext.Provider>
  );
};

// --- REUSABLE UI COMPONENTS ---
const Card = ({ children, className = '' }) => (
  <div className={`bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden ${className}`}>
    {children}
  </div>
);

const Button = ({ children, onClick, type = 'button', variant = 'primary', className = '', disabled = false }) => {
  const baseStyle = "inline-flex items-center justify-center px-4 py-2 font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed";
  const variants = {
    primary: "bg-indigo-600 text-white hover:bg-indigo-700 focus:ring-indigo-500",
    secondary: "bg-gray-100 text-gray-700 hover:bg-gray-200 focus:ring-gray-500",
    danger: "bg-red-50 text-red-600 hover:bg-red-100 focus:ring-red-500",
    outline: "border border-gray-300 text-gray-700 hover:bg-gray-50 focus:ring-indigo-500"
  };
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={`${baseStyle} ${variants[variant]} ${className}`}>
      {children}
    </button>
  );
};

const Input = ({ label, name, type = 'text', value, onChange, placeholder, required = false, icon: Icon }) => (
  <div className="mb-4">
    {label && <label className="block text-sm font-medium text-gray-700 mb-1">{label} {required && <span className="text-red-500">*</span>}</label>}
    <div className="relative">
      {Icon && <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><Icon className="h-5 w-5 text-gray-400" /></div>}
      <input
        name={name}
        type={type}
        required={required}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`block w-full rounded-lg border-gray-300 shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm border p-2.5 ${Icon ? 'pl-10' : ''}`}
      />
    </div>
  </div>
);

const Select = ({ label, name, value, onChange, options, required = false }) => (
  <div className="mb-4">
    {label && <label className="block text-sm font-medium text-gray-700 mb-1">{label} {required && <span className="text-red-500">*</span>}</label>}
    <select
      name={name}
      required={required}
      value={value}
      onChange={onChange}
      className="block w-full rounded-lg border-gray-300 shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm border p-2.5 bg-white"
    >
      <option value="">Select...</option>
      {options.map(opt => (
        <option key={opt.value || opt} value={opt.value || opt}>{opt.label || opt}</option>
      ))}
    </select>
  </div>
);

const StatusBadge = ({ status }) => {
  const styles = {
    'Pending': 'bg-yellow-100 text-yellow-800 border-yellow-200',
    'In Progress': 'bg-blue-100 text-blue-800 border-blue-200',
    'Resolved': 'bg-green-100 text-green-800 border-green-200',
    'Rejected': 'bg-red-100 text-red-800 border-red-200'
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[status]}`}>
      {status}
    </span>
  );
};

const PriorityBadge = ({ priority }) => {
  const styles = {
    'Low': 'text-gray-500 bg-gray-100',
    'Medium': 'text-blue-600 bg-blue-50',
    'High': 'text-orange-600 bg-orange-50',
    'Urgent': 'text-red-600 bg-red-50 font-bold'
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs ${styles[priority]}`}>
      {priority}
    </span>
  );
};

// --- PAGES ---


// 1. Landing Page - Premium Neon Design
const LandingPage = ({ setRoute }) => (
  <div className="cc-home" id="home">

    {/* NAVBAR */}
    <header className="cc-home-header">
      <div className="cc-home-nav-inner">

        <a href="#home" className="cc-home-logo">
          <span className="cc-home-logo-icon">
            <GraduationCap />
          </span>
          <span>Campus<span className="cc-logo-highlight">Care</span></span>
        </a>

        <nav className="cc-home-nav-links">
          <a href="#home" className="cc-nav-active">
            <Home /> Home
          </a>
          <a href="#features">
            <BookOpen /> Features
          </a>
          <a href="#how-it-works">
            <Clock /> How It Works
          </a>
          <a href="#about">
            <Users /> About
          </a>
        </nav>

        <div className="cc-home-nav-actions">
          <Button
            variant="outline"
            className="cc-nav-student"
            onClick={() => setRoute('student-login')}
          >
            <User /> Student Login
          </Button>

          <Button
            className="cc-nav-admin"
            onClick={() => setRoute('admin-login')}
          >
            <ShieldAlert /> Admin Login
          </Button>
        </div>

      </div>
    </header>

    <main className="cc-home-main">

      {/* HERO SECTION */}
      <section className="cc-home-hero">
        <div className="cc-home-hero-inner">

          <div className="cc-home-hero-content">

            <div className="cc-home-tag">
              <GraduationCap />
              Student Complaint Tracker
            </div>

            <h1>
              Raise. <span>Track.</span> <strong>Resolve.</strong>
              <br />
              <em>CampusCare</em>
            </h1>

            <p>
              A smart and simple platform for students to report campus
              issues and track their resolution in real-time.
            </p>

            <div className="cc-home-hero-buttons">

              <Button
                className="cc-home-register"
                onClick={() => setRoute('student-register')}
              >
                <PlusCircle /> Register Now
              </Button>

              <Button
                variant="outline"
                className="cc-home-login"
                onClick={() => setRoute('student-login')}
              >
                <ArrowLeft /> Login
              </Button>

            </div>

            <div className="cc-home-highlights">
              <span><Clock /> Quick Reporting</span>
              <span><BarChart3 /> Real-time Tracking</span>
              <span><CheckCircle /> Transparent Resolution</span>
            </div>

          </div>

          {/* CSS LAPTOP ILLUSTRATION */}
          <div className="cc-home-visual">

            <div className="cc-home-glow"></div>

            <div className="cc-home-plant">🌿</div>
            <div className="cc-home-lamp">💡</div>

            <div className="cc-home-books">📚</div>

            <div className="cc-home-laptop">

              <div className="cc-home-laptop-screen">

                <div className="cc-home-screen-top">
                  <span></span>
                  <span></span>
                  <span></span>
                  <b>CampusCare</b>
                </div>

                <div className="cc-home-screen-layout">

                  <div className="cc-home-screen-sidebar">
                    <i>⌂</i>
                    <i>▤</i>
                    <i>◉</i>
                    <i>▣</i>
                    <i>⚙</i>
                  </div>

                  <div className="cc-home-screen-main">

                    <h3>CampusCare</h3>
                    <p>Complaint Dashboard</p>

                    <div className="cc-home-screen-cards">
                      <div><b>Reports</b><strong>↗</strong></div>
                      <div><b>Resolved</b><strong>✓</strong></div>
                    </div>

                    <div className="cc-home-chart">
                      <i style={{height: "35%"}}></i>
                      <i style={{height: "65%"}}></i>
                      <i style={{height: "48%"}}></i>
                      <i style={{height: "85%"}}></i>
                      <i style={{height: "72%"}}></i>
                      <i style={{height: "100%"}}></i>
                    </div>

                    <div className="cc-home-screen-tasks">
                      <span>✓ Complaint Submitted</span>
                      <span>✓ Resolution Updated</span>
                    </div>

                  </div>

                </div>

              </div>

              <div className="cc-home-laptop-base"></div>

            </div>

            <div className="cc-home-mug">🎓</div>

          </div>

        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="cc-home-process" id="how-it-works">

        <div className="cc-home-section-heading">
          <h2><span></span> How It Works <span></span></h2>
          <p>
            Report your issue, track its progress, and get it resolved
            — in just 3 simple steps.
          </p>
        </div>

        <div className="cc-home-steps" id="features">

          <article className="cc-home-step cc-step-blue">
            <div className="cc-step-icon">
              <FileText />
            </div>
            <div>
              <h3>1. Raise a Complaint</h3>
              <p>
                Submit issues about infrastructure, facilities,
                or administration.
              </p>
            </div>
          </article>

          <div className="cc-home-step-arrow">›</div>

          <article className="cc-home-step cc-step-purple">
            <div className="cc-step-icon">
              <Clock />
            </div>
            <div>
              <h3>2. Track Progress</h3>
              <p>
                Check updates and monitor the progress of your complaint.
              </p>
            </div>
          </article>

          <div className="cc-home-step-arrow">›</div>

          <article className="cc-home-step cc-step-green">
            <div className="cc-step-icon">
              <CheckCircle />
            </div>
            <div>
              <h3>3. Get It Resolved</h3>
              <p>
                Receive resolution updates and closure information.
              </p>
            </div>
          </article>

        </div>

        {/* INFORMATION STRIP */}
        <div className="cc-home-stats" id="about">

          <div>
            <Users />
            <section>
              <strong>01</strong>
              <span>Student Friendly</span>
            </section>
          </div>

          <div>
            <FileText />
            <section>
              <strong>02</strong>
              <span>Easy Reporting</span>
            </section>
          </div>

          <div>
            <CheckCircle />
            <section>
              <strong>03</strong>
              <span>Clear Updates</span>
            </section>
          </div>

          <div>
            <Clock />
            <section>
              <strong>04</strong>
              <span>Progress Tracking</span>
            </section>
          </div>

        </div>

      </section>

      {/* FOOTER */}
      <footer className="cc-home-footer">
        <div className="cc-home-footer-logo">
          <GraduationCap /> Campus<span>Care</span>
        </div>
        <p>CampusCare - Student Complaint Tracker © 2026</p>
        <p>Making campus better, one complaint at a time.</p>
      </footer>

    </main>
  </div>
);


// 2. Student Login - Premium Neon Design
const StudentLogin = ({ setRoute }) => {
  const { api, showToast } = useContext(AppContext);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await api.login(email, password);
      showToast('Login successful!');
      setRoute('student-dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="cc-student-login-page">

      {/* TOP BRANDING */}
      <div className="cc-student-topbar">
        <div className="cc-student-brand">
          <span className="cc-student-brand-icon">
            <GraduationCap />
          </span>
          <span>Campus<span>Care</span></span>
        </div>

        <button
          type="button"
          className="cc-student-back"
          onClick={() => setRoute('landing')}
        >
          <ArrowLeft /> Back to Home
        </button>
      </div>

      {/* MAIN LOGIN CONTENT */}
      <div className="cc-student-login-layout">

        {/* LEFT SIDE */}
        <section className="cc-student-welcome">

          <div className="cc-student-pill">
            <GraduationCap />
            Student Portal
          </div>

          <h1>
            Welcome Back,
            <br />
            <span>Student!</span> 👋
          </h1>

          <p className="cc-student-description">
            Login to your CampusCare account to raise complaints,
            track progress, and get quick resolutions.
          </p>

          <div className="cc-student-features">

            <div className="cc-student-feature">
              <div className="cc-student-feature-icon">
                <FileText />
              </div>
              <div>
                <h3>Raise Complaints</h3>
                <p>Report campus issues easily</p>
              </div>
            </div>

            <div className="cc-student-feature">
              <div className="cc-student-feature-icon">
                <BarChart3 />
              </div>
              <div>
                <h3>Track Progress</h3>
                <p>Get real-time updates</p>
              </div>
            </div>

            <div className="cc-student-feature">
              <div className="cc-student-feature-icon">
                <ShieldAlert />
              </div>
              <div>
                <h3>Quick Resolution</h3>
                <p>Faster and transparent support</p>
              </div>
            </div>

          </div>

          {/* CSS CAMPUS ILLUSTRATION */}
          <div className="cc-student-campus">
            <div className="cc-campus-stars">✦　 ·　 ✧　 ·　 ✦</div>

            <div className="cc-campus-building">
              <div className="cc-campus-roof"></div>
              <div className="cc-campus-name">CAMPUS</div>
              <div className="cc-campus-pillars">
                <span></span>
                <span></span>
                <span></span>
                <span></span>
              </div>
              <div className="cc-campus-door"></div>
              <div className="cc-campus-windows">
                <i></i><i></i><i></i><i></i><i></i><i></i>
              </div>
            </div>

            <div className="cc-campus-ground"></div>
          </div>

        </section>

        {/* RIGHT SIDE LOGIN CARD */}
        <section className="cc-student-form-area">

          <div className="cc-student-form-card">

            <div className="cc-student-card-icon">
              <GraduationCap />
            </div>

            <div className="cc-student-form-heading">
              <h2>Student <span>Portal</span></h2>
              <p>Login to your CampusCare account</p>
            </div>

            {error && (
              <div className="cc-student-error">
                <AlertCircle />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>

              <div className="cc-student-field">
                <label>Email Address *</label>
                <div className="cc-student-input-wrap">
                  <Mail />
                  <input
                    type="email"
                    required
                    placeholder="Enter your email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="cc-student-field">
                <label>Password *</label>
                <div className="cc-student-input-wrap">
                  <Lock />
                  <input
                    type="password"
                    required
                    placeholder="Enter your password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                  />
                </div>
              </div>

              <div className="cc-student-forgot-row">
                <button
                  type="button"
                  onClick={() => setRoute('student-forgot')}
                >
                  Forgot Password?
                </button>
              </div>

              <button
                type="submit"
                className="cc-student-submit"
                disabled={loading}
              >
                <ArrowLeft />
                {loading ? 'Logging in...' : 'Login'}
              </button>

              <div className="cc-student-divider">
                <span></span>
                <b>or</b>
                <span></span>
              </div>

              <div className="cc-student-register">
                Don't have an account?
                <button
                  type="button"
                  onClick={() => setRoute('student-register')}
                >
                  Register here
                </button>
              </div>

            </form>

          </div>

        </section>

      </div>

    </div>
  );
};


const AdminLogin = ({ setRoute }) => {
  const { api, showToast } = useContext(AppContext);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await api.adminLogin(username, password);
      showToast('Admin login successful!');
      setRoute('admin-dashboard');
    } catch (err) {
      setError('Invalid username or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="cc-admin-login-page">

      {/* TOP NAVIGATION */}
      <header className="cc-admin-header">

        <div className="cc-admin-brand">
          <span><GraduationCap /></span>
          Campus<span>Care</span>
        </div>

        <nav>
          <button type="button" onClick={() => setRoute('landing')}>
            <Home /> Home
          </button>
          <button type="button" onClick={() => setRoute('landing')}>
            <Users /> About
          </button>
          <button type="button" onClick={() => setRoute('landing')}>
            <FileText /> Features
          </button>
        </nav>
      </header>

      {/* MAIN SECTION */}
      <div className="cc-admin-layout">

        {/* LEFT SIDE */}
        <section className="cc-admin-welcome">

          <div className="cc-admin-pill">
            <ShieldAlert />
            Admin Portal
          </div>

          <h1>
            CampusCare
            <br />
            Admin <span>Access</span>
          </h1>

          <p className="cc-admin-description">
            Secure access for administrators to manage students,
            complaints, and system operations.
          </p>

          <div className="cc-admin-features">

            <div className="cc-admin-feature">
              <div className="cc-admin-feature-icon">
                <Settings />
              </div>
              <div>
                <h3>Manage Complaints</h3>
                <p>View, update and resolve issues</p>
              </div>
            </div>

            <div className="cc-admin-feature">
              <div className="cc-admin-feature-icon">
                <Users />
              </div>
              <div>
                <h3>Manage Students</h3>
                <p>Add, update and monitor students</p>
              </div>
            </div>

            <div className="cc-admin-feature">
              <div className="cc-admin-feature-icon">
                <BarChart3 />
              </div>
              <div>
                <h3>System Reports</h3>
                <p>Track activity and generate insights</p>
              </div>
            </div>

          </div>

          {/* CAMPUS ILLUSTRATION */}
          <div className="cc-admin-campus">
            <div className="cc-admin-campus-stars">
              ✦　·　✧　·　✦　·　✧
            </div>

            <div className="cc-admin-building">
              <div className="cc-admin-building-roof"></div>
              <div className="cc-admin-building-clock">✦</div>
              <div className="cc-admin-building-label">CAMPUS</div>

              <div className="cc-admin-building-columns">
                <i></i><i></i><i></i><i></i><i></i>
              </div>

              <div className="cc-admin-building-door"></div>

              <div className="cc-admin-building-windows">
                <i></i><i></i><i></i><i></i><i></i><i></i>
              </div>
            </div>

            <div className="cc-admin-campus-ground"></div>
          </div>

        </section>

        {/* RIGHT SIDE LOGIN CARD */}
        <section className="cc-admin-form-area">

          <div className="cc-admin-form-card">

            <div className="cc-admin-card-icon">
              <ShieldAlert />
            </div>

            <div className="cc-admin-form-heading">
              <h2>Admin <span>Portal</span></h2>
              <p>Login to access the CampusCare dashboard</p>
            </div>

            {error && (
              <div className="cc-admin-error">
                <AlertCircle />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>

              <div className="cc-admin-field">
                <label>Username</label>
                <div className="cc-admin-input-wrap">
                  <User />
                  <input
                    required
                    type="text"
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    placeholder="Enter admin username"
                    autoComplete="username"
                  />
                </div>
              </div>

              <div className="cc-admin-field">
                <label>Password</label>
                <div className="cc-admin-input-wrap">
                  <Lock />
                  <input
                    required
                    type="password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Enter password"
                    autoComplete="current-password"
                  />
                </div>
              </div>

              <div className="cc-admin-forgot">
                <button
                  type="button"
                  onClick={() => setRoute('admin-recovery')}
                >
                  Forgot Password?
                </button>
              </div>

              <button
                type="submit"
                className="cc-admin-submit"
                disabled={loading}
              >
                <ArrowLeft />
                {loading ? 'Authenticating...' : 'Login to Dashboard'}
              </button>

              <div className="cc-admin-divider">
                <span></span>
                <b>or</b>
                <span></span>
              </div>

              <button
                type="button"
                className="cc-admin-home-button"
                onClick={() => setRoute('landing')}
              >
                <ArrowLeft /> Back to Home
              </button>

            </form>

          </div>

        </section>

      </div>
    </div>
  );
};


// 4. Admin Recovery Flow
const AdminRecovery = ({ setRoute }) => {
  const { api, showToast } = useContext(AppContext);
  const [step, setStep] = useState(1);
  const [phone, setPhone] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleVerify = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      await api.verifyAdminRecovery(phone);
      setStep(2);
    } catch (err) {
      setError(err.message);
    } finally { setLoading(false); }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) return setError('Passwords do not match');
    if (newPassword.length < 6) return setError('Password must be at least 6 characters');
    
    setLoading(true); setError('');
    try {
      await api.resetAdminCredentials(phone, newUsername, newPassword);
      showToast('Admin credentials updated successfully.');
      setRoute('admin-login');
    } catch (err) {
      setError(err.message);
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <KeyRound className="mx-auto h-12 w-12 text-indigo-500" />
        <h2 className="mt-6 text-3xl font-extrabold text-white">Account Recovery</h2>
      </div>
      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <Card className="p-8 bg-gray-800 border-gray-700">
          {error && <div className="mb-4 bg-red-900/50 text-red-400 border border-red-800 p-3 rounded text-sm">{error}</div>}
          
          {step === 1 ? (
            <form onSubmit={handleVerify}>
              <p className="text-gray-400 text-sm mb-6 text-center">Enter your registered mobile number to verify your identity.</p>
               <div className="mb-6">
                 <label className="block text-sm font-medium text-gray-300 mb-1">Recovery Mobile Number</label>
                 <input required type="text" placeholder="e.g., 7226989675" value={phone} onChange={e => setPhone(e.target.value)} 
                   className="block w-full rounded-lg border-gray-600 bg-gray-700 text-white shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm border p-2.5" />
              </div>
              <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700" disabled={loading}>Verify Mobile Number</Button>
            </form>
          ) : (
            <form onSubmit={handleReset}>
              <div className="mb-6 text-center bg-green-900/30 text-green-400 p-2 rounded border border-green-800">
                <CheckCircle className="inline w-4 h-4 mr-1" /> Identity Verified
              </div>
              <div className="space-y-4 mb-6">
                <div>
                   <label className="block text-sm font-medium text-gray-300 mb-1">New Username</label>
                   <input required type="text" value={newUsername} onChange={e => setNewUsername(e.target.value)} 
                     className="block w-full rounded-lg border-gray-600 bg-gray-700 text-white shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm border p-2.5" />
                </div>
                <div>
                   <label className="block text-sm font-medium text-gray-300 mb-1">New Password</label>
                   <input required type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} minLength={6}
                     className="block w-full rounded-lg border-gray-600 bg-gray-700 text-white shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm border p-2.5" />
                </div>
                <div>
                   <label className="block text-sm font-medium text-gray-300 mb-1">Confirm New Password</label>
                   <input required type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} minLength={6}
                     className="block w-full rounded-lg border-gray-600 bg-gray-700 text-white shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm border p-2.5" />
                </div>
              </div>
              <div className="flex space-x-3">
                <Button type="button" variant="outline" className="w-1/2 text-gray-300 border-gray-600 hover:bg-gray-700" onClick={() => setRoute('admin-login')}>Cancel</Button>
                <Button type="submit" className="w-1/2 bg-indigo-600 hover:bg-indigo-700" disabled={loading}>Save Changes</Button>
              </div>
            </form>
          )}
           <div className="mt-6 text-center">
             <button onClick={() => setRoute('admin-login')} className="text-sm text-gray-400 hover:text-white inline-flex items-center">
              <ArrowLeft className="w-4 h-4 mr-1" /> Back to Login
            </button>
          </div>
        </Card>
      </div>
    </div>
  );
};


// 5. Student Register - Premium Neon Design
const StudentRegister = ({ setRoute }) => {
  const { api, showToast } = useContext(AppContext);

  const [formData, setFormData] = useState({
    name: '',
    studentId: '',
    email: '',
    phone: '',
    department: '',
    course: '',
    semester: '',
    password: '',
    confirmPassword: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      return setError("Passwords do not match");
    }

    if (formData.password.length < 6) {
      return setError("Password must be at least 6 characters");
    }

    setLoading(true);
    setError('');

    try {
      const { confirmPassword, ...submitData } = formData;
      await api.register(submitData);

      showToast('Registration successful! Please login.');
      setRoute('student-login');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="cc-student-register-page">

      {/* NAVBAR */}
      <header className="cc-register-header">
        <div className="cc-register-brand">
          <span><GraduationCap /></span>
          Campus<span>Care</span>
        </div>

        <nav>
          <button type="button" onClick={() => setRoute('landing')}>
            <Home /> Home
          </button>
          <button type="button" onClick={() => setRoute('landing')}>
            <Users /> About
          </button>
          <button type="button" onClick={() => setRoute('landing')}>
            <BookOpen /> Features
          </button>
        </nav>

        <button
          type="button"
          className="cc-register-back"
          onClick={() => setRoute('student-login')}
        >
          <ArrowLeft /> Back to Login
        </button>
      </header>

      {/* MAIN LAYOUT */}
      <div className="cc-register-layout">

        {/* LEFT SIDE */}
        <section className="cc-register-welcome">

          <div className="cc-register-pill">
            <User /> Student Registration
          </div>

          <h1>
            Join <span>CampusCare</span>
          </h1>

          <p className="cc-register-description">
            Create your CampusCare account to submit complaints,
            track progress and get quick resolutions.
          </p>

          <div className="cc-register-features">

            <div className="cc-register-feature">
              <div className="cc-register-feature-icon">
                <FileText />
              </div>
              <div>
                <h3>Raise Complaints</h3>
                <p>Report campus issues easily</p>
              </div>
            </div>

            <div className="cc-register-feature">
              <div className="cc-register-feature-icon">
                <BarChart3 />
              </div>
              <div>
                <h3>Track Progress</h3>
                <p>Check real-time status</p>
              </div>
            </div>

            <div className="cc-register-feature">
              <div className="cc-register-feature-icon">
                <ShieldAlert />
              </div>
              <div>
                <h3>Quick Resolution</h3>
                <p>Get faster and transparent support</p>
              </div>
            </div>

          </div>

          {/* CAMPUS ILLUSTRATION */}
          <div className="cc-register-campus">
            <div className="cc-register-campus-stars">✦　✧　·　✦　✧</div>

            <div className="cc-register-building">
              <div className="cc-register-building-roof"></div>
              <div className="cc-register-building-label">CAMPUS</div>
              <div className="cc-register-building-columns">
                <i></i><i></i><i></i><i></i><i></i>
              </div>
              <div className="cc-register-building-door"></div>
              <div className="cc-register-building-windows">
                <i></i><i></i><i></i><i></i><i></i><i></i>
              </div>
            </div>

            <div className="cc-register-campus-ground"></div>
          </div>

        </section>

        {/* RIGHT REGISTRATION CARD */}
        <section className="cc-register-form-area">

          <div className="cc-register-card">

            <div className="cc-register-card-icon">
              <User />
            </div>

            <div className="cc-register-card-heading">
              <h2>Create <span>Student</span> Account</h2>
              <p>Fill in your details to register on CampusCare.</p>
            </div>

            {error && (
              <div className="cc-register-error">
                <AlertCircle />
                {error}
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              className="cc-register-form"
            >

              <div className="cc-register-grid">

                <Input
                  label="Full Name"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  icon={User}
                />

                <Input
                  label="Student ID / Enrollment"
                  name="studentId"
                  required
                  value={formData.studentId}
                  onChange={handleChange}
                  placeholder="Enter your student ID"
                  icon={Hash}
                />

                <Input
                  label="Email Address"
                  name="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email address"
                  icon={Mail}
                />

                <Input
                  label="Phone Number"
                  name="phone"
                  required
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Enter your phone number"
                  icon={Phone}
                />

                <div className="cc-register-select-field">
                  <label><Building /> Department *</label>
                  <select
                    name="department"
                    required
                    value={formData.department}
                    onChange={handleChange}
                  >
                    <option value="">Select Department</option>
                    <option value="Computer Science">Computer Science</option>
                    <option value="Electrical">Electrical</option>
                    <option value="Mechanical">Mechanical</option>
                    <option value="Civil">Civil</option>
                    <option value="Business">Business</option>
                    <option value="Arts">Arts</option>
                  </select>
                </div>

                <Input
                  label="Course"
                  name="course"
                  required
                  value={formData.course}
                  onChange={handleChange}
                  placeholder="Enter your course (e.g. BCA)"
                  icon={GraduationCap}
                />

                <div className="cc-register-select-field">
                  <label><BookOpen /> Semester *</label>
                  <select
                    name="semester"
                    required
                    value={formData.semester}
                    onChange={handleChange}
                  >
                    <option value="">Select Semester</option>
                    {['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'].map(sem => (
                      <option key={sem} value={sem}>{sem} Semester</option>
                    ))}
                  </select>
                </div>

                <Input
                  label="Password"
                  name="password"
                  type="password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Create a password"
                  icon={Lock}
                />

                <div className="cc-register-full-width">
                  <Input
                    label="Confirm Password"
                    name="confirmPassword"
                    type="password"
                    required
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Re-enter your password"
                    icon={Lock}
                  />
                </div>

              </div>

              <Button
                type="submit"
                className="cc-register-submit"
                disabled={loading}
              >
                <User />
                {loading ? 'Creating Account...' : 'Register Account'}
              </Button>

              <div className="cc-register-divider">
                <span></span>
                <b>or</b>
                <span></span>
              </div>

              <div className="cc-register-login-link">
                Already have an account?
                <button
                  type="button"
                  onClick={() => setRoute('student-login')}
                >
                  Login here
                </button>
              </div>

            </form>
          </div>
        </section>

      </div>
    </div>
  );
};


// --- LAYOUTS ---
const DashboardLayout = ({ role, activeRoute, setRoute, children }) => {
  const { currentUser, api } = useContext(AppContext);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const studentNav = [
  { id: 'student-dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'student-complaint-new', label: 'Submit Complaint', icon: PlusCircle },
  { id: 'student-complaints', label: 'My Complaints', icon: FileText },
  { id: 'student-profile', label: 'Profile', icon: User },
  { id: 'student-announcements', label: 'Announcements', icon: BookOpen },
  { id: 'student-departments', label: 'Department & Staff', icon: Users },
];

  const adminNav = [
  { id: 'admin-dashboard', label: 'Dashboard', icon: BarChart3 },
  { id: 'admin-complaints', label: 'All Complaints', icon: FileText },
  { id: 'admin-students', label: 'Students', icon: Users },
  { id: 'admin-reports', label: 'Reports & Analytics', icon: BarChart3 },
  { id: 'admin-announcements', label: 'Announcements', icon: PlusCircle },
  { id: 'admin-departments', label: 'Department & Staff', icon: Building },
  { id: 'admin-settings', label: 'Account Settings', icon: Settings },
  ];

  const navItems = role === 'admin' ? adminNav : studentNav;

  const handleLogout = () => {
    api.logout();
    setRoute('landing');
  };

  return (
    <div className={`dashboard-shell ${role === 'admin' ? 'admin-dashboard-shell' : 'student-dashboard-shell'} min-h-screen flex`}>
      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden" onClick={() => setMobileMenuOpen(false)}>
          <div className="absolute inset-0 bg-gray-600 opacity-75"></div>
        </div>
      )}

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 ${role === 'admin' ? 'bg-gray-900 text-gray-300' : 'bg-indigo-800 text-indigo-100'} transform ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 lg:static lg:inset-0 transition duration-200 ease-in-out flex flex-col`}>
        <div className={`h-16 flex items-center px-6 font-bold text-xl ${role === 'admin' ? 'text-white border-b border-gray-800' : 'text-white border-b border-indigo-700'}`}>
           <Building className="w-6 h-6 mr-2" /> CampusCare {role === 'admin' ? 'Admin' : ''}
        </div>
        <div className="flex-1 overflow-y-auto py-4">
          <nav className="px-3 space-y-1">
            {navItems.map(item => {
              const Icon = item.icon;
              const isActive = activeRoute === item.id || (activeRoute.startsWith(item.id.split('-')[0]) && activeRoute.includes('complaint-detail') && item.id.includes('complaints'));
              return (
                <button
                  key={item.id}
                  onClick={() => { setRoute(item.id); setMobileMenuOpen(false); }}
                  className={`w-full flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                    isActive 
                    ? (role === 'admin' ? 'bg-gray-800 text-white' : 'bg-indigo-900 text-white') 
                    : (role === 'admin' ? 'hover:bg-gray-800 hover:text-white' : 'hover:bg-indigo-700 hover:text-white')
                  }`}
                >
                  <Icon className={`mr-3 h-5 w-5 ${isActive ? 'text-white' : (role === 'admin' ? 'text-gray-400' : 'text-indigo-300')}`} />
                  {item.label}
                </button>
              )
            })}
          </nav>
        </div>
        <div className={`p-4 border-t ${role === 'admin' ? 'border-gray-800' : 'border-indigo-700'}`}>
          <div className="flex items-center mb-4">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${role === 'admin' ? 'bg-gray-700 text-white' : 'bg-indigo-600 text-white'}`}>
              {currentUser?.name?.charAt(0)}
            </div>
            <div className="ml-3 flex-1 overflow-hidden">
              <p className="text-sm font-medium text-white truncate">{currentUser?.name}</p>
              <p className="text-xs truncate">{role === 'admin' ? currentUser?.username : currentUser?.studentId}</p>
            </div>
          </div>
          <button onClick={handleLogout} className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-lg ${role === 'admin' ? 'text-red-400 hover:bg-gray-800' : 'text-indigo-200 hover:bg-indigo-700'}`}>
            <LogOut className="mr-3 h-5 w-5" /> Logout
          </button>
        </div>
      </div>

            {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

        <header className="bg-white shadow-sm h-16 flex items-center justify-between px-4 sm:px-6 lg:px-8 z-10">

          <button
            onClick={() => setMobileMenuOpen(true)}
            className="lg:hidden p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none"
          >
            <Menu className="h-6 w-6" />
          </button>

          <div className="dashboard-header-right">

            <span className="dashboard-welcome">
              Welcome, <strong>{currentUser?.name}</strong>
            </span>

            <button
              onClick={handleLogout}
              className="dashboard-header-logout"
            >
              <LogOut className="w-5 h-5" />
              Logout
            </button>

          </div>

        </header>

        <main className="dashboard-content flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {children}
        </main>

      </div>
    </div>
  );
};


// --- STUDENT PAGES ---

// 1. Student Dashboard

const StudentDashboard = ({ setRoute }) => {
  const { complaints, currentUser } = useContext(AppContext);

  const myComplaints = complaints
    .filter(c => c.studentId === currentUser.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const stats = {
    total: myComplaints.length,
    pending: myComplaints.filter(c => c.status === "Pending").length,
    inProgress: myComplaints.filter(c => c.status === "In Progress").length,
    resolved: myComplaints.filter(c => c.status === "Resolved").length,
    rejected: myComplaints.filter(c => c.status === "Rejected").length
  };

  const totalSafe = stats.total || 1;

  const pendingDeg = stats.pending / totalSafe * 360;
  const progressDeg = pendingDeg + stats.inProgress / totalSafe * 360;
  const resolvedDeg = progressDeg + stats.resolved / totalSafe * 360;

  const year = new Date().getFullYear();
  const monthNames = Array.from(
    { length: 12 },
    (_, i) => new Date(year, i, 1).toLocaleString("en-US", { month: "short" })
  );

  const monthlyCounts = monthNames.map((_, month) =>
    myComplaints.filter(c => {
      const date = new Date(c.createdAt);
      return date.getFullYear() === year && date.getMonth() === month;
    }).length
  );

  const trendMax = Math.max(...monthlyCounts, 1);

  const trendPoints = monthlyCounts.map((count, index) =>
    `${25 + index * 50},${145 - (count / trendMax) * 105}`
  ).join(" ");

  return (
    <div className="student-dashboard-neo">

      {/* Dashboard heading */}
      <div className="student-neo-heading">
        <div className="student-neo-heading-icon">
          <LayoutDashboard />
        </div>

        <div>
          <h1>Dashboard</h1>
          <p>Overview of your campus complaints and activities.</p>
        </div>

        <div className="student-campus-art">
          <Building />
          <span>CAMPUS</span>
        </div>
      </div>

      {/* Statistics */}
      <div className="student-neo-stats">

        <div className="student-neo-stat stat-purple">
          <div className="student-neo-stat-icon"><FileText /></div>
          <div>
            <p>Total Complaints</p>
            <strong>{stats.total}</strong>
          </div>
        </div>

        <div className="student-neo-stat stat-orange">
          <div className="student-neo-stat-icon"><Clock /></div>
          <div>
            <p>Pending</p>
            <strong>{stats.pending}</strong>
          </div>
        </div>

        <div className="student-neo-stat stat-blue">
          <div className="student-neo-stat-icon"><BarChart3 /></div>
          <div>
            <p>In Progress</p>
            <strong>{stats.inProgress}</strong>
          </div>
        </div>

        <div className="student-neo-stat stat-green">
          <div className="student-neo-stat-icon"><CheckCircle /></div>
          <div>
            <p>Resolved</p>
            <strong>{stats.resolved}</strong>
          </div>
        </div>

      </div>

      {/* Charts */}
      <div className="student-neo-charts">

        <section className="student-neo-panel">
          <h2><BarChart3 /> Complaint Status (Distribution)</h2>

          <div className="student-donut-layout">
            <div
              className="student-donut"
              style={{
                background: stats.total
                  ? `conic-gradient(
                      #ffc64d 0deg ${pendingDeg}deg,
                      #45b7ff ${pendingDeg}deg ${progressDeg}deg,
                      #64e58d ${progressDeg}deg ${resolvedDeg}deg,
                      #fb6097 ${resolvedDeg}deg 360deg
                    )`
                  : "conic-gradient(#34416f 0deg 360deg)"
              }}
            >
              <div className="student-donut-center">
                <strong>{stats.total}</strong>
                <span>Total</span>
              </div>
            </div>

            <div className="student-donut-legend">
              <div><i className="dot-pending" /> Pending <strong>{stats.pending}</strong></div>
              <div><i className="dot-progress" /> In Progress <strong>{stats.inProgress}</strong></div>
              <div><i className="dot-resolved" /> Resolved <strong>{stats.resolved}</strong></div>
              <div><i className="dot-rejected" /> Rejected <strong>{stats.rejected}</strong></div>
            </div>
          </div>
        </section>

        <section className="student-neo-panel">
          <h2><BarChart3 /> Monthly Complaints Trend</h2>
          <p className="student-chart-subtitle">Your complaints during {year}</p>

          <div className="student-trend-chart">
            <svg viewBox="0 0 600 190" preserveAspectRatio="none">
              {[35, 70, 105, 140].map(y => (
                <line
                  key={y}
                  x1="20" y1={y} x2="580" y2={y}
                  stroke="#48558c"
                  strokeDasharray="4 5"
                />
              ))}

              <polyline
                points={trendPoints}
                fill="none"
                stroke="#db65ff"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {monthlyCounts.map((count, index) => (
                <circle
                  key={index}
                  cx={25 + index * 50}
                  cy={145 - (count / trendMax) * 105}
                  r="4.5"
                  fill="#45c8ff"
                  stroke="#ffffff"
                  strokeWidth="2"
                />
              ))}
            </svg>
          </div>

          <div className="student-month-labels">
            {monthNames.map(month => <span key={month}>{month}</span>)}
          </div>
        </section>

      </div>

      {/* Recent Complaints */}
      <section className="student-neo-recent">
        <div className="student-recent-heading">
          <div>
            <h2><FileText /> Recent Complaints</h2>
            <p>Your recently submitted campus complaints</p>
          </div>

          <button
            className="student-new-complaint-btn"
            onClick={() => setRoute("student-complaint-new")}
          >
            <PlusCircle /> New Complaint
          </button>
        </div>

        <div className="student-recent-table-wrap">
          <table className="student-recent-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Title</th>
                <th>Department</th>
                <th>Status</th>
                <th>Submitted On</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {myComplaints.slice(0, 5).map((c, index) => (
                <tr key={c.id}>
                  <td>{index + 1}</td>
                  <td>
                    <strong>{c.title}</strong>
                    <small>{c.id}</small>
                  </td>
                  <td>{c.assignedDepartment || c.category || "Unassigned"}</td>
                  <td>
                    <span className={`student-status-pill ${c.status.toLowerCase().replace(/\s+/g, "-")}`}>
                      {c.status}
                    </span>
                  </td>
                  <td>{new Date(c.createdAt).toLocaleDateString()}</td>
                  <td>
                    <button
                      className="student-view-complaint"
                      onClick={() => setRoute(`student-complaint-detail-${c.id}`)}
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {myComplaints.length === 0 && (
          <div className="student-empty-state">
            <FileText />
            <p>You haven't submitted any complaints yet.</p>
            <button
              className="student-new-complaint-btn"
              onClick={() => setRoute("student-complaint-new")}
            >
              <PlusCircle /> Submit a Complaint
            </button>
          </div>
        )}

      </section>
    </div>
  );
};


// 2. Student Complaint Form (New/Edit)

const StudentComplaintForm = ({ setRoute, editId = null }) => {
  const { api, showToast, complaints } = useContext(AppContext);
  const isEdit = Boolean(editId);
  const existingComplaint = isEdit
    ? complaints.find(c => c.id === editId)
    : null;

  const [formData, setFormData] = useState(existingComplaint || {
    title: "",
    category: "",
    description: "",
    location: "",
    priority: "Low"
  });

  const [loading, setLoading] = useState(false);

  const categories = [
    "Classroom", "Laboratory", "Library", "Hostel",
    "Canteen", "Transport", "Internet / Wi-Fi",
    "Electricity", "Cleanliness", "Water Supply",
    "Security", "Other"
  ];

  const priorities = ["Low", "Medium", "High", "Urgent"];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isEdit) {
        await api.updateComplaint(editId, formData);
        showToast("Complaint updated successfully");
      } else {
        await api.createComplaint(formData);
        showToast("Complaint submitted successfully");
      }

      setRoute("student-complaints");
    } catch (error) {
      showToast(error.message, "error");
    } finally {
      setLoading(false);
    }
  };

  if (isEdit && existingComplaint?.status !== "Pending") {
    return (
      <div className="student-complaint-error">
        You cannot edit a complaint that is already being processed.
      </div>
    );
  }

  return (
    <div className="student-complaint-form-page">

      <div className="student-complaint-heading">
        <div className="student-complaint-heading-icon">
          <FileText />
        </div>

        <div>
          <h1>{isEdit ? "Edit Complaint" : "Submit New Complaint"}</h1>
          <p>Raise a new complaint or issue to the campus administration.</p>
        </div>
      </div>

      <div className="student-complaint-layout">

        <section className="student-complaint-form-card">
          <form onSubmit={handleSubmit}>

            <div className="student-form-field">
              <label><FileText /> Complaint Title <b>*</b></label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={e => setFormData({
                  ...formData,
                  title: e.target.value
                })}
                placeholder="Brief summary of the issue"
              />
            </div>

            <div className="student-form-two-columns">

              <div className="student-form-field">
                <label><LayoutDashboard /> Category <b>*</b></label>
                <select
                  required
                  value={formData.category}
                  onChange={e => setFormData({
                    ...formData,
                    category: e.target.value
                  })}
                >
                  <option value="">Select category</option>
                  {categories.map(category => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div className="student-form-field">
                <label><ShieldAlert /> Priority <b>*</b></label>
                <select
                  required
                  value={formData.priority}
                  onChange={e => setFormData({
                    ...formData,
                    priority: e.target.value
                  })}
                >
                  {priorities.map(priority => (
                    <option key={priority} value={priority}>
                      {priority}
                    </option>
                  ))}
                </select>
              </div>

            </div>

            <div className="student-form-field">
              <label><Building /> Specific Location <b>*</b></label>
              <input
                type="text"
                required
                value={formData.location}
                onChange={e => setFormData({
                  ...formData,
                  location: e.target.value
                })}
                placeholder="e.g., Room 204, Block A, Library, etc."
              />
            </div>

            <div className="student-form-field">
              <label><FileText /> Detailed Description <b>*</b></label>
              <textarea
                required
                rows={5}
                value={formData.description}
                onChange={e => setFormData({
                  ...formData,
                  description: e.target.value
                })}
                placeholder="Provide as much detail as possible..."
              />
            </div>

            <div className="student-form-actions">
              <button
                type="button"
                className="student-form-cancel"
                onClick={() => setRoute("student-complaints")}
              >
                <X /> Cancel
              </button>

              <button
                type="submit"
                className="student-form-submit"
                disabled={loading}
              >
                <PlusCircle />
                {loading
                  ? "Submitting..."
                  : isEdit
                    ? "Update Complaint"
                    : "Submit Complaint"}
              </button>
            </div>

          </form>
        </section>

        <aside className="student-complaint-tips-card">

          <div className="student-complaint-illustration">
            <div className="student-illustration-board">
              <FileText />
              <strong>Complaint</strong>
              <span><CheckCircle /></span>
              <span><CheckCircle /></span>
              <span><CheckCircle /></span>
            </div>
            <div className="student-illustration-megaphone">📣</div>
          </div>

          <h2>Before You Submit</h2>

          <div className="student-complaint-tip">
            <CheckCircle />
            <span>Provide a clear and concise title.</span>
          </div>

          <div className="student-complaint-tip">
            <CheckCircle />
            <span>Select the correct category and priority.</span>
          </div>

          <div className="student-complaint-tip">
            <CheckCircle />
            <span>Mention the exact location (if applicable).</span>
          </div>

          <div className="student-complaint-tip">
            <CheckCircle />
            <span>Add a detailed description for faster resolution.</span>
          </div>

        </aside>
      </div>
    </div>
  );
};


// 3. Student Complaints List

const StudentComplaintsList = ({ setRoute }) => {
  const { complaints, currentUser, api, showToast } = useContext(AppContext);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const myComplaints = complaints
    .filter(c => c.studentId === currentUser.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const stats = {
    total: myComplaints.length,
    pending: myComplaints.filter(c => c.status === "Pending").length,
    inProgress: myComplaints.filter(c => c.status === "In Progress").length,
    resolved: myComplaints.filter(c => c.status === "Resolved").length
  };

  const filtered = myComplaints.filter(c => {
    const search = searchTerm.toLowerCase();
    const matchesSearch =
      (c.title || "").toLowerCase().includes(search) ||
      (c.id || "").toLowerCase().includes(search) ||
      (c.category || "").toLowerCase().includes(search);

    const matchesStatus =
      statusFilter === "All" || c.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const exportCSV = () => {
    const headers = ["Complaint ID", "Title", "Category", "Priority", "Status", "Date"];
    const escapeCSV = value => `"${String(value ?? "").replace(/"/g, '""')}"`;

    const rows = [
      headers,
      ...filtered.map(c => [
        c.id, c.title, c.category, c.priority, c.status, c.createdAt
      ])
    ];

    const csv = rows.map(row => row.map(escapeCSV).join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "My-CampusCare-Complaints.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this complaint?")) return;

    try {
      await api.deleteComplaint(id);
      showToast("Complaint deleted successfully");
    } catch (error) {
      showToast(error.message, "error");
    }
  };

  return (
    <div className="student-complaints-neo">

      <div className="student-complaints-heading">
        <div className="student-complaints-heading-icon">
          <FileText />
        </div>
        <div>
          <h1>My Complaints</h1>
          <p>Track and manage your submitted complaints.</p>
        </div>
      </div>

      <div className="student-complaints-stats">
        <div className="student-complaint-stat stat-purple">
          <span><FileText /></span>
          <div><p>Total Complaints</p><strong>{stats.total}</strong></div>
        </div>

        <div className="student-complaint-stat stat-orange">
          <span><Clock /></span>
          <div><p>Pending</p><strong>{stats.pending}</strong></div>
        </div>

        <div className="student-complaint-stat stat-blue">
          <span><BarChart3 /></span>
          <div><p>In Progress</p><strong>{stats.inProgress}</strong></div>
        </div>

        <div className="student-complaint-stat stat-green">
          <span><CheckCircle /></span>
          <div><p>Resolved</p><strong>{stats.resolved}</strong></div>
        </div>
      </div>

      <section className="student-complaints-tools">

        <div className="student-complaints-tool-actions">
          <button
            className="student-complaints-new-btn"
            onClick={() => setRoute("student-complaint-new")}
          >
            <PlusCircle /> New Complaint
          </button>

          <button
            className="student-complaints-export-btn"
            onClick={exportCSV}
          >
            <FileText /> Export CSV
          </button>
        </div>

        <div className="student-complaints-filters">
          <div className="student-complaints-search">
            <Search />
            <input
              type="text"
              placeholder="Search by ID or Title..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </section>

      <section className="student-complaints-directory">
        <div className="student-complaints-table-wrap">
          <table className="student-complaints-table">
            <thead>
              <tr>
                <th><Hash /> ID</th>
                <th><FileText /> Title & Category</th>
                <th><Flag /> Priority</th>
                <th><BarChart3 /> Status</th>
                <th><Clock /> Date</th>
                <th><Settings /> Actions</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map(c => (
                <tr key={c.id}>
                  <td className="complaint-id-cell">{c.id}</td>

                  <td>
                    <strong>{c.title}</strong>
                    <small>{c.category}</small>
                  </td>

                  <td>
                    <span className={`complaint-priority-pill ${(c.priority || "Low").toLowerCase()}`}>
                      {c.priority}
                    </span>
                  </td>

                  <td>
                    <span className={`student-status-pill ${(c.status || "Pending").toLowerCase().replace(/\s+/g, "-")}`}>
                      {c.status}
                    </span>
                  </td>

                  <td>
                    {c.createdAt
                      ? new Date(c.createdAt).toLocaleDateString()
                      : "—"}
                  </td>

                  <td>
                    <div className="student-complaints-actions">
                      <button
                        className="complaint-action-view"
                        title="View"
                        onClick={() => setRoute(`student-complaint-detail-${c.id}`)}
                      >
                        <Eye />
                      </button>

                      {c.status === "Pending" && (
                        <>
                          <button
                            className="complaint-action-edit"
                            title="Edit"
                            onClick={() => setRoute(`student-complaint-edit-${c.id}`)}
                          >
                            <FileEdit />
                          </button>

                          <button
                            className="complaint-action-delete"
                            title="Delete"
                            onClick={() => handleDelete(c.id)}
                          >
                            <Trash2 />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filtered.length === 0 && (
            <div className="student-complaints-empty">
              <div className="student-complaints-empty-icon">
                <FileText />
                <Search />
              </div>
              <h2>{myComplaints.length === 0 ? "No Complaints Found" : "No Matching Complaints"}</h2>
              <p>
                {myComplaints.length === 0
                  ? "You haven't submitted any complaints yet."
                  : "Try changing your search or status filter."}
              </p>

              {myComplaints.length === 0 && (
                <button
                  className="student-complaints-first-btn"
                  onClick={() => setRoute("student-complaint-new")}
                >
                  <PlusCircle /> Submit Your First Complaint
                </button>
              )}
            </div>
          )}
        </div>
      </section>

    </div>
  );
};



// 4. Complaint Detail View (Shared styling logic)

const ComplaintDetail = ({ id, role, setRoute }) => {
  const { complaints } = useContext(AppContext);
  const complaint = complaints.find(c => c.id === id);

  if (!complaint) {
    return <div className="p-8 text-center text-gray-500">Complaint not found.</div>;
  }

  const submittedDate = complaint.createdAt
    ? new Date(complaint.createdAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
      })
    : "Date unavailable";

  const statusClass = (complaint.status || "Pending").toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="complaint-detail-page">
      <div className="complaint-detail-breadcrumb">
        <button
          onClick={() => setRoute(role === "admin" ? "admin-complaints" : "student-complaints")}
          className="complaint-back-button"
        >
          <ArrowLeft />
        </button>
        <span>{role === "admin" ? "All Complaints" : "My Complaints"}</span>
        <span className="breadcrumb-separator">&gt;</span>
        <span className="breadcrumb-current">Complaint Details</span>
      </div>

      <div className="complaint-detail-heading">
        <div className="complaint-heading-icon"><FileText /></div>
        <div>
          <h1>Complaint Details</h1>
          <p>View complaint information and update its status, priority, and assignment.</p>
        </div>
        <div className="complaint-campus-art">
          <Building />
          <span>CAMPUS</span>
        </div>
      </div>

      <div className="complaint-detail-grid">
        <section className="complaint-neon-card">
          <h2 className="complaint-card-heading">
            <FileText /> Complaint Information
          </h2>

          <div className="complaint-information-rows">
            <div className="complaint-information-row">
              <span className="complaint-row-icon"><Hash /></span>
              <span className="complaint-row-label">Complaint ID</span>
              <span className="complaint-id-value">{complaint.id}</span>
            </div>

            <div className="complaint-information-row">
              <span className="complaint-row-icon"><Clock /></span>
              <span className="complaint-row-label">Submitted On</span>
              <strong>{submittedDate}</strong>
            </div>

            <div className="complaint-information-row">
              <span className="complaint-row-icon"><ShieldAlert /></span>
              <span className="complaint-row-label">Current Status</span>
              <span className={`complaint-status-pill ${statusClass}`}>
                {complaint.status}
              </span>
            </div>
          </div>

          <div className="complaint-description-section">
            <h3><FileText /> Description</h3>
            <div className="complaint-description-box">
              {complaint.description || "No description provided."}
            </div>
          </div>

          <div className="complaint-extra-details">
            <div><span>Category</span><strong>{complaint.category}</strong></div>
            <div><span>Priority</span><strong>{complaint.priority}</strong></div>
            <div><span>Location</span><strong>{complaint.location}</strong></div>
            <div><span>Student</span><strong>{complaint.studentName}</strong></div>
          </div>

          {complaint.adminRemark && (
            <div className="complaint-admin-remark">
              <h3><ShieldAlert /> Admin Remark</h3>
              <p>{complaint.adminRemark}</p>
            </div>
          )}
        </section>

        {role === "admin" && (
          <AdminComplaintControls complaint={complaint} />
        )}
      </div>
    </div>
  );
};


// ================= STUDENT ANNOUNCEMENTS =================

const StudentAnnouncements = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAnnouncements = async () => {
    try {
      const response = await fetch(
        `${API_BASE}/api/announcements`,
        { cache: "no-store" }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to load announcements");
      }

      const studentItems = (result.announcements || [])
        .filter(item => {
          const audience = String(item.audience || "All").toLowerCase();
          return audience === "all" || audience === "students";
        })
        .sort((a, b) =>
          new Date(b.createdAt) - new Date(a.createdAt)
        );

      setItems(studentItems);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnnouncements();
    const interval = setInterval(loadAnnouncements, 15000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Announcements
        </h1>
        <p className="text-gray-500 mt-1">
          Latest updates and notices from your college
        </p>
      </div>

      {loading && (
        <Card className="p-6 text-center text-gray-500">
          Loading announcements...
        </Card>
      )}

      {error && (
        <Card className="p-6 text-center text-red-500">
          {error}
          <button
            onClick={loadAnnouncements}
            className="block mx-auto mt-3 text-indigo-600 font-semibold"
          >
            Retry
          </button>
        </Card>
      )}

      {!loading && !error && items.length === 0 && (
        <Card className="p-10 text-center">
          <BookOpen className="w-12 h-12 mx-auto text-gray-300 mb-3" />
          <h3 className="font-semibold text-gray-700">
            No announcements yet
          </h3>
          <p className="text-gray-500 text-sm mt-1">
            College announcements will appear here.
          </p>
        </Card>
      )}

      {!error && items.map(item => (
        <Card key={item._id} className="p-5">
          <div className="flex gap-3">
            <div className="w-11 h-11 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>

            <div className="min-w-0 flex-1">
              <h2 className="font-bold text-lg text-gray-900">
                {item.title}
              </h2>

              <p className="text-gray-600 mt-2 whitespace-pre-wrap">
                {item.message}
              </p>

              <div className="flex flex-wrap gap-3 text-xs text-gray-400 mt-4">
                <span>
                  {item.createdAt
                    ? new Date(item.createdAt).toLocaleString()
                    : "Date unavailable"}
                </span>
                <span className="text-indigo-600 font-medium">
                  {item.audience || "All"}
                </span>
              </div>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
};


// ================= STUDENT DEPARTMENT & STAFF =================

const StudentDepartments = () => {
  const [departments, setDepartments] = useState([]);
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = async () => {
    try {
      const [departmentResponse, staffResponse] = await Promise.all([
        fetch(`${API_BASE}/api/departments`, { cache: "no-store" }),
        fetch(`${API_BASE}/api/staff`, { cache: "no-store" })
      ]);

      const departmentResult = await departmentResponse.json();
      const staffResult = await staffResponse.json();

      if (!departmentResponse.ok) {
        throw new Error(
          departmentResult.message || "Unable to load departments"
        );
      }

      if (!staffResponse.ok) {
        throw new Error(
          staffResult.message || "Unable to load staff"
        );
      }

      setDepartments(departmentResult.departments || []);
      setStaff(staffResult.staff || []);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 15000);
    return () => clearInterval(interval);
  }, []);

  const renderStaffCard = (person) => (
    <Card key={person._id} className="p-5">
      <div className="flex items-center gap-4">
        {person.photoUrl ? (
          <img
            src={person.photoUrl}
            alt={person.name}
            className="w-16 h-16 rounded-full object-cover border"
          />
        ) : (
          <div className="w-16 h-16 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-xl font-bold">
            {person.name?.charAt(0)?.toUpperCase() || "S"}
          </div>
        )}

        <div className="min-w-0">
          <h3 className="font-bold text-gray-900">
            {person.name}
          </h3>
          <p className="text-sm text-indigo-600">
            {person.designation || "Staff"}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            {person.department}
          </p>
        </div>
      </div>

      <div className="border-t mt-4 pt-3 space-y-2 text-sm">
        <p className="flex items-center gap-2 text-gray-600">
          <Mail className="w-4 h-4 text-indigo-500" />
          {person.email ? (
            <a
              href={`mailto:${person.email}`}
              className="hover:text-indigo-600 break-all"
            >
              {person.email}
            </a>
          ) : "Email not available"}
        </p>

        <p className="flex items-center gap-2 text-gray-600">
          <Phone className="w-4 h-4 text-indigo-500" />
          {person.phone ? (
            <a
              href={`tel:${person.phone}`}
              className="hover:text-indigo-600"
            >
              {person.phone}
            </a>
          ) : "Phone not available"}
        </p>
      </div>
    </Card>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Department & Staff
        </h1>
        <p className="text-gray-500 mt-1">
          Find college departments and staff contact details
        </p>
      </div>

      {loading && (
        <Card className="p-6 text-center text-gray-500">
          Loading department and staff details...
        </Card>
      )}

      {error && (
        <Card className="p-6 text-center text-red-500">
          {error}
          <button
            onClick={loadData}
            className="block mx-auto mt-3 text-indigo-600 font-semibold"
          >
            Retry
          </button>
        </Card>
      )}

      {!loading && !error && departments.length === 0 && staff.length === 0 && (
        <Card className="p-8 text-center text-gray-500">
          No departments or staff details available yet.
        </Card>
      )}

      {!error && departments.map(dept => {
        const departmentStaff = staff.filter(
          person =>
            person.department?.toLowerCase() === dept.name?.toLowerCase()
        );

        return (
          <section key={dept._id} className="space-y-4">
            <div className="border-l-4 border-indigo-500 pl-4">
              <h2 className="text-xl font-bold text-gray-900">
                {dept.name}
              </h2>
              {dept.description && (
                <p className="text-sm text-gray-500 mt-1">
                  {dept.description}
                </p>
              )}
              <p className="text-xs text-indigo-600 mt-1">
                {departmentStaff.length} Staff Member(s)
              </p>
            </div>

            {departmentStaff.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {departmentStaff.map(renderStaffCard)}
              </div>
            ) : (
              <Card className="p-5 text-sm text-gray-500">
                No staff members in this department yet.
              </Card>
            )}
          </section>
        );
      })}

      {!error && staff.some(person =>
        !departments.some(
          dept => dept.name?.toLowerCase() === person.department?.toLowerCase()
        )
      ) && (
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-gray-900">
            Other Staff
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {staff
              .filter(person =>
                !departments.some(
                  dept => dept.name?.toLowerCase() === person.department?.toLowerCase()
                )
              )
              .map(renderStaffCard)}
          </div>
        </section>
      )}
    </div>
  );
};


// --- ADMIN PAGES ---

// Admin specific component for details page

const AdminComplaintControls = ({ complaint }) => {
  const { api, showToast } = useContext(AppContext);

  const initialData = {
    status: complaint.status || "Pending",
    priority: complaint.priority || "Medium",
    assignedDepartment: complaint.assignedDepartment || "",
    assignedTo: complaint.assignedTo || "",
    adminRemark: complaint.adminRemark || ""
  };

  const [formData, setFormData] = useState(initialData);
  const [loading, setLoading] = useState(false);

  const statuses = ["Pending", "In Progress", "Resolved", "Rejected"];
  const priorities = ["Low", "Medium", "High", "Urgent"];
  const departments = [
    "Administration", "IT Support", "Maintenance", "Library",
    "Hostel", "Transport", "Security", "Other"
  ];

  const handleSave = async () => {
    setLoading(true);
    try {
      await api.adminUpdateComplaint(complaint.id, formData);
      showToast("Complaint updated successfully");
    } catch (error) {
      showToast(error.message || "Error updating complaint", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="complaint-neon-card complaint-admin-controls">
      <h2 className="complaint-card-heading">
        <Settings /> Admin Controls
      </h2>

      <div className="complaint-control-form">
        <div className="complaint-control-field">
          <label>Update Status <span>*</span></label>
          <select
            value={formData.status}
            onChange={e => setFormData({ ...formData, status: e.target.value })}
          >
            {statuses.map(item => <option key={item}>{item}</option>)}
          </select>
        </div>

        <div className="complaint-control-field">
          <label>Update Priority <span>*</span></label>
          <select
            value={formData.priority}
            onChange={e => setFormData({ ...formData, priority: e.target.value })}
          >
            {priorities.map(item => <option key={item}>{item}</option>)}
          </select>
        </div>

        <div className="complaint-control-field">
          <label>Assign Department</label>
          <select
            value={formData.assignedDepartment}
            onChange={e => setFormData({ ...formData, assignedDepartment: e.target.value })}
          >
            <option value="">Select Department</option>
            {departments.map(item => <option key={item}>{item}</option>)}
          </select>
        </div>

        <div className="complaint-control-field">
          <label>Assign Person (Name)</label>
          <input
            value={formData.assignedTo}
            onChange={e => setFormData({ ...formData, assignedTo: e.target.value })}
            placeholder="Enter staff name"
          />
        </div>

        <div className="complaint-control-field">
          <label>Admin Remark (Visible to Student)</label>
          <textarea
            rows={4}
            value={formData.adminRemark}
            onChange={e => setFormData({ ...formData, adminRemark: e.target.value })}
            placeholder="Add a remark or explanation..."
          />
        </div>
      </div>

      <div className="complaint-control-actions">
        <button
          className="complaint-save-button"
          onClick={handleSave}
          disabled={loading}
        >
          {loading ? "Saving Changes..." : "Save All Changes"}
        </button>

        <button
          className="complaint-reset-button"
          onClick={() => setFormData(initialData)}
          disabled={loading}
        >
          Reset
        </button>
      </div>
    </section>
  );
};


// Admin Dashboard


const AdminDashboard = ({ setRoute }) => {
  const { complaints, students: registeredStudents } = useContext(AppContext);

  const total = complaints.length;
  const pending = complaints.filter(c => c.status === "Pending").length;
  const progress = complaints.filter(c => c.status === "In Progress").length;
  const resolved = complaints.filter(c => c.status === "Resolved").length;
  const students = registeredStudents.length;
  const rejected = complaints.filter(c => c.status === "Rejected").length;

  const safeTotal = total || 1;
  const resolvedPct = resolved / safeTotal * 100;
  const pendingPct = pending / safeTotal * 100;
  const progressPct = progress / safeTotal * 100;

  const days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    return date;
  });

  const counts = days.map(date =>
    complaints.filter(c =>
      c.createdAt &&
      new Date(c.createdAt).toDateString() === date.toDateString()
    ).length
  );

  const maxCount = Math.max(1, ...counts);
  const points = counts.map((v, i) =>
    `${35 + i * 65},${155 - (v / maxCount) * 115}`
  ).join(" ");

  const donut = total
    ? `conic-gradient(#35e6ad 0% ${resolvedPct}%, #ffb547 ${resolvedPct}% ${resolvedPct + pendingPct}%, #4e9eff ${resolvedPct + pendingPct}% ${resolvedPct + pendingPct + progressPct}%, #f06b9c ${resolvedPct + pendingPct + progressPct}% 100%)`
    : "#30395f";

  return (
    <div className="admin-neon-page">

      <div className="admin-page-heading">
        <div>
          <h1>Admin Dashboard</h1>
          <p>Monitor complaints, students, and campus activities in real time.</p>
        </div>
        <span className="admin-live-badge"><i /> Live Overview</span>
      </div>

      {/* STAT CARDS */}
      <div className="admin-stat-grid">

        <div className="admin-stat-card stat-cyan">
          <div className="admin-stat-icon"><Users /></div>
          <div><strong>{students.toLocaleString()}</strong><span>Total Students</span></div>
        </div>

        <div className="admin-stat-card stat-purple">
          <div className="admin-stat-icon"><FileText /></div>
          <div><strong>{total.toLocaleString()}</strong><span>Total Complaints</span></div>
        </div>

        <div className="admin-stat-card stat-orange">
          <div className="admin-stat-icon"><Clock /></div>
          <div><strong>{pending.toLocaleString()}</strong><span>Pending</span></div>
        </div>

        <div className="admin-stat-card stat-green">
          <div className="admin-stat-icon"><CheckCircle /></div>
          <div><strong>{resolved.toLocaleString()}</strong><span>Resolved</span></div>
        </div>

      </div>

      {/* CHARTS */}
      <div className="admin-dashboard-grid">

        <section className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <h2>Complaint Status (All Time)</h2>
              <p>Current status distribution</p>
            </div>
          </div>

          <div className="admin-donut-layout">
            <div className="admin-donut" style={{ background: donut }}>
              <div className="admin-donut-hole">
                <strong>{total}</strong>
                <span>Complaints</span>
              </div>
            </div>

            <div className="admin-chart-legend">
              <div><i className="legend-green" /><span>Resolved</span><b>{resolved}</b></div>
              <div><i className="legend-orange" /><span>Pending</span><b>{pending}</b></div>
              <div><i className="legend-blue" /><span>In Progress</span><b>{progress}</b></div>
              <div><i className="legend-pink" /><span>Rejected</span><b>{rejected}</b></div>
            </div>
          </div>
        </section>

        <section className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <h2>Complaints Overview</h2>
              <p>Submissions over the last 7 days</p>
            </div>
            <span className="admin-panel-tag">Last 7 Days</span>
          </div>

          <div className="admin-line-chart">
            <svg viewBox="0 0 440 190" role="img" aria-label="Seven day complaint trend">
              {[40, 80, 120, 160].map(y => (
                <line key={y} x1="25" y1={y} x2="425" y2={y} className="chart-grid-line" />
              ))}
              <polyline
                points={points}
                fill="none"
                stroke="#d66bff"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {counts.map((v, i) => (
                <circle
                  key={i}
                  cx={35 + i * 65}
                  cy={155 - (v / maxCount) * 115}
                  r="5"
                  fill="#65c9ff"
                  stroke="white"
                  strokeWidth="2"
                />
              ))}
            </svg>

            <div className="admin-line-labels">
              {days.map((date, i) => (
                <span key={i}>
                  {date.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className="admin-panel admin-quick-panel">
          <div className="admin-panel-heading">
            <div>
              <h2>Quick Actions</h2>
              <p>Frequently used tools</p>
            </div>
          </div>

          <button className="admin-quick-action" onClick={() => setRoute("admin-announcements")}>
            <span className="quick-purple"><PlusCircle /></span>
            <span>New Announcement</span>
            <ChevronRight />
          </button>

          <button className="admin-quick-action" onClick={() => setRoute("admin-departments")}>
            <span className="quick-cyan"><Building /></span>
            <span>Add Department</span>
            <ChevronRight />
          </button>

          <button className="admin-quick-action" onClick={() => setRoute("admin-departments")}>
            <span className="quick-blue"><Users /></span>
            <span>Manage Staff</span>
            <ChevronRight />
          </button>
        </section>

      </div>

      {/* LATEST COMPLAINTS */}
      <section className="admin-panel admin-latest-panel">
        <div className="admin-panel-heading">
          <div>
            <h2>Latest Complaints</h2>
            <p>Recently submitted campus complaints</p>
          </div>
          <button className="admin-text-link" onClick={() => setRoute("admin-complaints")}>
            View All <ChevronRight />
          </button>
        </div>

        <div className="admin-latest-list">
          {complaints.slice(0, 5).map(c => (
            <div className="admin-latest-row" key={c.id}>
              <div className="admin-latest-file"><FileText /></div>
              <div className="admin-latest-info">
                <strong>{c.title}</strong>
                <span>{c.id} · {c.studentName}</span>
              </div>
              <StatusBadge status={c.status} />
              <button
                className="admin-action-btn action-view"
                onClick={() => setRoute(`admin-complaint-detail-${c.id}`)}
                title="View complaint"
              >
                <Eye />
              </button>
            </div>
          ))}

          {complaints.length === 0 && (
            <div className="admin-empty-state">No complaints available yet.</div>
          )}
        </div>
      </section>

    </div>
  );
};



// Admin All Complaints

const AdminAllComplaints = ({ setRoute }) => {
  const { complaints, api, showToast } = useContext(AppContext);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");

  const filtered = complaints.filter(c => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      (c.title || "").toLowerCase().includes(search) ||
      (c.id || "").toLowerCase().includes(search) ||
      (c.studentName || "").toLowerCase().includes(search);

    const matchesStatus = statusFilter === "All" || c.status === statusFilter;
    const matchesPriority = priorityFilter === "All" || c.priority === priorityFilter;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  const handleDelete = async (id) => {
    if (!window.confirm(`Delete complaint ${id}?`)) return;

    try {
      await api.deleteComplaint(id);
      showToast("Complaint deleted successfully");
    } catch (error) {
      showToast(error.message || "Unable to delete complaint", "error");
    }
  };

  const exportCSV = () => {
    const rows = [
      ["Complaint ID", "Student", "Title", "Category", "Priority", "Status", "Date"],
      ...filtered.map(c => [
        c.id, c.studentName, c.title, c.category, c.priority,
        c.status, c.createdAt ? new Date(c.createdAt).toLocaleDateString() : ""
      ])
    ];

    const csv = rows.map(row =>
      row.map(value => `"${String(value ?? "").replace(/"/g, '""')}"`).join(",")
    ).join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "CampusCare-Complaints.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="admin-neon-page admin-complaints-page">

      <div className="admin-page-heading">
        <div>
          <h1>Manage Complaints</h1>
          <p>View, track, update and resolve student complaints.</p>
        </div>
      </div>

      <div className="admin-filter-panel">

        <div className="admin-search-box">
          <Search />
          <input
            type="search"
            placeholder="Search by ID, Title, or Student Name..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>

        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          aria-label="Filter by status"
        >
          <option value="All">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="In Progress">In Progress</option>
          <option value="Resolved">Resolved</option>
          <option value="Rejected">Rejected</option>
        </select>

        <select
          value={priorityFilter}
          onChange={e => setPriorityFilter(e.target.value)}
          aria-label="Filter by priority"
        >
          <option value="All">All Priorities</option>
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
          <option value="Urgent">Urgent</option>
        </select>
          <button className="admin-neon-button" onClick={exportCSV}>
          <FileText /> Export CSV
          </button>
      </div>

      <section className="admin-panel admin-table-panel">
        <div className="admin-table-heading">
          <div>
            <h2>Complaint Records</h2>
            <p>Showing {filtered.length} of {complaints.length} complaints</p>
          </div>
          <span className="admin-panel-tag">{filtered.length} Records</span>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-neon-table">
            <thead>
              <tr>
                <th>Complaint ID</th>
                <th>Student</th>
                <th>Issue / Title</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(c => (
                <tr key={c.id}>
                  <td><strong className="admin-table-id">{c.id}</strong></td>
                  <td>{c.studentName}</td>
                  <td>
                    <strong>{c.title}</strong>
                    <small>{c.category}</small>
                  </td>
                  <td><span className={`admin-priority priority-${(c.priority || "low").toLowerCase()}`}>{c.priority}</span></td>
                  <td><StatusBadge status={c.status} /></td>
                  <td>{c.createdAt ? new Date(c.createdAt).toLocaleDateString() : "—"}</td>
                  <td>
                    <div className="admin-row-actions">
                      <button
                        className="admin-action-btn action-view"
                        title="View complaint"
                        onClick={() => setRoute(`admin-complaint-detail-${c.id}`)}
                      >
                        <Eye />
                      </button>

                      <button
                        className="admin-action-btn action-edit"
                        title="Edit complaint"
                        onClick={() => setRoute(`admin-complaint-detail-${c.id}`)}
                      >
                        <FileEdit />
                      </button>

                      <button
                        className="admin-action-btn action-delete"
                        title="Delete complaint"
                        onClick={() => handleDelete(c.id)}
                      >
                        <Trash2 />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filtered.length === 0 && (
                <tr>
                  <td colSpan="7" className="admin-empty-cell">
                    No matching complaints found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

    </div>
  );
};


// Admin Student List



const AdminStudentList = ({ setRoute }) => {
  const [students, setStudents] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [courseFilter, setCourseFilter] = useState("All");
  const [semesterFilter, setSemesterFilter] = useState("All");
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [modalMode, setModalMode] = useState("view");
  const [editForm, setEditForm] = useState({});
  const [loading, setLoading] = useState(true);

  const loadStudents = async () => {
    try {
      const response = await fetch(`${API_BASE}/api/students`, {
        cache: "no-store"
      });
      const result = await response.json();

      if (!response.ok) throw new Error(result.message || "Unable to load students");

      setStudents(result.students || []);
    } catch (error) {
      console.error(error);
      showStudentMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const showStudentMessage = (message) => {
    window.alert(message);
  };

  useEffect(() => {
    loadStudents();
    const timer = setInterval(loadStudents, 15000);
    return () => clearInterval(timer);
  }, []);

  const departments = [...new Set(students.map(s => s.department).filter(Boolean))];
  const courses = [...new Set(students.map(s => s.course).filter(Boolean))];
  const semesters = [...new Set(students.map(s => s.semester).filter(Boolean))];

  const filteredStudents = students.filter(student => {
    const search = searchTerm.toLowerCase();

    return (
      (
        (student.name || "").toLowerCase().includes(search) ||
        (student.studentId || "").toLowerCase().includes(search) ||
        (student.email || "").toLowerCase().includes(search)
      ) &&
      (departmentFilter === "All" || student.department === departmentFilter) &&
      (courseFilter === "All" || student.course === courseFilter) &&
      (semesterFilter === "All" || student.semester === semesterFilter)
    );
  });

  const resetFilters = () => {
    setSearchTerm("");
    setDepartmentFilter("All");
    setCourseFilter("All");
    setSemesterFilter("All");
  };

  const exportCSV = () => {
    const headers = ["Name", "Student ID", "Email", "Phone", "Department", "Course", "Semester"];
    const escapeCSV = value => `"${String(value ?? "").replace(/"/g, '""')}"`;

    const rows = [
      headers,
      ...filteredStudents.map(s => [
        s.name, s.studentId, s.email, s.phone,
        s.department, s.course, s.semester
      ])
    ];

    const csv = rows.map(row => row.map(escapeCSV).join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "CampusCare-Students.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const openEdit = student => {
    setSelectedStudent(student);
    setEditForm({
      name: student.name || "",
      studentId: student.studentId || "",
      email: student.email || "",
      phone: student.phone || "",
      department: student.department || "",
      course: student.course || "",
      semester: student.semester || "",
      isActive: student.isActive !== false
    });
    setModalMode("edit");
  };

  const saveStudent = async () => {
    try {
      const response = await fetch(
        `${API_BASE}/api/students/${selectedStudent.id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(editForm)
        }
      );

      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Update failed");

      setStudents(prev =>
        prev.map(s => s.id === selectedStudent.id ? result.student : s)
      );

      setSelectedStudent(null);
      showStudentMessage("Student details updated successfully.");
    } catch (error) {
      showStudentMessage(error.message);
    }
  };

  const deleteStudent = async student => {
    if (!window.confirm(`Delete ${student.name}'s record?`)) return;

    try {
      const response = await fetch(
        `${API_BASE}/api/students/${student.id}`,
        { method: "DELETE" }
      );

      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Delete failed");

      setStudents(prev => prev.filter(s => s.id !== student.id));
    } catch (error) {
      showStudentMessage(error.message);
    }
  };

  return (
    <div className="admin-students-neo">

      <div className="students-hero">
        <div className="students-hero-icon"><Users /></div>

        <div className="students-hero-title">
          <h1>Registered Students</h1>
          <p>List of students registered on CampusCare.</p>
        </div>

        <div className="students-campus-art">
          <Building />
          <span>CAMPUS</span>
        </div>

        <div className="students-hero-actions">
          <button className="students-add-btn" onClick={() => setRoute("student-register")}>
            <PlusCircle /> Add Student
          </button>

          <button className="students-export-btn" onClick={exportCSV}>
            <FileText /> Export CSV
          </button>
        </div>
      </div>

      <div className="students-stats-grid">
        <div className="students-stat-card stat-purple">
          <div className="students-stat-icon"><Users /></div>
          <div><p>Total Students</p><strong>{students.length}</strong></div>
        </div>

        <div className="students-stat-card stat-blue">
          <div className="students-stat-icon"><GraduationCap /></div>
          <div><p>Departments</p><strong>{departments.length}</strong></div>
        </div>

        <div className="students-stat-card stat-orange">
          <div className="students-stat-icon"><BookOpen /></div>
          <div><p>Courses</p><strong>{courses.length}</strong></div>
        </div>

        <div className="students-stat-card stat-green">
          <div className="students-stat-icon"><Users /></div>
          <div><p>Active Students</p>
            <strong>{students.filter(s => s.isActive !== false).length}</strong>
          </div>
        </div>
      </div>

      <div className="students-filter-bar">
        <div className="students-search-box">
          <Search />
          <input
            placeholder="Search by Name, Student ID, or Email..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>

        <select value={departmentFilter} onChange={e => setDepartmentFilter(e.target.value)}>
          <option value="All">All Departments</option>
          {departments.map(d => <option key={d}>{d}</option>)}
        </select>

        <select value={courseFilter} onChange={e => setCourseFilter(e.target.value)}>
          <option value="All">All Courses</option>
          {courses.map(c => <option key={c}>{c}</option>)}
        </select>

        <select value={semesterFilter} onChange={e => setSemesterFilter(e.target.value)}>
          <option value="All">All Semesters</option>
          {semesters.map(s => <option key={s}>{s}</option>)}
        </select>

        <button className="students-reset-btn" onClick={resetFilters}>
          Reset
        </button>
      </div>

      <section className="students-directory-card">
        <div className="students-directory-heading">
          <div className="students-directory-icon"><FileText /></div>
          <div>
            <h2>Student Directory</h2>
            <p>Registered student records</p>
          </div>
          <span className="students-count-pill">{filteredStudents.length} Students</span>
        </div>

        {loading ? (
          <p className="students-empty">Loading students...</p>
        ) : (
          <div className="students-table-wrap">
            <table className="students-directory-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Student ID</th>
                  <th>Contact</th>
                  <th>Department</th>
                  <th>Course / Semester</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredStudents.map((student, index) => (
                  <tr key={student._id || student.id}>
                    <td>{index + 1}</td>

                    <td>
                      <div className="students-name-cell">
                        <span className={`students-avatar avatar-${index % 4}`}>
                          {(student.name || "S").charAt(0).toUpperCase()}
                        </span>
                        <strong>{student.name}</strong>
                      </div>
                    </td>

                    <td><span className="students-id-pill">{student.studentId}</span></td>

                    <td>
                      <div className="students-contact-cell">
                        <span><Mail /> {student.email}</span>
                        <span><Phone /> {student.phone}</span>
                      </div>
                    </td>

                    <td>{student.department}</td>
                    <td>{student.course} · {student.semester} Sem</td>

                    <td>
                      <div className="students-row-actions">
                        <button className="student-view-action" title="View"
                          onClick={() => {
                            setSelectedStudent(student);
                            setModalMode("view");
                          }}>
                          <Eye />
                        </button>

                        <button className="student-edit-action" title="Edit"
                          onClick={() => openEdit(student)}>
                          <FileEdit />
                        </button>

                        <button className="student-delete-action" title="Delete"
                          onClick={() => deleteStudent(student)}>
                          <Trash2 />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {!filteredStudents.length && (
              <p className="students-empty">No students found.</p>
            )}
          </div>
        )}
      </section>

      {selectedStudent && (
        <div className="students-modal-overlay">
          <div className="students-modal">
            <button className="students-modal-close" onClick={() => setSelectedStudent(null)}>×</button>
            <h2>{modalMode === "edit" ? "Edit Student" : "Student Details"}</h2>

            {modalMode === "view" ? (
              <div className="students-modal-details">
                <p><b>Name:</b> {selectedStudent.name}</p>
                <p><b>Student ID:</b> {selectedStudent.studentId}</p>
                <p><b>Email:</b> {selectedStudent.email}</p>
                <p><b>Phone:</b> {selectedStudent.phone}</p>
                <p><b>Department:</b> {selectedStudent.department}</p>
                <p><b>Course:</b> {selectedStudent.course}</p>
                <p><b>Semester:</b> {selectedStudent.semester}</p>
              </div>
            ) : (
              <div className="students-edit-form">
                {[
                  ["name", "Name"],
                  ["studentId", "Student ID"],
                  ["email", "Email"],
                  ["phone", "Phone"],
                  ["department", "Department"],
                  ["course", "Course"],
                  ["semester", "Semester"]
                ].map(([field, label]) => (
                  <label key={field}>
                    {label}
                    <input
                      value={editForm[field] || ""}
                      onChange={e => setEditForm(prev => ({ ...prev, [field]: e.target.value }))}
                    />
                  </label>
                ))}
              </div>
            )}

            <div className="students-modal-actions">
              {modalMode === "edit" && (
                <button className="students-add-btn" onClick={saveStudent}>Save Changes</button>
              )}
              <button className="students-export-btn" onClick={() => setSelectedStudent(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};



// ================= API BASE URL =================
const API_BASE = "https://campus-care-nyfl.onrender.com";   


// ================= ADMIN REPORTS & ANALYTICS =================

const AdminReports = () => {
  const { complaints } = useContext(AppContext);

  const total = complaints.length;
  const resolved = complaints.filter(c => c.status === "Resolved").length;
  const pending = complaints.filter(c => c.status === "Pending").length;
  const progress = complaints.filter(c => c.status === "In Progress").length;
  const rejected = complaints.filter(c => c.status === "Rejected").length;
  const resolutionRate = total ? Math.round((resolved / total) * 100) : 0;

  const statuses = [
    { label: "Resolved", value: resolved, color: "#35e6ad" },
    { label: "Pending", value: pending, color: "#ffb547" },
    { label: "In Progress", value: progress, color: "#4e9eff" },
    { label: "Rejected", value: rejected, color: "#f06b9c" }
  ];

  const departmentCounts = complaints.reduce((acc, complaint) => {
    const department = complaint.assignedDepartment || "Unassigned";
    acc[department] = (acc[department] || 0) + 1;
    return acc;
  }, {});

  const departments = Object.entries(departmentCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  const maxDepartment = Math.max(1, ...departments.map(item => item[1]));
  const donutParts = statuses.map(item => item.value);
  const totalForDonut = total || 1;

  let currentPercent = 0;
  const donutSegments = statuses.map(item => {
    const start = currentPercent;
    currentPercent += (item.value / totalForDonut) * 100;
    return `${item.color} ${start}% ${currentPercent}%`;
  }).join(", ");

  return (
    <div className="admin-neon-page admin-reports-page">

      <div className="admin-page-heading">
        <div>
          <h1>Reports & Analytics</h1>
          <p>Detailed insights and performance reports.</p>
        </div>
        <button
          className="admin-neon-button"
          onClick={() => window.print()}
        >
          <FileText /> Print Report
        </button>
      </div>

      {/* REPORT STATS */}
      <div className="admin-stat-grid admin-report-stats">

        <div className="admin-stat-card stat-purple">
          <div className="admin-stat-icon"><FileText /></div>
          <div><strong>{total}</strong><span>Total Complaints</span></div>
        </div>

        <div className="admin-stat-card stat-green">
          <div className="admin-stat-icon"><CheckCircle /></div>
          <div><strong>{resolved}</strong><span>Resolved</span></div>
        </div>

        <div className="admin-stat-card stat-orange">
          <div className="admin-stat-icon"><Clock /></div>
          <div><strong>{pending}</strong><span>Pending</span></div>
        </div>

        <div className="admin-stat-card stat-cyan">
          <div className="admin-stat-icon"><BarChart3 /></div>
          <div><strong>{resolutionRate}%</strong><span>Resolution Rate</span></div>
        </div>

      </div>

      {/* REPORT CHARTS */}
      <div className="admin-report-chart-grid">

        {/* DEPARTMENT BAR CHART */}
        <section className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <h2>Complaints by Department</h2>
              <p>Distribution based on assigned department</p>
            </div>
          </div>

          <div className="admin-bar-chart">
            {departments.length === 0 && (
              <div className="admin-empty-state">No department data available.</div>
            )}

            {departments.map(([name, value], index) => (
              <div className="admin-bar-item" key={name}>
                <div className="admin-bar-value">{value}</div>
                <div className="admin-bar-track">
                  <div
                    className={`admin-bar-fill bar-color-${index % 6}`}
                    style={{ height: `${Math.max(5, (value / maxDepartment) * 100)}%` }}
                  />
                </div>
                <span>{name}</span>
              </div>
            ))}
          </div>
        </section>

        {/* STATUS DONUT CHART */}
        <section className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <h2>Complaints by Status</h2>
              <p>Current status breakdown</p>
            </div>
          </div>

          <div className="admin-donut-layout report-donut-layout">
            <div
              className="admin-donut report-donut"
              style={{
                background: total
                  ? `conic-gradient(${donutSegments})`
                  : "conic-gradient(#30395f 0% 100%)"
              }}
            >
              <div className="admin-donut-hole">
                <strong>{total}</strong>
                <span>Total</span>
              </div>
            </div>

            <div className="admin-chart-legend">
              {statuses.map(item => (
                <div key={item.label}>
                  <i style={{ background: item.color }}></i>
                  <span>{item.label}</span>
                  <b>{item.value}</b>
                </div>
              ))}
            </div>
          </div>
        </section>

      </div>

      <section className="admin-panel admin-report-summary">
        <h2>Performance Summary</h2>
        <div className="admin-summary-row">
          <span>Resolved complaints</span>
          <strong>{resolved} / {total}</strong>
        </div>
        <div className="admin-summary-track">
          <div style={{ width: `${resolutionRate}%` }} />
        </div>
        <p>
          Resolution rate is {resolutionRate}%. There are {pending} pending,
          {` ${progress} in-progress`} and {` ${rejected} rejected`} complaints.
        </p>
      </section>

    </div>
  );
};



// ================= ADMIN ANNOUNCEMENTS =================

const AdminAnnouncements = () => {
  const { showToast } = useContext(AppContext);

  const [items, setItems] = useState([]);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [audience, setAudience] = useState("All");
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [viewItem, setViewItem] = useState(null);

  const loadAnnouncements = async () => {
    try {
      const response = await fetch(`${API_BASE}/api/announcements`, {
        cache: "no-store"
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to load announcements");
      }

      setItems(result.announcements || []);
    } catch (error) {
      showToast(error.message, "error");
    }
  };

  useEffect(() => {
    loadAnnouncements();
  }, []);

  const resetForm = () => {
    setTitle("");
    setMessage("");
    setAudience("All");
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const isEditing = Boolean(editingId);

      const response = await fetch(
        isEditing
          ? `${API_BASE}/api/announcements/${editingId}`
          : `${API_BASE}/api/announcements`,
        {
          method: isEditing ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title, message, audience })
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to save announcement");
      }

      if (isEditing) {
        setItems(prev =>
          prev.map(item =>
            item._id === editingId ? result.announcement : item
          )
        );
        showToast("Announcement updated successfully");
      } else {
        setItems(prev => [result.announcement, ...prev]);
        showToast("Announcement published successfully");
      }

      resetForm();
    } catch (error) {
      showToast(error.message, "error");
    } finally {
      setLoading(false);
    }
  };

  const editAnnouncement = (item) => {
    setEditingId(item._id);
    setTitle(item.title || "");
    setMessage(item.message || "");
    setAudience(item.audience || "All");

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteAnnouncement = async (id) => {
    if (!window.confirm("Delete this announcement?")) return;

    try {
      const response = await fetch(
        `${API_BASE}/api/announcements/${id}`,
        { method: "DELETE" }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Delete failed");
      }

      setItems(prev => prev.filter(item => item._id !== id));

      if (editingId === id) resetForm();

      showToast("Announcement deleted");
    } catch (error) {
      showToast(error.message, "error");
    }
  };

  const filteredItems = items.filter(item =>
    `${item.title} ${item.message} ${item.audience}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="admin-announcements-neo">

      <div className="announcement-hero">
        <div className="announcement-hero-icon">
          <Megaphone />
        </div>

        <div className="announcement-hero-title">
          <h1>Announcements</h1>
          <p>Publish important campus updates and notifications for students.</p>
        </div>

        <div className="announcement-campus-art">
          <Building />
          <span>CAMPUS</span>
        </div>
      </div>

      <section className="announcement-form-card">
        <h2 className="announcement-section-heading">
          <span><FileEdit /></span>
          {editingId ? "Edit Announcement" : "Create Announcement"}
        </h2>

        <form onSubmit={handleSubmit}>
          <div className="announcement-form-top">
            <div className="announcement-field">
              <label>Announcement Title <b>*</b></label>
              <div className="announcement-input-wrap">
                <FileText />
                <input
                  required
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="Enter announcement title"
                />
              </div>
            </div>

            <div className="announcement-field">
              <label>Audience</label>
              <div className="announcement-input-wrap">
                <Users />
                <select
                  value={audience}
                  onChange={e => setAudience(e.target.value)}
                >
                  <option value="All">Everyone</option>
                  <option value="Students">Students</option>
                  <option value="Staff">Staff</option>
                </select>
              </div>
            </div>
          </div>

          <div className="announcement-field announcement-message-field">
            <label>Announcement Message <b>*</b></label>
            <div className="announcement-textarea-wrap">
              <FileText />
              <textarea
                required
                rows={3}
                value={message}
                onChange={e => setMessage(e.target.value)}
                placeholder="Write announcement..."
              />
            </div>
          </div>

          <div className="announcement-form-actions">
            {editingId && (
              <button
                type="button"
                className="announcement-cancel-btn"
                onClick={resetForm}
              >
                Cancel Edit
              </button>
            )}

            <button
              type="submit"
              className="announcement-publish-btn"
              disabled={loading}
            >
              <PlusCircle />
              {loading
                ? "Saving..."
                : editingId
                  ? "Update Announcement"
                  : "Publish Announcement"}
            </button>
          </div>
        </form>
      </section>

      <section className="announcement-list-card">
        <div className="announcement-list-heading">
          <div className="announcement-list-title">
            <span><Megaphone /></span>
            <div>
              <h2>Published Announcements ({items.length})</h2>
              <p>Manage your campus announcements</p>
            </div>
          </div>

          <div className="announcement-search">
            <Search />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search announcements..."
            />
          </div>
        </div>

        <div className="announcement-table-wrap">
          <table className="announcement-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Title</th>
                <th>Message (Preview)</th>
                <th>Audience</th>
                <th>Published On</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredItems.map((item, index) => (
                <tr key={item._id}>
                  <td>{index + 1}</td>

                  <td>
                    <div className="announcement-table-title">
                      <span><Megaphone /></span>
                      <strong>{item.title}</strong>
                    </div>
                  </td>

                  <td>
                    <div className="announcement-message-preview">
                      {item.message}
                    </div>
                  </td>

                  <td>
                    <span className="announcement-audience-pill">
                      <Users /> {item.audience || "All"}
                    </span>
                  </td>

                  <td className="announcement-date">
                    {item.createdAt
                      ? new Date(item.createdAt).toLocaleString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit"
                        })
                      : "Date unavailable"}
                  </td>

                  <td>
                    <div className="announcement-row-actions">
                      <button
                        className="announcement-view-action"
                        title="View"
                        onClick={() => setViewItem(item)}
                      >
                        <Eye />
                      </button>

                      <button
                        className="announcement-edit-action"
                        title="Edit"
                        onClick={() => editAnnouncement(item)}
                      >
                        <FileEdit />
                      </button>

                      <button
                        className="announcement-delete-action"
                        title="Delete"
                        onClick={() => deleteAnnouncement(item._id)}
                      >
                        <Trash2 />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredItems.length === 0 && (
            <div className="announcement-empty">
              No announcements found.
            </div>
          )}
        </div>
      </section>

      {viewItem && (
        <div className="announcement-modal-overlay">
          <div className="announcement-view-modal">
            <button
              className="announcement-modal-close"
              onClick={() => setViewItem(null)}
            >
              ×
            </button>

            <h2>{viewItem.title}</h2>
            <p>{viewItem.message}</p>
            <div>
              Audience: {viewItem.audience || "All"}
            </div>

            <button
              className="announcement-publish-btn"
              onClick={() => setViewItem(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};



// ================= ADMIN DEPARTMENT & STAFF =================

const AdminDepartments = () => {
  const { showToast } = useContext(AppContext);

  const [departments, setDepartments] = useState([]);
  const [staff, setStaff] = useState([]);

  const [departmentName, setDepartmentName] = useState("");
  const [description, setDescription] = useState("");

  const [staffName, setStaffName] = useState("");
  const [staffEmail, setStaffEmail] = useState("");
  const [staffPhone, setStaffPhone] = useState("");
  const [staffDepartment, setStaffDepartment] = useState("");
  const [designation, setDesignation] = useState("Staff");
  const [photoUrl, setPhotoUrl] = useState("");

  const [editingStaffId, setEditingStaffId] = useState(null);
  const [loading, setLoading] = useState(false);

  const loadData = async () => {
    try {
      const [departmentResponse, staffResponse] = await Promise.all([
        fetch(`${API_BASE}/api/departments`),
        fetch(`${API_BASE}/api/staff`)
      ]);

      const departmentResult = await departmentResponse.json();
      const staffResult = await staffResponse.json();

      if (!departmentResponse.ok) {
        throw new Error(departmentResult.message || "Department loading failed");
      }

      if (!staffResponse.ok) {
        throw new Error(staffResult.message || "Staff loading failed");
      }

      setDepartments(departmentResult.departments || []);
      setStaff(staffResult.staff || []);
    } catch (error) {
      showToast(error.message, "error");
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const resetStaffForm = () => {
    setStaffName("");
    setStaffEmail("");
    setStaffPhone("");
    setStaffDepartment("");
    setDesignation("Staff");
    setPhotoUrl("");
    setEditingStaffId(null);
  };

  const addDepartment = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(`${API_BASE}/api/departments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: departmentName,
          description
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to add department");
      }

      setDepartments(prev => [...prev, result.department]);
      setDepartmentName("");
      setDescription("");
      showToast("Department added successfully");
    } catch (error) {
      showToast(error.message, "error");
    }
  };

  const handleStaffSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const staffData = {
      name: staffName,
      email: staffEmail,
      phone: staffPhone,
      department: staffDepartment,
      designation,
      photoUrl
    };

    try {
      const isEditing = Boolean(editingStaffId);

      const response = await fetch(
        isEditing
          ? `${API_BASE}/api/staff/${editingStaffId}`
          : `${API_BASE}/api/staff`,
        {
          method: isEditing ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(staffData)
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to save staff");
      }

      if (isEditing) {
        setStaff(prev =>
          prev.map(person =>
            person._id === editingStaffId ? result.staff : person
          )
        );
        showToast("Staff details updated successfully");
      } else {
        setStaff(prev => [result.staff, ...prev]);
        showToast("Staff member added successfully");
      }

      resetStaffForm();
    } catch (error) {
      showToast(error.message, "error");
    } finally {
      setLoading(false);
    }
  };

  const editStaff = (person) => {
    setEditingStaffId(person._id);
    setStaffName(person.name || "");
    setStaffEmail(person.email || "");
    setStaffPhone(person.phone || "");
    setStaffDepartment(person.department || "");
    setDesignation(person.designation || "Staff");
    setPhotoUrl(person.photoUrl || "");

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteItem = async (type, id) => {
    if (!window.confirm(`Delete this ${type === "staff" ? "staff member" : "department"}?`)) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/api/${type}/${id}`, {
        method: "DELETE"
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Delete failed");
      }

      if (type === "departments") {
        setDepartments(prev => prev.filter(item => item._id !== id));
      } else {
        setStaff(prev => prev.filter(item => item._id !== id));
      }

      showToast("Deleted successfully");
    } catch (error) {
      showToast(error.message, "error");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Department & Staff</h1>
        <p className="text-gray-500 mt-1">
          Manage campus departments and staff members
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card className="p-6">
          <h2 className="font-bold text-lg mb-4">Add Department</h2>

          <form onSubmit={addDepartment}>
            <Input
              label="Department Name"
              required
              value={departmentName}
              onChange={e => setDepartmentName(e.target.value)}
            />

            <Input
              label="Description"
              value={description}
              onChange={e => setDescription(e.target.value)}
            />

            <Button type="submit">Add Department</Button>
          </form>
        </Card>

        <Card className="p-6">
          <h2 className="font-bold text-lg mb-4">
            {editingStaffId ? "Edit Staff Member" : "Add Staff Member"}
          </h2>

          <form onSubmit={handleStaffSubmit}>
            <Input
              label="Staff Name"
              required
              value={staffName}
              onChange={e => setStaffName(e.target.value)}
            />

            <Input
              label="Email Address"
              type="email"
              required
              value={staffEmail}
              onChange={e => setStaffEmail(e.target.value)}
            />

            <Input
              label="Phone Number"
              value={staffPhone}
              onChange={e => setStaffPhone(e.target.value)}
            />

            <Input
              label="Designation"
              value={designation}
              onChange={e => setDesignation(e.target.value)}
            />

            <Input
              label="Staff Photo URL"
              value={photoUrl}
              onChange={e => setPhotoUrl(e.target.value)}
              placeholder="Paste image URL here"
            />

            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">
                Department
              </label>

              <select
                required
                value={staffDepartment}
                onChange={e => setStaffDepartment(e.target.value)}
                className="w-full border rounded-lg p-2.5"
              >
                <option value="">Select Department</option>
                {departments.map(dept => (
                  <option key={dept._id} value={dept.name}>
                    {dept.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex gap-2">
              <Button type="submit" disabled={loading}>
                {loading
                  ? "Saving..."
                  : editingStaffId
                    ? "Update Staff"
                    : "Add Staff Member"}
              </Button>

              {editingStaffId && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={resetStaffForm}
                >
                  Cancel
                </Button>
              )}
            </div>
          </form>
        </Card>
      </div>

      <Card className="p-6">
        <h2 className="font-bold text-lg mb-4">
          Departments ({departments.length})
        </h2>

        {departments.map(dept => (
          <div
            key={dept._id}
            className="flex justify-between items-center border-b py-3"
          >
            <div>
              <p className="font-semibold">{dept.name}</p>
              <p className="text-sm text-gray-500">{dept.description}</p>
            </div>

            <Button
              variant="danger"
              onClick={() => deleteItem("departments", dept._id)}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        ))}
      </Card>

      <Card className="p-6">
        <h2 className="font-bold text-lg mb-4">
          Staff Members ({staff.length})
        </h2>

        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr>
                <th className="text-left p-3">Photo</th>
                <th className="text-left p-3">Name</th>
                <th className="text-left p-3">Email</th>
                <th className="text-left p-3">Department</th>
                <th className="text-left p-3">Designation</th>
                <th className="text-left p-3">Actions</th>
              </tr>
            </thead>

            <tbody>
              {staff.map(person => (
                <tr key={person._id} className="border-t">
                  <td className="p-3">
                    {person.photoUrl ? (
                      <img
                        src={person.photoUrl}
                        alt={person.name}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
                        {person.name?.charAt(0)?.toUpperCase()}
                      </div>
                    )}
                  </td>

                  <td className="p-3">{person.name}</td>
                  <td className="p-3">{person.email}</td>
                  <td className="p-3">{person.department}</td>
                  <td className="p-3">{person.designation}</td>

                  <td className="p-3">
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        onClick={() => editStaff(person)}
                      >
                        <FileEdit className="w-4 h-4" />
                      </Button>

                      <Button
                        variant="danger"
                        onClick={() => deleteItem("staff", person._id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {staff.length === 0 && (
          <p className="text-gray-500 mt-3">No staff members added.</p>
        )}
      </Card>
    </div>
  );
};

// Admin Settings (Username/Password Change)
const AdminSettings = () => {
  const { currentUser, api, showToast } = useContext(AppContext);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newUsername, setNewUsername] = useState(currentUser.username);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (newPassword && newPassword !== confirmPassword) return setError("New passwords do not match");
    
    setLoading(true); setError('');
    try {
      await api.updateAdminSettings(currentPassword, newUsername, newPassword || currentUser.password);
      showToast('Settings updated successfully');
      setCurrentPassword(''); setNewPassword(''); setConfirmPassword('');
    } catch (err) {
      setError(err.message);
    } finally { setLoading(false); }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Admin Account Settings</h1>
      
      <Card className="p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4 border-b pb-2">Profile Information</h3>
        <div className="space-y-4 mb-8">
           <div className="flex justify-between py-2 border-b border-gray-100"><span className="text-gray-500">Name</span> <span className="font-medium">{currentUser.name}</span></div>
           <div className="flex justify-between py-2 border-b border-gray-100"><span className="text-gray-500">Role</span> <span className="font-medium uppercase">Administrator</span></div>
           <div className="flex justify-between py-2"><span className="text-gray-500">Recovery Phone</span> <span className="font-medium text-gray-900">******{currentUser.recoveryPhone.slice(-4)}</span></div>
        </div>

        <h3 className="text-lg font-bold text-gray-900 mb-4 border-b pb-2">Update Credentials</h3>
        {error && <div className="mb-4 bg-red-50 text-red-600 p-3 rounded text-sm">{error}</div>}
        <form onSubmit={handleUpdate} className="space-y-4">
          <Input label="Current Password (Required to save changes)" type="password" required value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} />
          <div className="pt-4 border-t border-gray-100">
            <Input label="New Username" required value={newUsername} onChange={e => setNewUsername(e.target.value)} />
            <p className="text-xs text-gray-500 mb-4 -mt-2">Leave password fields blank to keep current password.</p>
            <Input label="New Password" type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} />
            <Input label="Confirm New Password" type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} />
          </div>
          <Button type="submit" disabled={loading}>{loading ? 'Saving...' : 'Save Changes'}</Button>
        </form>
      </Card>
    </div>
  );
};

// Student Profile (Simple view)
const StudentProfile = () => {
  const { currentUser } = useContext(AppContext);
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
      <Card className="p-6">
        <div className="flex items-center space-x-4 mb-6 pb-6 border-b">
           <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-2xl font-bold">
              {currentUser.name.charAt(0)}
           </div>
           <div>
             <h2 className="text-2xl font-bold text-gray-900">{currentUser.name}</h2>
             <p className="text-gray-500">{currentUser.studentId}</p>
           </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8">
           <div><p className="text-sm text-gray-500">Email Address</p><p className="font-medium">{currentUser.email}</p></div>
           <div><p className="text-sm text-gray-500">Phone Number</p><p className="font-medium">{currentUser.phone}</p></div>
           <div><p className="text-sm text-gray-500">Department</p><p className="font-medium">{currentUser.department}</p></div>
           <div><p className="text-sm text-gray-500">Course & Semester</p><p className="font-medium">{currentUser.course}, {currentUser.semester} Sem</p></div>
        </div>
      </Card>
    </div>
  );
}


// --- MAIN APP ROUTER ---
const AppContent = () => {
  const { currentUser } = useContext(AppContext);
  const [route, setRoute] = useState('landing');

  // Simple Router Switch
  const renderRoute = () => {
    // Public Routes
    if (route === 'landing') return <LandingPage setRoute={setRoute} />;
    if (route === 'student-login') return <StudentLogin setRoute={setRoute} />;
    if (route === 'admin-login') return <AdminLogin setRoute={setRoute} />;
    if (route === 'student-register') return <StudentRegister setRoute={setRoute} />;
    if (route === 'admin-recovery') return <AdminRecovery setRoute={setRoute} />;
    // Simple placeholder for student forgot password to meet reqs conceptually without full flow
    if (route === 'student-forgot') return <div className="p-8 text-center"><p className="mb-4">Student Password Recovery Form</p><Button onClick={()=>setRoute('student-login')}>Back to Login</Button></div>;

    // Protected Routes Check
    if (!currentUser) {
      setRoute('landing');
      return null;
    }

    // Role Based Layout Wrapper
    return (
      <DashboardLayout role={currentUser.role} activeRoute={route} setRoute={setRoute}>
        {/* Student Routes */}
        {currentUser.role === 'student' && (
           <>
           {route === 'student-dashboard' && <StudentDashboard setRoute={setRoute} />}
           {route === 'student-complaints' && <StudentComplaintsList setRoute={setRoute} />}
           {route === 'student-complaint-new' && <StudentComplaintForm setRoute={setRoute} />}
           {route.startsWith('student-complaint-edit-') && <StudentComplaintForm setRoute={setRoute} editId={route.replace('student-complaint-edit-', '')} />}
           {route.startsWith('student-complaint-detail-') && <ComplaintDetail id={route.replace('student-complaint-detail-', '')} role="student" setRoute={setRoute} />}
           {route === 'student-profile' && <StudentProfile />}
           {route === 'student-announcements' && <StudentAnnouncements />}
            {route === 'student-departments' && <StudentDepartments />}
           </>
        )}

        {/* Admin Routes */}
{currentUser.role === 'admin' && (
  <>
    {route === 'admin-dashboard' && <AdminDashboard setRoute={setRoute} />}

    
{route === 'admin-complaints' && (
  <AdminAllComplaints setRoute={setRoute} />
)}

{route.startsWith('admin-complaint-detail-') && (
  <ComplaintDetail
    id={route.replace('admin-complaint-detail-', '')}
    role="admin"
    setRoute={setRoute}
  />
)}

{route === 'admin-students' && (
  <AdminStudentList setRoute={setRoute} />
)}

    {route === 'admin-reports' && <AdminReports />}

    {route === 'admin-announcements' && <AdminAnnouncements />}

    {route === 'admin-departments' && <AdminDepartments />}

    {route === 'admin-settings' && <AdminSettings />}
  </>
)}
      </DashboardLayout>
    );
  };

  return renderRoute();
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}