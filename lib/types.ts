export type Employee = {
  id: number;
  name: string;
  email: string;
  department: string;
  role: string;
  salary: number;
  quantity: number;
};

export type ColumnType = "text" | "number";

export type Column = {
  key: keyof Employee;
  label: string;
  type: ColumnType;
  width: number;
  editable?: boolean;
};

export type SortDir = "asc" | "desc";

export type SortRule = {
  key: keyof Employee;
  dir: SortDir;
};

export type Filters = Partial<Record<keyof Employee, string>>;
