import type { ActivityEntry, Ticket } from "@/lib/tickets";
import type { User } from "@/lib/users";
import { USERS } from "@/lib/users";

const [tom, sarah, james] = USERS;
const [, , , emily, michael, lisa, david, anna] = USERS;

const agents: User[] = [tom, sarah, james];
const customers: User[] = [emily, michael, lisa, david, anna];

const products = [
  "Auth Service",
  "Web App",
  "Analytics",
  "Reporting",
  "Notifications",
  "API Gateway",
  "Mobile App",
  "Billing",
  "Integrations",
  "Knowledge Base",
  "Search",
  "File Storage",
  "Automation",
];

const bugTitles = [
  "Login page returns 500 error",
  "Dashboard charts not loading on Safari",
  "Email notifications not sent for new tickets",
  "Password reset link expired immediately",
  "Cannot attach files larger than 5MB",
  "API rate limiting returning wrong headers",
  "Mobile app crashes on ticket creation",
  "Custom fields not saving in ticket form",
  "SLA breach notifications not firing",
  "Billing page shows wrong subscription tier",
  "Knowledge base article links broken",
  "Search results return stale data",
  "CSV export includes deleted records",
  "Two-factor auth code rejected on first try",
  "Webhook delivery fails silently for large payloads",
  "Date picker shows wrong timezone",
  "File preview not rendering PDF attachments",
  "SSO callback URL mismatch after redirect",
  "Pagination skips page 2 on filtered results",
  "Markdown rendering breaks on nested lists",
  "Avatar upload crops incorrectly on mobile",
  "Session expires during active form editing",
  "Duplicate email sent on ticket reassignment",
  "Dark mode toggle resets on page refresh",
  "Sorting by priority is reversed in table view",
];

const featureTitles = [
  "Add dark mode support",
  "Add bulk ticket actions",
  "Improve ticket search performance",
  "Add webhook support for ticket events",
  "Request for multi-language support",
  "Integrate with Slack for notifications",
  "Add custom ticket fields",
  "Implement ticket templates",
  "Add SLA tracking dashboard",
  "Support for ticket merging",
  "Add keyboard shortcuts",
  "Implement saved filters",
  "Add customer satisfaction surveys",
  "Support rich text in ticket descriptions",
  "Add time tracking per ticket",
  "Create public-facing status page",
  "Add ticket dependency linking",
  "Implement auto-assign rules",
  "Support multiple email channels",
  "Add analytics export to PDF",
];

const supportTitles = [
  "Need help setting up SSO integration",
  "How to configure email forwarding",
  "Request to increase API rate limit",
  "Help migrating from legacy system",
  "Custom domain setup assistance",
  "Need training for new team members",
  "Audit log access request",
  "Data export for compliance review",
  "Help configuring automation rules",
  "Account permissions troubleshooting",
];

const questionTitles = [
  "How to export ticket data as CSV?",
  "How to set up automated ticket routing?",
  "What is the file size limit for attachments?",
  "Can we use SSO with multiple providers?",
  "How to create custom report dashboards?",
  "Is there an API for bulk ticket creation?",
  "How does SLA calculation work?",
  "Can agents see internal notes from other agents?",
  "What happens to tickets when a user is deleted?",
  "How to set up email-to-ticket forwarding?",
];

const descriptions: Record<string, string> = {
  bug: "This issue has been reported by multiple users and is impacting normal operations. Steps to reproduce and browser/device info have been collected. Needs investigation and fix.",
  feature:
    "This feature has been requested by several customers. It would improve the overall workflow and user experience. Detailed requirements and use cases are outlined above.",
  support:
    "Customer needs hands-on assistance with configuration and setup. They have tried the documentation but need more specific guidance for their use case.",
  question:
    "Customer is looking for information about platform capabilities and configuration options. A clear, helpful response will improve their experience.",
};

type TicketStatus = "open" | "in-progress" | "resolved" | "closed";
type TicketPriority = "low" | "medium" | "high" | "critical";
type TicketCategory = "bug" | "feature" | "support" | "question";

function pick<T>(arr: T[], seed: number): T {
  return arr[seed % arr.length];
}

function generateTickets(count: number): Ticket[] {
  const titleMap: Record<TicketCategory, string[]> = {
    bug: bugTitles,
    feature: featureTitles,
    support: supportTitles,
    question: questionTitles,
  };

  const statuses: TicketStatus[] = [
    "open",
    "open",
    "open",
    "in-progress",
    "in-progress",
    "resolved",
    "closed",
  ];
  const priorities: TicketPriority[] = [
    "low",
    "medium",
    "medium",
    "high",
    "high",
    "critical",
  ];
  const categories: TicketCategory[] = [
    "bug",
    "bug",
    "bug",
    "feature",
    "feature",
    "support",
    "question",
  ];

  const tickets: Ticket[] = [];
  const usedTitles = new Set<string>();

  for (let i = 0; i < count; i++) {
    const category = pick(categories, i * 7 + 3);
    const status = pick(statuses, i * 13 + 5);
    const priority = pick(priorities, i * 11 + 2);
    const requester = pick(customers, i * 3 + 1);
    const product = pick(products, i * 5 + 2);

    // Assign ~60% of tickets; Tom gets exactly 6
    const otherAgents: User[] = [sarah, james];
    let assignee: User | null = null;
    if (i % 5 !== 0) {
      assignee = i % 16 === 1 ? tom : pick(otherAgents, i);
    }

    const titles = titleMap[category];
    let title = pick(titles, i);
    if (usedTitles.has(title)) {
      title = `${title} (#${i + 1})`;
    }
    usedTitles.add(title);

    const baseDate = new Date("2025-01-01T08:00:00.000Z");
    baseDate.setHours(baseDate.getHours() + i * 14 + (i % 7) * 3);
    const createdAt = baseDate.toISOString();

    const updateOffset = (i % 5) * 24 + (i % 11) * 2;
    const updatedDate = new Date(baseDate);
    updatedDate.setHours(updatedDate.getHours() + updateOffset);
    const updatedAt = updatedDate.toISOString();

    tickets.push({
      id: `TKT-${String(i + 1).padStart(3, "0")}`,
      title,
      description: descriptions[category],
      status,
      priority,
      category,
      requester,
      assignee,
      product,
      createdAt,
      updatedAt,
    });
  }

  return tickets;
}

export const seedTickets: Ticket[] = generateTickets(100);

// Generate activities for first 30 tickets
function generateActivities(): ActivityEntry[] {
  const entries: ActivityEntry[] = [];
  let id = 1;

  for (let i = 0; i < 30; i++) {
    const ticket = seedTickets[i];

    // Created activity
    entries.push({
      id: `act-${String(id++).padStart(3, "0")}`,
      ticketId: ticket.id,
      type: "created",
      author: ticket.requester,
      createdAt: ticket.createdAt,
      content: "Ticket created",
      isInternal: false,
    });

    // Add a comment from an agent on ~70% of tickets
    if (i % 10 !== 3) {
      const commentDate = new Date(ticket.createdAt);
      commentDate.setHours(commentDate.getHours() + 2 + (i % 5));
      const agent = ticket.assignee ?? tom;
      entries.push({
        id: `act-${String(id++).padStart(3, "0")}`,
        ticketId: ticket.id,
        type: "comment",
        author: agent,
        createdAt: commentDate.toISOString(),
        content:
          i % 2 === 0
            ? "I've looked into this and can reproduce the issue. Working on a fix now."
            : "Thanks for reporting. I'll investigate and get back to you shortly.",
        isInternal: false,
      });
    }

    // Add status change on in-progress/resolved/closed tickets
    if (ticket.status !== "open") {
      const changeDate = new Date(ticket.createdAt);
      changeDate.setHours(changeDate.getHours() + 6 + (i % 8));
      entries.push({
        id: `act-${String(id++).padStart(3, "0")}`,
        ticketId: ticket.id,
        type: "status_change",
        author: ticket.assignee ?? tom,
        createdAt: changeDate.toISOString(),
        oldValue: "open",
        newValue: ticket.status === "closed" ? "resolved" : ticket.status,
        isInternal: false,
      });
    }

    // Add internal note on ~30% of tickets
    if (i % 3 === 0) {
      const noteDate = new Date(ticket.createdAt);
      noteDate.setHours(noteDate.getHours() + 4);
      entries.push({
        id: `act-${String(id++).padStart(3, "0")}`,
        ticketId: ticket.id,
        type: "note",
        author: ticket.assignee ?? tom,
        createdAt: noteDate.toISOString(),
        content:
          "Internal: Checked with the team — this needs a coordinated fix across services. Will prioritize in next sprint.",
        isInternal: true,
      });
    }
  }

  return entries;
}

export const seedActivities: ActivityEntry[] = generateActivities();
