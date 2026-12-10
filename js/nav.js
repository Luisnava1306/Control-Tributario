const NAV_ITEMS = [
    { id: 'menu', href: 'index.html', icon: '🏠', label: 'Menú Principal', clientAllowed: true },
    { id: 'registro', href: 'registro.html', icon: '📝', label: 'Registrar Obligación', clientAllowed: false },
    { id: 'grupos', href: 'grupos.html', icon: '🗂️', label: 'Verificar Grupos', clientAllowed: false },
    { id: 'clientes', href: 'clientes.html', icon: '🏢', label: 'Clientes', clientAllowed: false },
    { id: 'recibos', href: 'recibos.html', icon: '🧾', label: 'Recibos', clientAllowed: true },
    { id: 'parafiscales', href: 'parafiscales.html', icon: '🏛️', label: 'Parafiscales', clientAllowed: true },
    {
        id: 'registros',
        href: 'registros.html',
        icon: '📅',
        label: 'Consulta de Registros',
        clientAllowed: true,
        subItems: [
            { status: 'ALL', label: 'Todos (Por Pagar y Pagado)' },
            { status: 'POR_PAGAR', label: 'Por Pagar' },
            { status: 'PAGADO', label: 'Pagado' }
        ]
    },
    { id: 'alertas', href: 'alertas.html', icon: '⚠️', label: 'Alertas', clientAllowed: true }
];

let adminProfilesCache = {};

function getActiveSubdivisionStatus() {
    const el = document.getElementById('filter-period-status');
    if (el && el.value) return el.value;
    try {
        const params = new URLSearchParams(window.location.search);
        const st = (params.get('status') || '').toUpperCase();
        if (st === 'POR_PAGAR' || st === 'PAGADO') return st;
    } catch (e) {}
    return 'ALL';
}

function selectNavSubdivision(statusVal) {
    const selectEl = document.getElementById('filter-period-status');
    if (selectEl) {
        selectEl.value = statusVal;
        if (typeof handlePeriodQuery === 'function') {
            handlePeriodQuery();
        }
        renderShell({
            pageId: 'registros',
            title: 'Consulta de Registros',
            subtitle: 'Consulta por año, mes, grupo y cliente subdividida en Por Pagar y Pagado'
        });
        return;
    }
    const target = statusVal && statusVal !== 'ALL'
        ? `registros.html?status=${encodeURIComponent(statusVal)}`
        : 'registros.html';
    window.location.href = target;
}

function getScopedClientsForNav() {
    if (typeof getAllowedClientsList === 'function') {
        return getAllowedClientsList();
    }
    return Array.isArray(clients) ? clients : [];
}

function handleClientScopeChange(selectedVal) {
    if (typeof currentUserProfile === 'object' && currentUserProfile) {
        currentUserProfile.selectedClientFilter = selectedVal || 'ALL';
    }
    if (typeof notifyDataUpdated === 'function') {
        notifyDataUpdated();
    }
}

function renderClientScopeBoxHtml() {
    if (typeof isClientRole !== 'function' || !isClientRole()) return '';
    const scoped = getScopedClientsForNav();
    if (scoped.length <= 1) return '';

    const activeFilter = currentUserProfile?.selectedClientFilter || 'ALL';
    const options = [
        `<option value="ALL" ${activeFilter === 'ALL' ? 'selected' : ''}>Todas mis empresas (Grupo)</option>`,
        ...scoped.map(c =>
            `<option value="${escapeHtmlText(String(c.id))}" ${String(activeFilter) === String(c.id) ? 'selected' : ''}>${escapeHtmlText(c.name)} (${escapeHtmlText(c.rif || 'S/N')})</option>`
        )
    ].join('');

    return `
        <div class="px-3 pb-3">
            <div class="bg-white border border-slate-200 rounded-xl p-2.5 space-y-1">
                <label for="lc-client-scope-select" class="block text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    Empresa / Grupo
                </label>
                <select id="lc-client-scope-select" onchange="handleClientScopeChange(this.value)" class="w-full bg-slate-50 border border-slate-300 rounded-lg px-2 py-1.5 text-xs font-medium text-slate-800 focus:border-blue-600 focus:outline-none">
                    ${options}
                </select>
            </div>
        </div>
    `;
}

function ensureUserAccessModalDom() {
    if (document.getElementById('lc-user-access-modal')) return;
    const modal = document.createElement('div');
    modal.id = 'lc-user-access-modal';
    modal.className = 'hidden fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4';
    modal.innerHTML = `
        <div class="w-full max-w-2xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
            <div class="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-2">
                <div>
                    <h3 class="text-sm font-bold text-slate-900">Gestión de Usuarios y Accesos</h3>
                    <p class="text-[11px] text-slate-500">Aprueba cuentas nuevas y asigna el grupo o las empresas visibles para cada cliente.</p>
                </div>
                <button type="button" onclick="closeUserAccessModal()" class="text-slate-500 hover:text-slate-800 text-sm font-semibold px-2 py-1 rounded-lg">✕</button>
            </div>
            <div id="lc-user-access-body" class="p-5 overflow-y-auto space-y-4 text-xs">
                <p class="text-slate-500">Cargando usuarios...</p>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

function closeUserAccessModal() {
    const modal = document.getElementById('lc-user-access-modal');
    if (modal) modal.classList.add('hidden');
}

async function openUserAccessModal() {
    if (currentUserProfile?.role !== 'admin') return;
    ensureUserAccessModalDom();
    const modal = document.getElementById('lc-user-access-modal');
    const body = document.getElementById('lc-user-access-body');
    if (modal) modal.classList.remove('hidden');
    if (body) body.innerHTML = `<p class="text-slate-500">Cargando perfiles de usuario...</p>`;

    try {
        await refreshSessionTokenIfNeeded();
        const res = await fetch(buildDbUrl('/userProfiles.json'));
        const data = res.ok ? await res.json() : {};
        adminProfilesCache = data && typeof data === 'object' ? data : {};
        renderUserAccessList();
    } catch (err) {
        if (body) body.innerHTML = `<p class="text-red-600">No se pudieron cargar los usuarios.</p>`;
    }
}

function renderUserAccessList() {
    const body = document.getElementById('lc-user-access-body');
    if (!body) return;

    const entries = Object.entries(adminProfilesCache || {});
    if (entries.length === 0) {
        body.innerHTML = `<p class="text-slate-500">No hay usuarios registrados en <code>userProfiles</code>.</p>`;
        return;
    }

    const groupOptions = (Array.isArray(groups) ? groups : [])
        .map(g => `<option value="${escapeHtmlText(g.name || '')}">${escapeHtmlText(g.name || 'Grupo')}</option>`)
        .join('');

    const allClients = Array.isArray(clients) ? clients : [];

    body.innerHTML = entries.map(([uid, prof]) => {
        const role = prof?.role || 'pending';
        const username = prof?.username || '(sin usuario)';
        const email = prof?.email || '';
        const reqComp = prof?.requestedCompany || '';
        const currentGroup = prof?.groupName || '';
        const allowedIds = new Set((prof?.allowedClientIds || []).map(String));
        const allowedRifs = new Set((prof?.allowedRifs || []).map(normalizeRifKey));

        const badgeCls = role === 'pending'
            ? 'bg-amber-50 text-amber-800 border-amber-200'
            : role === 'client'
                ? 'bg-blue-50 text-blue-800 border-blue-200'
                : 'bg-emerald-50 text-emerald-800 border-emerald-200';

        const clientCheckboxes = allClients.map(c => {
            const checked = allowedIds.has(String(c.id)) || (c.rif && allowedRifs.has(normalizeRifKey(c.rif)));
            return `
                <label class="flex items-center gap-2 py-1 px-2 rounded-lg hover:bg-slate-50 cursor-pointer">
                    <input type="checkbox" data-uid="${escapeHtmlText(uid)}" data-cid="${escapeHtmlText(String(c.id))}" data-crif="${escapeHtmlText(normalizeRifKey(c.rif))}" ${checked ? 'checked' : ''} class="lc-access-client-chk rounded border-slate-300" />
                    <span class="truncate text-slate-800">${escapeHtmlText(c.name)}</span>
                    <span class="text-[10px] text-slate-400 shrink-0">${escapeHtmlText(c.rif || '')}</span>
                </label>
            `;
        }).join('');

        return `
            <div class="border border-slate-200 rounded-xl p-4 space-y-3 bg-white">
                <div class="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <div class="font-bold text-slate-900 flex items-center gap-2">
                            <span>${escapeHtmlText(username)}</span>
                            <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full border ${badgeCls}">${escapeHtmlText(role)}</span>
                        </div>
                        <div class="text-[11px] text-slate-500">${escapeHtmlText(email)} · UID: <span class="font-mono text-[10px]">${escapeHtmlText(uid)}</span></div>
                        ${reqComp ? `<div class="text-[11px] text-slate-700 mt-0.5">Solicitó acceso para: <strong>${escapeHtmlText(reqComp)}</strong></div>` : ''}
                    </div>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <label class="block text-[11px] font-medium text-slate-700 mb-1">Rol asignado</label>
                        <select id="lc-role-${escapeHtmlText(uid)}" class="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs">
                            <option value="pending" ${role === 'pending' ? 'selected' : ''}>Pendiente (bloqueado)</option>
                            <option value="client" ${role === 'client' ? 'selected' : ''}>Cliente (solo lectura)</option>
                            <option value="staff" ${role === 'staff' ? 'selected' : ''}>Asistente / Staff</option>
                            <option value="admin" ${role === 'admin' ? 'selected' : ''}>Administrador</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-[11px] font-medium text-slate-700 mb-1">Grupo corporativo (opcional)</label>
                        <select id="lc-group-${escapeHtmlText(uid)}" class="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs">
                            <option value="">-- Sin grupo específico --</option>
                            ${groupOptions}
                        </select>
                    </div>
                </div>

                <div>
                    <div class="text-[11px] font-medium text-slate-700 mb-1">Empresas habilitadas (${allClients.length} disponibles)</div>
                    <div class="max-h-36 overflow-y-auto border border-slate-200 rounded-xl p-2 grid grid-cols-1 sm:grid-cols-2 gap-1">
                        ${clientCheckboxes || '<span class="text-slate-400">No hay clientes registrados aún.</span>'}
                    </div>
                </div>

                <div class="flex justify-end">
                    <button type="button" onclick="saveUserAccessProfile('${escapeHtmlText(uid)}')" class="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-1.5 rounded-xl text-xs transition">
                        Guardar acceso
                    </button>
                </div>
            </div>
        `;
    }).join('');

    entries.forEach(([uid, prof]) => {
        const gSel = document.getElementById(`lc-group-${uid}`);
        if (gSel && prof?.groupName) gSel.value = prof.groupName;
    });
}

async function saveUserAccessProfile(uid) {
    if (currentUserProfile?.role !== 'admin') return;
    const roleEl = document.getElementById(`lc-role-${uid}`);
    const groupEl = document.getElementById(`lc-group-${uid}`);
    const checkboxes = Array.from(document.querySelectorAll(`.lc-access-client-chk[data-uid="${uid}"]`));

    const allowedClientIds = [];
    const allowedRifs = [];
    checkboxes.forEach(chk => {
        if (chk.checked) {
            if (chk.dataset.cid) allowedClientIds.push(chk.dataset.cid);
            if (chk.dataset.crif) allowedRifs.push(chk.dataset.crif);
        }
    });

    const prev = adminProfilesCache[uid] || {};
    const updated = {
        ...prev,
        role: roleEl?.value || 'pending',
        groupName: groupEl?.value || '',
        allowedClientIds,
        allowedRifs
    };

    try {
        await refreshSessionTokenIfNeeded();
        const res = await fetch(buildDbUrl(`/userProfiles/${encodeURIComponent(uid)}.json`), {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updated)
        });
        if (!res.ok) throw new Error('Error guardando perfil');
        adminProfilesCache[uid] = updated;
        alert(`Acceso actualizado para ${updated.username || uid} (${updated.role}).`);
    } catch (err) {
        alert('No se pudo guardar el acceso del usuario.');
    }
}

function renderShell({ pageId, title, subtitle }) {
    const isClient = typeof isClientRole === 'function' && isClientRole();
    const isAdmin = currentUserProfile?.role === 'admin';
    const currentItem = NAV_ITEMS.find(n => n.id === pageId);

    if (isClient && currentItem && currentItem.clientAllowed === false) {
        window.location.replace('index.html');
        return;
    }

    const sidebarEl = document.getElementById('sidebar-nav');
    const headerEl = document.getElementById('top-header');
    const activeStatus = pageId === 'registros' ? getActiveSubdivisionStatus() : 'ALL';
    const visibleNavItems = isClient ? NAV_ITEMS.filter(n => n.clientAllowed !== false) : NAV_ITEMS;

    if (sidebarEl) {
        if (pageId === 'menu') {
            sidebarEl.classList.add('hidden');
        } else {
            sidebarEl.classList.remove('hidden');
            sidebarEl.innerHTML = `
                <div>
                    <div class="p-4 border-b border-slate-200 flex items-center justify-between gap-2">
                        <div class="flex items-center gap-2.5 min-w-0">
                            <div class="brand-logo-slot shrink-0"></div>
                            <div class="min-w-0">
                                <div class="text-[11px] font-semibold text-slate-600 truncate">Control Tributario</div>
                            </div>
                        </div>
                        <span class="text-[10px] bg-white text-slate-700 border border-slate-300 px-2 py-0.5 rounded font-semibold shrink-0">2026</span>
                    </div>

                    ${isClient ? `
                        <div class="px-4 pt-3">
                            <span class="inline-block w-full text-center text-[10px] font-semibold bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-1 rounded-lg">
                                Vista Cliente · Solo lectura
                            </span>
                        </div>
                    ` : ''}

                    <div class="px-4 pt-4 pb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Navegación
                    </div>

                    ${renderClientScopeBoxHtml()}

                    <nav class="px-3 space-y-1 pb-4">
                        ${visibleNavItems.map(item => {
                            const active = item.id === pageId;
                            const cls = active
                                ? "w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold transition flex items-center gap-2.5 bg-blue-600 text-white"
                                : "w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-medium transition flex items-center gap-2.5 text-slate-700 hover:bg-slate-200/60 hover:text-slate-900";

                            if (Array.isArray(item.subItems) && item.subItems.length > 0) {
                                const subHtml = item.subItems.map(sub => {
                                    const subActive = active && activeStatus === sub.status;
                                    const subCls = subActive
                                        ? "w-full text-left px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-white text-blue-700 border border-blue-200 shadow-2xs transition flex items-center justify-between"
                                        : "w-full text-left px-3 py-1.5 rounded-lg text-[11px] font-medium text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 transition flex items-center justify-between";
                                    return `<button type="button" onclick="selectNavSubdivision('${sub.status}')" class="${subCls}"><span>${escapeHtmlText(sub.label)}</span></button>`;
                                }).join('');

                                return `
                                    <div class="space-y-1">
                                        <a href="${item.href}" class="${cls}"><span>${item.icon}</span><span>${escapeHtmlText(item.label)}</span></a>
                                        <div class="ml-5 pl-2.5 border-l border-slate-300 space-y-1 pt-0.5">${subHtml}</div>
                                    </div>
                                `;
                            }

                            return `<a href="${item.href}" class="${cls}"><span>${item.icon}</span><span>${escapeHtmlText(item.label)}</span></a>`;
                        }).join('')}
                    </nav>
                </div>

                <div class="p-4 border-t border-slate-200 space-y-2">
                    <div data-sync-label class="text-[11px] text-slate-700 font-medium bg-white border border-slate-200 px-3 py-2 rounded-xl text-center">
                        ☁️ Sincronizado con Firebase
                    </div>
                    ${isAdmin ? `
                        <button type="button" onclick="openUserAccessModal()" class="w-full bg-slate-900 hover:bg-slate-800 text-white px-3 py-1.5 rounded-xl text-[11px] font-medium transition text-center">
                            🔐 Accesos / Clientes
                        </button>
                    ` : ''}
                    ${isClient ? '' : `
                        <div class="grid grid-cols-2 gap-1.5">
                            <button type="button" onclick="exportBackupJson()" class="bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 px-2 py-1.5 rounded-lg text-[10px] font-medium transition text-center">
                                ⬇ Respaldo
                            </button>
                            <label class="bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 px-2 py-1.5 rounded-lg text-[10px] font-medium transition text-center cursor-pointer">
                                ⬆ Restaurar
                                <input type="file" accept=".json" onchange="importBackupJson(event)" class="hidden" />
                            </label>
                        </div>
                    `}
                    <button type="button" onclick="logoutUser()" class="w-full bg-white hover:bg-red-50 text-red-600 border border-red-200 px-3 py-1.5 rounded-xl text-[11px] font-medium transition text-center">
                        Cerrar sesión
                    </button>
                </div>
            `;
        }
    }

    if (headerEl) {
        headerEl.innerHTML = `
            <div class="flex items-center gap-4 min-w-0">
                <div class="brand-logo-slot shrink-0"></div>
                <div class="h-8 w-px bg-slate-200 hidden sm:block shrink-0"></div>
                <div class="min-w-0">
                    <h2 class="text-base font-bold text-slate-900 truncate">${escapeHtmlText(title || 'Control Tributario')}</h2>
                    <p class="text-xs text-slate-500 truncate">${escapeHtmlText(subtitle || '')}</p>
                </div>
            </div>
            <div class="flex items-center gap-2">
                ${isAdmin ? `
                    <button type="button" onclick="openUserAccessModal()" class="bg-slate-900 hover:bg-slate-800 text-white px-3 py-1.5 rounded-xl text-xs font-medium transition">
                        🔐 Accesos
                    </button>
                ` : ''}
                ${pageId === 'menu'
                    ? `
                        <span data-sync-label class="text-[11px] text-slate-700 font-medium bg-white border border-slate-200 px-3 py-1.5 rounded-xl">☁️ Sincronizado con Firebase</span>
                        <button type="button" onclick="logoutUser()" class="bg-white hover:bg-red-50 text-red-600 border border-red-200 px-3 py-1.5 rounded-xl text-xs font-medium transition">
                            Cerrar sesión
                        </button>
                    `
                    : `<a href="index.html" class="bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 px-3.5 py-1.5 rounded-xl text-xs font-medium transition">← Volver al Menú</a>`
                }
            </div>
        `;
    }

    mountBrandLogos();
}
