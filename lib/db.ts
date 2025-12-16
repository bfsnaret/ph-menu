import Database from 'better-sqlite3';
import path from 'path';

// Initialize DB
const dbPath = path.join(process.cwd(), 'menu.db');
const db = new Database(dbPath);

// Create Tables
db.exec(`
    CREATE TABLE IF NOT EXISTS menu_items (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT,
        price INTEGER NOT NULL,
        category TEXT NOT NULL,
        image TEXT,
        isSignature INTEGER DEFAULT 0,
        options TEXT -- JSON string
    );

    CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT -- JSON string
    );
`);

// Seed Data
const seedMenuItems = [
    { id: 'm1', name: 'Pizza Margherita', description: 'ซอสมะเขือเทศ San Marzano, มอสซาเรลล่าสด, โหระพา', price: 320, category: 'Pizza', image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&q=80&w=500', isSignature: 1, options: JSON.stringify({ size: ['S', 'M', 'L'], toppings: [{ name: 'Extra Cheese', price: 50, image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&q=80&w=200' }, { name: 'Parma Ham', price: 80, image: 'https://images.unsplash.com/photo-1524438418149-43ac82a5e468?auto=format&fit=crop&q=80&w=200' }] }) },
    { id: 'm2', name: 'Pepperoni Pizza', description: 'เปปเปอโรนีนำเข้า, มอสซาเรลล่าชีส', price: 380, category: 'Pizza', image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&q=80&w=500', isSignature: 0, options: JSON.stringify({ size: ['S', 'M', 'L'], toppings: [{ name: 'Extra Cheese', price: 50, image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&q=80&w=200' }] }) },
    { id: 'm3', name: 'Truffle Pasta', description: 'พาสต้าเส้นสด ซอสครีมเห็ดทรัฟเฟิลดำ', price: 450, category: 'Pasta', image: 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&q=80&w=500', isSignature: 0, options: JSON.stringify({ size: ['S', 'M', 'L'], toppings: [{ name: 'Extra Cheese', price: 50, image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&q=80&w=200' }] }) },
    { id: 'm4', name: 'Wagyu Ribeye', description: 'เนื้อวากิว A4 ย่างถ่าน เสิร์ฟพร้อมมันบด', price: 1250, category: 'Main', image: 'https://images.unsplash.com/photo-1546964124-0cce460f38ef?auto=format&fit=crop&q=80&w=500', isSignature: 1, options: JSON.stringify({ doneness: ['Rare', 'Medium', 'Well Done'] }) },
    { id: 'm5', name: 'Carbonara', description: 'สปาเก็ตตี้คาโบนาร่าสูตรโรมัน แท้', price: 290, category: 'Pasta', image: 'https://images.unsplash.com/photo-1612874742237-6526221588e3?auto=format&fit=crop&q=80&w=500', isSignature: 0, options: null },
    { id: 'm6', name: 'Tiramisu', description: 'ทีรามิสูสูตรดั้งเดิม', price: 220, category: 'Dessert', image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&q=80&w=500', isSignature: 0, options: null },
    { id: 'm7', name: 'Panna Cotta', description: 'พานาคอตต้าวานิลลา', price: 180, category: 'Dessert', image: 'https://images.unsplash.com/photo-1488477181946-6428a029177b?auto=format&fit=crop&q=80&w=500', isSignature: 0, options: null }
];

const defaultSettings = {
    name: 'GUSTOSO',
    subtitle: 'อาหารอิตาเลียนต้นตำรับ',
    logo: '',
    background: 'https://images.unsplash.com/photo-1541532713592-79a0317b6b77?q=80&w=1920&auto=format&fit=crop'
};

// Check if seeding needed
const itemsCount = db.prepare('SELECT COUNT(*) as count FROM menu_items').get() as { count: number };
if (itemsCount.count === 0) {
    const insert = db.prepare('INSERT INTO menu_items (id, name, description, price, category, image, isSignature, options) VALUES (@id, @name, @description, @price, @category, @image, @isSignature, @options)');
    const insertMany = db.transaction((items) => {
        for (const item of items) insert.run(item);
    });
    insertMany(seedMenuItems);
}

const settingsCheck = db.prepare('SELECT value FROM settings WHERE key = ?').get('general');
if (!settingsCheck) {
    db.prepare('INSERT INTO settings (key, value) VALUES (?, ? canoeing)').run('general', JSON.stringify(defaultSettings));
}

export default db;