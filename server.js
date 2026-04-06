// Start server
// Import required modules
const express = require("express"); // used to create server
const path = require("path");       // used to handle file paths
const fs = require("fs");           // used to read/write files

// Create express app
const app = express();

// Set port number
const PORT = 3000;

// Path for data.json file (this stores all assignments)
const DATA_FILE = path.join(__dirname, "data.json");

// Middleware to read JSON data from requests
app.use(express.json());

// Middleware to serve frontend files (HTML, CSS, JS)
app.use(express.static(path.join(__dirname, "public")));

// Function to read assignments from data.json
function readAssignments() {
  try {
    // If file does not exist, create empty array file
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, "[]", "utf8");
    }

    // Read file content
    const data = fs.readFileSync(DATA_FILE, "utf8").trim();

    // Convert JSON string to JavaScript array
    return data ? JSON.parse(data) : [];
  } catch (error) {
    // If error happens, print it and return empty array
    console.error("Error reading data.json:", error);
    return [];
  }
}

// Function to save assignments into data.json
function saveAssignments(assignments) {
  try {
    // Convert array to JSON and save into file
    fs.writeFileSync(DATA_FILE, JSON.stringify(assignments, null, 2), "utf8");
  } catch (error) {
    console.error("Error saving data.json:", error);
  }
}

// GET request → send all assignments to frontend
app.get("/api/assignments", (req, res) => {
  res.json(readAssignments());
});

// POST request → add new assignment
app.post("/api/assignments", (req, res) => {

  // Get current assignments
  const assignments = readAssignments();

  // Get data sent from frontend
  const { course, title, dueDate, priority } = req.body;

  // Create new assignment object
  const newAssignment = {
    id: Date.now(),      // unique id using current time
    course,
    title,
    dueDate,
    priority,
    status: "Pending"    // default status
  };

  // Add new assignment to list
  assignments.push(newAssignment);

  // Save updated list to file
  saveAssignments(assignments);

  // Send response back to frontend
  res.json(newAssignment);
});

// DELETE request → remove assignment
app.delete("/api/assignments/:id", (req, res) => {

  // Get current assignments
  const assignments = readAssignments();

  // Get id from URL
  const id = Number(req.params.id);

  // Filter out the assignment to delete
  const updatedAssignments = assignments.filter((a) => a.id !== id);

  // Save updated list
  saveAssignments(updatedAssignments);

  // Send success message
  res.json({ message: "Deleted successfully" });
});

// PUT request → update assignment (like mark complete)
app.put("/api/assignments/:id", (req, res) => {

  const assignments = readAssignments();

  // Get id from URL
  const id = Number(req.params.id);

  // Find index of assignment
  const index = assignments.findIndex((a) => a.id === id);

  // If not found, return error
  if (index === -1) {
    return res.status(404).json({ message: "Assignment not found" });
  }

  // Update assignment with new data
  assignments[index] = {
    ...assignments[index],
    ...req.body
  };

  // Save updated data
  saveAssignments(assignments);

  // Send updated assignment
  res.json(assignments[index]);
});

// Start server
// Application starts here and listens on port 3000
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});