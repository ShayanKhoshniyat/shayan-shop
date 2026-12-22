import {useEffect, useRef, useState} from 'react';

import {Link} from '@tanstack/react-router';

import {useCartStore} from '../hooks/useCartStore';
import CartPanel from './CartPanel';
import HomeSectionLink from './HomeSectionLink';
import ProductGrid from './ProductGrid';
import ThemeToggle from './ThemeToggle';

import type {CarouselConfig, Category, Offer, Product, Shop} from '../types';

type HeaderProps = {
    shop: Shop;
    categories: Category[];
    query: string;
    onQuery: (value: string) => void;
    carousels: CarouselConfig[];
    products: Product[];
    searchResults: Product[];
    stockById: Record<number, number>;
    offerByProductId: Map<number, Offer>;
    categoryById: Map<number, Category>;
};

const faNumber = new Intl.NumberFormat('fa-IR');

export default function Header({
    shop,
    categories,
    query,
    onQuery,
    carousels,
    products,
    searchResults,
    stockById,
    offerByProductId,
    categoryById,
}: HeaderProps) {
    const [menuOpen, setMenuOpen] = useState(false);
    const [cartOpen, setCartOpen] = useState(false);
    const [categoriesOpen, setCategoriesOpen] = useState(false);

    const cartRef = useRef<HTMLDivElement>(null);
    const cartButtonRef = useRef<HTMLButtonElement>(null);
    const menuButtonRef = useRef<HTMLButtonElement>(null);
    const categoriesMenuRef = useRef<HTMLLIElement>(null);
    const categoriesButtonRef = useRef<HTMLButtonElement>(null);

    function closeNavigation() {
        setMenuOpen(false);
        setCategoriesOpen(false);
    }

    function closeCartAndRestoreFocus() {
        setCartOpen(false);
        cartButtonRef.current?.focus();
    }

    useEffect(() => {
        if (!cartOpen && !menuOpen && !categoriesOpen) return;

        function handleOutsideClick(event: PointerEvent) {
            if (
                cartOpen &&
                event.target instanceof Node &&
                !cartRef.current?.contains(event.target)
            ) {
                setCartOpen(false);
            }

            if (
                categoriesOpen &&
                event.target instanceof Node &&
                !categoriesMenuRef.current?.contains(event.target)
            ) {
                setCategoriesOpen(false);
            }
        }

        function handleEscape(event: KeyboardEvent) {
            if (event.key !== 'Escape') return;

            if (
                categoriesOpen &&
                !(cartOpen && cartRef.current?.contains(document.activeElement))
            ) {
                setCategoriesOpen(false);
                categoriesButtonRef.current?.focus();
                return;
            }

            const menuButton = menuButtonRef.current;
            if (
                menuOpen &&
                menuButton &&
                menuButton.getClientRects().length > 0 &&
                !(cartOpen && cartRef.current?.contains(document.activeElement))
            ) {
                closeNavigation();
                menuButton.focus();
            } else if (cartOpen) {
                closeCartAndRestoreFocus();
            }
        }

        document.addEventListener('pointerdown', handleOutsideClick);
        document.addEventListener('keydown', handleEscape);

        return () => {
            document.removeEventListener('pointerdown', handleOutsideClick);
            document.removeEventListener('keydown', handleEscape);
        };
    }, [cartOpen, menuOpen, categoriesOpen]);

    const cart = useCartStore((state) => state.lines);
    const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    const count = faNumber.format(itemCount);

    return (
        <header className='header' id='top'>
            <div id='top-bar'>
                <p id='top-bar-text'>{shop.notice}</p>
            </div>

            <div className='header-main'>
                <Link
                    id='main-logo'
                    to='/'
                    onClick={() => {
                        closeNavigation();
                        window.scrollTo({top: 0, behavior: 'smooth'});
                    }}
                    aria-label='سوپرمارکت شایان، بازگشت به بالای صفحه'
                >
                    <svg
                        viewBox='0 0 48 48'
                        width='44'
                        height='44'
                        aria-hidden='true'
                        focusable='false'
                    >
                        <rect width='48' height='48' rx='12' fill='#035efc' />
                        <path
                            d='M29 15H20.5C18 15 16 17 16 19.5S18 24 20.5 24H27.5C30 24 32 26 32 28.5S30 33 27.5 33H19'
                            fill='none'
                            stroke='#fff'
                            strokeWidth='3.5'
                            strokeLinecap='round'
                            strokeLinejoin='round'
                        />
                        <path
                            d='M21 15V33M27 15V33M21 24H27'
                            fill='none'
                            stroke='#f8c566'
                            strokeWidth='3'
                            strokeLinecap='round'
                            strokeLinejoin='round'
                        />
                    </svg>
                    <span>سوپرمارکت شایان</span>
                </Link>

                <div className='header-search'>
                    <div className='header-search-field'>
                        <span aria-hidden='true'>⌕</span>
                        <input
                            type='search'
                            id='search'
                            name='search'
                            value={query}
                            onChange={(event) => onQuery(event.target.value)}
                            aria-label='جست‌وجوی محصولات'
                            placeholder='نام محصول مورد نظر رو جست‌وجو کن...'
                        />
                        {query && (
                            <button
                                type='button'
                                className='search-clear'
                                onClick={() => onQuery('')}
                                aria-label='پاک کردن جست‌وجو'
                            >
                                ×
                            </button>
                        )}
                    </div>

                    {query.trim() && (
                        <div className='search-dropdown'>
                            <div className='search-dropdown-heading'>
                                <strong>نتایج جست‌وجو</strong>
                                <span>
                                    {faNumber.format(searchResults.length)}{' '}
                                    محصول
                                </span>
                            </div>

                            {searchResults.length > 0 ? (
                                <ProductGrid
                                    products={searchResults}
                                    stockById={stockById}
                                    offerByProductId={offerByProductId}
                                    categoryById={categoryById}
                                />
                            ) : (
                                <p className='search-empty'>
                                    محصولی با این نام پیدا نشد.
                                </p>
                            )}
                        </div>
                    )}
                </div>

                <div className='header-actions'>
                    <div className='header-cart' ref={cartRef}>
                        <Link to='/checkout' className='checkout-header-link' aria-label='تسویه حساب'>
                            <span className='checkout-icon' aria-hidden='true'>💵</span>
                            <span className='checkout-label'>تسویه حساب</span>
                        </Link>

                        <button
                            type='button'
                            id='cart'
                            ref={cartButtonRef}
                            aria-label={`سبد خرید، ${count} کالا`}
                            aria-expanded={cartOpen}
                            onClick={() => setCartOpen((open) => !open)}
                        >
                            <span aria-hidden='true'>🛒</span>
                            <span className='cart-label'>سبد خرید</span>
                            <span className='cart-count' id='cart-count'>
                                {count}
                            </span>
                        </button>

                        {cartOpen && (
                            <div className='cart-dropdown'>
                                <CartPanel
                                    products={products}
                                    onEmpty={closeCartAndRestoreFocus}
                                />
                            </div>
                        )}
                    </div>

                    <ThemeToggle />
                    <button
                        type='button'
                        id='menu-toggle'
                        ref={menuButtonRef}
                        className='menu-toggle'
                        aria-label='باز و بسته کردن منو'
                        aria-expanded={menuOpen}
                        onClick={() => {
                            if (menuOpen) closeNavigation();
                            else setMenuOpen(true);
                        }}
                    >
                        ☰
                    </button>
                </div>
            </div>

            <nav
                className={`main-nav${menuOpen ? ' menu-open' : ''}`}
                aria-label='منوی اصلی'
            >
                <ul className='main-nav-items' id='main-menu'>
                    <li className='all-categories-menu' ref={categoriesMenuRef}>
                        <button
                            type='button'
                            className='categories-links'
                            ref={categoriesButtonRef}
                            onClick={() => setCategoriesOpen((open) => !open)}
                            aria-expanded={categoriesOpen}
                            aria-controls='category-menu'
                        >
                            <span className='mobile-nav-emoji' aria-hidden='true'>🗂️</span>
                            همه دسته‌بندی‌ها
                        </button>

                        {categoriesOpen && (
                            <ul id='category-menu' className='categories-dropdown'>
                                {categories.map((category) => (
                                    <li key={category.id}>
                                        <Link
                                            to='/plp/$carouselId'
                                            params={{
                                                carouselId: carousels.find(
                                                    (carousel) => carousel.categoryId === category.id,
                                                )?.id ?? category.slug,
                                            }}
                                            search={{sort: 'default'}}
                                            onClick={closeNavigation}
                                        >
                                            {category.emoji} {category.name}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </li>

                    {shop.menu.map((item) => (
                        <li key={item.href}>
                            <HomeSectionLink
                                className='categories-links'
                                href={item.href}
                                onNavigate={closeNavigation}
                            >
                                <span className='mobile-nav-emoji' aria-hidden='true'>
                                    {carousels.find((carousel) => `#${carousel.id}` === item.href)?.emoji ?? '☎️'}
                                </span>
                                {item.label}
                            </HomeSectionLink>
                        </li>
                    ))}
                </ul>
            </nav>
        </header>
    );
}
