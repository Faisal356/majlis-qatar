'use client';
import Link from 'next/link';
import {usePathname} from 'next/navigation';

const NavLink = ({href, icon: Icon, label, color, fontWeight = 'font-semibold', size='',width}) => {
    const pathname = usePathname();
    const locale = pathname.split('/')[1] || 'ar';
    const isActive = pathname === `/${locale}${href}`;

    return (
        <Link
            href={href}
            className={`group flex items-center px-4 py-3 ${width} rounded-lg transition-colors duration-150 ${
                isActive
                    ? `text-black dark:text-white dark:bg-[#2A3236] bg-rock  ${fontWeight}`
                    : `${color} hover:font-semibold hover:bg-rock dark:hover:bg-[#2A3236]`
            }`}
        >
            {Icon && <Icon/>}
            <span className={`ms-4 group-hover:text-black dark:group-hover:text-white ${size}`}>{label}</span>
        </Link>
    );
}
export default NavLink