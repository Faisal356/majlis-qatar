"use client";

import { useEffect, useState } from "react";
import {
  Search,
  Plus,
  MoreHorizontal,
  Edit,
  Trash,
  CheckCircle,
  Circle,
} from "lucide-react";
import InviteModModal from "@/components/common/InviteModal";
import AddApprovedUser from "@/components/common/AddAprovedUser";
import { useParams } from "next/navigation";
import Image from "next/image";
import { deleteModeratorCommunity, getCommunityInvitedUsers } from "@/services/CommunityService";

export default function ModsMembersPage() {
  const [activeTab, setActiveTab] = useState("Moderators");
  const tabs = ["Moderators", "Approved Users", "Invites"];
  const [inviteModal, setInviteModal] = useState(false);
  const [approveModal, setApproveModal] = useState(false);
  const { id } = useParams();
  const [invitedUser, setInvitedUser] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch moderators
  useEffect(() => {
    const getInvitedUsers = async () => {
      try {
        const res = await getCommunityInvitedUsers(id);
        setInvitedUser(res?.data || []);
      } catch (err) {
        console.log(err);
      } finally {
        setLoading(false);
      }
    };
    getInvitedUsers();
  }, [id]);

  const deleteModerator = async (userId) => {
    try {
        const res = await deleteModeratorCommunity(id,userId);
        setInvitedUser((prev) => prev.filter((user) => user.userId !== userId));
      } catch (err) {
        console.log(err);
      } finally {
        setLoading(false);
      }
  }

  // Skeleton Loader Row
  const SkeletonRow = () => (
    <tr className="animate-pulse border-t border-gray-100 dark:border-gray-700">
      <td className="py-4 flex items-center space-x-2">
        <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700"></div>
        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-32"></div>
      </td>
      <td className="py-4">
        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-40"></div>
      </td>
      <td className="py-4">
        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-10"></div>
      </td>
      <td className="py-4 text-right">
        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-24 ml-auto"></div>
      </td>
    </tr>
  );

  return (
    <div className="min-h-screen sm:px-6 md:px-10 py-6 sm:py-10">
      {/* Header */}
      <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-white mb-6 sm:mb-8">
        Mods & Members
      </h1>

      {/* Tabs */}
      <div className="sticky top-0 z-20 pb-2">
        <div className="relative -mx-4 px-4 sm:mx-0 overflow-x-auto scrollbar-hide">
          <div className="flex space-x-6 sm:space-x-8 border-b border-gray-200 dark:border-gray-700 mb-2 min-w-max">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-2 text-sm sm:text-base font-medium transition whitespace-nowrap ${
                  activeTab === tab
                    ? "text-black dark:text-white border-b-2 border-black dark:border-white"
                    : "text-gray-500 dark:text-gray-400 hover:text-black dark:hover:text-white"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* TAB CONTENT */}
      <div className="pt-4">
        {/* MODERATORS TAB */}
        {activeTab === "Moderators" && (
          <div className="space-y-6">
            {/* Search & Actions */}
            <div className="sticky top-[56px] z-10 py-3">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="relative w-full md:w-96">
                  <input
                    type="text"
                    placeholder="Search mods"
                    className="w-full rounded-full bg-gray-100 dark:bg-gray-700 pl-10 pr-4 py-2 text-sm text-gray-900 dark:text-white placeholder:text-gray-500 dark:placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-300 dark:focus:ring-gray-600"
                  />
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-500 dark:text-gray-400" />
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <button
                    onClick={() => setInviteModal(true)}
                    className="flex items-center justify-center space-x-2 bg-berry text-white px-4 py-2 rounded-full text-sm font-medium transition w-full sm:w-auto"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Invite Mod</span>
                  </button>

                  <button className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 flex justify-center">
                    <MoreHorizontal className="w-5 h-5 text-gray-700 dark:text-gray-300" />
                  </button>
                </div>
              </div>
            </div>

            {/* Table */}
            <div className="mt-6 border-t border-gray-200 dark:border-gray-700 overflow-x-auto rounded-lg">
              <table className="w-full text-left min-w-[600px]">
                <thead>
                  <tr className="text-sm text-gray-600 dark:text-gray-400">
                    <th className="py-2">USERNAME</th>
                    <th className="py-2">PERMISSIONS</th>
                    <th className="py-2">You can edit</th>
                    <th className="py-2 text-right">JOINED</th>
                  </tr>
                </thead>
                <tbody>
                  {loading
                    ? Array.from({ length: 4 }).map((_, i) => (
                        <SkeletonRow key={i} />
                      ))
                    : invitedUser?.length > 0 && invitedUser?.map((item, index) => (
                        <tr
                          key={index}
                          className="group border-t border-gray-100 dark:border-gray-700 text-sm text-gray-800 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 transition-all"
                        >
                          <td className="py-4 flex items-center space-x-2">
                            <Image
                              src={item?.userProfile}
                              alt={item?.userName}
                              className="w-8 h-8 rounded-full bg-teal-500"
                              width={32}
                              height={32}
                            />
                            <span className="text-blue-800 dark:text-blue-400 font-medium">
                              {item?.userName}
                            </span>
                          </td>
                          <td className="py-4">
                            {Array.isArray(item?.permissions)
                              ? item.permissions.flat().join(", ")
                              : "—"}
                          </td>
                          <td className="py-4">No</td>
                          <td className="py-4 text-right relative group">
                            <div>
                              <div>
                                {new Date(
                                  item?.createdAt
                                ).toLocaleTimeString([], {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </div>
                              <div className="text-gray-500 dark:text-gray-400 text-xs">
                                {new Date(
                                  item?.createdAt
                                ).toLocaleDateString([], {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                })}
                              </div>
                            </div>

                            {/* Hover Buttons */}
                            <div className="absolute right-0 top-1/2 -translate-y-1/2 flex gap-2 opacity-0 show-icon duration-200">
                              <button
                                className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 transition"
                                title="Edit"
                              >
                                <Edit />
                              </button>
                              <button
                                onClick={()=>deleteModerator(item?.userId)}
                                className="w-10 h-10 flex items-center justify-center rounded-full bg-berry hover:bg-berry/90 transition"
                                title="Delete"
                              >
                               <Trash color="white" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* APPROVED USERS TAB */}
        {activeTab === "Approved Users" && (
          <div className="space-y-6">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Approved users are trusted members in your community.
            </p>

            <div className="sticky top-[56px] z-10 bg-white dark:bg-gray-950 py-3">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="relative w-full md:w-96">
                  <input
                    type="text"
                    placeholder="Search users"
                    className="w-full rounded-full bg-gray-100 dark:bg-gray-700 pl-10 pr-4 py-2 text-sm text-gray-900 dark:text-white placeholder:text-gray-500 dark:placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-300 dark:focus:ring-gray-600"
                  />
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-500 dark:text-gray-400" />
                </div>

                <button
                  onClick={() => setApproveModal(true)}
                  className="flex items-center justify-center space-x-2 bg-berry text-white px-5 py-2 rounded-full text-sm font-medium transition w-full sm:w-auto"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Approved User</span>
                </button>
              </div>
            </div>

            <div className="mt-6 border-t border-gray-200 dark:border-gray-700 overflow-x-auto rounded-lg">
              <table className="w-full text-left min-w-[400px]">
                <thead>
                  <tr className="text-sm text-gray-600 dark:text-gray-400">
                    <th className="py-2">USERNAME</th>
                    <th className="py-2 text-right">DATE ADDED</th>
                  </tr>
                </thead>
                <tbody>
                  {[1, 2].map((id) => (
                    <tr
                      key={id}
                      className="group border-t border-gray-100 dark:border-gray-700 text-sm text-gray-800 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 transition-all"
                    >
                      <td className="py-4 flex items-center space-x-2">
                        <div className="w-8 h-8 rounded-full bg-teal-500 flex items-center justify-center text-white font-semibold">
                          🤖
                        </div>
                        <span className="text-blue-800 dark:text-blue-400 font-medium">
                          u/ApprovedUser{id}
                        </span>
                      </td>
                      <td className="py-4 text-right relative group">
                        <div>
                          <div>1:10 AM</div>
                          <div className="text-gray-500 dark:text-gray-400 text-xs">
                            Oct 13, 2025
                          </div>
                        </div>
                        <div className="absolute right-0 top-1/2 -translate-y-1/2 flex gap-2 opacity-0 show-icon duration-200">
                          <button
                            className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 transition"
                            title="Edit"
                          >
                            <Edit />
                          </button>
                          <button
                            className="w-10 h-10 flex items-center justify-center rounded-full bg-berry hover:bg-berry/90 transition"
                            title="Delete"
                          >
                            <Trash color="white" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* INVITES TAB */}
        {activeTab === "Invites" && (
          <div className="space-y-6">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Pending invites waiting for approval.
            </p>

            <div className="sticky top-[56px] z-10 bg-white dark:bg-gray-950 py-3">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="relative w-full md:w-96">
                  <input
                    type="text"
                    placeholder="Search invites"
                    className="w-full rounded-full bg-gray-100 dark:bg-gray-700 pl-10 pr-4 py-2 text-sm text-gray-900 dark:text-white placeholder:text-gray-500 dark:placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-300 dark:focus:ring-gray-600"
                  />
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-500 dark:text-gray-400" />
                </div>
              </div>
            </div>

            <div className="mt-6 border-t border-gray-200 dark:border-gray-700 overflow-x-auto rounded-lg">
              <table className="w-full text-left min-w-[400px]">
                <thead>
                  <tr className="text-sm text-gray-600 dark:text-gray-400">
                    <th className="py-2">USERNAME</th>
                    <th className="py-2 text-right">INVITED ON</th>
                  </tr>
                </thead>
                <tbody>
                  {[1, 2, 3].map((id) => (
                    <tr
                      key={id}
                      className="group border-t border-gray-100 dark:border-gray-700 text-sm text-gray-800 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 transition-all"
                    >
                      <td className="py-4 flex items-center space-x-2">
                        <div className="w-8 h-8 rounded-full bg-teal-500 flex items-center justify-center text-white font-semibold">
                          🤖
                        </div>
                        <span className="text-blue-800 dark:text-blue-400 font-medium">
                          u/InvitedUser{id}
                        </span>
                      </td>
                      <td className="py-4 text-right relative group">
                        <div>
                          <div>2:45 PM</div>
                          <div className="text-gray-500 dark:text-gray-400 text-xs">
                            Oct 13, 2025
                          </div>
                        </div>
                        <div className="absolute right-0 top-1/2 -translate-y-1/2 flex gap-2 opacity-0 show-icon duration-200">
                          <button
                            className="w-10 h-10 flex items-center justify-center rounded-full bg-green-500 hover:bg-green-600 transition"
                            title="Accept Invite"
                          >
                            <CheckCircle color="white" />
                          </button>
                          <button
                            className="w-10 h-10 flex items-center justify-center rounded-full bg-berry hover:bg-berry/90 transition"
                            title="Reject Invite"
                          >
                            <Circle color="white" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      {inviteModal && (
        <InviteModModal
          show={() => setInviteModal(true)}
          onClose={() => setInviteModal(false)}
          setInvitedUser={setInvitedUser}
          id={id}
        />
      )}
      {approveModal && (
        <AddApprovedUser
          show={() => setApproveModal(true)}
          onClose={() => setApproveModal(false)}
        />
      )}
    </div>
  );
}
