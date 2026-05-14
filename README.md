# Restaurante QR - Prototipo web

Prototipo para restaurante con:

- Backend Node.js + Express + Sequelize + SQLite.
- Frontend React + Vite.
- Panel de mesero para seleccionar mesa, crear cuentas separadas, agregar productos, eliminar productos y cobrar.
- Vista cliente mediante QR para revisar cuenta en tiempo real, ver catálogo y registrar NIT/razón social.
- Seed de menú inventado y 12 mesas.
- Script de prueba rápida de API.

## 1. Backend

```bash
cd backend
cp .env.example .env
npm install
npm run seed
npm run dev
```

API: http://localhost:5000

## 2. Frontend

En otra terminal:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

App: http://localhost:5173

## 3. Flujo de prueba manual

1. Abre http://localhost:5173.
2. Selecciona una mesa.
3. Crea una cuenta con el nombre de una persona.
4. Agrega productos desde el menú.
5. Elimina o cambia cantidades.
6. Escanea o abre el QR de la mesa.
7. En la vista cliente, revisa la cuenta y escribe NIT/razón social.
8. En el panel del mesero, marca la cuenta como pagada.

## 4. Prueba rápida de API

Con backend encendido:

```bash
cd backend
npm run smoke:test
```

## 5. Endpoints principales

- GET /api/health
- GET /api/menu
- GET /api/tables
- GET /api/tables/:id/qr
- GET /api/tables/token/:token
- GET /api/orders/table/:tableId
- POST /api/orders
- POST /api/orders/:id/items
- PATCH /api/orders/items/:itemId
- DELETE /api/orders/items/:itemId
- PATCH /api/orders/:id/billing
- PATCH /api/orders/:id/pay
