const skinsData = {
    'AWP_Chrome': { name: 'AWP | Chrome Cannon', rarity: 'Covert', img: 'images/awp_chromecannon.png', bonus: 50 },
    'AK47_Inh': { name: 'AK-47 | Inheritance', rarity: 'Classified', img: 'images/ak47_inheritance.png', bonus: 30 },
    'Knife_Nomad': { name: 'Nomad Knife | Fade', rarity: 'RareSpecialItem', img: 'images/knife_nomad.png', bonus: 150 },
    'M4A4_Tem': { name: 'M4A4 | Temukau', rarity: 'Covert', img: 'images/m4a4_temukau.png', bonus: 45 },
    'AK47_Head': { name: 'AK-47 | Head Shot', rarity: 'Classified', img: 'images/ak47_headshot.png', bonus: 35 },
    'Knife_Fly': { name: 'Butterfly Knife', rarity: 'RareSpecialItem', img: 'images/knife_fly.png', bonus: 200 },
    'AK47_Night': { name: 'AK-47 | Nightwish', rarity: 'Covert', img: 'images/ak47_nightwish.png', bonus: 40 },
    'MP9_Star': { name: 'MP9 | Starlight Protector', rarity: 'Classified', img: 'images/mp9_starlight.png', bonus: 20 },
    'Gloves_Vice': { name: 'Sport Gloves | Vice', rarity: 'RareSpecialItem', img: 'images/gloves_vice.png', bonus: 250 },
    'Desert_Print': { name: 'Desert Eagle | Printstream', rarity: 'Covert', img: 'images/desert_printstream.png', bonus: 40 },
    'AK47_Legion': { name: 'AK-47 | Legion of Anubis', rarity: 'Covert', img: 'images/ak47_legion.png', bonus: 35 },
    'Knife_Kara': { name: 'Karambit | Doppler', rarity: 'RareSpecialItem', img: 'images/knife_kara.png', bonus: 300 },
    'USP_Ticket': { name: 'USP-S | Ticket to Hell', rarity: 'MilSpec', img: 'images/usp_ticket.png', bonus: 5 },
    'Glock_Vogue': { name: 'Glock-18 | Vogue', rarity: 'Restricted', img: 'images/glock_vogue.png', bonus: 10 },
    'Glock_Weasel': { name: 'Glock-18 | Weasel', rarity: 'MilSpec', img: 'images/glock18_weasel.png', bonus: 5 }
};

const casesData = {
    'kilowatt': { name: 'Kilowatt Case', price: 100, img: 'images/kilowatt_case.png', items: [
        { skin: skinsData['Glock_Weasel'], chance: 0.7 },
        { skin: skinsData['AK47_Inh'], chance: 0.25 },
        { skin: skinsData['AWP_Chrome'], chance: 0.04 },
        { skin: skinsData['Knife_Nomad'], chance: 0.01 }
    ]},
    'revolution': { name: 'Revolution Case', price: 150, img: 'images/revolution_case.png', items: [
        { skin: skinsData['USP_Ticket'], chance: 0.7 },
        { skin: skinsData['AK47_Head'], chance: 0.25 },
        { skin: skinsData['M4A4_Tem'], chance: 0.04 },
        { skin: skinsData['Knife_Fly'], chance: 0.01 }
    ]},
    'dreams': { name: 'Dreams & Nightmares', price: 200, img: 'images/dreams_case.png', items: [
        { skin: skinsData['Glock_Vogue'], chance: 0.7 },
        { skin: skinsData['MP9_Star'], chance: 0.25 },
        { skin: skinsData['AK47_Night'], chance: 0.04 },
        { skin: skinsData['Gloves_Vice'], chance: 0.01 }
    ]},
    'fracture': { name: 'Fracture Case', price: 250, img: 'images/fracture_case.png', items: [
        { skin: skinsData['AK47_Legion'], chance: 0.6 },
        { skin: skinsData['Desert_Print'], chance: 0.35 },
        { skin: skinsData['Knife_Kara'], chance: 0.05 }
    ]}
};

let coins = 0;
let invSkins = [];
let invCases = [];
let equipped = null;

const sStart = document.getElementById('spin-start-sound');
const sLoop = document.getElementById('spin-loop-sound');
const sStop = document.getElementById('spin-stop-sound');
const sClick = document.getElementById('click-sound');

function saveData() {
    localStorage.setItem('cs_sim_coins', coins);
    localStorage.setItem('cs_sim_skins', JSON.stringify(invSkins));
    localStorage.setItem('cs_sim_cases', JSON.stringify(invCases));
    localStorage.setItem('cs_sim_eq', equipped ? equipped.name : null);
}

function loadData() {
    coins = parseFloat(localStorage.getItem('cs_sim_coins')) || 0;
    invSkins = JSON.parse(localStorage.getItem('cs_sim_skins')) || [];
    invCases = JSON.parse(localStorage.getItem('cs_sim_cases')) || [];
    const eqName = localStorage.getItem('cs_sim_eq');
    if (eqName) equipped = Object.values(skinsData).find(s => s.name === eqName);
    updateInventoryUI();
    renderShop();
}

function updateCoins() {
    document.getElementById('coins').innerText = `Монеты: ${Math.floor(coins)}`;
    saveData();
}

function showTab(id) {
    document.querySelectorAll('.tab').forEach(t => t.classList.add('hidden'));
    document.getElementById(id).classList.remove('hidden');
}

function tap() {
    coins += (10 + (equipped ? equipped.bonus : 0));
    updateCoins();
    if (sClick) { sClick.currentTime = 0; sClick.play(); }
}

function renderShop() {
    const shop = document.getElementById('cases-shop');
    shop.innerHTML = '';
    for(let key in casesData) {
        const c = casesData[key];
        shop.innerHTML += `
            <div class="inventory-item">
                <img src="${c.img}">
                <div class="item-name">${c.name}</div>
                <button class="action-btn" onclick="buyCase('${key}')">КУПИТЬ (${c.price})</button>
            </div>`;
    }
}

function buyCase(key) {
    if (coins < casesData[key].price) return alert("Мало монет!");
    coins -= casesData[key].price;
    invCases.push({...casesData[key], key});
    updateCoins();
    updateInventoryUI();
}

function openCaseFromInv(idx) {
    const caseData = invCases[idx];
    const modal = document.getElementById('openingModal');
    const container = document.getElementById('items-container');
    const spinTime = 5;

    // Сброс аудио
    [sStart, sLoop, sStop].forEach(s => { if(s){ s.pause(); s.currentTime = 0; s.loop = false;} });

    container.style.transition = 'none';
    container.style.transform = 'translateX(0)';
    container.innerHTML = '';
    
    const winIdx = 45; 
    let tape = [];

    for(let i=0; i<60; i++) {
        const rnd = Math.random();
        let cumulative = 0;
        let selected = caseData.items[0].skin;
        for(let item of caseData.items) {
            cumulative += item.chance;
            if(rnd <= cumulative) { selected = item.skin; break; }
        }
        tape.push(selected);
    }
    const winner = tape[winIdx];

    tape.forEach(s => {
        const d = document.createElement('div');
        d.className = `item rarity-${s.rarity}`;
        d.innerHTML = `<img src="${s.img}"><div class="item-name">${s.name}</div>`;
        container.appendChild(d);
    });

    modal.style.display = 'flex';

    setTimeout(() => {
        const itemW = 140; 
        const wrapW = document.querySelector('.roller-wrapper').offsetWidth;
        const randomOffset = Math.floor(Math.random() * 80) - 40;
        const move = (winIdx * itemW) - (wrapW / 2) + (itemW / 2) + randomOffset;
        
        container.style.transition = `transform ${spinTime}s cubic-bezier(0.1, 0, 0.05, 1)`;
        container.style.transform = `translateX(-${move}px)`;
        
        if (sStart) sStart.play();
        setTimeout(() => { if(sLoop) { sLoop.loop = true; sLoop.play(); } }, 400);
    }, 100);

    invCases.splice(idx, 1);
    
    setTimeout(() => {
        if(sLoop) { sLoop.pause(); sLoop.currentTime = 0; }
        if(sStop) sStop.play();
        showWinPopup(winner);
    }, (spinTime * 1000));
}

function showWinPopup(skin) {
    invSkins.push(skin);
    updateInventoryUI();
    const div = document.createElement('div');
    div.style = "position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.98); z-index:2000; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center;";
    div.innerHTML = `
        <h1 style="color:gold; font-size: 2em;">ВЫПАЛО!</h1>
        <div class="rarity-${skin.rarity}" style="border:4px solid; padding:20px; border-radius:15px; background:#111;">
            <img src="${skin.img}" style="width:200px">
            <h2>${skin.name}</h2>
        </div>
        <button class="action-btn" onclick="this.parentElement.remove(); document.getElementById('openingModal').style.display='none';" style="width:200px; margin-top:20px; height:50px;">ЗАБРАТЬ</button>
    `;
    document.body.appendChild(div);
}

function updateInventoryUI() {
    const cL = document.getElementById('inventory-list-cases');
    if(cL) {
        cL.innerHTML = '';
        invCases.forEach((c, i) => {
            cL.innerHTML += `<div class="inventory-item"><img src="${c.img}"><div class="item-name">${c.name}</div><button class="action-btn" onclick="openCaseFromInv(${i})">ОТКРЫТЬ</button></div>`;
        });
    }

    const sL = document.getElementById('inventory-list-skins');
    if(sL) {
        sL.innerHTML = '';
        invSkins.forEach((s, i) => {
            const isEq = equipped && equipped.name === s.name;
            sL.innerHTML += `
                <div class="inventory-item rarity-${s.rarity}">
                    <img src="${s.img}">
                    <div class="item-name">${s.name}</div>
                    <button class="action-btn" style="background:${isEq?'#28a745':''}" onclick="equipSkin(${i})">${isEq?'АКТИВЕН':'НАДЕТЬ'}</button>
                </div>`;
        });
    }
    const eqDisp = document.getElementById('equipped-item');
    if(eqDisp) eqDisp.innerText = equipped ? equipped.name : "Нет";
    updateCoins();
}

function equipSkin(idx) {
    equipped = invSkins[idx];
    updateInventoryUI();
}

loadData();
