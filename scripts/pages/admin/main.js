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

    Created: 2026-02-06
    Last Updated: 2026-02-06


*/

/*---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/

// ============================================================

// CONFIGURATION

// ============================================================

'use strict';

const Fetch = Framework.get('Fetch');

// IMPORTANT:

// Use the SAME deployment URL as your participant backend.

const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzxfPGA6oDYInX_z06Vizpu5a-PbQuTBuPJCOJyfdR8b46wlO5jtxhP91u15TmjluC8/exec';

// ============================================================

// ELEMENTS

// ============================================================

const Elements = {

    Directions: document.querySelector('._directions'),

    Container: document.getElementById('_contentNameContainer'),

    Password: document.getElementById('input_lastInitial'),

    VerifyButton: document.getElementById('_verifyCridentialsButton')

};

// ============================================================

// STATE

// ============================================================

let AdminKey = null;

let IsLoading = false;

// ============================================================

// API

// ============================================================

async function API(Action, Data = {}) {

    const Response = await Fetch.post(

        APPS_SCRIPT_URL,

        JSON.stringify({

            action: Action,

            ...Data

        })

    );

    return typeof Response === 'string'

        ? JSON.parse(Response)

        : Response;

}

// ============================================================

// AUTHENTICATION

// ============================================================

async function checkCredentials() {

    if (IsLoading) return;

    const Key = Elements.Password.value.trim();

    if (!Key) {

        setMessage('Please enter your administrator key.', 'error');

        return;

    }

    IsLoading = true;

    Elements.VerifyButton.disabled = true;

    setMessage('Verifying administrator credentials...', 'loading');

    try {

        const Response = await API('adminVerify', {

            adminKey: Key

        });

        if (!Response || !Response.success) {

            throw new Error(

                Response?.message || 'Authentication failed.'

            );

        }

        AdminKey = Key;

        showAdminDashboard();

    } catch (Error) {

        setMessage(Error.message, 'error');

    } finally {

        IsLoading = false;

        Elements.VerifyButton.disabled = false;

    }

}

// ============================================================

// ADMIN DASHBOARD

// ============================================================

function showAdminDashboard() {

    Elements.Directions.innerHTML =

        '<b>Swagstakes - Administration</b><br>' +

        'Administrator access granted.';

    Elements.Container.innerHTML = `

        <div class="adminDashboard">

            <h2>Secret Santa</h2>

            <p>

                Manage Event: "Secret Santa"

            </p>
            
            <br>

            <div class="adminAction">

                <h3>Assignment Generator</h3>

                <p>
                    Randomly assign every registered participant

                    another participant.

                </p>

                <button id="_randomizeButton">

                    Generate Assignments

                </button>

                <div id="_adminResult"></div>

            </div>

        </div>

    `;

    document

        .getElementById('_randomizeButton')

        .addEventListener('click', confirmRandomization);

}

// ============================================================

// RANDOMIZATION

// ============================================================

function confirmRandomization() {

    if (!confirm(

        'Are you sure you want to generate Secret Santa assignments?\n\n' +

        'Every participant will receive exactly one person.\n' +

        'Nobody will receive themselves.\n\n' +

        'IMPORTANT: Assignments cannot be changed afterward.'

    )) {

        return;

    }

    generateAssignments();

}

async function generateAssignments() {

    if (IsLoading) return;

    IsLoading = true;

    const Button = document.getElementById('_randomizeButton');

    Button.disabled = true;

    Button.textContent = 'Generating Assignments...';

    setAdminResult('Generating random assignments...', 'loading');

    try {

        const Response = await API('createAssignments', {

            adminKey: AdminKey

        });

        if (!Response || !Response.success) {

            throw new Error(

                Response?.message || 'Assignment generation failed.'

            );

        }

        setAdminResult(

            `

                <div class="adminSuccess">

                    <h3>✓ Assignments Generated!</h3>

                    <p>

                        Successfully assigned

                        <b>${Response.participants}</b> participants.

                    </p>

                    <p>

                        Every participant has received exactly

                        one unique person.

                    </p>

                </div>

            `,

            'success'

        );

        Button.textContent = 'Assignments Generated';

        Button.disabled = true;

    } catch (Error) {

        setAdminResult(Error.message, 'error');

        Button.disabled = false;

        Button.textContent = 'Generate Assignments';

    } finally {

        IsLoading = false;

    }

}

// ============================================================

// MESSAGES

// ============================================================

function setMessage(Message, Type = 'normal') {

    Elements.Directions.textContent = Message;

    Elements.Directions.className = '_directions';

    if (Type !== 'normal') {

        Elements.Directions.classList.add(Type);

    }

}

function setAdminResult(Message, Type = 'normal') {

    const Result = document.getElementById('_adminResult');

    if (!Result) return;

    Result.className = `adminResult ${Type}`;

    if (Type === 'success') {

        Result.innerHTML = Message;

    } else {

        Result.textContent = Message;

    }

}

// ============================================================

// INITIALIZATION

// ============================================================

Elements.VerifyButton.addEventListener('click', checkCredentials);

Elements.Password.addEventListener('keydown', Event => {

    if (Event.key === 'Enter') {

        checkCredentials();

    }

});