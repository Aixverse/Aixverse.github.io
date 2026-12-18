/*! Corvod About Live Map — Real Chinese/Global Map Tiles + Pulsing Pin */
(function () {
  'use strict';

  const CITIES = {
    '中国': [35.86, 104.19, 4],
    '北京': [39.9042, 116.4074, 10],
    '上海': [31.2304, 121.4737, 10],
    '天津': [39.0842, 117.2010, 10],
    '重庆': [29.5630, 106.5516, 10],
    '山东': [36.6512, 117.1201, 7],
    '济南': [36.6512, 117.1201, 11],
    '青岛': [36.0671, 120.3826, 11],
    '烟台': [37.4638, 121.4479, 11],
    '威海': [37.5131, 122.1204, 11],
    '潍坊': [36.7069, 119.1618, 11],
    '淄博': [36.8135, 118.0549, 11],
    '临沂': [35.1047, 118.3564, 11],
    '济宁': [35.4149, 116.5871, 11],
    '泰安': [36.2003, 117.0876, 11],
    '日照': [35.4167, 119.5269, 11],
    '东营': [37.4348, 118.6747, 11],
    '德州': [37.4341, 116.3575, 11],
    '聊城': [36.4567, 115.9854, 11],
    '滨州': [37.3820, 117.9707, 11],
    '菏泽': [35.2337, 115.4807, 11],
    '枣庄': [34.8105, 117.3237, 11],
    '河南': [34.7466, 113.6253, 7],
    '郑州': [34.7466, 113.6253, 11],
    '洛阳': [34.6197, 112.4540, 11],
    '广东': [23.1291, 113.2644, 7],
    '广州': [23.1291, 113.2644, 11],
    '深圳': [22.5431, 114.0579, 11],
    '珠海': [22.2710, 113.5767, 11],
    '佛山': [23.0215, 113.1214, 11],
    '东莞': [23.0207, 113.7518, 11],
    '浙江': [30.2741, 120.1551, 7],
    '杭州': [30.2741, 120.1551, 11],
    '宁波': [29.8683, 121.5440, 11],
    '温州': [28.0006, 120.6721, 11],
    '江苏': [32.0603, 118.7969, 7],
    '南京': [32.0603, 118.7969, 11],
    '苏州': [31.2989, 120.5853, 11],
    '无锡': [31.4912, 120.3119, 11],
    '四川': [30.5728, 104.0668, 7],
    '成都': [30.5728, 104.0668, 11],
    '湖北': [30.5928, 114.3055, 7],
    '武汉': [30.5928, 114.3055, 11],
    '陕西': [34.3416, 108.9398, 7],
    '西安': [34.3416, 108.9398, 11],
    '湖南': [28.2282, 112.9388, 7],
    '长沙': [28.2282, 112.9388, 11],
    '福建': [26.0745, 119.2965, 7],
    '福州': [26.0745, 119.2965, 11],
    '厦门': [24.4798, 118.0894, 11],
    '安徽': [31.8206, 117.2272, 7],
    '合肥': [31.8206, 117.2272, 11],
    '辽宁': [41.8057, 123.4315, 7],
    '沈阳': [41.8057, 123.4315, 11],
    '大连': [38.9140, 121.6147, 11],
    '黑龙江': [45.8038, 126.5349, 7],
    '哈尔滨': [45.8038, 126.5349, 11],
    '吉林': [43.8171, 125.3235, 7],
    '长春': [43.8171, 125.3235, 11],
    '云南': [25.0389, 102.7183, 7],
    '昆明': [25.0389, 102.7183, 11],
    '大理': [25.6065, 100.2676, 11],
    '海南': [20.0440, 110.1999, 8],
    '海口': [20.0440, 110.1999, 11],
    '三亚': [18.2528, 109.5119, 11],
    '新疆': [43.8256, 87.6168, 6],
    '乌鲁木齐': [43.8256, 87.6168, 10],
    '西藏': [29.6500, 91.1000, 6],
    '拉萨': [29.6500, 91.1000, 11],
    '香港': [22.3193, 114.1694, 11],
    '澳门': [22.1987, 113.5439, 12],
    '台湾': [25.0330, 121.5654, 8],
    '台北': [25.0330, 121.5654, 11],
    '新加坡': [1.3521, 103.8198, 11],
    '东京': [35.6762, 139.6503, 11],
    '大阪': [34.6937, 135.5023, 11],
    '首尔': [37.5665, 126.9780, 11],
    '曼谷': [13.7563, 100.5018, 11],
    '迪拜': [25.2048, 55.2708, 11],
    '伦敦': [51.5074, -0.1278, 11],
    '巴黎': [48.8566, 2.3522, 11],
    '纽约': [40.7128, -74.0060, 11],
    '旧金山': [37.7749, -122.4194, 11],
    '硅谷': [37.3875, -122.0575, 11],
    '洛杉矶': [34.0522, -118.2437, 11],
    '悉尼': [-33.8688, 151.2093, 11],
  };

  function lonLatToTile(lon, lat, z) {
    const n = Math.pow(2, z);
    const x = ((lon + 180) / 360) * n;
    const rad = (lat * Math.PI) / 180;
    const y = ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * n;
    return [x, y];
  }

  function lookupLocal(name) {
    const q = String(name || '').trim();
    if (!q) return null;
    if (CITIES[q]) return CITIES[q];
    // Longest substring match (so "中国山东青岛" matches "青岛" before "中国")
    let best = null;
    let bestLen = 0;
    for (const k of Object.keys(CITIES)) {
      if (q.includes(k) && k.length > bestLen) {
        best = CITIES[k];
        bestLen = k.length;
      }
    }
    return best;
  }

  async function resolveLocation(name, customLat, customLng, customZoom) {
    const zOverride = Number(customZoom);
    const latNum = parseFloat(customLat);
    const lngNum = parseFloat(customLng);
    if (Number.isFinite(latNum) && Number.isFinite(lngNum)) {
      return [latNum, lngNum, Number.isFinite(zOverride) && zOverride >= 3 && zOverride <= 16 ? zOverride : 11];
    }
    const local = lookupLocal(name);
    if (local) {
      return [local[0], local[1], Number.isFinite(zOverride) && zOverride >= 3 && zOverride <= 16 ? zOverride : local[2]];
    }
    const q = String(name || '').trim();
    if (q) {
      const cacheKey = 'corvod-geo:' + q;
      try {
        const cached = JSON.parse(localStorage.getItem(cacheKey) || 'null');
        if (cached && cached.length === 2) {
          return [cached[0], cached[1], Number.isFinite(zOverride) && zOverride >= 3 && zOverride <= 16 ? zOverride : 10];
        }
      } catch {}
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`);
        const arr = await res.json();
        if (Array.isArray(arr) && arr[0]) {
          const lat = parseFloat(arr[0].lat);
          const lon = parseFloat(arr[0].lon);
          if (Number.isFinite(lat) && Number.isFinite(lon)) {
            try { localStorage.setItem(cacheKey, JSON.stringify([lat, lon])); } catch {}
            return [lat, lon, Number.isFinite(zOverride) && zOverride >= 3 && zOverride <= 16 ? zOverride : 10];
          }
        }
      } catch {}
    }
    return CITIES['中国'];
  }

  function renderTiles(host, lat, lng, zoom) {
    let wrap = host.querySelector('.corvod-live-map');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.className = 'corvod-live-map';
      wrap.innerHTML = '<div class="corvod-map-tiles"></div><div class="corvod-map-pin"><span class="corvod-map-pulse"></span><span class="corvod-map-dot"></span></div>';
      host.insertBefore(wrap, host.firstChild);
    }
    const tilesEl = wrap.querySelector('.corvod-map-tiles');
    const pinEl = wrap.querySelector('.corvod-map-pin');
    const rect = host.getBoundingClientRect();
    const W = Math.max(rect.width || 480, 320);
    const H = Math.max(rect.height || 220, 196);
    const centerX = W * 0.5;
    // Place pin slightly above center so bottom .map-title bar never covers it
    const centerY = H * 0.42;
    pinEl.style.left = `${centerX}px`;
    pinEl.style.top = `${centerY}px`;

    const z = Math.max(3, Math.min(16, Math.round(zoom || 10)));
    const [tx, ty] = lonLatToTile(lng, lat, z);
    const cxTile = Math.floor(tx);
    const cyTile = Math.floor(ty);
    const offX = (tx - cxTile) * 256;
    const offY = (ty - cyTile) * 256;
    const cols = Math.ceil(W / 256) + 2;
    const rows = Math.ceil(H / 256) + 2;
    const halfC = Math.ceil(cols / 2);
    const halfR = Math.ceil(rows / 2);
    const maxN = Math.pow(2, z);

    const frag = document.createDocumentFragment();
    for (let dx = -halfC; dx <= halfC; dx++) {
      for (let dy = -halfR; dy <= halfR; dy++) {
        const x = ((cxTile + dx) % maxN + maxN) % maxN;
        const y = cyTile + dy;
        if (y < 0 || y >= maxN) continue;
        const img = document.createElement('img');
        img.className = 'corvod-map-tile';
        img.alt = '';
        img.decoding = 'async';
        const shard = ((x + y) % 4) + 1;
        img.src = `https://webrd0${shard}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x=${x}&y=${y}&z=${z}`;
        img.onerror = function () {
          if (!this.dataset.fb) {
            this.dataset.fb = '1';
            this.src = `https://tile.openstreetmap.org/${z}/${x}/${y}.png`;
          }
        };
        img.style.left = `${Math.round(centerX - offX + dx * 256)}px`;
        img.style.top = `${Math.round(centerY - offY + dy * 256)}px`;
        frag.appendChild(img);
      }
    }
    tilesEl.innerHTML = '';
    tilesEl.appendChild(frag);
    host.classList.add('has-live-map');
  }

  let lastState = null;

  async function mountOrUpdate(opts) {
    const host = document.querySelector('#about-page .author-content-item.map');
    if (!host) return;
    const loc = opts?.location !== undefined ? opts.location : (host.dataset.location || host.querySelector('.map-title b')?.textContent || '中国');
    const lat = opts?.lat !== undefined ? opts.lat : host.dataset.lat;
    const lng = opts?.lng !== undefined ? opts.lng : host.dataset.lng;
    const zoom = opts?.zoom !== undefined ? opts.zoom : host.dataset.zoom;
    const [rLat, rLng, rZoom] = await resolveLocation(loc, lat, lng, zoom);
    lastState = { lat: rLat, lng: rLng, zoom: rZoom };
    renderTiles(host, rLat, rLng, rZoom);
  }

  window.__updateAboutMap = function (opts) {
    mountOrUpdate(opts || {});
  };

  function boot() {
    mountOrUpdate();
    const host = document.querySelector('#about-page .author-content-item.map');
    if (host && window.ResizeObserver) {
      let rt;
      new ResizeObserver(() => {
        clearTimeout(rt);
        rt = setTimeout(() => {
          if (lastState) renderTiles(host, lastState.lat, lastState.lng, lastState.zoom);
        }, 120);
      }).observe(host);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  document.addEventListener('pjax:complete', boot);
})();
