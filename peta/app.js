(function () {
  "use strict";
  var C = window.PETA_CONFIG || {};

  // ---------- Isi teks dari config ----------
  function get(path) {
    return path.split(".").reduce(function (o, k) { return o == null ? o : o[k]; }, C);
  }
  function isiTeks(el, teks) {
    teks = teks == null ? "" : String(teks);
    if (teks.charAt(0) === "[") {
      el.innerHTML = "";
      var s = document.createElement("span");
      s.className = "isi"; s.textContent = teks;
      el.appendChild(s);
    } else el.textContent = teks;
  }
  document.querySelectorAll("[data-cfg]").forEach(function (el) { isiTeks(el, get(el.dataset.cfg)); });
  document.querySelectorAll("[data-cfg-list]").forEach(function (ul) {
    (get(ul.dataset.cfgList) || []).forEach(function (t) {
      var li = document.createElement("li"); isiTeks(li, t); ul.appendChild(li);
    });
  });
  // Kontak komunitas trail (tab motor)
  var kk = (C.motor || {}).kontakKomunitas;
  if (kk && kk.nomor) {
    var digit = String(kk.nomor).replace(/[^0-9]/g, "");
    var intl = digit.charAt(0) === "0" ? "62" + digit.slice(1) : digit;
    document.getElementById("kkNama").textContent = kk.nama || "";
    document.getElementById("kkPeran").textContent = kk.peran || "";
    document.getElementById("kkWa").href = "https://wa.me/" + intl;
    document.getElementById("kkTel").href = "tel:+" + intl;
    document.getElementById("kontakKomunitas").hidden = false;
  }

  var kontakUl = document.getElementById("kontak");
  (C.kontak || []).forEach(function (k) {
    var li = document.createElement("li");
    var n = document.createElement("span"); n.textContent = k.nama; li.appendChild(n);
    if (String(k.nomor).charAt(0) === "[") {
      var s = document.createElement("span"); isiTeks(s, k.nomor); li.appendChild(s);
    } else {
      var a = document.createElement("a");
      a.href = "tel:" + String(k.nomor).replace(/[^0-9+]/g, "");
      a.textContent = k.nomor; li.appendChild(a);
    }
    kontakUl.appendChild(li);
  });

  var adaDraf = C.status !== "disepakati";

  // ---------- Peta ----------
  var map = L.map("map", { zoomControl: true });
  var osm = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19, attribution: "© OpenStreetMap"
  });
  var satelit = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
    maxZoom: 19, attribution: "© Esri"
  });
  osm.addTo(map);
  var pakaiSatelit = false;
  var btnLayer = document.getElementById("btnLayer");
  btnLayer.onclick = function () {
    pakaiSatelit = !pakaiSatelit;
    if (pakaiSatelit) { map.removeLayer(osm); satelit.addTo(map); btnLayer.textContent = "Peta"; }
    else { map.removeLayer(satelit); osm.addTo(map); btnLayer.textContent = "Satelit"; }
  };

  // Gaya per jenis fitur
  var WARNA = { jalan: "#d4860b", motor: "#1f6fd1" };
  function gayaGaris(tab, p) {
    var draf = p.status === "draf";
    if (p.jenis === "larangan") {
      var w = /lembah/i.test(p.nama || "") ? "#7b3fe4" : /pejalan|makam/i.test(p.nama || "") ? "#ef8c00" : "#c62828";
      return { color: w, weight: 2, fillColor: w, fillOpacity: 0.25, dashArray: draf ? "6 6" : null };
    }
    if (p.jenis === "tanjakan") return { color: WARNA.motor, weight: 6, opacity: 0.95, lineCap: "round" };
    if (tab === "motor" && p.jenis === "jalur") return { color: "#7fa8e0", weight: 5, opacity: 0.95, dashArray: draf ? "10 8" : null };
    return { color: WARNA[tab], weight: 6, opacity: 0.95, dashArray: draf ? "10 8" : null };
  }
  var IKON = { rawan: "!", titik: "", papan: "QR", mulai: "▶", main: "" };
  function ikon(p, i) {
    var j = IKON.hasOwnProperty(p.jenis) ? p.jenis : "titik";
    var label = (j === "titik" || j === "main") ? (p.no || i) : IKON[j];
    var size = j === "titik" ? 22 : j === "main" ? 24 : 26;
    return L.divIcon({ className: "", html: '<div class="mk ' + j + '">' + label + "</div>", iconSize: [size, size], iconAnchor: [size / 2, size / 2] });
  }
  var NAMA_JENIS = { jalur: "Jalur", larangan: "Zona dilarang", rawan: "Titik rawan", titik: "Percabangan / penanda", papan: "Papan QR", mulai: "Titik awal", tanjakan: "Tanjakan (hill climb)", main: "Titik main hill climb" };
  function popup(p) {
    var d = document.createElement("div");
    var h = document.createElement("b"); h.textContent = p.nama || NAMA_JENIS[p.jenis] || "Titik"; d.appendChild(h);
    [["Jenis", NAMA_JENIS[p.jenis]], ["Alasan", p.alasan], ["Keterangan", p.catatan]].forEach(function (r) {
      if (!r[1]) return;
      var x = document.createElement("div"); x.textContent = r[0] + ": " + r[1]; d.appendChild(x);
    });
    if (p.status === "draf") {
      var st = document.createElement("div");
      st.style.marginTop = "4px"; st.style.fontSize = "12px";
      st.textContent = "⚠️ Draf, belum diverifikasi";
      d.appendChild(st);
    }
    return d;
  }

  // Jarak (km) dari semua garis berjenis "jalur"
  function panjangKm(fc) {
    var total = 0;
    (fc.features || []).forEach(function (f) {
      if (!f.geometry || (f.properties || {}).jenis !== "jalur") return;
      var g = f.geometry, garis = g.type === "LineString" ? [g.coordinates] : g.type === "MultiLineString" ? g.coordinates : [];
      garis.forEach(function (c) {
        for (var i = 1; i < c.length; i++) total += map.distance([c[i - 1][1], c[i - 1][0]], [c[i][1], c[i][0]]);
      });
    });
    return total / 1000;
  }

  // Panah arah di ujung garis tanjakan / jalur motor
  function panah(c) {
    var a = c[c.length - 2], b = c[c.length - 1];
    var dy = b[1] - a[1], dx = (b[0] - a[0]) * Math.cos(b[1] * Math.PI / 180);
    var sudut = 90 - Math.atan2(dy, dx) * 180 / Math.PI; // 0 = utara, searah jarum jam
    return L.marker([b[1], b[0]], { interactive: false, keyboard: false, icon: L.divIcon({
      className: "", iconSize: [20, 20], iconAnchor: [10, 10],
      html: '<div class="panah" style="transform:rotate(' + sudut.toFixed(0) + 'deg)"></div>' }) });
  }

  var lapisan = {}, data = {};
  function buatLapisan(tab, fc) {
    var i = 0, panahGrup = [];
    var g = L.geoJSON(fc, {
      style: function (f) { return gayaGaris(tab, f.properties || {}); },
      pointToLayer: function (f, ll) { i++; return L.marker(ll, { icon: ikon(f.properties || {}, i) }); },
      onEachFeature: function (f, l) {
        var p = f.properties || {};
        if (p.status === "draf") adaDraf = true;
        l.bindPopup(popup(p));
        if (tab === "motor" && f.geometry && f.geometry.type === "LineString" && (p.jenis === "tanjakan" || p.jenis === "jalur"))
          panahGrup.push(panah(f.geometry.coordinates));
      }
    });
    panahGrup.forEach(function (m) { g.addLayer(m); });
    return g;
  }

  var LEGENDA = {
    jalan: [["#d4860b", "Jalur jalan kaki"], ["#b3261e", "Titik awal"], ["#1f3d2b", "Percabangan"]],
    motor: [["mk:1", "Titik main hill climb (posisi perkiraan)"]]
  };
  function tampilLegenda(tab) {
    var ul = document.getElementById("legenda"); ul.innerHTML = "";
    LEGENDA[tab].forEach(function (r) {
      var li = document.createElement("li");
      li.innerHTML = r[0].indexOf("mk:") === 0 ? '<span class="mkl">' + r[0].slice(3) + '</span>' : '<span class="sw" style="background:' + r[0] + '"></span>';
      li.appendChild(document.createTextNode(r[1])); ul.appendChild(li);
    });
    if (adaDraf) { var li = document.createElement("li"); li.textContent = "Garis putus-putus = draf"; ul.appendChild(li); }
  }

  var tabAktif = "jalan";
  function pusatkan() {
    var l = lapisan[tabAktif], b = l && l.getLayers().length ? l.getBounds() : null;
    document.getElementById("kosong").hidden = !!b;
    if (b && b.isValid()) map.fitBounds(b, { padding: [36, 36], maxZoom: 17 });
    else if (C.pusat) map.setView(C.pusat, C.zoom || 15);
    else map.setView([-7.98, 110.6], 10); // seluruh Gunungkidul (sementara)
  }
  var motorAktif = C.tampilMotor !== false;
  if (!motorAktif) document.querySelector(".tabs").hidden = true;
  function pilihTab(tab) {
    if (!LEGENDA[tab] || (tab === "motor" && !motorAktif)) tab = "jalan";
    tabAktif = tab;
    document.querySelectorAll(".tabs button").forEach(function (b) { b.setAttribute("aria-selected", b.dataset.tab === tab); });
    document.querySelectorAll("[data-panel]").forEach(function (p) { p.hidden = p.dataset.panel !== tab; });
    Object.keys(lapisan).forEach(function (k) { if (k === tab) lapisan[k].addTo(map); else map.removeLayer(lapisan[k]); });
    tampilLegenda(tab);
    cekGambar(tab);
    pusatkan();
    if (location.hash !== "#" + tab) history.replaceState(null, "", "#" + tab);
  }
  document.querySelectorAll(".tabs button").forEach(function (b) { b.onclick = function () { pilihTab(b.dataset.tab); }; });

  // Gambar peta statis (opsional): img/peta-jalan.jpg dan img/peta-motor.jpg
  function cekGambar(tab) {
    var el = document.getElementById("unduh"), url = "img/peta-" + tab + ".jpg";
    el.hidden = true;
    fetch(url, { method: "HEAD" }).then(function (r) {
      if (r.ok) { el.querySelector("a").href = url; el.hidden = false; }
    }).catch(function () {});
  }

  function muat(tab) {
    return fetch("data/" + tab + ".geojson", { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .catch(function () { return { type: "FeatureCollection", features: [] }; })
      .then(function (fc) { data[tab] = fc; lapisan[tab] = buatLapisan(tab, fc); });
  }
  Promise.all(motorAktif ? [muat("jalan"), muat("motor")] : [muat("jalan")]).then(function () {
    function tulisJarak(id, km) { document.getElementById(id).textContent = km > 0 ? "± " + km.toFixed(1) + " km" : "–"; }
    if (C.jalan && C.jalan.jarak) isiTeks(document.getElementById("jarakJalan"), C.jalan.jarak);
    else tulisJarak("jarakJalan", panjangKm(data.jalan));
    if (data.motor) {
      var n = (data.motor.features || []).filter(function (f) { return (f.properties || {}).jenis === "main"; }).length;
      document.getElementById("jumlahTanjakan").textContent = n ? n + " titik" : "–";
    }
    document.getElementById("draf").hidden = !adaDraf;
    pilihTab(location.hash.replace("#", "") || "jalan");
  });
  window.addEventListener("hashchange", function () { pilihTab(location.hash.replace("#", "")); });

  // ---------- Lokasi saya ----------
  var titikSaya;
  document.getElementById("btnLokasi").onclick = function () {
    if (!navigator.geolocation) { alert("HP ini tidak mendukung lokasi."); return; }
    navigator.geolocation.getCurrentPosition(function (pos) {
      var ll = [pos.coords.latitude, pos.coords.longitude];
      if (titikSaya) map.removeLayer(titikSaya);
      titikSaya = L.layerGroup([
        L.circle(ll, { radius: pos.coords.accuracy, color: "#1f6fd1", weight: 1, fillOpacity: 0.1 }),
        L.circleMarker(ll, { radius: 8, color: "#fff", weight: 3, fillColor: "#1f6fd1", fillOpacity: 1 })
      ]).addTo(map);
      map.setView(ll, 17);
    }, function () { alert("Lokasi tidak bisa didapat. Pastikan GPS menyala dan izin lokasi diberikan."); },
    { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 });
  };

  // ---------- Offline ----------
  function statusJaringan() { document.getElementById("offline").hidden = navigator.onLine; }
  window.addEventListener("online", statusJaringan);
  window.addEventListener("offline", statusJaringan);
  statusJaringan();
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(function () {});
})();
