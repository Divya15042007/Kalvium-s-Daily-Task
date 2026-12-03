import type { Listing } from '../types'

const sampleListings: Listing[] = [
  {
    id: 'oak-table',
    title: 'Oak bedside table',
    category: 'Furniture',
    seller: 'Maya Chen',
    neighborhood: 'Greenpoint',
    condition: 'Gently loved',
    price: 64,
    icon: '🪑',
    tone: '#e8d9c4',
    orderStatus: 'pending',
  },
  {
    id: 'ceramic-vase',
    title: 'Hand-thrown vase',
    category: 'Home decor',
    seller: 'Nico Rivera',
    neighborhood: 'Fort Greene',
    condition: 'Like new',
    price: 32,
    icon: '🏺',
    tone: '#e6d9d0',
    orderStatus: 'paid',
  },
  {
    id: 'film-camera',
    title: '35mm film camera',
    category: 'Electronics',
    seller: 'Ari Brooks',
    neighborhood: 'Bedford-Stuyvesant',
    condition: 'Good',
    price: 88,
    icon: '📷',
    tone: '#d9e0db',
    orderStatus: 'shipped',
  },
  {
    id: 'reading-lamp',
    title: 'Brass reading lamp',
    category: 'Home decor',
    seller: 'Maya Chen',
    neighborhood: 'Greenpoint',
    condition: 'Gently loved',
    price: 45,
    icon: '💡',
    tone: '#e8e2c9',
    orderStatus: 'delivered',
  },
  {
    id: 'woven-tote',
    title: 'Woven market tote',
    category: 'Accessories',
    seller: 'June Park',
    neighborhood: 'Clinton Hill',
    condition: 'New',
    price: 24,
    icon: '👜',
    tone: '#e4d8c8',
    orderStatus: null,
  },
  {
    id: 'plant-stand',
    title: 'Mid-century plant stand',
    category: 'Furniture',
    seller: 'Leo James',
    neighborhood: 'Prospect Heights',
    condition: 'Good',
    price: 51,
    icon: '🪴',
    tone: '#dce3d5',
    orderStatus: null,
  },
]

export async function loadListings(simulateError = false): Promise<Listing[]> {
  await new Promise((resolve) => window.setTimeout(resolve, 450))
  if (simulateError) throw new Error('The market is taking a little break.')
  return sampleListings.map((listing) => ({ ...listing }))
}
