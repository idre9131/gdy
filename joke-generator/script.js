const jokeText = document.getElementById('jokeText');
const newJokeBtn = document.getElementById('newJokeBtn');
const shareBtn = document.getElementById('shareBtn');
const loading = document.getElementById('loading');
const error = document.getElementById('error');
const categorySelect = document.getElementById('categorySelect');

let currentJoke = '';

// Fetch joke from API
async function fetchJoke() {
    const category = categorySelect.value;
    const url = category === 'any' 
        ? 'https://v2.jokeapi.dev/joke/Any' 
        : `https://v2.jokeapi.dev/joke/${category.charAt(0).toUpperCase() + category.slice(1)}`;

    try {
        // Show loading state
        loading.classList.add('show');
        error.classList.remove('show');
        newJokeBtn.disabled = true;
        shareBtn.disabled = true;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error('Failed to fetch joke');
        }

        const data = await response.json();

        // Handle different joke formats
        if (data.type === 'single') {
            currentJoke = data.joke;
        } else if (data.type === 'twopart') {
            currentJoke = `${data.setup}\n\n${data.delivery}`;
        } else {
            currentJoke = 'Could not load joke';
        }

        // Display joke with animation
        jokeText.style.animation = 'none';
        setTimeout(() => {
            jokeText.textContent = currentJoke;
            jokeText.style.animation = 'fadeIn 0.5s ease-out';
        }, 10);

        shareBtn.disabled = false;
    } catch (err) {
        console.error('Error fetching joke:', err);
        currentJoke = '';
        jokeText.textContent = 'Oops! Could not load a joke. Please try again.';
        error.textContent = `Error: ${err.message}`;
        error.classList.add('show');
        shareBtn.disabled = true;
    } finally {
        loading.classList.remove('show');
        newJokeBtn.disabled = false;
    }
}

// Share joke
function shareJoke() {
    if (!currentJoke) return;

    if (navigator.share) {
        navigator.share({
            title: 'Check out this joke!',
            text: currentJoke
        }).catch(err => console.log('Share failed:', err));
    } else {
        // Fallback: Copy to clipboard
        navigator.clipboard.writeText(currentJoke).then(() => {
            alert('Joke copied to clipboard!');
        }).catch(err => {
            console.error('Failed to copy:', err);
            alert('Failed to copy joke');
        });
    }
}

// Event listeners
newJokeBtn.addEventListener('click', fetchJoke);
shareBtn.addEventListener('click', shareJoke);
categorySelect.addEventListener('change', fetchJoke);

// Load initial joke
fetchJoke();
