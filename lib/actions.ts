'use server';

import db from './db';
import { revalidatePath } from 'next/cache';

export async function getMenuItems() {
    const items = db.prepare('SELECT * FROM menu_items').all();
    return items.map((item: any) => ({
        ...item,
        isSignature: Boolean(item.isSignature),
        options: item.options ? JSON.parse(item.options) : null
    }));
}

export async function addMenuItem(item: any) {
    const id = Date.now().toString();
    const result = db.prepare(`
        INSERT INTO menu_items (id, name, description, price, category, image, isSignature, options)
        VALUES (@id, @name, @description, @price, @category, @image, @isSignature, @options)
    `).run({
        id,
        name: item.name,
        description: item.description,
        price: Number(item.price),
        category: item.category,
        image: item.image,
        isSignature: item.isSignature ? 1 : 0,
        options: JSON.stringify(item.options || null)
    });
    revalidatePath('/');
    return { ...item, id };
}

export async function updateMenuItem(id: string, item: any) {
    db.prepare(`
        UPDATE menu_items 
        SET name = @name, description = @description, price = @price, category = @category, image = @image, isSignature = @isSignature, options = @options
        WHERE id = @id
    `).run({
        id,
        name: item.name,
        description: item.description,
        price: Number(item.price),
        category: item.category,
        image: item.image,
        isSignature: item.isSignature ? 1 : 0,
        options: JSON.stringify(item.options || null)
    });
    revalidatePath('/');
    return true;
}

export async function deleteMenuItem(id: string) {
    db.prepare('DELETE FROM menu_items WHERE id = ?').run(id);
    revalidatePath('/');
    return true;
}

export async function getSettings() {
    const row = db.prepare('SELECT value FROM settings WHERE key = ?').get('general') as { value: string } | undefined;
    return row ? JSON.parse(row.value) : null;
}

export async function updateSettings(settings: any) {
    db.prepare(`
        INSERT INTO settings (key, value) VALUES ('general', @value)
        ON CONFLICT(key) DO UPDATE SET value = @value
    `).run({ value: JSON.stringify(settings) });
    revalidatePath('/');
    return true;
}
