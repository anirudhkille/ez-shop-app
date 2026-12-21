export type AssistantProduct = {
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

export type AssistantMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  products?: AssistantProduct[];
  error?: boolean;
};

export type AssistantChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export type AssistantMetaEvent = {
  products: AssistantProduct[];
};

export type AssistantTokenEvent = {
  text: string;
};

export type AssistantDoneEvent = {
  text: string;
};

export type AssistantErrorEvent = {
  message: string;
  code?: string;
};

export type AssistantStreamHandlers = {
  signal?: AbortSignal;
  onMeta?: (event: AssistantMetaEvent) => void;
  onToken?: (event: AssistantTokenEvent) => void;
  onDone?: (event: AssistantDoneEvent) => void;
  onError?: (event: AssistantErrorEvent) => void;
};
