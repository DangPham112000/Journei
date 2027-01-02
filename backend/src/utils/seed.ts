import mongoose from 'mongoose';
import { coreUsers, MOCK_USER } from '../coreUsers';
import { Category } from '../models/Category';
import { Destination } from '../models/Destination';
import { Plan } from '../models/Plan';
import { Place } from '../models/Place';
import { ScheduledActivity } from '../models/ScheduledActivity';
import { TripItem } from '../models/TripItem';
import { Outfit } from '../models/Outfit';
import { WardrobeItem } from '../models/WardrobeItem';

export const seedMockData = async () => {
  console.log('Seeding mock data for development mode...');

  // Mock user in the shared user table (written by core-users in production).
  await coreUsers().insertOne({ ...MOCK_USER });

  // Create mock categories
  const catEntertainment = await Category.create({ name: 'Entertainment' });
  const catDining = await Category.create({ name: 'Dining' });
  const catSightseeing = await Category.create({ name: 'Sightseeing' });
  const catAccommodation = await Category.create({ name: 'Accommodation' });

  // Create mock destinations
  const destHcmc = await Destination.create({ name: 'Ho Chi Minh City' });
  const destDalat = await Destination.create({ name: 'Da Lat' });

  // Create mock plans
  const now = new Date();

  const plan1 = await Plan.create({
    title: 'Weekend Getaway',
    startDate: new Date(now.getTime() + 24 * 60 * 60 * 1000), // Tomorrow
    endDate: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000), // In 3 days
    destinations: [destDalat._id],
    userId: MOCK_USER.clerkId,
    otherCosts: [{ name: 'Flights', amount: 2500000 }],
  });

  // Create mock places
  const place1 = await Place.create({
    name: 'Dalat Palace Heritage Hotel',
    planId: plan1._id,
    destinationId: destDalat._id,
    categoryId: catAccommodation._id,
    priceRange: '2,000,000 - 5,000,000 VND',
    reviewLinks: ['https://example.com/review1'],
    notes: 'Beautiful French colonial architecture',
    estimatedCost: 1500000,
    visitStatus: 'PLANNED',
    location: { lat: 11.9365, lng: 108.4419, address: '2 Trần Phú, Đà Lạt' },
  });

  const place2 = await Place.create({
    name: 'Lien Hoa Bakery',
    planId: plan1._id,
    destinationId: destDalat._id,
    categoryId: catDining._id,
    priceRange: '50,000 - 150,000 VND',
    reviewLinks: [],
    notes: 'Must try the bánh mì',
    estimatedCost: 80000,
    visitStatus: 'VISITED',
    location: { lat: 11.9427, lng: 108.4353, address: '15-19 Ba Tháng Hai, Đà Lạt' },
  });

  const seedPlace = (name: string, categoryId: unknown, lat?: number, lng?: number) =>
    Place.create({
      name,
      planId: plan1._id,
      destinationId: destDalat._id,
      categoryId,
      reviewLinks: [],
      location: lat !== undefined && lng !== undefined ? { lat, lng } : null,
    });
  const lake = await seedPlace('Xuan Huong Lake', catSightseeing._id, 11.9416, 108.4483);
  const station = await seedPlace('Da Lat Railway Station', catSightseeing._id, 11.9416, 108.4544);
  const pagoda = await seedPlace('Linh Phuoc Pagoda', catSightseeing._id, 11.9447, 108.4997);
  const waterfall = await seedPlace('Datanla Waterfall', catEntertainment._id, 11.9021, 108.4498);
  const lakeside = await seedPlace('Tuyen Lam Lake', catSightseeing._id, 11.8947, 108.4297);
  // Not scheduled, and not on the map until it is found there.
  await seedPlace('Night Market', catDining._id);

  /** A visit on day 0..2 of the plan, in local time. */
  const visit = async (place: { _id: unknown }, day: number, fromHour: number, toHour: number, notes?: string) => {
    const at = (hour: number) =>
      new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1 + day, hour);
    await ScheduledActivity.create({ placeId: place._id, startTime: at(fromHour), endTime: at(toHour), notes });
  };
  await visit(place2, 0, 8, 9);
  await visit(lake, 0, 9, 11);
  await visit(station, 0, 13, 14);
  await visit(pagoda, 0, 15, 17);
  await visit(place1, 0, 19, 20, 'Check in. Ask for a room facing the lake.');
  await visit(waterfall, 1, 9, 12);
  await visit(lakeside, 1, 14, 17);
  await visit(place1, 2, 9, 10, 'Check out by 10:00 and leave the bags at the desk.');

  const item = (fields: Record<string, unknown>) =>
    WardrobeItem.create({ userId: MOCK_USER.clerkId, ...fields });
  const shirt = await item({ name: 'White linen shirt', type: 'TOP', color: 'White', warmth: 'LIGHT' });
  const jeans = await item({ name: 'Blue jeans', type: 'BOTTOM', color: 'Blue', warmth: 'MEDIUM' });
  const jacket = await item({ name: 'Rain jacket', type: 'OUTERWEAR', color: 'Olive', warmth: 'MEDIUM', waterproof: true });
  const sneakers = await item({ name: 'White sneakers', type: 'FOOTWEAR', color: 'White' });
  const camera = await item({ name: 'Fujifilm X-T30', type: 'ELECTRONICS', notes: 'Needs a spare battery when it is cold' });
  await item({ name: 'Wool socks', type: 'ACCESSORY', color: 'Grey', warmth: 'WARM', quantity: 3 });
  await item({
    name: 'Leather gloves',
    type: 'ACCESSORY',
    color: 'Black',
    warmth: 'WARM',
    lostOn: '2026-11-02',
    lostNote: 'Left on the night bus to Da Lat',
  });

  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const pad = (n: number) => String(n).padStart(2, '0');
  await Outfit.create({
    planId: plan1._id,
    date: `${tomorrow.getFullYear()}-${pad(tomorrow.getMonth() + 1)}-${pad(tomorrow.getDate())}`,
    itemIds: [shirt._id, jeans._id, jacket._id, sneakers._id, camera._id],
    note: 'Cool morning by the lake, showers possible in the afternoon.',
  });

  const todo = (fields: Record<string, unknown>) => TripItem.create({ planId: plan1._id, ...fields });
  await todo({ list: 'PREPARE', name: 'Check in online', done: true });
  await todo({ list: 'PREPARE', name: 'Travel insurance', estimatedCost: 250000 });
  await todo({ list: 'BUY_BEFORE', name: 'Sunscreen', notes: 'SPF 50, under 100 ml', estimatedCost: 180000 });
  await todo({ list: 'BUY_DURING', name: 'Artichoke tea for mum', notes: 'Two boxes' });

  console.log('Mock data seeded successfully.');

};
