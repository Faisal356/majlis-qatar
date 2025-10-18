import "../globals.css";
import HeaderClientWrapper from "@/components/header/HeaderClientWrapper";
import { NextIntlClientProvider } from "next-intl";
import SideBarWrapper from "@/components/sidebar/SideBarWrapper";
import QueryProvider from "@/components/providers/queryProviders";
import { ToastContainer } from "react-toastify";
import { ThemeProvider } from "next-themes";
import { GoogleOAuthProvider } from "@react-oauth/google";
import FCMListener from "@/components/common/FCMListerner";
import ComponentInitializer from "@/components/common/componentInitializer";
import BPProvider from "@/components/common/BPProvider";

export const metadata = {
  title: "Majlis",
  description: "Majlis - Your Community Platform",
};

export default async function RootLayout({ children, params }) {
  const { locale } = await params;
  const dir = locale === "en" ? "ltr" : "rtl";

  return (
    <html lang={locale} dir={dir} suppressHydrationWarning>
      <body
        className={`bg-white ${
          dir === "rtl" ? "font-naskh" : "font-interRegular"
        }`}
      >
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <GoogleOAuthProvider clientId={process.env.NEXT_PUBLIC_GOOGLE_AUTH_CLIENT}>
            <NextIntlClientProvider locale={locale}>
              <FCMListener locale={locale} />
              <QueryProvider>
                <BPProvider>
                  <div className="w-full">
                    <HeaderClientWrapper />
                    <main className="ltr:lg:pl-[20.5%] px-4 md:px-0 rtl:lg:pr-[20.5%] transition-all duration-300">
                      <SideBarWrapper />
                      <ComponentInitializer />
                      {children}
                    </main>
                    <ToastContainer
                      position="top-right"
                      autoClose={2000}
                      hideProgressBar
                      rtl={dir === "rtl"}
                      theme="light"
                      className="z-[-9999]"
                    />
                  </div>
                </BPProvider>
              </QueryProvider>
            </NextIntlClientProvider>
          </GoogleOAuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
