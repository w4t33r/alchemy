export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: "agent" | "customer" | "admin";
}

export const USERS: User[] = [
  {
    id: "usr-001",
    name: "Tom Cook",
    email: "tom.cook@supportdesk.io",
    avatar: "TC",
    role: "agent",
  },
  {
    id: "usr-002",
    name: "Sarah Chen",
    email: "sarah.chen@supportdesk.io",
    avatar: "SC",
    role: "agent",
  },
  {
    id: "usr-003",
    name: "James Wilson",
    email: "james.wilson@supportdesk.io",
    avatar: "JW",
    role: "agent",
  },
  {
    id: "usr-004",
    name: "Emily Rodriguez",
    email: "emily.r@acmecorp.com",
    avatar: "ER",
    role: "customer",
  },
  {
    id: "usr-005",
    name: "Michael Park",
    email: "m.park@techstartup.io",
    avatar: "MP",
    role: "customer",
  },
  {
    id: "usr-006",
    name: "Lisa Thompson",
    email: "lisa.t@bigretail.com",
    avatar: "LT",
    role: "customer",
  },
  {
    id: "usr-007",
    name: "David Kim",
    email: "david.kim@enterprise.co",
    avatar: "DK",
    role: "customer",
  },
  {
    id: "usr-008",
    name: "Anna Petrov",
    email: "anna.p@globalfinance.com",
    avatar: "AP",
    role: "customer",
  },
];

export const CURRENT_USER: User = USERS[0];
