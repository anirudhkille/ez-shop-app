export type User = {
  _id: string;
  name?: string;
  email: string;
  phone?: string;
  avatar?: string;
  role: string;
  isEmailVerified: boolean;
  isProfileCompleted: boolean;
};

export type Category = {
  _id: string;
  name: string;
  slug: string;
  image: string;
};

export type VariantSize = {
  size: string;
  stock: number;
  sku: string;
  price: number;
  discountPrice: number;
};

export type Variant = {
  _id: string;
  color: string;
  colorCode: string;
  images: string[];
  sizes: VariantSize[];
};

export type ProductFacets = {
  price: { min: number; max: number };
  sizes: string[];
  colors: { label: string; hex: string }[];
  ratings: number[];
};

export type Product = {
  _id: string;
  name: string;
  slug: string;
  description: string;
  category: Category | string;
  price: number;
  discountPrice: number;
  image: string;
  variants: Variant[];
  gender: "men" | "women" | "unisex";
  stock: number;
  isFeatured: boolean;
  isBestSellers: boolean;
  rating: number;
  reviewsCount: number;
  tag: string;
  publish: boolean;
  createdAt: string;
};

export type CartProduct = {
  _id: string;
  product: Product | string;
  variantId?: string;
  size?: string;
  quantity: number;
  priceAtPurchase: number;
  discountPriceAtPurchase?: number;
};

export type Cart = {
  _id: string;
  user: string;
  products: CartProduct[];
  subtotal: number;
  discountTotal: number;
  total: number;
};

export type Address = {
  _id: string;
  user: string;
  label: "Home" | "Work" | "Other";
  name: string;
  phone: string;
  addressLine1: string;
  addressLine2: string;
  zipCode: string;
  city: string;
  state: string;
  country: string;
  isDefault: boolean;
};

export type OrderProduct = {
  product: string | Product;
  quantity: number;
  price: number;
};

export type Order = {
  _id: string;
  user?: string;
  name?: string;
  email?: string;
  phone?: string;
  products: OrderProduct[];
  address: {
    name: string;
    addressLine1: string;
    addressLine2: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
    phone: string;
  };
  deliveryMethod: "standard" | "express" | "same-day";
  subtotal: number;
  deliveryCharge: number;
  totalAmount: number;
  paymentStatus: "pending" | "paid" | "failed";
  paymentType: "cod" | "card";
  paymentIntentId?: string;
  sessionId?: string;
  orderStatus: "processing" | "shipped" | "delivered";
  createdAt: string;
};

export type ReviewUser = {
  _id: string;
  name?: string;
};

export type Review = {
  _id: string;
  product: string;
  user: string | ReviewUser;
  rating: number;
  comment: string;
};

export type Wishlist = {
  _id: string;
  user: string;
  products: string[] | Product[];
};

/** `/wishlist/details` resolves every saved id into a full product. */
export type WishlistDetails = {
  _id: string;
  user: string;
  products: Product[];
};

export type Pagination = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type MapboxSuggestion = {
  mapboxId: string;
  primaryText: string;
  secondaryText: string;
  fullAddress: string;
  featureType: string;
};

export type ResolvedAddress = {
  addressLine1: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
};

export type ApiResponse<T = unknown> = {
  success: boolean;
  message: string;
  data?: T;
  token?: string;
  pagination?: Pagination;
  url?: string;
  orderId?: string;
  redirectUrl?: string;
};

export type SignUpPayload = {
  name: string;
  email: string;
  password: string;
};

export type LoginPayload = {
  email: string;
  password: string;
};

export type ResetPasswordPayload = {
  token: string;
  password: string;
};

export type UpdateProfilePayload = {
  name?: string;
  phone?: string;
};
