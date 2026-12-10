import { afterEach, describe, expect, it } from 'vitest';

const apiBaseUrl = process.env.API_BASE_URL ?? 'http://localhost:3000';
let createdOrderId: string | undefined;

function jsonRequest(method: string, data: unknown): RequestInit {
    return {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    };
}

afterEach(async () => {
    if (createdOrderId) {
        const response = await fetch(`${apiBaseUrl}/api/orders/${encodeURIComponent(createdOrderId)}`, {
            method: 'DELETE'
        });
        if (!response.ok) {
            throw new Error(`Failed to clean up API test order: HTTP ${response.status}`);
        }
        createdOrderId = undefined;
    }
});

describe('Awesome Pizza API', () => {
    it('returns the daily menu', async () => {
        const response = await fetch(`${apiBaseUrl}/api/daily-menu`);
        const result = await response.json();

        expect(response.status).toBe(200);
        expect(result).toMatchObject({ success: true });
        expect(result.data).toEqual(expect.arrayContaining([
            expect.objectContaining({
                name: expect.any(String),
                description: expect.any(String),
                imageUrl: expect.any(String)
            })
        ]));
    });

    it('creates, reads, updates, and deletes an order over HTTP', async () => {
        const createResponse = await fetch(
            `${apiBaseUrl}/api/orders`,
            jsonRequest('POST', {
                sender: ' API test ',
                contents: [{ name: 'Margherita Pizza', quantity: 2 }]
            })
        );
        const created = await createResponse.json();

        expect(createResponse.status).toBe(201);
        const orderId: unknown = created.data?.id;
        if (typeof orderId !== 'string') {
            throw new Error('API did not return an order ID');
        }
        createdOrderId = orderId;

        expect(created).toMatchObject({
            success: true,
            data: {
                id: createdOrderId,
                sender: 'API test',
                status: 'RECEIVED',
                contents: [{ name: 'Margherita Pizza', quantity: 2 }]
            }
        });

        const orderUrl = `${apiBaseUrl}/api/orders/${encodeURIComponent(orderId)}`;
        const listResponse = await fetch(`${apiBaseUrl}/api/orders`);
        const listResult = await listResponse.json();
        expect(listResponse.status).toBe(200);
        expect(listResult.data).toEqual(expect.arrayContaining([
            expect.objectContaining({ id: createdOrderId })
        ]));

        const readResponse = await fetch(orderUrl);
        const readResult = await readResponse.json();
        expect(readResponse.status).toBe(200);
        expect(readResult.data.id).toBe(createdOrderId);

        const updateResponse = await fetch(
            orderUrl,
            jsonRequest('PUT', { status: 'DELIVERING' })
        );
        const updated = await updateResponse.json();
        expect(updateResponse.status).toBe(200);
        expect(updated.data).toMatchObject({
            id: createdOrderId,
            sender: 'API test',
            status: 'DELIVERING',
            contents: [{ name: 'Margherita Pizza', quantity: 2 }]
        });

        const deleteResponse = await fetch(orderUrl, { method: 'DELETE' });
        expect(deleteResponse.status).toBe(200);
        createdOrderId = undefined;

        const missingResponse = await fetch(orderUrl);
        expect(missingResponse.status).toBe(404);
    });

    it('rejects invalid order data', async () => {
        const response = await fetch(
            `${apiBaseUrl}/api/orders`,
            jsonRequest('POST', {
                sender: 'API test',
                contents: [{ name: 'Margherita Pizza', quantity: 0 }]
            })
        );
        const result = await response.json();

        expect(response.status).toBe(400);
        expect(result).toMatchObject({ success: false });
    });

    it('authenticates and authorizes protected endpoints', async () => {
        const loginResponse = await fetch(
            `${apiBaseUrl}/api/login`,
            jsonRequest('POST', { username: 'user', password: 'pass' })
        );
        const login = await loginResponse.json();

        expect(loginResponse.status).toBe(200);
        expect(login).toMatchObject({
            success: true,
            token: expect.any(String)
        });

        const protectedResponse = await fetch(`${apiBaseUrl}/api/protected`, {
            headers: { Authorization: `Bearer ${login.token}` }
        });
        expect(protectedResponse.status).toBe(200);
        expect((await protectedResponse.json()).success).toBe(true);

        const unauthorizedResponse = await fetch(`${apiBaseUrl}/api/protected`);
        expect(unauthorizedResponse.status).toBe(401);

        const adminResponse = await fetch(`${apiBaseUrl}/api/admin`, {
            headers: { Authorization: `Bearer ${login.token}` }
        });
        expect(adminResponse.status).toBe(200);
    });
});
