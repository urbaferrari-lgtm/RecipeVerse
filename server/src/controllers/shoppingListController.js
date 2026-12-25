import { z } from 'zod';
import { ShoppingList } from '../models/ShoppingList.js';
import { AppError } from '../middleware/errorHandler.js';

async function getOrCreateList(userId) {
  let list = await ShoppingList.findOne({ user: userId });
  if (!list) {
    list = await ShoppingList.create({ user: userId, items: [] });
  }
  return list;
}

export async function getShoppingList(req, res, next) {
  try {
    const list = await getOrCreateList(req.user._id);
    res.json({ items: list.items });
  } catch (err) {
    next(err);
  }
}

export async function addShoppingItems(req, res, next) {
  try {
    const itemSchema = z.object({
      name: z.string().trim().min(1),
      quantity: z.number().min(0.05).default(1),
      unit: z.string().default(''),
      category: z
        .enum([
          'Produce',
          'Dairy & Paneer',
          'Spices & Masalas',
          'Grains & Lentils',
          'Proteins',
          'Pantry & Oils',
          'Herbs & Garnishes',
        ])
        .default('Pantry & Oils'),
      recipeId: z.string().nullable().optional(),
      recipeTitle: z.string().optional(),
    });

    const { items } = z
      .object({
        items: z.array(itemSchema).min(1),
      })
      .parse(req.body);

    const list = await getOrCreateList(req.user._id);

    for (const incoming of items) {
      const existing = list.items.find(
        (i) =>
          !i.purchased &&
          i.name.toLowerCase() === incoming.name.toLowerCase() &&
          i.unit.toLowerCase() === (incoming.unit || '').toLowerCase()
      );
      if (existing) {
        existing.quantity = Math.round((existing.quantity + incoming.quantity) * 100) / 100;
      } else {
        list.items.push({
          ...incoming,
          purchased: false,
        });
      }
    }

    await list.save();
    res.status(201).json({
      items: list.items,
      message: `Added ${items.length} item${items.length > 1 ? 's' : ''} to your shopping list.`,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateShoppingItem(req, res, next) {
  try {
    const { itemId } = req.params;
    const updates = z
      .object({
        purchased: z.boolean().optional(),
        quantity: z.number().min(0.05).optional(),
        unit: z.string().optional(),
        name: z.string().trim().min(1).optional(),
      })
      .parse(req.body);

    const list = await getOrCreateList(req.user._id);
    const item = list.items.id(itemId);
    if (!item) throw new AppError('Shopping item not found.', 404);

    if (updates.purchased !== undefined) item.purchased = updates.purchased;
    if (updates.quantity !== undefined) item.quantity = updates.quantity;
    if (updates.unit !== undefined) item.unit = updates.unit;
    if (updates.name !== undefined) item.name = updates.name;

    await list.save();
    res.json({ items: list.items });
  } catch (err) {
    next(err);
  }
}

export async function removeShoppingItem(req, res, next) {
  try {
    const { itemId } = req.params;
    const list = await getOrCreateList(req.user._id);
    list.items = list.items.filter((item) => String(item._id) !== itemId);
    await list.save();
    res.json({ items: list.items });
  } catch (err) {
    next(err);
  }
}

export async function clearCompletedItems(req, res, next) {
  try {
    const list = await getOrCreateList(req.user._id);
    list.items = list.items.filter((item) => !item.purchased);
    await list.save();
    res.json({ items: list.items, message: 'Cleared purchased items.' });
  } catch (err) {
    next(err);
  }
}
