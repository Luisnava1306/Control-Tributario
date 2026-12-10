const FIREBASE_URL = "https://control-tributario-e5840-default-rtdb.firebaseio.com";
const FIREBASE_API_KEY = "AIzaSyACV_4Su5ywqi6B6_LRa7nHPMnpXGFOUNs";
const FIREBASE_AUTH_DOMAIN = "control-tributario-e5840.firebaseapp.com";
const DEFAULT_USERNAME_DOMAIN = "control-tributario-e5840.firebaseapp.com";
const COMPANY_LOGO_DATA_URL = "";

const TAXPAYER_SPNE = "SPNE - Sujeto Pasivo No Especial";
const TAXPAYER_SPE = "SPE - Sujeto Pasivo Especial";

const REMINDER_DAYS_AHEAD = 3;
const RPVH_BUSINESS_DAYS = 5;
const RPVH_ALERT_DAYS_BEFORE_DUE = 2;
const ALLOWED_REMINDER_WEEKDAYS = new Set([1, 3, 5]); // Lunes, Miércoles y Viernes

const LETTER_WIDTH = 1275;
const LETTER_HEIGHT = 1650;

const ORDERED_MONTHS = [
    "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
    "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
];

const MONTH_NAMES_ES = {
    "01": "Enero", "02": "Febrero", "03": "Marzo", "04": "Abril",
    "05": "Mayo", "06": "Junio", "07": "Julio", "08": "Agosto",
    "09": "Septiembre", "10": "Octubre", "11": "Noviembre", "12": "Diciembre"
};

const seniatSpeTaxes = [
    "IVA - Impuesto al Valor Agregado",
    "RIVA - Retenciones de IVA",
    "Anticipo ISLR (quincenal)",
    "IGTF - Impuesto a las Grandes Transacciones Financieras",
    "Contribución a las Pensiones"
];

const seniatSpneTaxes = [
    "IVA - Impuesto al Valor Agregado",
    "RISLR - Retenciones de ISLR",
    "Contribución a las Pensiones"
];

const parafiscalesPriority = [
    "SSO / IVSS - Seguro Social Obligatorio",
    "RPVH - Régimen Prestacional de Vivienda y Hábitat",
    "INCES - Instituto Nacional de Capacitación y Educación Socialista"
];

const parafiscalesAlphabetical = [
    "CLAD - Contribución Ley Anti Drogas",
    "FONACIT - Fondo Nacional de Ciencia, Tecnología e Innovación"
].sort((a, b) => a.localeCompare(b, 'es'));

const taxCatalog = {
    "ISLR (Anual)": [
        "ISLR - Declaración Definitiva Anual",
        "ISLR - Estimación de Rentas (Anual)",
        "ISLR - Porción / Cuota Anual"
    ],
    "Impuestos Municipales": [
        "ISAE - Impuesto Sobre Actividad Económica",
        "Publicidad y Propaganda",
        "Servicio de Aseo",
        "Servicio de Gas",
        "Tasa por Renovación de Licencia"
    ],
    "Parafiscales": [
        ...parafiscalesPriority,
        ...parafiscalesAlphabetical
    ]
};

const taxCalendars = {
    year: 2026,
    SPE: {
        taxes: [
            "IVA - Impuesto al Valor Agregado",
            "RIVA - Retenciones de IVA",
            "Anticipo ISLR (quincenal)",
            "IGTF - Impuesto a las Grandes Transacciones Financieras"
        ],
        months: {
            "11": {
                q1: {
                    "0": "2026-11-27", "1": "2026-11-26", "2": "2026-11-17", "3": "2026-11-23", "4": "2026-11-20",
                    "5": "2026-11-18", "6": "2026-11-25", "7": "2026-11-19", "8": "2026-11-24", "9": "2026-11-30"
                },
                q2: {
                    "0": "2026-12-03", "1": "2026-12-15", "2": "2026-12-04", "3": "2026-12-11", "4": "2026-12-07",
                    "5": "2026-12-10", "6": "2026-12-08", "7": "2026-12-02", "8": "2026-12-09", "9": "2026-12-14"
                }
            },
            "12": {
                q1: {
                    "0": "2026-12-16", "1": "2026-12-29", "2": "2026-12-21", "3": "2026-12-28", "4": "2026-12-22",
                    "5": "2026-12-17", "6": "2026-12-18", "7": "2026-12-18", "8": "2026-12-30", "9": "2026-12-23"
                },
                q2: {
                    "0": "", "1": "", "2": "", "3": "", "4": "",
                    "5": "", "6": "", "7": "", "8": "", "9": ""
                }
            }
        }
    },
    DPP: {
        tax: "Contribución a las Pensiones",
        months: {
            "11": {
                "0": "2026-12-16", "1": "2026-12-29", "2": "2026-12-21", "3": "2026-12-28", "4": "2026-12-22",
                "5": "2026-12-17", "6": "2026-12-15", "7": "2026-12-18", "8": "2026-12-30", "9": "2026-12-23"
            },
            "12": {
                "0": "", "1": "", "2": "", "3": "", "4": "",
                "5": "", "6": "", "7": "", "8": "", "9": ""
            }
        }
    },
    RISLR: {
        speOnly: true,
        tax: "RISLR - Retenciones de ISLR",
        months: {
            "11": {
                "0": "2026-12-09", "1": "2026-12-05", "2": "2026-12-09", "3": "2026-12-09", "4": "2026-12-05",
                "5": "2026-12-10", "6": "2026-12-11", "7": "2026-12-11", "8": "2026-12-09", "9": "2026-12-10"
            },
            "12": {
                "0": "2026-12-09", "1": "2026-12-07", "2": "2026-12-04", "3": "2026-12-04", "4": "2026-12-07",
                "5": "2026-12-10", "6": "2026-12-08", "7": "2026-12-08", "8": "2026-12-09", "9": "2026-12-10"
            }
        }
    }
};

let groups = JSON.parse(localStorage.getItem('lc_groups_native')) || [];
let clients = JSON.parse(localStorage.getItem('lc_clients_native')) || [];
let obligations = JSON.parse(localStorage.getItem('lc_obligations_native')) || [];
let isInitialCloudLoaded = false;
const dataListeners = [];

let authSession = {
    uid: null,
    email: '',
    username: '',
    idToken: '',
    refreshToken: '',
    expiresAt: 0
};

let currentUserProfile = {
    uid: null,
    email: '',
    username: '',
    role: 'admin',
    groupName: '',
    requestedCompany: '',
    allowedClientIds: [],
    allowedRifs: [],
    selectedClientFilter: 'ALL'
};

function onDataUpdated(fn) {
    if (typeof fn === 'function') dataListeners.push(fn);
}

function notifyDataUpdated() {
    dataListeners.forEach(fn => {
        try { fn(); } catch (err) { console.error(err); }
    });
}

function getBrandLogoSvgHtml() {
    return `
        <svg viewBox="0 0 212 88" class="h-10 w-auto block select-none text-slate-950" role="img" aria-label="Legal & Contable.">
            <text x="12" y="45" fill="currentColor" font-family="Georgia, 'Times New Roman', serif" font-size="44" font-weight="400">L</text>
            <text x="6" y="79" fill="currentColor" font-family="Georgia, 'Times New Roman', serif" font-size="33" font-weight="400">&amp;</text>
            <text x="36" y="79" fill="currentColor" font-family="Georgia, 'Times New Roman', serif" font-size="54" font-weight="400">C</text>
            <line x1="92" y1="6" x2="92" y2="82" stroke="currentColor" stroke-width="2.4" />
            <text x="103" y="38" fill="currentColor" font-family="Georgia, 'Times New Roman', serif" font-size="27" font-weight="400">Legal &amp;</text>
            <text x="103" y="71" fill="currentColor" font-family="Georgia, 'Times New Roman', serif" font-size="27" font-weight="400">Contable.</text>
        </svg>
    `;
}

function mountBrandLogos() {
    document.querySelectorAll('.brand-logo-slot').forEach(slot => {
        if (COMPANY_LOGO_DATA_URL) {
            slot.innerHTML = `<img src="${COMPANY_LOGO_DATA_URL}" alt="Legal & Contable." class="h-10 w-auto object-contain block" />`;
        } else {
            slot.innerHTML = getBrandLogoSvgHtml();
        }
    });
}

function escapeHtmlText(str) {
    return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function normalizeSearchText(str) {
    return (str || '')
        .toString()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9&]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

function normalizeRifKey(rif) {
    return String(rif || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
}

function normalizeUsernameKey(val) {
    return String(val || '')
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9._-]/g, '');
}

function isClientRole() {
    return currentUserProfile.role === 'client';
}

function isPendingRole() {
    return currentUserProfile.role === 'pending';
}

function isStaffRole() {
    return currentUserProfile.role === 'admin' || currentUserProfile.role === 'staff';
}

function getAllowedClientsList() {
    if (!isClientRole()) return Array.isArray(clients) ? clients : [];
    const allowedIds = new Set((currentUserProfile?.allowedClientIds || []).map(String));
    const allowedRifs = new Set((currentUserProfile?.allowedRifs || []).map(normalizeRifKey).filter(Boolean));
    const groupTarget = currentUserProfile?.groupName ? normalizeSearchText(currentUserProfile.groupName) : '';

    return (Array.isArray(clients) ? clients : []).filter(c => {
        const matchId = allowedIds.has(String(c.id));
        const matchRif = allowedRifs.has(normalizeRifKey(c.rif));
        const matchGroup = groupTarget && normalizeSearchText(c.group || '') === groupTarget;
        return matchId || matchRif || matchGroup;
    });
}

function getActiveFilteredClients() {
    const allowed = getAllowedClientsList();
    if (!isClientRole()) return allowed;
    const sel = currentUserProfile?.selectedClientFilter || 'ALL';
    if (!sel || sel === 'ALL') return allowed;
    return allowed.filter(c => String(c.id) === String(sel));
}

function obligationAllowedForCurrentUser(ob) {
    if (!isClientRole()) return true;
    const activeClients = getActiveFilteredClients();
    return activeClients.some(c => obligationMatchesClient(ob, c));
}

function normalizeTaxpayerType(val) {
    if (!val) return TAXPAYER_SPNE;
    const upper = String(val).toUpperCase();
    if (upper.startsWith("SPE") || (upper.includes("ESPECIAL") && !upper.includes("NO ESPECIAL"))) {
        return TAXPAYER_SPE;
    }
    return TAXPAYER_SPNE;
}

function getRifTerminalDigit(rif) {
    if (!rif) return null;
    const clean = String(rif).trim().toUpperCase();
    const hyphenParts = clean.split('-').filter(Boolean);
    if (hyphenParts.length >= 2) {
        const afterLastHyphenDigits = hyphenParts[hyphenParts.length - 1].replace(/\D/g, '');
        if (afterLastHyphenDigits.length > 0) {
            return afterLastHyphenDigits.charAt(afterLastHyphenDigits.length - 1);
        }
    }
    const allDigits = clean.replace(/\D/g, '');
    return allDigits.length > 0 ? allDigits.charAt(allDigits.length - 1) : null;
}

function isWithin2026(dateStr) {
    return typeof dateStr === 'string' && dateStr.startsWith('2026-');
}

function isRpvhTax(taxType) {
    return String(taxType || '').toUpperCase().includes('RPVH');
}

function isParafiscalObligation(item) {
    const cat = String(item?.category || '').toLowerCase();
    const tax = String(item?.taxType || '').toUpperCase();
    return (
        cat.includes('parafiscal') ||
        ['CLAD', 'FONACIT', 'INCES', 'RPVH', 'SSO', 'IVSS'].some(code => tax.includes(code))
    );
}

function isReminderAllowedToday(dateObj) {
    if (!dateObj || isNaN(dateObj.getTime())) return false;
    return ALLOWED_REMINDER_WEEKDAYS.has(dateObj.getDay());
}

function addBusinessDays(startDate, businessDays) {
    const cursor = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
    let added = 0;
    while (added < businessDays) {
        cursor.setDate(cursor.getDate() + 1);
        const day = cursor.getDay();
        if (day !== 0 && day !== 6) added++;
    }
    return cursor;
}

function toIsoDateLocal(dateObj) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

function getRpvhEffectiveDueDate(obligation, todayDate) {
    if (obligation.dueDate && isWithin2026(String(obligation.dueDate))) {
        return new Date(String(obligation.dueDate) + 'T00:00:00');
    }
    const baseDate = obligation.createdAt
        ? new Date(String(obligation.createdAt) + 'T00:00:00')
        : (obligation.id && Number(obligation.id) > 1000000000000
            ? new Date(Number(obligation.id))
            : todayDate);
    return isNaN(baseDate.getTime()) ? todayDate : addBusinessDays(baseDate, RPVH_BUSINESS_DAYS);
}

function formatDate(dateStr) {
    if (!dateStr) return 'N/A';
    const parts = String(dateStr).split('-');
    if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
    return dateStr;
}

function parseToNumber(str) {
    if (!str) return 0;
    let clean = str.toString().trim();
    if (clean.includes('.') && clean.includes(',')) {
        clean = clean.replace(/\./g, '').replace(',', '.');
    } else if (clean.includes(',')) {
        clean = clean.replace(',', '.');
    } else if (clean.split('.').length > 2) {
        clean = clean.replace(/\./g, (match, offset, string) => offset === string.lastIndexOf('.') ? '.' : '');
    }
    const num = parseFloat(clean);
    return isNaN(num) ? 0 : num;
}

function formatCurrency(numVal) {
    const num = typeof numVal === 'string' ? parseToNumber(numVal) : numVal;
    return num.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function cleanAndFormatAmountInput(rawVal) {
    return formatCurrency(parseToNumber(rawVal));
}

function parsePeriodParts(periodStr) {
    const raw = String(periodStr || '').trim();
    if (!raw) return { month: '', year: '' };
    const yearMatch = raw.match(/\b(19|20)\d{2}\b/);
    const year = yearMatch ? yearMatch[0] : '';
    const withoutYear = raw.replace(/\b(19|20)\d{2}\b/g, '').trim();
    const matchedMonth = ORDERED_MONTHS.find(m =>
        normalizeSearchText(withoutYear).includes(normalizeSearchText(m))
    );
    return { month: matchedMonth || withoutYear, year };
}

function getAvailableYears() {
    const yearsSet = new Set(["2024", "2025", "2026", "2027", "2028", "2029", "2030"]);
    obligations.forEach(o => {
        const parts = parsePeriodParts(o.period);
        if (parts.year) yearsSet.add(parts.year);
        if (o.dueDate && /^\d{4}-\d{2}-\d{2}$/.test(String(o.dueDate))) {
            yearsSet.add(String(o.dueDate).slice(0, 4));
        }
    });
    return Array.from(yearsSet).sort((a, b) => Number(b) - Number(a));
}

function getAvailableMonths() {
    const monthsSet = new Set(ORDERED_MONTHS);
    obligations.forEach(o => {
        const parts = parsePeriodParts(o.period);
        if (parts.month) monthsSet.add(parts.month);
    });
    return Array.from(monthsSet).sort((a, b) => {
        const idxA = ORDERED_MONTHS.indexOf(a);
        const idxB = ORDERED_MONTHS.indexOf(b);
        if (idxA !== -1 && idxB !== -1) return idxA - idxB;
        if (idxA !== -1) return -1;
        if (idxB !== -1) return 1;
        return a.localeCompare(b, 'es');
    });
}

function findClientsByQuery(query) {
    const q = normalizeSearchText(query);
    if (!q) return [];
    const tokens = q.split(' ').filter(Boolean);
    return clients.filter(c => {
        const normName = normalizeSearchText(c.name);
        const normRif = (c.rif || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        const compactQ = q.replace(/[^a-z0-9]/g, '');
        const matchesAllTokens = tokens.every(tok => normName.includes(tok));
        const matchesRawSubstring = (c.name || '').toLowerCase().includes(query.toLowerCase().trim());
        const matchesRif = compactQ.length > 0 && normRif.includes(compactQ);
        return matchesAllTokens || matchesRawSubstring || matchesRif;
    });
}

function resolveMatchingClient(rifInput, nameInput) {
    const rifClean = (rifInput || '').trim().toLowerCase().replace(/[^a-z0-9]/g, '');
    if (rifClean) {
        const byRif = clients.find(c => (c.rif || '').toLowerCase().replace(/[^a-z0-9]/g, '') === rifClean)
            || clients.find(c => (c.rif || '').toLowerCase().replace(/[^a-z0-9]/g, '').includes(rifClean));
        if (byRif) return byRif;
    }
    const matches = findClientsByQuery(nameInput);
    if (matches.length === 1) return matches[0];
    if (matches.length > 1) {
        const exactName = matches.find(c => normalizeSearchText(c.name) === normalizeSearchText(nameInput));
        return exactName || matches[0];
    }
    return null;
}

function obligationMatchesClient(ob, client) {
    if (!ob || !client) return false;
    if (ob.clientId && client.id && String(ob.clientId) === String(client.id)) return true;
    const cRif = (client.rif || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const oRif = (ob.rif || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    if (cRif && oRif && cRif === oRif) return true;
    const cName = normalizeSearchText(client.name || '');
    const oName = normalizeSearchText(ob.clientName || '');
    return Boolean(cName && oName && cName === oName);
}

function openMailtoLink(toEmail, subject, body) {
    window.location.href = `mailto:${encodeURIComponent(toEmail || '')}?subject=${encodeURIComponent(subject || '')}&body=${encodeURIComponent(body || '')}`;
}

function setSyncLabel(text) {
    document.querySelectorAll('[data-sync-label]').forEach(el => {
        el.innerHTML = text;
    });
}

function saveToLocalStorage() {
    localStorage.setItem('lc_groups_native', JSON.stringify(groups));
    localStorage.setItem('lc_clients_native', JSON.stringify(clients));
    localStorage.setItem('lc_obligations_native', JSON.stringify(obligations));
}

function buildDbUrl(pathWithJson) {
    const cleanPath = pathWithJson.startsWith('/') ? pathWithJson : `/${pathWithJson}`;
    const sep = cleanPath.includes('?') ? '&' : '?';
    const tokenPart = authSession.idToken ? `${sep}auth=${encodeURIComponent(authSession.idToken)}` : '';
    return `${FIREBASE_URL}${cleanPath}${tokenPart}`;
}

async function refreshSessionTokenIfNeeded() {
    if (!authSession.refreshToken || !FIREBASE_API_KEY) return;
    if (authSession.expiresAt && Date.now() < authSession.expiresAt - 60000) return;

    try {
        const res = await fetch(`https://securetoken.googleapis.com/v1/token?key=${encodeURIComponent(FIREBASE_API_KEY)}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(authSession.refreshToken)}`
        });
        if (!res.ok) return;
        const data = await res.json();
        if (data.id_token) {
            authSession.idToken = data.id_token;
            authSession.refreshToken = data.refresh_token || authSession.refreshToken;
            authSession.uid = data.user_id || authSession.uid;
            authSession.expiresAt = Date.now() + (Number(data.expires_in || 3600) * 1000);
            sessionStorage.setItem('lc_auth_session', JSON.stringify(authSession));
        }
    } catch (err) {
        console.warn("No se pudo refrescar el token de sesión:", err);
    }
}

async function resolveLoginIdentifierToEmail(rawIdentifier) {
    const clean = String(rawIdentifier || '').trim();
    if (!clean) return '';
    if (clean.includes('@')) return clean;

    const userKey = normalizeUsernameKey(clean);
    if (!userKey) return '';

    try {
        const mapRes = await fetch(`${FIREBASE_URL}/usernames/${encodeURIComponent(userKey)}.json`);
        if (mapRes.ok) {
            const mapped = await mapRes.json();
            if (typeof mapped === 'string' && mapped.includes('@')) {
                return mapped.trim();
            }
            if (mapped && typeof mapped === 'object' && mapped.email) {
                return String(mapped.email).trim();
            }
        }
    } catch (err) {
        // Si no existe la rama usernames, usa el dominio interno por defecto
    }

    return `${userKey}@${DEFAULT_USERNAME_DOMAIN}`;
}

async function fetchUserProfile(uid) {
    if (!uid) return null;
    await refreshSessionTokenIfNeeded();
    const res = await fetch(buildDbUrl(`/userProfiles/${encodeURIComponent(uid)}.json`));
    if (!res.ok) return null;
    return await res.json();
}

function applyUserProfile(userInfo, profileData = {}) {
    currentUserProfile = {
        uid: userInfo?.uid || null,
        email: userInfo?.email || '',
        username: profileData?.username || userInfo?.username || '',
        role: profileData?.role || 'pending',
        groupName: profileData?.groupName || '',
        requestedCompany: profileData?.requestedCompany || '',
        allowedClientIds: Array.isArray(profileData?.allowedClientIds) ? profileData.allowedClientIds.map(String) : [],
        allowedRifs: Array.isArray(profileData?.allowedRifs) ? profileData.allowedRifs.map(normalizeRifKey).filter(Boolean) : [],
        selectedClientFilter: 'ALL'
    };
}

function setAppContentHidden(hidden) {
    const gateId = 'lc-auth-gate';
    Array.from(document.body.children).forEach(el => {
        if (el.id === gateId || el.tagName === 'SCRIPT') return;
        if (hidden) {
            if (!el.dataset.prevDisplay) {
                el.dataset.prevDisplay = el.style.display || '';
            }
            el.style.display = 'none';
        } else {
            el.style.display = el.dataset.prevDisplay || '';
            delete el.dataset.prevDisplay;
        }
    });
}

function toggleAuthGateMode(mode = 'login') {
    const loginForm = document.getElementById('lc-login-form');
    const signupForm = document.getElementById('lc-signup-form');
    const tabLogin = document.getElementById('lc-tab-login');
    const tabSignup = document.getElementById('lc-tab-signup');
    const errLogin = document.getElementById('lc-login-error');
    const errSignup = document.getElementById('lc-signup-error');
    if (errLogin) errLogin.classList.add('hidden');
    if (errSignup) errSignup.classList.add('hidden');

    const isSignup = mode === 'signup';
    if (loginForm) loginForm.classList.toggle('hidden', isSignup);
    if (signupForm) signupForm.classList.toggle('hidden', !isSignup);

    if (tabLogin) {
        tabLogin.className = isSignup
            ? 'flex-1 py-1.5 text-xs font-medium rounded-lg text-slate-600 hover:text-slate-900 transition'
            : 'flex-1 py-1.5 text-xs font-semibold rounded-lg bg-white text-slate-900 shadow-2xs transition';
    }
    if (tabSignup) {
        tabSignup.className = isSignup
            ? 'flex-1 py-1.5 text-xs font-semibold rounded-lg bg-white text-slate-900 shadow-2xs transition'
            : 'flex-1 py-1.5 text-xs font-medium rounded-lg text-slate-600 hover:text-slate-900 transition';
    }
}

function showPendingApprovalScreen(profileData = {}) {
    ensureAuthGateDom();
    setAppContentHidden(true);
    const gate = document.getElementById('lc-auth-gate');
    const box = document.getElementById('lc-auth-card');
    if (!gate || !box) return;

    const userLabel = profileData?.username || authSession?.username || authSession?.email || 'usuario';
    const companyLabel = profileData?.requestedCompany || '';

    box.innerHTML = `
        <div class="flex flex-col items-center text-center space-y-2">
            <div class="brand-logo-slot mb-1"></div>
            <span class="text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200 px-3 py-1 rounded-full">
                Cuenta pendiente de aprobación
            </span>
            <h2 class="text-base font-bold text-slate-900">Solicitud registrada</h2>
            <p class="text-xs text-slate-500 leading-relaxed">
                Hola <strong class="text-slate-800">${escapeHtmlText(userLabel)}</strong>${companyLabel ? ` (${escapeHtmlText(companyLabel)})` : ''}.
                Tu cuenta fue creada correctamente, pero aún debe ser habilitada por <strong>Legal &amp; Contable.</strong> para asignar tus empresas.
            </p>
        </div>
        <div class="pt-2 space-y-2">
            <button type="button" onclick="logoutUser()" class="w-full bg-slate-900 hover:bg-slate-800 text-white font-medium py-2.5 rounded-xl text-xs transition">
                Volver al inicio de sesión
            </button>
        </div>
    `;
    gate.classList.remove('hidden');
    mountBrandLogos();
}

function renderLoginCardHtml() {
    return `
        <div class="flex flex-col items-center text-center space-y-1">
            <div class="brand-logo-slot mb-1"></div>
            <h2 class="text-base font-bold text-slate-900">Control Tributario</h2>
            <p class="text-xs text-slate-500">Legal &amp; Contable.</p>
        </div>

        <div class="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button id="lc-tab-login" type="button" onclick="toggleAuthGateMode('login')" class="flex-1 py-1.5 text-xs font-semibold rounded-lg bg-white text-slate-900 shadow-2xs transition">
                Iniciar sesión
            </button>
            <button id="lc-tab-signup" type="button" onclick="toggleAuthGateMode('signup')" class="flex-1 py-1.5 text-xs font-medium rounded-lg text-slate-600 hover:text-slate-900 transition">
                Crear cuenta
            </button>
        </div>

        <form id="lc-login-form" onsubmit="handleLoginSubmit(event)" class="space-y-3 text-sm">
            <div>
                <label for="lc-login-email" class="block text-xs font-medium text-slate-700 mb-1">Usuario o correo electrónico</label>
                <input id="lc-login-email" type="text" required autocomplete="username" placeholder="Ej: admin o correo@empresa.com" class="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-slate-900 text-xs focus:border-blue-600 focus:outline-none" />
            </div>
            <div>
                <label for="lc-login-password" class="block text-xs font-medium text-slate-700 mb-1">Contraseña</label>
                <input id="lc-login-password" type="password" required autocomplete="current-password" placeholder="••••••••" class="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-slate-900 text-xs focus:border-blue-600 focus:outline-none" />
            </div>
            <p id="lc-login-error" class="hidden text-xs text-red-600 font-medium"></p>
            <button id="lc-login-submit" type="submit" class="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-xl text-xs transition">
                Entrar al sistema
            </button>
        </form>

        <form id="lc-signup-form" onsubmit="handleSignupSubmit(event)" class="hidden space-y-2.5 text-sm">
            <div>
                <label for="lc-signup-username" class="block text-xs font-medium text-slate-700 mb-1">Nombre de usuario *</label>
                <input id="lc-signup-username" type="text" required autocomplete="username" placeholder="Ej: empresa_norte" class="w-full bg-white border border-slate-300 rounded-xl p-2 text-slate-900 text-xs focus:border-blue-600 focus:outline-none" />
            </div>
            <div>
                <label for="lc-signup-email" class="block text-xs font-medium text-slate-700 mb-1">Correo electrónico *</label>
                <input id="lc-signup-email" type="email" required autocomplete="email" placeholder="cliente@empresa.com" class="w-full bg-white border border-slate-300 rounded-xl p-2 text-slate-900 text-xs focus:border-blue-600 focus:outline-none" />
            </div>
            <div>
                <label for="lc-signup-company" class="block text-xs font-medium text-slate-700 mb-1">Empresa o RIF de referencia</label>
                <input id="lc-signup-company" type="text" placeholder="Ej: Inversiones Ejemplo C.A. / J-12345678-9" class="w-full bg-white border border-slate-300 rounded-xl p-2 text-slate-900 text-xs focus:border-blue-600 focus:outline-none" />
            </div>
            <div>
                <label for="lc-signup-password" class="block text-xs font-medium text-slate-700 mb-1">Contraseña (mín. 6 caracteres) *</label>
                <input id="lc-signup-password" type="password" required minlength="6" autocomplete="new-password" placeholder="••••••••" class="w-full bg-white border border-slate-300 rounded-xl p-2 text-slate-900 text-xs focus:border-blue-600 focus:outline-none" />
            </div>
            <p id="lc-signup-error" class="hidden text-xs text-red-600 font-medium"></p>
            <button id="lc-signup-submit" type="submit" class="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-2.5 rounded-xl text-xs transition">
                Solicitar acceso
            </button>
        </form>
    `;
}

function ensureAuthGateDom() {
    let gate = document.getElementById('lc-auth-gate');
    if (!gate) {
        gate = document.createElement('div');
        gate.id = 'lc-auth-gate';
        gate.className = 'hidden fixed inset-0 z-50 bg-slate-950 flex items-center justify-center p-4';
        gate.innerHTML = `<div id="lc-auth-card" class="w-full max-w-sm bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 space-y-4"></div>`;
        document.body.appendChild(gate);
    }
    const card = document.getElementById('lc-auth-card');
    if (card && !document.getElementById('lc-login-form')) {
        card.innerHTML = renderLoginCardHtml();
        mountBrandLogos();
    }
}

function showAuthGate(errorMsg = '') {
    ensureAuthGateDom();
    const card = document.getElementById('lc-auth-card');
    if (card && !document.getElementById('lc-login-form')) {
        card.innerHTML = renderLoginCardHtml();
    }
    toggleAuthGateMode('login');
    setAppContentHidden(true);
    const gate = document.getElementById('lc-auth-gate');
    const errEl = document.getElementById('lc-login-error');
    if (errEl) {
        errEl.textContent = errorMsg || '';
        errEl.classList.toggle('hidden', !errorMsg);
    }
    if (gate) gate.classList.remove('hidden');
    mountBrandLogos();
}

function hideAuthGate() {
    const gate = document.getElementById('lc-auth-gate');
    if (gate) gate.classList.add('hidden');
    setAppContentHidden(false);
}

async function handleSignupSubmit(e) {
    e.preventDefault();
    const userEl = document.getElementById('lc-signup-username');
    const emailEl = document.getElementById('lc-signup-email');
    const compEl = document.getElementById('lc-signup-company');
    const passEl = document.getElementById('lc-signup-password');
    const submitBtn = document.getElementById('lc-signup-submit');
    const errEl = document.getElementById('lc-signup-error');

    const usernameKey = normalizeUsernameKey(userEl?.value || '');
    const email = (emailEl?.value || '').trim();
    const requestedCompany = (compEl?.value || '').trim();
    const password = passEl?.value || '';

    try {
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Creando cuenta...';
        }
        if (errEl) errEl.classList.add('hidden');

        if (!usernameKey || usernameKey.length < 3) {
            throw new Error("El nombre de usuario debe tener al menos 3 caracteres válidos.");
        }

        const existingMapRes = await fetch(`${FIREBASE_URL}/usernames/${encodeURIComponent(usernameKey)}.json`);
        if (existingMapRes.ok) {
            const existingVal = await existingMapRes.json();
            if (existingVal) {
                throw new Error("Ese nombre de usuario ya está en uso. Prueba con otro.");
            }
        }

        const signUpRes = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${encodeURIComponent(FIREBASE_API_KEY)}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password, returnSecureToken: true })
        });
        const signUpData = await signUpRes.json();
        if (!signUpRes.ok) {
            const fbCode = signUpData?.error?.message || '';
            if (fbCode.includes('EMAIL_EXISTS')) {
                throw new Error("Ese correo electrónico ya está registrado.");
            }
            throw new Error("No se pudo crear la cuenta. Revisa los datos ingresados.");
        }

        const newUid = signUpData.localId;
        const idToken = signUpData.idToken;

        const profilePayload = {
            username: usernameKey,
            email,
            requestedCompany,
            role: 'pending',
            groupName: '',
            allowedClientIds: [],
            allowedRifs: [],
            createdAt: new Date().toISOString()
        };

        await fetch(`${FIREBASE_URL}/userProfiles/${encodeURIComponent(newUid)}.json?auth=${encodeURIComponent(idToken)}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(profilePayload)
        });

        await fetch(`${FIREBASE_URL}/usernames/${encodeURIComponent(usernameKey)}.json?auth=${encodeURIComponent(idToken)}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(email)
        });

        authSession = {
            uid: newUid,
            email,
            username: usernameKey,
            idToken,
            refreshToken: signUpData.refreshToken || '',
            expiresAt: Date.now() + (Number(signUpData.expiresIn || 3600) * 1000)
        };
        sessionStorage.setItem('lc_auth_session', JSON.stringify(authSession));
        applyUserProfile(authSession, profilePayload);
        showPendingApprovalScreen(profilePayload);
    } catch (err) {
        if (errEl) {
            errEl.textContent = err?.message || 'No se pudo completar el registro.';
            errEl.classList.remove('hidden');
        }
    } finally {
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Solicitar acceso';
        }
    }
}

async function handleLoginSubmit(e) {
    e.preventDefault();
    const userInput = document.getElementById('lc-login-email');
    const passInput = document.getElementById('lc-login-password');
    const submitBtn = document.getElementById('lc-login-submit');
    const errEl = document.getElementById('lc-login-error');

    const rawIdentifier = (userInput?.value || '').trim();
    const password = passInput?.value || '';

    try {
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Verificando...';
        }
        if (errEl) errEl.classList.add('hidden');

        const email = await resolveLoginIdentifierToEmail(rawIdentifier);
        if (!email) {
            throw new Error('Usuario inválido');
        }

        const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${encodeURIComponent(FIREBASE_API_KEY)}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password, returnSecureToken: true })
        });
        const data = await res.json();
        if (!res.ok) {
            throw new Error(data?.error?.message || 'Credenciales inválidas');
        }

        const enteredUsername = rawIdentifier.includes('@') ? '' : normalizeUsernameKey(rawIdentifier);

        authSession = {
            uid: data.localId,
            email: data.email || email,
            username: enteredUsername,
            idToken: data.idToken,
            refreshToken: data.refreshToken || '',
            expiresAt: Date.now() + (Number(data.expiresIn || 3600) * 1000)
        };
        sessionStorage.setItem('lc_auth_session', JSON.stringify(authSession));

        const profileData = await fetchUserProfile(authSession.uid);
        applyUserProfile(authSession, profileData || { role: 'pending', username: enteredUsername });

        if (isPendingRole()) {
            showPendingApprovalScreen(profileData || { username: enteredUsername });
            return;
        }

        hideAuthGate();
        await loadFromFirebase();
    } catch (err) {
        if (errEl) {
            errEl.textContent = 'Usuario o contraseña incorrectos.';
            errEl.classList.remove('hidden');
        }
    } finally {
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Entrar al sistema';
        }
    }
}

function logoutUser() {
    authSession = { uid: null, email: '', username: '', idToken: '', refreshToken: '', expiresAt: 0 };
    sessionStorage.removeItem('lc_auth_session');
    applyUserProfile(null, { role: 'pending' });
    const card = document.getElementById('lc-auth-card');
    if (card) card.innerHTML = '';
    showAuthGate();
}

async function initAuthAndData() {
    try {
        const rawSaved = sessionStorage.getItem('lc_auth_session');
        if (rawSaved) {
            const parsed = JSON.parse(rawSaved);
            if (parsed?.idToken && parsed?.uid) {
                authSession = parsed;
                await refreshSessionTokenIfNeeded();
                const profileData = await fetchUserProfile(authSession.uid);
                if (profileData) {
                    applyUserProfile(authSession, profileData);
                    if (isPendingRole()) {
                        showPendingApprovalScreen(profileData);
                        return;
                    }
                    hideAuthGate();
                    await loadFromFirebase();
                    return;
                }
            }
        }
    } catch (err) {
        console.warn("Sesión previa no válida:", err);
    }

    showAuthGate();
}

async function loadFromFirebase() {
    try {
        setSyncLabel("🔄 Cargando datos de Firebase...");
        await refreshSessionTokenIfNeeded();
        const res = await fetch(buildDbUrl('/data.json'));
        if (res.ok) {
            const remoteData = await res.json();
            if (remoteData) {
                if (Array.isArray(remoteData.groups)) groups = remoteData.groups;
                if (Array.isArray(remoteData.clients)) {
                    clients = remoteData.clients.map(c => ({
                        ...c,
                        taxpayerType: normalizeTaxpayerType(c.taxpayerType),
                        email: c.email || ''
                    }));
                }
                if (Array.isArray(remoteData.obligations)) obligations = remoteData.obligations;
            }
            isInitialCloudLoaded = true;
        }
        saveToLocalStorage();
        notifyDataUpdated();
        setSyncLabel("☁️ Sincronizado con Firebase");
    } catch (err) {
        console.warn("Modo offline o error al conectar con Firebase.", err);
        setSyncLabel("⚡ Modo Local (Offline)");
        notifyDataUpdated();
    }
}

async function saveData() {
    saveToLocalStorage();
    notifyDataUpdated();
    if (isClientRole() || isPendingRole()) {
        console.warn("Modo de solo lectura o pendiente activo.");
        return;
    }
    try {
        setSyncLabel("🔄 Sincronizando...");
        await refreshSessionTokenIfNeeded();
        if (!isInitialCloudLoaded) {
            const checkRes = await fetch(buildDbUrl('/data.json'));
            if (checkRes.ok) {
                const remote = await checkRes.json();
                if (remote) {
                    const localClientIds = new Set(clients.map(c => String(c.id)));
                    const localObIds = new Set(obligations.map(o => String(o.id)));
                    const localGroupIds = new Set(groups.map(g => String(g.id)));
                    if (Array.isArray(remote.groups)) {
                        remote.groups.forEach(rg => { if (!localGroupIds.has(String(rg.id))) groups.push(rg); });
                    }
                    if (Array.isArray(remote.clients)) {
                        remote.clients.forEach(rc => {
                            if (!localClientIds.has(String(rc.id))) {
                                clients.push({ ...rc, taxpayerType: normalizeTaxpayerType(rc.taxpayerType), email: rc.email || '' });
                            }
                        });
                    }
                    if (Array.isArray(remote.obligations)) {
                        remote.obligations.forEach(ro => { if (!localObIds.has(String(ro.id))) obligations.push(ro); });
                    }
                    saveToLocalStorage();
                    notifyDataUpdated();
                }
                isInitialCloudLoaded = true;
            }
        }
        await fetch(buildDbUrl('/data.json'), {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ groups, clients, obligations })
        });
        setSyncLabel("☁️ Sincronizado con Firebase");
    } catch (err) {
        console.error("Error al sincronizar con Firebase:", err);
        setSyncLabel("⚠️ Error de Sincronización");
    }
}

function exportBackupJson() {
    const payload = { exportedAt: new Date().toISOString(), groups, clients, obligations };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Respaldo_Control_Tributario_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
}

function importBackupJson(event) {
    if (isClientRole() || isPendingRole()) return;
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (e) => {
        try {
            const parsed = JSON.parse(e.target.result);
            if (!Array.isArray(parsed.clients) || !Array.isArray(parsed.obligations)) {
                alert("El archivo seleccionado no tiene un formato de respaldo válido.");
                return;
            }
            if (!confirm(`Se restaurarán ${parsed.clients.length} cliente(s) y ${parsed.obligations.length} obligación(es). ¿Continuar?`)) {
                return;
            }
            groups = Array.isArray(parsed.groups) ? parsed.groups : [];
            clients = parsed.clients.map(c => ({ ...c, taxpayerType: normalizeTaxpayerType(c.taxpayerType), email: c.email || '' }));
            obligations = parsed.obligations;
            isInitialCloudLoaded = true;
            await saveData();
            alert("Respaldo restaurado y sincronizado correctamente.");
        } catch (err) {
            alert("No se pudo leer el archivo JSON de respaldo.");
        } finally {
            event.target.value = '';
        }
    };
    reader.readAsText(file);
}

document.addEventListener('DOMContentLoaded', () => {
    initAuthAndData();
});
