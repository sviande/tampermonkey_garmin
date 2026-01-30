// ==UserScript==
// @name         Garmin VO2Max Précis
// @namespace    https://github.com/sviande
// @version      1.1
// @description  Show vo2MaxPreciseValue replacing vo2MaxValue
// @author       IOM
// @match        https://connect.garmin.com/*
// @grant        none
// @run-at       document-start
// @updateURL    https://github.com/sviande/tampermonkey_garmin/raw/refs/heads/main/garmin-vo2max-precise.user.js
// @downloadURL    https://github.com/sviande/tampermonkey_garmin/raw/refs/heads/main/garmin-vo2max-precise.user.js
// ==/UserScript==

(function() {
  'use strict';

  const ENDPOINT = '/gc-api/metrics-service/metrics/maxmet/';

  function patchVO2Max(data) {
    if (!Array.isArray(data)) return data;

    return data.map(item => {
      if (!item) return item;

      if (item.generic?.vo2MaxPreciseValue !== undefined) {
        item.generic.vo2MaxValue = item.generic.vo2MaxPreciseValue;
      }
      if (item.cycling?.vo2MaxPreciseValue !== undefined) {
        item.cycling.vo2MaxValue = item.cycling.vo2MaxPreciseValue;
      }
      return item;
    });
  }

  const originalFetch = window.fetch;
  window.fetch = async function(...args) {
    const response = await originalFetch.apply(this, args);
    const url = args[0]?.url || args[0];

    if (typeof url === 'string' && url.includes(ENDPOINT)) {
      try {
        const clone = response.clone();
        const body = await clone.json();
        const patched = patchVO2Max(body);

        return new Response(JSON.stringify(patched), {
          status: response.status,
          statusText: response.statusText,
          headers: response.headers
        });
      } catch (e) {
        return response;
      }
    }

    return response;
  };
})();
