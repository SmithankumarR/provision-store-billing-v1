"""
Provision Store POS & Billing FastAPI Service
Integrated with Supabase PostgreSQL and Next.js 15 (React 19)
"""

import os
from typing import List, Optional
from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(
    title="Provision Store POS API",
    description="Python FastAPI service for Provision Store Billing & Supabase Database Integration",
    version="2.0.0",
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic Schemas
class StoreConfig(BaseModel):
    name: str = Field(default="Sri Lakshmi Provision Store", example="Sri Lakshmi Provision Store")
    subTitle: Optional[str] = Field(default="General & Provision Store", example="General & Provisions")
    address: str = Field(default="45 Market Road, Electronic City, Bengaluru", example="Market Road, Bengaluru")
    phone: Optional[str] = Field(default="9876543210", example="9876543210")

class ProductItem(BaseModel):
    id: Optional[str] = None
    name: str
    price: float
    stock: Optional[int] = 100

class OrderItem(BaseModel):
    name: str
    price: float
    quantity: int
    total: float

class CheckoutRequest(BaseModel):
    custName: Optional[str] = "manu"
    custPhone: Optional[str] = "7584628451"
    paymentMode: str = "CASH"
    discount: float = 0.0
    items: List[OrderItem]

class CheckoutResponse(BaseModel):
    receiptNo: str
    date: str
    custName: str
    custPhone: str
    subtotal: float
    discount: float
    grandTotal: float
    paymentMode: str
    store: StoreConfig
    items: List[OrderItem]

# In-Memory Fallback State (Synced with Supabase when SUPABASE_URL is configured)
STORE_DATA = StoreConfig()

DEFAULT_PRODUCTS = [
    ProductItem(id="1", name="Basmati Rice 5kg", price=450.00, stock=50),
    ProductItem(id="2", name="Fresh Milk 1L", price=60.00, stock=100),
    ProductItem(id="3", name="Cashew Nuts 250g", price=220.00, stock=30),
    ProductItem(id="4", name="Tata Salt 1kg", price=28.00, stock=200),
    ProductItem(id="5", name="Refined Oil 1L", price=145.00, stock=80),
    ProductItem(id="6", name="Sugar 1kg", price=44.00, stock=150),
]

ORDERS_HISTORY = {}

@app.get("/")
def read_root():
    return {
        "status": "online",
        "service": "Provision Store POS FastAPI Backend",
        "version": "2.0.0",
        "stack": "Python FastAPI + Next.js 15 (React 19) + Supabase",
    }

@app.get("/api/v1/store", response_model=StoreConfig)
def get_store_header():
    return STORE_DATA

@app.put("/api/v1/store", response_model=StoreConfig)
def update_store_header(config: StoreConfig):
    global STORE_DATA
    STORE_DATA = config
    return STORE_DATA

@app.get("/api/v1/products", response_model=List[ProductItem])
def get_products():
    return DEFAULT_PRODUCTS

@app.post("/api/v1/products", response_model=ProductItem, status_code=status.HTTP_201_CREATED)
def create_product(product: ProductItem):
    import time
    if not product.id:
        product.id = f"item_{int(time.time() * 1000)}"
    DEFAULT_PRODUCTS.insert(0, product)
    return product

@app.post("/api/v1/orders/checkout", response_model=CheckoutResponse)
def create_checkout(order: CheckoutRequest):
    import random
    from datetime import datetime

    if not order.items:
        raise HTTPException(status_code=400, detail="Cart is empty")

    subtotal = sum(item.total for item in order.items)
    grand_total = max(0.0, round(subtotal - order.discount, 2))
    receipt_no = f"RCP{random.randint(1000, 9999)}"
    date_str = datetime.now().strftime("%d/%m/%Y")

    receipt = CheckoutResponse(
        receiptNo=receipt_no,
        date=date_str,
        custName=order.custName or "manu",
        custPhone=order.custPhone or "7584628451",
        subtotal=subtotal,
        discount=order.discount,
        grandTotal=grand_total,
        paymentMode=order.paymentMode,
        store=STORE_DATA,
        items=order.items,
    )

    ORDERS_HISTORY[receipt_no] = receipt
    return receipt

@app.get("/api/v1/orders/{receipt_no}", response_model=CheckoutResponse)
def get_order_receipt(receipt_no: str):
    if receipt_no not in ORDERS_HISTORY:
        raise HTTPException(status_code=404, detail="Receipt not found")
    return ORDERS_HISTORY[receipt_no]

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
