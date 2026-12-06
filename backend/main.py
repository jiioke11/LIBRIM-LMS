import sqlite3
#FastAPI helps receive requests from a browser or another application and return responses.
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from contextlib import asynccontextmanager
from pathlib import Path
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

#APPLICATION STARTUP
@asynccontextmanager
async def lifespan(app: FastAPI):
    create_table()
    yield


#create application
app = FastAPI(
    title="Library Management System",
    lifespan=lifespan
)

#frontend configuration
PROJECT_ROOT = Path(__file__).resolve().parent.parent
FRONTEND_DIR = PROJECT_ROOT / "frontend"

app.mount(
    "/static",
    StaticFiles(directory=FRONTEND_DIR),
    name="static"
)

# DATABASE CONFIGURATION
DATABASE = Path(__file__).resolve().parent / "library.db"

# DATA MODELS
class Book(BaseModel):
    title: str
    author: str
    isbn: str | None = None
    year: int


#DATABASE CONNECTION
#allows each operation to obtain its own connection, specifically for when there are alot of users using the application
def get_connection():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row #access columns by name
    return conn


# CREATE TABLE
def create_table():
    conn = get_connection()

    try:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS books (
                book_id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                author TEXT NOT NULL,
                isbn TEXT UNIQUE,
                year INTEGER
            )
        """)
        conn.commit()
    finally:
        conn.close()


#FastAPI uses routes/endpoints, rather than main menus
# 1. HOME
@app.get("/")
def home():
    return FileResponse(FRONTEND_DIR / "index.html")


# 2. REGISTER BOOK
@app.post("/books", status_code=201)
def register_book(book: Book):
    conn = get_connection()

    try:
        cursor = conn.execute("""
            INSERT INTO books (title, author, isbn, year)
            VALUES (?, ?, ?, ?)
        """, (book.title, book.author, book.isbn, book.year))

        conn.commit()

        return {
            "message": "Book registered successfully!",
            "book_id": cursor.lastrowid
        }

    except sqlite3.IntegrityError:
        raise HTTPException(
            status_code=409,
            detail="A book with this ISBN already exists."
        )

    finally:
        conn.close()


# 3. RETRIEVE ALL BOOKS
@app.get("/books")
def retrieve_books():
    conn = get_connection()

    try:
        books = conn.execute(
            "SELECT * FROM books"
        ).fetchall()

#the list comprehension converts every book into a dictionary and places them inside a list.
#FastAPI then converts that list into JSON.
        return [dict(book) for book in books]

    finally:
        conn.close()


# 4. SEARCH FOR ONE BOOK
@app.get("/books/{book_id}")
def search_book(book_id: int):
    conn = get_connection()

    try:
        book = conn.execute("""
            SELECT * FROM books
            WHERE book_id = ?
        """, (book_id,)).fetchone()

        if book is None:
            raise HTTPException(
                status_code=404,
                detail="Book not found."
            )

        return dict(book)

    finally:
        conn.close()


# 5. MODIFY BOOK
@app.put("/books/{book_id}")
def modify_book(book_id: int, book: Book):
    conn = get_connection()

    try:
        cursor = conn.execute("""
            UPDATE books
            SET title = ?, author = ?, isbn = ?, year = ?
            WHERE book_id = ?
        """, (
            book.title,
            book.author,
            book.isbn,
            book.year,
            book_id
        ))

        if cursor.rowcount == 0:
            raise HTTPException(
                status_code=404,
                detail="Book not found."
            )

        conn.commit()

        return {"message": "Book modified successfully!"}

    except sqlite3.IntegrityError:
        raise HTTPException(
            status_code=409,
            detail="A book with this ISBN already exists."
        )

    finally:
        conn.close()


# 6. DELETE BOOK
@app.delete("/books/{book_id}")
def delete_book(book_id: int):
    conn = get_connection()

    try:
        cursor = conn.execute("""
            DELETE FROM books
            WHERE book_id = ?
        """, (book_id,))

        if cursor.rowcount == 0:
            raise HTTPException(
                status_code=404,
                detail="Book not found."
            )

        conn.commit()

        return {"message": "Book deleted successfully!"}

    finally:
        conn.close()