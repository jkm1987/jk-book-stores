from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import RedirectResponse
from pydantic import BaseModel
from typing import List, Optional
import json
import os
import time
import datetime

app = FastAPI(title="JK BOOK STORES")

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DB_FILE = "data.json"

# Helper functions for local JSON database
def read_db():
    if not os.path.exists(DB_FILE):
        default_data = {
            "users": [],
            "books": [
                {"_id": "1", "title": "The Great Gatsby", "author": "F. Scott Fitzgerald", "price": 299.0, "stock": 15},
                {"_id": "2", "title": "To Kill a Mockingbird", "author": "Harper Lee", "price": 350.0, "stock": 10}
            ],
            "sales": []
        }
        with open(DB_FILE, "w") as f:
            json.dump(default_data, f, indent=2)
            
    with open(DB_FILE, "r") as f:
        return json.load(f)

def write_db(data):
    with open(DB_FILE, "w") as f:
        json.dump(data, f, indent=2)

# --- Pydantic Data Models ---
class UserAuth(BaseModel):
    username: str
    password: str

class PasswordReset(BaseModel):
    username: str
    newPassword: str

class Book(BaseModel):
    title: str
    author: str
    price: float
    stock: int

class StockUpdate(BaseModel):
    stock: int

class SaleItem(BaseModel):
    bookId: str
    title: str
    price: float
    quantity: int
    subtotal: float

class SaleCreate(BaseModel):
    customerName: str
    customerPhone: str
    customerAddress: Optional[str] = ""
    items: List[SaleItem]
    subtotal: float
    gstAmount: float
    cstAmount: float
    totalAmount: float

# --- Authentication Routes ---
@app.post("/api/auth/signup")
def signup(user: UserAuth):
    db = read_db()
    if any(u["username"] == user.username for u in db["users"]):
        raise HTTPException(status_code=400, detail="User already exists")
    
    new_user = {
        "_id": str(int(time.time() * 1000)),
        "username": user.username,
        "password": user.password
    }
    db["users"].append(new_user)
    write_db(db)
    return {"message": "User created successfully"}

@app.post("/api/auth/login")
def login(user: UserAuth):
    db = read_db()
    found = next((u for u in db["users"] if u["username"] == user.username and u["password"] == user.password), None)
    if not found:
        raise HTTPException(status_code=400, detail="Invalid credentials")
    
    return {"token": f"py-token-{found['_id']}", "username": found["username"]}

@app.post("/api/auth/reset-password")
def reset_password(data: PasswordReset):
    db = read_db()
    user = next((u for u in db["users"] if u["username"] == data.username), None)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    user["password"] = data.newPassword
    write_db(db)
    return {"message": "Password reset successfully"}

# --- Book / Inventory Routes ---

@app.get("/api/books")
def get_books():
    db = read_db()
    return db["books"]

@app.post("/api/books")
def add_book(book: Book):
    db = read_db()
    new_book = {
        "_id": str(int(time.time() * 1000)),
        "title": book.title,
        "author": book.author,
        "price": book.price,
        "stock": book.stock
    }
    db["books"].append(new_book)
    write_db(db)
    return new_book

@app.put("/api/books/{book_id}")
def update_stock(book_id: str, update: StockUpdate):
    db = read_db()
    for b in db["books"]:
        if b["_id"] == book_id:
            b["stock"] = update.stock
            write_db(db)
            return b
    raise HTTPException(status_code=404, detail="Book not found")

@app.delete("/api/books/{book_id}")
def delete_book(book_id: str):
    db = read_db()
    db["books"] = [b for b in db["books"] if b["_id"] != book_id]
    write_db(db)
    return {"message": "Book deleted successfully"}

# --- Sales & History Routes ---
@app.get("/api/sales")
def get_all_sales():
    db = read_db()
    return sorted(db["sales"], key=lambda x: x.get("createdAt", ""), reverse=True)

@app.post("/api/sales")
def complete_sale(sale: SaleCreate):
    db = read_db()
    for item in sale.items:
        for b in db["books"]:
            if b["_id"] == item.bookId:
                b["stock"] = max(0, b["stock"] - item.quantity)
    
    sale_id = f"SALE_{int(time.time() * 1000)}"
    new_sale = {
        "_id": sale_id,
        "customerName": sale.customerName,
        "customerPhone": sale.customerPhone,
        "customerAddress": sale.customerAddress,
        "items": [item.dict() for item in sale.items],
        "subtotal": sale.subtotal,
        "gstAmount": sale.gstAmount,
        "cstAmount": sale.cstAmount,
        "totalAmount": sale.totalAmount,
        "paymentMethod": "QR Code Scan",
        "paymentStatus": "COMPLETED",
        "createdAt": datetime.datetime.now().isoformat()
    }
    db["sales"].append(new_sale)
    write_db(db)
    return {"saleId": sale_id}

@app.get("/api/sales/{sale_id}")
def get_sale(sale_id: str):
    db = read_db()
    sale = next((s for s in db["sales"] if s["_id"] == sale_id), None)
    if not sale:
        raise HTTPException(status_code=404, detail="Sale not found")
    return sale

# --- Robust Frontend Directory Detection ---
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
possible_paths = [
    os.path.join(BASE_DIR, "..", "frontend"),
    os.path.join(BASE_DIR, "frontend"),
    os.path.join(os.getcwd(), "frontend"),
    os.path.join(os.getcwd(), "..", "frontend")
]

FRONTEND_DIR = None
for p in possible_paths:
    if os.path.exists(p) and os.path.exists(os.path.join(p, "pages")):
        FRONTEND_DIR = os.path.abspath(p)
        break

if FRONTEND_DIR:
    print(f"Serving frontend from: {FRONTEND_DIR}")
    app.mount("/frontend", StaticFiles(directory=FRONTEND_DIR, html=True), name="frontend")

@app.get("/")
def read_root():
    if FRONTEND_DIR:
        return RedirectResponse(url="/frontend/pages/login.html")
    return {"message": "Backend API running. 'frontend' folder not found."}