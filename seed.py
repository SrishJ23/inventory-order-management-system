"""
Seed script — adds sample products, customers and orders.
Run with: python seed.py
"""

import os
import requests

BASE = os.getenv("API_URL", "http://localhost:8000")


def post(path, data):
    r = requests.post(f"{BASE}{path}", json=data)
    if r.status_code in (200, 201):
        return r.json()
    # skip if already exists (409 conflict)
    if r.status_code == 409:
        print(f"  skipped (already exists): {data.get('name') or data.get('full_name') or data.get('sku') or ''}")
        return None
    print(f"  ERROR {r.status_code}: {r.text}")
    return None


print("\n-- Products --------------------------------------")

products_data = [
    {"name": "MacBook Pro 14\"",   "sku": "MBP-14-M3",  "description": "Apple M3 chip, 16GB RAM, 512GB SSD",    "price": 1999.00, "quantity": 25},
    {"name": "iPhone 15 Pro",      "sku": "IPH-15P-256", "description": "256GB, Natural Titanium",               "price": 1199.00, "quantity": 40},
    {"name": "AirPods Pro",        "sku": "APP-2ND-GEN", "description": "2nd generation, Active Noise Cancellation", "price": 249.00, "quantity": 60},
    {"name": "iPad Air 5th Gen",   "sku": "IPAD-AIR-5", "description": "10.9-inch, M1 chip, 64GB WiFi",         "price": 599.00, "quantity": 8},
    {"name": "Magic Keyboard",     "sku": "MK-TOUCH-ID", "description": "With Touch ID, for Mac",               "price": 149.00, "quantity": 5},
    {"name": "Dell XPS 15",        "sku": "DELL-XPS-15", "description": "i7 13th gen, 32GB RAM, 1TB SSD",       "price": 1749.00, "quantity": 12},
    {"name": "Samsung 4K Monitor", "sku": "SAM-4K-27",  "description": "27\" 4K UHD IPS, 144Hz",               "price": 499.00, "quantity": 3},
    {"name": "Logitech MX Master 3","sku": "LOG-MX3",   "description": "Advanced wireless mouse",               "price": 99.00,  "quantity": 35},
]

product_ids = {}
for p in products_data:
    result = post("/products/", p)
    if result:
        product_ids[p["sku"]] = result["id"]
        print(f"  [+] {p['name']} - ${p['price']} (qty: {p['quantity']})")


print("\n-- Customers -------------------------------------")

customers_data = [
    {"full_name": "Arjun Sharma",    "email": "arjun.sharma@gmail.com",    "phone": "+91 98201 34567"},
    {"full_name": "Neha Verma",      "email": "neha.verma@gmail.com",      "phone": "+91 97300 56789"},
    {"full_name": "Rohit Mehta",     "email": "rohit.mehta@outlook.com",   "phone": "+91 99876 12345"},
    {"full_name": "Kavya Nair",      "email": "kavya.nair@yahoo.com",      "phone": "+91 96543 78901"},
    {"full_name": "Punit Yadav",     "email": "punit.yadav@gmail.com",     "phone": "+91 98765 43210"},
]

customer_ids = {}
for c in customers_data:
    result = post("/customers/", c)
    if result:
        customer_ids[c["email"]] = result["id"]
        print(f"  [+] {c['full_name']} - {c['email']}")


print("\n-- Orders ----------------------------------------")

# need all IDs present to place orders
if len(customer_ids) >= 3 and len(product_ids) >= 4:
    cust = list(customer_ids.values())
    prods = product_ids

    orders_data = [
        {
            "customer_id": cust[0],
            "items": [
                {"product_id": prods.get("MBP-14-M3"),  "quantity": 1},
                {"product_id": prods.get("APP-2ND-GEN"), "quantity": 2},
            ]
        },
        {
            "customer_id": cust[1],
            "items": [
                {"product_id": prods.get("IPH-15P-256"), "quantity": 2},
                {"product_id": prods.get("MK-TOUCH-ID"), "quantity": 1},
            ]
        },
        {
            "customer_id": cust[2],
            "items": [
                {"product_id": prods.get("DELL-XPS-15"), "quantity": 1},
                {"product_id": prods.get("SAM-4K-27"),   "quantity": 1},
                {"product_id": prods.get("LOG-MX3"),     "quantity": 1},
            ]
        },
        {
            "customer_id": cust[3] if len(cust) > 3 else cust[0],
            "items": [
                {"product_id": prods.get("IPAD-AIR-5"),  "quantity": 1},
                {"product_id": prods.get("APP-2ND-GEN"), "quantity": 1},
            ]
        },
        {
            "customer_id": cust[4] if len(cust) > 4 else cust[1],
            "items": [
                {"product_id": prods.get("MBP-14-M3"),   "quantity": 1},
                {"product_id": prods.get("LOG-MX3"),      "quantity": 2},
            ]
        },
    ]

    # filter out any items where product_id is None
    for order in orders_data:
        order["items"] = [i for i in order["items"] if i["product_id"] is not None]

    for i, order in enumerate(orders_data, 1):
        result = post("/orders/", order)
        if result:
            print(f"  [+] Order #{result['id']} - {len(result['items'])} items - ${float(result['total_amount']):.2f}")
else:
    print("  skipping orders — some products/customers were already in DB, run again if needed")

print("\n[Done] Refresh your dashboard at the live frontend URL\n")
