// analytics.js - Custom Canvas-Based Charting and Metric Calculations

function calculateMetrics() {
  const tickets = window.DB.getTickets() || [];
  const deflections = window.DB.getDeflections() || 0;
  
  // Basic Stats
  const total = tickets.length;
  const open = tickets.filter(t => t.status === "Open").length;
  const inProgress = tickets.filter(t => t.status === "In Progress").length;
  const resolved = tickets.filter(t => t.status === "Resolved").length;
  const closed = tickets.filter(t => t.status === "Closed").length;
  const resolvedOrClosed = resolved + closed;

  // Department counts
  const depts = { IT: 0, HR: 0, Finance: 0, Admin: 0 };
  tickets.forEach(t => {
    if (depts[t.category] !== undefined) {
      depts[t.category]++;
    }
  });

  // Average resolution times (in hours)
  const resTimes = { IT: [], HR: [], Finance: [], Admin: [] };
  tickets.forEach(t => {
    if ((t.status === "Resolved" || t.status === "Closed") && t.resolvedAt && t.createdAt) {
      const created = new Date(t.createdAt);
      const resolved = new Date(t.resolvedAt);
      const diffHrs = (resolved - created) / (1000 * 60 * 60);
      if (resTimes[t.category]) {
        resTimes[t.category].push(diffHrs);
      }
    }
  });

  const avgResTimes = { IT: 0, HR: 0, Finance: 0, Admin: 0 };
  Object.keys(resTimes).forEach(cat => {
    const times = resTimes[cat];
    if (times.length > 0) {
      const sum = times.reduce((a, b) => a + b, 0);
      avgResTimes[cat] = Math.round((sum / times.length) * 10) / 10; // 1 decimal place
    } else {
      // Default baseline averages for empty stats
      const defaults = { IT: 24.5, HR: 48.0, Finance: 36.2, Admin: 18.0 };
      avgResTimes[cat] = defaults[cat];
    }
  });

  // AI Performance metrics
  const autoCategorizedCount = tickets.filter(t => t.aiMetrics && t.aiMetrics.autoCategorized).length;
  const autoCategorizationRate = total > 0 ? Math.round((autoCategorizedCount / total) * 100) : 100;
  
  const totalSubmissions = total + deflections;
  const deflectionRate = totalSubmissions > 0 ? Math.round((deflections / totalSubmissions) * 100) : 0;
  
  const draftResponsesUsed = tickets.filter(t => t.aiMetrics && t.aiMetrics.usedDraftResponse).length;
  // Estimate time saved: 1.5 hrs per deflected ticket, 0.25 hrs (15 mins) per agent draft response used
  const hoursSaved = Math.round(((deflections * 1.5) + (draftResponsesUsed * 0.25)) * 10) / 10;

  return {
    total,
    open,
    inProgress,
    resolved: resolvedOrClosed,
    depts,
    avgResTimes,
    ai: {
      deflections,
      deflectionRate,
      autoCategorizationRate,
      hoursSaved
    }
  };
}

// Draw a beautiful Custom Donut Chart
function renderDonutChart(canvasId, dataValues) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  const container = canvas.parentNode;
  const width = container.clientWidth || 300;
  const height = container.clientHeight || 150;
  
  // Set scale factor for high DPI screens
  const dpr = window.devicePixelRatio || 1;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  ctx.scale(dpr, dpr);

  ctx.clearRect(0, 0, width, height);

  const colors = {
    "IT": { start: "#6366f1", end: "#4f46e5" },      // Indigo
    "HR": { start: "#a855f7", end: "#9333ea" },      // Purple
    "Finance": { start: "#06b6d4", end: "#0891b2" }, // Cyan
    "Admin": { start: "#f59e0b", end: "#d97706" }    // Amber
  };

  const total = Object.values(dataValues).reduce((a, b) => a + b, 0);
  
  const centerX = width / 2;
  const centerY = height / 2.3;
  const radius = Math.min(centerX, centerY) - 15;
  const innerRadius = radius * 0.65;

  if (total === 0) {
    // Draw empty state circle
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
    ctx.lineWidth = radius - innerRadius;
    ctx.stroke();
    
    ctx.fillStyle = "#9ca3af";
    ctx.font = "bold 14px 'Outfit', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("No Data", centerX, centerY);
    return;
  }

  let startAngle = -Math.PI / 2;

  Object.entries(dataValues).forEach(([key, val]) => {
    if (val === 0) return;
    
    const sliceAngle = (val / total) * (2 * Math.PI);
    const endAngle = startAngle + sliceAngle;

    // Draw slice
    ctx.beginPath();
    ctx.arc(centerX, centerY, (radius + innerRadius) / 2, startAngle, endAngle);
    
    // Create gradient
    const gradient = ctx.createRadialGradient(centerX, centerY, innerRadius, centerX, centerY, radius);
    gradient.addColorStop(0, colors[key].start);
    gradient.addColorStop(1, colors[key].end);
    
    ctx.strokeStyle = gradient;
    ctx.lineWidth = radius - innerRadius;
    ctx.lineCap = "round";
    ctx.stroke();

    startAngle = endAngle;
  });

  // Draw Center text (Total Tickets)
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 20px 'Outfit', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(total.toString(), centerX, centerY - 6);
  
  ctx.fillStyle = "#9ca3af";
  ctx.font = "500 11px 'Outfit', sans-serif";
  ctx.fillText("TICKETS", centerX, centerY + 12);

  // Draw Legends in a 2x2 grid at the bottom
  const row1Y = height - 40;
  const row2Y = height - 16;
  
  const positions = [
    { x: width * 0.08, y: row1Y, key: "IT" },
    { x: width * 0.54, y: row1Y, key: "HR" },
    { x: width * 0.08, y: row2Y, key: "Finance" },
    { x: width * 0.54, y: row2Y, key: "Admin" }
  ];

  positions.forEach((pos) => {
    const key = pos.key;
    const val = dataValues[key] || 0;
    const percentage = total > 0 ? Math.round((val / total) * 100) : 0;
    
    // Legend Dot
    ctx.beginPath();
    ctx.arc(pos.x + 8, pos.y, 6, 0, 2 * Math.PI);
    ctx.fillStyle = colors[key].start;
    ctx.fill();

    // Legend Label + Value (Single string to avoid overlap!)
    ctx.fillStyle = "#f3f4f6";
    ctx.font = "600 12px 'Outfit', sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(`${key}: ${val} (${percentage}%)`, pos.x + 20, pos.y);
  });
}

// Draw a beautiful Custom Bar Chart (Avg. Resolution Time)
function renderBarChart(canvasId, dataValues) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  const container = canvas.parentNode;
  const width = container.clientWidth || 300;
  const height = container.clientHeight || 150;

  const dpr = window.devicePixelRatio || 1;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  ctx.scale(dpr, dpr);

  ctx.clearRect(0, 0, width, height);

  const entries = Object.entries(dataValues);
  const maxVal = Math.max(...Object.values(dataValues), 10);
  
  // Padding & axes
  const paddingLeft = 40;
  const paddingBottom = 30;
  const paddingTop = 20;
  const paddingRight = 20;

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  // Draw Grid Lines & Y Axis Values
  const gridLinesCount = 4;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.03)";
  ctx.lineWidth = 1;
  ctx.fillStyle = "#6b7280";
  ctx.font = "500 10px 'Outfit', sans-serif";
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";

  for (let i = 0; i <= gridLinesCount; i++) {
    const val = Math.round((maxVal / gridLinesCount) * i);
    const y = paddingTop + chartHeight - (chartHeight / gridLinesCount) * i;
    
    ctx.beginPath();
    ctx.moveTo(paddingLeft, y);
    ctx.lineTo(width - paddingRight, y);
    ctx.stroke();

    ctx.fillText(`${val}h`, paddingLeft - 10, y);
  }

  // Draw Bars
  const barCount = entries.length;
  const barSpacing = chartWidth / barCount;
  const barWidth = barSpacing * 0.5;

  entries.forEach(([key, val], index) => {
    const x = paddingLeft + (index * barSpacing) + (barSpacing - barWidth) / 2;
    const barHeight = (val / maxVal) * chartHeight;
    const y = paddingTop + chartHeight - barHeight;

    // Create Gradient
    const gradient = ctx.createLinearGradient(x, y, x, paddingTop + chartHeight);
    gradient.addColorStop(0, "#a855f7"); // purple
    gradient.addColorStop(1, "rgba(99, 102, 241, 0.2)"); // indigo faded

    // Draw Rounded Bar
    ctx.fillStyle = gradient;
    ctx.beginPath();
    // Round top corners
    const r = Math.min(6, barHeight);
    ctx.moveTo(x, y + barHeight);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.lineTo(x + barWidth - r, y);
    ctx.quadraticCurveTo(x + barWidth, y, x + barWidth, y + r);
    ctx.lineTo(x + barWidth, y + barHeight);
    ctx.closePath();
    ctx.fill();

    // Bar Value Label on top
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 11px 'Outfit', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`${val}h`, x + barWidth / 2, y - 8);

    // X Axis Label
    ctx.fillStyle = "#9ca3af";
    ctx.font = "600 12px 'Outfit', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(key, x + barWidth / 2, paddingTop + chartHeight + 18);
  });
}

// Draw a beautiful Custom Line Chart (Ticket Volume over time)
function renderLineChart(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  const container = canvas.parentNode;
  const width = container.clientWidth || 300;
  const height = container.clientHeight || 150;

  const dpr = window.devicePixelRatio || 1;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  ctx.scale(dpr, dpr);

  ctx.clearRect(0, 0, width, height);

  // Group tickets by day for the last 7 days
  const tickets = window.DB.getTickets() || [];
  
  const days = [];
  const counts = [];
  const resolvedCounts = [];

  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dayStr = d.toLocaleDateString("en-US", { weekday: "short" });
    days.push(dayStr);
    
    // Count tickets created on this day
    const startOfDay = new Date(d.setHours(0,0,0,0));
    const endOfDay = new Date(d.setHours(23,59,59,999));
    
    const createdCount = tickets.filter(t => {
      const cDate = new Date(t.createdAt);
      return cDate >= startOfDay && cDate <= endOfDay;
    }).length;

    const resolvedCount = tickets.filter(t => {
      if ((t.status === "Resolved" || t.status === "Closed") && t.resolvedAt) {
        const rDate = new Date(t.resolvedAt);
        return rDate >= startOfDay && rDate <= endOfDay;
      }
      return false;
    }).length;

    counts.push(createdCount);
    resolvedCounts.push(resolvedCount);
  }

  const maxVal = Math.max(...counts, ...resolvedCounts, 4);

  const paddingLeft = 40;
  const paddingBottom = 30;
  const paddingTop = 20;
  const paddingRight = 20;

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  // Grid Lines & Y Axis
  const gridLinesCount = 4;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.03)";
  ctx.lineWidth = 1;
  ctx.fillStyle = "#6b7280";
  ctx.font = "500 10px 'Outfit', sans-serif";
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";

  for (let i = 0; i <= gridLinesCount; i++) {
    const val = Math.round((maxVal / gridLinesCount) * i);
    const y = paddingTop + chartHeight - (chartHeight / gridLinesCount) * i;
    
    ctx.beginPath();
    ctx.moveTo(paddingLeft, y);
    ctx.lineTo(width - paddingRight, y);
    ctx.stroke();

    ctx.fillText(val.toString(), paddingLeft - 10, y);
  }

  const stepX = chartWidth / (days.length - 1);

  // --- DRAW RESOLVED LINE --- (Background)
  drawGradientLine(ctx, resolvedCounts, stepX, paddingLeft, paddingTop, chartHeight, maxVal, "#10b981", "rgba(16, 185, 129, 0.1)");

  // --- DRAW CREATED LINE --- (Foreground)
  drawGradientLine(ctx, counts, stepX, paddingLeft, paddingTop, chartHeight, maxVal, "#6366f1", "rgba(99, 102, 241, 0.15)");

  // Draw X Axis Labels & Points
  days.forEach((day, index) => {
    const x = paddingLeft + index * stepX;
    
    // Label
    ctx.fillStyle = "#9ca3af";
    ctx.font = "600 12px 'Outfit', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(day, x, paddingTop + chartHeight + 18);
  });
}

function drawGradientLine(ctx, values, stepX, paddingLeft, paddingTop, chartHeight, maxVal, lineColor, areaColor) {
  const points = values.map((val, index) => {
    const x = paddingLeft + index * stepX;
    const y = paddingTop + chartHeight - (val / maxVal) * chartHeight;
    return { x, y };
  });

  // Area under the line (gradient)
  ctx.beginPath();
  ctx.moveTo(points[0].x, paddingTop + chartHeight);
  points.forEach(p => ctx.lineTo(p.x, p.y));
  ctx.lineTo(points[points.length - 1].x, paddingTop + chartHeight);
  ctx.closePath();
  
  const fillGradient = ctx.createLinearGradient(0, paddingTop, 0, paddingTop + chartHeight);
  fillGradient.addColorStop(0, areaColor);
  fillGradient.addColorStop(1, "rgba(99, 102, 241, 0.0)");
  ctx.fillStyle = fillGradient;
  ctx.fill();

  // Line itself
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) {
    // Smooth curves using bezier
    const cpX1 = points[i-1].x + stepX / 3;
    const cpY1 = points[i-1].y;
    const cpX2 = points[i].x - stepX / 3;
    const cpY2 = points[i].y;
    ctx.bezierCurveTo(cpX1, cpY1, cpX2, cpY2, points[i].x, points[i].y);
  }
  
  ctx.strokeStyle = lineColor;
  ctx.lineWidth = 3;
  // glow effect
  ctx.shadowColor = lineColor;
  ctx.shadowBlur = 8;
  ctx.stroke();
  ctx.shadowBlur = 0; // reset shadow

  // Draw points
  points.forEach((p, idx) => {
    ctx.beginPath();
    ctx.arc(p.x, p.y, 4, 0, 2 * Math.PI);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 2;
    ctx.stroke();
  });
}

// Master refresh analytics UI
function refreshAnalytics() {
  const m = calculateMetrics();
  
  // Update numbers in DOM
  const totalEl = document.getElementById("stat-total-tickets");
  const openEl = document.getElementById("stat-open-tickets");
  const resolvedEl = document.getElementById("stat-resolved-tickets");
  const deflectionRateEl = document.getElementById("stat-deflection-rate");

  if (totalEl) totalEl.innerText = m.total;
  if (openEl) openEl.innerText = m.open;
  if (resolvedEl) resolvedEl.innerText = m.resolved;
  if (deflectionRateEl) deflectionRateEl.innerText = `${m.ai.deflectionRate}%`;

  // Update AI impact section
  const aiAutoRateEl = document.getElementById("ai-impact-auto-rate");
  const aiDeflectionCountEl = document.getElementById("ai-impact-deflections");
  const aiHoursSavedEl = document.getElementById("ai-impact-hours-saved");

  if (aiAutoRateEl) aiAutoRateEl.innerText = `${m.ai.autoCategorizationRate}%`;
  if (aiDeflectionCountEl) aiDeflectionCountEl.innerText = m.ai.deflections;
  if (aiHoursSavedEl) aiHoursSavedEl.innerText = `${m.ai.hoursSaved} hrs`;

  // Draw Charts
  renderDonutChart("canvas-category", m.depts);
  renderBarChart("canvas-res-time", m.avgResTimes);
  renderLineChart("canvas-volume");
}

// Export to window
window.Analytics = {
  calculateMetrics,
  refreshAnalytics
};
