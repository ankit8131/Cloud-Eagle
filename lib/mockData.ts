import type { Employee } from "./types";

const firstNames = [
  "Aarav", "Vivaan", "Aditya", "Ishaan", "Arjun", "Sai", "Krishna", "Rohan",
  "Ananya", "Diya", "Aanya", "Saanvi", "Myra", "Sara", "Aisha", "Pari",
  "Liam", "Noah", "Oliver", "Elijah", "James", "Lucas", "Mason", "Logan",
  "Olivia", "Emma", "Charlotte", "Amelia", "Sophia", "Mia", "Isabella", "Ava",
];

const lastNames = [
  "Sharma", "Verma", "Patel", "Gupta", "Singh", "Kumar", "Reddy", "Nair",
  "Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis",
  "Khan", "Iyer", "Mehta", "Joshi", "Bose", "Das", "Roy", "Chopra",
];

const departments = [
  "Engineering", "Product", "Design", "Marketing", "Sales", "Finance",
  "HR", "Operations", "Customer Success", "Legal",
];

const roles = [
  "Analyst", "Associate", "Manager", "Senior Manager", "Director",
  "Lead", "Architect", "Specialist", "Coordinator", "Consultant",
];

function pick<T>(arr: T[], i: number): T {
  return arr[i % arr.length];
}

export function generateEmployees(count: number): Employee[] {
  const data: Employee[] = new Array(count);
  for (let i = 0; i < count; i++) {
    const first = pick(firstNames, i * 7 + 3);
    const last = pick(lastNames, i * 13 + 5);
    const dept = pick(departments, i * 3 + 1);
    const role = pick(roles, i * 11 + 2);
    data[i] = {
      id: i + 1,
      name: `${first} ${last}`,
      email: `${first.toLowerCase()}.${last.toLowerCase()}${i}@example.com`,
      department: dept,
      role,
      salary: 40000 + ((i * 1237) % 160000),
      quantity: 1 + ((i * 17) % 50),
    };
  }
  return data;
}
