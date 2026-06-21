// ai.js - Client-side Simulated AI Engine (NLP & Heuristics)

const STOP_WORDS = new Set([
  "a", "about", "above", "after", "again", "against", "all", "am", "an", "and", "any", "are", "arent", "as", "at",
  "be", "because", "been", "before", "being", "below", "between", "both", "but", "by",
  "can", "cant", "cannot", "could", "couldnt",
  "did", "didnt", "do", "does", "doesnt", "doing", "dont", "down", "during",
  "each", "few", "for", "from", "further",
  "had", "hadnt", "has", "hasnt", "have", "havent", "having", "he", "hed", "hell", "hes", "her", "here", "heres",
  "hers", "herself", "him", "himself", "his", "how", "hows",
  "i", "id", "ill", "im", "ive", "if", "in", "into", "is", "isnt", "it", "its", "itself",
  "lets", "me", "more", "most", "mustnt", "my", "myself",
  "no", "nor", "not", "of", "off", "on", "once", "only", "or", "other", "ought", "our", "ours", "ourselves", "out", "over", "own",
  "same", "shant", "she", "shed", "shell", "shes", "should", "shouldnt", "so", "some", "such",
  "than", "that", "thats", "the", "their", "theirs", "them", "themselves", "then", "there", "theres", "these", "they",
  "theyd", "theyll", "theyre", "theyve", "this", "those", "through", "to", "too", "under", "until", "up", "very",
  "was", "wasnt", "we", "wed", "well", "were", "weve", "werent", "what", "whats", "when", "whens", "where", "wheres",
  "which", "while", "who", "whos", "whom", "why", "whys", "with", "wont", "would", "wouldnt",
  "you", "youd", "youll", "youre", "youve", "your", "yours", "yourself", "yourselves"
]);

const KEYWORDS = {
  "IT": [
    "vpn", "password", "slack", "login", "reset", "monitor", "laptop", "pc", "computer", "keyboard", "mouse",
    "server", "database", "wifi", "network", "internet", "software", "hardware", "printer", "email", "outlook",
    "chrome", "jira", "github", "account", "locked", "permissions", "access", "screen", "display", "credentials",
    "auth", "token", "git", "web", "systems", "ad", "active directory", "macbook", "windows", "install"
  ],
  "HR": [
    "pto", "leave", "vacation", "holiday", "benefit", "insurance", "onboarding", "contract", "salary", "paycheck",
    "payroll", "tax", "w2", "career", "performance", "review", "feedback", "manager", "policy", "maternity",
    "paternity", "sick", "absence", "hiring", "recruit", "dental", "medical", "vision", "rebuttal", "tenure"
  ],
  "Finance": [
    "reimbursement", "expense", "receipt", "invoice", "payment", "pay", "charge", "refund", "credit", "card",
    "bank", "billing", "bill", "vendor", "transaction", "audit", "budget", "travel", "cost", "price", "fee",
    "wire", "transfer", "corporate card", "finance", "ledger", "double charge", "accounting", "stripe"
  ],
  "Admin": [
    "chair", "desk", "room", "office", "temperature", "ac", "heating", "cooling", "light", "bulb", "key",
    "badge", "card", "lock", "coffee", "snack", "food", "kitchen", "cleaning", "trash", "parking", "building",
    "facility", "janitorial", "leak", "door", "window", "maintenance", "thermostat", "air conditioning", "leakage"
  ]
};

// Tokenize text into an array of clean words
function tokenize(text) {
  if (!text) return [];
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, " ") // replace punctuation with spaces
    .split(/\s+/)             // split by whitespace
    .filter(word => word.length > 1 && !STOP_WORDS.has(word));
}

// Auto-categorize ticket based on title and description
function autoCategorize(title, description) {
  const combinedText = `${title} ${description}`.toLowerCase();
  const scores = { "IT": 0, "HR": 0, "Finance": 0, "Admin": 0 };

  // Score based on exact and partial keyword matches
  for (const [dept, words] of Object.entries(KEYWORDS)) {
    for (const keyword of words) {
      // Find count of keyword in text
      const regex = new RegExp(`\\b${keyword}\\b`, "g");
      const matches = combinedText.match(regex);
      if (matches) {
        scores[dept] += matches.length * 2.0; // exact word match gets high weight
      } else if (combinedText.includes(keyword)) {
        scores[dept] += 0.5; // partial substring match gets lower weight
      }
    }
  }

  // Find department with maximum score
  let bestDept = null;
  let maxScore = 0;

  for (const [dept, score] of Object.entries(scores)) {
    if (score > maxScore) {
      maxScore = score;
      bestDept = dept;
    }
  }

  // Return best department if score is significant, otherwise null (will let user decide or default to IT)
  return maxScore >= 1.0 ? bestDept : null;
}

// Compute Jaccard Similarity between two token sets
function computeSimilarity(tokens1, tokens2) {
  if (tokens1.length === 0 || tokens2.length === 0) return 0;
  
  const set1 = new Set(tokens1);
  const set2 = new Set(tokens2);
  
  const intersection = new Set([...set1].filter(x => set2.has(x)));
  const union = new Set([...set1, ...set2]);
  
  return intersection.size / union.size;
}

// Search and return similar resolved tickets
function findSimilarTickets(title, description) {
  const queryTokens = tokenize(`${title} ${description}`);
  if (queryTokens.length === 0) return [];

  // Get resolved tickets from DB
  const tickets = window.DB.getTickets() || [];
  const resolvedTickets = tickets.filter(t => t.status === "Resolved" || t.status === "Closed");

  const matches = resolvedTickets.map(ticket => {
    const ticketTokens = tokenize(`${ticket.title} ${ticket.description} ${ticket.resolutionNotes || ""}`);
    const score = computeSimilarity(queryTokens, ticketTokens);
    return { ticket, score };
  });

  // Sort by score descending, filter out low scores, and return top 3
  return matches
    .filter(match => match.score > 0.08) // threshold
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(match => ({
      id: match.ticket.id,
      title: match.ticket.title,
      category: match.ticket.category,
      urgency: match.ticket.urgency,
      status: match.ticket.status,
      description: match.ticket.description,
      resolutionNotes: match.ticket.resolutionNotes,
      score: match.score
    }));
}

// Generate suggested first response draft for the agent
function generateDraftResponse(ticket) {
  const employee = ticket.creator || "Employee";
  const descLower = (ticket.description || "").toLowerCase();
  const titleLower = (ticket.title || "").toLowerCase();
  const category = ticket.category;

  if (category === "IT") {
    if (descLower.includes("password") || descLower.includes("login") || descLower.includes("locked") || descLower.includes("account")) {
      return `Hi ${employee},\n\nI see you are locked out or having login/password issues. I have checked the system access logs and initiated a password reset trigger. You should receive a reset link at your company email in the next few minutes. Please check your inbox (and spam folder) and let me know if you can successfully authenticate.\n\nBest regards,\nIT Support Team`;
    }
    if (descLower.includes("vpn") || descLower.includes("network") || descLower.includes("wifi") || descLower.includes("internet")) {
      return `Hi ${employee},\n\nSorry to hear you are experiencing connection drops. This is often caused by MTU mismatch or stale session state on the security gateway. Please try: \n1. Reconnecting to a different VPN gateway node.\n2. Restarting your local router.\n3. Clearing your client cache.\n\nIf it drops again, please run a ping test and reply with your public IP address and ISP details so I can audit the gateway firewall logs.\n\nBest,\nIT Support Team`;
    }
    if (descLower.includes("laptop") || descLower.includes("monitor") || descLower.includes("hardware") || descLower.includes("screen") || descLower.includes("keyboard") || descLower.includes("mouse")) {
      return `Hi ${employee},\n\nI have logged your hardware request in our inventory system. I will check our stockroom for compatible items. Could you please reply with your current desk location, and let me know if you need any video adapter accessories (e.g. USB-C to HDMI)?\n\nThanks,\nIT Support Team`;
    }
    if (descLower.includes("slack") || descLower.includes("webhook") || descLower.includes("integration") || descLower.includes("github")) {
      return `Hi ${employee},\n\nThank you for reporting the integration issue. I will inspect the OAuth tokens and webhook payloads between the service APIs to verify where the signature auth is failing. I'll update you as soon as I run a mock test event.\n\nBest,\nIT Support Team`;
    }
    return `Hi ${employee},\n\nThank you for reaching out. I am currently auditing the configuration logs related to this problem. I will update this ticket as soon as I identify the issue, or schedule a quick video call if we need to troubleshoot your local setup directly.\n\nRegards,\nIT Support Team`;
  }

  if (category === "HR") {
    if (descLower.includes("pto") || descLower.includes("leave") || descLower.includes("vacation") || descLower.includes("accrual") || descLower.includes("holiday")) {
      return `Hi ${employee},\n\nThanks for reaching out. Regarding your PTO accrual balance: our HRMS system compiles tenure updates on the 1st of each month. I will check your anniversary records and manually reconcile the accrual tier in the database if there was a synchronization lag. I'll ping you once the portal updates.\n\nBest,\nHR Team`;
    }
    if (descLower.includes("insurance") || descLower.includes("benefit") || descLower.includes("medical") || descLower.includes("dental") || descLower.includes("vision")) {
      return `Hi ${employee},\n\nI can certainly assist with your insurance benefits. Standard additions/removals require qualifying life events (marriage, birth, divorce) and must be submitted within 30 days of the change. Please share the effective date of the change and I will send the specific enrollment forms to your email.\n\nSincerely,\nHR Team`;
    }
    if (descLower.includes("onboarding") || descLower.includes("contract") || descLower.includes("document") || descLower.includes("nda") || descLower.includes("form")) {
      return `Hi ${employee},\n\nWelcome to the team! I apologize for the expired secure portal link. I have refreshed the security token and triggered a new document upload link to your email. Please upload your signed NDA, bank details, and tax forms when convenient.\n\nWarmly,\nHR Team`;
    }
    return `Hi ${employee},\n\nThank you for contacting HR. I have received your request regarding this matter. I am referencing our company guidelines to give you the most accurate answer and will follow up with the detailed steps or paperwork shortly.\n\nBest regards,\nHR Team`;
  }

  if (category === "Finance") {
    if (descLower.includes("reimbursement") || descLower.includes("expense") || descLower.includes("receipt") || descLower.includes("lunch") || descLower.includes("dinner") || descLower.includes("travel")) {
      return `Hi ${employee},\n\nThanks for submitting your expense report receipts. I will audit these against our company entertainment and travel expense policies. Once verified, this will be approved for payout in our next weekly payroll batch (every Tuesday/Thursday).\n\nBest,\nFinance Team`;
    }
    if (descLower.includes("payroll") || descLower.includes("salary") || descLower.includes("double") || descLower.includes("charge") || descLower.includes("payment")) {
      return `Hi ${employee},\n\nI understand there is an issue with your payroll statement or bank transaction. I will initiate a ledger audit immediately to check the credit batch files and identify if a duplicate debit occurred. If so, we will process a reversal file today. I'll update you with the transaction details soon.\n\nSincerely,\nFinance Team`;
    }
    return `Hi ${employee},\n\nI have received your finance query. I am reviewing the transaction records and invoicing details in our accounting ledger and will follow up as soon as I reconcile the data.\n\nRegards,\nFinance Team`;
  }

  if (category === "Admin") {
    if (descLower.includes("chair") || descLower.includes("desk") || descLower.includes("broken") || descLower.includes("furniture")) {
      return `Hi ${employee},\n\nErgonomic safety is very important to us. I will submit a facilities work order to inspect the chair/desk at your workstation. If a repair isn't possible, I will bring a replacement task chair from our stockroom this afternoon.\n\nBest,\nFacilities & Admin Team`;
    }
    if (descLower.includes("temperature") || descLower.includes("ac") || descLower.includes("heating") || descLower.includes("cooling") || descLower.includes("room") || descLower.includes("cold")) {
      return `Hi ${employee},\n\nI apologize for the uncomfortable room temperature. I will log in to our building management console and adjust the HVAC ventilation dampers for that zone. It should take about 15-20 minutes to equalize to 22-23 degrees Celsius.\n\nBest,\nFacilities & Admin Team`;
    }
    return `Hi ${employee},\n\nThank you for flagging this facilities issue. I have dispatched a team member to investigate the equipment or layout concern, and we will update you as soon as the maintenance is complete.\n\nRegards,\nFacilities & Admin Team`;
  }

  return `Hi ${employee},\n\nThank you for raising this support ticket. I am reviewing the details of your request and will follow up shortly to help resolve this issue.\n\nBest regards,\nSupport Team`;
}

// Export functions to global scope
window.AI = {
  autoCategorize,
  findSimilarTickets,
  generateDraftResponse,
  tokenize
};
