import {Link, useRouterState} from '@tanstack/react-router';

import type {CSSProperties, ReactNode} from 'react';

type HomeSectionLinkProps = {
    href: string;
    children: ReactNode;
    className?: string;
    id?: string;
    style?: CSSProperties;
    onNavigate?: () => void;
};

export default function HomeSectionLink({
    href,
    children,
    className,
    id,
    style,
    onNavigate,
}: HomeSectionLinkProps) {
    const location = useRouterState({select: (state) => state.location});

    if (!href.startsWith('#') || href === '#') {
        return (
            <a href={href} className={className} id={id} style={style}>
                {children}
            </a>
        );
    }

    const section = href.slice(1);
    return (
        <Link
            to='/'
            hash={section}
            hashScrollIntoView={{behavior: 'smooth', block: 'start'}}
            className={className}
            id={id}
            style={style}
            onClick={(event) => {
                if (
                    event.button !== 0 ||
                    event.ctrlKey ||
                    event.metaKey ||
                    event.shiftKey ||
                    event.altKey
                ) {
                    return;
                }
                onNavigate?.();

                if (location.pathname === '/' && location.hash === section) {
                    event.preventDefault();
                    document.getElementById(section)?.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start',
                    });
                }
            }}
        >
            {children}
        </Link>
    );
}
