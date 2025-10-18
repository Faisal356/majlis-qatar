// tailwind.config.js
const tailwindConfig = {
    content: [
        "./pages/**/*.{js,ts,jsx,tsx}",
        "./components/**/*.{js,ts,jsx,tsx}",
        //"./app/**/*.{js,ts,jsx,tsx}", // in case you use App Router
        "./app/**/[locale]/**/*.{js,ts,jsx,tsx}",
    ],
    darkMode: 'class', // or 'media'
    theme: {
        extend: {
            fontFamily: {
                tajawal: ['var(--font-tajawal)', 'sans-serif'],
                naskh: ['var(--font-naskh-regular)', 'serif'],
                naskh: ['var(--font-naskh-medium)', 'serif'],
                naskh: ['var(--font-naskh-semibold)', 'serif'],
                naskh: ['var(--font-naskh-bold)', 'serif'],
                inter: ['var(--font-interRegular)', 'sans-serif'],
                interMedium: ['var(--font-interMedium)', 'sans-serif'],
                interSemiBold: ['var(--font-interSemiBold)', 'sans-serif'],
                interBold: ['var(--font-interBold)', 'sans-serif'],
            },
            colors: {
                mercury: 'var(--color-mercury)',
                disabled: 'var(--color-disabled)',
                main: 'var(--color-main)',
                cancel: 'var(--color-cancel)',
                btnsecondary: 'var(--color-btn-secondary)',
                harp: 'var(--color-harp)',
                monsoon: 'var(--color-monsoon)',
                vampire: 'var(--color-vampire)',
                cloud: 'var(--color-cloud)',
                smok: 'var(--color-smok)',
                wenge: 'var(--color-wenge)',
                berry: 'var(--color-berry)',
                iron: 'var(--color-iron)',
                zircon: 'var(--color-zircon)',
                rock: 'var(--color-rock)',
                haze: 'var(--color-haze)',
                pale: 'var(--color-pale)',
                liver: 'var(--color-liver)',
                pearl: 'var(--color-pearl)',
                gun: 'var(--color-gun)',
                amour: 'var(--color-amour)',
                pinklace: 'var(--color-pinklace)',
                dawn: 'var(--color-dawn)',
                rosy: 'var(--color-rosy)',
                mons: 'var(--color-mons)',
                wisp: 'var(--color-wisp)',
                darkprimary: 'var(--color-dark-primary)',
                darksecondary: 'var(--color-dark-secondary)',
                darkhprimary: 'var(--color-dark-half-primary)',
                darkhsecondary: 'var(--color-dark-half-secondary)',
                darkaprimary: 'var(--color-dark-active-primary)',
                darkasecondary: 'var(--color-dark-active-secondary)',
                darkcprimary: 'var(--color-dark-card-primary)',
                darkcsecondary: 'var(--color-dark-card-secondary)',
                darkinput: 'var(--color-dark-input)',
                textprimary:'var(--color-primary)',
                textsecondary:'var(--color-secondary)',
                textsemiprimary:'var(--color-semi-primary)'
            },
            boxShadow: {
                'custom': 'var(--shadow-custom)',
                'topbar': 'var(--shadow-topbar)',
                'card': 'var(--shadow-card)',
                'collapse': 'var(--shadow-collapse)'
            },
        },
    },
    // tailwind.config.js
    plugins: [require('@tailwindcss/line-clamp')],
}
export default tailwindConfig;