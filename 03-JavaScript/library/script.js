// Upeka's Reading Room
// My personal digital bookshelf


// ========================================
// BOOK CONSTRUCTOR
// ========================================

const myLibrary = [];

function Book(title, author, pages, genre, status,
              pagesRead, cover, rating, notes, favourite) {

    this.id = crypto.randomUUID();

    this.title = title;
    this.author = author;
    this.pages = Number(pages);
    this.genre = genre;

    this.status = status;
    this.read = status === "finished";

    this.pagesRead = Number(pagesRead);
    this.cover = cover;
    this.rating = Number(rating);
    this.notes = notes;
    this.favourite = favourite;

    this.dateAdded = new Date().toISOString();

    this.dateFinished = this.read
        ? new Date().toISOString()
        : null;

    if (this.read) {
        this.pagesRead = this.pages;
    }

    if (this.status === "wishlist") {
        this.pagesRead = 0;
    }
}


// Change the read status of a book

Book.prototype.toggleRead = function () {

    this.read = !this.read;

    if (this.read) {

        this.status = "finished";
        this.pagesRead = this.pages;
        this.dateFinished = new Date().toISOString();

    } else {

        this.status = "reading";
        this.pagesRead = 0;
        this.dateFinished = null;

    }

};


// Calculate reading progress

Book.prototype.getProgress = function () {

    return Math.round(
        (this.pagesRead / this.pages) * 100
    );

};


// Add a book to the library

function addBookToLibrary(title, author, pages, genre,
                          status, pagesRead, cover,
                          rating, notes, favourite) {

    const book = new Book(
        title,
        author,
        pages,
        genre,
        status,
        pagesRead,
        cover,
        rating,
        notes,
        favourite
    );

    myLibrary.push(book);

}


// ========================================
// LOCAL STORAGE
// ========================================

function saveLibrary() {

    try {

        localStorage.setItem(
            "reading-room-books",
            JSON.stringify(myLibrary)
        );

    } catch (error) {

        console.error("Could not save library:", error);

    }

}


function loadLibrary() {

    try {

        const savedBooks = localStorage.getItem(
            "reading-room-books"
        );

        if (!savedBooks) {
            return;
        }

        const books = JSON.parse(savedBooks);

        books.forEach(book => {

            // Restore prototype methods after loading JSON

            const restoredBook = Object.assign(
                Object.create(Book.prototype),
                book
            );

            myLibrary.push(restoredBook);

        });

    } catch (error) {

        console.error("Could not load library:", error);

    }

}


// ========================================
// SELECT ELEMENTS
// ========================================

const booksGrid = document.getElementById("books-grid");

const bookDialog = document.getElementById("book-dialog");
const bookForm = document.getElementById("book-form");

const searchInput = document.getElementById("search-input");
const genreFilter = document.getElementById("genre-filter");
const sortBooks = document.getElementById("sort-books");

const goalDialog = document.getElementById("goal-dialog");
const goalForm = document.getElementById("goal-form");

let currentFilter = "all";
let editingBookId = null;

const currentYear = new Date().getFullYear();

let readingGoal = 24;


// ========================================
// HELPER FUNCTIONS
// ========================================

function refreshIcons() {

    if (window.lucide) {
        lucide.createIcons();
    }

}


function escapeHTML(text) {

    return String(text)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");

}


function getBook(id) {

    return myLibrary.find(book => book.id === id);

}


function getStatusText(status) {

    if (status === "finished") {
        return "Finished";
    }

    if (status === "reading") {
        return "Currently Reading";
    }

    return "Want to Read";

}


// Give books without covers a colour

function getCoverColour(title) {

    const colours = [
        "#795548",
        "#596b50",
        "#79536c",
        "#4e6475",
        "#936d42",
        "#87504b",
        "#5b5877",
        "#486d65"
    ];

    let total = 0;

    for (let i = 0; i < title.length; i++) {

        total += title.charCodeAt(i);

    }

    return colours[total % colours.length];

}


// Only allow normal web image URLs

function getCoverURL(cover) {

    if (!cover) {
        return "";
    }

    try {

        const url = new URL(cover);

        if (url.protocol === "https:" ||
            url.protocol === "http:") {

            return url.href;

        }

    } catch (error) {

        return "";

    }

    return "";

}


// ========================================
// BOOK COVER
// ========================================

function createPlaceholder(book) {

    return `
        <div
            class="placeholder-cover"
            style="--cover-color: ${getCoverColour(book.title)}"
        >

            <i data-lucide="book-open"></i>

            <strong>${escapeHTML(book.title)}</strong>

            <span>${escapeHTML(book.author)}</span>

        </div>
    `;

}


function createBookCover(book) {

    const coverURL = getCoverURL(book.cover);

    if (coverURL) {

        return `
            <img
                src="${escapeHTML(coverURL)}"
                alt="Cover of ${escapeHTML(book.title)}"
                loading="lazy"
                class="cover-image"
            >
        `;

    }

    return createPlaceholder(book);

}


// ========================================
// DISPLAY BOOKS
// ========================================

function displayBooks() {

    const search = searchInput.value.trim().toLowerCase();

    let books = myLibrary.filter(book => {

        const matchesSearch =
            book.title.toLowerCase().includes(search) ||
            book.author.toLowerCase().includes(search) ||
            book.genre.toLowerCase().includes(search);

        const matchesGenre =
            genreFilter.value === "all" ||
            book.genre === genreFilter.value;

        let matchesStatus = true;

        if (currentFilter === "favourites") {

            matchesStatus = book.favourite;

        } else if (currentFilter !== "all") {

            matchesStatus = book.status === currentFilter;

        }

        return matchesSearch && matchesGenre && matchesStatus;

    });


    // Sort the displayed books

    if (sortBooks.value === "title") {

        books.sort((a, b) => a.title.localeCompare(b.title));

    } else if (sortBooks.value === "author") {

        books.sort((a, b) => a.author.localeCompare(b.author));

    } else if (sortBooks.value === "rating") {

        books.sort((a, b) => b.rating - a.rating);

    } else {

        books.sort((a, b) =>
            b.dateAdded.localeCompare(a.dateAdded)
        );

    }


    document.getElementById("book-count").textContent =
        `${books.length} ${books.length === 1 ? "book" : "books"}`;


    // Empty bookshelf

    if (books.length === 0) {

        booksGrid.innerHTML = `
            <div class="empty-state">

                <i data-lucide="library"></i>

                <h3>
                    ${myLibrary.length === 0
                        ? "Your story starts here."
                        : "No matching books."}
                </h3>

                <p>
                    ${myLibrary.length === 0
                        ? "Add your first book and begin building your little library."
                        : "Try another search or change your filters."}
                </p>

                ${myLibrary.length === 0
                    ? `<button id="empty-add-book" class="primary-button">
                        Add My First Book
                       </button>`
                    : ""}

            </div>
        `;

        const emptyButton = document.getElementById(
            "empty-add-book"
        );

        if (emptyButton) {

            emptyButton.addEventListener("click", () => {
                openBookDialog();
            });

        }

        refreshIcons();

        return;

    }


    // Create a card for every book

    booksGrid.innerHTML = "";

    books.forEach(book => {

        const card = document.createElement("article");

        card.classList.add("book-card");

        card.dataset.id = book.id;

        const progress = book.getProgress();

        const stars = book.rating > 0
            ? "★".repeat(book.rating) +
              "☆".repeat(5 - book.rating)
            : "";

        card.innerHTML = `

            <div class="book-cover">

                ${createBookCover(book)}

                <button
                    class="icon-button favourite-button
                    ${book.favourite ? "is-favourite" : ""}"
                    aria-label="Toggle favourite"
                    aria-pressed="${book.favourite}"
                    title="Favourite"
                >
                    <i data-lucide="heart"></i>
                </button>

            </div>


            <div class="book-content">

                <span class="book-genre">
                    ${escapeHTML(book.genre)}
                </span>

                <div>

                    <h3 class="book-title">
                        ${escapeHTML(book.title)}
                    </h3>

                    <p class="book-author">
                        ${escapeHTML(book.author)}
                    </p>

                </div>


                <div class="book-details">

                    <span>${book.pages} pages</span>

                    <span class="status status-${book.status}">
                        ${getStatusText(book.status)}
                    </span>

                </div>


                ${book.rating > 0
                    ? `<p class="rating" aria-label="${book.rating} out of 5 stars">
                        ${stars}
                       </p>`
                    : `<p class="unrated">Not rated yet</p>`}


                <div class="book-progress">

                    <p>
                        <span>
                            ${book.pagesRead} / ${book.pages} pages
                        </span>

                        <span>${progress}%</span>
                    </p>

                    <div class="progress-track">

                        <div
                            class="progress-fill"
                            style="width: ${progress}%"
                        ></div>

                    </div>

                </div>


                ${book.notes
                    ? `<details class="book-notes">

                        <summary>My Reading Journal</summary>

                        <p>${escapeHTML(book.notes)}</p>

                       </details>`
                    : ""}


                <div class="book-actions">

                    <button class="secondary-button toggle-read">

                        <i data-lucide="${book.read
                            ? "rotate-ccw"
                            : "check"}"></i>

                        ${book.read
                            ? "Mark Unread"
                            : "Mark Finished"}

                    </button>

                    <button
                        class="icon-button edit-book"
                        aria-label="Edit book"
                        title="Edit book"
                    >
                        <i data-lucide="pencil"></i>
                    </button>

                    <button
                        class="icon-button remove-book"
                        aria-label="Remove book"
                        title="Remove book"
                    >
                        <i data-lucide="trash-2"></i>
                    </button>

                </div>

            </div>

        `;


        // Use a placeholder if an image fails to load

        const image = card.querySelector(".cover-image");

        if (image) {

            image.addEventListener("error", () => {

                image.insertAdjacentHTML(
                    "beforebegin",
                    createPlaceholder(book)
                );

                image.remove();

                refreshIcons();

            }, { once: true });

        }

        booksGrid.appendChild(card);

    });

    refreshIcons();

}


// ========================================
// ADD AND EDIT BOOKS
// ========================================

function openBookDialog(book = null) {

    bookForm.reset();

    editingBookId = book ? book.id : null;

    document.getElementById("form-error").textContent = "";

    document.getElementById("dialog-title").textContent =
        book ? "Edit Book" : "Add a Book";


    if (book) {

        document.getElementById("book-title").value =
            book.title;

        document.getElementById("book-author").value =
            book.author;

        document.getElementById("book-pages").value =
            book.pages;

        document.getElementById("pages-read").value =
            book.pagesRead;

        document.getElementById("book-genre").value =
            book.genre;

        document.getElementById("book-status").value =
            book.status;

        document.getElementById("book-cover").value =
            book.cover;

        document.getElementById("book-rating").value =
            book.rating;

        document.getElementById("book-notes").value =
            book.notes;

        document.getElementById("book-favourite").checked =
            book.favourite;

    }

    bookDialog.showModal();

}


document.getElementById("new-book")
    .addEventListener("click", () => {

        openBookDialog();

    });


// Update pages when the reading status changes

document.getElementById("book-status")
    .addEventListener("change", event => {

        const pages = document.getElementById("book-pages");
        const pagesRead = document.getElementById("pages-read");

        if (event.target.value === "finished") {

            pagesRead.value = pages.value || 0;

        } else if (event.target.value === "wishlist") {

            pagesRead.value = 0;

        }

    });


bookForm.addEventListener("submit", event => {

    event.preventDefault();

    const title = document.getElementById("book-title")
        .value.trim();

    const author = document.getElementById("book-author")
        .value.trim();

    const pages = Number(
        document.getElementById("book-pages").value
    );

    let pagesRead = Number(
        document.getElementById("pages-read").value
    );

    const genre = document.getElementById("book-genre").value;

    let status = document.getElementById("book-status").value;

    const cover = document.getElementById("book-cover")
        .value.trim();

    const rating = Number(
        document.getElementById("book-rating").value
    );

    const notes = document.getElementById("book-notes")
        .value.trim();

    const favourite = document.getElementById(
        "book-favourite"
    ).checked;

    const error = document.getElementById("form-error");

    error.textContent = "";


    // Validate the form

    if (!title || !author || pages < 1) {

        error.textContent =
            "Please enter the title, author and total pages.";

        return;

    }

    if (pagesRead < 0 || pagesRead > pages) {

        error.textContent =
            "Pages read cannot exceed the total number of pages.";

        return;

    }

    if (cover && !getCoverURL(cover)) {

        error.textContent =
            "Please enter a valid HTTP or HTTPS image URL.";

        return;

    }


    // Keep reading status and progress consistent

    if (status === "finished") {

        pagesRead = pages;

    } else if (status === "wishlist") {

        pagesRead = 0;

    } else if (pagesRead === pages) {

        status = "finished";

    }


    // Edit an existing book

    if (editingBookId) {

        const book = getBook(editingBookId);

        const wasFinished = book.read;

        book.title = title;
        book.author = author;
        book.pages = pages;
        book.genre = genre;

        book.status = status;
        book.read = status === "finished";

        book.pagesRead = pagesRead;
        book.cover = cover;
        book.rating = rating;
        book.notes = notes;
        book.favourite = favourite;

        if (book.read && !wasFinished) {

            book.dateFinished = new Date().toISOString();

        } else if (!book.read) {

            book.dateFinished = null;

        }

    } else {

        // Add a new book

        addBookToLibrary(
            title,
            author,
            pages,
            genre,
            status,
            pagesRead,
            cover,
            rating,
            notes,
            favourite
        );

    }

    saveLibrary();

    bookDialog.close();

    updateLibrary();

});


// ========================================
// BOOK CARD BUTTONS
// ========================================

// Handle all book buttons using one event listener

booksGrid.addEventListener("click", event => {

    const button = event.target.closest("button");

    if (!button) {
        return;
    }

    const card = button.closest(".book-card");

    if (!card) {
        return;
    }

    const book = getBook(card.dataset.id);

    if (!book) {
        return;
    }


    // Remove a book

    if (button.classList.contains("remove-book")) {

        const confirmed = confirm(
            `Remove "${book.title}" from your library?`
        );

        if (!confirmed) {
            return;
        }

        const index = myLibrary.findIndex(
            item => item.id === book.id
        );

        myLibrary.splice(index, 1);

    }


    // Change read status

    else if (button.classList.contains("toggle-read")) {

        book.toggleRead();

    }


    // Favourite a book

    else if (button.classList.contains("favourite-button")) {

        book.favourite = !book.favourite;

    }


    // Edit a book

    else if (button.classList.contains("edit-book")) {

        openBookDialog(book);

        return;

    } else {

        return;

    }

    saveLibrary();

    updateLibrary();

});


// ========================================
// READING STATISTICS
// ========================================

function updateStatistics() {

    const finished = myLibrary.filter(book =>
        book.status === "finished"
    ).length;

    const reading = myLibrary.filter(book =>
        book.status === "reading"
    ).length;

    const wishlist = myLibrary.filter(book =>
        book.status === "wishlist"
    ).length;

    document.getElementById("total-books").textContent =
        myLibrary.length;

    document.getElementById("finished-books").textContent =
        finished;

    document.getElementById("reading-books").textContent =
        reading;

    document.getElementById("wishlist-books").textContent =
        wishlist;

}


// ========================================
// READING CHALLENGE
// ========================================

function loadReadingGoal() {

    try {

        const savedGoal = Number(
            localStorage.getItem(`reading-goal-${currentYear}`)
        );

        if (savedGoal > 0) {

            readingGoal = savedGoal;

        }

    } catch (error) {

        console.error("Could not load reading goal:", error);

    }

}


function updateReadingChallenge() {

    document.getElementById("challenge-year").textContent =
        currentYear;


    // Only count books finished during the current year

    const finishedThisYear = myLibrary.filter(book => {

        return book.read &&
            book.dateFinished &&
            new Date(book.dateFinished).getFullYear() === currentYear;

    }).length;


    const percentage = Math.round(
        (finishedThisYear / readingGoal) * 100
    );

    document.getElementById("challenge-count").textContent =
        `${finishedThisYear} of ${readingGoal} books`;

    document.getElementById("challenge-percent").textContent =
        `${percentage}%`;

    document.getElementById("challenge-progress").style.width =
        `${Math.min(percentage, 100)}%`;


    const message = document.getElementById("challenge-message");

    if (percentage >= 100) {

        message.textContent =
            "You did it! A whole year of wonderful stories.";

    } else if (percentage >= 50) {

        message.textContent =
            "You're halfway there. Keep turning those pages!";

    } else if (finishedThisYear > 0) {

        message.textContent =
            "Every finished book is another little adventure.";

    } else {

        message.textContent =
            "Every great journey begins with a single page.";

    }

}


document.getElementById("edit-goal")
    .addEventListener("click", () => {

        document.getElementById("goal-input").value =
            readingGoal;

        goalDialog.showModal();

    });


goalForm.addEventListener("submit", event => {

    event.preventDefault();

    readingGoal = Number(
        document.getElementById("goal-input").value
    );

    try {

        localStorage.setItem(
            `reading-goal-${currentYear}`,
            readingGoal
        );

    } catch (error) {

        console.error("Could not save reading goal:", error);

    }

    goalDialog.close();

    updateReadingChallenge();

});


// ========================================
// SEARCH AND FILTERS
// ========================================

function updateGenreFilter() {

    const selectedGenre = genreFilter.value;

    const genres = [
        ...new Set(myLibrary.map(book => book.genre))
    ].sort();

    genreFilter.innerHTML =
        `<option value="all">All Genres</option>`;

    genres.forEach(genre => {

        const option = document.createElement("option");

        option.value = genre;
        option.textContent = genre;

        genreFilter.appendChild(option);

    });

    genreFilter.value = genres.includes(selectedGenre)
        ? selectedGenre
        : "all";

}


document.querySelectorAll(".filter-button")
    .forEach(button => {

        button.addEventListener("click", () => {

            currentFilter = button.dataset.filter;

            document.querySelectorAll(".filter-button")
                .forEach(item => {

                    item.classList.remove("active");

                });

            button.classList.add("active");

            displayBooks();

        });

    });


searchInput.addEventListener("input", displayBooks);

genreFilter.addEventListener("change", displayBooks);

sortBooks.addEventListener("change", displayBooks);


// ========================================
// LIGHT AND DARK MODE
// ========================================

const themeToggle = document.getElementById("theme-toggle");

let theme = "light";

try {

    theme = localStorage.getItem("reading-room-theme") || "light";

} catch (error) {

    console.error("Could not load theme:", error);

}


function applyTheme() {

    document.documentElement.dataset.theme = theme;

    themeToggle.innerHTML = `
        <i data-lucide="${theme === "dark" ? "sun" : "moon"}"></i>
    `;

    themeToggle.title =
        theme === "dark"
            ? "Switch to light mode"
            : "Switch to dark mode";

    themeToggle.setAttribute("aria-label", themeToggle.title);

    try {

        localStorage.setItem("reading-room-theme", theme);

    } catch (error) {

        console.error("Could not save theme:", error);

    }

    refreshIcons();

}


themeToggle.addEventListener("click", () => {

    theme = theme === "dark" ? "light" : "dark";

    applyTheme();

});


// ========================================
// CLOSE DIALOGS
// ========================================

document.querySelectorAll(".close-dialog")
    .forEach(button => {

        button.addEventListener("click", () => {

            button.closest("dialog").close();

        });

    });


// ========================================
// UPDATE THE LIBRARY
// ========================================

function updateLibrary() {

    updateGenreFilter();

    displayBooks();

    updateStatistics();

    updateReadingChallenge();

    refreshIcons();

}


// ========================================
// START THE APPLICATION
// ========================================

loadLibrary();

loadReadingGoal();

applyTheme();

updateLibrary();