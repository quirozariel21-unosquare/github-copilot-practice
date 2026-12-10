import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { order } from '../src/model/Model';
import {
    addOrder,
    deleteOrderById,
    findOrderById,
    generateOrderId,
    orders,
    updateOrderById
} from '../src/api/database';

const initialOrders: order[] = [
    {
        id: 'order-001',
        sender: 'John Doe',
        status: 'RECEIVED',
        contents: [
            { name: 'Margherita Pizza', quantity: 2 },
            { name: 'Pepperoni Pizza', quantity: 1 }
        ]
    },
    {
        id: 'order-002',
        sender: 'Jane Smith',
        status: 'DELIVERING',
        contents: [
            { name: 'Vegetarian Delight', quantity: 1 },
            { name: 'BBQ Chicken Pizza', quantity: 1 }
        ]
    },
    {
        id: 'order-003',
        sender: 'Mike Johnson',
        status: 'DELIVERED',
        contents: [
            { name: 'Quattro Stagioni', quantity: 3 }
        ]
    }
];

beforeEach(() => {
    const resetOrders: order[] = JSON.parse(JSON.stringify(initialOrders));
    orders.splice(0, orders.length, ...resetOrders);
});

afterEach(() => {
    vi.restoreAllMocks();
});

describe('order database helpers', () => {
    it('generates an order ID with a timestamp and random component', () => {
        vi.spyOn(Date, 'now').mockReturnValue(1700000000000);
        vi.spyOn(Math, 'random').mockReturnValue(0.123);

        expect(generateOrderId()).toBe('order-1700000000000-123');
    });

    it('finds an existing order by ID', () => {
        expect(findOrderById('order-001')).toEqual(initialOrders[0]);
    });

    it('returns undefined when an order ID does not exist', () => {
        expect(findOrderById('order-missing')).toBeUndefined();
    });

    it('adds an order with a generated ID and appends it to the collection', () => {
        vi.spyOn(Date, 'now').mockReturnValue(1700000000000);
        vi.spyOn(Math, 'random').mockReturnValue(0.456);

        const newOrder = addOrder({
            sender: 'Alice',
            status: 'RECEIVED',
            contents: [{ name: 'Margherita Pizza', quantity: 2 }]
        });

        expect(newOrder).toEqual({
            id: 'order-1700000000000-456',
            sender: 'Alice',
            status: 'RECEIVED',
            contents: [{ name: 'Margherita Pizza', quantity: 2 }]
        });
        expect(orders).toHaveLength(initialOrders.length + 1);
        expect(orders.at(-1)).toEqual(newOrder);
    });

    it('updates a partial order while preserving fields that are not supplied', () => {
        const updatedOrder = updateOrderById('order-001', {
            status: 'DELIVERING'
        });

        expect(updatedOrder).toEqual({
            ...initialOrders[0],
            status: 'DELIVERING'
        });
        expect(findOrderById('order-001')).toEqual(updatedOrder);
    });

    it('returns null when updating an unknown order', () => {
        expect(updateOrderById('order-missing', { status: 'CANCELED' })).toBeNull();
        expect(orders).toEqual(initialOrders);
    });

    it('deletes an existing order and removes it from the collection', () => {
        const deletedOrder = deleteOrderById('order-002');

        expect(deletedOrder).toEqual(initialOrders[1]);
        expect(findOrderById('order-002')).toBeUndefined();
        expect(orders).toHaveLength(initialOrders.length - 1);
    });

    it('returns null when deleting an unknown order', () => {
        expect(deleteOrderById('order-missing')).toBeNull();
        expect(orders).toEqual(initialOrders);
    });
});
