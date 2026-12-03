export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'delivered'

export interface Listing {
  id: string
  title: string
  category: string
  seller: string
  neighborhood: string
  condition: string
  price: number
  icon: string
  tone: string
  orderStatus: OrderStatus | null
}
