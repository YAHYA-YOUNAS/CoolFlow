export interface Product {
    id: string;
    name: string;
    description?: string;
    price: number;
    price_retail: number;
    price_wholesale: number;
    price_outlet: number;
    size: string;
    category: string;
    plant_id: string;
    sku: string;
    is_active: boolean;
    min_stock_level: number;
    created_at: string;
    updated_at: string;
    // Joined data
    plant?: {
        id: string;
        name: string;
    };
}

export interface CreateProductData {
    name: string;
    description?: string;
    price: number;
    price_retail: number;
    price_wholesale: number;
    price_outlet: number;
    size: string;
    category: string;
    plant_id: string;
    sku: string;
    min_stock_level: number;
    is_active?: boolean;
}

export interface UpdateProductData extends CreateProductData {
    id: string;
}

export interface ProductWithPlant extends Product {
    plant: {
        id: string;
        name: string;
    };
}

// export type ProductCategory = 'Cola' | 'Juice' | 'Water' | 'Energy' | 'Soda' | 'Tea' | 'Coffee' | 'Sports';
export type ProductCategory = 'Cola'

export type ProductSize = '250ml' | '500ml' | '1L' | '1.5L' | '2L';

export const PRODUCT_CATEGORIES: ProductCategory[] = [
    'Cola'
];

// export const PRODUCT_CATEGORIES: ProductCategory[] = [
//     'Cola',
//     'Juice',
//     'Water',
//     'Energy',
//     'Soda',
//     'Tea',
//     'Coffee',
//     'Sports'
// ];


export const PRODUCT_SIZES: ProductSize[] = [
    '250ml',
    '500ml',
    '1L',
    '1.5L',
    '2L'
];