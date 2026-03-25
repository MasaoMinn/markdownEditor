import { create } from "zustand"

export type GlobalStatus = 'fine' | 'loading';
interface routerStore {
  status: string | null
  setStatus: (status: string) => void
}

export const useGlobalStatusStore = create<routerStore>((set) => ({
  status: 'fine',
  setStatus: (status) => set({ status }),
}))
