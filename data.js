// data.js - Data Seeding and LocalStorage Syncing

const DEFAULT_USERS = {
  employees: ["Riya J", "Jeswin J", "Sanjana M", "Vyshnavi K"],
  agents: {
    "IT": "Sam D",
    "HR": "Sivesh P",
    "Finance": "Yeshwant S",
    "Admin": "Robin R"
  }
};

const SEED_TICKETS = [
  {
    id: "TICK-1001",
    title: "Slack integration webhook failing",
    description: "I am unable to receive notifications in Slack from our GitHub repository integration. Please check if the webhook payload or signature is incorrect, or if the API token has expired.",
    category: "IT",
    urgency: "High",
    status: "Resolved",
    creator: "Riya J",
    assignee: "Sam D",
    createdAt: "2026-06-12T09:15:00.000Z",
    updatedAt: "2026-06-13T14:30:00.000Z",
    resolvedAt: "2026-06-13T14:30:00.000Z",
    resolutionNotes: "Re-authorized the GitHub OAuth token and updated the Slack channel webhook URL. Webhook is now firing successfully and verified.",
    replies: [
      {
        sender: "Riya J",
        role: "employee",
        message: "We're not getting any commits or PR notices in #dev-ops. Can you check it?",
        timestamp: "2026-06-12T09:15:00.000Z"
      },
      {
        sender: "Sam D",
        role: "agent",
        message: "Hi Riya, I see the integration token expired. I'll re-authenticate the token now.",
        timestamp: "2026-06-12T11:45:00.000Z"
      },
      {
        sender: "Sam D",
        role: "agent",
        message: "I have re-authorized the connection. Can you verify if a test commit triggers the integration?",
        timestamp: "2026-06-13T14:15:00.000Z"
      },
      {
        sender: "Riya J",
        role: "employee",
        message: "Works perfectly now! Thanks for the quick fix.",
        timestamp: "2026-06-13T14:28:00.000Z"
      }
    ],
    history: [
      { action: "Ticket created", actor: "Riya J", timestamp: "2026-06-12T09:15:00.000Z" },
      { action: "AI Auto-Categorized to IT", actor: "AI System", timestamp: "2026-06-12T09:15:01.000Z" },
      { action: "Status updated to In Progress", actor: "Sam D", timestamp: "2026-06-12T11:45:00.000Z" },
      { action: "Status updated to Resolved", actor: "Sam D", timestamp: "2026-06-13T14:30:00.000Z" }
    ],
    aiMetrics: { autoCategorized: true, deflected: false, usedDraftResponse: true }
  },
  {
    id: "TICK-1002",
    title: "Double charge on salary account for health benefit",
    description: "My payroll statement for this month shows two deductions of $150 for our health insurance premium. Please audit the transaction and issue a credit or reversal.",
    category: "Finance",
    urgency: "Medium",
    status: "In Progress",
    creator: "Jeswin J",
    assignee: "Yeshwant S",
    createdAt: "2026-06-17T10:30:00.000Z",
    updatedAt: "2026-06-18T09:00:00.000Z",
    resolvedAt: null,
    resolutionNotes: null,
    replies: [
      {
        sender: "Jeswin J",
        role: "employee",
        message: "I double-checked my banking app, and it shows two debits from my account. Please verify.",
        timestamp: "2026-06-17T10:30:00.000Z"
      },
      {
        sender: "Yeshwant S",
        role: "agent",
        message: "Hello Jeswin, I am auditing our payroll ledger. It seems a duplicate batch process was triggered. We will issue a refund in the next 24 hours.",
        timestamp: "2026-06-18T09:00:00.000Z"
      }
    ],
    history: [
      { action: "Ticket created", actor: "Jeswin J", timestamp: "2026-06-17T10:30:00.000Z" },
      { action: "AI Auto-Categorized to Finance", actor: "AI System", timestamp: "2026-06-17T10:30:02.000Z" },
      { action: "Status updated to In Progress", actor: "Yeshwant S", timestamp: "2026-06-18T09:00:00.000Z" }
    ],
    aiMetrics: { autoCategorized: true, deflected: false, usedDraftResponse: false }
  },
  {
    id: "TICK-1003",
    title: "Request for PTO Balance Adjustment",
    description: "My HR portal shows 10 accrued vacation days, but according to my contract and years of service milestone (3 years), I should have accrued 15 days by this month. Can you please correct the balance?",
    category: "HR",
    urgency: "Low",
    status: "Resolved",
    creator: "Sanjana M",
    assignee: "Sivesh P",
    createdAt: "2026-06-14T08:00:00.000Z",
    updatedAt: "2026-06-15T11:20:00.000Z",
    resolvedAt: "2026-06-15T11:20:00.000Z",
    resolutionNotes: "System database synchronized. The tenure milestone was not automatically updated due to a database sync failure. Resolved by manual entry in HRMS.",
    replies: [
      {
        sender: "Sanjana M",
        role: "employee",
        message: "I reached my 3-year anniversary last month, but the extra 5 days didn't show up. Please check the system.",
        timestamp: "2026-06-14T08:00:00.000Z"
      },
      {
        sender: "Sivesh P",
        role: "agent",
        message: "Hello Sanjana, I reviewed your profile. Indeed, the system did not automatically bump you to tier 2 accruals. I have manually corrected this to 15 days.",
        timestamp: "2026-06-15T11:20:00.000Z"
      }
    ],
    history: [
      { action: "Ticket created", actor: "Sanjana M", timestamp: "2026-06-14T08:00:00.000Z" },
      { action: "AI Auto-Categorized to HR", actor: "AI System", timestamp: "2026-06-14T08:00:01.000Z" },
      { action: "Status updated to Resolved", actor: "Sivesh P", timestamp: "2026-06-15T11:20:00.000Z" }
    ],
    aiMetrics: { autoCategorized: true, deflected: false, usedDraftResponse: true }
  },
  {
    id: "TICK-1004",
    title: "Broken office chair replacement",
    description: "The lumbar support lever on my task chair in office seat 4B is completely broken and the back support is loose. It is causing back strain. Can we replace this chair?",
    category: "Admin",
    urgency: "Medium",
    status: "Resolved",
    creator: "Vyshnavi K",
    assignee: "Robin R",
    createdAt: "2026-06-15T10:00:00.000Z",
    updatedAt: "2026-06-16T16:00:00.000Z",
    resolvedAt: "2026-06-16T16:00:00.000Z",
    resolutionNotes: "Replaced the broken chair at desk 4B with a new ergonomic mesh task chair from inventory.",
    replies: [
      {
        sender: "Vyshnavi K",
        role: "employee",
        message: "The chair keeps tilting back on its own. Let me know if I can swap it with one of the unused ones in the conference room.",
        timestamp: "2026-06-15T10:00:00.000Z"
      },
      {
        sender: "Robin R",
        role: "agent",
        message: "Hi Vyshnavi, please do not move chairs from the conference room as they are tracked. I will bring a brand new replacement to your desk this afternoon.",
        timestamp: "2026-06-16T11:00:00.000Z"
      },
      {
        sender: "Robin R",
        role: "agent",
        message: "New chair has been placed at 4B. Old chair removed.",
        timestamp: "2026-06-16T16:00:00.000Z"
      }
    ],
    history: [
      { action: "Ticket created", actor: "Vyshnavi K", timestamp: "2026-06-15T10:00:00.000Z" },
      { action: "AI Auto-Categorized to Admin", actor: "AI System", timestamp: "2026-06-15T10:00:01.000Z" },
      { action: "Status updated to Resolved", actor: "Robin R", timestamp: "2026-06-16T16:00:00.000Z" }
    ],
    aiMetrics: { autoCategorized: true, deflected: false, usedDraftResponse: false }
  },
  {
    id: "TICK-1005",
    title: "Frequent VPN drops when working from home",
    description: "My Cisco AnyConnect VPN drops connection every 15-20 minutes while working remotely. This disconnects me from database servers and resets my active terminal sessions. I have a fiber 300 Mbps internet connection and my Wi-Fi is stable.",
    category: "IT",
    urgency: "High",
    status: "Open",
    creator: "Jeswin J",
    assignee: null,
    createdAt: "2026-06-19T07:30:00.000Z",
    updatedAt: "2026-06-19T07:30:00.000Z",
    resolvedAt: null,
    resolutionNotes: null,
    replies: [
      {
        sender: "Jeswin J",
        role: "employee",
        message: "This is blocking my development work. It seems to happen on both my work laptop and my secondary testing computer.",
        timestamp: "2026-06-19T07:30:00.000Z"
      }
    ],
    history: [
      { action: "Ticket created", actor: "Jeswin J", timestamp: "2026-06-19T07:30:00.000Z" },
      { action: "AI Auto-Categorized to IT", actor: "AI System", timestamp: "2026-06-19T07:30:02.000Z" }
    ],
    aiMetrics: { autoCategorized: true, deflected: false, usedDraftResponse: false }
  },
  {
    id: "TICK-1006",
    title: "Submit onboarding documents",
    description: "I need to submit my bank details, medical history forms, and signed NDA documents for my new employee profile. The email portal link says 'Token Expired'. Please advise.",
    category: "HR",
    urgency: "Low",
    status: "Resolved",
    creator: "Riya J",
    assignee: "Sivesh P",
    createdAt: "2026-06-10T11:00:00.000Z",
    updatedAt: "2026-06-11T15:30:00.000Z",
    resolvedAt: "2026-06-11T15:30:00.000Z",
    resolutionNotes: "Sent a new secure onboarding upload link via email. Received all signed documents and updated Riya's HR record.",
    replies: [
      {
        sender: "Riya J",
        role: "employee",
        message: "Where do I send my bank account info? The link from HR seems to have expired after 48 hours.",
        timestamp: "2026-06-10T11:00:00.000Z"
      },
      {
        sender: "Sivesh P",
        role: "agent",
        message: "Hi Riya, I have re-sent the secure document link. Let me know when you finish uploading.",
        timestamp: "2026-06-11T09:00:00.000Z"
      },
      {
        sender: "Riya J",
        role: "employee",
        message: "Done! All uploaded.",
        timestamp: "2026-06-11T14:00:00.000Z"
      }
    ],
    history: [
      { action: "Ticket created", actor: "Riya J", timestamp: "2026-06-10T11:00:00.000Z" },
      { action: "AI Auto-Categorized to HR", actor: "AI System", timestamp: "2026-06-10T11:00:02.000Z" },
      { action: "Status updated to Resolved", actor: "Sivesh P", timestamp: "2026-06-11T15:30:00.000Z" }
    ],
    aiMetrics: { autoCategorized: true, deflected: false, usedDraftResponse: true }
  },
  {
    id: "TICK-1007",
    title: "Conference room 302 AC temperature setting",
    description: "The AC in conference room 302 is set way too low. It is freezing, making meetings uncomfortable. The thermostat is locked with a code. Please set it to a standard 22-23 degrees Celsius.",
    category: "Admin",
    urgency: "Low",
    status: "Open",
    creator: "Sanjana M",
    assignee: null,
    createdAt: "2026-06-19T09:00:00.000Z",
    updatedAt: "2026-06-19T09:00:00.000Z",
    resolvedAt: null,
    resolutionNotes: null,
    replies: [
      {
        sender: "Sanjana M",
        role: "employee",
        message: "We have an all-day planning session there tomorrow. Please adjust it.",
        timestamp: "2026-06-19T09:00:00.000Z"
      }
    ],
    history: [
      { action: "Ticket created", actor: "Sanjana M", timestamp: "2026-06-19T09:00:00.000Z" },
      { action: "AI Auto-Categorized to Admin", actor: "AI System", timestamp: "2026-06-19T09:00:01.000Z" }
    ],
    aiMetrics: { autoCategorized: true, deflected: false, usedDraftResponse: false }
  },
  {
    id: "TICK-1008",
    title: "Reimbursement for client lunch on June 12",
    description: "I need to file an expense report for a client lunch on June 12. The total was $185.50 at Prime Steakhouse. I've attached the receipt. Please approve the reimbursement.",
    category: "Finance",
    urgency: "Low",
    status: "Resolved",
    creator: "Vyshnavi K",
    assignee: "Yeshwant S",
    createdAt: "2026-06-14T11:00:00.000Z",
    updatedAt: "2026-06-15T15:00:00.000Z",
    resolvedAt: "2026-06-15T15:00:00.000Z",
    resolutionNotes: "Receipt checked and matches standard client entertainment budget. Approved for reimbursement in the next pay cycle.",
    replies: [
      {
        sender: "Vyshnavi K",
        role: "employee",
        message: "Here is the itemized receipt for the lunch.",
        timestamp: "2026-06-14T11:00:00.000Z"
      },
      {
        sender: "Yeshwant S",
        role: "agent",
        message: "Hi Vyshnavi, receipt looks good. Approved for $185.50.",
        timestamp: "2026-06-15T15:00:00.000Z"
      }
    ],
    history: [
      { action: "Ticket created", actor: "Vyshnavi K", timestamp: "2026-06-14T11:00:00.000Z" },
      { action: "AI Auto-Categorized to Finance", actor: "AI System", timestamp: "2026-06-14T11:00:01.000Z" },
      { action: "Status updated to Resolved", actor: "Yeshwant S", timestamp: "2026-06-15T15:00:00.000Z" }
    ],
    aiMetrics: { autoCategorized: true, deflected: false, usedDraftResponse: true }
  }
];

// Initialize database
function initDatabase() {
  if (!localStorage.getItem("ticketing_tickets")) {
    localStorage.setItem("ticketing_tickets", JSON.stringify(SEED_TICKETS));
  }
  if (!localStorage.getItem("ticketing_users")) {
    localStorage.setItem("ticketing_users", JSON.stringify(DEFAULT_USERS));
  }
  if (!localStorage.getItem("ticketing_deflections")) {
    // Total tickets deflected at submission stage by AI suggestions
    localStorage.setItem("ticketing_deflections", "3");
  }
}

// Get all tickets
function getTickets() {
  initDatabase();
  return JSON.parse(localStorage.getItem("ticketing_tickets"));
}

// Get single ticket by ID
function getTicketById(id) {
  const tickets = getTickets();
  return tickets.find(t => t.id === id);
}

// Save all tickets
function saveTickets(tickets) {
  localStorage.setItem("ticketing_tickets", JSON.stringify(tickets));
}

// Add a new ticket
function addTicket(ticket) {
  const tickets = getTickets();
  tickets.unshift(ticket); // add to top
  saveTickets(tickets);
  return ticket;
}

// Update an existing ticket
function updateTicket(updatedTicket) {
  const tickets = getTickets();
  const index = tickets.findIndex(t => t.id === updatedTicket.id);
  if (index !== -1) {
    tickets[index] = updatedTicket;
    saveTickets(tickets);
    return true;
  }
  return false;
}

// Get user list
function getUsers() {
  initDatabase();
  return JSON.parse(localStorage.getItem("ticketing_users"));
}

// Record an AI deflection
function incrementDeflections() {
  initDatabase();
  let count = parseInt(localStorage.getItem("ticketing_deflections") || "0", 10);
  count++;
  localStorage.setItem("ticketing_deflections", count.toString());
  return count;
}

// Get total deflections
function getDeflections() {
  initDatabase();
  return parseInt(localStorage.getItem("ticketing_deflections") || "0", 10);
}

// Reset database helper (for demo controls)
function resetDatabase() {
  localStorage.removeItem("ticketing_tickets");
  localStorage.removeItem("ticketing_users");
  localStorage.removeItem("ticketing_deflections");
  initDatabase();
}

// Export functions to global scope (since we load files as scripts)
window.DB = {
  getTickets,
  getTicketById,
  saveTickets,
  addTicket,
  updateTicket,
  getUsers,
  incrementDeflections,
  getDeflections,
  resetDatabase,
  initDatabase
};

// Initialize on script load
window.DB.initDatabase();
