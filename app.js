/* Demo de SENTRY Ferretería: todo corre en el navegador y se guarda en localStorage. */
'use strict';
(function () {
  const FD = window.FD;
  const KEY = 'ferreteria-don-ramon-demo-v1';
  const NEGOCIO = 'Ferretería Don Ramón';
  const DIA = 86400000;
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const DIAS_C = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const MESES_C = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const UNI = {
    saco: ['saco', 'sacos'], un: ['un.', 'un.'], caja: ['caja', 'cajas'], bolsa: ['bolsa', 'bolsas'],
    gl: ['galón', 'galones'], par: ['par', 'pares'], m: ['m', 'm'], kg: ['kg', 'kg']
  };
  const PAGOS = ['Efectivo', 'Débito', 'Crédito', 'Transferencia'];
  const MOTIVOS_MERMA = ['Rotura o producto dañado', 'Pérdida o robo', 'Uso interno', 'Vencimiento', 'Error de conteo'];
  const KARDEX_TXT = { venta: 'Venta', pedido: 'Pedido', recepcion: 'Recepción', merma: 'Merma', inicial: 'Inventario inicial', anulacion: 'Pedido cancelado' };

  /* ---------- utilidades ---------- */
  const $ = function (s, r) { return (r || document).querySelector(s); };
  const $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function miles(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function pesos(n) { n = Math.round(n); return (n < 0 ? '-' : '') + '$' + miles(Math.abs(n)); }
  function esDec(u) { return !!FD.DEC[u]; }
  function numTxt(mil, dec) {
    const neg = mil < 0;
    const v = Math.abs(mil) / 1000;
    let s;
    if (!dec) s = miles(Math.round(v));
    else {
      const r = Math.round(v * 100) / 100;
      const ent = Math.floor(r);
      const frac = Math.round((r - ent) * 100);
      s = miles(ent) + (frac ? ',' + String(frac).padStart(2, '0').replace(/0$/, '') : '');
    }
    return (neg ? '-' : '') + s;
  }
  function cant(mil, u) {
    const nombres = UNI[u] || ['un.', 'un.'];
    return numTxt(mil, esDec(u)) + ' ' + (Math.abs(mil) === 1000 ? nombres[0] : nombres[1]);
  }
  function cantInput(mil, u) {
    if (!esDec(u)) return String(Math.round(mil / 1000));
    return String(Math.round(mil / 10) / 100).replace('.', ',');
  }
  function leerCant(txt, u) {
    const s = String(txt || '').trim().replace(/\s/g, '').replace(',', '.');
    if (!/^\d+(\.\d+)?$/.test(s)) return null;
    const n = Number(s);
    if (!isFinite(n) || n <= 0) return null;
    if (!esDec(u) && !Number.isInteger(n)) return null;
    const mil = Math.round(n * 1000);
    if (mil <= 0 || mil > 999999000) return null;
    return mil;
  }
  function leerPesos(txt) {
    const s = String(txt || '').replace(/[$.\s]/g, '');
    if (!/^\d+$/.test(s)) return null;
    return Number(s);
  }
  function dos(n) { return String(n).padStart(2, '0'); }
  function hora(f) { const d = new Date(f); return dos(d.getHours()) + ':' + dos(d.getMinutes()); }
  function fechaCorta(f) { const d = new Date(f); return DIAS_C[d.getDay()] + ' ' + d.getDate() + ' ' + MESES_C[d.getMonth()]; }
  function fechaLarga(f) { const d = new Date(f); return DIAS[d.getDay()] + ' ' + d.getDate() + ' de ' + MESES[d.getMonth()]; }
  function fechaHora(f) { const d = new Date(f); return dos(d.getDate()) + '-' + dos(d.getMonth() + 1) + '-' + d.getFullYear() + ' ' + hora(f); }
  function hoy0() { return FD.inicioDia(Date.now()); }
  function relativo(f) {
    const min = Math.floor((Date.now() - f) / 60000);
    if (min < 1) return 'recién';
    if (min < 60) return 'hace ' + min + ' min';
    if (f >= hoy0()) return 'hoy ' + hora(f);
    if (f >= hoy0() - DIA) return 'ayer ' + hora(f);
    return fechaCorta(f) + ' ' + hora(f);
  }
  function norm(s) { return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
  function nombreCorto(cli) { return String(cli).replace(/\s+[A-ZÁÉÍÓÚÑ]\.$/, ''); }
  function waLink(txt) { return 'https://wa.me/?text=' + encodeURIComponent(txt); }
  function ivaDe(total) { const neto = Math.round(total / 1.19); return { neto: neto, iva: total - neto }; }

  /* ---------- estado ---------- */
  let S = cargar();
  let carro = carroVacio();
  let filtroPedidos = 'nuevo';
  const filtroStock = { q: '', modo: 'todos', cat: '' };
  let pendienteConfirmar = null;
  let volverAFicha = null;
  let ultimoFoco = null;

  function carroVacio() { return { l: [], lista: 'publico', pago: 'Efectivo', recibe: '', cli: '' }; }
  function cargar() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) { const o = JSON.parse(raw); if (o && o.v === 1 && Array.isArray(o.productos)) return o; }
    } catch (e) { /* datos dañados: se siembra de nuevo */ }
    const s = FD.sembrar(Date.now());
    guardar(s);
    return s;
  }
  function guardar(s) {
    try { localStorage.setItem(KEY, JSON.stringify(s || S)); } catch (e) { /* sin almacenamiento: la demo sigue en memoria */ }
  }
  function prod(id) { for (const p of S.productos) if (p.id === id) return p; return null; }
  function pedido(id) { for (const p of S.pedidos) if (p.id === id) return p; return null; }
  function mover(pid, delta, t, r, n) {
    const p = prod(pid);
    const nuevo = p.stock + delta;
    if (nuevo < 0) throw new Error('Stock insuficiente de ' + p.nombre);
    p.stock = nuevo;
    S.kardex.push({ id: ++S.seq.k, p: pid, f: Date.now(), t: t, c: delta, s: nuevo, r: r || '', n: n || '' });
  }
  function critico(p) { return p.stock < p.min; }
  function enCarro(pid) { for (const l of carro.l) if (l.p === pid) return l; return null; }
  function precioLista(p) { return carro.lista === 'mayor' ? p.mayor : p.precio; }
  function totalCarro() {
    return carro.l.reduce(function (s, l) { const p = prod(l.p); return s + Math.round(precioLista(p) * l.c / 1000); }, 0);
  }
  function ventasDesde(f) { return S.ventas.filter(function (v) { return v.f >= f; }); }
  function despachosPendientes() {
    return S.pedidos.filter(function (p) { return p.entrega === 'despacho' && (p.estado === 'preparando' || p.estado === 'despacho'); })
      .sort(function (a, b) { return a.orden - b.orden || a.confirmado - b.confirmado; });
  }
  function estadoTxt(p) {
    if (p.estado === 'despacho') return p.entrega === 'retiro' ? 'Listo para retiro' : 'En despacho';
    return { nuevo: 'Nuevo', preparando: 'Preparando', entregado: 'Entregado', cancelado: 'Cancelado' }[p.estado];
  }

  /* ---------- aviso (toast) ---------- */
  let avisoT = 0;
  function avisar(txt, tipo) {
    const el = $('#aviso');
    el.textContent = txt;
    el.className = 'aviso visible' + (tipo ? ' aviso-' + tipo : '');
    clearTimeout(avisoT);
    avisoT = setTimeout(function () { el.className = 'aviso'; }, 3800);
  }

  /* ---------- hoja (diálogo) ---------- */
  function abrirHoja(titulo, html) {
    const h = $('#hoja');
    if (h.hidden) ultimoFoco = document.activeElement;
    $('#hoja-tit').textContent = titulo;
    $('.hoja-cuerpo', h).innerHTML = html;
    h.hidden = false;
    document.body.classList.add('con-hoja');
    const foco = $('[autofocus]', h) || $('.hoja-cuerpo input, .hoja-cuerpo select, .hoja-cuerpo button, .hoja-cuerpo a', h) || $('.hoja-cerrar', h);
    setTimeout(function () { if (foco) foco.focus(); }, 30);
  }
  function cerrarHoja() {
    const h = $('#hoja');
    if (h.hidden) return;
    h.hidden = true;
    document.body.classList.remove('con-hoja');
    pendienteConfirmar = null;
    if (ultimoFoco && document.contains(ultimoFoco)) ultimoFoco.focus({ preventScroll: true });
  }
  function confirmar(titulo, texto, boton, fn, peligro) {
    abrirHoja(titulo, '<p class="hoja-txt">' + esc(texto) + '</p><div class="hoja-acc">' +
      '<button type="button" class="btn ' + (peligro ? 'btn-peligro' : 'btn-primario') + '" data-a="confirmarSi">' + esc(boton) + '</button>' +
      '<button type="button" class="btn" data-a="cerrarHoja">Volver</button></div>');
    pendienteConfirmar = fn;
  }

  /* ---------- enrutador ---------- */
  const VISTAS = { inicio: vInicio, vender: vVender, pedidos: vPedidos, stock: vStock, despachos: vDespachos, reportes: vReportes };
  function ruta() { const h = location.hash.replace(/^#\/?/, '').split('?')[0]; return VISTAS[h] ? h : 'inicio'; }
  function render() {
    const r = ruta();
    $$('[data-ruta]').forEach(function (a) { if (a.dataset.ruta === r) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    document.body.dataset.vista = r;
    $('#vista').innerHTML = VISTAS[r]();
    if (r === 'vender') { pintarResultados(); pintarCarro(); }
    if (r === 'stock') pintarListaStock();
    insignias();
  }
  function insignias() {
    const n = S.pedidos.filter(function (p) { return p.estado === 'nuevo'; }).length;
    $$('[data-insignia="pedidos"]').forEach(function (b) { b.textContent = n; b.hidden = !n; });
  }

  /* ---------- INICIO ---------- */
  function vInicio() {
    const ahora = Date.now();
    const h = new Date(ahora).getHours();
    const saludo = h < 12 ? 'Buenos días' : h < 20 ? 'Buenas tardes' : 'Buenas noches';
    const vh = ventasDesde(hoy0());
    const total = vh.reduce(function (s, v) { return s + v.tot; }, 0);
    const nMeson = vh.filter(function (v) { return v.origen === 'Mesón'; }).length;
    const nPed = vh.length - nMeson;
    const nuevos = S.pedidos.filter(function (p) { return p.estado === 'nuevo'; }).sort(function (a, b) { return b.creado - a.creado; });
    const criticos = S.productos.filter(critico).sort(function (a, b) { return a.stock / a.min - b.stock / b.min; });
    const desp = despachosPendientes();
    const ultimas = S.ventas.slice(-5).reverse();

    return '<div class="pag">' +
      '<header class="pag-cab"><p class="sobre">' + esc(fechaLarga(ahora)) + '</p><h1>' + saludo + ', don Ramón</h1></header>' +
      '<section class="dia" aria-label="Ventas de hoy">' +
        '<div class="dia-cifra"><span>Ventas de hoy</span><strong>' + pesos(total) + '</strong></div>' +
        '<p class="dia-det">' + nMeson + ' ' + (nMeson === 1 ? 'venta' : 'ventas') + ' en el mesón · ' + nPed + ' ' + (nPed === 1 ? 'pedido entregado' : 'pedidos entregados') + ' · IVA incluido ' + pesos(ivaDe(total).iva) + '</p>' +
        '<div class="dia-acc"><a class="btn btn-primario" href="#/vender">Vender</a><button type="button" class="btn btn-claro" data-a="recepcion">Recibir mercadería</button></div>' +
      '</section>' +
      '<div class="tablero">' +
        bloque('Pedidos nuevos', nuevos.length, '#/pedidos', 'Ver pedidos',
          nuevos.length ? '<ul class="filas">' + nuevos.slice(0, 4).map(function (p) {
            return '<li><a class="fila" href="#/pedidos"><span class="f-pri"><strong>' + esc(p.cli) + '</strong><small>' + esc(p.id) + ' · ' + esc(p.origen) + ' · ' + relativo(p.creado) + '</small></span><span class="f-sec">' + pesos(p.tot) + '</span></a></li>';
          }).join('') + '</ul>' : '<p class="vacio">No hay pedidos esperando confirmación.</p>', nuevos.length ? 'alerta' : '') +
        bloque('Stock crítico', criticos.length, null, null,
          criticos.length ? '<ul class="filas">' + criticos.slice(0, 5).map(function (p) {
            return '<li><button type="button" class="fila" data-a="ficha" data-p="' + p.id + '"><span class="f-pri"><strong>' + esc(p.nombre) + '</strong><small>Mínimo ' + cant(p.min, p.u) + '</small></span><span class="f-sec ' + (p.stock === 0 ? 'rojo' : 'ambar') + '">' + (p.stock === 0 ? 'Sin stock' : 'Quedan ' + cant(p.stock, p.u)) + '</span></button></li>';
          }).join('') + '</ul>' + (criticos.length > 5 ? '<button type="button" class="enlace" data-a="verCriticos">Ver los ' + criticos.length + ' productos</button>' : '') : '<p class="vacio">Todo el stock está sobre el mínimo.</p>', criticos.length ? 'alerta' : '', 'verCriticos') +
        bloque('Despachos pendientes', desp.length, '#/despachos', 'Ver ruta',
          desp.length ? '<ul class="filas">' + desp.slice(0, 4).map(function (p, i) {
            return '<li><a class="fila" href="#/despachos"><span class="num">' + (i + 1) + '</span><span class="f-pri"><strong>' + esc(p.dir) + '</strong><small>' + esc(p.cli) + ' · ' + esc(p.id) + '</small></span><span class="etq etq-' + p.estado + '">' + estadoTxt(p) + '</span></a></li>';
          }).join('') + '</ul>' : '<p class="vacio">No hay despachos por salir.</p>') +
        bloque('Últimas ventas', null, '#/reportes', 'Ver reportes',
          '<ul class="filas">' + ultimas.map(function (v) {
            return '<li><div class="fila"><span class="f-pri"><strong>N° ' + v.n + ' · ' + esc(v.origen) + '</strong><small>' + relativo(v.f) + ' · ' + v.l.length + (v.l.length === 1 ? ' producto' : ' productos') + ' · ' + esc(v.pago) + '</small></span><span class="f-sec">' + pesos(v.tot) + '</span></div></li>';
          }).join('') + '</ul>') +
      '</div></div>';
  }
  function bloque(titulo, cuenta, href, enlace, cuerpo, clase, accion) {
    return '<section class="bloque ' + (clase || '') + '"><div class="bloque-cab"><h2>' + titulo +
      (cuenta != null ? ' <span class="cuenta">' + cuenta + '</span>' : '') + '</h2>' +
      (href ? '<a href="' + href + '">' + enlace + '</a>' : accion ? '<button type="button" class="enlace" data-a="' + accion + '">Ver en stock</button>' : '') +
      '</div>' + cuerpo + '</section>';
  }

  /* ---------- VENDER ---------- */
  function vVender() {
    return '<div class="pag vender">' +
      '<section class="v-buscar">' +
        '<header class="pag-cab"><h1>Vender</h1></header>' +
        '<label class="campo-buscar"><span class="sr">Buscar producto por nombre o código</span>' +
          '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>' +
          '<input id="q" type="search" placeholder="Nombre o código, ej: cemento o CAB25" autocomplete="off" enterkeyhint="search" data-in="buscarVenta"></label>' +
        '<div id="resultados" class="resultados"></div>' +
      '</section>' +
      '<section id="carro" class="v-carro" aria-label="Carro"></section>' +
      '<div class="barra-cobro" id="barra-cobro" hidden></div>' +
    '</div>';
  }
  function masVendidos(dias, n) {
    const desde = Date.now() - dias * DIA;
    const acc = {};
    S.ventas.forEach(function (v) {
      if (v.f < desde) return;
      v.l.forEach(function (l) { const a = acc[l.p] || (acc[l.p] = { p: l.p, c: 0, tot: 0 }); a.c += l.c; a.tot += l.tot; });
    });
    return Object.keys(acc).map(function (k) { return acc[k]; }).sort(function (a, b) { return b.tot - a.tot; }).slice(0, n);
  }
  function buscar(q, max) {
    const toks = norm(q).split(/\s+/).filter(Boolean);
    if (!toks.length) return [];
    return S.productos.filter(function (p) {
      const t = norm(p.nombre + ' ' + p.cod + ' ' + p.cat);
      return toks.every(function (k) { return t.indexOf(k) >= 0; });
    }).slice(0, max || 12);
  }
  function pintarResultados() {
    const cont = $('#resultados');
    if (!cont) return;
    const q = ($('#q') || {}).value || '';
    if (!q.trim()) {
      const top = masVendidos(30, 8);
      cont.innerHTML = '<p class="rotulo">Lo más vendido</p><div class="rapidos">' + top.map(function (t) {
        const p = prod(t.p);
        return '<button type="button" class="rapido" data-a="agregar" data-p="' + p.id + '"' + (p.stock <= 0 ? ' disabled' : '') + '><span>' + esc(p.nombre) + '</span><small>' + pesos(precioLista(p)) + (esDec(p.u) ? ' / ' + UNI[p.u][0] : '') + '</small></button>';
      }).join('') + '</div>';
      return;
    }
    const res = buscar(q, 12);
    if (!res.length) { cont.innerHTML = '<p class="vacio">No encontramos «' + esc(q) + '». Pruebe con otra palabra o con el código.</p>'; return; }
    cont.innerHTML = '<ul class="lista-res">' + res.map(function (p) {
      const sin = p.stock <= 0;
      return '<li><button type="button" class="res" data-a="agregar" data-p="' + p.id + '"' + (sin ? ' disabled' : '') + '>' +
        '<span class="res-nom"><strong>' + esc(p.nombre) + '</strong><small>' + p.cod + ' · ' + (sin ? 'Sin stock' : 'Stock ' + cant(p.stock, p.u)) + '</small></span>' +
        '<span class="res-precio">' + pesos(precioLista(p)) + (esDec(p.u) ? '<small>por ' + UNI[p.u][0] + '</small>' : '') + '</span>' +
        '<span class="res-mas" aria-hidden="true">+</span></button></li>';
    }).join('') + '</ul>';
  }
  function pintarCarro() {
    const cont = $('#carro');
    if (!cont) return;
    const total = totalCarro();
    const t = ivaDe(total);
    const nl = carro.l.length;
    let html = '<div class="carro-cab"><h2>Carro' + (nl ? ' <span class="cuenta">' + nl + '</span>' : '') + '</h2>' +
      '<div class="seg" role="group" aria-label="Lista de precios">' +
        '<button type="button" data-a="lista" data-v="publico" aria-pressed="' + (carro.lista === 'publico') + '">Público</button>' +
        '<button type="button" data-a="lista" data-v="mayor" aria-pressed="' + (carro.lista === 'mayor') + '">Mayorista</button>' +
      '</div></div>';
    if (!nl) {
      html += '<p class="vacio carro-vacio">Busque un producto y tóquelo para agregarlo al carro.</p>';
    } else {
      html += '<ul class="lineas">' + carro.l.map(function (l) {
        const p = prod(l.p);
        const pu = precioLista(p);
        return '<li class="linea">' +
          '<div class="l-nom"><strong>' + esc(p.nombre) + '</strong><small>' + p.cod + ' · ' + pesos(pu) + ' c/' + UNI[p.u][0] + '</small></div>' +
          '<div class="l-cant">' +
            '<button type="button" class="paso" data-a="menos" data-p="' + p.id + '" aria-label="Quitar uno">−</button>' +
            '<input type="text" inputmode="decimal" value="' + cantInput(l.c, p.u) + '" data-ch="cant" data-p="' + p.id + '" aria-label="Cantidad de ' + esc(p.nombre) + ' en ' + UNI[p.u][1] + '">' +
            '<button type="button" class="paso" data-a="mas" data-p="' + p.id + '" aria-label="Agregar uno">+</button>' +
            '<span class="l-u">' + UNI[p.u][1] + '</span>' +
          '</div>' +
          '<div class="l-tot">' + pesos(Math.round(pu * l.c / 1000)) + '</div>' +
          '<button type="button" class="l-quitar" data-a="quitar" data-p="' + p.id + '" aria-label="Quitar ' + esc(p.nombre) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>' +
        '</li>';
      }).join('') + '</ul>';
      html += '<dl class="totales"><div><dt>Neto</dt><dd>' + pesos(t.neto) + '</dd></div><div><dt>IVA 19 %</dt><dd>' + pesos(t.iva) + '</dd></div><div class="total"><dt>Total</dt><dd>' + pesos(total) + '</dd></div></dl>';
      html += '<div id="cobro" class="cobro"><p class="rotulo">Medio de pago</p><div class="pagos" role="group" aria-label="Medio de pago">' + PAGOS.map(function (m) {
        return '<button type="button" data-a="pago" data-v="' + m + '" aria-pressed="' + (carro.pago === m) + '">' + m + '</button>';
      }).join('') + '</div>';
      if (carro.pago === 'Efectivo') {
        const rec = leerPesos(carro.recibe);
        html += '<div class="efectivo"><label class="campo"><span>Recibe</span><input type="text" inputmode="numeric" placeholder="' + miles(Math.ceil(total / 1000) * 1000) + '" value="' + esc(carro.recibe) + '" data-in="recibe"></label>' +
          '<p class="vuelto" id="vuelto">' + vueltoTxt(rec, total) + '</p></div>';
      }
      html += '<label class="campo"><span>Cliente (opcional)</span><input type="text" value="' + esc(carro.cli) + '" data-in="cli" maxlength="60" placeholder="Nombre para el comprobante"></label>';
      html += '<button type="button" class="btn btn-primario btn-grande" data-a="cobrar">Cobrar ' + pesos(total) + '</button>';
      html += '<button type="button" class="enlace enlace-centro" data-a="vaciar">Vaciar carro</button></div>';
    }
    cont.innerHTML = html;
    const barra = $('#barra-cobro');
    if (barra) {
      barra.hidden = !nl;
      barra.innerHTML = nl ? '<span><strong>' + pesos(total) + '</strong><small>' + nl + (nl === 1 ? ' producto' : ' productos') + '</small></span><button type="button" class="btn btn-primario" data-a="irCobro">Ir a cobrar</button>' : '';
    }
  }
  function vueltoTxt(rec, total) {
    if (rec == null || rec === 0) return 'Escriba cuánto le pasan para calcular el vuelto.';
    if (rec < total) return '<span class="rojo">Faltan ' + pesos(total - rec) + '</span>';
    return 'Vuelto: <strong>' + pesos(rec - total) + '</strong>';
  }
  function agregar(pid) {
    const p = prod(pid);
    const l = enCarro(pid);
    const ya = l ? l.c : 0;
    const libre = p.stock - ya;
    if (libre <= 0) { avisar('No queda más stock de ' + p.nombre + '.', 'error'); return; }
    const suma = Math.min(1000, libre);
    if (l) l.c += suma; else carro.l.push({ p: pid, c: suma });
    avisar('Agregado: ' + p.nombre);
    const q = $('#q');
    if (q) {
      q.value = '';
      if (window.matchMedia('(pointer: fine)').matches) q.focus();
    }
    pintarResultados();
    pintarCarro();
  }
  function cobrar() {
    if (!carro.l.length) return;
    const total = totalCarro();
    for (const l of carro.l) {
      const p = prod(l.p);
      if (l.c > p.stock) { avisar('Solo hay ' + cant(p.stock, p.u) + ' de ' + p.nombre + '.', 'error'); return; }
    }
    let rec = null;
    if (carro.pago === 'Efectivo') {
      rec = leerPesos(carro.recibe);
      if (rec && rec < total) { avisar('El monto recibido es menor que el total.', 'error'); return; }
    }
    const n = ++S.seq.venta;
    const lineas = carro.l.map(function (l) {
      const p = prod(l.p);
      const pu = precioLista(p);
      return { p: p.id, nom: p.nombre, u: p.u, c: l.c, pu: pu, tot: Math.round(pu * l.c / 1000) };
    });
    const venta = { id: 'V' + n, n: n, f: Date.now(), l: lineas, tot: total, lista: carro.lista, pago: carro.pago, origen: 'Mesón', cli: carro.cli.trim(), recibe: rec || 0 };
    lineas.forEach(function (l) { mover(l.p, -l.c, 'venta', 'Venta N° ' + n, ''); });
    S.ventas.push(venta);
    guardar();
    const lista = carro.lista;
    carro = carroVacio();
    carro.lista = lista;
    render();
    mostrarComprobante(venta);
  }
  function textoComprobante(v) {
    const t = ivaDe(v.tot);
    const lineas = v.l.map(function (l) { return cant(l.c, l.u) + ' ' + l.nom + ' — ' + pesos(l.tot); }).join('\n');
    return '*' + NEGOCIO + '*\nComprobante N° ' + String(v.n).padStart(6, '0') + ' · ' + fechaHora(v.f) + '\n' +
      (v.cli ? 'Cliente: ' + v.cli + '\n' : '') + '\n' + lineas + '\n\nNeto: ' + pesos(t.neto) + '\nIVA (19 %): ' + pesos(t.iva) +
      '\n*Total: ' + pesos(v.tot) + '*\nPago: ' + v.pago + '\n\n¡Gracias por su compra!';
  }
  function mostrarComprobante(v) {
    const t = ivaDe(v.tot);
    const html = '<div class="ticket" id="ticket">' +
      '<p class="t-neg">' + NEGOCIO + '</p>' +
      '<p class="t-sub">Comprobante interno N° ' + String(v.n).padStart(6, '0') + '<br>' + fechaHora(v.f) + (v.cli ? '<br>Cliente: ' + esc(v.cli) : '') + '</p>' +
      '<table class="t-lineas"><tbody>' + v.l.map(function (l) {
        return '<tr><td>' + cant(l.c, l.u) + ' · ' + esc(l.nom) + '<small>' + pesos(l.pu) + ' c/' + UNI[l.u][0] + '</small></td><td>' + pesos(l.tot) + '</td></tr>';
      }).join('') + '</tbody></table>' +
      '<dl class="t-tot"><div><dt>Neto</dt><dd>' + pesos(t.neto) + '</dd></div><div><dt>IVA 19 %</dt><dd>' + pesos(t.iva) + '</dd></div><div class="total"><dt>Total</dt><dd>' + pesos(v.tot) + '</dd></div></dl>' +
      '<p class="t-pago">Pago: ' + esc(v.pago) + (v.recibe ? ' · Recibe ' + pesos(v.recibe) + ' · Vuelto ' + pesos(v.recibe - v.tot) : '') + (v.lista === 'mayor' ? ' · Precio mayorista' : '') + '</p>' +
      '<p class="t-nota">Documento interno. No reemplaza la boleta electrónica.</p>' +
    '</div>' +
    '<div class="hoja-acc">' +
      '<a class="btn btn-wa" href="' + waLink(textoComprobante(v)) + '" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.2-3.6A8 8 0 1 1 8 19.1z"/></svg>Enviar comprobante por WhatsApp</a>' +
      '<button type="button" class="btn" data-a="imprimir">Imprimir</button>' +
      '<button type="button" class="btn btn-primario" data-a="cerrarHoja">Nueva venta</button>' +
    '</div>';
    abrirHoja('Venta N° ' + v.n + ' lista', html);
  }

  /* ---------- PEDIDOS ---------- */
  function vPedidos() {
    const cuenta = function (e) { return S.pedidos.filter(function (p) { return p.estado === e; }).length; };
    const tabs = [['nuevo', 'Nuevos'], ['preparando', 'Preparando'], ['despacho', 'En despacho'], ['entregado', 'Entregados'], ['todos', 'Todos']];
    let lista = S.pedidos.filter(function (p) { return filtroPedidos === 'todos' || p.estado === filtroPedidos; });
    lista = lista.sort(function (a, b) { return b.creado - a.creado; });
    return '<div class="pag">' +
      '<header class="pag-cab pag-cab-fila"><div><h1>Pedidos</h1><p class="sub">Llegan desde la página web y por WhatsApp. Al confirmar un pedido se descuenta el stock.</p></div>' +
      '<button type="button" class="btn" data-a="simular">Simular pedido nuevo</button></header>' +
      '<div class="tabs" role="group" aria-label="Filtrar pedidos">' + tabs.map(function (t) {
        const n = t[0] === 'todos' ? S.pedidos.length : cuenta(t[0]);
        return '<button type="button" data-a="filtroPed" data-v="' + t[0] + '" aria-pressed="' + (filtroPedidos === t[0]) + '">' + t[1] + ' <span>' + n + '</span></button>';
      }).join('') + '</div>' +
      (lista.length ? '<div class="pedidos">' + lista.map(tarjetaPedido).join('') + '</div>' :
        '<p class="vacio">No hay pedidos en esta lista.' + (filtroPedidos === 'nuevo' ? ' Toque «Simular pedido nuevo» para ver cómo llega uno desde la página.' : '') + '</p>') +
    '</div>';
  }
  function tarjetaPedido(p) {
    let acc = '';
    if (p.estado === 'nuevo') acc = '<button type="button" class="btn btn-primario" data-a="pConfirmar" data-id="' + p.id + '">Confirmar y preparar</button>';
    else if (p.estado === 'preparando') acc = '<button type="button" class="btn btn-primario" data-a="pDespachar" data-id="' + p.id + '">' + (p.entrega === 'retiro' ? 'Listo para retiro' : 'Enviar a despacho') + '</button>';
    else if (p.estado === 'despacho') acc = '<button type="button" class="btn btn-primario" data-a="pEntregar" data-id="' + p.id + '">Marcar entregado</button>';
    const abierto = p.estado !== 'entregado' && p.estado !== 'cancelado';
    if (abierto) acc += '<a class="btn" href="' + waLink(textoAviso(p)) + '" target="_blank" rel="noopener">Avisar por WhatsApp</a>' +
      '<button type="button" class="enlace enlace-peligro" data-a="pCancelar" data-id="' + p.id + '">Cancelar pedido</button>';
    let pie = '';
    if (p.estado === 'entregado') pie = '<p class="p-hecho">Entregado ' + relativo(p.entregado) + (p.ventaN ? ' · Venta N° ' + p.ventaN : '') + '</p>';
    if (p.estado === 'cancelado') pie = '<p class="p-hecho">Pedido cancelado' + (p.descontado ? ' · el stock se devolvió' : '') + '</p>';
    return '<article class="pedido est-' + p.estado + '">' +
      '<header class="p-cab"><span class="p-num">' + p.id + '</span><span class="p-origen">' + esc(p.origen) + '</span><span class="p-hora">' + relativo(p.creado) + '</span><span class="etq etq-' + p.estado + '">' + estadoTxt(p) + '</span></header>' +
      '<p class="p-cli"><strong>' + esc(p.cli) + '</strong> · ' + (p.entrega === 'despacho' ? 'Despacho a ' + esc(p.dir) : 'Retira en el local') + '</p>' +
      '<ul class="p-items">' + p.l.map(function (l) { return '<li><span>' + cant(l.c, l.u) + '</span> ' + esc(l.nom) + '</li>'; }).join('') + '</ul>' +
      (p.nota ? '<p class="p-nota">«' + esc(p.nota) + '»</p>' : '') +
      '<div class="p-pie"><p class="p-total"><strong>' + pesos(p.tot) + '</strong> · ' + esc(p.pago) + '</p>' + (acc ? '<div class="p-acc">' + acc + '</div>' : '') + pie + '</div>' +
    '</article>';
  }
  function textoAviso(p) {
    const hola = 'Hola ' + nombreCorto(p.cli) + ', le escribimos de ' + NEGOCIO + '. ';
    if (p.estado === 'nuevo') return hola + 'Recibimos su pedido ' + p.id + ' por ' + pesos(p.tot) + '. Le avisamos apenas esté listo.';
    if (p.estado === 'preparando') return hola + 'Ya estamos preparando su pedido ' + p.id + '.';
    if (p.estado === 'despacho') return p.entrega === 'retiro' ? hola + 'Su pedido ' + p.id + ' está listo para retirar en el local.' : hola + 'Su pedido ' + p.id + ' va en camino a ' + p.dir + '.';
    return hola;
  }
  function pConfirmar(id) {
    const p = pedido(id);
    if (!p || p.estado !== 'nuevo') return;
    const faltan = p.l.filter(function (l) { return l.c > prod(l.p).stock; });
    if (faltan.length) {
      const f = faltan[0]; const pr = prod(f.p);
      avisar('No alcanza el stock: pide ' + cant(f.c, f.u) + ' de ' + pr.nombre + ' y hay ' + cant(pr.stock, pr.u) + '.', 'error');
      return;
    }
    p.l.forEach(function (l) { mover(l.p, -l.c, 'pedido', 'Pedido ' + p.id, ''); });
    p.estado = 'preparando';
    p.confirmado = Date.now();
    p.descontado = true;
    if (p.entrega === 'despacho') p.orden = despachosPendientes().reduce(function (m, x) { return Math.max(m, x.orden); }, 0) + 1;
    guardar();
    render();
    avisar('Pedido ' + p.id + ' confirmado. Se descontó el stock.', 'ok');
  }
  function pDespachar(id) {
    const p = pedido(id);
    if (!p || p.estado !== 'preparando') return;
    p.estado = 'despacho';
    p.salio = Date.now();
    guardar(); render();
    avisar(p.entrega === 'retiro' ? 'Pedido ' + p.id + ' listo para retiro.' : 'Pedido ' + p.id + ' salió a despacho.', 'ok');
  }
  function pEntregar(id) {
    const p = pedido(id);
    if (!p || p.estado !== 'despacho') return;
    const n = ++S.seq.venta;
    S.ventas.push({ id: 'V' + n, n: n, f: Date.now(), l: p.l, tot: p.tot, lista: 'publico', pago: p.pago, origen: p.origen, cli: p.cli, pedido: p.id });
    p.estado = 'entregado';
    p.entregado = Date.now();
    p.ventaN = n;
    guardar(); render();
    avisar('Pedido ' + p.id + ' entregado. Quedó registrado como venta N° ' + n + '.', 'ok');
  }
  function pCancelar(id) {
    const p = pedido(id);
    if (!p) return;
    confirmar('¿Cancelar el pedido ' + p.id + '?', p.descontado ? 'Los productos vuelven al stock y el pedido queda marcado como cancelado.' : 'El pedido queda marcado como cancelado. No se toca el stock porque todavía no se había confirmado.', 'Sí, cancelar pedido', function () {
      if (p.descontado) p.l.forEach(function (l) { mover(l.p, l.c, 'anulacion', 'Pedido ' + p.id + ' cancelado', ''); });
      p.estado = 'cancelado';
      guardar(); cerrarHoja(); render();
      avisar('Pedido ' + p.id + ' cancelado.');
    }, true);
  }
  function simular() {
    const p = FD.pedidoAleatorio(S, Date.now());
    if (!p.l.length) { avisar('No hay productos con stock suficiente para simular un pedido.', 'error'); return; }
    S.pedidos.push(p);
    guardar();
    filtroPedidos = 'nuevo';
    render();
    avisar('Nuevo pedido desde ' + (p.origen === 'WhatsApp' ? 'WhatsApp' : 'la página web') + ': ' + p.id + ' · ' + pesos(p.tot), 'ok');
  }

  /* ---------- STOCK ---------- */
  function vStock() {
    const cats = [];
    S.productos.forEach(function (p) { if (cats.indexOf(p.cat) < 0) cats.push(p.cat); });
    const nCrit = S.productos.filter(critico).length;
    return '<div class="pag">' +
      '<header class="pag-cab pag-cab-fila"><div><h1>Stock</h1><p class="sub">' + S.productos.length + ' productos · ' + nCrit + ' bajo el mínimo</p></div>' +
      '<div class="cab-acc"><button type="button" class="btn btn-primario" data-a="recepcion">Recibir mercadería</button><button type="button" class="btn" data-a="merma">Registrar merma</button></div></header>' +
      '<div class="filtros">' +
        '<label class="campo-buscar"><span class="sr">Buscar en el stock</span><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>' +
        '<input type="search" placeholder="Buscar producto o código" value="' + esc(filtroStock.q) + '" data-in="buscarStock" autocomplete="off"></label>' +
        '<div class="seg" role="group" aria-label="Mostrar">' +
          '<button type="button" data-a="modoStock" data-v="todos" aria-pressed="' + (filtroStock.modo === 'todos') + '">Todos</button>' +
          '<button type="button" data-a="modoStock" data-v="bajo" aria-pressed="' + (filtroStock.modo === 'bajo') + '">Bajo mínimo <span class="cuenta">' + nCrit + '</span></button>' +
        '</div>' +
        '<label class="campo campo-sel"><span class="sr">Categoría</span><select data-ch="catStock"><option value="">Todas las categorías</option>' +
          cats.map(function (c) { return '<option' + (filtroStock.cat === c ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('') + '</select></label>' +
      '</div>' +
      '<div id="lista-stock"></div>' +
    '</div>';
  }
  function pintarListaStock() {
    const cont = $('#lista-stock');
    if (!cont) return;
    const toks = norm(filtroStock.q).split(/\s+/).filter(Boolean);
    const lista = S.productos.filter(function (p) {
      if (filtroStock.modo === 'bajo' && !critico(p)) return false;
      if (filtroStock.cat && p.cat !== filtroStock.cat) return false;
      const t = norm(p.nombre + ' ' + p.cod);
      return toks.every(function (k) { return t.indexOf(k) >= 0; });
    });
    if (!lista.length) { cont.innerHTML = '<p class="vacio">Ningún producto calza con la búsqueda.</p>'; return; }
    cont.innerHTML = '<div class="tabla-stock" role="table" aria-label="Productos">' +
      '<div class="ts-fila ts-cab" role="row"><span role="columnheader">Producto</span><span role="columnheader">Stock</span><span role="columnheader">Mínimo</span><span role="columnheader">Precio</span><span role="columnheader">Estado</span></div>' +
      lista.map(function (p) {
        const est = p.stock === 0 ? ['rojo', 'Sin stock'] : critico(p) ? ['ambar', 'Reponer'] : ['verde', 'OK'];
        return '<button type="button" class="ts-fila" role="row" data-a="ficha" data-p="' + p.id + '">' +
          '<span class="ts-nom" role="cell"><strong>' + esc(p.nombre) + '</strong><small>' + p.cod + ' · ' + esc(p.cat) + ' · ' + esc(p.ubic) + '</small></span>' +
          '<span class="ts-stock" role="cell"><strong>' + cant(p.stock, p.u) + '</strong></span>' +
          '<span class="ts-min" role="cell"><small class="solo-movil">mín. </small>' + cant(p.min, p.u) + '</span>' +
          '<span class="ts-precio" role="cell">' + pesos(p.precio) + '</span>' +
          '<span class="ts-est" role="cell"><span class="etq etq-' + est[0] + '">' + est[1] + '</span></span>' +
        '</button>';
      }).join('') + '</div>';
  }
  function abrirFicha(pid) {
    const p = prod(pid);
    if (!p) return;
    const movs = S.kardex.filter(function (k) { return k.p === pid; }).slice(-40).reverse();
    const est = p.stock === 0 ? ['rojo', 'Sin stock'] : critico(p) ? ['ambar', 'Bajo el mínimo'] : ['verde', 'Stock suficiente'];
    const html = '<div class="ficha">' +
      '<p class="ficha-meta">' + p.cod + ' · ' + esc(p.cat) + ' · Ubicación: ' + esc(p.ubic) + '</p>' +
      '<div class="ficha-datos">' +
        '<div><span>Stock</span><strong>' + cant(p.stock, p.u) + '</strong><span class="etq etq-' + est[0] + '">' + est[1] + '</span></div>' +
        '<div><span>Precio público</span><strong>' + pesos(p.precio) + '</strong><small>Mayorista ' + pesos(p.mayor) + '</small></div>' +
        '<div><span>Costo</span><strong>' + pesos(p.costo) + '</strong><small>Margen ' + Math.round((1 - p.costo / (p.precio / 1.19)) * 100) + ' % sobre neto</small></div>' +
      '</div>' +
      '<form class="form-min" data-form="minimo" data-p="' + p.id + '"><label class="campo"><span>Stock mínimo (' + UNI[p.u][1] + ')</span><input type="text" inputmode="decimal" name="min" value="' + cantInput(p.min, p.u) + '"></label><button type="submit" class="btn">Guardar mínimo</button></form>' +
      '<div class="hoja-acc hoja-acc-izq"><button type="button" class="btn btn-primario" data-a="recepcion" data-p="' + p.id + '">Recibir</button><button type="button" class="btn" data-a="merma" data-p="' + p.id + '">Merma</button></div>' +
      '<h3 class="ficha-sub">Kardex <small>últimos movimientos</small></h3>' +
      '<table class="kardex"><thead><tr><th scope="col">Fecha</th><th scope="col">Movimiento</th><th scope="col" class="num">Cantidad</th><th scope="col" class="num">Saldo</th></tr></thead><tbody>' +
      movs.map(function (k) {
        return '<tr><td>' + fechaCorta(k.f) + '<small>' + hora(k.f) + '</small></td><td>' + (KARDEX_TXT[k.t] || k.t) + '<small>' + esc(k.r) + (k.n ? ' · ' + esc(k.n) : '') + '</small></td>' +
          '<td class="num ' + (k.c < 0 ? 'rojo' : 'verde') + '">' + (k.c > 0 ? '+' : '') + numTxt(k.c, esDec(p.u)) + '</td><td class="num">' + numTxt(k.s, esDec(p.u)) + '</td></tr>';
      }).join('') + '</tbody></table>' +
    '</div>';
    abrirHoja(p.nombre, html);
  }
  function opcionesProductos(sel) {
    const porCat = {};
    S.productos.forEach(function (p) { (porCat[p.cat] = porCat[p.cat] || []).push(p); });
    return '<option value="">Elija un producto</option>' + Object.keys(porCat).map(function (c) {
      return '<optgroup label="' + esc(c) + '">' + porCat[c].map(function (p) {
        return '<option value="' + p.id + '"' + (p.id === sel ? ' selected' : '') + '>' + esc(p.nombre) + ' (' + cant(p.stock, p.u) + ')</option>';
      }).join('') + '</optgroup>';
    }).join('');
  }
  function abrirRecepcion(pid) {
    volverAFicha = pid || null;
    const p = pid ? prod(pid) : null;
    abrirHoja('Recibir mercadería', '<form class="form" data-form="recepcion">' +
      '<label class="campo"><span>Producto</span><select name="p" required data-ch="prodForm">' + opcionesProductos(pid) + '</select></label>' +
      '<div class="campos-2"><label class="campo"><span>Cantidad recibida <em data-unidad>' + (p ? '(' + UNI[p.u][1] + ')' : '') + '</em></span><input name="c" type="text" inputmode="decimal" required autocomplete="off"' + (p ? ' autofocus' : '') + '></label>' +
      '<label class="campo"><span>Costo unitario</span><input name="costo" type="text" inputmode="numeric" value="' + (p ? miles(p.costo) : '') + '" autocomplete="off"></label></div>' +
      '<label class="campo"><span>Factura o guía (opcional)</span><input name="doc" type="text" maxlength="60" placeholder="Ej: Factura N° 18877" autocomplete="off"></label>' +
      '<p class="form-error" role="alert"></p>' +
      '<div class="hoja-acc"><button type="submit" class="btn btn-primario">Guardar recepción</button><button type="button" class="btn" data-a="cerrarHoja">Cancelar</button></div>' +
    '</form>');
  }
  function abrirMerma(pid) {
    volverAFicha = pid || null;
    const p = pid ? prod(pid) : null;
    abrirHoja('Registrar merma', '<form class="form" data-form="merma">' +
      '<label class="campo"><span>Producto</span><select name="p" required data-ch="prodForm">' + opcionesProductos(pid) + '</select></label>' +
      '<label class="campo"><span>Cantidad perdida <em data-unidad>' + (p ? '(' + UNI[p.u][1] + ')' : '') + '</em></span><input name="c" type="text" inputmode="decimal" required autocomplete="off"' + (p ? ' autofocus' : '') + '></label>' +
      '<label class="campo"><span>Motivo</span><select name="motivo">' + MOTIVOS_MERMA.map(function (m) { return '<option>' + m + '</option>'; }).join('') + '</select></label>' +
      '<label class="campo"><span>Detalle (opcional)</span><input name="nota" type="text" maxlength="80" autocomplete="off"></label>' +
      '<p class="form-error" role="alert"></p>' +
      '<div class="hoja-acc"><button type="submit" class="btn btn-primario">Guardar merma</button><button type="button" class="btn" data-a="cerrarHoja">Cancelar</button></div>' +
    '</form>');
  }
  function errorForm(form, txt) { const e = $('.form-error', form); e.textContent = txt; }
  function enviarRecepcion(form) {
    const p = prod(form.p.value);
    if (!p) return errorForm(form, 'Elija el producto que llegó.');
    const c = leerCant(form.c.value, p.u);
    if (c == null) return errorForm(form, esDec(p.u) ? 'Escriba una cantidad mayor que cero, por ejemplo 25 o 12,5.' : 'Escriba una cantidad entera mayor que cero.');
    let costo = p.costo;
    if (form.costo.value.trim()) {
      costo = leerPesos(form.costo.value);
      if (costo == null || costo <= 0) return errorForm(form, 'El costo debe ser un monto en pesos, sin decimales.');
    }
    const doc = form.doc.value.trim();
    const nota = costo !== p.costo ? 'Costo ' + pesos(p.costo) + ' → ' + pesos(costo) : '';
    mover(p.id, c, 'recepcion', doc || 'Recepción de mercadería', nota);
    p.costo = costo;
    guardar();
    render();
    avisar('Recepción guardada: +' + cant(c, p.u) + ' de ' + p.nombre + '. Ahora hay ' + cant(p.stock, p.u) + '.', 'ok');
    if (volverAFicha) abrirFicha(volverAFicha); else cerrarHoja();
  }
  function enviarMerma(form) {
    const p = prod(form.p.value);
    if (!p) return errorForm(form, 'Elija el producto.');
    const c = leerCant(form.c.value, p.u);
    if (c == null) return errorForm(form, 'Escriba una cantidad válida mayor que cero.');
    if (c > p.stock) return errorForm(form, 'No puede registrar más de lo que hay en stock (' + cant(p.stock, p.u) + ').');
    const nota = form.motivo.value + (form.nota.value.trim() ? ': ' + form.nota.value.trim() : '');
    mover(p.id, -c, 'merma', 'Merma', nota);
    guardar();
    render();
    avisar('Merma registrada: -' + cant(c, p.u) + ' de ' + p.nombre + '.', 'ok');
    if (volverAFicha) abrirFicha(volverAFicha); else cerrarHoja();
  }
  function enviarMinimo(form) {
    const p = prod(form.dataset.p);
    const s = String(form.min.value).trim();
    const c = s === '0' ? 0 : leerCant(s, p.u);
    if (c == null) { avisar('Escriba un mínimo válido.', 'error'); return; }
    p.min = c;
    guardar();
    render();
    avisar('Stock mínimo de ' + p.nombre + ': ' + cant(c, p.u) + '.', 'ok');
    abrirFicha(p.id);
  }

  /* ---------- DESPACHOS ---------- */
  function vDespachos() {
    const pend = despachosPendientes();
    const enCamino = pend.filter(function (p) { return p.estado === 'despacho'; }).length;
    const porConfirmar = S.pedidos.filter(function (p) { return p.estado === 'nuevo' && p.entrega === 'despacho'; }).length;
    const entregados = S.pedidos.filter(function (p) { return p.entrega === 'despacho' && p.estado === 'entregado' && p.entregado >= hoy0(); })
      .sort(function (a, b) { return b.entregado - a.entregado; });
    const cobrar = pend.filter(function (p) { return /recibir/.test(p.pago); }).reduce(function (s, p) { return s + p.tot; }, 0);
    return '<div class="pag">' +
      '<header class="pag-cab"><h1>Despachos de hoy</h1><p class="sub">' + pend.length + ' por entregar · ' + enCamino + ' en camino' + (cobrar ? ' · ' + pesos(cobrar) + ' por cobrar al recibir' : '') + '</p></header>' +
      (porConfirmar ? '<a class="nota-barra" href="#/pedidos">' + porConfirmar + (porConfirmar === 1 ? ' pedido nuevo con despacho espera' : ' pedidos nuevos con despacho esperan') + ' confirmación →</a>' : '') +
      (pend.length ? '<ol class="ruta">' + pend.map(function (p, i) {
        const cobra = /recibir/.test(p.pago);
        return '<li class="parada est-' + p.estado + '">' +
          '<span class="parada-num" aria-hidden="true">' + (i + 1) + '</span>' +
          '<div class="parada-info"><strong>' + esc(p.dir) + '</strong>' +
            '<p>' + esc(p.cli) + ' · ' + p.id + ' · ' + p.l.length + (p.l.length === 1 ? ' producto' : ' productos') + '</p>' +
            '<p class="' + (cobra ? 'ambar' : 'verde') + '">' + (cobra ? 'Cobrar ' + pesos(p.tot) + ' (' + esc(p.pago.toLowerCase()) + ')' : 'Pagado por ' + esc(p.pago.toLowerCase()) + ' · ' + pesos(p.tot)) + '</p>' +
            (p.nota ? '<p class="p-nota">«' + esc(p.nota) + '»</p>' : '') +
            '<span class="etq etq-' + p.estado + '">' + (p.estado === 'despacho' ? 'En camino desde las ' + hora(p.salio) : 'Preparando') + '</span>' +
          '</div>' +
          '<div class="parada-acc">' +
            (p.estado === 'preparando' ? '<button type="button" class="btn" data-a="pDespachar" data-id="' + p.id + '">Salió</button>' : '') +
            '<button type="button" class="btn btn-primario" data-a="rEntregar" data-id="' + p.id + '">Entregado</button>' +
            '<div class="orden"><button type="button" class="paso" data-a="rSubir" data-id="' + p.id + '" aria-label="Subir en la ruta"' + (i === 0 ? ' disabled' : '') + '>↑</button>' +
            '<button type="button" class="paso" data-a="rBajar" data-id="' + p.id + '" aria-label="Bajar en la ruta"' + (i === pend.length - 1 ? ' disabled' : '') + '>↓</button></div>' +
          '</div>' +
        '</li>';
      }).join('') + '</ol>' : '<p class="vacio">No quedan despachos pendientes. Buen trabajo.</p>') +
      (entregados.length ? '<section class="bloque entregados"><div class="bloque-cab"><h2>Entregados hoy <span class="cuenta">' + entregados.length + '</span></h2></div><ul class="filas">' +
        entregados.map(function (p) {
          return '<li><div class="fila"><span class="f-pri"><strong>' + esc(p.dir) + '</strong><small>' + esc(p.cli) + ' · ' + p.id + ' · entregado ' + relativo(p.entregado) + '</small></span><span class="f-sec">' + pesos(p.tot) + '</span></div></li>';
        }).join('') + '</ul></section>' : '') +
    '</div>';
  }
  function mover_ruta(id, dir) {
    const pend = despachosPendientes();
    pend.forEach(function (p, i) { p.orden = i + 1; });
    const i = pend.findIndex(function (p) { return p.id === id; });
    const j = i + dir;
    if (i < 0 || j < 0 || j >= pend.length) return;
    const t = pend[i].orden; pend[i].orden = pend[j].orden; pend[j].orden = t;
    guardar(); render();
  }
  function rEntregar(id) {
    const p = pedido(id);
    if (!p) return;
    if (p.estado === 'preparando') { p.estado = 'despacho'; p.salio = Date.now(); }
    pEntregar(id);
  }

  /* ---------- REPORTES ---------- */
  function vReportes() {
    const h0 = hoy0();
    const dias = [];
    for (let i = 6; i >= 0; i--) {
      const ini = h0 - i * DIA;
      const fin = ini + DIA;
      const vs = S.ventas.filter(function (v) { return v.f >= ini && v.f < fin; });
      dias.push({ ini: ini, tot: vs.reduce(function (s, v) { return s + v.tot; }, 0), n: vs.length });
    }
    const semana = dias.reduce(function (s, d) { return s + d.tot; }, 0);
    const nSemana = dias.reduce(function (s, d) { return s + d.n; }, 0);
    const antIni = h0 - 13 * DIA, antFin = h0 - 6 * DIA;
    const anterior = S.ventas.filter(function (v) { return v.f >= antIni && v.f < antFin; }).reduce(function (s, v) { return s + v.tot; }, 0);
    const varPct = anterior ? Math.round((semana / anterior - 1) * 100) : 0;
    const max = Math.max.apply(null, dias.map(function (d) { return d.tot; }).concat([1]));
    const top = masVendidos(30, 10);
    const maxTop = top.length ? top[0].tot : 1;

    const desde30 = Date.now() - 30 * DIA;
    const vendidos = {};
    S.ventas.forEach(function (v) { if (v.f >= desde30) v.l.forEach(function (l) { vendidos[l.p] = true; }); });
    S.pedidos.forEach(function (p) { if (p.descontado && p.estado !== 'cancelado' && p.confirmado >= desde30) p.l.forEach(function (l) { vendidos[l.p] = true; }); });
    const parada = S.productos.filter(function (p) { return p.stock > 0 && !vendidos[p.id]; })
      .map(function (p) { return { p: p, valor: Math.round(p.stock / 1000 * p.costo) }; })
      .sort(function (a, b) { return b.valor - a.valor; });
    const totParada = parada.reduce(function (s, x) { return s + x.valor; }, 0);

    return '<div class="pag">' +
      '<header class="pag-cab"><h1>Reportes</h1><p class="sub">Montos con IVA incluido.</p></header>' +
      '<div class="reportes">' +
      '<section class="bloque rep-semana"><div class="bloque-cab"><h2>Ventas de la semana</h2></div>' +
        '<p class="rep-cifra"><strong>' + pesos(semana) + '</strong> en ' + nSemana + ' ventas' +
          (anterior ? ' · <span class="' + (varPct >= 0 ? 'verde' : 'rojo') + '">' + (varPct >= 0 ? '+' : '') + varPct + ' % que la semana anterior</span>' : '') + '</p>' +
        '<ol class="barras">' + dias.map(function (d, i) {
          const alto = Math.max(2, Math.round(d.tot / max * 100));
          return '<li style="--alto:' + alto + '%"' + (i === 6 ? ' class="hoy"' : '') + '><span class="b-monto">' + (d.tot === 0 ? (i === 6 ? '$0' : 'Cerrado') : d.tot >= 1000000 ? (Math.round(d.tot / 100000) / 10).toString().replace('.', ',') + ' M' : Math.round(d.tot / 1000) + ' mil') + '</span>' +
            '<span class="b-barra" aria-hidden="true"></span><span class="b-dia">' + (i === 6 ? 'Hoy' : DIAS_C[new Date(d.ini).getDay()] + ' ' + new Date(d.ini).getDate()) + '</span>' +
            '<span class="sr">' + pesos(d.tot) + ' en ' + d.n + ' ventas</span></li>';
        }).join('') + '</ol>' +
        '<p class="rep-nota">Ticket promedio: ' + pesos(nSemana ? semana / nSemana : 0) + '</p>' +
      '</section>' +
      '<section class="bloque rep-top"><div class="bloque-cab"><h2>Más vendidos <small>últimos 30 días</small></h2></div>' +
        '<ol class="top">' + top.map(function (t) {
          const p = prod(t.p);
          return '<li><div class="top-txt"><strong>' + esc(p.nombre) + '</strong><small>' + cant(t.c, p.u) + '</small></div><span class="top-monto">' + pesos(t.tot) + '</span>' +
            '<span class="top-barra" aria-hidden="true" style="--ancho:' + Math.round(t.tot / maxTop * 100) + '%"></span></li>';
        }).join('') + '</ol>' +
      '</section>' +
      '<section class="bloque rep-parada"><div class="bloque-cab"><h2>Plata parada <small>sin ventas en 30 días</small></h2></div>' +
        (parada.length ? '<p class="rep-cifra"><strong>' + pesos(totParada) + '</strong> a costo, detenidos en ' + parada.length + (parada.length === 1 ? ' producto' : ' productos') + '</p>' +
        '<ul class="filas">' + parada.map(function (x) {
          return '<li><button type="button" class="fila" data-a="ficha" data-p="' + x.p.id + '"><span class="f-pri"><strong>' + esc(x.p.nombre) + '</strong><small>' + cant(x.p.stock, x.p.u) + ' en bodega · ' + esc(x.p.ubic) + '</small></span><span class="f-sec">' + pesos(x.valor) + '</span></button></li>';
        }).join('') + '</ul><p class="rep-nota">Ideas: ofrecerlos en la página, armar un pack o no volver a comprarlos.</p>' : '<p class="vacio">Todos los productos se vendieron en los últimos 30 días.</p>') +
      '</section>' +
      '</div></div>';
  }

  /* ---------- reiniciar ---------- */
  function reiniciar() {
    confirmar('¿Reiniciar la demo?', 'Se borran las ventas, pedidos y movimientos que hizo, y vuelven los datos de ejemplo de la Ferretería Don Ramón.', 'Sí, reiniciar', function () {
      try { localStorage.removeItem(KEY); } catch (e) { /* nada */ }
      S = FD.sembrar(Date.now());
      guardar();
      carro = carroVacio();
      filtroPedidos = 'nuevo';
      filtroStock.q = ''; filtroStock.modo = 'todos'; filtroStock.cat = '';
      cerrarHoja();
      if (location.hash !== '#/inicio') location.hash = '#/inicio'; else render();
      window.scrollTo(0, 0);
      avisar('Demo reiniciada con los datos de ejemplo.', 'ok');
    }, true);
  }

  /* ---------- eventos ---------- */
  const ACC = {
    cerrarHoja: cerrarHoja,
    confirmarSi: function () { const fn = pendienteConfirmar; pendienteConfirmar = null; if (fn) fn(); },
    reiniciar: reiniciar,
    agregar: function (b) { agregar(b.dataset.p); },
    lista: function (b) { carro.lista = b.dataset.v; pintarResultados(); pintarCarro(); },
    pago: function (b) { carro.pago = b.dataset.v; pintarCarro(); },
    mas: function (b) {
      const l = enCarro(b.dataset.p); const p = prod(b.dataset.p);
      if (l.c + 1000 > p.stock) { avisar('Solo hay ' + cant(p.stock, p.u) + ' de ' + p.nombre + '.', 'error'); return; }
      l.c += 1000; pintarCarro();
    },
    menos: function (b) {
      const l = enCarro(b.dataset.p);
      l.c -= 1000;
      if (l.c <= 0) carro.l = carro.l.filter(function (x) { return x !== l; });
      pintarCarro();
    },
    quitar: function (b) { carro.l = carro.l.filter(function (x) { return x.p !== b.dataset.p; }); pintarCarro(); },
    vaciar: function () { carro = Object.assign(carroVacio(), { lista: carro.lista }); pintarCarro(); },
    cobrar: cobrar,
    irCobro: function () { const c = $('#cobro'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'center' }); },
    imprimir: function () { window.print(); },
    filtroPed: function (b) { filtroPedidos = b.dataset.v; render(); },
    simular: simular,
    pConfirmar: function (b) { pConfirmar(b.dataset.id); },
    pDespachar: function (b) { pDespachar(b.dataset.id); },
    pEntregar: function (b) { pEntregar(b.dataset.id); },
    pCancelar: function (b) { pCancelar(b.dataset.id); },
    rEntregar: function (b) { rEntregar(b.dataset.id); },
    rSubir: function (b) { mover_ruta(b.dataset.id, -1); },
    rBajar: function (b) { mover_ruta(b.dataset.id, 1); },
    ficha: function (b) { abrirFicha(b.dataset.p); },
    recepcion: function (b) { abrirRecepcion(b.dataset.p); },
    merma: function (b) { abrirMerma(b.dataset.p); },
    modoStock: function (b) { filtroStock.modo = b.dataset.v; render(); },
    verCriticos: function () { filtroStock.modo = 'bajo'; filtroStock.cat = ''; filtroStock.q = ''; if (ruta() === 'stock') render(); else location.hash = '#/stock'; }
  };

  document.addEventListener('click', function (e) {
    const fondo = $('#hoja');
    if (e.target === fondo) { cerrarHoja(); return; }
    const b = e.target.closest('[data-a]');
    if (!b || b.disabled) return;
    const fn = ACC[b.dataset.a];
    if (fn) { e.preventDefault(); fn(b, e); }
  });
  document.addEventListener('input', function (e) {
    const t = e.target;
    const k = t.dataset && t.dataset.in;
    if (!k) return;
    if (k === 'buscarVenta') pintarResultados();
    else if (k === 'buscarStock') { filtroStock.q = t.value; pintarListaStock(); }
    else if (k === 'recibe') { carro.recibe = t.value; const v = $('#vuelto'); if (v) v.innerHTML = vueltoTxt(leerPesos(t.value), totalCarro()); }
    else if (k === 'cli') carro.cli = t.value;
  });
  document.addEventListener('change', function (e) {
    const t = e.target;
    const k = t.dataset && t.dataset.ch;
    if (!k) return;
    if (k === 'cant') {
      const l = enCarro(t.dataset.p); const p = prod(t.dataset.p);
      const c = leerCant(t.value, p.u);
      if (c == null) avisar(esDec(p.u) ? 'Cantidad no válida. Use números, por ejemplo 12,5.' : 'Cantidad no válida. Este producto se vende por unidad entera.', 'error');
      else if (c > p.stock) avisar('Solo hay ' + cant(p.stock, p.u) + ' de ' + p.nombre + '.', 'error');
      else l.c = c;
      pintarCarro();
    } else if (k === 'catStock') { filtroStock.cat = t.value; pintarListaStock(); }
    else if (k === 'prodForm') {
      const p = prod(t.value); const form = t.form;
      const u = $('[data-unidad]', form); if (u) u.textContent = p ? '(' + UNI[p.u][1] + ')' : '';
      if (form.costo && p) form.costo.value = miles(p.costo);
    }
  });
  document.addEventListener('submit', function (e) {
    const f = e.target;
    const k = f.dataset.form;
    if (!k) return;
    e.preventDefault();
    if (k === 'recepcion') enviarRecepcion(f);
    else if (k === 'merma') enviarMerma(f);
    else if (k === 'minimo') enviarMinimo(f);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !$('#hoja').hidden) { cerrarHoja(); return; }
    if (e.key === 'Enter' && e.target.id === 'q') {
      const res = buscar(e.target.value, 1);
      if (res.length && res[0].stock > 0) { e.preventDefault(); agregar(res[0].id); }
    }
    if (e.key === 'Tab' && !$('#hoja').hidden) {
      const foc = $$('#hoja button, #hoja a[href], #hoja input, #hoja select').filter(function (x) { return !x.disabled && x.offsetParent !== null; });
      if (!foc.length) return;
      const primero = foc[0], ultimo = foc[foc.length - 1];
      if (e.shiftKey && document.activeElement === primero) { e.preventDefault(); ultimo.focus(); }
      else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primero.focus(); }
    }
  });
  window.addEventListener('hashchange', function () { cerrarHoja(); render(); window.scrollTo(0, 0); });
  window.addEventListener('storage', function (e) { if (e.key === KEY) { S = cargar(); render(); } });

  render();
  // Refresca los «hace N min» cada minuto si no hay nada abierto.
  setInterval(function () {
    const act = document.activeElement;
    if ($('#hoja').hidden && !(act && /INPUT|SELECT|TEXTAREA/.test(act.tagName)) && ruta() !== 'vender') render();
  }, 60000);
})();
