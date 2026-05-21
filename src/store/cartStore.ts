import { create } from 'zustand'

interface CartItem {
  rifa_id: string
  numeros: number[]
}

interface CartState {
  items: CartItem[]
  addNumero: (rifa_id: string, numero: number) => void
  removeNumero: (rifa_id: string, numero: number) => void
  clearRifa: (rifa_id: string) => void
  clearAll: () => void
  getNumeros: (rifa_id: string) => number[]
  getTotalItems: () => number
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],

  addNumero: (rifa_id, numero) => {
    set((state) => {
      const existing = state.items.find((item) => item.rifa_id === rifa_id)
      if (existing) {
        if (existing.numeros.includes(numero)) {
          return state
        }
        return {
          items: state.items.map((item) =>
            item.rifa_id === rifa_id
              ? { ...item, numeros: [...item.numeros, numero] }
              : item
          ),
        }
      }
      return {
        items: [...state.items, { rifa_id, numeros: [numero] }],
      }
    })
  },

  removeNumero: (rifa_id, numero) => {
    set((state) => ({
      items: state.items.map((item) =>
        item.rifa_id === rifa_id
          ? { ...item, numeros: item.numeros.filter((n) => n !== numero) }
          : item
      ),
    }))
  },

  clearRifa: (rifa_id) => {
    set((state) => ({
      items: state.items.filter((item) => item.rifa_id !== rifa_id),
    }))
  },

  clearAll: () => set({ items: [] }),

  getNumeros: (rifa_id) => {
    const item = get().items.find((i) => i.rifa_id === rifa_id)
    return item?.numeros ?? []
  },

  getTotalItems: () => {
    return get().items.reduce((sum, item) => sum + item.numeros.length, 0)
  },
}))