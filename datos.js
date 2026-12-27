/* Datos de ejemplo de la demo de SENTRY Ferretería.
   Negocio inventado: «Ferretería Don Ramón». Precios en pesos chilenos con IVA incluido.
   Las cantidades de stock se guardan en milésimas (1 m = 1000) para que metros y kilos no pierdan decimales. */
'use strict';
(function () {
  // [código, nombre, categoría, unidad, precio público, precio mayorista, costo, stock actual, stock mínimo, peso de venta, ubicación]
  const CATALOGO = [
    ['CEM25', 'Cemento especial saco 25 kg', 'Construcción', 'saco', 6490, 5990, 4780, 38, 20, 10, 'Patio'],
    ['MOR25', 'Mortero de pega saco 25 kg', 'Construcción', 'saco', 4990, 4590, 3550, 22, 10, 4, 'Patio'],
    ['YES25', 'Yeso en polvo saco 25 kg', 'Construcción', 'saco', 5290, 4890, 3800, 14, 8, 2, 'Patio'],
    ['ARF25', 'Arena fina saco 25 kg', 'Construcción', 'saco', 2490, 2190, 1600, 30, 15, 5, 'Patio'],
    ['FIE08', 'Fierro estriado 8 mm x 6 m', 'Construcción', 'un', 4290, 3950, 3100, 60, 30, 3, 'Patio'],
    ['ALA18', 'Alambre negro recocido N° 18', 'Construcción', 'kg', 2990, 2690, 2050, 18.5, 10, 3, 'Bodega A'],
    ['CLA3P', 'Clavo corriente 3"', 'Construcción', 'kg', 2490, 2250, 1690, 24.2, 10, 5, 'Mesón'],
    ['MAL26', 'Malla electrosoldada 2,6 x 5 m', 'Construcción', 'un', 17990, 16490, 13200, 9, 4, 1, 'Patio'],
    ['TVO114', 'Tornillo volcanita 6 x 1 1/4" (caja 100)', 'Fijaciones', 'caja', 2990, 2690, 1950, 26, 10, 6, 'Mesón'],
    ['TAU12', 'Tornillo autoperforante techo 12 x 2" (caja 100)', 'Fijaciones', 'caja', 9990, 9190, 7100, 11, 5, 2, 'Mesón'],
    ['TAR08', 'Tarugo plástico 8 mm (bolsa 100)', 'Fijaciones', 'bolsa', 2290, 1990, 1450, 19, 8, 4, 'Mesón'],
    ['PER38', 'Perno coche 3/8 x 3" con tuerca', 'Fijaciones', 'un', 390, 350, 230, 140, 50, 3, 'Mesón'],
    ['PVC110', 'Tubo PVC sanitario 110 mm x 6 m', 'Gasfitería', 'un', 12990, 11990, 9400, 3, 6, 3, 'Patio'],
    ['PVC20', 'Tubo PVC hidráulico 20 mm x 6 m', 'Gasfitería', 'un', 3990, 3650, 2800, 24, 10, 3, 'Patio'],
    ['COD110', 'Codo PVC sanitario 110 mm x 90°', 'Gasfitería', 'un', 1690, 1490, 1050, 31, 12, 3, 'Bodega B'],
    ['ADH240', 'Adhesivo para PVC 240 cc', 'Gasfitería', 'un', 4590, 4190, 3200, 12, 6, 3, 'Bodega B'],
    ['TEF34', 'Cinta teflón 3/4"', 'Gasfitería', 'un', 590, 490, 300, 0, 20, 6, 'Mesón'],
    ['LLP12', 'Llave de paso bronce 1/2"', 'Gasfitería', 'un', 7990, 7290, 5600, 8, 4, 2, 'Bodega B'],
    ['FLX40', 'Flexible lavaplatos 1/2" x 40 cm', 'Gasfitería', 'un', 2990, 2690, 1900, 15, 6, 3, 'Bodega B'],
    ['COB12', 'Cañería de cobre 1/2" tipo L', 'Gasfitería', 'm', 8990, 8290, 6700, 21.5, 12, 1, 'Bodega B'],
    ['CAB15', 'Cable NYA 1,5 mm² rojo', 'Electricidad', 'm', 490, 430, 310, 186, 100, 5, 'Bodega A'],
    ['CAB25', 'Cable NYA 2,5 mm² negro', 'Electricidad', 'm', 690, 610, 450, 35, 100, 5, 'Bodega A'],
    ['INT01', 'Interruptor simple 9/12', 'Electricidad', 'un', 2490, 2250, 1600, 22, 8, 3, 'Vitrina'],
    ['ENC02', 'Enchufe doble 10 A', 'Electricidad', 'un', 2990, 2690, 1900, 17, 8, 3, 'Vitrina'],
    ['LED09', 'Ampolleta LED 9 W E27 luz cálida', 'Electricidad', 'un', 1490, 1290, 850, 4, 12, 6, 'Vitrina'],
    ['AUT16', 'Automático 1 x 16 A', 'Electricidad', 'un', 4990, 4590, 3500, 9, 4, 2, 'Vitrina'],
    ['HUA20', 'Huincha aisladora 20 m', 'Electricidad', 'un', 890, 790, 520, 28, 10, 4, 'Mesón'],
    ['LAT1G', 'Látex blanco 1 galón', 'Pinturas', 'gl', 12990, 11990, 9300, 16, 8, 4, 'Pasillo 2'],
    ['ESM1G', 'Esmalte sintético verde inglés 1 galón', 'Pinturas', 'gl', 18990, 17490, 13800, 6, 2, 0, 'Pasillo 2'],
    ['BRO2P', 'Brocha 2"', 'Pinturas', 'un', 1990, 1790, 1200, 23, 10, 4, 'Pasillo 2'],
    ['ROD23', 'Rodillo 23 cm con marco', 'Pinturas', 'un', 4490, 4090, 3100, 12, 5, 3, 'Pasillo 2'],
    ['AGU1L', 'Aguarrás 1 litro', 'Pinturas', 'un', 3290, 2990, 2300, 14, 6, 2, 'Pasillo 2'],
    ['LIJ120', 'Lija al agua N° 120 (pliego)', 'Pinturas', 'un', 490, 420, 260, 85, 30, 4, 'Pasillo 2'],
    ['PAS5K', 'Pasta muro 5 kg', 'Pinturas', 'un', 6990, 6390, 5000, 10, 5, 2, 'Pasillo 2'],
    ['MAR16', 'Martillo carpintero 16 oz', 'Herramientas', 'un', 8990, 8190, 6100, 7, 3, 2, 'Vitrina'],
    ['HUI05', 'Huincha de medir 5 m', 'Herramientas', 'un', 3990, 3590, 2600, 12, 5, 2, 'Vitrina'],
    ['DES06', 'Juego de destornilladores 6 piezas', 'Herramientas', 'un', 7990, 7290, 5300, 6, 3, 1, 'Vitrina'],
    ['ALI08', 'Alicate universal 8"', 'Herramientas', 'un', 6990, 6390, 4700, 5, 3, 1, 'Vitrina'],
    ['TAL13', 'Taladro percutor 13 mm 650 W', 'Herramientas', 'un', 49990, 46990, 36500, 3, 1, 0, 'Vitrina'],
    ['DIS45', 'Disco de corte metal 4 1/2"', 'Herramientas', 'un', 990, 850, 560, 6, 20, 5, 'Mesón'],
    ['BRC08', 'Broca para concreto 8 mm', 'Herramientas', 'un', 1490, 1290, 850, 18, 8, 3, 'Mesón'],
    ['CAR80', 'Carretilla 80 L rueda neumática', 'Herramientas', 'un', 49990, 46990, 37200, 2, 1, 0, 'Patio'],
    ['ESC05', 'Escalera tijera aluminio 5 peldaños', 'Herramientas', 'un', 54990, 51990, 41000, 2, 1, 0, 'Patio'],
    ['PAL01', 'Pala punta huevo mango largo', 'Herramientas', 'un', 11990, 10990, 8200, 6, 3, 1, 'Patio'],
    ['GUA01', 'Guantes de cabritilla', 'Herramientas', 'par', 2990, 2690, 1800, 20, 8, 3, 'Mesón'],
    ['SIL280', 'Silicona transparente 280 ml', 'Herramientas', 'un', 3490, 3190, 2300, 2, 6, 3, 'Mesón'],
    ['CAN40', 'Candado de bronce 40 mm', 'Herramientas', 'un', 5990, 5490, 4000, 8, 4, 1, 'Vitrina'],
    ['CAD06', 'Cadena galvanizada 6 mm', 'Herramientas', 'm', 2990, 2690, 2100, 14.5, 5, 0, 'Bodega A'],
    ['MAN12', 'Manguera de jardín 1/2"', 'Herramientas', 'm', 690, 620, 430, 47, 25, 2, 'Bodega A']
  ];

  const DEC = { m: true, kg: true };
  const DIA = 86400000;
  const MIN = 60000;

  const CLIENTES = ['Marcela R.', 'Maestro Luis C.', 'Patricia V.', 'Héctor M.', 'Camila S.', 'Jorge P.', 'Rosa A.',
    'Iván T.', 'Gloria F.', 'Andrés L.', 'Sergio N.', 'Verónica D.', 'Maestro Pedro G.', 'Daniela O.', 'Raúl B.', 'Carmen H.'];
  const CALLES = ['Los Aromos 1520', 'Pasaje El Roble 342', 'Av. Las Acacias 2210', 'Los Quillayes 87', 'Calle Nueva 455',
    'Los Maitenes 1210', 'El Peumo 66', 'Pasaje Los Copihues 903', 'Los Boldos 1734', 'Las Araucarias 518', 'El Litre 270', 'Los Espinos 1045'];
  const PAGOS_PEDIDO = ['Transferencia', 'Efectivo al recibir', 'Tarjeta al recibir'];

  function prng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function inicioDia(ms) { const d = new Date(ms); d.setHours(0, 0, 0, 0); return d.getTime(); }

  function nuevosProductos() {
    return CATALOGO.map(function (c) {
      return {
        id: c[0], cod: c[0], nombre: c[1], cat: c[2], u: c[3], precio: c[4], mayor: c[5], costo: c[6],
        stock: Math.round(c[7] * 1000), min: Math.round(c[8] * 1000), peso: c[9], ubic: c[10]
      };
    });
  }

  // Cantidad típica de una venta, en milésimas.
  function cantTipica(p, rnd) {
    const pick = function (a) { return a[Math.floor(rnd() * a.length)]; };
    let v;
    if (p.u === 'm') v = p.precio < 1000 ? pick([5, 10, 10, 15, 20, 25, 50]) : pick([1, 1.5, 2, 3, 4, 6]);
    else if (p.u === 'kg') v = pick([0.5, 1, 1, 1.5, 2, 3]);
    else if (p.u === 'saco') v = pick([1, 1, 2, 2, 3, 4, 6, 10]);
    else if (p.precio < 1000) v = pick([2, 4, 5, 6, 10]);
    else if (p.precio < 5000) v = pick([1, 1, 1, 2, 2, 3]);
    else v = 1;
    return Math.round(v * 1000);
  }

  function cantRecepcion(p) {
    if (p.u === 'saco') return 40000;
    if (p.u === 'm') return p.precio < 1000 ? 200000 : 30000;
    if (p.u === 'kg') return 25000;
    if (p.precio < 1000) return 100000;
    if (p.precio < 5000) return 24000;
    return 6000;
  }

  function lineas(porId, items, lista) {
    return items.map(function (it) {
      const p = porId[it[0]];
      const c = Math.round(it[1] * 1000);
      const pu = lista === 'mayor' ? p.mayor : p.precio;
      return { p: p.id, nom: p.nombre, u: p.u, c: c, pu: pu, tot: Math.round(pu * c / 1000) };
    });
  }

  function suma(ls) { return ls.reduce(function (s, l) { return s + l.tot; }, 0); }

  function sembrar(ahora) {
    const rnd = prng(20261227);
    const int = function (n) { return Math.floor(rnd() * n); };
    const productos = nuevosProductos();
    const porId = {};
    productos.forEach(function (p) { porId[p.id] = p; });
    const hoy0 = inicioDia(ahora);
    const eventos = [];
    const ventas = [];
    const vendibles = productos.filter(function (p) { return p.peso > 0; });
    const pesoTotal = vendibles.reduce(function (s, p) { return s + p.peso; }, 0);

    function elegir(excluir) {
      for (let intento = 0; intento < 20; intento++) {
        let r = rnd() * pesoTotal;
        for (const p of vendibles) { r -= p.peso; if (r <= 0) { if (!excluir[p.id]) return p; break; } }
      }
      return null;
    }
    function pagoMeson() {
      const r = rnd();
      return r < 0.36 ? 'Efectivo' : r < 0.72 ? 'Débito' : r < 0.82 ? 'Crédito' : 'Transferencia';
    }

    // Historial de ventas: 30 días hacia atrás y lo que va de hoy.
    for (let d = 30; d >= 0; d--) {
      const base = hoy0 - d * DIA;
      const fd = new Date(base);
      const dow = fd.getDay();
      // 25 de diciembre y 1 de enero el local está cerrado.
      if (d > 0 && ((fd.getMonth() === 11 && fd.getDate() === 25) || (fd.getMonth() === 0 && fd.getDate() === 1))) continue;
      let apertura = base + 8.5 * 3600000;
      let cierre = dow === 0 ? base + 14 * 3600000 : base + 19.5 * 3600000;
      let n = dow === 0 ? 8 + int(5) : dow === 6 ? 20 + int(9) : 15 + int(10);
      if (d === 0) {
        cierre = Math.min(ahora - 6 * MIN, base + 20 * 3600000);
        if (cierre - apertura < 3600000) apertura = base + 5 * MIN;
        n = cierre > apertura ? Math.min(14, Math.max(1, Math.round((cierre - apertura) / 3600000 * 1.6))) : 0;
      }
      for (let i = 0; i < n; i++) {
        const f = Math.round(apertura + rnd() * (cierre - apertura));
        const nl = rnd() < 0.45 ? 1 : rnd() < 0.6 ? 2 : rnd() < 0.7 ? 3 : 4;
        const lista = rnd() < 0.15 ? 'mayor' : 'publico';
        const usados = {};
        const items = [];
        for (let k = 0; k < nl; k++) {
          const p = elegir(usados);
          if (!p) continue;
          usados[p.id] = true;
          items.push([p.id, cantTipica(p, rnd) / 1000]);
        }
        if (!items.length) continue;
        const r = rnd();
        const origen = d > 0 ? (r < 0.85 ? 'Mesón' : r < 0.95 ? 'Página web' : 'WhatsApp') : 'Mesón';
        const l = lineas(porId, items, lista);
        const v = { f: f, l: l, tot: suma(l), lista: lista, pago: origen === 'Mesón' ? pagoMeson() : 'Transferencia', origen: origen, cli: '' };
        ventas.push(v);
        l.forEach(function (li) { eventos.push({ f: f, p: li.p, c: -li.c, t: 'venta', venta: v }); });
      }
    }

    // Recepciones de mercadería cada 7 a 12 días.
    vendibles.forEach(function (p) {
      let d = 28 - int(8);
      while (d > 0) {
        const f = hoy0 - d * DIA + 10 * 3600000 + int(180) * MIN;
        eventos.push({ f: f, p: p.id, c: cantRecepcion(p), t: 'recepcion', r: 'Factura N° ' + (18200 + int(800)), n: '' });
        d -= 7 + int(6);
      }
    });

    // Mermas.
    [['CEM25', 1, 12, 'Saco roto'], ['LED09', 2, 6, 'Ampolletas quebradas'], ['LAT1G', 1, 9, 'Tarro abollado, filtraba'], ['DIS45', 3, 3, 'Discos trizados']]
      .forEach(function (m) {
        eventos.push({ f: hoy0 - m[2] * DIA + 17 * 3600000, p: m[0], c: -m[1] * 1000, t: 'merma', r: 'Merma', n: m[3] });
      });

    // Pedidos de hoy (página web y WhatsApp).
    const pedidos = [];
    const plantillas = [
      // n, origen, cliente, entrega, dirección, items, pago, nota, estado, creado, confirmado, salió, entregado (minutos atrás)
      [451, 'Página web', 'Andrés L.', 'despacho', 'Pasaje Los Copihues 903', [['LAT1G', 1], ['LIJ120', 6], ['PAS5K', 1]], 'Transferencia', '', 'entregado', 360, 350, 300, 270],
      [452, 'Página web', 'Iván T.', 'despacho', 'Calle Nueva 455', [['MOR25', 4], ['ARF25', 4]], 'Transferencia', 'Dejar en el portón', 'entregado', 300, 290, 240, 200],
      [453, 'WhatsApp', 'Gloria F.', 'retiro', '', [['GUA01', 2], ['MAN12', 15]], 'Efectivo al retirar', '', 'entregado', 260, 250, 245, 220],
      [454, 'Página web', 'Jorge P.', 'despacho', 'Los Maitenes 1210', [['CEM25', 6], ['FIE08', 4], ['ALA18', 1.5]], 'Transferencia', 'Es para una obra, llamar al llegar', 'despacho', 150, 140, 30, 0],
      [455, 'WhatsApp', 'Rosa A.', 'despacho', 'El Peumo 66', [['LED09', 4], ['SIL280', 1]], 'Efectivo al recibir', '', 'despacho', 130, 120, 25, 0],
      [456, 'WhatsApp', 'Héctor M.', 'despacho', 'Av. Las Acacias 2210', [['PVC20', 4], ['ADH240', 1], ['FLX40', 2]], 'Efectivo al recibir', 'Casa esquina, reja verde', 'preparando', 70, 55, 0, 0],
      [457, 'Página web', 'Camila S.', 'despacho', 'Los Quillayes 87', [['CAB15', 25], ['INT01', 2], ['ENC02', 2], ['HUA20', 1]], 'Transferencia', '', 'preparando', 95, 80, 0, 0],
      [458, 'Página web', 'Patricia V.', 'despacho', 'Pasaje El Roble 342', [['LAT1G', 2], ['ROD23', 1], ['BRO2P', 2]], 'Tarjeta al recibir', '', 'nuevo', 23, 0, 0, 0],
      [459, 'WhatsApp', 'Maestro Luis C.', 'retiro', '', [['TVO114', 2], ['TAR08', 1], ['BRC08', 2]], 'Efectivo al retirar', 'Paso a buscarlo a las 5', 'nuevo', 11, 0, 0, 0],
      [460, 'Página web', 'Marcela R.', 'despacho', 'Los Aromos 1520', [['CEM25', 3], ['ARF25', 2]], 'Transferencia', 'Por favor antes de las 14:00', 'nuevo', 4, 0, 0, 0]
    ];
    const ordenRuta = { 454: 1, 455: 2, 456: 3, 457: 4, 451: 1, 452: 2 };
    plantillas.forEach(function (t) {
      const l = lineas(porId, t[5], 'publico');
      const ped = {
        id: 'P-0' + t[0], n: t[0], origen: t[1], cli: t[2], entrega: t[3], dir: t[4], l: l, tot: suma(l), pago: t[6], nota: t[7],
        estado: t[8], creado: ahora - t[9] * MIN, confirmado: t[10] ? ahora - t[10] * MIN : 0, salio: t[11] ? ahora - t[11] * MIN : 0,
        entregado: t[12] ? ahora - t[12] * MIN : 0, descontado: !!t[10], orden: ordenRuta[t[0]] || 0, ventaN: 0
      };
      pedidos.push(ped);
      if (ped.descontado) {
        l.forEach(function (li) { eventos.push({ f: ped.confirmado, p: li.p, c: -li.c, t: 'pedido', r: 'Pedido ' + ped.id, n: '' }); });
      }
      if (ped.estado === 'entregado') {
        const v = { f: ped.entregado, l: l, tot: ped.tot, lista: 'publico', pago: ped.pago, origen: ped.origen, cli: ped.cli, pedido: ped.id };
        ventas.push(v);
        ped.venta = v;
      }
    });

    // Numerar ventas en orden.
    ventas.sort(function (a, b) { return a.f - b.f; });
    let nVenta = 8213;
    ventas.forEach(function (v, i) { v.n = ++nVenta; v.id = 'V' + v.n; });
    pedidos.forEach(function (p) { if (p.venta) { p.ventaN = p.venta.n; delete p.venta; } });
    eventos.forEach(function (e) {
      if (e.venta) {
        e.r = 'Venta N° ' + e.venta.n + (e.venta.origen === 'Mesón' ? '' : ' · ' + e.venta.origen);
        e.n = '';
        delete e.venta;
      }
    });

    // Recorrer hacia atrás desde el stock actual para que el kardex cuadre y nunca quede negativo.
    eventos.sort(function (a, b) { return a.f - b.f; });
    const saldo = {};
    productos.forEach(function (p) { saldo[p.id] = p.stock; });
    for (let i = eventos.length - 1; i >= 0; i--) {
      const e = eventos[i];
      if (e.c > 0 && saldo[e.p] - e.c < 0) e.c = saldo[e.p];
      e.s = saldo[e.p];
      saldo[e.p] -= e.c;
    }
    const kardex = [];
    let k = 0;
    const fIni = hoy0 - 31 * DIA + 8 * 3600000;
    productos.forEach(function (p) {
      kardex.push({ id: ++k, p: p.id, f: fIni, t: 'inicial', c: saldo[p.id], s: saldo[p.id], r: 'Inventario inicial', n: '' });
    });
    eventos.forEach(function (e) {
      if (e.c === 0) return;
      kardex.push({ id: ++k, p: e.p, f: e.f, t: e.t, c: e.c, s: e.s, r: e.r || '', n: e.n || '' });
    });

    return {
      v: 1, creado: ahora, productos: productos, ventas: ventas, pedidos: pedidos, kardex: kardex,
      seq: { venta: nVenta, pedido: 460, k: k }
    };
  }

  // Pedido nuevo de ejemplo (botón «Simular pedido nuevo»).
  function pedidoAleatorio(S, ahora) {
    const rnd = Math.random;
    const pick = function (a) { return a[Math.floor(rnd() * a.length)]; };
    const disponibles = S.productos.filter(function (p) { return p.peso > 0 && p.stock >= 3000; });
    const items = [];
    const usados = {};
    const nl = 1 + Math.floor(rnd() * 3);
    for (let i = 0; i < nl * 3 && items.length < nl; i++) {
      const p = pick(disponibles);
      if (!p || usados[p.id]) continue;
      let c = cantTipica(p, rnd);
      if (c > p.stock / 2) c = DEC[p.u] ? Math.floor(p.stock / 2000) * 1000 || 500 : 1000;
      usados[p.id] = true;
      items.push([p.id, c / 1000]);
    }
    const porId = {};
    S.productos.forEach(function (p) { porId[p.id] = p; });
    const l = lineas(porId, items, 'publico');
    const n = ++S.seq.pedido;
    const despacho = rnd() < 0.75;
    return {
      id: 'P-0' + n, n: n, origen: rnd() < 0.7 ? 'Página web' : 'WhatsApp', cli: pick(CLIENTES), entrega: despacho ? 'despacho' : 'retiro',
      dir: despacho ? pick(CALLES) : '', l: l, tot: suma(l), pago: despacho ? pick(PAGOS_PEDIDO) : pick(['Transferencia', 'Efectivo al retirar']),
      nota: '', estado: 'nuevo', creado: ahora, confirmado: 0, salio: 0, entregado: 0, descontado: false, orden: 0, ventaN: 0
    };
  }

  window.FD = { sembrar: sembrar, pedidoAleatorio: pedidoAleatorio, DEC: DEC, inicioDia: inicioDia };
})();
