export type TAssistantProduct = {
  _id: string;
  name: string;
  slug: string;
  image: string;
  imageAlt?: string;
  price: number;
  discountPrice?: number;
  rating: number;
  reviewsCount: number;
  tag?: string;
  category?: string;
  colors: string[];
  sizes: string[];
};

export type TAssistantMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  products?: TAssistantProduct[];
  error?: boolean;
};

export type TAssistantChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export type TAssistantMetaEvent = {
  products: TAssistantProduct[];
};

export type TAssistantTokenEvent = {
  text: string;
};

export type TAssistantDoneEvent = {
  text: string;
};

export type TAssistantErrorEvent = {
  message: string;
  code?: string;
};

export type TAssistantStreamHandlers = {
  signal?: AbortSignal;
  onMeta?: (event: TAssistantMetaEvent) => void;
  onToken?: (event: TAssistantTokenEvent) => void;
  onDone?: (event: TAssistantDoneEvent) => void;
  onError?: (event: TAssistantErrorEvent) => void;
};
