
const API_KEY = 'ВАШ_API_KEY'; 

const searchForm = document.getElementById('searchForm');
const titleInput = document.getElementById('title');
const typeSelect = document.getElementById('type');
const moviesList = document.getElementById('moviesList');
const pagination = document.getElementById('pagination');
const detailsContainer = document.getElementById('detailsContainer');
const movieDetails = document.getElementById('movieDetails');

let currentSearch = '';
let currentType = '';
let currentPage = 1;

searchForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    currentSearch = titleInput.value;
    currentType = typeSelect.value;
    currentPage = 1;

    await loadMovies(currentSearch, currentType, currentPage);
    
    detailsContainer.style.display = 'none';
});

async function loadMovies(title, type, page) {
    const url = `https://www.omdbapi.com/?apikey=${API_KEY}&s=${title}&type=${type}&page=${page}`;

    try {
        const response = await fetch(url);
        const data = await response.json();

        if (data.Response === "True") {
            displayMovies(data.Search);
            setupPagination(data.totalResults, page);
        } else {
            moviesList.innerHTML = `<p style="color:red;">${data.Error} (Movie not found!)</p>`;
            pagination.innerHTML = '';
        }
    } catch (error) {
        console.error('Ошибка:', error);
        moviesList.innerHTML = '<p>Ошибка соединения.</p>';
    }
}

function displayMovies(movies) {
    moviesList.innerHTML = ''; 

    movies.forEach(movie => {
        const movieCard = document.createElement('div');
        movieCard.classList.add('movie-card');
        
        const poster = movie.Poster !== "N/A" ? movie.Poster : "https://via.placeholder.com/200x300?text=No+Image";

        movieCard.innerHTML = `
            <img src="${poster}" alt="${movie.Title}">
            <h4>${movie.Title}</h4>
            <p>${movie.Year}</p>
            <button class="details-btn" onclick="loadDetails('${movie.imdbID}')">Details</button>
        `;
        moviesList.appendChild(movieCard);
    });
}

function setupPagination(totalItems, page) {
    pagination.innerHTML = '';
    const totalPages = Math.ceil(totalItems / 10);
    
    if (totalPages <= 1) return;

    if (page > 1) {
        const prevBtn = createPageBtn('<<', page - 1);
        pagination.appendChild(prevBtn);
    }

    let startPage = Math.max(1, page - 2);
    let endPage = Math.min(totalPages, page + 2);

    for (let i = startPage; i <= endPage; i++) {
        const btn = createPageBtn(i, i);
        if (i === page) btn.classList.add('active');
        pagination.appendChild(btn);
    }

    if (page < totalPages) {
        const nextBtn = createPageBtn('>>', page + 1);
        pagination.appendChild(nextBtn);
    }
}

function createPageBtn(text, targetPage) {
    const btn = document.createElement('button');
    btn.classList.add('page-btn');
    btn.innerText = text;
    btn.addEventListener('click', () => {
        currentPage = targetPage;
        loadMovies(currentSearch, currentType, currentPage);
        document.getElementById('resultsContainer').scrollIntoView({behavior: 'smooth'});
    });
    return btn;
}

async function loadDetails(imdbID) {
    const url = `https://www.omdbapi.com/?apikey=${API_KEY}&i=${imdbID}`;

    try {
        const response = await fetch(url);
        const data = await response.json();

        displayDetails(data);
    } catch (error) {
        console.error('Ошибка загрузки деталей:', error);
    }
}

function displayDetails(movie) {
    detailsContainer.style.display = 'block';
    
    const poster = movie.Poster !== "N/A" ? movie.Poster : "https://via.placeholder.com/300x450?text=No+Image";

    movieDetails.innerHTML = `
        <img src="${poster}" alt="${movie.Title}" style="max-width: 200px;">
        <div class="details-info">
            <div class="details-row"><strong>Title:</strong> ${movie.Title}</div>
            <div class="details-row"><strong>Released:</strong> ${movie.Released}</div>
            <div class="details-row"><strong>Genre:</strong> ${movie.Genre}</div>
            <div class="details-row"><strong>Country:</strong> ${movie.Country}</div>
            <div class="details-row"><strong>Director:</strong> ${movie.Director}</div>
            <div class="details-row"><strong>Writer:</strong> ${movie.Writer}</div>
            <div class="details-row"><strong>Actors:</strong> ${movie.Actors}</div>
            <div class="details-row"><strong>Awards:</strong> ${movie.Awards}</div>
            <p style="margin-top: 10px;">${movie.Plot}</p>
        </div>
    `;

    detailsContainer.scrollIntoView({behavior: 'smooth'});
}