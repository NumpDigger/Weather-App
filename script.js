// HTML элементтерін таңдау:
const searchInput = document.getElementById('city-input');
const searchButton = document.getElementById('search-btn');
const weatherCard = document.getElementById('weather-card');
const historyList = document.getElementById('history-list');

// 1. Негізгі API кілті
const API_KEY = '013e0ee24c258b2d6f3cc47613fa28b3'; // Өз кілтіңізді қойыңыз

// 2. Ауа райы деректерін алу функциясы
async function fetchWeather(city) {
    // URL құрастыру
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric&lang=kk`;

    try {
        // GET сұраныс жіберу
        const response = await fetch(url);

        // 4.1. Қателерді өңдеу: Қала табылмады (404 немесе басқа қателер)
        if (!response.ok) {
            // response.status арқылы нақты қате кодын тексеруге болады
            if (response.status === 404) {
                throw new Error('Қала табылмады. Атауды тексеріңіз.');
            } else {
                throw new Error(`API сұранысы қатесі: ${response.status}`);
            }
        }

        // 3. Деректерді алу (Parsing)
        const data = await response.json();
        
        // 4. Ақпаратты экранға шығару
        displayWeather(data);

        // 5. Тарихқа сақтау
        saveToHistory(data.name);

    } catch (error) {
        // 4.2. Желідегі ақауларды өңдеу (мысалы, интернет жоқ)
        displayError(error.message);
    }
}

// 4. Деректерді HTML-ге шығару функциясы
function displayWeather(data) {
    const city = data.name;
    const temp = Math.round(data.main.temp); // Температураны бүтін санға дейін дөңгелектеу
    const description = data.weather[0].description;
    const humidity = data.main.humidity;
    const iconCode = data.weather[0].icon; // Ауа райы белгішесінің коды

    // Ауа райы белгішесінің URL-і
    const iconUrl = `http://openweathermap.org/img/wn/${iconCode}@2x.png`;
    
    // HTML-ді жаңарту:
    weatherCard.innerHTML = `
        <div class="weather-info">
            <h2>${city}</h2>
            <img src="${iconUrl}" alt="${description}"> 
            <p class="temperature">${temp}°C</p>
            <p><strong>Сипаттама:</strong> ${description}</p>
            <p><strong>Ылғалдылық:</strong> ${humidity}%</p>
        </div>
    `;
}

// Қате туралы хабарламаны шығару
function displayError(message) {
    weatherCard.innerHTML = `<p class="error">${message}</p>`;
}

// *** Қосымша Талаптарды Орындау ***

// Тарихты (localStorage) сақтау
function saveToHistory(city) {
    let history = JSON.parse(localStorage.getItem('weatherHistory')) || [];
    
    // Қаланы бірегей ету
    history = history.filter(item => item.toLowerCase() !== city.toLowerCase());
    
    // Жаңа қаланы басына қосу
    history.unshift(city);

    // Тек соңғы 3 қаланы сақтау
    history = history.slice(0, 3);
    
    localStorage.setItem('weatherHistory', JSON.stringify(history));
    loadHistory(); // Тарих тізімін жаңарту
}

// Тарихты жүктеу және көрсету
function loadHistory() {
    const history = JSON.parse(localStorage.getItem('weatherHistory')) || [];
    historyList.innerHTML = '<h3>Соңғы қалалар:</h3>';
    
    if (history.length === 0) {
        historyList.innerHTML += '<p>Тарих әлі бос.</p>';
        return;
    }

    const ul = document.createElement('ul');
    history.forEach(city => {
        const li = document.createElement('li');
        li.textContent = city;
        li.addEventListener('click', () => {
            searchInput.value = city; // Енгізу өрісіне қою
            fetchWeather(city); // Жаңадан іздеу
        });
        ul.appendChild(li);
    });
    historyList.appendChild(ul);
}

// Оқиға тыңдаушылары (Event Listeners)
searchButton.addEventListener('click', () => {
    const city = searchInput.value.trim();
    if (city) {
        fetchWeather(city);
    } else {
        displayError('Қала атауын енгізіңіз.');
    }
});

// Қолданба іске қосылғанда тарихты жүктеу
loadHistory();