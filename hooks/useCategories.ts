import { useQuery } from "@tanstack/react-query";
import { getCategories } from "@/api/categories";
import { queryKeys } from "@/lib/queryKeys";

export const useCategoriesQuery = () =>
  useQuery({
    queryKey: queryKeys.categories(),
    queryFn: getCategories,
  });
