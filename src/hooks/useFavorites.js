import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export function useFavorites(userEmail) {
  const queryClient = useQueryClient();

  const { data: favorites = [] } = useQuery({
    queryKey: ['favorites', userEmail],
    queryFn: () => base44.entities.Favorite.filter({ user_email: userEmail }),
    enabled: !!userEmail,
  });

  const isFavorite = (listingId) => favorites.some(f => f.listing_id === listingId);

  const toggleMutation = useMutation({
    mutationFn: async ({ listing }) => {
      const existing = favorites.find(f => f.listing_id === listing.id);
      if (existing) {
        await base44.entities.Favorite.delete(existing.id);
        return { action: 'removed' };
      } else {
        await base44.entities.Favorite.create({
          user_email: userEmail,
          listing_id: listing.id,
          listing_title: listing.title,
          listing_type: listing.listing_type,
          listing_category: listing.category,
        });
        return { action: 'added' };
      }
    },
    onSuccess: ({ action }) => {
      queryClient.invalidateQueries({ queryKey: ['favorites', userEmail] });
      toast.success(action === 'added' ? 'Añadido a favoritos' : 'Eliminado de favoritos');
    },
  });

  const toggle = (listing) => {
    if (!userEmail) {
      base44.auth.redirectToLogin();
      return;
    }
    toggleMutation.mutate({ listing });
  };

  return { favorites, isFavorite, toggle, isLoading: toggleMutation.isPending };
}