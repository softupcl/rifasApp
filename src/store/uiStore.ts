import { create } from 'zustand'

interface ModalState {
  isCompraModalOpen: boolean
  compraRifaId: string | null
  isSorteoModalOpen: boolean
  sorteoRifaId: string | null
  isMobileMenuOpen: boolean
  activeModal: string | null
  openCompraModal: (rifa_id: string) => void
  closeCompraModal: () => void
  openSorteoModal: (rifa_id: string) => void
  closeSorteoModal: () => void
  toggleMobileMenu: () => void
  closeMobileMenu: () => void
  openModal: (modalId: string) => void
  closeModal: () => void
}

export const useUIStore = create<ModalState>((set) => ({
  isCompraModalOpen: false,
  compraRifaId: null,
  isSorteoModalOpen: false,
  sorteoRifaId: null,
  isMobileMenuOpen: false,
  activeModal: null,

  openCompraModal: (rifa_id) =>
    set({ isCompraModalOpen: true, compraRifaId: rifa_id }),

  closeCompraModal: () =>
    set({ isCompraModalOpen: false, compraRifaId: null }),

  openSorteoModal: (rifa_id) =>
    set({ isSorteoModalOpen: true, sorteoRifaId: rifa_id }),

  closeSorteoModal: () =>
    set({ isSorteoModalOpen: false, sorteoRifaId: null }),

  toggleMobileMenu: () =>
    set((state) => ({ isMobileMenuOpen: !state.isMobileMenuOpen })),

  closeMobileMenu: () => set({ isMobileMenuOpen: false }),

  openModal: (modalId) => set({ activeModal: modalId }),

  closeModal: () => set({ activeModal: null }),
}))