import type {AppData, CarouselConfig, Offer, Product} from '../types';
import type {Context} from './context';

function isDefined<T>(value: T | undefined): value is T {
    return value !== undefined;
}

export function getCarouselProducts(
    carousel: CarouselConfig,
    context: Context,
): Product[] {
    if (carousel.source === 'offers') {
        return context.offers
            .map((offer: Offer) => context.productById.get(offer.productId))
            .filter(isDefined);
    }

    return context.products.filter(
        (product: Product): boolean =>
            product.categoryId === carousel.categoryId,
    );
}

export function getShopCarousels(data: AppData): CarouselConfig[] {
    const carousels = [...data.home.carousels];

    for (const category of data.categories) {
        if (carousels.some((carousel) => carousel.categoryId === category.id)) {
            continue;
        }

        carousels.push({
            id: category.slug,
            title: category.name,
            emoji: category.emoji,
            categoryId: category.id,
        });
    }

    return carousels;
}
