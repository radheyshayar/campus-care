import axios from "axios";
import React, { useState, useEffect, createContext, useContext, useMemo } from 'react';
import "./App.css";
import { 
  Menu, X, Home, LayoutDashboard, FileText, User, Settings, 
  LogOut, PlusCircle, Search, Filter, AlertCircle, CheckCircle, 
  Clock, XCircle, ChevronRight, FileEdit, Trash2, ArrowLeft,
  Mail, Lock, Phone, Hash, BookOpen, GraduationCap, Building, Eye,
  BarChart3, Users, ShieldAlert, KeyRound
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
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          const user = users.find(u => u.email === email && u.role === 'student');
          if (user && user.password === password) {
            setCurrentUser(user);
            resolve(user);
          } else {
            reject(new Error('Invalid email or password'));
          }
        }, 500);
      });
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
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          if (users.some(u => u.email === userData.email)) return reject(new Error('Email already exists'));
          if (users.some(u => u.studentId === userData.studentId)) return reject(new Error('Student ID already exists'));
          
          const newUser = { ...userData, id: `u${Date.now()}`, role: 'student', isActive: true };
          setUsers([...users, newUser]);
          resolve(newUser);
        }, 500);
      });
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
    <AppContext.Provider value={{ users, complaints, currentUser, api, showToast }}>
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

// 1. Landing Page
const LandingPage = ({ setRoute }) => (
  <div className="min-h-screen bg-gray-50">
    <header className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="bg-indigo-600 p-2 rounded-lg">
            <Building className="h-6 w-6 text-white" />
          </div>
          <span className="text-xl font-bold text-gray-900 tracking-tight">CampusCare</span>
        </div>
        <div className="flex space-x-4">
          <Button variant="outline" onClick={() => setRoute('student-login')}>Student Login</Button>
          <Button onClick={() => setRoute('admin-login')}>Admin Login</Button>
        </div>
      </div>
    </header>

    <main>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center max-w-3xl mx-auto">
          <h1 className="text-5xl font-extrabold text-gray-900 tracking-tight mb-6">
            <span className="block">Raise. Track. Resolve.</span>
            <span className="block text-indigo-600 text-3xl mt-2">Student Complaint Tracker</span>
          </h1>
          <p className="text-xl text-gray-500 mb-10">
            CampusCare makes it easy for students to report campus issues and track their resolution from one simple platform.
          </p>
          <div className="flex justify-center space-x-4">
            <Button className="px-8 py-3 text-lg" onClick={() => setRoute('student-register')}>Register Now</Button>
            <Button variant="outline" className="px-8 py-3 text-lg" onClick={() => setRoute('student-login')}>Login</Button>
          </div>
        </div>

        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
          <Card className="p-8 border-t-4 border-t-indigo-500">
            <div className="mx-auto bg-indigo-100 text-indigo-600 w-16 h-16 rounded-full flex items-center justify-center mb-6 text-2xl font-bold">01</div>
            <h3 className="text-xl font-semibold mb-2">Raise a Complaint</h3>
            <p className="text-gray-500">Easily submit issues regarding infrastructure, facilities, or administration.</p>
          </Card>
          <Card className="p-8 border-t-4 border-t-blue-500">
            <div className="mx-auto bg-blue-100 text-blue-600 w-16 h-16 rounded-full flex items-center justify-center mb-6 text-2xl font-bold">02</div>
            <h3 className="text-xl font-semibold mb-2">Track Progress</h3>
            <p className="text-gray-500">Monitor the real-time status of your complaint and see admin remarks.</p>
          </Card>
          <Card className="p-8 border-t-4 border-t-green-500">
            <div className="mx-auto bg-green-100 text-green-600 w-16 h-16 rounded-full flex items-center justify-center mb-6 text-2xl font-bold">03</div>
            <h3 className="text-xl font-semibold mb-2">Get Resolution</h3>
            <p className="text-gray-500">Dedicated departments handle your issues for swift and transparent resolution.</p>
          </Card>
        </div>
      </div>
    </main>
    <footer className="bg-gray-900 text-gray-400 py-8 text-center mt-auto">
      <p>CampusCare - Student Complaint Tracker &copy; 2026</p>
      <p className="text-sm mt-2">Academic Project</p>
    </footer>
  </div>
);

// 2. Student Login
const StudentLogin = ({ setRoute }) => {
  const { api, showToast } = useContext(AppContext);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      await api.login(email, password);
      showToast('Login successful!');
      setRoute('student-dashboard');
    } catch (err) {
      setError(err.message);
    } finally { setLoading(false); }
  };

  return (
    <div className="student-login-page min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Building className="mx-auto h-12 w-12 text-indigo-600" />
        <h2 className="mt-6 text-3xl font-extrabold text-gray-900">Student Portal</h2>
      </div>
      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <Card className="p-8">
          {error && <div className="mb-4 bg-red-50 text-red-600 p-3 rounded text-sm">{error}</div>}
          <form onSubmit={handleSubmit}>
            <Input label="Email Address" type="email" required icon={Mail} value={email} onChange={e => setEmail(e.target.value)} />
            <Input label="Password" type="password" required icon={Lock} value={password} onChange={e => setPassword(e.target.value)} />
            <div className="flex items-center justify-between mb-6">
              <button type="button" onClick={() => setRoute('student-forgot')} className="text-sm text-indigo-600 hover:text-indigo-500 font-medium">Forgot Password?</button>
            </div>
            <Button type="submit" className="w-full" disabled={loading}>{loading ? 'Logging in...' : 'Login'}</Button>
          </form>
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Don't have an account? <button onClick={() => setRoute('student-register')} className="text-indigo-600 font-medium hover:underline">Register here</button>
            </p>
            <button onClick={() => setRoute('landing')} className="mt-4 text-sm text-gray-500 hover:text-gray-900 inline-flex items-center">
              <ArrowLeft className="w-4 h-4 mr-1" /> Back to Home
            </button>
          </div>
        </Card>
      </div>
    </div>
  );
};

// 3. Admin Login
const AdminLogin = ({ setRoute }) => {
  const { api, showToast } = useContext(AppContext);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      await api.adminLogin(username, password);
      showToast('Admin login successful!');
      setRoute('admin-dashboard');
    } catch (err) {
      setError('Invalid username or password.'); // Generic error as requested
    } finally { setLoading(false); }
  };

  return (
    <div className="admin-login-page min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <ShieldAlert className="mx-auto h-12 w-12 text-indigo-500" />
        <h2 className="mt-6 text-3xl font-extrabold text-white">Admin Portal</h2>
      </div>
      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <Card className="p-8 bg-gray-800 border-gray-700">
          {error && <div className="mb-4 bg-red-900/50 text-red-400 border border-red-800 p-3 rounded text-sm">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
               <label className="block text-sm font-medium text-gray-300 mb-1">Username</label>
               <input required type="text" value={username} onChange={e => setUsername(e.target.value)} 
                 className="block w-full rounded-lg border-gray-600 bg-gray-700 text-white shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm border p-2.5" />
            </div>
            <div className="mb-6">
               <label className="block text-sm font-medium text-gray-300 mb-1">Password</label>
               <input required type="password" value={password} onChange={e => setPassword(e.target.value)} 
                 className="block w-full rounded-lg border-gray-600 bg-gray-700 text-white shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm border p-2.5" />
            </div>
            <div className="flex items-center justify-between mb-6">
              <button type="button" onClick={() => setRoute('admin-recovery')} className="text-sm text-indigo-400 hover:text-indigo-300 font-medium">Forgot Password?</button>
            </div>
            <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700" disabled={loading}>{loading ? 'Authenticating...' : 'Login to Dashboard'}</Button>
          </form>
          <div className="mt-6 text-center">
             <button onClick={() => setRoute('landing')} className="text-sm text-gray-400 hover:text-white inline-flex items-center">
              <ArrowLeft className="w-4 h-4 mr-1" /> Back to Home
            </button>
          </div>
        </Card>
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

// 5. Student Register
const StudentRegister = ({ setRoute }) => {
  const { api, showToast } = useContext(AppContext);
  const [formData, setFormData] = useState({
    name: '', studentId: '', email: '', phone: '', department: '', course: '', semester: '', password: '', confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => setFormData({...formData, [e.target.name]: e.target.value});

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) return setError("Passwords do not match");
    if (formData.password.length < 6) return setError("Password must be at least 6 characters");
    
    setLoading(true); setError('');
    try {
      const { confirmPassword, ...submitData } = formData;
      await api.register(submitData);
      showToast('Registration successful! Please login.');
      setRoute('student-login');
    } catch (err) {
      setError(err.message);
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8">
           <Building className="mx-auto h-12 w-12 text-indigo-600" />
          <h2 className="mt-4 text-3xl font-extrabold text-gray-900">Student Registration</h2>
          <p className="mt-2 text-gray-600">Create your CampusCare account to submit complaints.</p>
        </div>
        <Card className="p-8">
          {error && <div className="mb-4 bg-red-50 text-red-600 p-3 rounded text-sm">{error}</div>}
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <Input label="Full Name" name="name" required value={formData.name} onChange={handleChange} icon={User} />
            </div>
            <Input label="Student ID / Enrollment" name="studentId" required value={formData.studentId} onChange={handleChange} icon={Hash} />
            <Input label="Email Address" name="email" type="email" required value={formData.email} onChange={handleChange} icon={Mail} />
            <Input label="Phone Number" name="phone" required value={formData.phone} onChange={handleChange} icon={Phone} />
            <Select label="Department" name="department" required value={formData.department} onChange={handleChange} 
              options={['Computer Science', 'Electrical', 'Mechanical', 'Civil', 'Business', 'Arts']} />
            <Input label="Course" name="course" required value={formData.course} onChange={handleChange} icon={GraduationCap} />
            <Select label="Semester" name="semester" required value={formData.semester} onChange={handleChange} 
              options={['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th']} />
            <Input label="Password" name="password" type="password" required value={formData.password} onChange={handleChange} icon={Lock} />
            <Input label="Confirm Password" name="confirmPassword" type="password" required value={formData.confirmPassword} onChange={handleChange} icon={Lock} />
            <div className="md:col-span-2 pt-4">
              <Button type="submit" className="w-full text-lg py-3" disabled={loading}>{loading ? 'Registering...' : 'Create Account'}</Button>
            </div>
          </form>
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Already have an account? <button onClick={() => setRoute('student-login')} className="text-indigo-600 font-medium hover:underline">Login here</button>
            </p>
          </div>
        </Card>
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
    <div className="dashboard-shell min-h-screen bg-gray-50 flex">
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
  const myComplaints = complaints.filter(c => c.studentId === currentUser.id);
  
  const stats = {
    total: myComplaints.length,
    pending: myComplaints.filter(c => c.status === 'Pending').length,
    inProgress: myComplaints.filter(c => c.status === 'In Progress').length,
    resolved: myComplaints.filter(c => c.status === 'Resolved').length
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4 border-l-4 border-l-gray-400">
          <p className="text-sm font-medium text-gray-500">Total Complaints</p>
          <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
        </Card>
        <Card className="p-4 border-l-4 border-l-yellow-400">
          <p className="text-sm font-medium text-gray-500">Pending</p>
          <p className="text-3xl font-bold text-gray-900">{stats.pending}</p>
        </Card>
        <Card className="p-4 border-l-4 border-l-blue-400">
          <p className="text-sm font-medium text-gray-500">In Progress</p>
          <p className="text-3xl font-bold text-gray-900">{stats.inProgress}</p>
        </Card>
        <Card className="p-4 border-l-4 border-l-green-400">
          <p className="text-sm font-medium text-gray-500">Resolved</p>
          <p className="text-3xl font-bold text-gray-900">{stats.resolved}</p>
        </Card>
      </div>

      <div className="flex justify-between items-center mt-8 mb-4">
        <h2 className="text-lg font-bold text-gray-900">Recent Activity</h2>
        <Button onClick={() => setRoute('student-complaint-new')} className="text-sm"><PlusCircle className="w-4 h-4 mr-2"/> New Complaint</Button>
      </div>

      <Card>
        {myComplaints.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <FileText className="w-12 h-12 mx-auto text-gray-300 mb-3" />
            <p>You haven't submitted any complaints yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID & Title</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {myComplaints.slice(0, 5).map(c => (
                  <tr key={c.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900">{c.id}</div>
                      <div className="text-sm text-gray-500 truncate max-w-xs">{c.title}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap"><StatusBadge status={c.status} /></td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(c.createdAt).toLocaleDateString()}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button onClick={() => setRoute(`student-complaint-detail-${c.id}`)} className="text-indigo-600 hover:text-indigo-900">View</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
};

// 2. Student Complaint Form (New/Edit)
const StudentComplaintForm = ({ setRoute, editId = null }) => {
  const { api, showToast, complaints } = useContext(AppContext);
  const isEdit = !!editId;
  const existingComplaint = isEdit ? complaints.find(c => c.id === editId) : null;

  const [formData, setFormData] = useState(existingComplaint || {
    title: '', category: '', description: '', location: '', priority: 'Low'
  });
  const [loading, setLoading] = useState(false);

  const categories = ['Classroom', 'Laboratory', 'Library', 'Hostel', 'Canteen', 'Transport', 'Internet / Wi-Fi', 'Electricity', 'Cleanliness', 'Water Supply', 'Security', 'Other'];
  const priorities = ['Low', 'Medium', 'High', 'Urgent'];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isEdit) {
        await api.updateComplaint(editId, formData);
        showToast('Complaint updated successfully');
      } else {
        await api.createComplaint(formData);
        showToast('Complaint submitted successfully');
      }
      setRoute('student-complaints');
    } catch (err) {
      showToast(err.message, 'error');
    } finally { setLoading(false); }
  };

  if (isEdit && existingComplaint?.status !== 'Pending') {
    return <div className="p-4 bg-red-50 text-red-600 rounded">You cannot edit a complaint that is already being processed.</div>;
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center mb-6">
        <button onClick={() => setRoute('student-complaints')} className="mr-4 text-gray-500 hover:text-gray-900"><ArrowLeft className="w-5 h-5"/></button>
        <h1 className="text-2xl font-bold text-gray-900">{isEdit ? 'Edit Complaint' : 'Submit New Complaint'}</h1>
      </div>
      
      <Card className="p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <Input label="Complaint Title" required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="Brief summary of the issue" />
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Select label="Category" required options={categories} value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} />
            <Select label="Priority" required options={priorities} value={formData.priority} onChange={e => setFormData({...formData, priority: e.target.value})} />
          </div>

          <Input label="Specific Location" required value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} placeholder="e.g., Room 204, Block A" />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Detailed Description <span className="text-red-500">*</span></label>
            <textarea required rows={5} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}
              className="block w-full rounded-lg border-gray-300 shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm border p-2.5"
              placeholder="Provide as much detail as possible..."
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t">
            <Button variant="outline" onClick={() => setRoute('student-complaints')}>Cancel</Button>
            <Button type="submit" disabled={loading}>{loading ? 'Saving...' : (isEdit ? 'Update Complaint' : 'Submit Complaint')}</Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

// 3. Student Complaints List
const StudentComplaintsList = ({ setRoute }) => {
  const { complaints, currentUser, api, showToast } = useContext(AppContext);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  
  const myComplaints = complaints.filter(c => c.studentId === currentUser.id);
  
  const filtered = myComplaints.filter(c => {
    const matchesSearch = c.title.toLowerCase().includes(searchTerm.toLowerCase()) || c.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this complaint?')) {
      try {
        await api.deleteComplaint(id);
        showToast('Complaint deleted');
      } catch (e) {
        showToast(e.message, 'error');
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-900">My Complaints</h1>
        <Button onClick={() => setRoute('student-complaint-new')}><PlusCircle className="w-4 h-4 mr-2"/> New Complaint</Button>
      </div>

      <Card className="p-4 flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input type="text" placeholder="Search ID or Title..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500" />
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="border rounded-lg px-4 py-2 bg-white">
          <option value="All">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="In Progress">In Progress</option>
          <option value="Resolved">Resolved</option>
          <option value="Rejected">Rejected</option>
        </select>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Title & Category</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Priority</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filtered.length === 0 ? (
                <tr><td colSpan="6" className="px-6 py-12 text-center text-gray-500">No complaints found.</td></tr>
              ) : filtered.map(c => (
                <tr key={c.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900 text-sm">{c.id}</td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-gray-900 truncate max-w-xs">{c.title}</div>
                    <div className="text-xs text-gray-500">{c.category}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap"><PriorityBadge priority={c.priority} /></td>
                  <td className="px-6 py-4 whitespace-nowrap"><StatusBadge status={c.status} /></td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(c.createdAt).toLocaleDateString()}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end space-x-2">
                      <button onClick={() => setRoute(`student-complaint-detail-${c.id}`)} className="p-1 text-gray-500 hover:text-indigo-600" title="View"><Eye className="w-4 h-4"/></button>
                      {c.status === 'Pending' && (
                        <>
                          <button onClick={() => setRoute(`student-complaint-edit-${c.id}`)} className="p-1 text-gray-500 hover:text-blue-600" title="Edit"><FileEdit className="w-4 h-4"/></button>
                          <button onClick={() => handleDelete(c.id)} className="p-1 text-gray-500 hover:text-red-600" title="Delete"><Trash2 className="w-4 h-4"/></button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};


// 4. Complaint Detail View (Shared styling logic)
const ComplaintDetail = ({ id, role, setRoute }) => {
  const { complaints } = useContext(AppContext);
  const complaint = complaints.find(c => c.id === id);

  if (!complaint) return <div className="p-8 text-center text-gray-500">Complaint not found.</div>;

  return (
    <div className="max-w-4xl mx-auto">
       <div className="flex items-center mb-6">
        <button onClick={() => setRoute(role === 'admin' ? 'admin-complaints' : 'student-complaints')} className="mr-4 text-gray-500 hover:text-gray-900">
          <ArrowLeft className="w-5 h-5"/>
        </button>
        <h1 className="text-2xl font-bold text-gray-900">Complaint Details</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-1">{complaint.title}</h2>
                <p className="text-sm text-gray-500 flex items-center gap-2">
                  <Hash className="w-4 h-4"/> {complaint.id} &bull; <Clock className="w-4 h-4"/> {new Date(complaint.createdAt).toLocaleDateString()}
                </p>
              </div>
              <StatusBadge status={complaint.status} />
            </div>
            
            <div className="prose prose-sm max-w-none text-gray-700 mt-4 border-t pt-4 border-b pb-4">
              <h4 className="text-sm font-medium text-gray-900 mb-2">Description</h4>
              <p className="whitespace-pre-wrap">{complaint.description}</p>
            </div>

            {complaint.adminRemark && (
              <div className="mt-4 bg-blue-50 p-4 rounded-lg border border-blue-100">
                <h4 className="text-sm font-bold text-blue-900 mb-1 flex items-center"><ShieldAlert className="w-4 h-4 mr-1"/> Admin Remark</h4>
                <p className="text-sm text-blue-800">{complaint.adminRemark}</p>
              </div>
            )}
          </Card>

          {role === 'admin' && (
            <AdminComplaintControls complaint={complaint} setRoute={setRoute} />
          )}
        </div>

        <div className="space-y-6">
          <Card className="p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4 border-b pb-2">Properties</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-gray-500">Category:</span> <span className="font-medium text-gray-900">{complaint.category}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Priority:</span> <PriorityBadge priority={complaint.priority} /></div>
              <div className="flex justify-between"><span className="text-gray-500">Location:</span> <span className="font-medium text-gray-900 text-right">{complaint.location}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Last Updated:</span> <span className="font-medium text-gray-900">{new Date(complaint.updatedAt).toLocaleDateString()}</span></div>
              {complaint.resolvedAt && (
                <div className="flex justify-between"><span className="text-gray-500">Resolved Date:</span> <span className="font-medium text-green-700">{new Date(complaint.resolvedAt).toLocaleDateString()}</span></div>
              )}
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4 border-b pb-2">Student Info</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-gray-500">Name:</span> <span className="font-medium text-gray-900">{complaint.studentName}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Email:</span> <span className="font-medium text-gray-900 truncate max-w-[150px]">{complaint.studentEmail}</span></div>
            </div>
          </Card>
          
           <Card className="p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4 border-b pb-2">Assignment</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-gray-500">Department:</span> <span className="font-medium text-gray-900">{complaint.assignedDepartment || 'Unassigned'}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Assigned To:</span> <span className="font-medium text-gray-900">{complaint.assignedTo || 'Unassigned'}</span></div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};


// --- ADMIN PAGES ---

// Admin specific component for details page
const AdminComplaintControls = ({ complaint }) => {
  const { api, showToast } = useContext(AppContext);
  const [formData, setFormData] = useState({
    status: complaint.status,
    priority: complaint.priority,
    assignedDepartment: complaint.assignedDepartment,
    assignedTo: complaint.assignedTo,
    adminRemark: complaint.adminRemark
  });
  const [loading, setLoading] = useState(false);

  const statuses = ['Pending', 'In Progress', 'Resolved', 'Rejected'];
  const priorities = ['Low', 'Medium', 'High', 'Urgent'];
  const departments = ['Administration', 'IT Support', 'Maintenance', 'Library', 'Hostel', 'Transport', 'Security', 'Other'];

  const handleSave = async () => {
    setLoading(true);
    try {
      await api.adminUpdateComplaint(complaint.id, formData);
      showToast('Complaint updated successfully');
    } catch (e) {
      showToast('Error updating complaint', 'error');
    } finally { setLoading(false); }
  };

  return (
    <Card className="p-6 border-indigo-200 border-2 shadow-md">
      <h3 className="text-lg font-bold text-indigo-900 mb-4 flex items-center"><Settings className="w-5 h-5 mr-2"/> Admin Controls</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <Select label="Update Status" options={statuses} value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})} />
        <Select label="Update Priority" options={priorities} value={formData.priority} onChange={e => setFormData({...formData, priority: e.target.value})} />
        <Select label="Assign Department" options={departments} value={formData.assignedDepartment} onChange={e => setFormData({...formData, assignedDepartment: e.target.value})} />
        <Input label="Assign Person (Name)" value={formData.assignedTo} onChange={e => setFormData({...formData, assignedTo: e.target.value})} />
      </div>
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">Admin Remark (Visible to Student)</label>
        <textarea rows={3} value={formData.adminRemark} onChange={e => setFormData({...formData, adminRemark: e.target.value})}
          className="block w-full rounded-lg border-gray-300 shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm border p-2.5"
          placeholder="Add a remark or explanation..."
        />
      </div>
      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={loading}>{loading ? 'Saving Changes...' : 'Save All Changes'}</Button>
      </div>
    </Card>
  );
};

// Admin Dashboard
const AdminDashboard = () => {
 const { complaints, users } = useContext(AppContext);
  
  const stats = {
    total: complaints.length,
    pending: complaints.filter(c => c.status === 'Pending').length,
    inProgress: complaints.filter(c => c.status === 'In Progress').length,
    resolved: complaints.filter(c => c.status === 'Resolved').length,
    urgent: complaints.filter(c => c.priority === 'Urgent').length,
    students: users.filter(u => u.role === 'student').length
  };

  // Calculate distributions for simple visualization
  const getPercentage = (count) => stats.total === 0 ? 0 : Math.round((count / stats.total) * 100);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
      
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <Card className="p-4 bg-gray-50 text-center"><p className="text-sm text-gray-500">Total</p><p className="text-2xl font-bold">{stats.total}</p></Card>
        <Card className="p-4 bg-yellow-50 text-center"><p className="text-sm text-yellow-600">Pending</p><p className="text-2xl font-bold text-yellow-700">{stats.pending}</p></Card>
        <Card className="p-4 bg-blue-50 text-center"><p className="text-sm text-blue-600">In Progress</p><p className="text-2xl font-bold text-blue-700">{stats.inProgress}</p></Card>
        <Card className="p-4 bg-green-50 text-center"><p className="text-sm text-green-600">Resolved</p><p className="text-2xl font-bold text-green-700">{stats.resolved}</p></Card>
        <Card className="p-4 bg-red-50 text-center"><p className="text-sm text-red-600">Urgent</p><p className="text-2xl font-bold text-red-700">{stats.urgent}</p></Card>
        <Card className="p-4 bg-indigo-50 text-center"><p className="text-sm text-indigo-600">Students</p><p className="text-2xl font-bold text-indigo-700">{stats.students}</p></Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Status Distribution</h3>
          <div className="space-y-4">
             {['Pending', 'In Progress', 'Resolved', 'Rejected'].map(status => {
               const count = complaints.filter(c => c.status === status).length;
               const pct = getPercentage(count);
               const colors = { 'Pending':'bg-yellow-400', 'In Progress':'bg-blue-400', 'Resolved':'bg-green-400', 'Rejected':'bg-red-400' };
               return (
                 <div key={status}>
                   <div className="flex justify-between text-sm mb-1"><span className="text-gray-600">{status}</span><span className="font-medium">{count} ({pct}%)</span></div>
                   <div className="w-full bg-gray-200 rounded-full h-2">
                     <div className={`${colors[status]} h-2 rounded-full`} style={{ width: `${pct}%` }}></div>
                   </div>
                 </div>
               )
             })}
          </div>
        </Card>
        <Card className="p-6">
           <h3 className="text-lg font-bold text-gray-900 mb-4">Latest Complaints</h3>
           <div className="space-y-3">
             {complaints.slice(0, 4).map(c => (
               <div key={c.id} className="flex justify-between items-center p-3 hover:bg-gray-50 rounded border border-gray-100">
                 <div>
                   <p className="text-sm font-medium text-gray-900 truncate max-w-[200px]">{c.title}</p>
                   <p className="text-xs text-gray-500">{c.id} &bull; {c.studentName}</p>
                 </div>
                 <StatusBadge status={c.status} />
               </div>
             ))}
           </div>
        </Card>
      </div>
    </div>
  );
};

// Admin All Complaints
const AdminAllComplaints = ({ setRoute }) => {
  const { complaints } = useContext(AppContext);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  
  const filtered = complaints.filter(c => {
    const matchesSearch = c.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          c.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          c.studentName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
    const matchesPriority = priorityFilter === 'All' || c.priority === priorityFilter;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Manage Complaints</h1>

      <Card className="p-4 grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="md:col-span-2 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input type="text" placeholder="Search ID, Title, or Student Name..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500 text-sm" />
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="border rounded-lg px-3 py-2 bg-white text-sm">
          <option value="All">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="In Progress">In Progress</option>
          <option value="Resolved">Resolved</option>
          <option value="Rejected">Rejected</option>
        </select>
        <select value={priorityFilter} onChange={e => setPriorityFilter(e.target.value)} className="border rounded-lg px-3 py-2 bg-white text-sm">
          <option value="All">All Priorities</option>
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
          <option value="Urgent">Urgent</option>
        </select>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID & Student</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Issue</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Priority</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Manage</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filtered.map(c => (
                <tr key={c.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-gray-900">{c.id}</div>
                    <div className="text-xs text-gray-500">{c.studentName}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900 truncate max-w-[200px] font-medium">{c.title}</div>
                    <div className="text-xs text-gray-500">{c.category}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap"><PriorityBadge priority={c.priority} /></td>
                  <td className="px-6 py-4 whitespace-nowrap"><StatusBadge status={c.status} /></td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(c.createdAt).toLocaleDateString()}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                     <Button variant="outline" className="px-3 py-1 text-xs" onClick={() => setRoute(`admin-complaint-detail-${c.id}`)}>Open</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

// Admin Student List
const AdminStudentList = () => {
  const { users } = useContext(AppContext);
  const students = users.filter(u => u.role === 'student');

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Registered Students</h1>
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Student ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Contact</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Course Info</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {students.map(s => (
                <tr key={s.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{s.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{s.studentId}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div>{s.email}</div>
                    <div className="text-xs">{s.phone}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div>{s.department}</div>
                    <div className="text-xs">{s.course} - {s.semester} Sem</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

// ================= API BASE URL =================
const API_BASE = "https://campus-care-nyfl.onrender.com";


// ================= ADMIN REPORTS & ANALYTICS =================
const AdminReports = () => {
  const { complaints } = useContext(AppContext);

  const total = complaints.length;
  const pending = complaints.filter(c => c.status === "Pending").length;
  const progress = complaints.filter(c => c.status === "In Progress").length;
  const resolved = complaints.filter(c => c.status === "Resolved").length;
  const rejected = complaints.filter(c => c.status === "Rejected").length;

  const percentage = value =>
    total ? Math.round((value / total) * 100) : 0;

  const stats = [
    { label: "Total Complaints", value: total, color: "text-indigo-600" },
    { label: "Pending", value: pending, color: "text-yellow-600" },
    { label: "In Progress", value: progress, color: "text-blue-600" },
    { label: "Resolved", value: resolved, color: "text-green-600" },
    { label: "Rejected", value: rejected, color: "text-red-600" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Reports & Analytics</h1>
        <p className="text-gray-500 mt-1">
          Campus complaint performance overview
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {stats.map(item => (
          <Card key={item.label} className="p-5">
            <p className="text-sm text-gray-500">{item.label}</p>
            <p className={`text-3xl font-bold mt-2 ${item.color}`}>
              {item.value}
            </p>
          </Card>
        ))}
      </div>

      <Card className="p-6">
        <h2 className="text-lg font-bold mb-5">
          Complaint Status Distribution
        </h2>

        {stats.slice(1).map(item => (
          <div key={item.label} className="mb-5">
            <div className="flex justify-between text-sm mb-2">
              <span>{item.label}</span>
              <span>{item.value} ({percentage(item.value)}%)</span>
            </div>

            <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-indigo-500 rounded-full"
                style={{ width: `${percentage(item.value)}%` }}
              />
            </div>
          </div>
        ))}
      </Card>

      <Card className="p-6">
        <h2 className="text-lg font-bold mb-3">Report Summary</h2>
        <p className="text-gray-600">
          {resolved} out of {total} complaints have been resolved.
          Resolution rate: {percentage(resolved)}%.
        </p>

        <Button className="mt-5" onClick={() => window.print()}>
          Print Report
        </Button>
      </Card>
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

  const loadAnnouncements = async () => {
    try {
      const response = await fetch(`${API_BASE}/api/announcements`);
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

  const handleCreate = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE}/api/announcements`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, message, audience }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to publish announcement");
      }

      setItems(prev => [result.announcement, ...prev]);
      setTitle("");
      setMessage("");
      setAudience("All");

      showToast("Announcement published successfully");
    } catch (error) {
      showToast(error.message, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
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
      showToast("Announcement deleted");
    } catch (error) {
      showToast(error.message, "error");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Announcements</h1>
        <p className="text-gray-500 mt-1">
          Publish important campus updates
        </p>
      </div>

      <Card className="p-6">
        <h2 className="text-lg font-bold mb-4">Create Announcement</h2>

        <form onSubmit={handleCreate} className="space-y-3">
          <Input
            label="Announcement Title"
            required
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Enter announcement title"
          />

          <div>
            <label className="block text-sm font-medium mb-1">
              Announcement Message
            </label>
            <textarea
              required
              value={message}
              onChange={e => setMessage(e.target.value)}
              placeholder="Write announcement..."
              className="w-full border rounded-lg p-3"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Audience
            </label>
            <select
              value={audience}
              onChange={e => setAudience(e.target.value)}
            >
              <option value="All">Everyone</option>
              <option value="Students">Students</option>
              <option value="Staff">Staff</option>
            </select>
          </div>

          <Button type="submit" disabled={loading}>
            {loading ? "Publishing..." : "Publish Announcement"}
          </Button>
        </form>
      </Card>

      <div className="space-y-4">
        <h2 className="text-lg font-bold">
          Published Announcements ({items.length})
        </h2>

        {items.map(item => (
          <Card key={item._id} className="p-5">
            <div className="flex justify-between gap-4">
              <div>
                <h3 className="font-bold text-lg">{item.title}</h3>
                <p className="text-gray-600 mt-2 whitespace-pre-wrap">
                  {item.message}
                </p>
                <p className="text-xs text-gray-400 mt-3">
                  {item.audience} ·{" "}
                  {new Date(item.createdAt).toLocaleString()}
                </p>
              </div>

              <Button
                variant="danger"
                onClick={() => handleDelete(item._id)}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </Card>
        ))}

        {items.length === 0 && (
          <Card className="p-8 text-center text-gray-500">
            No announcements yet.
          </Card>
        )}
      </div>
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

  const addStaff = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(`${API_BASE}/api/staff`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: staffName,
          email: staffEmail,
          phone: staffPhone,
          department: staffDepartment,
          designation
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to add staff");
      }

      setStaff(prev => [result.staff, ...prev]);

      setStaffName("");
      setStaffEmail("");
      setStaffPhone("");
      setStaffDepartment("");
      setDesignation("Staff");

      showToast("Staff member added successfully");
    } catch (error) {
      showToast(error.message, "error");
    }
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
              placeholder="Enter department name"
            />

            <Input
              label="Description"
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Department description"
            />

            <Button type="submit">Add Department</Button>
          </form>
        </Card>

        <Card className="p-6">
          <h2 className="font-bold text-lg mb-4">Add Staff Member</h2>

          <form onSubmit={addStaff}>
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

            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">
                Department
              </label>

              <select
                required
                value={staffDepartment}
                onChange={e => setStaffDepartment(e.target.value)}
              >
                <option value="">Select Department</option>

                {departments.map(dept => (
                  <option key={dept._id} value={dept.name}>
                    {dept.name}
                  </option>
                ))}
              </select>
            </div>

            <Input
              label="Designation"
              value={designation}
              onChange={e => setDesignation(e.target.value)}
            />

            <Button type="submit">Add Staff Member</Button>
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

        {departments.length === 0 && (
          <p className="text-gray-500">No departments added.</p>
        )}
      </Card>

      <Card className="p-6">
        <h2 className="font-bold text-lg mb-4">
          Staff Members ({staff.length})
        </h2>

        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr>
                <th className="text-left p-3">Name</th>
                <th className="text-left p-3">Email</th>
                <th className="text-left p-3">Department</th>
                <th className="text-left p-3">Designation</th>
                <th className="text-left p-3">Action</th>
              </tr>
            </thead>

            <tbody>
              {staff.map(person => (
                <tr key={person._id}>
                  <td className="p-3">{person.name}</td>
                  <td className="p-3">{person.email}</td>
                  <td className="p-3">{person.department}</td>
                  <td className="p-3">{person.designation}</td>
                  <td className="p-3">
                    <Button
                      variant="danger"
                      onClick={() => deleteItem("staff", person._id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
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
          </>
        )}
        
        {/* Admin Routes */}
{currentUser.role === 'admin' && (
  <>
    {route === 'admin-dashboard' && <AdminDashboard />}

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

    {route === 'admin-students' && <AdminStudentList />}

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