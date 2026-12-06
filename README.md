# LIBRIM LMS – Library Management System

LIBRIM LMS is a full-stack Library Management System built with **Python, FastAPI, SQLite, HTML, CSS, and JavaScript**. It provides a web-based interface for managing a library's book inventory.

## Features

- **Register Books:** Add new books to the library inventory.
- **Retrieve Books:** Display all registered books.
- **Search Books:** Search and filter books in the inventory.
- **Modify Books:** Update existing book information.
- **Delete Books:** Remove books from the inventory.
- **Dashboard Statistics:** View inventory statistics, including total books and unique authors.
- **Persistent Storage:** Store book records using SQLite.
- **REST API:** Handle frontend and backend communication through FastAPI endpoints.

## Technologies Used

- **Backend:** Python, FastAPI
- **Database:** SQLite
- **Frontend:** HTML, CSS, JavaScript
- **API:** REST API

## Project Structure

```text
LIBRIM-LMS/
│
├── backend/
│   └── main.py
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Python 3 installed.
- Git installed.
- A web browser.

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/jiioke11/LIBRIM-LMS.git
   ```

2. Navigate into the project directory:

   ```bash
   cd "LIBRIM-LMS"
   ```

3. Create a virtual environment:

   ```bash
   python -m venv venv
   ```

4. Activate the virtual environment.

   **Windows (Command Prompt):**

   ```bash
   venv\Scripts\activate.bat
   ```

   **Windows (PowerShell):**

   ```powershell
   .\venv\Scripts\Activate.ps1
   ```

5. Install the required dependencies:

   ```bash
   python -m pip install fastapi uvicorn
   ```

### Running the Application

From the project root directory, run:

```bash
python -m uvicorn backend.main:app --reload
```

Open your browser and visit:

```text
http://127.0.0.1:8000
```

The application uses SQLite for database storage.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/books` | Register a new book |
| GET | `/books` | Retrieve all books |
| GET | `/books/{book_id}` | Retrieve a specific book |
| PUT | `/books/{book_id}` | Update a book |
| DELETE | `/books/{book_id}` | Delete a book |

## Future Improvements

- User authentication and role management.
- Book borrowing and returning functionality.
- Book availability tracking.
- Improved reporting and analytics.

---

**Author:** Marvellous Chijioke