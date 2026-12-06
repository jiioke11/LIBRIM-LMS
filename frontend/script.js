
const API_URL = "/books";

const bookForm = document.getElementById("book-form");
const booksList = document.getElementById("books-list");
const searchInput = document.getElementById("search");
const statusMessage = document.getElementById("status");

const formTitle = document.getElementById("form-title");
const submitBtn = document.getElementById("submit-btn");
const cancelBtn = document.getElementById("cancel-btn");

let books = [];
let editingId = null;


// DISPLAY STATUS MESSAGES
function showStatus(message) {
    statusMessage.textContent = message;
}


// UPDATE DASHBOARD STATISTICS
function updateDashboard() {
    document.getElementById("total-books").textContent = books.length;

    const uniqueAuthors = new Set(
        books.map(book => book.author.trim().toLowerCase())
    );

    document.getElementById("total-authors").textContent =
        uniqueAuthors.size;

    const years = books
        .map(book => Number(book.year))
        .filter(year => Number.isFinite(year));

    document.getElementById("latest-year").textContent =
        years.length ? Math.max(...years) : "—";

    document.getElementById("inventory-count").textContent =
        `${books.length} ${books.length === 1 ? "book" : "books"}`;
}


// RETRIEVE ALL BOOKS
async function loadBooks() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Could not retrieve books.");
        }

        books = await response.json();

        updateDashboard();
        displayBooks();

    } catch (error) {
        showStatus(error.message);
    }
}


// DISPLAY BOOKS
function displayBooks() {
    booksList.replaceChildren();

    const searchTerm = searchInput.value.toLowerCase().trim();

    const filteredBooks = books.filter(book =>
        book.title.toLowerCase().includes(searchTerm) ||
        book.author.toLowerCase().includes(searchTerm)
    );

    if (filteredBooks.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 6;
        cell.textContent = "No books found.";
        cell.style.textAlign = "center";
        cell.style.padding = "30px";

        row.appendChild(cell);
        booksList.appendChild(row);
        return;
    }

    filteredBooks.forEach(book => {
        const row = document.createElement("tr");

        const values = [
            book.book_id,
            book.title,
            book.author,
            book.isbn || "N/A",
            book.year
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actions = document.createElement("td");
        const buttons = document.createElement("div");

        buttons.className = "action-buttons";

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "edit-btn";
        editButton.onclick = () => editBook(book);

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.onclick = () => deleteBook(book.book_id);

        buttons.append(editButton, deleteButton);
        actions.appendChild(buttons);
        row.appendChild(actions);

        booksList.appendChild(row);
    });
}


// REGISTER OR MODIFY A BOOK
bookForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const book = {
        title: document.getElementById("title").value.trim(),
        author: document.getElementById("author").value.trim(),
        isbn: document.getElementById("isbn").value.trim() || null,
        year: Number(document.getElementById("year").value)
    };

    const url = editingId === null
        ? API_URL
        : `${API_URL}/${editingId}`;

    const method = editingId === null ? "POST" : "PUT";

    try {
        const response = await fetch(url, {
            method: method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(book)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.detail || "Operation failed.");
        }

        showStatus(result.message);

        bookForm.reset();
        editingId = null;

        formTitle.textContent = "Add a New Book";
        submitBtn.textContent = "Register Book";
        cancelBtn.hidden = true;

        await loadBooks();

    } catch (error) {
        showStatus(error.message);
    }
});


// PREPARE BOOK FOR EDITING
function editBook(book) {
    editingId = book.book_id;

    document.getElementById("title").value = book.title;
    document.getElementById("author").value = book.author;
    document.getElementById("isbn").value = book.isbn || "";
    document.getElementById("year").value = book.year;

    formTitle.textContent = "Modify Book";
    submitBtn.textContent = "Save Changes";
    cancelBtn.hidden = false;

    document.getElementById("add-book").scrollIntoView({
        behavior: "smooth"
    });
}


// CANCEL EDITING
cancelBtn.addEventListener("click", function() {
    bookForm.reset();
    editingId = null;

    formTitle.textContent = "Add a New Book";
    submitBtn.textContent = "Register Book";
    cancelBtn.hidden = true;
});


// DELETE BOOK
async function deleteBook(bookId) {
    if (!confirm("Are you sure you want to delete this book?")) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${bookId}`, {
            method: "DELETE"
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.detail || "Deletion failed.");
        }

        showStatus(result.message);

        await loadBooks();

    } catch (error) {
        showStatus(error.message);
    }
}


// SEARCH BOOKS
searchInput.addEventListener("input", displayBooks);


// SIDEBAR NAVIGATION
document.querySelectorAll(".nav-link").forEach(link => {
    link.addEventListener("click", function() {
        document.querySelectorAll(".nav-link").forEach(item => {
            item.classList.remove("active");
        });

        this.classList.add("active");
    });
});


// INITIAL PAGE LOAD
loadBooks();
