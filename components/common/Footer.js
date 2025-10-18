import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";

const Footer = () => {
  const t = useTranslations();
  const locale = useLocale();
  return (
    <div className="flex items-center justify-center my-20 w-full gap-2 text-xs text-gray-400 flex-wrap">
      <p className="flex items-center gap-2">
        <Link href={`about-us`} className="hover:text-berry ">
          {t("Main.Footer.MajlisRules")}
        </Link>
        <Link href={`privacy-policy`} className="hover:text-berry ">
          {t("Auth.PrivacyPolicy")}
        </Link>
        <Link href={`majlis-terms-and-conditions`} className="hover:text-berry ">
          {t("Main.Footer.UserAgreement")}
        </Link>
      </p>

      <span className="hover:text-berry ">
        {" "}
        {t("Main.Footer.Copyright", { year: new Date().getFullYear() })}
      </span>
    </div>
  );
};
export default Footer;
