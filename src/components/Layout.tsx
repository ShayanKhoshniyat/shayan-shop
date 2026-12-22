import {Outlet} from '@tanstack/react-router';

import {getShopCarousels} from '../catalog/carousel-products';
import {buildContext} from '../catalog/context';
import {filterProducts} from '../catalog/filter-products';
import {useAppContext} from '../context/useAppContext';
import {useThemeStore} from '../hooks/useThemeStore';
import Footer from './Footer';
import Header from './Header';
import LoadStateView from './LoadStateView';
import ThemeToggle from './ThemeToggle';

export default function Layout() {
    const {loadState, retry, query, onQuery} = useAppContext();

    const theme = useThemeStore((state) => state.theme);

    if (loadState.status !== 'success') {
        return (
            <div className='app' data-theme={theme}>
                <div className='load-state-theme-toggle'>
                    <ThemeToggle />
                </div>

                <LoadStateView loadState={loadState} onRetry={retry} />
            </div>
        );
    }

    const {data} = loadState;
    const context = buildContext(data);
    const searchResults = filterProducts(data.products, null, query);

    return (
        <div className='app' data-theme={theme}>
            <a className='skip-link' href='#main'>
                رفتن به محتوای اصلی
            </a>

            <Header
                shop={data.shop}
                categories={data.categories}
                query={query}
                onQuery={onQuery}
                carousels={getShopCarousels(data)}
                products={data.products}
                searchResults={searchResults}
                stockById={context.stockById}
                offerByProductId={context.offerByProductId}
                categoryById={context.categoryById}
            />

            <Outlet />

            <Footer data={data} />
        </div>
    );
}
