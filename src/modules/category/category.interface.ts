export interface ICreateCategoryInput {
  section?: "MENU" | "KITCHEN_STORE";
  name: string;
  slug?: string;
  description?: string;
}

export interface IUpdateCategoryInput {
  section?: "MENU" | "KITCHEN_STORE";
  name?: string;
  slug?: string;
  description?: string | null;
  isActive?: boolean;
}