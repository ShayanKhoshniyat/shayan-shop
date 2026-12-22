import {useEffect, useRef} from 'react';

import {useRouterState} from '@tanstack/react-router';

import {buildContext} from '../../catalog/context';
import {filterProducts} from '../../catalog/filter-products';
import {useAppContext} from '../../context/useAppContext';
import CategoryNav from '../CategoryNav';
import HomeBanners from '../HomeBanners';
import HomeCarousels from '../HomeCarousels';
import ProductGrid from '../ProductGrid';
import SaleCountdown from '../SaleCountdown';

export default function HomePage() {
    const {loadState, selectedCategoryId, onPickCategory} = useAppContext();
    const hash = useRouterState({select: (state) => state.location.hash});
    const initialSection = useRef(hash);

    useEffect(() => {
        const section = initialSection.current;
        if (!section || loadState.status !== 'success') return;

        const frame = requestAnimationFrame(() => {
            document.getElementById(section)?.scrollIntoView({block: 'start'});
        });
        return () => cancelAnimationFrame(frame);
    }, [loadState.status]);

    if (loadState.status !== 'success') {
        return null;
    }

    const {data} = loadState;
    const {products, categories, stock} = data;

    const context = buildContext(data);

    const visibleProducts = filterProducts(products, selectedCategoryId, '');

    return (
        <main id='main' tabIndex={-1}>
            <HomeBanners home={data.home} />

            <SaleCountdown />

            <HomeCarousels data={data} />

            <CategoryNav
                categories={categories}
                selectedCategoryId={selectedCategoryId}
                onPick={onPickCategory}
            />

            <section className='page-section'>
                <h2 className='titles'>محصولات</h2>

                <ProductGrid
                    products={visibleProducts}
                    stockById={stock.items}
                    offerByProductId={context.offerByProductId}
                    categoryById={context.categoryById}
                />
            </section>
        </main>
    );
}
