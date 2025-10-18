"use client";
import React, { useState, useMemo } from "react";
import Modal from "@/components/Modal/Modal";
import { useTranslations } from "next-intl";
import { toast } from "react-toastify";
import { Check, X, Search } from "lucide-react";
import AuthService from "@/services/AuthService";
import useAuthStore from "@/store/useAuthStore";
import { setAndPersistUser } from "@/lib/utils";
import Loader from "../common/Loader";

/**
 * @typedef {Object} LocationModalProps
 * @property {boolean} show - Whether to show the modal
 * @property {Function} onClose - Function to call when modal is closed
 */

/**
 * Location selection modal component with search and flag images
 * @param {LocationModalProps} props
 */
const Location = ({ show, onClose }) => {
  const t = useTranslations();
  const { data, updateUser } = useAuthStore();;

  const [selectedLocation, setSelectedLocation] = useState(data?.location || "");
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const locationOptions = [
    // North America
    { value: "united_states", label: "United States", code: "US" },
    { value: "canada", label: "Canada", code: "CA" },
    { value: "mexico", label: "Mexico", code: "MX" },

    // Europe
    { value: "united_kingdom", label: "United Kingdom", code: "GB" },
    { value: "germany", label: "Germany", code: "DE" },
    { value: "france", label: "France", code: "FR" },
    { value: "italy", label: "Italy", code: "IT" },
    { value: "spain", label: "Spain", code: "ES" },
    { value: "netherlands", label: "Netherlands", code: "NL" },
    { value: "russia", label: "Russia", code: "RU" },
    { value: "poland", label: "Poland", code: "PL" },
    { value: "turkey", label: "Turkey", code: "TR" },
    { value: "ukraine", label: "Ukraine", code: "UA" },
    { value: "sweden", label: "Sweden", code: "SE" },
    { value: "norway", label: "Norway", code: "NO" },
    { value: "denmark", label: "Denmark", code: "DK" },
    { value: "finland", label: "Finland", code: "FI" },
    { value: "ireland", label: "Ireland", code: "IE" },
    { value: "portugal", label: "Portugal", code: "PT" },
    { value: "greece", label: "Greece", code: "GR" },
    { value: "austria", label: "Austria", code: "AT" },
    { value: "switzerland", label: "Switzerland", code: "CH" },
    { value: "belgium", label: "Belgium", code: "BE" },
    { value: "czech_republic", label: "Czech Republic", code: "CZ" },
    { value: "hungary", label: "Hungary", code: "HU" },
    { value: "romania", label: "Romania", code: "RO" },
    { value: "bulgaria", label: "Bulgaria", code: "BG" },
    { value: "croatia", label: "Croatia", code: "HR" },
    { value: "serbia", label: "Serbia", code: "RS" },
    { value: "bosnia_herzegovina", label: "Bosnia and Herzegovina", code: "BA" },

    // Asia
    { value: "china", label: "China", code: "CN" },
    { value: "japan", label: "Japan", code: "JP" },
    { value: "south_korea", label: "South Korea", code: "KR" },
    { value: "north_korea", label: "North Korea", code: "KP" },
    { value: "india", label: "India", code: "IN" },
    { value: "pakistan", label: "Pakistan", code: "PK" },
    { value: "bangladesh", label: "Bangladesh", code: "BD" },
    { value: "indonesia", label: "Indonesia", code: "ID" },
    { value: "thailand", label: "Thailand", code: "TH" },
    { value: "vietnam", label: "Vietnam", code: "VN" },
    { value: "philippines", label: "Philippines", code: "PH" },
    { value: "malaysia", label: "Malaysia", code: "MY" },
    { value: "singapore", label: "Singapore", code: "SG" },
    { value: "sri_lanka", label: "Sri Lanka", code: "LK" },
    { value: "nepal", label: "Nepal", code: "NP" },
    { value: "myanmar", label: "Myanmar", code: "MM" },
    { value: "cambodia", label: "Cambodia", code: "KH" },
    { value: "laos", label: "Laos", code: "LA" },
    { value: "mongolia", label: "Mongolia", code: "MN" },
    { value: "taiwan", label: "Taiwan", code: "TW" },
    { value: "hong_kong", label: "Hong Kong", code: "HK" },
    { value: "macau", label: "Macau", code: "MO" },
    { value: "bhutan", label: "Bhutan", code: "BT" },
    { value: "maldives", label: "Maldives", code: "MV" },
    { value: "brunei", label: "Brunei", code: "BN" },
    { value: "timor_leste", label: "Timor-Leste", code: "TL" },
    { value: "kazakhstan", label: "Kazakhstan", code: "KZ" },
    { value: "uzbekistan", label: "Uzbekistan", code: "UZ" },
    { value: "kyrgyzstan", label: "Kyrgyzstan", code: "KG" },
    { value: "tajikistan", label: "Tajikistan", code: "TJ" },
    { value: "turkmenistan", label: "Turkmenistan", code: "TM" },

    // Arabian/Middle East
    { value: "saudi_arabia", label: "Saudi Arabia", code: "SA" },
    { value: "uae", label: "United Arab Emirates", code: "AE" },
    { value: "qatar", label: "Qatar", code: "QA" },
    { value: "kuwait", label: "Kuwait", code: "KW" },
    { value: "bahrain", label: "Bahrain", code: "BH" },
    { value: "oman", label: "Oman", code: "OM" },
    { value: "yemen", label: "Yemen", code: "YE" },
    { value: "iraq", label: "Iraq", code: "IQ" },
    { value: "syria", label: "Syria", code: "SY" },
    { value: "lebanon", label: "Lebanon", code: "LB" },
    { value: "jordan", label: "Jordan", code: "JO" },
    { value: "palestine", label: "Palestine", code: "PS" },
    { value: "israel", label: "Israel", code: "IL" },
    { value: "iran", label: "Iran", code: "IR" },
    { value: "afghanistan", label: "Afghanistan", code: "AF" },
    { value: "cyprus", label: "Cyprus", code: "CY" },
    { value: "armenia", label: "Armenia", code: "AM" },
    { value: "azerbaijan", label: "Azerbaijan", code: "AZ" },
    { value: "georgia", label: "Georgia", code: "GE" },

    // Africa
    { value: "egypt", label: "Egypt", code: "EG" },
    { value: "south_africa", label: "South Africa", code: "ZA" },
    { value: "nigeria", label: "Nigeria", code: "NG" },
    { value: "kenya", label: "Kenya", code: "KE" },
    { value: "ethiopia", label: "Ethiopia", code: "ET" },
    { value: "ghana", label: "Ghana", code: "GH" },
    { value: "morocco", label: "Morocco", code: "MA" },
    { value: "algeria", label: "Algeria", code: "DZ" },
    { value: "tunisia", label: "Tunisia", code: "TN" },
    { value: "libya", label: "Libya", code: "LY" },
    { value: "sudan", label: "Sudan", code: "SD" },
    { value: "uganda", label: "Uganda", code: "UG" },
    { value: "tanzania", label: "Tanzania", code: "TZ" },
    { value: "zimbabwe", label: "Zimbabwe", code: "ZW" },
    { value: "botswana", label: "Botswana", code: "BW" },
    { value: "namibia", label: "Namibia", code: "NA" },
    { value: "zambia", label: "Zambia", code: "ZM" },
    { value: "angola", label: "Angola", code: "AO" },
    { value: "mozambique", label: "Mozambique", code: "MZ" },
    { value: "madagascar", label: "Madagascar", code: "MG" },
    { value: "cameroon", label: "Cameroon", code: "CM" },
    { value: "ivory_coast", label: "Ivory Coast", code: "CI" },
    { value: "senegal", label: "Senegal", code: "SN" },
    { value: "mali", label: "Mali", code: "ML" },
    { value: "burkina_faso", label: "Burkina Faso", code: "BF" },
    { value: "rwanda", label: "Rwanda", code: "RW" },
    { value: "democratic_republic_congo", label: "Democratic Republic of Congo", code: "CD" },
    { value: "republic_congo", label: "Republic of Congo", code: "CG" },

    // Oceania
    { value: "australia", label: "Australia", code: "AU" },
    { value: "new_zealand", label: "New Zealand", code: "NZ" },
    { value: "fiji", label: "Fiji", code: "FJ" },
    { value: "papua_new_guinea", label: "Papua New Guinea", code: "PG" },
    { value: "samoa", label: "Samoa", code: "WS" },
    { value: "tonga", label: "Tonga", code: "TO" },
    { value: "vanuatu", label: "Vanuatu", code: "VU" },
    { value: "solomon_islands", label: "Solomon Islands", code: "SB" },

    // South America
    { value: "brazil", label: "Brazil", code: "BR" },
    { value: "argentina", label: "Argentina", code: "AR" },
    { value: "colombia", label: "Colombia", code: "CO" },
    { value: "chile", label: "Chile", code: "CL" },
    { value: "peru", label: "Peru", code: "PE" },
    { value: "venezuela", label: "Venezuela", code: "VE" },
    { value: "ecuador", label: "Ecuador", code: "EC" },
    { value: "bolivia", label: "Bolivia", code: "BO" },
    { value: "paraguay", label: "Paraguay", code: "PY" },
    { value: "uruguay", label: "Uruguay", code: "UY" },
    { value: "guyana", label: "Guyana", code: "GY" },
    { value: "suriname", label: "Suriname", code: "SR" },

    // Central America & Caribbean
    { value: "guatemala", label: "Guatemala", code: "GT" },
    { value: "belize", label: "Belize", code: "BZ" },
    { value: "honduras", label: "Honduras", code: "HN" },
    { value: "el_salvador", label: "El Salvador", code: "SV" },
    { value: "nicaragua", label: "Nicaragua", code: "NI" },
    { value: "costa_rica", label: "Costa Rica", code: "CR" },
    { value: "panama", label: "Panama", code: "PA" },
    { value: "cuba", label: "Cuba", code: "CU" },
    { value: "jamaica", label: "Jamaica", code: "JM" },
    { value: "haiti", label: "Haiti", code: "HT" },
    { value: "dominican_republic", label: "Dominican Republic", code: "DO" },
    { value: "puerto_rico", label: "Puerto Rico", code: "PR" },
    { value: "trinidad_tobago", label: "Trinidad and Tobago", code: "TT" },
    { value: "barbados", label: "Barbados", code: "BB" },

    { value: "other", label: "Other", code: null }
  ];

  // Filter locations based on search query
  const filteredLocations = useMemo(() => {
    if (!searchQuery.trim()) return locationOptions;

    return locationOptions.filter(option =>
      option.label.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery]);

  const handleSave = async () => {
    if (!selectedLocation) {
      toast.error(t("Main.ProfileSettings.SelectLocation"));
      return;
    }

    setLoading(true);
    try {
      const res = await AuthService.changeProfile({
        location: selectedLocation
      });

      if (res?.status === "success") {
       toast.success(t("Main.ProfileSettings.LocationUpdate"));
        updateUser({ location: selectedLocation })
        onClose();
      }
    } catch (error) {
      toast.error(t("Main.ProfileSettings.FailUpdateLocation"));
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setSelectedLocation(data?.location || "");
    setSearchQuery("");
    onClose();
  };

  const handleLocationSelect = (locationValue) => {
    setSelectedLocation(locationValue);
  };

  // Function to get flag image URL
  const getFlagUrl = (countryCode) => {
    if (!countryCode) return null;
    return `https://flagcdn.com/w40/${countryCode.toLowerCase()}.png`;
  };

  // Fallback flag component for when image fails to load
  const FlagImage = ({ countryCode, countryName, className = "w-6 h-4" }) => {
    const [imageError, setImageError] = useState(false);

    if (!countryCode || imageError) {
      return (
        <div className={`${className} bg-gray-200 dark:bg-gray-900 rounded flex items-center justify-center text-xs text-gray-500 dark:text-white`}>
          {countryCode || "🌍"}
        </div>
      );
    }

    return (
      <img
        src={getFlagUrl(countryCode)}
        alt={`${countryName} flag`}
        className={`${className} object-cover rounded shadow-sm`}
        onError={() => setImageError(true)}
        loading="lazy"
      />
    );
  };

  return (
    <Modal
      show={show}
      maxWidth="md"
      onClose={handleClose}
      modalTitle={
        <div className="flex items-center justify-between w-full">
          <h2 className="text-xl font-bold text-black dark:text-white">
            {t("Main.ProfileSettings.Location")}
          </h2>
        </div>
      }
    >
      <div className="px-6 pt-4 pb-6">
        <p className="text-gray-500 dark:text-white mb-4 text-sm">
          {t("Main.ProfileSettings.SelectLocation")}
        </p>

        {/* Search Input */}
        <div className="relative mb-4">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400 dark:text-white" />
          </div>
          <input
            type="text"
            placeholder={t('Main.ProfileSettings.SearchCountries')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="block w-full pl-10 pr-3 py-2 border dark:text-white border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#870037] focus:border-transparent"
          />
        </div>

        {/* Location Options */}
        <div className="space-y-0 max-h-80 overflow-y-auto mb-6">
          {filteredLocations.length === 0 ? (
            <div className="text-center py-8 text-gray-500 dark:text-white">
              {t("Main.ProfileSettings.NoCountry")}"{searchQuery}"
            </div>
          ) : (
            filteredLocations.map((option) => (
              <div key={option.value}>
                <div
                  onClick={() => handleLocationSelect(option.value)}
                  className={`
                    flex items-center justify-between py-3 px-3 cursor-pointer transition-all duration-200 rounded-lg
                    ${selectedLocation === option.value
                      ? 'bg-[#870037]/10 border border-[#870037]'
                      : 'hover:bg-gray-50 dark:hover:bg-[#2A3236] border border-transparent'
                    }
                  `}
                >
                  <div className="flex items-center gap-3">
                    <FlagImage
                      countryCode={option.code}
                      countryName={option.label}
                      className="w-6 h-4"
                    />
                    <span className={`
                      text-base
                      ${selectedLocation === option.value
                        ? 'text-[#870037] font-medium'
                        : 'text-gray-800 dark:text-white'
                      }
                    `}>
                      {option.label}
                    </span>
                  </div>
                  {selectedLocation === option.value && (
                    <Check
                      size={18}
                      className="text-[#870037]"
                    />
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Buttons */}
        <div className="flex justify-end space-x-3 pt-4">
          <button
            onClick={handleClose}
            disabled={loading}
            className="px-6 py-2 bg-gray-200 text-black rounded-full hover:bg-gray-300 transition-colors disabled:opacity-50 font-medium"
          >
            {t('Main.Cancel')}
          </button>
          <button
            onClick={handleSave}
            disabled={loading || !selectedLocation}
            className="px-6 py-2 bg-[#870037] text-white rounded-full hover:bg-[#6d002c] transition-colors disabled:opacity-50 flex items-center gap-2 font-medium"
          >
            {loading ? (
              <Loader />
            ) : (
              t("Main.Save")
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default Location;