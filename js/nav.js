function getNavRoutes(){
  return [
    { id: 'registro', label: 'Registrar Obligación', href: 'registro.html', icon: '📝' },
    { id: 'nomina', label: 'Módulo de Nómina', href: 'nomina.html', icon: '💼' },
    { id: 'grupos', label: 'Verificar Grupos', href: 'grupos.html', icon: '🏢' },
    { id: 'clientes', label: 'Clientes', href: 'clientes.html', icon: '👥' },
    { id: 'recibos', label: 'Recibos', href: 'recibos.html', icon: '🧾' },
    { id: 'parafiscales', label: 'Parafiscales', href: 'parafiscales.html', icon: '🏛️' },
    { id: 'registros', label: 'Consulta de Registros', href: 'registros.html', icon: '📋' },
    { id: 'alertas', label: 'Alertas', href: 'alertas.html', icon: '⚠️' }
  ];
}

function renderShell(opts = {}){
  const pageId = opts.pageId || '';
  const title = opts.title || 'Legal & Contable.';
  const subtitle = opts.subtitle || 'Sistema de Gestión Tributaria y Nómina';
  const sidebar = document.getElementById('sidebar-nav');
  const header = document.getElementById('top-header');

  if (sidebar) {
    sidebar.classList.remove('hidden');
    const itemsHtml = getNavRoutes().map(r => {
      const active = r.id === pageId;
      return `<a href="${r.href}" class="flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-medium transition ${active ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-700 hover:bg-slate-200/70'}"><span>${r.icon}</span><span class="truncate">${r.label}</span></a>`;
    }).join('');

    sidebar.innerHTML = `
      <div class="p-4 space-y-4">
        <div class="border-b border-slate-200 pb-3">
          <div class="text-sm font-bold text-slate-900">Legal &amp; Contable, S.C.</div>
          <div class="text-[11px] text-slate-500">Control Tributario · Nómina</div>
        </div>
        <nav class="space-y-1">${itemsHtml}</nav>
      </div>
      <div class="p-3 border-t border-slate-200 text-[11px] text-slate-500 flex items-center justify-between">
        <span>Maracaibo · Zulia</span>
        <span class="font-mono text-emerald-700">● Online</span>
      </div>`;
  }

  if (header) {
    header.innerHTML = `
      <div class="min-w-0">
        <h1 class="text-base font-bold text-slate-900 truncate">${title}</h1>
        <p class="text-xs text-slate-500 truncate">${subtitle}</p>
      </div>
      <div class="flex items-center gap-2 shrink-0">
        <a href="nomina.html" class="bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 px-3 py-1.5 rounded-xl text-xs font-medium transition">💼 Nómina</a>
        <a href="registro.html" class="bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 px-3 py-1.5 rounded-xl text-xs font-medium transition">+ Obligación</a>
      </div>`;
  }
}
