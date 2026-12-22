export interface ICreateProductInput {
  categoryId: string;
  name: string;
  slug?: string;
  description?: string;
  price: string;
  isTodaysAvailable?: boolean;
  isSliding?: boolean;
  preparationTime?: number;
}

export interface IProductQuery {
  section?: "MENU" | "KITCHEN_STORE";
  page: number;
  limit: number;
  search?: string;
  categoryId?: string;
  isTodaysAvailable?: boolean;
  minPrice?: number;
  maxPrice?: number;
  sortBy: "createdAt" | "price" | "name";
  sortOrder: "asc" | "desc";
}

export type IProductCategoryQuery = Omit<IProductQuery, "categoryId">;

export interface IUpdateProductInput {
  categoryId?: string;
  name?: string;
  slug?: string;
  description?: string | null;
  price?: string;
  isTodaysAvailable?: boolean;
  isSliding?: boolean;
  preparationTime?: number | null;
}

export interface IUpdateProductAvailabilityInput {
  isAvailable: boolean;
}
export interface IUpdateProductFeaturedInput {
  isFeatured: boolean;
}
export interface IUpdateProductTodaysAvailableInput {
  isTodaysAvailable: boolean;
}

export interface IUpdateProductSlidingInput {
  isSliding: boolean;
}