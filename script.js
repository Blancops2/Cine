// script.js

// Global variables for database and current user state
let DB = null;
let currentUser = null;
let currentRole = null; // 'client' or 'employee'
let selectedDayIndex = 0; // 0 for today, 1 for tomorrow, etc.
let selectedFunction = null; // Stores the function object for seat selection
let selectedSeats = []; // Stores butaca_id of selected seats
let seatPrice = 10.00; // Base price per seat
let currentPromotion = null; // Stores the selected promotion object

// Days of week matching Date.getDay() where 0 is Sunday, 1 is Monday, etc.
const daysOfWeek = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

// --- DOM Elements ---
const authSection = document.getElementById('auth-section');
const clientDashboard = document.getElementById('client-dashboard');
const employeeDashboard = document.getElementById('employee-dashboard');
const logoutBtn = document.getElementById('logout-btn');
const authForm = document.getElementById('auth-form');
const authMessage = document.getElementById('auth-message');

const dayTabsContainer = document.getElementById('day-tabs');
const movieFilterName = document.getElementById('movie-filter-name');
const movieFilterCategory = document.getElementById('movie-filter-category');
const movieFilterDuration = document.getElementById('movie-filter-duration');
const applyFiltersBtn = document.getElementById('apply-filters-btn');
const clearFiltersBtn = document.getElementById('clear-filters-btn');
const movieListComponent = document.getElementById('movie-list');

const movieDetailsModal = document.getElementById('movie-details-modal');
const modalMovieTitle = document.getElementById('modal-movie-title');
const modalMovieImage = document.getElementById('modal-movie-image');
const modalMovieDuration = document.getElementById('modal-movie-duration');
const modalMovieCategory = document.getElementById('modal-movie-category');
const modalMovieSynopsis = document.getElementById('modal-movie-synopsis');
const buyTicketsBtn = document.getElementById('buy-tickets-btn');
const similarMoviesList = document.getElementById('similar-movies-list');

const seatSelectionModal = document.getElementById('seat-selection-modal');
const seatModalMovieTitle = document.getElementById('seat-modal-movie-title');
const seatModalFunctionTime = document.getElementById('seat-modal-function-time');
const seatModalRoomCode = document.getElementById('seat-modal-room-code');
const seatMapContainer = document.getElementById('seat-map-container');
const selectedSeatsCount = document.getElementById('selected-seats-count');
const totalPriceSpan = document.getElementById('total-price');
const promotionSelect = document.getElementById('promotion-select');
const confirmPurchaseBtn = document.getElementById('confirm-purchase-btn');

const invoiceModal = document.getElementById('invoice-modal');
const invoiceMovieTitle = document.getElementById('invoice-movie-title');
const invoiceFunctionDetails = document.getElementById('invoice-function-details');
const invoiceSeatCount = document.getElementById('invoice-seat-count');
const invoiceSeatNumbers = document.getElementById('invoice-seat-numbers');
const invoicePricePerSeat = document.getElementById('invoice-price-per-seat');
const invoiceDiscountApplied = document.getElementById('invoice-discount-applied');
const invoiceTotalPaid = document.getElementById('invoice-total-paid');
const ticketsContainer = document.getElementById('tickets-container');

const employeeDayTabsContainer = document.getElementById('employee-day-tabs');
const addFunctionBtn = document.getElementById('add-function-btn');
const employeeFunctionList = document.getElementById('employee-function-list');

const functionFormModal = document.getElementById('function-form-modal');
const functionFormTitle = document.getElementById('function-form-title');
const functionForm = document.getElementById('function-form');
const functionIdInput = document.getElementById('function-id');
const functionMovieSelect = document.getElementById('function-movie');
const functionDateInput = document.getElementById('function-date');
const functionTimeInput = document.getElementById('function-time');
const functionRoomSelect = document.getElementById('function-room');
const functionImageInput = document.getElementById('function-image');

// Movie Form Elements
const addMovieBtn = document.getElementById('add-movie-btn');
const movieFormModal = document.getElementById('movie-form-modal');
const movieFormTitle = document.getElementById('movie-form-title');
const movieForm = document.getElementById('movie-form');
const movieNameInput = document.getElementById('movie-name');
const movieDurationInput = document.getElementById('movie-duration');
const movieSynopsisInput = document.getElementById('movie-synopsis');
const movieImageURLInput = document.getElementById('movie-image-url'); // Hidden input for selected image URL
const movieImagePreview = document.getElementById('movie-image-preview'); // Image preview
const openImageSelectionModalBtn = document.getElementById('open-image-selection-modal-btn'); // Button to open image selection modal
const movieCategorySelect = document.getElementById('movie-category');

// New Registration Form Elements
const loggedInUserSpan = document.getElementById('logged-in-user');
const openRegisterModalBtn = document.getElementById('open-register-modal-btn');
const registerModal = document.getElementById('register-modal');
const registerForm = document.getElementById('register-form');
const registerNameInput = document.getElementById('register-name');
const registerLastnameInput = document.getElementById('register-lastname');
const registerEmailInput = document.getElementById('register-email');
const registerPasswordInput = document.getElementById('register-password');
const registerMessage = document.getElementById('register-message');

// Image Selection Modal Elements
const imageSelectionModal = document.getElementById('image-selection-modal');
const imageGallery = document.getElementById('image-gallery');
const imageUploadInput = document.getElementById('image-upload-input');
const fileNameDisplay = document.getElementById('file-name-display');


// Predefined list of placeholder images for movie posters, simulating an 'img/' folder
let availableImages = [
    'img/interstellar.jpg',
    'img/Soldado_universal.jpg',
    'img/super_mario.jpg',
    'img/Resident_Evil_Capitulo_final.jpg',
    'img/Rapidos_furiosos_reto_tokio.jpg',
    'img/it.jpg',
    'img/movie6-poster-7.jpg?query=movie%20poster%207',
    'img/movie7-poster-8.jpg?query=movie%20poster%208',
    'img/movie-poster-9.jpg?query=movie%20poster%209',
    'img/movie-poster-10.jpg?query=movie%20poster%2010',
    'img/movie-poster-11.jpg?query=movie%20poster%2011',
    'img/movie-poster-12.jpg?query=movie%20poster%2012'
];


// --- Utility Functions ---
function showSection(sectionId) {
    authSection.classList.add('hidden');
    clientDashboard.classList.add('hidden');
    employeeDashboard.classList.add('hidden');
    document.getElementById(sectionId).classList.remove('hidden');
}

function showModal(modalId) {
    document.getElementById(modalId).classList.remove('hidden');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.add('hidden');
}

function formatDateToYYYYMMDD(date) {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function getDayName(dateString) {
    const date = new Date(dateString + 'T00:00:00'); // Add T00:00:00 to avoid timezone issues
    return daysOfWeek[date.getDay()];
}

function getNextSevenDays() {
    const dates = [];
    for (let i = 0; i < 7; i++) {
        const date = new Date();
        date.setDate(date.getDate() + i);
        dates.push(formatDateToYYYYMMDD(date));
    }
    return dates;
}

function updateLoggedInUserDisplay() {
    if (currentUser && currentUser.Nombre) {
        loggedInUserSpan.textContent = `Hola, ${currentUser.Nombre}!`;
        loggedInUserSpan.classList.remove('hidden');
    } else {
        loggedInUserSpan.textContent = '';
        loggedInUserSpan.classList.add('hidden');
    }
}

// --- Database Functions ---
async function initDb() {
    try {
        // Load SQL.js WebAssembly module
        // Note: Using CDN for sql-wasm.js as requested for pure HTML/JS browser environment.
        const SQL = await initSqlJs({ locateFile: file => `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.8.0/${file}` });
        DB = new SQL.Database();

        const schema = `
            CREATE TABLE persona (
                idpersona INTEGER PRIMARY KEY AUTOINCREMENT,
                Nombre TEXT,
                Apellido TEXT,
                CorreoElectronico TEXT UNIQUE,
                Contrasena TEXT
            );
            CREATE TABLE Cliente (
                idCliente INTEGER PRIMARY KEY AUTOINCREMENT,
                persona_idpersona INTEGER NOT NULL,
                FOREIGN KEY (persona_idpersona) REFERENCES persona (idpersona)
            );
            CREATE TABLE Empleado (
                idEmpleado INTEGER PRIMARY KEY AUTOINCREMENT,
                persona_idpersona INTEGER NOT NULL,
                FOREIGN KEY (persona_idpersona) REFERENCES persona (idpersona)
            );
            CREATE TABLE categoria (
                idCategoria INTEGER PRIMARY KEY AUTOINCREMENT,
                nombre TEXT UNIQUE
            );
            CREATE TABLE sala (
                idSala INTEGER PRIMARY KEY AUTOINCREMENT,
                codigo TEXT UNIQUE
            );
            CREATE TABLE butaca (
                idbutaca INTEGER PRIMARY KEY AUTOINCREMENT,
                fila TEXT,
                numero INTEGER,
                sala_idSala INTEGER NOT NULL,
                FOREIGN KEY (sala_idSala) REFERENCES sala (idSala)
            );
            CREATE TABLE pelicula (
                idpelicula INTEGER PRIMARY KEY AUTOINCREMENT,
                nombre TEXT,
                duracion TEXT,
                epilogo TEXT,
                imagen TEXT,
                categoria_idCategoria INTEGER,
                FOREIGN KEY (categoria_idCategoria) REFERENCES categoria (idCategoria)
            );
            CREATE TABLE Factura (
                idFactura INTEGER PRIMARY KEY AUTOINCREMENT,
                total REAL,
                cantidad INTEGER,
                funcion_idfuncion INTEGER,
                fecha TEXT,
                Cliente_idCliente INTEGER,
                FOREIGN KEY (funcion_idfuncion) REFERENCES funcion (idfuncion),
                FOREIGN KEY (Cliente_idCliente) REFERENCES Cliente (idCliente)
            );
            CREATE TABLE ticket (
                idTicket INTEGER PRIMARY KEY AUTOINCREMENT,
                butaca_id INTEGER NOT NULL,
                Factura_idFactura INTEGER NOT NULL,
                funcion_idfuncion INTEGER NOT NULL,
                butaca_fila TEXT,
                butaca_numero INTEGER,
                hora TEXT,
                precio REAL,
                descuento REAL,
                qr_code TEXT,
                FOREIGN KEY (Factura_idFactura) REFERENCES Factura (idFactura),
                FOREIGN KEY (funcion_idfuncion) REFERENCES funcion (idfuncion),
                FOREIGN KEY (butaca_id) REFERENCES butaca (idbutaca)
            );
            CREATE TABLE Cliente_has_funcion (
                Cliente_idCliente INTEGER NOT NULL,
                funcion_idfuncion INTEGER NOT NULL,
                PRIMARY KEY (Cliente_idCliente, funcion_idfuncion),
                FOREIGN KEY (Cliente_idCliente) REFERENCES Cliente (idCliente),
                FOREIGN KEY (funcion_idfuncion) REFERENCES funcion (idfuncion)
            );
            CREATE TABLE Empleado_has_funcion (
                Empleado_idEmpleado INTEGER NOT NULL,
                funcion_idfuncion INTEGER NOT NULL,
                PRIMARY KEY (Empleado_idEmpleado, funcion_idfuncion),
                FOREIGN KEY (Empleado_idEmpleado) REFERENCES Empleado (idEmpleado),
                FOREIGN KEY (funcion_idfuncion) REFERENCES funcion (idfuncion)
            );
            CREATE TABLE promocion (
                idPromocion INTEGER PRIMARY KEY AUTOINCREMENT,
                descripcion TEXT,
                tipo TEXT, -- '2x1' or 'porcentaje'
                valor REAL -- percentage value (e.g., 0.10 for 10%)
            );
            CREATE TABLE funcion (
                idfuncion INTEGER PRIMARY KEY AUTOINCREMENT,
                sala_idSala INTEGER NOT NULL,
                pelicula_idpelicula INTEGER NOT NULL,
                fecha DATE NOT NULL,
                hora TEXT NOT NULL,
                imagen TEXT,
                FOREIGN KEY (pelicula_idpelicula) REFERENCES pelicula(idpelicula),
                FOREIGN KEY (sala_idSala) REFERENCES sala(idSala)
            );
            CREATE TABLE funcion_butaca (
                funcion_id INTEGER NOT NULL,
                butaca_id INTEGER NOT NULL,
                estado TEXT CHECK(estado IN ('libre', 'ocupado')),
                PRIMARY KEY (funcion_id, butaca_id),
                FOREIGN KEY (funcion_id) REFERENCES funcion (idfuncion),
                FOREIGN KEY (butaca_id) REFERENCES butaca (idbutaca)
            );
        `;
        DB.exec(schema);
        console.log("Database schema created.");
        await seedData();
    } catch (err) {
        console.error("Error initializing database:", err);
        alert("Error al inicializar la base de datos. Por favor, recarga la página.");
    }
}

// Helper to run SQL statements and return results as objects
function runSql(sql, params = {}) {
    return DB.run(sql, params);
}

function execSql(sql) {
    return DB.exec(sql);
}

function getSql(sql, params = {}) {
    const res = DB.exec(sql, params);
    if (res.length === 0 || res[0].values.length === 0) return null;
    const columns = res[0].columns;
    const row = res[0].values[0];
    const obj = {};
    columns.forEach((col, i) => {
        obj[col] = row[i];
    });
    return obj;
}

function allSql(sql, params = {}) {
    const res = DB.exec(sql, params);
    if (res.length === 0) return [];
    const columns = res[0].columns;
    return res[0].values.map(row => {
        const obj = {};
        columns.forEach((col, i) => {
            obj[col] = row[i];
        });
        return obj;
    });
}

async function seedData() {
    // Persona, Cliente, Empleado
    execSql(`
        INSERT INTO persona (Nombre, Apellido, CorreoElectronico, Contrasena) VALUES
        ('Juan', 'Perez', 'client@example.com', 'password'),
        ('Maria', 'Gomez', 'employee@example.com', 'password');
    `);
    const clientId = getSql("SELECT idpersona FROM persona WHERE CorreoElectronico = 'client@example.com'").idpersona;
    const employeeId = getSql("SELECT idpersona FROM persona WHERE CorreoElectronico = 'employee@example.com'").idpersona;
    runSql(`INSERT INTO Cliente (persona_idpersona) VALUES (?)`, [clientId]);
    runSql(`INSERT INTO Empleado (persona_idpersona) VALUES (?)`, [employeeId]);

    // Categorias
    execSql(`
        INSERT INTO categoria (nombre) VALUES
        ('Acción'), ('Comedia'), ('Drama'), ('Ciencia Ficción'), ('Animación'), ('Terror');
    `);

    // Salas
    execSql(`
        INSERT INTO sala (codigo) VALUES
        ('Sala 1'), ('Sala 2'), ('Sala 3');
    `);

    // Butacas for each sala
    const salas = allSql("SELECT idSala, codigo FROM sala");
    salas.forEach(sala => {
        for (let filaChar = 'A'.charCodeAt(0); filaChar <= 'C'.charCodeAt(0); filaChar++) {
            const fila = String.fromCharCode(filaChar);
            for (let numero = 1; numero <= 5; numero++) {
                runSql(`INSERT INTO butaca (fila, numero, sala_idSala) VALUES (?, ?, ?)`, [fila, numero, sala.idSala]);
            }
        }
    });

    // Peliculas - Using varied placeholder images
    execSql(`
        INSERT INTO pelicula (nombre, duracion, epilogo, imagen, categoria_idCategoria) VALUES
        ('Interestellar', '2 horas y 49 minutos', 
        'En un futuro cercano, la Tierra sufre una crisis ambiental que amenaza la supervivencia de la humanidad. Cooper, un ex piloto de la NASA convertido en agricultor, es reclutado para liderar una misión espacial que viajará a través de un agujero de gusano cerca de Saturno en busca de un nuevo planeta habitable. El viaje pondrá a prueba los límites de la física, el tiempo y los lazos humanos.', 
        '${availableImages[0]}', (SELECT idCategoria FROM categoria WHERE nombre = 'Ciencia Ficción')),

        ('Soldado Universal', '1 hora y 42 minutos', 'En la guerra de Vietnam, el soldado Luc Deveraux y el sargento Andrew Scott mueren en combate tras un violento enfrentamiento entre ellos. Sus cuerpos son recuperados por el ejército estadounidense y utilizados en un programa ultrasecreto llamado "Soldado Universal", que los revive como super-soldados casi invencibles, carentes de recuerdos y obedientes a órdenes. Sin embargo, poco a poco, Luc empieza a recuperar su memoria y se enfrenta nuevamente a Scott, que también recuerda su pasado pero de forma distorsionada y violenta.', 
        '${availableImages[1]}', (SELECT idCategoria FROM categoria WHERE nombre = 'Acción')),

        ('Super Mario Bros', '1 hora y 32 minutos', 'Mario y Luigi, dos hermanos plomeros de Brooklyn, son transportados accidentalmente a un mundo mágico dividido en reinos. Mario termina en el Reino Champiñón, gobernado por la Princesa Peach, mientras Luigi cae prisionero en las tierras controladas por el malvado Bowser, quien planea conquistar todos los reinos y obligar a Peach a casarse con él. Mario se entrena, se alía con Peach y Toad, y se enfrenta a múltiples retos para rescatar a su hermano y salvar el reino.', 
        '${availableImages[2]}', (SELECT idCategoria FROM categoria WHERE nombre = 'Animación')),

        ('Resident Evil: Capítulo Final', '1 hora y 46 minutos', 'Un grupo de supervivientes lucha por su vida en un mundo invadido por zombis.', 
        '${availableImages[3]}', (SELECT idCategoria FROM categoria WHERE nombre = 'Acción')),

        ('Rápidos y Furiosos: Reto Tokio', '1 hora y 44 minutos', 'Sean Boswell, un joven rebelde de Estados Unidos con problemas en la escuela, es enviado a vivir con su padre en Tokio para evitar la cárcel. En Tokio, se adentra en el mundo clandestino de las carreras de drift, una técnica de manejo que consiste en derrapar en curvas. Sean se enfrenta a rivales locales, especialmente a Takashi, conocido como el "Drift King", y poco a poco gana respeto y aprende el arte del drifting. También entabla amistad con Han, un experimentado piloto que se convierte en su mentor.', 
        '${availableImages[4]}', (SELECT idCategoria FROM categoria WHERE nombre = 'Acción')),

        ('IT', '2 horas y 15 minutos', 'Un grupo de niños en el pequeño pueblo de Derry, Maine, se enfrenta a una entidad maligna que aparece principalmente bajo la forma de un payaso llamado Pennywise. Esta criatura se alimenta de los miedos de los niños y desaparece por años para luego regresar a sembrar terror. Los niños forman el "Club de los Perdedores" para unirse y enfrentar sus peores temores y a Pennywise.', 
        '${availableImages[5]}', (SELECT idCategoria FROM categoria WHERE nombre = 'Terror'));
    `);

    // Promociones
    execSql(`
        INSERT INTO promocion (descripcion, tipo, valor) VALUES
        ('2x1 en butacas', '2x1', 0),
        ('10% de descuento', 'porcentaje', 0.10),
        ('20% de descuento para estudiantes', 'porcentaje', 0.20);
    `);

    // Funciones (distributed across different days)
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    const dayAfterTomorrow = new Date(today);
    dayAfterTomorrow.setDate(today.getDate() + 2);

    const movie1 = getSql("SELECT idpelicula FROM pelicula WHERE nombre = 'Interestellar'").idpelicula;
    const movie2 = getSql("SELECT idpelicula FROM pelicula WHERE nombre = 'Soldado Universal'").idpelicula;
    const movie3 = getSql("SELECT idpelicula FROM pelicula WHERE nombre = 'Super Mario Bros'").idpelicula;
    const movie4 = getSql("SELECT idpelicula FROM pelicula WHERE nombre = 'Resident Evil: Capítulo Final'").idpelicula;
    const movie5 = getSql("SELECT idpelicula FROM pelicula WHERE nombre = 'Rápidos y Furiosos: Reto Tokio'").idpelicula;
    const movie6 = getSql("SELECT idpelicula FROM pelicula WHERE nombre = 'IT'").idpelicula;

    const sala1 = getSql("SELECT idSala FROM sala WHERE codigo = 'Sala 1'").idSala;
    const sala2 = getSql("SELECT idSala FROM sala WHERE codigo = 'Sala 2'").idSala;
    const sala3 = getSql("SELECT idSala FROM sala WHERE codigo = 'Sala 3'").idSala;

    const functionsData = [
        // Today
        { sala_idSala: sala1, pelicula_idpelicula: movie1, fecha: formatDateToYYYYMMDD(today), hora: '18:00', imagen: availableImages[0] },
        { sala_idSala: sala2, pelicula_idpelicula: movie2, fecha: formatDateToYYYYMMDD(today), hora: '20:00', imagen: availableImages[1] },
        { sala_idSala: sala3, pelicula_idpelicula: movie3, fecha: formatDateToYYYYMMDD(today), hora: '22:00', imagen: availableImages[2] },
        // Tomorrow
        { sala_idSala: sala1, pelicula_idpelicula: movie4, fecha: formatDateToYYYYMMDD(tomorrow), hora: '19:00', imagen: availableImages[5] },
        { sala_idSala: sala2, pelicula_idpelicula: movie5, fecha: formatDateToYYYYMMDD(tomorrow), hora: '16:00', imagen: availableImages[4] },
        { sala_idSala: sala3, pelicula_idpelicula: movie1, fecha: formatDateToYYYYMMDD(tomorrow), hora: '21:00', imagen: availableImages[3] },
        // Day after tomorrow
        { sala_idSala: sala1, pelicula_idpelicula: movie6, fecha: formatDateToYYYYMMDD(dayAfterTomorrow), hora: '20:30', imagen: availableImages[0] },
        { sala_idSala: sala2, pelicula_idpelicula: movie3, fecha: formatDateToYYYYMMDD(dayAfterTomorrow), hora: '17:00', imagen: availableImages[2] },
    ];

    for (const func of functionsData) {
        runSql(`INSERT INTO funcion (sala_idSala, pelicula_idpelicula, fecha, hora, imagen) VALUES (?, ?, ?, ?, ?)`,
            [func.sala_idSala, func.pelicula_idpelicula, func.fecha, func.hora, func.imagen]);
        const newFunctionId = execSql("SELECT last_insert_rowid()")[0].values[0][0];

        // Initialize all seats for the new function as 'libre'
        const butacasInSala = allSql(`SELECT idbutaca FROM butaca WHERE sala_idSala = ?`, [func.sala_idSala]);
        for (const butaca of butacasInSala) {
            runSql(`INSERT INTO funcion_butaca (funcion_id, butaca_id, estado) VALUES (?, ?, 'libre')`, [newFunctionId, butaca.idbutaca]);
        }
    }

    console.log("Initial data seeded.");
}

// Helper to run SQL statements and return results as objects
function runSql(sql, params = {}) {
    return DB.run(sql, params);
}

function execSql(sql) {
    return DB.exec(sql);
}

function getSql(sql, params = {}) {
    const res = DB.exec(sql, params);
    if (res.length === 0 || res[0].values.length === 0) return null;
    const columns = res[0].columns;
    const row = res[0].values[0];
    const obj = {};
    columns.forEach((col, i) => {
        obj[col] = row[i];
    });
    return obj;
}

function allSql(sql, params = {}) {
    const res = DB.exec(sql, params);
    if (res.length === 0) return [];
    const columns = res[0].columns;
    return res[0].values.map(row => {
        const obj = {};
        columns.forEach((col, i) => {
            obj[col] = row[i];
        });
        return obj;
    });
}

// --- Authentication Logic ---
async function handleAuth(event) {
    event.preventDefault();
    const email = authForm.email.value;
    const password = authForm.password.value;
    authMessage.textContent = '';

    try {
        const persona = getSql(`SELECT * FROM persona WHERE CorreoElectronico = ? AND Contrasena = ?`, [email, password]);

        if (persona) {
            currentUser = persona;
            const isClient = allSql(`SELECT * FROM Cliente WHERE persona_idpersona = ?`, [currentUser.idpersona]).length > 0;
            const isEmployee = allSql(`SELECT * FROM Empleado WHERE persona_idpersona = ?`, [currentUser.idpersona]).length > 0;

            if (isClient) {
                currentRole = 'client';
                showClientDashboard();
            } else if (isEmployee) {
                currentRole = 'employee';
                showEmployeeDashboard();
            } else {
                authMessage.textContent = 'Error: Usuario sin rol asignado.';
                currentUser = null;
                currentRole = null;
            }
            logoutBtn.classList.remove('hidden');
            updateLoggedInUserDisplay(); // Update display on successful login
        } else {
            authMessage.textContent = 'Credenciales incorrectas.';
        }
    } catch (error) {
        console.error("Error during authentication:", error);
        authMessage.textContent = 'Error en el servidor de autenticación.';
    }
}

async function handleRegister(event) {
    event.preventDefault();
    const name = registerNameInput.value;
    const lastname = registerLastnameInput.value;
    const email = registerEmailInput.value;
    const password = registerPasswordInput.value;
    registerMessage.textContent = '';

    if (!name || !lastname || !email || !password) {
        registerMessage.textContent = 'Por favor, completa todos los campos.';
        return;
    }

    try {
        // Check if email already exists
        const existingPersona = getSql(`SELECT * FROM persona WHERE CorreoElectronico = ?`, [email]);
        if (existingPersona) {
            registerMessage.textContent = 'Este correo electrónico ya está registrado.';
            return;
        }

        // Insert into persona
        runSql(`INSERT INTO persona (Nombre, Apellido, CorreoElectronico, Contrasena) VALUES (?, ?, ?, ?)`,
            [name, lastname, email, password]);
        const newPersonaId = execSql("SELECT last_insert_rowid()")[0].values[0][0];

        // Insert into Cliente
        runSql(`INSERT INTO Cliente (persona_idpersona) VALUES (?)`, [newPersonaId]);

        registerMessage.textContent = 'Registro exitoso. Ahora puedes iniciar sesión.';
        registerForm.reset();
        closeModal('register-modal');
        // Optionally, auto-login the new user or prompt them to log in
        // For now, just close the modal and clear the form.
    } catch (error) {
        console.error("Error during registration:", error);
        registerMessage.textContent = 'Error al registrar el usuario.';
    }
}

function handleLogout() {
    currentUser = null;
    currentRole = null;
    logoutBtn.classList.add('hidden');
    showSection('auth-section');
    authForm.reset();
    authMessage.textContent = '';
    updateLoggedInUserDisplay(); // Clear display on logout
}

// --- Client Dashboard Functions ---
function showClientDashboard() {
    showSection('client-dashboard');
    selectedDayIndex = 0; // Reset to today when showing dashboard
    renderDayTabs(dayTabsContainer, 'client');
    displayMoviesForSelectedDay();
    populateCategoryFilter();
    populatePromotions();
}

function renderDayTabs(container, role) {
    container.innerHTML = '';
    const nextSevenDays = getNextSevenDays();

    nextSevenDays.forEach((dateString, i) => {
        const dayName = getDayName(dateString);
        const date = new Date(dateString + 'T00:00:00');
        const button = document.createElement('button');
        button.textContent = `${dayName} (${date.getDate()}/${date.getMonth() + 1})`;
        button.classList.add('px-4', 'py-2', 'rounded-md', 'text-sm', 'font-medium', 'transition-colors', 'duration-200', 'whitespace-nowrap');

        if (i === selectedDayIndex) {
            button.classList.add('bg-blue-600', 'text-white');
        } else {
            button.classList.add('bg-gray-200', 'hover:bg-gray-300', 'text-gray-800');
        }

        button.addEventListener('click', () => {
            selectedDayIndex = i;
            renderDayTabs(container, role); // Re-render to update active state
            if (role === 'client') {
                displayMoviesForSelectedDay();
            }
            else if (role === 'employee') {
                displayFunctionsForEmployee();
            }
        });
        container.appendChild(button);
    });
}

function displayMoviesForSelectedDay() {
    const selectedDate = getNextSevenDays()[selectedDayIndex];
    const filterName = movieFilterName.value.toLowerCase();
    const filterCategory = movieFilterCategory.value;
    const filterDuration = parseInt(movieFilterDuration.value);

    const movies = allSql(`
        SELECT
            f.idfuncion,
            p.nombre AS pelicula_nombre,
            p.duracion,
            p.epilogo,
            p.imagen,
            c.nombre AS categoria_nombre,
            s.codigo AS sala_codigo,
            f.hora,
            f.sala_idSala
        FROM funcion f
        JOIN pelicula p ON f.pelicula_idpelicula = p.idpelicula
        JOIN categoria c ON p.categoria_idCategoria = c.idCategoria
        JOIN sala s ON f.sala_idSala = s.idSala
        WHERE f.fecha = ?
        ORDER BY f.hora ASC
    `, [selectedDate]);

    movieListComponent.innerHTML = '';
    if (movies.length === 0) {
        movieListComponent.innerHTML = '<p class="text-center text-gray-600 col-span-full">No hay funciones programadas para este día.</p>';
        return;
    }

    const filteredMovies = movies.filter(movie => {
        const matchesName = movie.pelicula_nombre.toLowerCase().includes(filterName);
        const matchesCategory = filterCategory === '' || movie.categoria_nombre === filterCategory;
        const movieDurationMinutes = parseInt(movie.duracion.split(' ')[0]); // Assuming "XXX min" format
        const matchesDuration = isNaN(filterDuration) || movieDurationMinutes <= filterDuration;
        return matchesName && matchesCategory && matchesDuration;
    });

    if (filteredMovies.length === 0) {
        movieListComponent.innerHTML = '<p class="text-center text-gray-600 col-span-full">No se encontraron películas con los filtros aplicados.</p>';
        return;
    }

    filteredMovies.forEach(movie => {
        const movieCard = document.createElement('div');
        movieCard.classList.add('bg-white', 'rounded-lg', 'shadow-md', 'overflow-hidden', 'cursor-pointer', 'hover:shadow-lg', 'transition-shadow');
        movieCard.innerHTML = `
            <img src="${movie.imagen}" alt="${movie.pelicula_nombre}" class="w-full h-48 object-cover">
            <div class="p-4">
                <h3 class="text-xl font-bold mb-2">${movie.pelicula_nombre}</h3>
                <p class="text-gray-700 text-sm mb-1">Duración: ${movie.duracion}</p>
                <p class="text-gray-700 text-sm mb-1">Categoría: ${movie.categoria_nombre}</p>
                <p class="text-gray-700 text-sm">Hora: ${movie.hora} (Sala: ${movie.sala_codigo})</p>
            </div>
        `;
        movieCard.addEventListener('click', () => showMovieDetails(movie.idfuncion));
        movieListComponent.appendChild(movieCard);
    });
}

function populateCategoryFilter() {
    const categories = allSql(`SELECT nombre FROM categoria`);
    movieFilterCategory.innerHTML = '<option value="">Todas las categorías</option>';
    categories.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat.nombre;
        option.textContent = cat.nombre;
        movieFilterCategory.appendChild(option);
    });
}

async function showMovieDetails(functionId) {
    const func = getSql(`
        SELECT
            f.idfuncion,
            f.fecha,
            f.hora,
            f.imagen AS function_image,
            p.idpelicula,
            p.nombre AS pelicula_nombre,
            p.duracion,
            p.epilogo,
            p.imagen AS pelicula_image,
            c.nombre AS categoria_nombre,
            c.idCategoria,
            s.codigo AS sala_codigo,
            s.idSala AS sala_idSala
        FROM funcion f
        JOIN pelicula p ON f.pelicula_idpelicula = p.idpelicula
        JOIN categoria c ON p.categoria_idCategoria = c.idCategoria
        JOIN sala s ON f.sala_idSala = s.idSala
        WHERE f.idfuncion = ?
    `, [functionId]);

    if (!func) {
        alert('Función no encontrada.');
        return;
    }

    selectedFunction = func; // Store for later use in seat selection

    modalMovieTitle.textContent = func.pelicula_nombre;
    modalMovieImage.src = func.pelicula_image || func.function_image || '/placeholder.svg?height=300&width=200';
    modalMovieDuration.textContent = func.duracion;
    modalMovieCategory.textContent = func.categoria_nombre;
    modalMovieSynopsis.textContent = func.epilogo;

    // Similar movies
    const similarMovies = allSql(`
        SELECT
            p.nombre,
            p.imagen,
            p.idpelicula
        FROM pelicula p
        WHERE p.categoria_idCategoria = ? AND p.idpelicula != ?
        LIMIT 3
    `, [func.idCategoria, func.idpelicula]);

    similarMoviesList.innerHTML = '';
    if (similarMovies.length === 0) {
        similarMoviesList.innerHTML = '<p class="text-gray-600 col-span-full">No hay películas similares.</p>';
    } else {
        const selectedDate = getNextSevenDays()[selectedDayIndex];
        similarMovies.forEach(movie => {
            const movieItem = document.createElement('div');
            movieItem.classList.add('bg-gray-100', 'rounded-lg', 'p-2', 'flex', 'flex-col', 'items-center', 'text-center');
            movieItem.innerHTML = `
                <img src="${movie.imagen || '/placeholder.svg?height=100&width=75'}" alt="${movie.nombre}" class="w-24 h-32 object-cover rounded-md mb-2">
                <p class="text-sm font-semibold">${movie.nombre}</p>
            `;

            // Check if there's a function for this similar movie on the selected day
            const funcForSimilarMovie = getSql(`
                SELECT idfuncion FROM funcion
                WHERE pelicula_idpelicula = ? AND fecha = ?
                LIMIT 1
            `, [movie.idpelicula, selectedDate]);

            if (funcForSimilarMovie) {
                movieItem.classList.add('cursor-pointer', 'hover:opacity-80', 'transition-opacity');
                movieItem.addEventListener('click', () => {
                    closeModal('movie-details-modal'); // Close current modal before opening new one
                    showMovieDetails(funcForSimilarMovie.idfuncion);
                });
            } else {
                movieItem.classList.add('opacity-50', 'cursor-not-allowed');
                movieItem.title = 'No hay funciones para esta película en el día seleccionado.';
            }
            similarMoviesList.appendChild(movieItem);
        });
    }

    showModal('movie-details-modal');
}

async function showSeatSelection() {
    if (!currentUser) {
        alert('Debes iniciar sesión para comprar boletos.');
        closeModal('movie-details-modal');
        showSection('auth-section');
        return;
    }

    if (!selectedFunction) {
        alert('No se ha seleccionado ninguna función.');
        return;
    }

    seatModalMovieTitle.textContent = selectedFunction.pelicula_nombre;
    seatModalFunctionTime.textContent = `${selectedFunction.fecha} ${selectedFunction.hora}`;
    seatModalRoomCode.textContent = selectedFunction.sala_codigo;

    await renderSeatMap(selectedFunction.idfuncion, selectedFunction.sala_idSala);
    updatePurchaseSummary();
    showModal('seat-selection-modal');
}

async function renderSeatMap(functionId, salaId) {
    seatMapContainer.innerHTML = `
        <div class="screen bg-gray-800 text-white text-center py-2 rounded-t-lg mb-4 w-full">
            <p class="font-bold text-lg">Pantalla</p>
        </div>
    `;
    selectedSeats = []; // Reset selected seats

    const butacas = allSql(`SELECT idbutaca, fila, numero FROM butaca WHERE sala_idSala = ? ORDER BY fila, numero`, [salaId]);
    const funcionButacas = allSql(`SELECT butaca_id, estado FROM funcion_butaca WHERE funcion_id = ?`, [functionId]);

    const seatStates = new Map(funcionButacas.map(fb => [fb.butaca_id, fb.estado]));

    // Group butacas by row
    const seatsByRow = butacas.reduce((acc, butaca) => {
        if (!acc[butaca.fila]) {
            acc[butaca.fila] = [];
        }
        acc[butaca.fila].push(butaca);
        return acc;
    }, {});

    // Sort rows alphabetically (A, B, C...)
    const sortedRows = Object.keys(seatsByRow).sort();

    sortedRows.forEach(fila => {
        const rowWrapper = document.createElement('div');
        rowWrapper.classList.add('flex', 'flex-col', 'items-center', 'gap-1', 'w-full'); // Wrapper for row label and seats

        const rowLabel = document.createElement('div');
        rowLabel.classList.add('font-bold', 'text-gray-700', 'text-sm', 'mb-1');
        rowLabel.textContent = `Fila ${fila}`;
        rowWrapper.appendChild(rowLabel);

        const seatsInRowDiv = document.createElement('div');
        seatsInRowDiv.classList.add('flex', 'gap-2', 'justify-center', 'flex-wrap'); // Seats within a row are flex row, allow wrap for responsiveness

        // Sort seats within the row by number
        seatsByRow[fila].sort((a, b) => a.numero - b.numero).forEach(butaca => {
            const seatDiv = document.createElement('div');
            seatDiv.classList.add('seat');
            seatDiv.dataset.butacaId = butaca.idbutaca;
            seatDiv.dataset.fila = butaca.fila;
            seatDiv.dataset.numero = butaca.numero;

            const state = seatStates.get(butaca.idbutaca) || 'libre';
            seatDiv.classList.add(state);

            if (state === 'libre') {
                seatDiv.addEventListener('click', () => toggleSeatSelection(seatDiv, butaca.idbutaca));
            }
            seatsInRowDiv.appendChild(seatDiv);
        });
        rowWrapper.appendChild(seatsInRowDiv);
        seatMapContainer.appendChild(rowWrapper);
    });
}


function toggleSeatSelection(seatDiv, butacaId) {
    if (seatDiv.classList.contains('ocupado')) {
        return;
    }

    if (seatDiv.classList.contains('seleccionado')) {
        seatDiv.classList.remove('seleccionado');
        seatDiv.classList.add('libre');
        selectedSeats = selectedSeats.filter(id => id !== butacaId);
    } else {
        seatDiv.classList.remove('libre');
        seatDiv.classList.add('seleccionado');
        selectedSeats.push(butacaId);
    }
    updatePurchaseSummary();
}

function updatePurchaseSummary() {
    selectedSeatsCount.textContent = selectedSeats.length;
    let total = selectedSeats.length * seatPrice;

    currentPromotion = null;
    const selectedPromoId = promotionSelect.value;
    if (selectedPromoId) {
        const promo = getSql(`SELECT * FROM promocion WHERE idPromocion = ?`, [selectedPromoId]);
        if (promo) {
            currentPromotion = promo;
            if (promo.tipo === '2x1') {
                total = Math.ceil(selectedSeats.length / 2) * seatPrice;
            } else if (promo.tipo === 'porcentaje') {
                total = total * (1 - promo.valor);
            }
        }
    }
    totalPriceSpan.textContent = total.toFixed(2);
}

function populatePromotions() {
    const promotions = allSql(`SELECT * FROM promocion`);
    promotionSelect.innerHTML = '<option value="">Ninguna</option>';
    promotions.forEach(promo => {
        const option = document.createElement('option');
        option.value = promo.idPromocion;
        option.textContent = promo.descripcion;
        promotionSelect.appendChild(option);
    });
}

async function confirmPurchase() {
    if (selectedSeats.length === 0) {
        alert('Por favor, selecciona al menos una butaca.');
        return;
    }

    if (!currentUser || currentRole !== 'client') {
        alert('Error de autenticación. Por favor, inicia sesión como cliente.');
        handleLogout();
        return;
    }

    const client = getSql(`SELECT idCliente FROM Cliente WHERE persona_idpersona = ?`, [currentUser.idpersona]);
    if (!client) {
        alert('No se pudo encontrar el ID de cliente.');
        return;
    }

    const totalAmount = parseFloat(totalPriceSpan.textContent);
    const quantity = selectedSeats.length;
    const functionId = selectedFunction.idfuncion;
    const currentDate = formatDateToYYYYMMDD(new Date());

    try {
        // Start a transaction (SQL.js doesn't have explicit transactions like real DBs, but we can group operations)
        execSql('BEGIN;');

        // 1. Create Factura
        runSql(`INSERT INTO Factura (total, cantidad, funcion_idfuncion, fecha, Cliente_idCliente) VALUES (?, ?, ?, ?, ?)`,
            [totalAmount, quantity, functionId, currentDate, client.idCliente]);
        const newFacturaId = execSql("SELECT last_insert_rowid()")[0].values[0][0];

        // 2. Create Tickets and update funcion_butaca
        for (const butacaId of selectedSeats) {
            const butaca = getSql(`SELECT fila, numero FROM butaca WHERE idbutaca = ?`, [butacaId]);
            const ticketPrice = seatPrice;
            const discountAmount = currentPromotion && currentPromotion.tipo === 'porcentaje' ? seatPrice * currentPromotion.valor : 0;
            const finalTicketPrice = ticketPrice - discountAmount;

            // Simulate QR code
            const qrCode = `CINE-${newFacturaId}-${functionId}-${butaca.fila}${butaca.numero}-${Date.now()}`;

            runSql(`INSERT INTO ticket (Factura_idFactura, funcion_idfuncion, butaca_id, butaca_fila, butaca_numero, hora, precio, descuento, qr_code) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [newFacturaId, functionId, butacaId, butaca.fila, butaca.numero, selectedFunction.hora, finalTicketPrice, discountAmount, qrCode]);

            runSql(`UPDATE funcion_butaca SET estado = 'ocupado' WHERE funcion_id = ? AND butaca_id = ?`,
                [functionId, butacaId]);
        }

        // 3. Link Cliente to Function (optional, based on schema)
        runSql(`INSERT OR IGNORE INTO Cliente_has_funcion (Cliente_idCliente, funcion_idfuncion) VALUES (?, ?)`,
            [client.idCliente, functionId]);

        execSql('COMMIT;'); // End transaction

        closeModal('seat-selection-modal');
        displayInvoice(newFacturaId);
        alert('Compra realizada con éxito!');
        displayMoviesForSelectedDay(); // Refresh movie list to show updated seat availability
    } catch (error) {
        execSql('ROLLBACK;'); // Rollback on error
        console.error("Error during purchase:", error);
        alert('Error al procesar la compra. Por favor, inténtalo de nuevo.');
    }
}

async function displayInvoice(facturaId) {
    const invoice = getSql(`
        SELECT
            f.total,
            f.cantidad,
            f.fecha,
            p.nombre AS pelicula_nombre,
            fun.hora,
            s.codigo AS sala_codigo
        FROM Factura f
        JOIN funcion fun ON f.funcion_idfuncion = fun.idfuncion
        JOIN pelicula p ON fun.pelicula_idpelicula = p.idpelicula
        JOIN sala s ON fun.sala_idSala = s.idSala
        WHERE f.idFactura = ?
    `, [facturaId]);

    const tickets = allSql(`
        SELECT
            t.butaca_fila,
            t.butaca_numero,
            t.precio,
            t.descuento,
            t.qr_code
        FROM ticket t
        WHERE t.Factura_idFactura = ?
    `, [facturaId]);

    if (!invoice || tickets.length === 0) {
        alert('No se pudo cargar la factura.');
        return;
    }

    invoiceMovieTitle.textContent = invoice.pelicula_nombre;
    invoiceFunctionDetails.textContent = `${invoice.fecha} ${invoice.hora} (Sala: ${invoice.sala_codigo})`;
    invoiceSeatCount.textContent = invoice.cantidad;
    invoiceSeatNumbers.textContent = tickets.map(t => `${t.butaca_fila}${t.butaca_numero}`).join(', ');
    invoicePricePerSeat.textContent = seatPrice.toFixed(2); // Base price
    invoiceDiscountApplied.textContent = currentPromotion ? currentPromotion.descripcion : 'Ninguno';
    invoiceTotalPaid.textContent = invoice.total.toFixed(2);

    ticketsContainer.innerHTML = '';
    tickets.forEach(ticket => {
        const ticketCard = document.createElement('div');
        ticketCard.classList.add('border', 'rounded-md', 'p-4', 'bg-gray-50');
        ticketCard.innerHTML = `
            <h5 class="font-bold text-lg mb-2">Ticket para Butaca ${ticket.butaca_fila}${ticket.butaca_numero}</h5>
            <p>Precio: $${ticket.precio.toFixed(2)}</p>
            <p>Descuento: $${ticket.descuento.toFixed(2)}</p>
            <p class="mt-2 text-sm text-gray-600">QR: ${ticket.qr_code}</p>
        `;
        ticketsContainer.appendChild(ticketCard);
    });

    showModal('invoice-modal');
}


// --- Employee Dashboard Functions ---
function showEmployeeDashboard() {
    showSection('employee-dashboard');
    selectedDayIndex = 0; // Reset to today when showing dashboard
    renderDayTabs(employeeDayTabsContainer, 'employee');
    displayFunctionsForEmployee();
    populateFunctionFormDropdowns(); // Populates movie and room dropdowns for functions
    populateMovieCategoryDropdown(); // Populates category dropdown for movies
}

function displayFunctionsForEmployee() {
    const selectedDate = getNextSevenDays()[selectedDayIndex];

    const functions = allSql(`
        SELECT
            f.idfuncion,
            f.fecha,
            f.hora,
            f.imagen,
            p.nombre AS pelicula_nombre,
            p.duracion,
            c.nombre AS categoria_nombre,
            s.codigo AS sala_codigo
        FROM funcion f
        JOIN pelicula p ON f.pelicula_idpelicula = p.idpelicula
        JOIN categoria c ON p.categoria_idCategoria = c.idCategoria
        JOIN sala s ON f.sala_idSala = s.idSala
        WHERE f.fecha = ?
        ORDER BY f.hora ASC
    `, [selectedDate]);

    employeeFunctionList.innerHTML = '';
    if (functions.length === 0) {
        employeeFunctionList.innerHTML = '<p class="text-center text-gray-600 col-span-full">No hay funciones programadas para este día.</p>';
        return;
    }

    functions.forEach(func => {
        const functionCard = document.createElement('div');
        functionCard.classList.add('bg-white', 'rounded-lg', 'shadow-md', 'overflow-hidden');
        functionCard.innerHTML = `
            <img src="${func.imagen}" alt="${func.pelicula_nombre}" class="w-full h-48 object-cover">
            <div class="p-4">
                <h3 class="text-xl font-bold mb-2">${func.pelicula_nombre}</h3>
                <p class="text-gray-700 text-sm mb-1">Fecha: ${func.fecha}</p>
                <p class="text-gray-700 text-sm mb-1">Hora: ${func.hora}</p>
                <p class="text-gray-700 text-sm mb-1">Sala: ${func.sala_codigo}</p>
                <p class="text-gray-700 text-sm mb-4">Categoría: ${func.categoria_nombre}</p>
                <div class="flex gap-2">
                    <button class="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded-md text-sm edit-function-btn" data-id="${func.idfuncion}">Editar</button>
                    <button class="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-md text-sm delete-function-btn" data-id="${func.idfuncion}">Eliminar</button>
                </div>
            </div>
        `;
        employeeFunctionList.appendChild(functionCard);
    });

    // Add event listeners for edit/delete buttons
    document.querySelectorAll('.edit-function-btn').forEach(button => {
        button.addEventListener('click', (e) => editFunction(parseInt(e.target.dataset.id)));
    });
    document.querySelectorAll('.delete-function-btn').forEach(button => {
        button.addEventListener('click', (e) => deleteFunction(parseInt(e.target.dataset.id)));
    });
}

function populateFunctionFormDropdowns() {
    const movies = allSql(`SELECT idpelicula, nombre FROM pelicula ORDER BY nombre`);
    functionMovieSelect.innerHTML = '<option value="">Selecciona una película</option>';
    movies.forEach(movie => {
        const option = document.createElement('option');
        option.value = movie.idpelicula;
        option.textContent = movie.nombre;
        functionMovieSelect.appendChild(option);
    });

    const rooms = allSql(`SELECT idSala, codigo FROM sala ORDER BY codigo`);
    functionRoomSelect.innerHTML = '<option value="">Selecciona una sala</option>';
    rooms.forEach(room => {
        const option = document.createElement('option');
        option.value = room.idSala;
        option.textContent = room.codigo;
        functionRoomSelect.appendChild(option);
    });
}

function showAddFunctionForm() {
    functionFormTitle.textContent = 'Agregar Nueva Función';
    functionIdInput.value = '';
    functionForm.reset();
    populateFunctionFormDropdowns(); // Ensure movie and room lists are up-to-date
    showModal('function-form-modal');
}

async function editFunction(functionId) {
    const func = getSql(`
        SELECT
            f.idfuncion,
            f.sala_idSala,
            f.pelicula_idpelicula,
            f.fecha,
            f.hora,
            f.imagen
        FROM funcion f
        WHERE f.idfuncion = ?
    `, [functionId]);

    if (!func) {
        alert('Función no encontrada para editar.');
        return;
    }

    functionFormTitle.textContent = 'Editar Función';
    functionIdInput.value = func.idfuncion;
    populateFunctionFormDropdowns(); // Populate dropdowns first
    functionMovieSelect.value = func.pelicula_idpelicula;
    functionDateInput.value = func.fecha;
    functionTimeInput.value = func.hora;
    functionRoomSelect.value = func.sala_idSala;
    functionImageInput.value = func.imagen || '';

    showModal('function-form-modal');
}

async function saveFunction(event) {
    event.preventDefault();
    const idfuncion = functionIdInput.value;
    const sala_idSala = parseInt(functionRoomSelect.value);
    const pelicula_idpelicula = parseInt(functionMovieSelect.value);
    const fecha = functionDateInput.value;
    const hora = functionTimeInput.value;
    const imagen = functionImageInput.value;

    if (!sala_idSala || !pelicula_idpelicula || !fecha || !hora) {
        alert('Por favor, completa todos los campos obligatorios.');
        return;
    }

    try {
        if (idfuncion) {
            // Update existing function
            runSql(`
                UPDATE funcion
                SET sala_idSala = ?, pelicula_idpelicula = ?, fecha = ?, hora = ?, imagen = ?
                WHERE idfuncion = ?
            `, [sala_idSala, pelicula_idpelicula, fecha, hora, imagen, idfuncion]);
            alert('Función actualizada con éxito.');
        } else {
            // Add new function
            runSql(`
                INSERT INTO funcion (sala_idSala, pelicula_idpelicula, fecha, hora, imagen)
                VALUES (?, ?, ?, ?, ?)
            `, [sala_idSala, pelicula_idpelicula, fecha, hora, imagen]);
            const newFunctionId = execSql("SELECT last_insert_rowid()")[0].values[0][0];

            // Initialize all seats for the new function as 'libre'
            const butacasInSala = allSql(`SELECT idbutaca FROM butaca WHERE sala_idSala = ?`, [sala_idSala]);
            for (const butaca of butacasInSala) {
                runSql(`INSERT INTO funcion_butaca (funcion_id, butaca_id, estado) VALUES (?, ?, 'libre')`, [newFunctionId, butaca.idbutaca]);
            }
            alert('Función agregada con éxito.');
        }
        closeModal('function-form-modal');
        displayFunctionsForEmployee(); // Refresh list
    } catch (error) {
        console.error("Error saving function:", error);
        alert('Error al guardar la función.');
    }
}

async function deleteFunction(functionId) {
    if (!confirm('¿Estás seguro de que quieres eliminar esta función? Esto también eliminará los tickets y facturas asociados.')) {
        return;
    }

    try {
        execSql('BEGIN;');

        // Get related factura IDs
        const facturas = allSql(`SELECT idFactura FROM Factura WHERE funcion_idfuncion = ?`, [functionId]);
        for (const factura of facturas) {
            runSql(`DELETE FROM ticket WHERE Factura_idFactura = ?`, [factura.idFactura]);
            runSql(`DELETE FROM Factura WHERE idFactura = ?`, [factura.idFactura]);
        }

        // Delete Cliente_has_funcion and Empleado_has_funcion links
        runSql(`DELETE FROM Cliente_has_funcion WHERE funcion_idfuncion = ?`, [functionId]);
        runSql(`DELETE FROM Empleado_has_funcion WHERE funcion_idfuncion = ?`, [functionId]);

        // Delete funcion_butaca entries
        runSql(`DELETE FROM funcion_butaca WHERE funcion_id = ?`, [functionId]);

        // Finally, delete the function
        runSql(`DELETE FROM funcion WHERE idfuncion = ?`, [functionId]);

        execSql('COMMIT;');
        alert('Función eliminada con éxito.');
        displayFunctionsForEmployee(); // Refresh list
    } catch (error) {
        execSql('ROLLBACK;');
        console.error("Error deleting function:", error);
        alert('Error al eliminar la función.');
    }
}

// --- New Movie Functions ---
function populateMovieCategoryDropdown() {
    const categories = allSql(`SELECT idCategoria, nombre FROM categoria ORDER BY nombre`);
    movieCategorySelect.innerHTML = '<option value="">Selecciona una categoría</option>';
    categories.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat.idCategoria;
        option.textContent = cat.nombre;
        movieCategorySelect.appendChild(option);
    });
}

function showAddMovieForm() {
    movieFormTitle.textContent = 'Agregar Nueva Película';
    movieForm.reset();
    // Set default image preview and hidden input value
    movieImageURLInput.value = availableImages[0]; // Set a default image
    movieImagePreview.src = availableImages[0];
    populateMovieCategoryDropdown(); // Ensure categories are loaded
    showModal('movie-form-modal');
}

async function saveMovie(event) {
    event.preventDefault();
    const nombre = movieNameInput.value;
    const duracion = movieDurationInput.value;
    const epilogo = movieSynopsisInput.value;
    const imagen = movieImageURLInput.value; // Get image URL from hidden input
    const categoria_idCategoria = parseInt(movieCategorySelect.value);

    if (!nombre || !duracion || !epilogo || !categoria_idCategoria || !imagen) {
        alert('Por favor, completa todos los campos obligatorios para la película y selecciona una imagen.');
        return;
    }

    try {
        runSql(`
            INSERT INTO pelicula (nombre, duracion, epilogo, imagen, categoria_idCategoria)
            VALUES (?, ?, ?, ?, ?)
        `, [nombre, duracion, epilogo, imagen, categoria_idCategoria]);
        alert('Película agregada con éxito.');
        closeModal('movie-form-modal');
        populateFunctionFormDropdowns(); // Refresh movie list in function form
    } catch (error) {
        console.error("Error saving movie:", error);
        alert('Error al guardar la película.');
    }
}

// --- Image Selection Modal Functions ---
function populateImageGallery() {
    imageGallery.innerHTML = '';
    availableImages.forEach(imageUrl => {
        const imgContainer = document.createElement('div');
        imgContainer.classList.add('cursor-pointer', 'hover:opacity-80', 'transition-opacity', 'border', 'border-gray-200', 'rounded-md', 'overflow-hidden');
        imgContainer.innerHTML = `<img src="${imageUrl}" alt="Movie Poster" class="w-full h-32 object-cover">`;
        imgContainer.addEventListener('click', () => selectImage(imageUrl));
        imageGallery.appendChild(imgContainer);
    });
}

function selectImage(imageUrl) {
    movieImageURLInput.value = imageUrl;
    movieImagePreview.src = imageUrl;
    closeModal('image-selection-modal');
}

function handleImageUpload(event) {
    const file = event.target.files[0];
    if (file) {
        fileNameDisplay.textContent = file.name;
        const reader = new FileReader();
        reader.onload = (e) => {
            const imageUrl = e.target.result;
            // Add the new image to availableImages if it's not already there
            if (!availableImages.includes(imageUrl)) {
                availableImages.push(imageUrl);
            }
            populateImageGallery(); // Re-render gallery with new image
            // Optionally, auto-select the uploaded image
            selectImage(imageUrl);
        };
        reader.readAsDataURL(file); // Read file as Data URL
    } else {
        fileNameDisplay.textContent = 'Ningún archivo seleccionado';
    }
}


// --- Event Listeners ---
document.addEventListener('DOMContentLoaded', initDb);
authForm.addEventListener('submit', handleAuth);
openRegisterModalBtn.addEventListener('click', () => showModal('register-modal')); // Open new registration modal
registerForm.addEventListener('submit', handleRegister); // Handle new registration form submission
logoutBtn.addEventListener('click', handleLogout);

applyFiltersBtn.addEventListener('click', displayMoviesForSelectedDay);
clearFiltersBtn.addEventListener('click', () => {
    movieFilterName.value = '';
    movieFilterCategory.value = '';
    movieFilterDuration.value = '';
    displayMoviesForSelectedDay();
});

buyTicketsBtn.addEventListener('click', () => {
    closeModal('movie-details-modal');
    showSeatSelection();
});

promotionSelect.addEventListener('change', updatePurchaseSummary);
confirmPurchaseBtn.addEventListener('click', confirmPurchase);

addFunctionBtn.addEventListener('click', showAddFunctionForm);
functionForm.addEventListener('submit', saveFunction);

addMovieBtn.addEventListener('click', showAddMovieForm);
movieForm.addEventListener('submit', saveMovie);

openImageSelectionModalBtn.addEventListener('click', () => {
    populateImageGallery();
    fileNameDisplay.textContent = 'Ningún archivo seleccionado'; // Clear file name display
    showModal('image-selection-modal');
});

imageUploadInput.addEventListener('change', handleImageUpload);