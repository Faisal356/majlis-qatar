// store/useGlobalStore.js
import { create } from "zustand";

const useGlobalStore = create((set) => ({
  draftData: null,
  post: null,
  searchData: null,
  sidebar: true,
  myCommunities:null,
  setDraftData: (data) => set({ draftData: data }),
  emptyDraftData:() => set({draftData:null}),
  setPostData: (data) => set({ post: data }),
  setSearchData: (data) => set({ searchData: data }),
  toggleSidebar: () => set((state) => ({ sidebar: !state.sidebar })),
  setSidebar: (value) => set({ sidebar: value }),

}));

export default useGlobalStore;
