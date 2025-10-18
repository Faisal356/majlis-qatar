"use client";

import React, { useEffect, useState } from "react";
import Modal from "@/components/Modal/Modal";
import Button from "../common/Button";
import HRLine from "./HRLine";
import { addModeratorToCommunity, getCommunityUSers } from "@/services/CommunityService";
import { timeAgo } from "@/lib/utils";
import { toast } from "react-toastify";
import Loader from "./Loader";

// --- Helper Components ---

const Checkbox = ({ label, description, checked, onChange }) => (
  <div className="flex items-start gap-3 p-3 sm:p-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors cursor-pointer rounded-lg">
    <input
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)} // ✅ crucial fix
      className="w-7 h-7 mt-1 text-blue-600 bg-gray-100 border-gray-300 rounded dark:bg-gray-700 dark:border-gray-600"
    />
    <div className="flex flex-col">
      <label className="text-sm sm:text-base font-semibold text-black dark:text-white">
        {label}
      </label>
      <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
        {description}
      </p>
    </div>
  </div>
);

const SearchInput = ({ placeholder, value, onChange }) => (
  <div className="relative mx-4 sm:mx-6 mt-3 mb-3 sm:mt-4 sm:mb-2">
    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
      <svg
        className="w-5 h-5 text-gray-500 dark:text-gray-400"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
        />
      </svg>
    </div>
    <input
      type="text"
      value={value}
      onChange={onChange}
      className="block w-full p-3 pl-10 text-sm sm:text-base text-black border border-gay-300 rounded-full bg-white focus:ring-berry focus:border-berry dark:bg-gray-900 dark:border-gray-700 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500 shadow-sm"
      placeholder={placeholder}
    />
  </div>
);

const UserDropdown = ({ users, onSelect }) => (
  <div className="mx-4 sm:mx-6 mt-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-md max-h-56 sm:max-h-60 overflow-y-auto">
    {users.map((user) => (
      <div
        key={user.userId}
        onClick={() => onSelect(user)}
        className="flex items-center gap-3 px-4 py-2 sm:py-3 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
      >
        <img
          src={user.userProfile}
          alt={user.userName}
          className="w-8 h-8 sm:w-9 sm:h-9 rounded-full"
        />
        <span className="text-sm sm:text-base font-medium text-gray-900 dark:text-white truncate">
          {user.userName}
        </span>
      </div>
    ))}
  </div>
);

const SelectedUserCard = ({ user, onRemove }) => (
  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl mx-4 sm:mx-6 mt-3 p-4 gap-3 sm:gap-0">
    <div className="flex items-center gap-3">
      <img
        src={user.userProfile}
        alt={user.userName}
        className="w-10 h-10 sm:w-12 sm:h-12 rounded-full"
      />
      <div>
        <p className="text-sm sm:text-base font-semibold text-gray-900 dark:text-white">
          {user.userName}
        </p>
        <div className="text-xs text-gray-500 dark:text-gray-400 flex flex-wrap gap-3 mt-1">
          <span>Created: {timeAgo(user.joinedAt)}</span>
        </div>
      </div>
    </div>
    <button
      onClick={onRemove}
      className="self-end sm:self-auto text-gray-400 hover:text-red-500 transition-colors"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="w-5 h-5"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M6 18L18 6M6 6l12 12"
        />
      </svg>
    </button>
  </div>
);

// --- Main Component ---

const InviteModModal = ({ show, onClose, onInvite, id , setInvitedUser }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [permissions, setPermissions] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [modUsers, setModUsers] = useState([]);
  const [debouncedValue, setDebouncedValue] = useState("");
  const [loading, setLoading] = useState(false);

  const moderatorContent = {
    userId: selectedUser?.userId,
    username: selectedUser?.userName,
    userProfile: selectedUser?.userProfile,
    permissions: permissions,
  };

  useEffect(() => {
    const getModUsers = async () => {
      try {
        const res = await getCommunityUSers(id);
        setModUsers(res?.data);
      } catch (err) {
        console.log(err);
      }
    };
    getModUsers();
  }, []);

  const handlePermissionChange = (key, checked) => {
    setPermissions((prev) => {
      if (checked) {
        // Add the permission if not already present
        return [...new Set([...prev, key])];
      } else {
        // Remove the permission if it exists
        return prev.filter((item) => item !== key);
      }
    });
  };


  const handleInvite = async () => {
    setLoading(true);
    try {
      const res = await addModeratorToCommunity(moderatorContent, id);
      if (res?.status === "success") {
        setSearchTerm("");
        setSelectedUser(null);
        onClose();
        setInvitedUser((prev)=>(prev ? [res?.data,...prev]:[]))
        toast.success("Moderator added to this community");
      }
    } catch (error) {
      toast.error("Moderator user creating failed try again");
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = searchTerm
    ? modUsers.filter((u) =>
        u.userName.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : [];

  return (
    <Modal
      show={show}
      maxWidth="xl"
      onClose={onClose}
      modalTitle={
        <h2 className="text-lg sm:text-xl font-semibold text-black dark:text-white px-4 sm:px-6 py-3 sm:py-4">
          Invite mod
        </h2>
      }
      hideCloseButton
    >
      <HRLine />

      {/* Search Input */}
      <SearchInput
        placeholder="Search users"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />

      {/* Dropdown */}
      {searchTerm && !selectedUser && (
        <UserDropdown
          users={filteredUsers}
          onSelect={(user) => {
            setSelectedUser(user);
            setSearchTerm("");
          }}
        />
      )}

      {/* Selected User Card */}
      {selectedUser && (
        <SelectedUserCard
          user={selectedUser}
          onRemove={() => setSelectedUser(null)}
        />
      )}

      {/* Permissions */}
      <div className="p-3 sm:p-4 flex flex-col gap-2 sm:gap-1">
        <Checkbox
          label="Edit Settings"
          description="Allows the moderator to update community settings, manage rules, and change appearance or configurations."
          checked={permissions.includes("edit_settings")}
          onChange={(checked) =>
            handlePermissionChange("edit_settings", checked)
          }
        />

        <Checkbox
          label="Approve Requests"
          description="Grants the ability to review and approve moderator or member requests for access or participation."
          checked={permissions.includes("approve_requests")}
          onChange={(checked) =>
            handlePermissionChange("approve_requests", checked)
          }
        />

        <Checkbox
          label="Manage Reports"
          description="Lets the moderator review, resolve, or take action on reported content, comments, and user behavior."
          checked={permissions.includes("manage_reports")}
          onChange={(checked) =>
            handlePermissionChange("manage_reports", checked)
          }
        />

        <Checkbox
          label="Block Users"
          description="Enables the ability to block or remove users from the community to maintain moderation standards."
          checked={permissions.includes("block_remove_users")}
          onChange={(checked) =>
            handlePermissionChange("block_remove_users", checked)
          }
        />

        <Checkbox
          label="Manage Posts"
          description="Allows moderators to create, edit, remove, or pin posts, including managing live chat posts."
          checked={permissions.includes("manage_posts")}
          onChange={(checked) =>
            handlePermissionChange("manage_posts", checked)
          }
        />
      </div>

      {/* Footer */}
      <div className="flex flex-col sm:flex-row justify-end gap-3 p-4 border-t dark:border-gray-700">
        <Button
          variant="secondary"
          onClick={onClose}
          className="px-5 py-2 rounded-full bg-gray-100 text-black hover:bg-gray-200 dark:bg-gray-700 dark:text-white dark:hover:bg-gray-600 w-full sm:w-auto"
        >
          Cancel
        </Button>
        <Button
          type="button"
          variant="dark"
          onClick={handleInvite}
          disabled={!selectedUser}
          className="px-5 py-2 rounded-full bg-berry text-white disabled:opacity-50 disabled:cursor-not-allowed w-full sm:w-auto"
        >
          {loading ? <Loader /> : "Invite"}
        </Button>
      </div>
    </Modal>
  );
};

export default InviteModModal;
