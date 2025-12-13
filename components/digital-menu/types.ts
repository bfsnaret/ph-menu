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
        toppings?: string[];
        doneness?: string[];
    } | null;
};

export type SettingsType = {
    name: string;
    subtitle: string;
    logo: string;
    background: string;
};
