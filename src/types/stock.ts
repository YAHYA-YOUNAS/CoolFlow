export interface Stock {
    id: string;
    product_id: string;
    plant_id: string;
    quantity: number;
    created_at: string;
    updated_at?: string;

    // Relations loaded from joins
    product?: {
        id: string;
        name: string;
        price_retail: number;
        price_wholesale: number;
        price_outlet: number;
    };
    plant?: {
        id: string;
        name: string;
        address: string;
    };
}

export interface CreateStockData {
    product_id: string;
    plant_id: string;
    quantity: number;
}

export interface UpdateStockData {
    quantity: number;
}

export interface StockFilters {
    plant_id?: string;
    product_id?: string;
    search?: string;
}