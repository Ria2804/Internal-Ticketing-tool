// app.js - Main Application Controller, Router, and UI Logic

// State variables
let currentView = "dashboard";
let currentUserRole = "employee"; // employee or agent
let selectedTicketId = null;
let currentAgentName = ""; // set dynamically
let currentEmployeeName = ""; // set dynamically

// UI Element references
const views = {
  dashboard: document.getElementById("page-dashboard"),
  "raise-ticket": document.getElementById("page-raise-ticket"),
  "ticket-queue": document.getElementById("page-ticket-queue")
};

const navLinks = {
  dashboard: document.getElementById("nav-dashboard"),
  "raise-ticket": document.getElementById("nav-raise-ticket"),
  "ticket-queue": document.getElementById("nav-ticket-queue")
};

// Initialize App
document.addEventListener("DOMContentLoaded", () => {
  // Initialize dynamic names from DB
  const users = window.DB.getUsers();
  currentEmployeeName = users.employees[0] || "Alice Vance";
  currentAgentName = Object.values(users.agents)[0] || "Jane Doe";

  // Update simulator selector options and sidebar values
  const roleLabel = document.getElementById("sim-role-label");
  if (roleLabel) {
    roleLabel.innerHTML = `<div class="pulse-dot"></div>Employee (${currentEmployeeName})`;
  }
  
  // Set default select value for agent selector in developer panel
  const agentSelect = document.getElementById("agent-name-select");
  if (agentSelect) {
    agentSelect.innerHTML = Object.values(users.agents).map(name => 
      `<option value="${name}">${name}</option>`
    ).join("");
    agentSelect.value = currentAgentName;
  }

  setupNavigation();
  setupRoleSwitcher();
  setupTicketForm();
  setupQueueControls();
  setupModalControls();
  setupDemoPanel();
  
  // Load default view
  switchView("dashboard");
});

// Toast System
function showToast(message, type = "info") {
  const container = document.getElementById("toast-container");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <span>${message}</span>
    <button class="toast-close">&times;</button>
  `;

  container.appendChild(toast);

  // Close button event
  toast.querySelector(".toast-close").addEventListener("click", () => {
    toast.remove();
  });

  // Auto remove
  setTimeout(() => {
    toast.style.animation = "toastSlideIn 0.3s reverse forwards";
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// Navigation & Routing
function setupNavigation() {
  Object.keys(navLinks).forEach(viewKey => {
    const link = navLinks[viewKey];
    if (link) {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        switchView(viewKey);
      });
    }
  });
}

function switchView(viewName) {
  currentView = viewName;
  
  // Toggle navigation links active state
  Object.keys(navLinks).forEach(key => {
    if (navLinks[key]) {
      if (key === viewName) {
        navLinks[key].classList.add("active");
      } else {
        navLinks[key].classList.remove("active");
      }
    }
  });

  // Toggle page view display
  Object.keys(views).forEach(key => {
    if (views[key]) {
      if (key === viewName) {
        views[key].classList.add("active");
      } else {
        views[key].classList.remove("active");
      }
    }
  });

  // Refresh data on view change
  if (viewName === "dashboard") {
    document.getElementById("topbar-title").innerText = "Dashboard & Analytics";
    setTimeout(() => {
      window.Analytics.refreshAnalytics();
    }, 50);
  } else if (viewName === "raise-ticket") {
    document.getElementById("topbar-title").innerText = "Raise Support Ticket";
    resetTicketForm();
  } else if (viewName === "ticket-queue") {
    document.getElementById("topbar-title").innerText = "Internal Support Queue";
    renderQueue();
  }
}

// Role Simulation Switcher
function setupRoleSwitcher() {
  const employeeBtn = document.getElementById("role-employee-btn");
  const agentBtn = document.getElementById("role-agent-btn");
  const sidebarNavQueue = document.getElementById("nav-ticket-queue");
  const sidebarNavRaise = document.getElementById("nav-raise-ticket");
  const roleLabel = document.getElementById("sim-role-label");
  const agentSelect = document.getElementById("agent-name-select");

  employeeBtn.addEventListener("click", () => {
    currentUserRole = "employee";
    employeeBtn.classList.add("active");
    agentBtn.classList.remove("active");
    
    // Adjust sidebar options for employee
    if (sidebarNavQueue) sidebarNavQueue.style.display = "block"; // allow employees to track
    if (sidebarNavRaise) sidebarNavRaise.style.display = "block";
    
    roleLabel.innerHTML = `<div class="pulse-dot"></div>Employee (${currentEmployeeName})`;
    showToast("Switched to Employee mode", "info");
    
    // If in ticket-queue, re-render to only show employee's tickets
    if (currentView === "ticket-queue") {
      renderQueue();
    }
  });

  agentBtn.addEventListener("click", () => {
    currentUserRole = "agent";
    agentBtn.classList.add("active");
    employeeBtn.classList.remove("active");
    
    // Adjust sidebar options for Agent (no need to hide Raise Ticket, but default is queue)
    if (sidebarNavQueue) sidebarNavQueue.style.display = "block";
    roleLabel.innerHTML = `<div class="pulse-dot"></div>Support Agent (${currentAgentName})`;
    showToast(`Switched to Support Agent mode`, "info");
    
    if (currentView === "ticket-queue") {
      renderQueue();
    }
  });

  if (agentSelect) {
    agentSelect.addEventListener("change", (e) => {
      currentAgentName = e.target.value;
      if (currentUserRole === "agent") {
        roleLabel.innerText = `Support Agent (${currentAgentName})`;
        showToast(`Active Agent: ${currentAgentName}`, "info");
        if (currentView === "ticket-queue") renderQueue();
      }
    });
  }
}

// Raise Ticket Page Controls & AI Realtime Copilot
function setupTicketForm() {
  const titleInput = document.getElementById("ticket-title");
  const descInput = document.getElementById("ticket-desc");
  const categorySelect = document.getElementById("ticket-category");
  const urgencySelect = document.getElementById("ticket-urgency");
  const form = document.getElementById("raise-ticket-form");
  
  const aiBadge = document.getElementById("ticket-ai-badge");
  const copilotStatus = document.getElementById("copilot-status-box");
  const similarContainer = document.getElementById("similar-tickets-list");

  let isAutoCategorized = false;

  const handleInput = () => {
    const title = titleInput.value.trim();
    const desc = descInput.value.trim();

    if (desc.length < 5) {
      copilotStatus.innerHTML = `<span style="color: var(--text-muted);">Describe your issue to activate the AI Copilot.</span>`;
      similarContainer.innerHTML = "";
      aiBadge.classList.remove("visible");
      isAutoCategorized = false;
      return;
    }

    // 1. Run AI Auto Categorization
    const suggestedCategory = window.AI.autoCategorize(title, desc);
    if (suggestedCategory) {
      categorySelect.value = suggestedCategory;
      aiBadge.classList.add("visible");
      aiBadge.innerHTML = `✨ AI Categorized: ${suggestedCategory}`;
      isAutoCategorized = true;
    } else {
      aiBadge.classList.remove("visible");
      isAutoCategorized = false;
    }

    // 2. Query Similar Tickets
    const matches = window.AI.findSimilarTickets(title, desc);
    if (matches.length > 0) {
      copilotStatus.innerHTML = `🤖 <strong>AI Copilot:</strong> Found ${matches.length} matching resolved ticket(s). Do these answer your question?`;
      similarContainer.innerHTML = matches.map(match => `
        <div class="similar-ticket-card">
          <div class="similar-ticket-title">
            <span>${match.title}</span>
            <span class="similar-ticket-match">${Math.round(match.score * 100)}% match</span>
          </div>
          <div style="font-size: 11px; color: var(--text-secondary); margin-top: 4px;">
            ${match.description.substring(0, 80)}...
          </div>
          <div class="similar-ticket-notes">
            <strong>Resolution:</strong> ${match.resolutionNotes}
          </div>
          <button class="deflect-btn" data-id="${match.id}">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>
            This resolves my issue (Cancel Ticket)
          </button>
        </div>
      `).join("");

      // Bind Deflect Button clicks
      similarContainer.querySelectorAll(".deflect-btn").forEach(btn => {
        btn.addEventListener("click", (e) => {
          e.preventDefault();
          const targetId = btn.getAttribute("data-id");
          handleDeflection(targetId);
        });
      });
    } else {
      copilotStatus.innerHTML = `<span style="color: var(--success);">🤖 AI Copilot active. Your issue description appears unique.</span>`;
      similarContainer.innerHTML = `<p style="font-size: 12px; color: var(--text-secondary); text-align: center; margin-top: 20px;">No similar resolved tickets found.</p>`;
    }
  };

  // Debounced listeners for description typing
  let timeout = null;
  descInput.addEventListener("input", () => {
    clearTimeout(timeout);
    timeout = setTimeout(handleInput, 300);
  });
  titleInput.addEventListener("input", () => {
    clearTimeout(timeout);
    timeout = setTimeout(handleInput, 300);
  });

  // Form Submit Handler
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    
    const title = titleInput.value.trim();
    const desc = descInput.value.trim();
    const category = categorySelect.value;
    const urgency = urgencySelect.value;

    if (!title || !desc) {
      showToast("Please fill out all fields", "danger");
      return;
    }

    // Build New Ticket
    const ticketId = `TICK-${Math.floor(1000 + Math.random() * 9000)}`;
    const newTicket = {
      id: ticketId,
      title,
      description: desc,
      category,
      urgency,
      status: "Open",
      creator: currentUserRole === "employee" ? currentEmployeeName : (window.DB.getUsers().employees[1] || "Bob Miller"),
      assignee: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      resolvedAt: null,
      resolutionNotes: null,
      replies: [
        {
          sender: currentUserRole === "employee" ? currentEmployeeName : (window.DB.getUsers().employees[1] || "Bob Miller"),
          role: "employee",
          message: desc,
          timestamp: new Date().toISOString()
        }
      ],
      history: [
        {
          action: "Ticket created",
          actor: currentUserRole === "employee" ? currentEmployeeName : (window.DB.getUsers().employees[1] || "Bob Miller"),
          timestamp: new Date().toISOString()
        }
      ],
      aiMetrics: {
        autoCategorized: isAutoCategorized,
        deflected: false,
        usedDraftResponse: false
      }
    };

    if (isAutoCategorized) {
      newTicket.history.push({
        action: `AI Auto-Categorized to ${category}`,
        actor: "AI System",
        timestamp: new Date().toISOString()
      });
    }

    window.DB.addTicket(newTicket);
    showToast(`Ticket ${ticketId} raised successfully!`, "success");
    
    // Redirect to queue to track
    switchView("ticket-queue");
  });
}

function handleDeflection(solvedTicketId) {
  window.DB.incrementDeflections();
  showToast("AI Deflection Success! The issue was resolved instantly without creating a duplicate ticket.", "success");
  
  // Reset form and redirect to dashboard
  resetTicketForm();
  switchView("dashboard");
}

function resetTicketForm() {
  document.getElementById("ticket-title").value = "";
  document.getElementById("ticket-desc").value = "";
  document.getElementById("ticket-category").value = "IT";
  document.getElementById("ticket-urgency").value = "Medium";
  document.getElementById("ticket-ai-badge").classList.remove("visible");
  document.getElementById("copilot-status-box").innerHTML = `<span style="color: var(--text-muted);">Describe your issue to activate the AI Copilot.</span>`;
  document.getElementById("similar-tickets-list").innerHTML = "";
}

// Ticket Queue Filters & Lists & Kanban
function setupQueueControls() {
  const searchInput = document.getElementById("queue-search");
  const filterCat = document.getElementById("filter-category");
  const filterUrgency = document.getElementById("filter-urgency");
  
  const listToggle = document.getElementById("toggle-list-btn");
  const kanbanToggle = document.getElementById("toggle-kanban-btn");
  
  const listView = document.getElementById("queue-list-view");
  const kanbanView = document.getElementById("queue-kanban-view");

  let activeLayout = "list"; // list or kanban

  const refreshLayout = () => {
    if (activeLayout === "list") {
      listView.style.display = "block";
      kanbanView.style.display = "none";
      listToggle.classList.add("active");
      kanbanToggle.classList.remove("active");
    } else {
      listView.style.display = "none";
      kanbanView.style.display = "block";
      kanbanToggle.classList.add("active");
      listToggle.classList.remove("active");
    }
    renderQueue();
  };

  listToggle.addEventListener("click", () => {
    activeLayout = "list";
    refreshLayout();
  });

  kanbanToggle.addEventListener("click", () => {
    activeLayout = "kanban";
    refreshLayout();
  });

  searchInput.addEventListener("input", renderQueue);
  filterCat.addEventListener("change", renderQueue);
  filterUrgency.addEventListener("change", renderQueue);
}

function renderQueue() {
  const tickets = window.DB.getTickets() || [];
  
  // Filter tickets by user role: Employees only see their own, Agents see all
  let filteredTickets = tickets;
  if (currentUserRole === "employee") {
    filteredTickets = tickets.filter(t => t.creator === currentEmployeeName);
  }

  // Filter by Search text
  const search = document.getElementById("queue-search").value.toLowerCase().trim();
  if (search) {
    filteredTickets = filteredTickets.filter(t => 
      t.id.toLowerCase().includes(search) ||
      t.title.toLowerCase().includes(search) ||
      t.description.toLowerCase().includes(search) ||
      t.creator.toLowerCase().includes(search)
    );
  }

  // Filter by Category
  const cat = document.getElementById("filter-category").value;
  if (cat !== "all") {
    filteredTickets = filteredTickets.filter(t => t.category === cat);
  }

  // Filter by Urgency
  const urgency = document.getElementById("filter-urgency").value;
  if (urgency !== "all") {
    filteredTickets = filteredTickets.filter(t => t.urgency === urgency);
  }

  // Render Layout
  const isListActive = document.getElementById("toggle-list-btn").classList.contains("active");
  if (isListActive) {
    renderListView(filteredTickets);
  } else {
    renderKanbanView(filteredTickets);
  }
}

function renderListView(tickets) {
  const tbody = document.getElementById("ticket-table-body");
  if (!tbody) return;

  if (tickets.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--text-secondary); padding: 40px 0;">No tickets found matching current criteria.</td></tr>`;
    return;
  }

  tbody.innerHTML = tickets.map(t => `
    <tr class="ticket-row" data-id="${t.id}">
      <td><span class="ticket-id-badge">${t.id}</span></td>
      <td style="font-weight: 600;">${t.title}</td>
      <td><span class="badge-tag badge-category">${t.category}</span></td>
      <td><span class="badge-tag badge-urgency ${t.urgency.toLowerCase()}">${t.urgency}</span></td>
      <td><span class="badge-tag badge-status ${t.status.toLowerCase().replace(" ", "-")}">${t.status}</span></td>
      <td>${t.creator}</td>
      <td style="color: var(--text-secondary); font-size: 12px;">${new Date(t.createdAt).toLocaleDateString()}</td>
    </tr>
  `).join("");

  // Bind Row Clicks to open Details Modal
  tbody.querySelectorAll(".ticket-row").forEach(row => {
    row.addEventListener("click", () => {
      const id = row.getAttribute("data-id");
      openTicketDetails(id);
    });
  });
}

function renderKanbanView(tickets) {
  const columns = {
    "Open": document.getElementById("kanban-list-open"),
    "In Progress": document.getElementById("kanban-list-inprogress"),
    "Resolved": document.getElementById("kanban-list-resolved"),
    "Closed": document.getElementById("kanban-list-closed")
  };

  // Clear columns
  Object.values(columns).forEach(col => {
    if (col) col.innerHTML = "";
  });

  // Group by status
  tickets.forEach(t => {
    const col = columns[t.status];
    if (!col) return;

    const card = document.createElement("div");
    card.className = "kanban-card";
    card.setAttribute("data-id", t.id);
    
    // Only support dragging for agents (employees shouldn't move statuses arbitarily)
    if (currentUserRole === "agent") {
      card.setAttribute("draggable", "true");
    }

    card.innerHTML = `
      <div class="kanban-card-header">
        <span class="ticket-id-badge" style="font-size: 11px;">${t.id}</span>
        <span class="badge-tag badge-urgency ${t.urgency.toLowerCase()}" style="font-size: 9px; padding: 2px 6px;">${t.urgency}</span>
      </div>
      <div class="kanban-card-title">${t.title}</div>
      <div class="kanban-card-footer">
        <span class="badge-tag badge-category" style="font-size: 9px; padding: 2px 6px;">${t.category}</span>
        <span>${t.creator}</span>
      </div>
    `;

    // Click opens details
    card.addEventListener("click", () => openTicketDetails(t.id));

    // Drag events
    if (currentUserRole === "agent") {
      card.addEventListener("dragstart", (e) => {
        e.dataTransfer.setData("text/plain", t.id);
        card.style.opacity = "0.5";
      });

      card.addEventListener("dragend", () => {
        card.style.opacity = "1";
      });
    }

    col.appendChild(card);
  });

  // Update counts
  document.getElementById("count-open").innerText = tickets.filter(t => t.status === "Open").length;
  document.getElementById("count-inprogress").innerText = tickets.filter(t => t.status === "In Progress").length;
  document.getElementById("count-resolved").innerText = tickets.filter(t => t.status === "Resolved").length;
  document.getElementById("count-closed").innerText = tickets.filter(t => t.status === "Closed").length;

  // Bind Column Dragover & Drop events (Only once)
  if (currentUserRole === "agent") {
    setupKanbanDragDrop();
  }
}

function setupKanbanDragDrop() {
  const lists = document.querySelectorAll(".kanban-card-list");
  
  lists.forEach(list => {
    const column = list.closest(".kanban-column");
    
    list.addEventListener("dragover", (e) => {
      e.preventDefault();
      column.classList.add("drag-over");
    });

    list.addEventListener("dragenter", (e) => {
      e.preventDefault();
    });

    list.addEventListener("dragleave", () => {
      column.classList.remove("drag-over");
    });

    list.addEventListener("drop", (e) => {
      e.preventDefault();
      column.classList.remove("drag-over");
      
      const ticketId = e.dataTransfer.getData("text/plain");
      const targetStatus = list.getAttribute("data-status");
      
      if (ticketId && targetStatus) {
        handleStatusTransition(ticketId, targetStatus);
      }
    });
  });
}

function handleStatusTransition(ticketId, newStatus) {
  const ticket = window.DB.getTicketById(ticketId);
  if (!ticket) return;

  if (ticket.status === newStatus) return;

  const oldStatus = ticket.status;
  ticket.status = newStatus;
  ticket.updatedAt = new Date().toISOString();
  
  const actor = currentUserRole === "agent" ? currentAgentName : currentEmployeeName;
  
  // Set resolution details if moving to Resolved
  if (newStatus === "Resolved") {
    ticket.resolvedAt = new Date().toISOString();
    ticket.resolutionNotes = ticket.resolutionNotes || `Status updated to Resolved by agent ${actor}.`;
    
    // Add system notification message
    ticket.replies.push({
      sender: "System",
      role: "system",
      message: `Ticket status resolved by agent ${actor}.`,
      timestamp: new Date().toISOString()
    });
  }

  ticket.history.push({
    action: `Status changed to ${newStatus}`,
    actor: actor,
    timestamp: new Date().toISOString()
  });

  window.DB.updateTicket(ticket);
  showToast(`Ticket ${ticketId} status updated: ${oldStatus} ➔ ${newStatus}`, "success");
  
  renderQueue();
}

// Ticket Details Modal Controls
function setupModalControls() {
  const overlay = document.getElementById("ticket-modal");
  const closeBtn = document.getElementById("close-modal-btn");
  const replyForm = document.getElementById("modal-reply-form");
  const replyInput = document.getElementById("modal-reply-input");
  
  // Agent specific controls
  const agentControls = document.getElementById("modal-agent-controls");
  const assigneeSelect = document.getElementById("modal-assignee-select");
  const statusSelect = document.getElementById("modal-status-select");
  const resNotesGroup = document.getElementById("modal-res-notes-group");
  const resNotesInput = document.getElementById("modal-res-notes-input");
  const saveBtn = document.getElementById("modal-save-changes-btn");
  
  // AI Draft controls
  const aiDraftContainer = document.getElementById("modal-ai-draft-card");
  const useDraftBtn = document.getElementById("modal-use-draft-btn");

  closeBtn.addEventListener("click", () => {
    overlay.classList.remove("active");
    selectedTicketId = null;
  });

  // Close modal clicking outside
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) {
      overlay.classList.remove("active");
      selectedTicketId = null;
    }
  });

  // Save changes button (Agent only)
  saveBtn.addEventListener("click", () => {
    if (!selectedTicketId) return;
    const ticket = window.DB.getTicketById(selectedTicketId);
    if (!ticket) return;

    const oldStatus = ticket.status;
    const newStatus = statusSelect.value;
    const newAssignee = assigneeSelect.value === "unassigned" ? null : assigneeSelect.value;
    const actor = currentAgentName;

    let hasChanges = false;

    // Check assignee change
    if (ticket.assignee !== newAssignee) {
      ticket.assignee = newAssignee;
      ticket.history.push({
        action: newAssignee ? `Assigned to ${newAssignee}` : "Ticket unassigned",
        actor: actor,
        timestamp: new Date().toISOString()
      });
      hasChanges = true;
    }

    // Check status change
    if (ticket.status !== newStatus) {
      ticket.status = newStatus;
      ticket.history.push({
        action: `Status changed to ${newStatus}`,
        actor: actor,
        timestamp: new Date().toISOString()
      });
      
      if (newStatus === "Resolved") {
        ticket.resolvedAt = new Date().toISOString();
        ticket.resolutionNotes = resNotesInput.value.trim() || "Resolved by agent.";
      }
      hasChanges = true;
    } else if (newStatus === "Resolved" && resNotesInput.value.trim() !== ticket.resolutionNotes) {
      // Resolution notes updated
      ticket.resolutionNotes = resNotesInput.value.trim();
      hasChanges = true;
    }

    if (hasChanges) {
      ticket.updatedAt = new Date().toISOString();
      window.DB.updateTicket(ticket);
      showToast(`Saved changes for ticket ${selectedTicketId}`, "success");
      renderQueue();
      openTicketDetails(selectedTicketId); // refresh modal view
    }
  });

  // Reply Form Submit
  replyForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!selectedTicketId) return;

    const message = replyInput.value.trim();
    if (!message) return;

    const ticket = window.DB.getTicketById(selectedTicketId);
    if (!ticket) return;

    const sender = currentUserRole === "agent" ? currentAgentName : currentEmployeeName;
    const role = currentUserRole === "agent" ? "agent" : "employee";

    // Append reply
    ticket.replies.push({
      sender,
      role,
      message,
      timestamp: new Date().toISOString()
    });

    // Check if agent used AI auto draft (did the message match the generated draft exactly or partially?)
    if (currentUserRole === "agent") {
      const generatedDraft = window.AI.generateDraftResponse(ticket);
      // Clean string helper to remove whitespaces for comparison
      const cleanStr = (s) => s.replace(/\s+/g, "").toLowerCase();
      if (cleanStr(message).includes(cleanStr(generatedDraft.substring(0, 50)))) {
        ticket.aiMetrics.usedDraftResponse = true;
      }
    }

    ticket.updatedAt = new Date().toISOString();
    ticket.history.push({
      action: `Reply added by ${sender}`,
      actor: sender,
      timestamp: new Date().toISOString()
    });

    window.DB.updateTicket(ticket);
    replyInput.value = "";
    showToast("Reply sent", "success");
    
    // Refresh modal
    openTicketDetails(selectedTicketId);
    renderQueue();
  });

  // Use AI Draft
  useDraftBtn.addEventListener("click", () => {
    if (!selectedTicketId) return;
    const ticket = window.DB.getTicketById(selectedTicketId);
    if (!ticket) return;

    const draft = window.AI.generateDraftResponse(ticket);
    replyInput.value = draft;
    showToast("Copied draft response to input", "info");
  });
}

function openTicketDetails(id) {
  selectedTicketId = id;
  const ticket = window.DB.getTicketById(id);
  if (!ticket) return;

  const modal = document.getElementById("ticket-modal");
  modal.classList.add("active");

  // Populate Meta Info
  document.getElementById("modal-title").innerText = ticket.title;
  document.getElementById("modal-id").innerText = ticket.id;
  
  // Status & Urgency Badges
  const statusBadge = document.getElementById("modal-status-badge");
  statusBadge.className = `badge-tag badge-status ${ticket.status.toLowerCase().replace(" ", "-")}`;
  statusBadge.innerText = ticket.status;

  const urgencyBadge = document.getElementById("modal-urgency-badge");
  urgencyBadge.className = `badge-tag badge-urgency ${ticket.urgency.toLowerCase()}`;
  urgencyBadge.innerText = ticket.urgency;

  document.getElementById("modal-desc-content").innerText = ticket.description;
  document.getElementById("modal-creator").innerText = ticket.creator;
  document.getElementById("modal-created-at").innerText = new Date(ticket.createdAt).toLocaleString();
  document.getElementById("modal-updated-at").innerText = new Date(ticket.updatedAt).toLocaleString();

  // Populate Assignee Select
  const assigneeSelect = document.getElementById("modal-assignee-select");
  const users = window.DB.getUsers();
  assigneeSelect.innerHTML = `<option value="unassigned">Unassigned</option>` + 
    Object.values(users.agents).map(name => `<option value="${name}">${name}</option>`).join("");
  assigneeSelect.value = ticket.assignee || "unassigned";

  // Populate Status Select
  const statusSelect = document.getElementById("modal-status-select");
  statusSelect.value = ticket.status;

  // Resolution Notes visibility
  const resNotesGroup = document.getElementById("modal-res-notes-group");
  const resNotesInput = document.getElementById("modal-res-notes-input");
  
  if (ticket.status === "Resolved" || ticket.status === "Closed") {
    resNotesGroup.style.display = "block";
    resNotesInput.value = ticket.resolutionNotes || "";
  } else {
    resNotesGroup.style.display = "none";
  }

  // Auto show resolution box if status changed to resolved dynamically
  statusSelect.onchange = (e) => {
    if (e.target.value === "Resolved") {
      resNotesGroup.style.display = "block";
      resNotesInput.value = ticket.resolutionNotes || "";
    } else {
      resNotesGroup.style.display = "none";
    }
  };

  // Render Timeline/History
  const timelineList = document.getElementById("modal-timeline-list");
  timelineList.innerHTML = ticket.history.map(h => `
    <div class="timeline-item">
      <div class="timeline-dot ${h.actor === "AI System" ? "ai" : "active"}"></div>
      <div class="timeline-action">${h.action}</div>
      <div class="timeline-actor-time">by ${h.actor} • ${new Date(h.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
    </div>
  `).join("");

  // Render Replies Thread
  const threadContainer = document.getElementById("modal-thread-messages");
  if (ticket.replies && ticket.replies.length > 0) {
    threadContainer.innerHTML = ticket.replies.map(r => {
      // Don't render description itself as reply if it is duplicated, or format system messages differently
      if (r.role === "system") {
        return `<div style="text-align: center; font-size: 11px; color: var(--text-secondary); margin: 6px 0; font-style: italic;">ℹ️ ${r.message}</div>`;
      }
      return `
        <div class="message-bubble ${r.role}">
          <div class="message-header">
            <span>${r.sender} (${r.role === "agent" ? "Support Agent" : "Employee"})</span>
            <span>${new Date(r.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
          </div>
          <div class="message-text">${r.message}</div>
        </div>
      `;
    }).join("");
  } else {
    threadContainer.innerHTML = `<p style="font-size: 12px; color: var(--text-secondary); text-align: center; margin: 20px 0;">No reply history available.</p>`;
  }

  // Scroll replies thread to bottom
  threadContainer.scrollTop = threadContainer.scrollHeight;

  // Agent Specific Views toggle
  const agentControls = document.getElementById("modal-agent-controls");
  const aiDraftCard = document.getElementById("modal-ai-draft-card");

  if (currentUserRole === "agent") {
    agentControls.style.display = "block";
    
    // Renders AI draft response
    aiDraftCard.style.display = "block";
    const draftText = window.AI.generateDraftResponse(ticket);
    document.getElementById("modal-ai-draft-text").innerText = draftText;
  } else {
    // Hide controls and drafts for standard employee
    agentControls.style.display = "none";
    aiDraftCard.style.display = "none";
  }
}

// Developer Demo Settings Pane Controls
function setupDemoPanel() {
  const panel = document.getElementById("demo-panel");
  const gearBtn = document.getElementById("demo-panel-toggle-btn");
  const closeBtn = document.getElementById("demo-panel-close-btn");
  
  const resetBtn = document.getElementById("demo-reset-btn");
  const triggerCriticalBtn = document.getElementById("demo-trigger-ticket-btn");
  const forceDeflectBtn = document.getElementById("demo-force-deflect-btn");

  // Toggle Panel
  gearBtn.addEventListener("click", () => panel.classList.toggle("active"));
  closeBtn.addEventListener("click", () => panel.classList.remove("active"));

  // Reset database
  resetBtn.addEventListener("click", () => {
    if (confirm("Are you sure you want to reset the database? This restores seed tickets and clears logs.")) {
      window.DB.resetDatabase();
      showToast("Database reset successfully!", "success");
      
      // Refresh current page
      if (currentView === "dashboard") window.Analytics.refreshAnalytics();
      if (currentView === "ticket-queue") renderQueue();
      panel.classList.remove("active");
    }
  });

  // Force AI Deflection
  forceDeflectBtn.addEventListener("click", () => {
    const newCount = window.DB.incrementDeflections();
    showToast(`Injected AI Deflection. Current count: ${newCount}`, "success");
    if (currentView === "dashboard") window.Analytics.refreshAnalytics();
  });

  // Inject critical ticket simulation
  triggerCriticalBtn.addEventListener("click", () => {
    const criticalTicket = {
      id: `TICK-8899`,
      title: "CRITICAL SYSTEM OUTAGE: Production Server Offline",
      description: "The core ERP database host server is not responding to ping or SSH connection attempts. All transactions are currently blocked. This is a critical business outage affecting sales.",
      category: "IT",
      urgency: "Critical",
      status: "Open",
      creator: window.DB.getUsers().employees[2] || "Charlie Green",
      assignee: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      resolvedAt: null,
      resolutionNotes: null,
      replies: [],
      history: [
        { action: "Ticket created", actor: window.DB.getUsers().employees[2] || "Charlie Green", timestamp: new Date().toISOString() },
        { action: "AI Auto-Categorized to IT", actor: "AI System", timestamp: new Date().toISOString() }
      ],
      aiMetrics: { autoCategorized: true, deflected: false, usedDraftResponse: false }
    };

    window.DB.addTicket(criticalTicket);
    showToast(`🚨 CRITICAL INCOMING TICKET: ${criticalTicket.id} received!`, "danger");
    
    if (currentView === "dashboard") window.Analytics.refreshAnalytics();
    if (currentView === "ticket-queue") renderQueue();
    panel.classList.remove("active");
  });
}
