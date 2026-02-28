// question : simple dashboard system

function getIST() {
    let now = new Date();
    let ist = new Date(now.getTime() + (5 * 60 + 30) * 60 * 1000);

    let days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    let months = ['January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'];

    let h24 = ist.getUTCHours();
    let min = ist.getUTCMinutes();
    let sec = ist.getUTCSeconds();
    let ampm = h24 >= 12 ? 'PM' : 'AM';
    let h12 = h24 % 12 || 12;
    let pad = n => String(n).padStart(2, '0');

    return {
        hours: pad(h12),
        minutes: pad(min),
        seconds: pad(sec),
        ampm,
        date: `${ist.getUTCDate()} ${months[ist.getUTCMonth()]} ${ist.getUTCFullYear()}`,
        day: days[ist.getUTCDay()]
    };
}

function updateClock() {
    let t = getIST();
    document.getElementById('hours').textContent = t.hours;
    document.getElementById('minutes').textContent = t.minutes;
    document.getElementById('seconds').textContent = t.seconds;
    document.getElementById('ampm').textContent = t.ampm;
    document.getElementById('date').textContent = t.date;
    document.getElementById('day').textContent = t.day;
}

updateClock();
setInterval(updateClock, 1000);


let searchinput = document.querySelector('#searchinput')
let cityname = document.querySelector('.cityname')
let celsiusval = document.querySelector('#celsius-val')
let skyvalue = document.querySelector('.sky-value')
let humidityvalue = document.querySelector('#humidity-value')
let windvalue = document.querySelector('#wind-value')


let whetherapikey = "04a8fc2b0ce0427c8c3132641261602"


searchinput.addEventListener('input', async function () {
    let searchcityname = searchinput.value

    try {
        let rawdata = await fetch(`https://api.weatherapi.com/v1/current.json?key=${whetherapikey}&q='${searchcityname}'`)
        let realdata = await rawdata.json()

        cityname.textContent = realdata.location.name
        celsiusval.textContent = realdata.current.temp_c
        skyvalue.textContent = realdata.current.condition.text
        humidityvalue.textContent = realdata.current.humidity
        windvalue.textContent = realdata.current.wind_kph

    } catch (error) {
        console.log(error)
    }
})



let colcards = [
    {
        imgurl: './svgimages/todo.svg',
        textvalue: 'to do list'
    },
    {
        imgurl: './svgimages/planner.svg',
        textvalue: 'daily planner'
    },
    {
        imgurl: './svgimages/motivation.svg',
        textvalue: 'motivation'
    },
    {
        imgurl: './svgimages/pomo.svg',
        textvalue: 'pomodora'
    },
    {
        imgurl: './svgimages/profileuser.svg',
        textvalue: 'profile user'
    }
]


let cardsrow = document.querySelector('.cards-row')



colcards.forEach(function (val, index) {
    let container = document.createElement('div');
    container.className = 'container';
    container.setAttribute('id', index)

    let card = document.createElement('div');
    card.className = 'card';

    let cardImg = document.createElement('div');
    cardImg.className = 'card-img';

    let img = document.createElement('img');
    img.src = val.imgurl;
    img.alt = '';

    let cardLabel = document.createElement('div');
    cardLabel.className = 'card-label';
    cardLabel.textContent = val.textvalue;

    cardImg.appendChild(img);
    card.appendChild(cardImg);
    card.appendChild(cardLabel);
    container.appendChild(card);

    cardsrow.appendChild(container)
})


let todoinput = document.querySelector('#to-do-input');
let markingcheckbox = document.querySelector('#marking-checkbox');
let addinglistbutton = document.querySelector('#adding-list-button');
let todobody = document.querySelector('.to-do-body');

/* ── Helpers ── */

function saveTodos() {
    let items = [];
    document.querySelectorAll('.to-do-content').forEach(el => {
        items.push({
            text: el.querySelector('.to-do-left h2').textContent,
            important: el.querySelector('.to-do-left h5').style.display !== 'none'
        });
    });
    localStorage.setItem('todos', JSON.stringify(items));
}

function createTodoElement(text, important) {
    let toDoContent = document.createElement('div');
    toDoContent.className = 'to-do-content';

    // Left side
    let toDoLeft = document.createElement('div');
    toDoLeft.className = 'to-do-left';

    let h2 = document.createElement('h2');
    h2.textContent = text;

    let h5 = document.createElement('h5');
    h5.textContent = 'imp';
    h5.style.display = important ? 'block' : 'none';

    toDoLeft.appendChild(h2);
    toDoLeft.appendChild(h5);

    // Right side
    let toDoRight = document.createElement('div');
    toDoRight.className = 'to-do-right';

    let rewriteBtn = document.createElement('button');
    rewriteBtn.id = 'rewrite-to-do';
    let pencilIcon = document.createElement('i');
    pencilIcon.className = 'ri-pencil-line';
    rewriteBtn.appendChild(pencilIcon);

    let saveBtn = document.createElement('button');
    saveBtn.id = 'rewrite-save';
    let checkIcon = document.createElement('i');
    checkIcon.className = 'ri-check-fill';
    saveBtn.appendChild(checkIcon);

    toDoRight.appendChild(rewriteBtn);
    toDoRight.appendChild(saveBtn);

    toDoContent.appendChild(toDoLeft);
    toDoContent.appendChild(toDoRight);

    // ── Pencil: switch h2 → input for editing ──
    rewriteBtn.addEventListener('click', function () {
        let currentText = h2.textContent;

        // Replace h2 with input
        let editInput = document.createElement('input');
        editInput.type = 'text';
        editInput.className = 'edit-input';
        editInput.value = currentText;

        toDoLeft.replaceChild(editInput, h2);
        editInput.focus();

        // Save on Enter key too
        editInput.addEventListener('keyup', function (e) {
            if (e.key === 'Enter') finishEdit();
        });

        function finishEdit() {
            let newText = editInput.value.trim();
            if (newText !== '') h2.textContent = newText;
            toDoLeft.replaceChild(h2, editInput);
            saveTodos();
        }

        toDoContent._finishEdit = finishEdit;
    });

    saveBtn.addEventListener('click', function () {
        if (toDoContent._finishEdit) {
            toDoContent._finishEdit();
            toDoContent._finishEdit = null;
            return;
        }
        todobody.removeChild(toDoContent);
        saveTodos();
    });

    return toDoContent;
}

function addTodo() {
    let text = todoinput.value.trim();
    if (!text) return;

    let isImportant = markingcheckbox.checked;
    let el = createTodoElement(text, isImportant);
    todobody.appendChild(el);

    saveTodos();

    todoinput.value = '';
    markingcheckbox.checked = false;
}

// Load saved todos on page load
(function loadTodos() {
    let saved = JSON.parse(localStorage.getItem('todos') || '[]');
    saved.forEach(item => {
        todobody.appendChild(createTodoElement(item.text, item.important));
    });
})();

// Event listeners
todoinput.addEventListener('keyup', function (e) {
    if (e.key === 'Enter') addTodo();
});

addinglistbutton.addEventListener('click', addTodo);


// ─────────────────────────────────────────────
//  DAILY PLANNER  –  with localStorage persistence
// ─────────────────────────────────────────────

let dailyplanneritems = document.querySelector('.daily-planner-items');
let plannerData = JSON.parse(localStorage.getItem('planner') || '{}');

for (let i = 0; i < 18; i++) {
    let item = document.createElement('div');
    item.className = 'item';

    let h3 = document.createElement('h3');
    let startHour = i + 6;
    let endHour = i + 7;
    h3.textContent = `${startHour}:00 – ${endHour}:00`;

    let input = document.createElement('input');
    input.type = 'text';
    input.placeholder = '—';

    let key = `slot_${i}`;

    if (plannerData[key]) {
        input.value = plannerData[key];
    }

    input.addEventListener('input', function () {
        plannerData[key] = input.value;
        localStorage.setItem('planner', JSON.stringify(plannerData));
    });

    item.appendChild(h3);
    item.appendChild(input);
    dailyplanneritems.appendChild(item);
}


let colquotes = [
    { quote: "The secret of getting ahead is getting started.", author: "Mark Twain" },
    { quote: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
    { quote: "It always seems impossible until it's done.", author: "Nelson Mandela" },
    { quote: "You miss 100% of the shots you don't take.", author: "Wayne Gretzky" },
    { quote: "Hard work beats talent when talent doesn't work hard.", author: "Tim Notke" },
    { quote: "Don't count the days, make the days count.", author: "Muhammad Ali" },
    { quote: "Success is not how high you have climbed, but how you make a positive difference to the world.", author: "Roy T. Bennett" },
    { quote: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
    { quote: "In the middle of every difficulty lies opportunity.", author: "Albert Einstein" },
    { quote: "Dream big and dare to fail.", author: "Norman Vaughan" }
];

let randommotivation = colquotes[Math.floor(Math.random() * colquotes.length)];

document.querySelector('.motivation-text span').textContent = randommotivation.quote;
document.querySelector('.author-name').textContent = '— ' + randommotivation.author;



let seconds = 25 * 60;
let isWork = true;
let interval = null;

function updateDisplay() {
    let m = Math.floor(seconds / 60);
    let s = seconds % 60;
    document.getElementById("timer").textContent =
        String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
}

function start() {
    if (interval) return; // already running

    interval = setInterval(function () {
        seconds--;
        updateDisplay();

        if (seconds <= 0) {
            clearInterval(interval);
            interval = null;

            if (isWork) {
                // work khatam, ab break
                isWork = false;
                seconds = 5 * 60;
                document.getElementById("session").textContent = "break session";
                updateDisplay();
            } else {
                // break bhi khatam
                document.getElementById("session").textContent = "done!";
            }
        }

    }, 1000);
}

function pause() {
    clearInterval(interval);
    interval = null;
}

function reset() {
    clearInterval(interval);
    interval = null;
    isWork = true;
    seconds = 25 * 60;
    document.getElementById("session").textContent = "work session";
    updateDisplay();
}


document.querySelector('#start').addEventListener('click', function () {
    start()
})

document.querySelector('#pause').addEventListener('click', function () {
    pause()
})

document.querySelector('#reset').addEventListener('click', function () {
    reset()
})




let usercardsgenerateform = document.querySelector('#usercards-generate-form')
let cardsgrid = document.querySelector('.cards-grid')
let searchusersinput = document.querySelector('#search-users-input')

let profileuserimage = document.querySelector('#profile-user-image')
let profileusername = document.querySelector('#profile-username')
let profileuserrole = document.querySelector('#profile-userrole')
let profileskillone = document.querySelector('#profile-skill-one')
let profileskilltwo = document.querySelector('#profile-skill-two')
let profileskillthree = document.querySelector('#profile-skill-three')
let profileskillfour = document.querySelector('#profile-skill-four')
let profileskillfive = document.querySelector('#profile-skill-five')
let profileskillsix = document.querySelector('#profile-skill-six')
let profileskillseven = document.querySelector('#profile-skill-seven')
let profileskilleight = document.querySelector('#profile-skill-eight')
let profileuserdesc = document.querySelector('#profile-userdesc')

// ── LocalStorage se data lo, agar kuch nahi hai toh empty array ──
let colusercards = JSON.parse(localStorage.getItem('colusercards')) || []


// ── Card banane ka function (ek jagah, baar baar repeat nahi) ──
function createCard(val, index) {
    let userCard = document.createElement('div');
    userCard.classList.add('user-card');

    // Card Avatar
    let cardAvatar = document.createElement('div');
    cardAvatar.classList.add('card-avatar');

    let avatarCircle = document.createElement('div');
    avatarCircle.classList.add('avatar-circle');

    let avatarImg = document.createElement('img');
    avatarImg.src = val.userimage;
    avatarImg.alt = '';

    avatarCircle.appendChild(avatarImg);

    let roleBadge = document.createElement('span');
    roleBadge.classList.add('role-badge');
    roleBadge.textContent = val.userole;

    cardAvatar.appendChild(avatarCircle);
    cardAvatar.appendChild(roleBadge);

    // Card Body
    let cardBody = document.createElement('div');
    cardBody.classList.add('card-body');

    let cardName = document.createElement('div');
    cardName.classList.add('card-name');
    cardName.textContent = val.username;

    let cardDesc = document.createElement('div');
    cardDesc.classList.add('card-desc');
    cardDesc.textContent = val.userdesc;

    let divider = document.createElement('div');
    divider.classList.add('divider');

    let skillsLabel = document.createElement('div');
    skillsLabel.classList.add('skills-label');
    skillsLabel.textContent = 'Skills';

    let skillsWrap = document.createElement('div');
    skillsWrap.classList.add('skills-wrap');

    val.allskills.forEach(skill => {
        let skillTag = document.createElement('span');
        skillTag.classList.add('skill-tag');
        skillTag.textContent = skill;
        skillsWrap.appendChild(skillTag);
    });

    cardBody.appendChild(cardName);
    cardBody.appendChild(cardDesc);
    cardBody.appendChild(divider);
    cardBody.appendChild(skillsLabel);
    cardBody.appendChild(skillsWrap);

    // Button — click pe card delete ho
    let cardBtn = document.createElement('button');
    cardBtn.classList.add('card-btn');
    cardBtn.textContent = 'View Profile';

    cardBtn.addEventListener('click', function () {
        colusercards.splice(index, 1)
        localStorage.setItem('colusercards', JSON.stringify(colusercards))
        renderAllCards()
    })

    // Final assembly
    userCard.appendChild(cardAvatar);
    userCard.appendChild(cardBody);
    userCard.appendChild(cardBtn);

    return userCard
}


// ── Sare cards render karne ka function ──
function renderAllCards() {
    cardsgrid.innerHTML = ''
    colusercards.forEach(function (val, index) {
        cardsgrid.appendChild(createCard(val, index))
    })
}

// ── Page load pe jo bhi localStorage mein hai vo dikha do ──
renderAllCards()


// ── Form submit ──
usercardsgenerateform.addEventListener('submit', function (dets) {
    dets.preventDefault();

    let username = profileusername.value
    let userimage = profileuserimage.value
    let userole = profileuserrole.value
    let skillone = profileskillone.value
    let skilltwo = profileskilltwo.value
    let skillthree = profileskillthree.value
    let skillfour = profileskillfour.value
    let skillfive = profileskillfive.value
    let skillsix = profileskillsix.value
    let skillseven = profileskillseven.value
    let skilleight = profileskilleight.value
    let userdesc = profileuserdesc.value

    colusercards.push({ userimage, username, userole, allskills: [skillone, skilltwo, skillthree, skillfour, skillfive, skillsix, skillseven, skilleight], userdesc })

    // ── LocalStorage update karo ──
    localStorage.setItem('colusercards', JSON.stringify(colusercards))

    usercardsgenerateform.reset()
    renderAllCards()

    console.log(colusercards)
})


// ── Search ──
searchusersinput.addEventListener('input', function () {
    cardsgrid.innerHTML = ''

    let searchValue = searchusersinput.value.trim()

    // ── Input khali ho toh sare cards wapas dikha do ──
    if (searchValue === '') {
        renderAllCards()
        return
    }

    // ── includes use kiya taaki partial search bhi kaam kare ──
    let returnval = colusercards.filter(function (val) {
        return val.username.toLowerCase().includes(searchValue.toLowerCase())
    })

    returnval.forEach(function (val, index) {
        cardsgrid.appendChild(createCard(val, index))
    })
})


let searchaddtheme = document.querySelector('.search-add-theme')
let mainusercards = document.querySelector('.main-usercards')
let openform = document.querySelector('#open-form')
let makingcardsform = document.querySelector('.making-cards-form')
let positionbutton = document.querySelector('#position-button')

openform.addEventListener('click', function () {
    searchaddtheme.classList.add('comman')
    mainusercards.classList.add('comman')
    makingcardsform.classList.remove('comman')
})

positionbutton.addEventListener('click', function () {
    searchaddtheme.classList.remove('comman')
    mainusercards.classList.remove('comman')
    makingcardsform.classList.add('comman')
})




let parenthead = document.querySelector('.parent-head')
let parentwhetherdatetime = document.querySelector('.parent-whether-date-time')
let showingcardsparentelement = document.querySelector('.showing-cards-parent-element')
let hiddenpagesparentelement = document.querySelector('.hidden-pages-parent-element')
let closebutton = document.querySelectorAll('.close')

cardsrow.addEventListener('click', function (dets) {

    parenthead.classList.add('comman')
    parentwhetherdatetime.classList.add('comman')
    showingcardsparentelement.classList.add('comman')

    let elementid = dets.target.closest('.container').id

    let mainelementid = hiddenpagesparentelement.querySelector(`#main-element-${elementid}`)

    mainelementid.classList.remove('comman')

})


closebutton.forEach(function (val) {
    val.addEventListener('click', function () {
        parenthead.classList.remove('comman')
        parentwhetherdatetime.classList.remove('comman')
        showingcardsparentelement.classList.remove('comman')

        val.classList.add('comman')

        location.reload()
    })
})



