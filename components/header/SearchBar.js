import { useEffect, useState } from "react";
import Search from "@/components/icons/Search";
import Link from "next/link";
import useGlobalStore from "@/store/useGlobalStore";
import { globalSearch, searchSuggestion } from "@/services/CommunityService";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import Loader from "../common/Loader";
import { useLocale, useTranslations } from "next-intl";

const style = {
  wrapper: "relative",
  inputWrapper:
    "rounded-xl flex w-[100%] lg:w-[500px] items-center space-x-3 text-sm placeholder:text-monsoon border border-rock dark:border-[#2c2c2c] bg-rock dark:bg-dark-primary p-3",
  search: "text-[#878A8C] dark:text-black",
  input: "bg-transparent text-sm focus:outline-none w-3/4 h-5",
  dropdown:
    "absolute h-auto overflow-y-auto top-full mt-2 ltr:left-0 ltr:right-0 w-[100%] lg:w-[500px] bg-white dark:bg-dark-card-primary rounded-b-xl shadow-custom z-50 p-4 max-h-[400px] overflow-y-auto scrollbar-hide",
  sectionTitle: "text-sm font-semibold text-[#444] dark:text-white mt-2 mb-1",
  suggestion:
    "text-sm text-black dark:text-white flex items-center gap-3 hover:bg-gray-100 dark:hover:bg-dark-active-primary cursor-pointer px-2 py-3 rounded",
};

const SearchBar = ({ placeholder = "" }) => {
  const router = useRouter();
  const [isFocused, setIsFocused] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [communities, setCommunities] = useState([]);
  const [searchValue, setSearchValue] = useState("");
  const [debouncedValue, setDebouncedValue] = useState("");
  const locale = useLocale();
  const t = useTranslations();

  const { setSearchData } = useGlobalStore();

  const handleSearch = (e) => {
    setSearchValue(e.target.value);
  };

  // Debounce input
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(searchValue.trim());
    }, 1000);

    return () => clearTimeout(handler);
  }, [searchValue]);

  // On debounced value change, set global state & route to search page
  useEffect(() => {
    if (debouncedValue) {
      setSearchData(debouncedValue);
    }
  }, [debouncedValue]);

  // Fetch suggestions on debounced input
  useEffect(() => {
    const suggestionSearch = async () => {
      if (!debouncedValue) return;
      setIsLoading(true);
      try {
        const res = await searchSuggestion(debouncedValue);
        const {
          suggestedKeywords = [],
          trendingKeywords = [],
          communities = [],
        } = res?.data || {};
        setSuggestions([...suggestedKeywords, ...trendingKeywords]);
        setCommunities(communities);
      } catch (error) {
        toast.error(t("PopUp.FailedSuggestion"));
      }finally{
        setIsLoading(false);
      }
    };
    suggestionSearch();
  }, [debouncedValue]);

  const communityHandler = (name) => {
    router.push(`/${locale}/search?query=${encodeURIComponent(name)}`);
    setSearchValue(name);
  };

  const suggestionHandler = (keyword) => {
    router.push(`/${locale}/search?query=${encodeURIComponent(keyword)}`);
    setSearchValue(keyword);
  };

  return (
    <div className={style.wrapper}>
      <div className={style.inputWrapper}>
        <Search />
        <input
          className={style.input}
          name="searchValue"
          type="text"
          placeholder={placeholder}
          value={searchValue}
          onChange={handleSearch}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setTimeout(() => setIsFocused(false), 200)}
        />
        {isLoading && <Loader spinnerColor="border-gray-900 dark:border-white"/>}
      </div>

      {isFocused && (suggestions.length > 0 || communities.length > 0) && (
        <div className={style.dropdown}>
          {suggestions.map((keyword, i) => (
            <div
              onMouseDown={() => suggestionHandler(keyword)}
              key={`keyword-${i}`}
              className={style.suggestion}
            >
              <Search className="w-4 h-4" />
              <span>{keyword}</span>
            </div>
          ))}

          {communities.length > 0 && (
            <>
              <div className={style.sectionTitle}>Communities</div>
              {communities.map((c, i) => (
                <div
                  onMouseDown={() => communityHandler(c.name)}
                  key={`c-${i}`}
                  className={style.suggestion}
                >
                  <img
                    src={c.iconUrl}
                    alt={c.name}
                    className="w-6 h-6 rounded-full"
                  />
                  <div>
                    <p className="font-medium">{c.name}</p>
                    <p className="text-xs text-gray-500">
                      {c.memberCount} followers
                    </p>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchBar;
