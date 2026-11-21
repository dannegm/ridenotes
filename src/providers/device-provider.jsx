import { useEffect } from 'react';
import { useLocation } from '@tanstack/react-router';
import { isIphonePwa } from '@/helpers/pwa';
import { parseUA } from '@/helpers/ua-parser';

const toSlug = name => name.split(/[\s/]/)[0].toLowerCase();

const toPageSlug = pathname => {
    if (pathname === '/') return 'home';
    return pathname.split('/')[1] || 'home';
};

export const DeviceProvider = ({ children }) => {
    const { pathname } = useLocation();

    useEffect(() => {
        const { browser, os, device } = parseUA(navigator.userAgent);
        document.documentElement.setAttribute(
            'data-browser',
            browser ? toSlug(browser.name) : 'unknown',
        );
        document.documentElement.setAttribute('data-os', os ? toSlug(os.name) : 'unknown');
        document.documentElement.setAttribute('data-device', device);
        document.documentElement.setAttribute(
            'data-touch',
            window.matchMedia('(pointer: coarse)').matches,
        );
        document.documentElement.setAttribute('data-iphone-pwa', isIphonePwa());
    }, []);

    useEffect(() => {
        const isField = el => el instanceof HTMLElement && el.matches('input, textarea');
        const setTyping = value => document.documentElement.setAttribute('data-typing', value);
        const onFocusIn = e => isField(e.target) && setTyping(true);
        const onFocusOut = e => isField(e.target) && setTyping(false);
        document.addEventListener('focusin', onFocusIn);
        document.addEventListener('focusout', onFocusOut);
        return () => {
            document.removeEventListener('focusin', onFocusIn);
            document.removeEventListener('focusout', onFocusOut);
        };
    }, []);

    useEffect(() => {
        document.documentElement.setAttribute('data-page', toPageSlug(pathname));
    }, [pathname]);

    return children;
};
