// Load assignments from backend
// Get the form and list elements from HTML
const form = document.getElementById("form");
const list = document.getElementById("list");

// This function loads all assignments from backend and shows them on screen
async function load() {

  // Get data from backend API
  const res = await fetch("/api/assignments");

  // Convert response to JSON
  const data = await res.json();

  // Clear previous list before showing new data
  list.innerHTML = "";

  // If no assignments exist, show message
  if (data.length === 0) {
    list.innerHTML = `<p class="empty-message">No assignments added yet.</p>`;
    return;
  }

  // Loop through each assignment
  data.forEach((a) => {

    // Create a new div (card) for each assignment
    const div = document.createElement("div");
    div.className = "card";

    // Set class based on status (completed or pending)
    const statusClass = a.status === "Completed" ? "completed" : "pending";

    // Set class based on priority
    let priorityClass = "";
    if (a.priority === "High") {
      priorityClass = "priority-high";
    } else if (a.priority === "Medium") {
      priorityClass = "priority-medium";
    } else {
      priorityClass = "priority-low";
    }

    // Add HTML content inside the card
    div.innerHTML = `
      <h3>${a.title}</h3>
      <p><strong>Course:</strong> ${a.course}</p>
      <p><strong>Due Date:</strong> ${a.dueDate}</p>
      <p><strong>Priority:</strong> <span class="${priorityClass}">${a.priority}</span></p>
      <p><strong>Status:</strong> <span class="status ${statusClass}">${a.status}</span></p>

      <div class="btn-group">
        <!-- Button to mark assignment as complete -->
        <button class="complete-btn" onclick="completeAssignment(${a.id})">Complete</button>

        <!-- Button to delete assignment -->
        <button class="delete-btn" onclick="deleteAssignment(${a.id})">Delete</button>
      </div>
    `;

    // Add this card to the list on page
    list.appendChild(div);
  });
}

// When user submits the form (clicks Add button)
form.addEventListener("submit", async (e) => {

  // Prevent page reload
  e.preventDefault();

  // Create assignment object using input values
  const assignment = {
    course: document.getElementById("course").value,
    title: document.getElementById("title").value,
    dueDate: document.getElementById("dueDate").value,
    priority: document.getElementById("priority").value
  };

  // Send data to backend using POST request
  const res = await fetch("/api/assignments", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(assignment)
  });

  // If something goes wrong, show error
  if (!res.ok) {
    alert("Failed to add assignment");
    return;
  }

  // Clear form after adding
  form.reset();

  // Reload assignments list
  load();
});

// Function to delete assignment
async function deleteAssignment(id) {

  // Send DELETE request to backend
  const res = await fetch(`/api/assignments/${id}`, {
    method: "DELETE"
  });

  // Show error if delete fails
  if (!res.ok) {
    alert("Failed to delete assignment");
    return;
  }

  // Reload list after delete
  load();
}

// Function to mark assignment as completed
async function completeAssignment(id) {

  // Send PUT request to update status
  const res = await fetch(`/api/assignments/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status: "Completed" })
  });

  // Show error if update fails
  if (!res.ok) {
    alert("Failed to mark complete");
    return;
  }

  // Reload list after update
  load();
}

// Load assignments when page first opens
load();