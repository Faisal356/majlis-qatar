"use client";

import React, { useState, useCallback } from "react";
import Modal from "@/components/Modal/Modal";
import Button from "../common/Button";
import HRLine from "./HRLine";

// --- Search Input Component ---
const SearchInput = ({ placeholder, value, onChange }) => (
  <div className="relative mx-4 sm:mx-6 mt-4 mb-6">
    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
      <svg
        className="w-5 h-5 text-gray-500 dark:text-gray-400"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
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
      className="block w-full p-3 pl-10 text-sm text-black border border-blue-500 rounded-full 
                 bg-white focus:ring-blue-500 focus:border-blue-500 
                 dark:bg-gray-900 dark:border-gray-700 dark:placeholder-gray-400 dark:text-white 
                 dark:focus:ring-blue-500 dark:focus:border-blue-500 
                 shadow-sm outline-none transition-all duration-200"
      placeholder={placeholder}
    />
  </div>
);

// --- Dropdown User List ---
const UserDropdown = ({ users, onSelect }) => (
  <div className="mx-4 sm:mx-6 -mt-4 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 
                  rounded-xl shadow-md max-h-60 overflow-y-auto z-20 relative">
    {users.length === 0 ? (
      <div className="px-4 py-3 text-gray-500 text-sm dark:text-gray-400 text-center">
        No users found
      </div>
    ) : (
      users.map((user) => (
        <div
          key={user.id}
          onClick={() => onSelect(user)}
          className="flex items-center gap-3 px-4 py-2 cursor-pointer hover:bg-gray-100 
                     dark:hover:bg-gray-800 transition-colors"
        >
          <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full" />
          <span className="text-sm font-medium text-gray-900 dark:text-white truncate">
            {user.name}
          </span>
        </div>
      ))
    )}
  </div>
);

// --- Selected User Display ---
const SelectedUserCard = ({ user, onRemove }) => (
  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center 
                  bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 
                  rounded-xl mx-4 sm:mx-6 mt-3 p-4 gap-3 sm:gap-0">
    <div className="flex items-center gap-3 w-full sm:w-auto">
      <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-full" />
      <div className="flex flex-col">
        <p className="text-base font-semibold text-gray-900 dark:text-white break-all">
          {user.name}
        </p>
        <div className="text-xs text-gray-500 dark:text-gray-400 flex flex-wrap gap-3 mt-1">
          <span>Created: {user.createdAt}</span>
          <span>Upvotes: {user.upvotes}</span>
          <span>Comments: {user.comments}</span>
        </div>
      </div>
    </div>
    <button
      onClick={onRemove}
      className="text-gray-400 hover:text-red-500 transition-colors self-end sm:self-auto"
      aria-label="Remove selected user"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="w-5 h-5"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
      </svg>
    </button>
  </div>
);

// --- Main Modal ---
const AddApprovedUser = ({ show, onClose }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  // Mock user dataset
  const mockUsers = [
    {
      id: 1,
      name: "u/No-Somewhere-7854",
      avatar: "https://avatars.githubusercontent.com/u/1?v=4",
      createdAt: "Oct 13, 2025",
      upvotes: 128,
      comments: 56,
    },
    {
      id: 2,
      name: "u/TechGuru88",
      avatar: "https://avatars.githubusercontent.com/u/2?v=4",
      createdAt: "Sep 22, 2025",
      upvotes: 540,
      comments: 210,
    },
    {
      id: 3,
      name: "u/CodeMasterX",
      avatar: "https://avatars.githubusercontent.com/u/3?v=4",
      createdAt: "Aug 9, 2025",
      upvotes: 312,
      comments: 145,
    },
  ];

  const handleAddUser = useCallback(async () => {
    if (!selectedUser) return;
    setLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      console.log(`✅ Added approved user: ${selectedUser.name}`);
      setSearchTerm("");
      setSelectedUser(null);
      onClose();
    } catch (error) {
      console.error("Error adding approved user:", error);
    } finally {
      setLoading(false);
    }
  }, [selectedUser, onClose]);

  return (
    <Modal
      show={show}
      maxWidth="md"
      onClose={onClose}
      modalTitle={
        <h2 className="text-lg sm:text-xl font-semibold text-black dark:text-white px-4 sm:px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          Add approved user
        </h2>
      }
      hideCloseButton
    >
      <HRLine />

      {/* Searc */}
      <SearchInput
        placeholder="Search users"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />

      {/* Dropdown list */}
      {searchTerm && !selectedUser && (
        <UserDropdown
          users={filteredUsers}
          onSelect={(user) => {
            setSelectedUser(user);
            setSearchTerm("");
          }}
        />
      )}

      {/* Selected User */}
      {selectedUser && (
        <SelectedUserCard
          user={selectedUser}
          onRemove={() => setSelectedUser(null)}
        />
      )}

      {/* Footer */}
      <div className="flex flex-col sm:flex-row justify-end sm:items-center gap-3 p-4 border-t dark:border-gray-700 mt-6">
        <Button
          onClick={onClose}
          className="w-full sm:w-auto px-6 py-2 rounded-full bg-gray-100 text-black 
                     hover:bg-gray-200 dark:bg-gray-700 dark:text-white dark:hover:bg-gray-600 
                     transition"
        >
          Cancel
        </Button>
        <Button
          type="button"
          onClick={handleAddUser}
          disabled={!selectedUser || loading}
          className="w-full sm:w-auto px-6 py-2 rounded-full bg-berry text-white 
                     disabled:opacity-50 disabled:cursor-not-allowed transition"
        >
          {loading ? "Adding..." : "Add"}
        </Button>
      </div>
    </Modal>
  );
};

export default AddApprovedUser;
