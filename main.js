/**
 * Author: Ryan Andrayadi Kusyanto
 * Created for Dicoding Final Submission
 */

// Data buku akan disimpan di array ini
let books = [];
let editingBookId = null;

// key localStorage
const STORAGE_KEY = 'BOOKSHELF_APP';

// Event listener ketika DOM sudah siap
document.addEventListener('DOMContentLoaded', function() {
  // Load data dari localStorage
  loadDataFromStorage();
  
  // Setup event listeners
  setupEventListeners();
  
  // Render buku pertama kali
  renderBooks();
});

// Setup semua event listener
function setupEventListeners() {
  const bookForm = document.getElementById('bookForm');
  const searchForm = document.getElementById('searchBook');
  const isCompleteCheckbox = document.getElementById('bookFormIsComplete');
  const searchInput = document.getElementById('searchBookTitle');
  
  // Event untuk form tambah/edit buku
  bookForm.addEventListener('submit', function(e) {
    e.preventDefault();
    if (editingBookId !== null) {
      updateBook();
    } else {
      addBook();
    }
  });
  
  // Event untuk form pencarian
  searchForm.addEventListener('submit', function(e) {
    e.preventDefault();
    searchBooks();
  });
  
  // Real-time search saat mengetik
  searchInput.addEventListener('input', function() {
    searchBooks();
  });
  
  // Event untuk mengubah teks tombol submit
  isCompleteCheckbox.addEventListener('change', function() {
    updateSubmitButtonText();
  });
}

// Fungsi untuk update teks tombol submit
function updateSubmitButtonText() {
  const submitButton = document.getElementById('bookFormSubmit');
  const isComplete = document.getElementById('bookFormIsComplete').checked;
  const span = submitButton.querySelector('span');
  
  if (editingBookId !== null) {
    span.textContent = isComplete ? 'Selesai dibaca' : 'Belum selesai dibaca';
    submitButton.innerHTML = `Simpan Perubahan ke rak <span>${span.textContent}</span>`;
  } else {
    span.textContent = isComplete ? 'Selesai dibaca' : 'Belum selesai dibaca';
    submitButton.innerHTML = `Masukkan Buku ke rak <span>${span.textContent}</span>`;
  }
}

// Fungsi untuk menambah buku baru
function addBook() {
  const title = document.getElementById('bookFormTitle').value;
  const author = document.getElementById('bookFormAuthor').value;
  const year = parseInt(document.getElementById('bookFormYear').value);
  const isComplete = document.getElementById('bookFormIsComplete').checked;
  
  const book = {
    id: Number(new Date()),
    title: title,
    author: author,
    year: year,
    isComplete: isComplete
  };
  
  books.push(book);
  saveDataToStorage();
  renderBooks();
  
  // Reset form
  document.getElementById('bookForm').reset();
  updateSubmitButtonText();
  
  // Show notification
  showNotification('Buku berhasil ditambahkan!', 'success');
}

// Fungsi untuk update buku yang sedang diedit
function updateBook() {
  // Konversi ke number untuk memastikan tipe data konsisten
  const numericEditingId = Number(editingBookId);
  const bookIndex = books.findIndex(book => Number(book.id) === numericEditingId);
  
  if (bookIndex !== -1) {
    books[bookIndex].title = document.getElementById('bookFormTitle').value;
    books[bookIndex].author = document.getElementById('bookFormAuthor').value;
    books[bookIndex].year = parseInt(document.getElementById('bookFormYear').value);
    books[bookIndex].isComplete = document.getElementById('bookFormIsComplete').checked;
    
    saveDataToStorage();
    renderBooks();
    
    // Reset form dan editing state
    document.getElementById('bookForm').reset();
    editingBookId = null;
    updateSubmitButtonText();
    
    // Show notification
    showNotification('Buku berhasil diperbarui!', 'success');
  } else {
    console.error('Buku tidak ditemukan dengan ID:', editingBookId);
    showNotification('Gagal memperbarui buku!', 'danger');
  }
}

// Fungsi untuk render semua buku
function renderBooks(filteredBooks = null) {
  const incompleteBookList = document.getElementById('incompleteBookList');
  const completeBookList = document.getElementById('completeBookList');
  
  // Clear existing books
  incompleteBookList.innerHTML = '';
  completeBookList.innerHTML = '';
  
  const booksToRender = filteredBooks !== null ? filteredBooks : books;
  
  if (booksToRender.length === 0) {
    const emptyMessage = document.createElement('p');
    emptyMessage.className = 'empty-message';
    emptyMessage.textContent = 'Belum ada buku';
    incompleteBookList.appendChild(emptyMessage.cloneNode(true));
    completeBookList.appendChild(emptyMessage);
    return;
  }
  
  let hasIncomplete = false;
  let hasComplete = false;
  
  for (const book of booksToRender) {
    const bookElement = createBookElement(book);
    
    if (book.isComplete) {
      completeBookList.appendChild(bookElement);
      hasComplete = true;
    } else {
      incompleteBookList.appendChild(bookElement);
      hasIncomplete = true;
    }
  }
  
  // Tampilkan pesan kosong jika tidak ada buku di rak tertentu
  if (!hasIncomplete) {
    const emptyMessage = document.createElement('p');
    emptyMessage.className = 'empty-message';
    emptyMessage.textContent = 'Belum ada buku di rak ini';
    incompleteBookList.appendChild(emptyMessage);
  }
  
  if (!hasComplete) {
    const emptyMessage = document.createElement('p');
    emptyMessage.className = 'empty-message';
    emptyMessage.textContent = 'Belum ada buku di rak ini';
    completeBookList.appendChild(emptyMessage);
  }
}

// Fungsi untuk membuat elemen HTML buku
function createBookElement(book) {
  const bookItem = document.createElement('div');
  bookItem.setAttribute('data-bookid', book.id);
  bookItem.setAttribute('data-testid', 'bookItem');
  bookItem.className = 'book-item';
  
  const title = document.createElement('h3');
  title.setAttribute('data-testid', 'bookItemTitle');
  title.textContent = book.title;
  
  const author = document.createElement('p');
  author.setAttribute('data-testid', 'bookItemAuthor');
  author.textContent = `Penulis: ${book.author}`;
  
  const year = document.createElement('p');
  year.setAttribute('data-testid', 'bookItemYear');
  year.textContent = `Tahun: ${book.year}`;
  
  const buttonContainer = document.createElement('div');
  buttonContainer.className = 'button-container';
  
  // Tombol untuk mengubah status
  const toggleButton = document.createElement('button');
  toggleButton.setAttribute('data-testid', 'bookItemIsCompleteButton');
  toggleButton.className = 'btn btn-success';
  toggleButton.textContent = book.isComplete ? 'Belum selesai dibaca' : 'Selesai dibaca';
  toggleButton.addEventListener('click', function() {
    toggleBookStatus(book.id);
  });
  
  // Tombol untuk edit buku
  const editButton = document.createElement('button');
  editButton.setAttribute('data-testid', 'bookItemEditButton');
  editButton.className = 'btn btn-warning';
  editButton.textContent = 'Edit Buku';
  editButton.addEventListener('click', function() {
    editBook(book.id);
  });
  
  // Tombol untuk menghapus buku
  const deleteButton = document.createElement('button');
  deleteButton.setAttribute('data-testid', 'bookItemDeleteButton');
  deleteButton.className = 'btn btn-danger';
  deleteButton.textContent = 'Hapus Buku';
  deleteButton.addEventListener('click', function() {
    deleteBook(book.id);
  });
  
  buttonContainer.appendChild(toggleButton);
  buttonContainer.appendChild(deleteButton);
  buttonContainer.appendChild(editButton);
  
  bookItem.appendChild(title);
  bookItem.appendChild(author);
  bookItem.appendChild(year);
  bookItem.appendChild(buttonContainer);
  
  return bookItem;
}

// Fungsi untuk mengubah status buku (pindah rak)
function toggleBookStatus(bookId) {
  // Konversi ke number untuk memastikan tipe data konsisten
  const numericBookId = Number(bookId);
  const bookIndex = books.findIndex(book => Number(book.id) === numericBookId);
  
  if (bookIndex !== -1) {
    books[bookIndex].isComplete = !books[bookIndex].isComplete;
    saveDataToStorage();
    renderBooks();
    
    const status = books[bookIndex].isComplete ? 'Selesai dibaca' : 'Belum selesai dibaca';
    showNotification(`Buku dipindahkan ke rak "${status}"`, 'info');
  } else {
    console.error('Buku tidak ditemukan dengan ID:', bookId);
    showNotification('Gagal memindahkan buku!', 'danger');
  }
}

// Fungsi untuk menghapus buku
function deleteBook(bookId) {
  // Konversi bookId ke number untuk memastikan tipe data sama
  const numericBookId = Number(bookId);
  const bookIndex = books.findIndex(book => Number(book.id) === numericBookId);
  
  if (bookIndex !== -1) {
    const deletedBook = books[bookIndex];
    books.splice(bookIndex, 1);
    saveDataToStorage();
    renderBooks();
    showNotification(`Buku "${deletedBook.title}" berhasil dihapus!`, 'success');
  } else {
    console.error('Buku tidak ditemukan dengan ID:', bookId);
    showNotification('Gagal menghapus buku!', 'danger');
  }
}

// Fungsi untuk edit buku
function editBook(bookId) {
  // Konversi ke number untuk memastikan tipe data konsisten
  const numericBookId = Number(bookId);
  const book = books.find(book => Number(book.id) === numericBookId);
  
  if (book) {
    // Set editing state
    editingBookId = numericBookId;
    
    // Isi form dengan data buku yang akan diedit
    document.getElementById('bookFormTitle').value = book.title;
    document.getElementById('bookFormAuthor').value = book.author;
    document.getElementById('bookFormYear').value = book.year;
    document.getElementById('bookFormIsComplete').checked = book.isComplete;
    
    // Update teks tombol
    updateSubmitButtonText();
    
    // Scroll ke form
    document.getElementById('bookForm').scrollIntoView({ behavior: 'smooth' });
    
    showNotification('Mode edit aktif. Ubah data dan klik simpan.', 'info');
  } else {
    console.error('Buku tidak ditemukan dengan ID:', bookId);
    showNotification('Gagal mengedit buku!', 'danger');
  }
}

// Fungsi untuk mencari buku
function searchBooks() {
  const searchTitle = document.getElementById('searchBookTitle').value.toLowerCase();
  
  if (searchTitle === '') {
    // Jika search kosong, tampilkan semua buku
    renderBooks();
  } else {
    // Filter buku berdasarkan judul
    const filteredBooks = books.filter(book => 
      book.title.toLowerCase().includes(searchTitle)
    );
    renderBooks(filteredBooks);
  }
}

// Fungsi untuk menampilkan notifikasi
function showNotification(message, type = 'info') {
  const notification = document.createElement('div');
  notification.className = `notification notification-${type}`;
  notification.textContent = message;
  
  document.body.appendChild(notification);
  
  // Animasi slide in
  setTimeout(() => notification.classList.add('show'), 10);
  
  // Auto hide setelah 3 detik
  setTimeout(() => {
    notification.classList.remove('show');
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

// Fungsi untuk menyimpan data ke localStorage
function saveDataToStorage() {
  if (typeof(Storage) !== 'undefined') {
    const serializedData = JSON.stringify(books);
    localStorage.setItem(STORAGE_KEY, serializedData);
  }
}

// Fungsi untuk load data dari localStorage
function loadDataFromStorage() {
  if (typeof(Storage) !== 'undefined') {
    const serializedData = localStorage.getItem(STORAGE_KEY);
    
    if (serializedData !== null) {
      books = JSON.parse(serializedData);
    }
  }
}