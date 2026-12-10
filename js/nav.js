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
    if (typeof isClientRole === 'function' && isClientRole()) {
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

function renderShell({ pageId, title, subtitle }) {
    const isClient = typeof isClientRole === 'function' && isClientRole();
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
