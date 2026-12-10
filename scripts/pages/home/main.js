/*
             
     ____  _             _ _        __  __
    / ___|| |_ _   _  __| (_) ___   \ \/ /
    \___ \| __| | | |/ _` | |/ _ \   \  / 
     ___) | |_| |_| | (_| | | (_) |  /  \ 
    |____/ \__|\__,_|\__,_|_|\___/  /_/\_\                       


    Studio X, LLC Internal Framework
    Written by Jesse
    Developed with a keyboard and pixie dust.

    -+-+-+- SPECIFICS -+-+-+-
    scripts/pages/home/main.js
    ===========

    The main logic for the Cupid's Vault minigame.
    
    ===========

    Created: 2026-02-05
    Last Updated: 2026-02-06


*/

/*---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/

'use strict';

// ============================================================
// CONFIGURATION
// ============================================================

const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbx3_5M4Gvl5VxfOFoiUYTx-f2ueDNSoqGWJ5Aa_Z-nsILXXFSYU5ciZEIpnDsWh-loy/exec';

const LOCAL_STORAGE_KEY = 'swag-ss-player';
const DEVICE_ID_KEY = 'swag-cv-device_id';

const Fetch = Framework.get('Fetch');

// ============================================================
// STATE
// ============================================================

let CurrentPlayer = null;
let CurrentDeviceId = null;
let IsLoading = false;

// ============================================================
// ELEMENTS
// ============================================================

const Elements = {
    Background: document.querySelector('.background'),
    Logo: document.querySelector('.logo'),
    Directions: document.querySelector('._directions'),

    NameContainer: document.getElementById('_contentNameContainer'),
    GameContainer: document.getElementById('_contentGameContainer'),
    GameWrapper: document.getElementById('_contentGameContainerWrapper'),
    Result: document.getElementById('_contentResult'),

    FirstName: document.getElementById('input_firstName'),
    LastName: document.getElementById('input_lastInitial'),
    PlayButton: document.getElementById('_playButton')
};

// ============================================================
// DEVICE ID
// ============================================================

function getDeviceId() {
    let DeviceId = localStorage.getItem(DEVICE_ID_KEY);

    // Preserve compatibility with the older device ID key.
    if (!DeviceId) {
        DeviceId = localStorage.getItem('swag-ff-device_id');
    }

    if (!DeviceId) {
        DeviceId = 'dev-' + Math.random().toString(36).slice(2, 10);
    }

    localStorage.setItem(DEVICE_ID_KEY, DeviceId);

    return DeviceId;
}

// ============================================================
// STORAGE
// ============================================================

function savePlayer(Player) {
    CurrentPlayer = Player;

    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(Player));
}

function getSavedPlayer() {
    try {
        const Player = localStorage.getItem(LOCAL_STORAGE_KEY);

        return Player ? JSON.parse(Player) : null;
    } catch {
        return null;
    }
}

// ============================================================
// API
// ============================================================

async function API(Action, Data = {}) {
    try {
        const Response = await Fetch.post(
            APPS_SCRIPT_URL,
            JSON.stringify({
                action: Action,
                deviceId: CurrentDeviceId,
                ...Data
            })
        );

        if (typeof Response === 'string') {
            return JSON.parse(Response);
        }

        console.log(Response)

        return Response;

    } catch (Error) {
        console.error('API Error:', Error);
        throw new Error(
            'Unable to connect to the Secret Santa server. Please try again.'
        );
    }
}

// ============================================================
// UTILITIES
// ============================================================

function setResult(Message, Type = 'normal') {
    Elements.Result.textContent = Message;

    Elements.Result.classList.remove(
        'success',
        'error',
        'loading'
    );

    if (Type !== 'normal') {
        Elements.Result.classList.add(Type);
    }
}

function setLoading(Loading, Message = '') {
    IsLoading = Loading;

    Elements.PlayButton.disabled = Loading;

    if (Message) {
        setResult(Message, 'loading');
    }
}

function normalizeName(Name) {
    return Name
        .trim()
        .replace(/\s+/g, ' ')
        .toLowerCase();
}

function capitalizeName(Name) {
    return Name
        .trim()
        .replace(/\s+/g, ' ')
        .replace(/\b\w/g, Letter => Letter.toUpperCase());
}

function formatName(First, Last) {
    return `${capitalizeName(First)} ${capitalizeName(Last)}`;
}

function showNameForm() {
    Elements.NameContainer.style.display = '';
    Elements.GameContainer.style.display = 'none';

    Elements.Directions.innerHTML =
        'Enter your <b>First Name</b> + <b>Full Last Name</b>, then press Go!<br>' +
        'If you already turned in your paper, your data will already be loaded.';

    Elements.FirstName.focus();
}

function showGameContainer() {
    Elements.NameContainer.style.display = 'none';
    Elements.GameContainer.style.display = 'flex';
}

function showMessage(Message, Type = 'normal') {
    injectRegistrationStyles();

    showGameContainer();

    Elements.GameWrapper.innerHTML = `
        <div class="secretSantaCard">
            ${Message}
        </div>
    `;

    setResult('', Type);
}

function escapeHTML(Value) {
    return String(Value)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#039;');
}

// ============================================================
// REGISTRATION
// ============================================================

function showRegistrationForm(FirstName, LastName) {
    injectRegistrationStyles();

    showGameContainer();

    Elements.Directions.innerHTML =
        `Welcome, <b>${escapeHTML(formatName(FirstName, LastName))}!</b><br>` +
        'Before you continue, tell us a little about what you would like for Secret Santa.';

    Elements.GameWrapper.innerHTML = `
        <div class="secretSantaCard">

            <h2>Secret Santa Wishlist</h2>

            <p class="secretSantaDescription">
                Enter three things you would enjoy receiving.
                These will be shared with the person who draws your name.
            </p>

            <div class="secretSantaInputGroup">
                <label for="input_want1">Wish #1</label>
                <input
                    id="input_want1"
                    type="text"
                    maxlength="100"
                    placeholder="Something you'd like..."
                    autocomplete="off"
                >
            </div>

            <div class="secretSantaInputGroup">
                <label for="input_want2">Wish #2</label>
                <input
                    id="input_want2"
                    type="text"
                    maxlength="100"
                    placeholder="Another thing you'd enjoy..."
                    autocomplete="off"
                >
            </div>

            <div class="secretSantaInputGroup">
                <label for="input_want3">Wish #3</label>
                <input
                    id="input_want3"
                    type="text"
                    maxlength="100"
                    placeholder="One more idea..."
                    autocomplete="off"
                >
            </div>

            <button id="_submitRegistrationButton">
                Submit Registration
            </button>

        </div>
    `;

    setResult('Double-check your wishes before submitting.');

    document
        .getElementById('_submitRegistrationButton')
        .addEventListener('click', () => {
            submitRegistration(FirstName, LastName);
        });
}

// ============================================================
// REGISTERED PARTICIPANT
// ============================================================

function showRegisteredParticipant(FirstName, LastName, Response) {
    injectRegistrationStyles();

    showGameContainer();

    const Assigned = Response.assigned && Response.randomPerson;

    // Before assignments, show the participant's own wishlist.
    // After assignments, show the recipient's wishlist.
    const Wants = Assigned
        ? (Response.assignedWants || {})
        : (Response.wants || {});

    Elements.Directions.innerHTML =
        `Welcome back, <b>${escapeHTML(formatName(FirstName, LastName))}!</b><br>` +
        'Your registration is confirmed!';

    Elements.GameWrapper.innerHTML = `
        <div class="secretSantaCard">

            ${Assigned
                ? `
                    <div class="secretSantaAssignmentBox assigned">

                        <span class="secretSantaAssignmentLabel">
                            You're buying a gift for...
                        </span>

                        <strong>
                            ${escapeHTML(Response.randomPerson)}
                        </strong>

                    </div>

                    <p class="secretSantaFooter">
                        Keep it a secret! Don't tell anyone who you got.
                    </p>
                `
                : `
                    <div class="secretSantaAssignmentBox">

                        <span class="secretSantaAssignmentLabel">
                            Your assignment hasn't been drawn yet.
                        </span>

                        <strong class="secretSantaUnassigned">
                            Coming Soon!
                        </strong>

                    </div>
                `
            }

            <div class="secretSantaDivider"></div>

            <h3>${Assigned ? 'Their Wishlist' : 'Wishlist You Submitted'}</h3>

            <div class="secretSantaWishlist">

                <div class="secretSantaWish">
                    <span>01</span>
                    <p>${escapeHTML(Wants.want1 || '(Not provided)')}</p>
                </div>

                <div class="secretSantaWish">
                    <span>02</span>
                    <p>${escapeHTML(Wants.want2 || '(Not provided)')}</p>
                </div>

                <div class="secretSantaWish">
                    <span>03</span>
                    <p>${escapeHTML(Wants.want3 || '(Not provided)')}</p>
                </div>

            </div>

            ${!Assigned
                ? `
                    <p class="secretSantaFooter">
                        Check back here once assignments are released!
                    </p>
                `
                : ''
            }

        </div>
    `;

    setResult(
        Assigned
            ? 'Your Secret Santa assignment is ready!'
            : 'Your registration is confirmed!',
        'success'
    );
}

async function submitRegistration(FirstName, LastName) {
    if (IsLoading) return;

    const Want1 = document.getElementById('input_want1').value.trim();
    const Want2 = document.getElementById('input_want2').value.trim();
    const Want3 = document.getElementById('input_want3').value.trim();

    if (!Want1 || !Want2 || !Want3) {
        setResult('Please fill out all three wishlist items.', 'error');
        return;
    }

    const SubmitButton = document.getElementById('_submitRegistrationButton');

    IsLoading = true;
    SubmitButton.disabled = true;

    setResult('Submitting your registration...', 'loading');

    try {
        const Response = await API('register', {
            firstName: FirstName,
            lastName: LastName,
            want1: Want1,
            want2: Want2,
            want3: Want3
        });

        if (!Response || !Response.success) {
            throw new Error(Response?.message || 'Your registration could not be completed.');
        }

        const Player = {
            firstName: FirstName,
            lastName: LastName,
            deviceId: CurrentDeviceId,
            registered: true
        };

        savePlayer(Player);

        // Display registration confirmation, wishlist, and assignment status.
        showRegisteredParticipant(FirstName, LastName, {
            registered: true,
            wants: {
                want1: Want1,
                want2: Want2,
                want3: Want3
            },
            assigned: false,
            randomPerson: null
        });

    } catch (Error) {
        setResult(Error.message, 'error');
        SubmitButton.disabled = false;
    } finally {
        IsLoading = false;
    }
}

// ============================================================
// ASSIGNMENTS
// ============================================================

function showAssignment(AssignedName, FirstName, LastName, Response = {}) {
    showRegisteredParticipant(FirstName, LastName, {
        ...Response,
        assigned: true,
        randomPerson: AssignedName
    });
}

function showWaitingForAssignments() {
    showMessage(`
        <h2>You're All Set!</h2>

        <p>
            Your registration is already in our system.
        </p>

        <p>
            Secret Santa assignments haven't been released yet.
            Check back here once they're available!
        </p>
    `, 'success');
}

// ============================================================
// PLAYER CHECK
// ============================================================

async function checkPlayer() {
    if (IsLoading) return;

    const FirstName = capitalizeName(Elements.FirstName.value);
    const LastName = capitalizeName(Elements.LastName.value);
    
    Elements.FirstName.value = FirstName;
    Elements.LastName.value = LastName;

    if (!FirstName || !LastName) {
        setResult('Please enter your first and last name.', 'error');
        return;
    }

    if (/\s/.test(FirstName) || /\s/.test(LastName)) {
        setResult('Please enter your first name and full last name separately.', 'error');
        return;
    }

    setLoading(true, 'Checking your information...');

    try {
        const Response = await API('check', {
            firstName: FirstName,
            lastName: LastName
        });

        if (!Response || !Response.success) {
            throw new Error(Response?.message || 'Something went wrong while checking your name.');
        }

        // The name is not in the existing roster.
        if (!Response.registered) {
            setLoading(false);

            showRegistrationForm(FirstName, LastName);
            return;
        }

        const Player = {
            firstName: FirstName,
            lastName: LastName,
            deviceId: CurrentDeviceId,
            registered: true
        };

        savePlayer(Player);

        // An assignment is available.
        // Show the participant's registration and wishlist.
        // Their assignment will appear here when available.

        console.log('Registered:', Response.registered);
        console.log('Wants:', Response.wants);
        showRegisteredParticipant(FirstName, LastName, Response);

        setLoading(false);
    } catch (Error) {
        setLoading(false);
        setResult(Error.message, 'error');
    }
}

// ============================================================
// BACKGROUND ANIMATION
// ============================================================

function animateBackground() {
    if (!Elements.Background) return;

    const Start = performance.now();

    function Animate(Now) {
        const Elapsed = (Now - Start) / 1000;

        const X = Math.sin(Elapsed * 0.12) * 2;
        const Y = Math.cos(Elapsed * 0.10) * 2;

        Elements.Background.style.transform =
            `translate(${X}%, ${Y}%)`;

        requestAnimationFrame(Animate);
    }

    requestAnimationFrame(Animate);
}

// ============================================================
// INITIALIZATION
// ============================================================

function initialize() {
    CurrentDeviceId = getDeviceId();

    // The existing HTML uses "Last Initial". This changes it
    // into a full last-name field without requiring HTML edits.
    Elements.LastName.id = 'input_lastName';
    Elements.LastName.placeholder = 'Full Last Name';
    Elements.LastName.maxLength = 40;
    Elements.LastName.removeAttribute('maxlength');
    Elements.LastName.style.width = 'auto';

    // Automatically capitalize names as they're entered.
    [Elements.FirstName, Elements.LastName].forEach(Input => {
        Input.addEventListener('input', () => {
            const Start = Input.selectionStart;
            const End = Input.selectionEnd;

            const Formatted = capitalizeName(Input.value);

            if (Input.value !== Formatted) {
                Input.value = Formatted;

                // Preserve cursor position.
                Input.setSelectionRange(Start, End);
            }
        });
    });

    Elements.LastName.addEventListener('keydown', Event => {
        if (Event.key === 'Enter') {
            checkPlayer();
        }
    });

    Elements.FirstName.addEventListener('keydown', Event => {
        if (Event.key === 'Enter') {
            Elements.LastName.focus();
        }
    });

    Elements.PlayButton.addEventListener('click', checkPlayer);

    // Hide the game area until it is needed.
    Elements.GameContainer.style.display = 'none';

    // Restore the original page state.
    showNameForm();

    animateBackground();

    // Preserve the player's saved information locally.
    // The server still verifies their identity and assignment.
    const SavedPlayer = getSavedPlayer();

    if (SavedPlayer) {
        Elements.FirstName.value = SavedPlayer.firstName || '';
        Elements.LastName.value = SavedPlayer.lastName || '';
    }
}

// ============================================================
// SECRET SANTA FORM STYLES
// ============================================================

// ============================================================
// SECRET SANTA DYNAMIC STYLES
// ============================================================

function injectRegistrationStyles() {
    if (document.getElementById('secretSantaStyles')) return;

    const Style = document.createElement('style');
    Style.id = 'secretSantaStyles';

    Style.textContent = `

        /* -----------------------------
                GAME CONTAINER
        ----------------------------- */

        #_contentGameContainer {
            width: 100% !important;
            height: auto !important;
            min-height: 0 !important;
            max-height: none !important;
            box-sizing: border-box;
            overflow: visible !important;
        }

        #_contentGameContainerWrapper {
            position: relative !important;
            width: 100% !important;
            height: auto !important;
            min-height: 0 !important;
            max-height: none !important;
            aspect-ratio: auto !important;
            box-sizing: border-box;
            display: block !important;
            overflow: visible !important;
            touch-action: auto !important;
            transform: none !important;
            padding: 0;
            border: none;
            box-shadow: none;
        }

        #_contentGameContainerWrapper > img {
            display: none !important;
        }

        /* -----------------------------
                MAIN CARD
        ----------------------------- */

        .secretSantaCard {
            display: flex;
            flex-direction: column;
            gap: 14px;

            width: 100%;
            max-width: 100%;
            min-width: 0;

            margin: 0 auto;
            padding: 18px;

            box-sizing: border-box;

            border: 2px dashed #87D9FF;
            border-radius: 16px;

            background: rgba(255, 255, 255, 0.30);
            backdrop-filter: blur(10px) brightness(115%);

            box-shadow: inset 0 2px 6px rgba(0, 0, 0, 0.05);

            text-align: left;
        }

        .secretSantaCard h2 {
            font-size: 21px;
            font-weight: 700;
            color: #c21c3b;

            text-align: center;

            margin: 0;
        }

        .secretSantaCard h3 {
            font-size: 16px;
            font-weight: 700;
            color: #555;

            margin: 0;
        }

        .secretSantaCard p {
            margin: 0;
        }

        .secretSantaDescription {
            font-size: 13px;
            line-height: 1.5;
            color: #555;
            text-align: center;
        }

        .secretSantaDivider {
            width: 100%;
            height: 1px;
            background: rgba(135, 217, 255, 0.65);
            margin: 2px 0;
        }

        /* -----------------------------
                WISHLIST INPUTS
        ----------------------------- */

        .secretSantaInputGroup {
            display: flex;
            flex-direction: column;
            gap: 6px;

            width: 100%;
            min-width: 0;
        }

        .secretSantaInputGroup label {
            font-size: 13px;
            font-weight: 700;
            color: #555;
        }

        .secretSantaInputGroup input {
            width: 100%;
            min-width: 0;
            min-height: 42px;

            box-sizing: border-box;

            padding: 0 12px;

            border: 1px solid #87D9FF;
            border-radius: 12px;

            background: rgba(255, 255, 255, 0.85);
            color: #333;

            font-family: inherit;
            font-size: 14px;

            text-indent: 0;
            outline: none;

            transition: border-color 0.2s, box-shadow 0.2s;
        }

        .secretSantaInputGroup input:focus {
            border-color: #5DC7E7;
            box-shadow: 0 0 0 3px rgba(231, 93, 152, 0.12);
        }

        #_submitRegistrationButton {
            width: 100%;
            min-height: 44px;

            padding: 11px 16px;

            border: none;
            border-radius: 12px;

            background: #87D9FF;
            color: white;

            font-family: inherit;
            font-size: 15px;
            font-weight: 700;

            cursor: pointer;

            transition: transform 0.1s, box-shadow 0.2s;
        }

        #_submitRegistrationButton:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 12px rgba(0, 0, 0, 0.1);
        }

        #_submitRegistrationButton:disabled {
            opacity: 0.5;
            cursor: not-allowed;
            transform: none;
        }

        /* -----------------------------
                REGISTRATION STATUS
        ----------------------------- */

        .secretSantaStatus {
            display: flex;
            align-items: center;
            gap: 12px;
        }

        .secretSantaStatusIcon {
            flex-shrink: 0;

            width: 38px;
            height: 38px;

            display: flex;
            align-items: center;
            justify-content: center;

            border-radius: 50%;

            background: #d8f5e2;
            color: #27864a;

            font-size: 21px;
            font-weight: 800;
        }

        .secretSantaStatus h2 {
            text-align: left;
            font-size: 18px;
        }

        .secretSantaStatus p {
            color: #666;
            font-size: 12px;
            margin-top: 3px;
        }

        /* -----------------------------
                WISHLIST DISPLAY
        ----------------------------- */

        .secretSantaWishlist {
            display: flex;
            flex-direction: column;
            gap: 8px;
            width: 100%;
        }

        .secretSantaWish {
            display: flex;
            align-items: center;
            gap: 12px;

            width: 100%;
            min-width: 0;

            padding: 10px 12px;
            box-sizing: border-box;

            border: 1px solid rgba(135, 217, 255, 0.7);
            border-radius: 10px;

            background: rgba(255, 255, 255, 0.55);
        }

        .secretSantaWish span {
            flex-shrink: 0;

            font-size: 12px;
            font-weight: 800;
            color: #6991FF;
        }

        .secretSantaWish p {
            min-width: 0;

            font-size: 14px;
            font-weight: 600;
            color: #444;

            overflow-wrap: anywhere;
            word-break: break-word;
        }

        /* -----------------------------
                ASSIGNMENT DISPLAY
        ----------------------------- */

        .secretSantaAssignmentBox {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 8px;

            width: 100%;
            min-height: 90px;

            padding: 14px;
            box-sizing: border-box;

            border: 2px dashed #6991FF;
            border-radius: 14px;

            background: rgba(231, 93, 152, 0.08);

            text-align: center;
        }

        .secretSantaAssignmentLabel {
            font-size: 12px;
            color: #666;
        }

        .secretSantaAssignmentBox strong {
            font-size: 20px;
            font-weight: 800;
            color: #c21c3b;

            overflow-wrap: anywhere;
            word-break: break-word;
        }

        .secretSantaAssignmentBox strong.secretSantaUnassigned {
            font-size: 17px;
            color: #999;
        }

        .secretSantaFooter {
            font-size: 12px;
            line-height: 1.5;
            color: #777;
            text-align: center;
        }

        /* -----------------------------
                GENERAL MESSAGE
        ----------------------------- */

        .secretSantaMessage {
            width: 100%;
            box-sizing: border-box;
            text-align: center;
        }

        .secretSantaMessage h2 {
            color: #c21c3b;
            margin-bottom: 10px;
        }

        .secretSantaMessage p {
            font-size: 14px;
            line-height: 1.5;
            color: #555;
            margin-bottom: 8px;
        }

        /* -----------------------------
                SMALL SCREENS
        ----------------------------- */

        @media (max-width: 480px) {
            .secretSantaCard {
                padding: 13px;
                gap: 11px;
            }

            .secretSantaCard h2 {
                font-size: 19px;
            }

            .secretSantaWish p {
                font-size: 13px;
            }

            .secretSantaAssignmentBox strong {
                font-size: 18px;
            }
        }

    `;

    document.head.appendChild(Style);
}

initialize();