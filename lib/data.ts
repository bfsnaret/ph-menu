
export type Hotspot = {
    id: string;
    x: number; // Percentage 0-100
    y: number; // Percentage 0-100
    linkedItemId: string;
};

export type MenuItem = {
    id: string;
    name: string;
    description: string;
    price: number;
    imageUrl: string; // Background composition image
    hotspots: Hotspot[];
};

export type ProductDetail = {
    id: string;
    name: string;
    description: string;
    price: number;
    image: string; // Specific dish image
};

export const PRODUCTS: Record<string, ProductDetail> = {
    "p101": {
        id: "p101",
        name: "Bruschetta al Pomodoro",
        description: "Toasted artisan bread topped with fresh basil, vine-ripened tomatoes, and extra virgin olive oil.",
        price: 240,
        image: ""
    },
    "p102": {
        id: "p102",
        name: "Prosciutto e Melone",
        description: "Thinly sliced Parma ham paired with sweet cantaloupe melon.",
        price: 320,
        image: ""
    },
    "p201": {
        id: "p301",
        name: "Truffle Carbonara",
        description: "Authentic Roman style with guanciale, pecorino romano, egg yolk, and fresh black truffle shavings.",
        price: 450,
        image: ""
    },
    "p202": {
        id: "p302",
        name: "Chianti Red Wine",
        description: "Glass of Chianti Classico, perfect pairing for rich pasta dishes.",
        price: 290,
        image: ""
    },
    "p301": {
        id: "p301",
        name: "Pizza Margherita",
        description: "San Marzano tomato sauce, fresh mozzarella di bufala, basil.",
        price: 380,
        image: ""
    }
};

export const MENU_ITEMS: MenuItem[] = [
    {
        id: "1",
        name: "Antipasti & Starters",
        description: "A selection of traditional Italian starters.",
        price: 0,
        imageUrl: "https://images.unsplash.com/photo-1541529086526-db283c563270?q=80&w=1000&auto=format&fit=crop",
        hotspots: [
            { id: "h101", x: 35, y: 60, linkedItemId: "p101" },
            { id: "h102", x: 75, y: 40, linkedItemId: "p102" }
        ]
    },
    {
        id: "2",
        name: "Signature Pasta",
        description: "Handmade pasta crafted daily in our kitchen.",
        price: 0,
        imageUrl: "https://images.unsplash.com/photo-1626844131082-256783844137?q=80&w=1000&auto=format&fit=crop",
        hotspots: [
            { id: "h201", x: 50, y: 55, linkedItemId: "p201" },
            { id: "h202", x: 85, y: 20, linkedItemId: "p202" }
        ]
    },
    {
        id: "3",
        name: "Wood-Fired Pizza",
        description: "Napoleonic style pizza with 48-hour fermented dough.",
        price: 0,
        imageUrl: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?q=80&w=1000&auto=format&fit=crop",
        hotspots: [
            { id: "h301", x: 45, y: 48, linkedItemId: "p301" }
        ]
    }
];
