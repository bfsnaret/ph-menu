export type Topping = {
    name: string;
    price: number;
    image: string;
};

export type MenuItemType = {
    id: string;
    name: string;
    description: string;
    price: number;
    category: string;
    image: string;
    isSignature: boolean;
    options?: {
        size?: string[];
        toppings?: Topping[];
        doneness?: string[];
    } | null;
};

export type SettingsType = {
    name: string;
    subtitle: string;
    logo: string;
    background: string;
};
