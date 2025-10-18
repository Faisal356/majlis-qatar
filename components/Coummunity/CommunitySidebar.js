import { memo, useEffect, useRef, useState } from "react";
import HRLine from "@/components/common/HRLine";
import { timeAgo } from "@/lib/utils";
import { useLocale, useTranslations } from "next-intl";
import { formatCompactNumber } from "@/lib/utils";
import {
  FileText,
  Lock,
  Plus,
  Mail,
  ChevronRight,
  Edit2,
  Lightbulb,
  Wrench,
  MessageSquare,
  Leaf,
} from "lucide-react";
import Link from "next/link";

const CommunitySidebar = memo(({ community, trending,id }) => {
  const t = useTranslations();
  const sidebarRef = useRef(null);
  const [isFixed, setIsFixed] = useState(false);
  const locale = useLocale();

  useEffect(() => {
    const handleResize = () => {
      if (sidebarRef.current) {
        const sidebarHeight = sidebarRef.current.offsetHeight;
        const windowHeight = window.innerHeight;

        setIsFixed(sidebarHeight <= windowHeight);
      }
    };

    handleResize(); // run on mount
    window.addEventListener("resize", handleResize); // run on resize
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <aside
      className="hidden lg:block sticky top-20 w-72 max-h-[calc(100vh-5rem)] 
  overflow-y-auto bg-wisp dark:bg-dark-card-secondary space-y-4 py-4 rounded-lg scrollbar-hide"
    >
      {/* Community Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            NextGenAIY
          </h2>
          <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors">
            <Edit2 size={18} className="text-gray-600 dark:text-gray-400" />
          </button>
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed mb-3">
          The future of artificial intelligence — today. Join the discussion on
          AI agents, generative models, workflow automation, and how AI is
          reshaping work, creativity, and life.{" "}
          <Lightbulb size={16} className="inline text-yellow-500" />
        </p>
      </div>

      {/* Created and Private Info */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 mb-2">
          <FileText size={16} />
          <span>Created Oct 13, 2025</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
          <Lock size={16} />
          <span>Private</span>
        </div>
      </div>

      {/* Add Community Guide Button */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <button className="w-full py-2 px-4 border-2 border-gray-300 dark:border-gray-600 rounded-full text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center justify-center gap-2">
          <Plus size={18} />
          {t("Main.AddCommunityGuide")}
        </button>
      </div>

      {/* Insights Section */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
            {t("Main.Insights")}
          </h3>
          <button className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white">
            {t("Main.PastWeek")}
            <ChevronRight size={14} />
          </button>
        </div>
        <div className="flex gap-8">
          <div>
            <div className="text-sm font-bold text-gray-900 dark:text-white">
              0
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              {t("Main.Visitors")}
            </div>
          </div>
          <div>
            <div className="text-sm font-bold text-gray-900 dark:text-white">
              0
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              {t("Main.Contributions")}
            </div>
          </div>
        </div>
      </div>

      {/* Moderators Section */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide mb-4">
          {t("Main.Moderators")}
        </h3>

        {/* Message Mods Button */}
        <button className="w-full py-2 px-4 bg-gray-100 dark:bg-gray-700 rounded-full text-gray-900 dark:text-white font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors flex items-center justify-center gap-2 mb-4">
          <Mail size={18} />
          {t("Main.ModMessage")}
        </button>

        {/* Invite Mod */}
        <button className="w-full py-2 px-4 flex items-center gap-3 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors mb-3">
          <div className="w-8 h-8 rounded-full border-2 border-dashed border-gray-300 dark:border-gray-600 flex items-center justify-center">
            <Plus size={16} className="text-gray-400" />
          </div>
          <span className="font-medium">{t("InviteMod")}</span>
        </button>

        {/* Moderator */}
        <div className="flex items-center gap-3 py-3 px-4 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors mb-3">
          <div className="w-8 h-8 rounded-full bg-teal-400 flex items-center justify-center">
            <div className="w-6 h-6 rounded-full bg-teal-500"></div>
          </div>
          <span className="text-gray-900 dark:text-white font-medium">
            u/No-Somewhere-7854
          </span>
        </div>

        {/* View All Moderators */}
        <Link href={`/communities/${id}/moderator`} className="w-full py-2 px-4 bg-gray-100 dark:bg-gray-700 rounded-full text-gray-900 dark:text-white font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
          {t("Main.ViewAllModerator")}
        </Link>
      </div>

      {/* Community Settings */}
      <div className="p-4">
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide mb-4">
          {t("Main.CommunitySetting")}
        </h3>

        {/* Community Appearance */}
        <button className="w-full py-2 px-4 flex items-center justify-between text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors mb-3">
          <span className="font-normal text-gray-600 dark:text-gray-400">
            {t("Main.CommunityApperance")}
          </span>
          <Edit2 size={18} className="text-gray-600 dark:text-gray-400" />
        </button>

        {/* Edit Widgets Button */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full py-2 mt-2 text-sm rounded-full border 
                       border-mercury dark:border-gray-400 
                       bg-white hover:bg-gray-100 
                       dark:bg-dark-card-secondary dark:hover:bg-dark-card-primary 
                       text-berry dark:text-white transition"
        >
          {t("Main.EditWidget")}
        </button>
      </div>
    </aside>
  );
});

CommunitySidebar.displayName = "CommunitySidebar";

export default CommunitySidebar;
