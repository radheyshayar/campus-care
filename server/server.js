const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Complaint = require("./models/Complaint");
const Student = require("./models/Student");
const Announcement = require("./models/Announcement");
const Department = require("./models/Department");
const Staff = require("./models/Staff");

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((error) =>
    console.log("MongoDB connection error:", error.message)
  );

// Home route
app.get("/", (req, res) => {
  res.send("CampusCare Server Running");
});

// CREATE complaint
app.post("/api/complaints", async (req, res) => {
  try {
    const count = await Complaint.countDocuments();

    const complaint = await Complaint.create({
      ...req.body,
      id: `CC-${new Date().getFullYear()}-${String(count + 1).padStart(
        4,
        "0"
      )}`,
    });

    res.status(201).json({
      success: true,
      message: "Complaint submitted successfully",
      complaint,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// GET all complaints
app.get("/api/complaints", async (req, res) => {
  try {
    const complaints = await Complaint.find().sort({ createdAt: -1 });

    res.json({
      success: true,
      complaints,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// UPDATE complaint
app.put("/api/complaints/:id", async (req, res) => {
  try {
    const complaint = await Complaint.findOneAndUpdate(
      { id: req.params.id },
      {
        ...req.body,
        ...(req.body.status === "Resolved"
          ? { resolvedAt: new Date() }
          : {}),
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found",
      });
    }

    res.json({
      success: true,
      message: "Complaint updated successfully",
      complaint,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// DELETE complaint
app.delete("/api/complaints/:id", async (req, res) => {
  try {
    const complaint = await Complaint.findOneAndDelete({
      id: req.params.id,
    });

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found",
      });
    }

    res.json({
      success: true,
      message: "Complaint deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});
// ================= AUTH APIs =================

// STUDENT LOGIN
app.post("/api/auth/student-login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const student = await Student.findOne({ email });

    if (!student || student.password !== password) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    if (!student.isActive) {
      return res.status(403).json({
        success: false,
        message: "Student account is inactive",
      });
    }

    res.json({
      success: true,
      message: "Login successful",
      student,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// STUDENT REGISTER
app.post("/api/auth/student-register", async (req, res) => {
  try {
    const student = await Student.create(req.body);

    res.status(201).json({
      success: true,
      message: "Registration successful",
      student,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});
// ================= STUDENT APIs =================

// GET all students
app.get("/api/students", async (req, res) => {
  try {
    const students = await Student.find().sort({ createdAt: -1 });

    res.json({
      success: true,
      students,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// CREATE student
app.post("/api/students", async (req, res) => {
  try {
    const student = await Student.create(req.body);

    res.status(201).json({
      success: true,
      message: "Student created successfully",
      student,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// UPDATE student
app.put("/api/students/:id", async (req, res) => {
  try {
    const student = await Student.findOneAndUpdate(
      { id: req.params.id },
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    res.json({
      success: true,
      message: "Student updated successfully",
      student,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// DELETE student
app.delete("/api/students/:id", async (req, res) => {
  try {
    const student = await Student.findOneAndDelete({
      id: req.params.id,
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    res.json({
      success: true,
      message: "Student deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});
// ================= ANNOUNCEMENT APIs =================

// GET announcements
app.get("/api/announcements", async (req, res) => {
  try {
    const announcements = await Announcement.find().sort({ createdAt: -1 });
    res.json({ success: true, announcements });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// CREATE announcement
app.post("/api/announcements", async (req, res) => {
  try {
    const announcement = await Announcement.create(req.body);
    res.status(201).json({ success: true, announcement });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// UPDATE announcement
app.put("/api/announcements/:id", async (req, res) => {
  try {
    const announcement = await Announcement.findByIdAndUpdate(
      req.params.id,
      {
        title: req.body.title,
        message: req.body.message,
        audience: req.body.audience
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!announcement) {
      return res.status(404).json({
        success: false,
        message: "Announcement not found"
      });
    }

    res.json({
      success: true,
      announcement
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});


// DELETE announcement
app.delete("/api/announcements/:id", async (req, res) => {
  try {
    const announcement = await Announcement.findByIdAndDelete(req.params.id);
    if (!announcement) {
      return res.status(404).json({ success: false, message: "Announcement not found" });
    }
    res.json({ success: true, message: "Announcement deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ================= DEPARTMENT APIs =================

// ================= DEPARTMENT APIs =================

// GET departments
app.get("/api/departments", async (req, res) => {
  try {
    const departments = await Department.find().sort({ name: 1 });
    res.json({ success: true, departments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// CREATE department
app.post("/api/departments", async (req, res) => {
  try {
    const department = await Department.create(req.body);
    res.status(201).json({ success: true, department });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// DELETE department
app.delete("/api/departments/:id", async (req, res) => {
  try {
    const department = await Department.findByIdAndDelete(req.params.id);

    if (!department) {
      return res.status(404).json({
        success: false,
        message: "Department not found"
      });
    }

    res.json({ success: true, message: "Department deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ================= STAFF APIs =================

// GET staff
app.get("/api/staff", async (req, res) => {
  try {
    const staff = await Staff.find({ isActive: true }).sort({ name: 1 });
    res.json({ success: true, staff });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// CREATE staff
app.post("/api/staff", async (req, res) => {
  try {
    const staff = await Staff.create({
      name: req.body.name,
      email: req.body.email,
      phone: req.body.phone || "",
      department: req.body.department,
      designation: req.body.designation || "Staff",
      photoUrl: req.body.photoUrl || "",
      isActive: true
    });

    res.status(201).json({ success: true, staff });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// UPDATE staff
app.put("/api/staff/:id", async (req, res) => {
  try {
    const staff = await Staff.findByIdAndUpdate(
      req.params.id,
      {
        name: req.body.name,
        email: req.body.email,
        phone: req.body.phone || "",
        department: req.body.department,
        designation: req.body.designation || "Staff",
        photoUrl: req.body.photoUrl || ""
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: "Staff not found"
      });
    }

    res.json({ success: true, staff });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// DELETE staff
app.delete("/api/staff/:id", async (req, res) => {
  try {
    const staff = await Staff.findByIdAndDelete(req.params.id);

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: "Staff not found"
      });
    }

    res.json({ success: true, message: "Staff deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Start server
app.listen(process.env.PORT || 5000, () => {
  console.log(`Server running on port ${process.env.PORT || 5000}`);
});