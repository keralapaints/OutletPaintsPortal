// Starting products and points, taken from the handwritten points sheet.
// Everything here can be changed later from "Products and points" in the portal.

const litrePacks = (pointsPerLitre) => [
  { size: 1, points: pointsPerLitre },
  { size: 20, points: pointsPerLitre * 20 },
];

export const DEFAULT_PRODUCTS = [
  { name: 'Smart Shine', unit: 'L', color: '#E59A2F', packs: litrePacks(1) },
  { name: 'Silver Interior', unit: 'L', color: '#B4BCC4', packs: litrePacks(2) },
  { name: 'Silver Exterior', unit: 'L', color: '#7C8791', packs: litrePacks(2) },
  { name: 'Gold Interior', unit: 'L', color: '#E0B32E', packs: litrePacks(2.5) },
  { name: 'Gold Exterior', unit: 'L', color: '#B0851A', packs: litrePacks(2.5) },
  { name: 'Bhadram Interior', unit: 'L', color: '#C24A3A', packs: litrePacks(3) },
  { name: 'Bhadram Exterior', unit: 'L', color: '#8A2B22', packs: litrePacks(3) },
  { name: 'Cool Coat', unit: 'L', color: '#63B7DC', packs: litrePacks(2.5) },
  {
    name: 'Aqua Seal',
    unit: 'Kg',
    color: '#1F9C94',
    packs: [
      { size: 15, points: 20 },
      { size: 3, points: 4 },
    ],
  },
];
