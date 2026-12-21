import { useQuery } from "@tanstack/react-query";
import { getReviewsByProduct } from "@/api/reviews";
import { queryKeys } from "@/lib/queryKeys";

export const useReviewsByProductQuery = (productId: string, page = 1) =>
  useQuery({
    queryKey: queryKeys.reviews(productId, page),
    queryFn: () => getReviewsByProduct(productId, page),
    enabled: !!productId,
  });
