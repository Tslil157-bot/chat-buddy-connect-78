(function() {
  function init() {
  var script = document.querySelector('script[data-business-id]') || (function() {
    var scripts = document.getElementsByTagName('script');
    for (var i = scripts.length - 1; i >= 0; i--) {
      if (scripts[i].getAttribute('data-business-id')) return scripts[i];
    }
  })();

  var businessId = script && script.getAttribute('data-business-id');
  if (!businessId) { console.error('ChatFlow: missing data-business-id'); return; }

  var baseUrl = script.src.split('/widget.js')[0];
  var SUPABASE_URL = 'https://uqmeorbrgeoltyzozcxo.supabase.co';
  var SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVxbWVvcmJyZ2VvbHR5em96Y3hvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzMzNTY5NTYsImV4cCI6MjA4ODkzMjk1Nn0.MnqTLba5SsS5aygLqdeNgoKTkfgHh90h9i9JXB7-r3k';

  var colors = { primary: '#7c3aed', secondary: '#ec4899', bg: '#ffffff', text: '#1f2937' };
  var logoUrl = '';
  var avatarSvg = '';
  var realAvatarImgUrl = '';
  var bizName = '';
  var exitMsg = 'רגע לפני שעוזבים!';

  var chatSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>';
  var closeSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>';

  function makeGradient(c1, c2) { return 'linear-gradient(135deg,' + c1 + ',' + c2 + ')'; }
  function shadowColor(hex, alpha) {
    var r = parseInt(hex.slice(1,3),16), g = parseInt(hex.slice(3,5),16), b = parseInt(hex.slice(5,7),16);
    return 'rgba(' + r + ',' + g + ',' + b + ',' + alpha + ')';
  }
  function isLight(hex) {
    var r = parseInt(hex.slice(1,3),16), g = parseInt(hex.slice(3,5),16), b = parseInt(hex.slice(5,7),16);
    return (r*299+g*587+b*114)/1000 > 128;
  }

  function svgDataUri(svg) {
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  function buildAvatarSvg() {
    var initials = (bizName || 'CF').trim().slice(0, 2).toUpperCase();
    return svgDataUri(
      '<svg xmlns="http://www.w3.org/2000/svg" width="176" height="176" viewBox="0 0 176 176">' +
        '<defs>' +
          '<linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0%" stop-color="' + colors.primary + '" />' +
            '<stop offset="100%" stop-color="' + colors.secondary + '" />' +
          '</linearGradient>' +
        '</defs>' +
        '<circle cx="88" cy="88" r="84" fill="url(#g)" />' +
        '<circle cx="88" cy="70" r="26" fill="rgba(255,255,255,0.95)" />' +
        '<path d="M40 144c8-27 30-42 48-42s40 15 48 42" fill="rgba(255,255,255,0.95)" />' +
        '<text x="88" y="162" text-anchor="middle" font-family="Arial, sans-serif" font-size="20" font-weight="700" fill="rgba(255,255,255,0.92)">' + initials + '</text>' +
      '</svg>'
    );
  }

  function resolveAvatarAssetConfig(businessType, avatarVariant) {
    var typeAliases = {
      'cosmetics': 'beauty',
      'shoes': 'fashion',
      'headcovers': 'fashion',
      'cellular': 'electronics',
      'digital-signature-system': 'electronics'
    };

    var supportedVariants = {
      restaurant: { 'default': true, male: true, female: true, young: true, classic: true },
      beauty: { 'default': true, male: true, female: true, young: true, classic: true },
      gym: { 'default': true, male: true, female: true, young: true, classic: true },
      lawyer: { 'default': true, male: true, female: true, young: true, classic: true },
      dental: { 'default': true, male: true, female: true, young: true, classic: true },
      cleaning: { 'default': true, male: true, female: true },
      garage: { 'default': true, male: true, female: true, young: true, classic: true },
      realestate: { 'default': true, male: true, female: true, young: true, classic: true },
      photographer: { 'default': true, male: true, female: true },
      pets: { 'default': true, male: true, female: true },
      flowers: { 'default': true, male: true, female: true },
      travel: { 'default': true, male: true, female: true },
      fashion: { 'default': true, male: true, female: true },
      electronics: { 'default': true, male: true, female: true },
      furniture: { 'default': true, male: true, female: true },
      baby: { 'default': true, male: true, female: true },
      insurance: { 'default': true, male: true, female: true },
      hotel: { 'default': true, male: true, female: true },
      fruits: { 'default': true, male: true, female: true },
      jewelry: { 'default': true, male: true, female: true },
      ambulance: { 'default': true, male: true, female: true },
      general: { 'default': true, male: true, female: true }
    };

    var normalizedType = typeAliases[businessType] || businessType || 'general';
    var variants = supportedVariants[normalizedType] || supportedVariants.general;
    var normalizedVariant = variants[avatarVariant] ? avatarVariant : 'default';

    return {
      type: normalizedType,
      variant: normalizedVariant,
      fileName: normalizedVariant === 'default' ? normalizedType + '.png' : normalizedType + '-' + normalizedVariant + '.png'
    };
  }

  function applyColors() {
    var grad = makeGradient(colors.primary, colors.secondary);
    var shadow = shadowColor(colors.primary, 0.4);
    btn.style.background = grad;
    btn.style.boxShadow = '0 8px 25px ' + shadow;
    loadingPane.style.background = colors.bg;
    loadingText.style.color = isLight(colors.bg) ? '#111827' : '#ffffff';
    loadingSpinner.style.borderColor = shadowColor(colors.primary, 0.18);
    loadingSpinner.style.borderTopColor = colors.primary;

    // Update overlay to match business branding
    var bgLight = isLight(colors.bg);
    overlay.style.background = bgLight ? 'rgba(0,0,0,0.5)' : 'rgba(0,0,0,0.7)';
    popup.style.background = colors.bg;
    popup.style.color = colors.text;
    popup.style.boxShadow = '0 25px 60px ' + shadowColor(colors.primary, 0.3);

    // Update popup accent bar
    if (accentBar) accentBar.style.background = grad;

    // Update heading
    var h3 = popup.querySelector('.cf-exit-title');
    if (h3) h3.style.color = colors.text;
    var sub = popup.querySelector('.cf-exit-sub');
    if (sub) sub.style.color = bgLight ? '#6b7280' : 'rgba(255,255,255,0.6)';

    // CTA button
    ctaBtn.style.background = grad;
    ctaBtn.style.color = isLight(colors.primary) ? '#1a1a1a' : '#ffffff';
    ctaBtn.style.boxShadow = '0 4px 15px ' + shadow;
    ctaBtn.onmouseenter = function() { ctaBtn.style.transform = 'scale(1.03)'; ctaBtn.style.boxShadow = '0 6px 20px ' + shadowColor(colors.primary, 0.5); };
    ctaBtn.onmouseleave = function() { ctaBtn.style.transform = 'scale(1)'; ctaBtn.style.boxShadow = '0 4px 15px ' + shadow; };

    // Secondary buttons
    var secBorder = shadowColor(colors.primary, 0.4);
    questionBtn.style.borderColor = secBorder;
    questionBtn.style.color = colors.primary;
    questionBtn.onmouseenter = function() { questionBtn.style.transform = 'scale(1.02)'; };
    questionBtn.onmouseleave = function() { questionBtn.style.transform = 'scale(1)'; };
    valueBtn.style.borderColor = secBorder;
    valueBtn.style.color = colors.primary;
    valueBtn.onmouseenter = function() { valueBtn.style.transform = 'scale(1.02)'; };
    valueBtn.onmouseleave = function() { valueBtn.style.transform = 'scale(1)'; };

    // No button
    noBtn.style.color = bgLight ? '#9ca3af' : 'rgba(255,255,255,0.4)';
    closeBtn.style.color = bgLight ? '#999' : 'rgba(255,255,255,0.5)';

    // Update logo in overlay
    updateOverlayLogo();
  }

  function renderOverlayAvatarFallback(logoContainer) {
    var imgSrc = realAvatarImgUrl || avatarSvg;
    logoContainer.innerHTML = '<div class="cf-avatar-wrap" style="width:100px;height:100px;border-radius:999px;position:relative;display:flex;align-items:center;justify-content:center;animation:cf-avatar-float 3.2s ease-in-out infinite;overflow:visible;">' +
      '<div style="position:absolute;inset:-4px;border-radius:999px;background:' + makeGradient(colors.primary, colors.secondary) + ';opacity:0.2;filter:blur(14px);animation:cf-avatar-glow 1.9s ease-in-out infinite;"></div>' +
      '<img src="' + imgSrc + '" alt="נציג שירות" style="position:relative;z-index:1;width:100%;height:100%;object-fit:contain;" />' +
    '</div>';

    var avatarImg = logoContainer.querySelector('img');
    if (avatarImg) {
      avatarImg.onerror = function() {
        this.onerror = null;
        this.src = avatarSvg;
      };
    }
  }

  function updateOverlayLogo() {
    var logoContainer = popup.querySelector('.cf-exit-logo');
    if (!logoContainer) return;
    avatarSvg = buildAvatarSvg();
    if (logoUrl) {
      logoContainer.innerHTML = '<div style="width:72px;height:72px;border-radius:18px;overflow:hidden;box-shadow:0 4px 16px rgba(0,0,0,0.12);border:3px solid ' + colors.primary + '25;background:' + colors.bg + ';display:flex;align-items:center;justify-content:center;">' +
        '<img src="' + logoUrl + '" alt="' + bizName + '" style="width:100%;height:100%;object-fit:contain;padding:6px;" /></div>';

      var logoImg = logoContainer.querySelector('img');
      if (logoImg) {
        logoImg.onerror = function() {
          logoUrl = '';
          renderOverlayAvatarFallback(logoContainer);
        };
      }
    } else {
      renderOverlayAvatarFallback(logoContainer);
    }
  }

  // ── Toggle button ──
  var btn = document.createElement('div');
  btn.id = 'chatflow-toggle';
  btn.innerHTML = chatSvg;
  btn.style.cssText = 'position:fixed;bottom:20px;left:20px;width:60px;height:60px;border-radius:50%;background:linear-gradient(135deg,#7c3aed,#ec4899);display:none;align-items:center;justify-content:center;cursor:pointer;z-index:99998;box-shadow:0 8px 25px rgba(124,58,237,0.4);transition:transform 0.2s;';
  btn.onmouseenter = function() { btn.style.transform = 'scale(1.1)'; };
  btn.onmouseleave = function() { btn.style.transform = 'scale(1)'; };

  // ── Chat iframe container ──
  var container = document.createElement('div');
  container.id = 'chatflow-container';
  container.style.cssText = 'position:fixed;bottom:90px;left:20px;width:380px;height:520px;max-height:calc(100vh - 120px);border:none;z-index:99999;border-radius:16px;box-shadow:0 25px 60px rgba(0,0,0,0.3);overflow:hidden;display:none;transition:opacity 0.3s,transform 0.3s;opacity:0;transform:translateY(20px);';

  var iframe = document.createElement('iframe');
  iframe.src = baseUrl + '/embed/' + businessId;
  iframe.style.cssText = 'width:100%;height:100%;border:none;opacity:0;visibility:hidden;transition:opacity 0.2s ease;';
  iframe.allow = 'clipboard-write';
  var iframeLoaded = false;
  var iframeReady = false;
  var pendingIframeMessage = null;
  var widgetDataReady = false;
  var chatReopenMode = 'every_visit';
  var chatReopenDelayMinutes = 0;
  var chatDisplayMode = 'exit_intent';
  var STORAGE_KEY = 'chatflow_closed_' + businessId;

  var loadingPane = document.createElement('div');
  loadingPane.style.cssText = 'position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:#111827;opacity:1;visibility:visible;transition:opacity 0.2s ease;z-index:2;';

  var loadingSpinner = document.createElement('div');
  loadingSpinner.style.cssText = 'width:32px;height:32px;border-radius:999px;border:3px solid rgba(255,255,255,0.18);border-top-color:#ffffff;animation:cf-spin 0.8s linear infinite;';

  var loadingText = document.createElement('div');
  loadingText.textContent = 'טוען צ׳אט...';
  loadingText.style.cssText = 'font-family:Arial,sans-serif;font-size:13px;font-weight:700;color:#ffffff;opacity:0.9;';

  loadingPane.appendChild(loadingSpinner);
  loadingPane.appendChild(loadingText);

  function showChatContainer() {
    container.style.display = 'block';
    setTimeout(function() {
      container.style.opacity = '1';
      container.style.transform = 'translateY(0)';
    }, 10);
  }

  function showLoadingPane() {
    loadingPane.style.display = 'flex';
    loadingPane.style.visibility = 'visible';
    loadingPane.style.opacity = '1';
  }

  function hideLoadingPane() {
    loadingPane.style.opacity = '0';
    loadingPane.style.visibility = 'hidden';
    setTimeout(function() {
      if (iframeReady) {
        loadingPane.style.display = 'none';
      }
    }, 220);
  }

  function handleIframeReadyMessage(event) {
    if (!event.data || event.data.type !== 'chatflow-ready') return;
    iframeReady = true;
    iframe.style.visibility = 'visible';
    iframe.style.opacity = '1';
    hideLoadingPane();
    flushPendingIframeMessage();
    if (chatOpen) {
      showChatContainer();
    }
  }

  window.addEventListener('message', handleIframeReadyMessage);

  function postToIframe(message) {
    if (!iframe.contentWindow) {
      pendingIframeMessage = message;
      return;
    }

    if (!iframeLoaded) {
      pendingIframeMessage = message;
      return;
    }

    try {
      iframe.contentWindow.postMessage(message, '*');
    } catch (e) {
      pendingIframeMessage = message;
    }
  }

  function flushPendingIframeMessage() {
    if (!pendingIframeMessage || !iframe.contentWindow) return;
    try {
      iframe.contentWindow.postMessage(pendingIframeMessage, '*');
      pendingIframeMessage = null;
    } catch (e) {}
  }

  iframe.addEventListener('load', function() {
    iframeLoaded = true;
    setTimeout(flushPendingIframeMessage, 120);
  });

  container.appendChild(iframe);
  container.appendChild(loadingPane);

  // ── Exit Intent Overlay ──
  var overlay = document.createElement('div');
  overlay.id = 'chatflow-exit-overlay';
  overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.6);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);z-index:100000;display:none;align-items:center;justify-content:center;opacity:0;transition:opacity 0.3s;';

  var styleTag = document.createElement('style');
  styleTag.textContent = '@keyframes cf-avatar-float{0%{transform:translateY(0) scale(1) rotate(0deg)}25%{transform:translateY(-6px) scale(1.07) rotate(-2.5deg)}50%{transform:translateY(0) scale(1) rotate(0deg)}75%{transform:translateY(-3px) scale(1.03) rotate(2deg)}100%{transform:translateY(0) scale(1) rotate(0deg)}}@keyframes cf-avatar-glow{0%{opacity:.35;transform:scale(.96)}50%{opacity:.95;transform:scale(1.08)}100%{opacity:.35;transform:scale(.96)}}';
  document.head.appendChild(styleTag);

  var popup = document.createElement('div');
  popup.style.cssText = 'background:white;border-radius:24px;padding:36px 28px 28px;max-width:360px;width:90%;text-align:center;position:relative;box-shadow:0 25px 60px rgba(0,0,0,0.3);transform:translateY(30px);transition:transform 0.4s cubic-bezier(0.34,1.56,0.64,1);direction:rtl;overflow:hidden;';

  // Accent bar at top
  var accentBar = document.createElement('div');
  accentBar.style.cssText = 'position:absolute;top:0;left:0;right:0;height:4px;background:linear-gradient(90deg,#7c3aed,#ec4899);';
  popup.appendChild(accentBar);

  var closeBtn = document.createElement('button');
  closeBtn.innerHTML = '✕';
  closeBtn.style.cssText = 'position:absolute;top:12px;left:12px;background:none;border:none;font-size:18px;color:#999;cursor:pointer;width:32px;height:32px;display:flex;align-items:center;justify-content:center;border-radius:50%;transition:background 0.2s;z-index:2;';
  closeBtn.onmouseenter = function() { closeBtn.style.background = 'rgba(128,128,128,0.15)'; };
  closeBtn.onmouseleave = function() { closeBtn.style.background = 'none'; };

  // Build popup content
  var logoDiv = document.createElement('div');
  logoDiv.className = 'cf-exit-logo';
  logoDiv.style.cssText = 'margin-bottom:16px;display:flex;justify-content:center;';
  logoDiv.innerHTML = '<div class="cf-avatar-wrap" style="width:88px;height:88px;border-radius:999px;position:relative;display:flex;align-items:center;justify-content:center;animation:cf-avatar-float 3.2s ease-in-out infinite;box-shadow:0 14px 34px rgba(124,58,237,0.35),0 8px 18px rgba(0,0,0,0.18);border:3px solid rgba(255,255,255,0.95);overflow:hidden;background:#fff;">' +
    '<div style="position:absolute;inset:-2px;border-radius:999px;background:linear-gradient(135deg,#7c3aed,#ec4899);opacity:0.18;filter:blur(12px);animation:cf-avatar-glow 1.9s ease-in-out infinite;"></div>' +
    '<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 176 176" style="position:relative;z-index:1"><defs><linearGradient id="cf-default-avatar" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#7c3aed" /><stop offset="100%" stop-color="#ec4899" /></linearGradient></defs><circle cx="88" cy="88" r="84" fill="url(#cf-default-avatar)" /><circle cx="88" cy="70" r="26" fill="rgba(255,255,255,0.95)" /><path d="M40 144c8-27 30-42 48-42s40 15 48 42" fill="rgba(255,255,255,0.95)" /></svg>' +
  '</div>';

  var titleEl = document.createElement('h3');
  titleEl.className = 'cf-exit-title';
  titleEl.style.cssText = 'font-size:20px;font-weight:800;color:#1f2937;margin:0 0 6px;line-height:1.4;';
  titleEl.textContent = 'רגע! 🎁';

  var subEl = document.createElement('p');
  subEl.className = 'cf-exit-sub';
  subEl.style.cssText = 'font-size:14px;color:#6b7280;margin:0 0 20px;line-height:1.6;';
  subEl.textContent = 'מה מעניין אותך?';

  // CTA buttons container
  var btnsContainer = document.createElement('div');
  btnsContainer.style.cssText = 'display:flex;flex-direction:column;gap:10px;';

  var ctaBtn = document.createElement('button');
  ctaBtn.innerHTML = '✨ יש לי הצעה מיוחדת בשבילך! 🎁';
  ctaBtn.className = 'cf-exit-cta';
  ctaBtn.style.cssText = 'background:linear-gradient(135deg,#7c3aed,#ec4899);color:white;border:none;padding:13px 20px;border-radius:14px;font-size:14px;font-weight:700;cursor:pointer;width:100%;transition:transform 0.2s,box-shadow 0.2s;box-shadow:0 4px 15px rgba(124,58,237,0.3);display:flex;align-items:center;justify-content:center;gap:6px;';

  var questionBtn = document.createElement('button');
  questionBtn.textContent = '💬 יש לי שאלה לפני שאעזוב';
  questionBtn.className = 'cf-exit-question';
  questionBtn.style.cssText = 'background:none;border:2px solid rgba(124,58,237,0.4);color:#7c3aed;padding:11px 20px;border-radius:14px;font-size:14px;font-weight:600;cursor:pointer;width:100%;transition:transform 0.2s;';

  var valueBtn = document.createElement('button');
  valueBtn.textContent = '📋 קחו אותי לתפריט הראשי';
  valueBtn.className = 'cf-exit-value';
  valueBtn.style.cssText = 'background:none;border:2px solid rgba(124,58,237,0.4);color:#7c3aed;padding:11px 20px;border-radius:14px;font-size:14px;font-weight:600;cursor:pointer;width:100%;transition:transform 0.2s;';

  var noBtn = document.createElement('button');
  noBtn.textContent = 'לא עכשיו, תודה';
  noBtn.style.cssText = 'background:none;border:none;color:#9ca3af;font-size:12px;cursor:pointer;margin-top:4px;padding:8px;width:100%;';

  btnsContainer.appendChild(ctaBtn);
  btnsContainer.appendChild(questionBtn);
  btnsContainer.appendChild(valueBtn);
  btnsContainer.appendChild(noBtn);

  popup.appendChild(closeBtn);
  popup.appendChild(logoDiv);
  popup.appendChild(titleEl);
  popup.appendChild(subEl);
  popup.appendChild(btnsContainer);
  overlay.appendChild(popup);

  document.body.appendChild(container);
  document.body.appendChild(btn);
  document.body.appendChild(overlay);

  // ── Fetch business data from API ──
  fetch(SUPABASE_URL + '/rest/v1/businesses?id=eq.' + businessId + '&select=primary_color,secondary_color,background_color,text_color,exit_intent_message,logo_url,ai_avatar_url,name,is_active,promotions,business_type,avatar_variant,avatar_display_mode,chat_reopen_mode,chat_reopen_delay_minutes,chat_display_mode', {
    headers: { 'apikey': SUPABASE_KEY, 'Authorization': 'Bearer ' + SUPABASE_KEY, 'Cache-Control': 'no-cache', 'Pragma': 'no-cache', 'X-Client-Info': 'chatflow-widget-' + Date.now() }
  })
  .then(function(res) { return res.json(); })
  .then(function(data) {
    if (!data || data.length === 0 || !data[0].is_active) {
      btn.style.display = 'none';
      container.style.display = 'none';
      overlay.style.display = 'none';
      return;
    }
    var biz = data[0];
    colors.primary = biz.primary_color || colors.primary;
    colors.secondary = biz.secondary_color || colors.secondary;
    colors.bg = biz.background_color || colors.bg;
    colors.text = biz.text_color || colors.text;
    if (biz.avatar_display_mode === 'ai_avatar' && biz.ai_avatar_url) {
      logoUrl = biz.ai_avatar_url;
    } else if (biz.avatar_display_mode === 'logo' && biz.logo_url) {
      logoUrl = biz.logo_url;
    } else {
      logoUrl = '';
    }
    bizName = biz.name || '';
    if (biz.exit_intent_message) {
      exitMsg = biz.exit_intent_message;
      subEl.textContent = exitMsg;
      subEl.style.cssText = 'font-size:13px;color:#6b7280;margin:0 0 20px;line-height:1.5;';
    }
    // Build real avatar URL from business_type and avatar_variant
    var avatarConfig = resolveAvatarAssetConfig(biz.business_type, biz.avatar_variant || 'default');
    realAvatarImgUrl = baseUrl + '/avatars/' + avatarConfig.fileName;
    // Update CTA button with first active promotion
    var promos = biz.promotions || [];
    var activePromo = null;
    for (var i = 0; i < promos.length; i++) {
      if (promos[i].active) { activePromo = promos[i]; break; }
    }
    if (activePromo) {
      var promoText = activePromo.emoji + ' ' + activePromo.title;
      if (activePromo.discount) promoText += ' — ' + activePromo.discount;
      ctaBtn.innerHTML = promoText;
    }
    applyColors();
    widgetDataReady = true;
    chatReopenMode = biz.chat_reopen_mode || 'every_visit';
    chatReopenDelayMinutes = biz.chat_reopen_delay_minutes || 0;
    chatDisplayMode = biz.chat_display_mode || 'exit_intent';
    applyDisplayMode();
  })
  .catch(function() {
    applyColors();
    widgetDataReady = true;
    applyDisplayMode();
  });

  // ── State ──
  var chatOpen = false;
  var exitShown = false;
  var pageLoadTimestamp = Date.now();
  var hasUserInteracted = false;
  var minExitIntentDelayMs = 8000;
  var minScrollBeforeExitIntent = 120;

  function canShowExitIntent() {
    if (chatOpen) return false;
    if (!canReopenChat()) return false;
    if (chatDisplayMode === 'always_on') return false;
    return true;
  }

  function applyDisplayMode() {
    if (!canReopenChat()) {
      btn.style.display = 'none';
      return;
    }
    if (chatDisplayMode === 'always_on') {
      // Persistent button always visible
      btn.style.display = 'flex';
    } else if (chatDisplayMode === 'smart') {
      // Show button after short delay + enable exit intent triggers
      btn.style.display = 'flex';
      setTimeout(function() {
        if (!chatOpen && !exitShown && canShowExitIntent()) {
          showExitOverlay();
        }
      }, 15000);
    } else {
      // exit_intent: button hidden until triggered
      btn.style.display = 'none';
    }
  }

  function canReopenChat() {
    if (chatReopenMode === 'every_visit') return true;
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return true;
      var stored = JSON.parse(raw);
      var closedAt = stored.closedAt || 0;
      var now = Date.now();
      if (chatReopenMode === 'once_per_session') {
        return !stored.sessionClosed;
      }
      if (chatReopenMode === 'once_per_day') {
        var oneDayMs = 24 * 60 * 60 * 1000;
        return (now - closedAt) > oneDayMs;
      }
      if (chatReopenMode === 'delay_minutes') {
        var delayMs = (chatReopenDelayMinutes || 5) * 60 * 1000;
        return (now - closedAt) > delayMs;
      }
      if (chatReopenMode === 'never_after_close') {
        return !stored.closedAt;
      }
    } catch (e) {}
    return true;
  }

  function markChatClosed() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ closedAt: Date.now(), sessionClosed: true }));
    } catch (e) {}
  }

  function openChat(skipPostMessage) {
    chatOpen = true;
    btn.style.display = 'flex';
    showChatContainer();
    if (iframeReady) {
      hideLoadingPane();
    } else {
      showLoadingPane();
    }
    if (!skipPostMessage) {
      postToIframe({ type: 'chatflow-open' });
    }
    btn.innerHTML = closeSvg;
  }

  function closeChat() {
    chatOpen = false;
    markChatClosed();
    container.style.opacity = '0';
    container.style.transform = 'translateY(20px)';
    setTimeout(function() { container.style.display = 'none'; }, 300);
    btn.innerHTML = chatSvg;
    // Keep button visible for always_on/smart, hide for exit_intent
    if (chatDisplayMode === 'always_on' || chatDisplayMode === 'smart') {
      btn.style.display = 'flex';
    } else {
      btn.style.display = 'none';
    }
  }

  function showExitOverlay() {
    if (!canShowExitIntent()) return;
    if (!widgetDataReady) return;
    exitShown = true;
    overlay.style.display = 'flex';
    setTimeout(function() {
      overlay.style.opacity = '1';
      popup.style.transform = 'translateY(0)';
    }, 10);
  }

  function hideExitOverlay() {
    overlay.style.opacity = '0';
    popup.style.transform = 'translateY(30px)';
    setTimeout(function() {
      overlay.style.display = 'none';
    }, 300);
  }

  function markInteraction() {
    hasUserInteracted = true;
  }

  document.addEventListener('pointerdown', markInteraction, { passive: true });
  document.addEventListener('keydown', markInteraction, { passive: true });
  document.addEventListener('scroll', function() {
    if (window.scrollY > minScrollBeforeExitIntent) {
      hasUserInteracted = true;
    }
  }, { passive: true });

  btn.addEventListener('click', function() {
    if (chatOpen) closeChat();
    else openChat();
  });
  function exitBtnHandler(entryPoint) {
    return function() {
      hideExitOverlay();
      setTimeout(function() {
        openChat(true);
        var timeOnPage = Math.round((Date.now() - pageLoadTimestamp) / 1000);
        postToIframe({ type: 'chatflow-exit-intent', entryPoint: entryPoint, timeOnPage: timeOnPage });
      }, 200);
    };
  }
  ctaBtn.addEventListener('click', exitBtnHandler('offer'));
  questionBtn.addEventListener('click', exitBtnHandler('question'));
  valueBtn.addEventListener('click', exitBtnHandler('value'));
  closeBtn.addEventListener('click', hideExitOverlay);
  noBtn.addEventListener('click', hideExitOverlay);
  overlay.addEventListener('click', function(e) { if (e.target === overlay) hideExitOverlay(); });

  // ── Exit Intent Detection ──
  // Mouse leave top of page
  document.addEventListener('mouseout', function(e) {
    if (!e.relatedTarget && e.clientY <= 0) showExitOverlay();
  });

  // Back button
  var pushed = false;
  setTimeout(function() {
    if (!pushed) { history.pushState({ chatflow: true }, ''); pushed = true; }
  }, 3000);
  window.addEventListener('popstate', function(e) {
    if (e.state && e.state.chatflow) return;
    showExitOverlay();
    history.pushState({ chatflow: true }, '');
  });

  // Tab visibility
  document.addEventListener('visibilitychange', function() {
    if (document.hidden) return;
    if (!hasUserInteracted) return;
    setTimeout(function() { showExitOverlay(); }, 500);
  });

  // Mobile: fast scroll up detection
  var lastScrollY = window.scrollY;
  var scrollTick = false;
  window.addEventListener('scroll', function() {
    if (scrollTick) return;
    scrollTick = true;
    requestAnimationFrame(function() {
      var diff = lastScrollY - window.scrollY;
      if (diff > 200 && window.scrollY < 100 && hasUserInteracted) showExitOverlay();
      lastScrollY = window.scrollY;
      scrollTick = false;
    });
  }, { passive: true });

  // ── Responsive layout ──
  function applyResponsive() {
    var w = window.innerWidth;
    var h = window.innerHeight;
    if (w <= 480) {
      // Mobile: use safe area insets, account for URL bar
      var btnSize = 52;
      var btnBottom = 16;
      var gap = 10;
      container.style.width = 'calc(100vw - 16px)';
      container.style.height = (h - btnSize - btnBottom - gap - 8) + 'px';
      container.style.maxHeight = 'calc(100dvh - 80px)';
      container.style.left = '8px';
      container.style.right = '8px';
      container.style.bottom = (btnSize + btnBottom + gap) + 'px';
      container.style.top = 'auto';
      container.style.borderRadius = '12px';
      btn.style.width = btnSize + 'px';
      btn.style.height = btnSize + 'px';
      btn.style.bottom = btnBottom + 'px';
      btn.style.left = '16px';
    } else if (w <= 768) {
      container.style.width = '340px';
      container.style.height = '480px';
      container.style.maxHeight = 'calc(100dvh - 110px)';
      container.style.left = '16px';
      container.style.right = 'auto';
      container.style.bottom = '85px';
      container.style.top = 'auto';
      container.style.borderRadius = '16px';
      btn.style.width = '56px';
      btn.style.height = '56px';
      btn.style.bottom = '18px';
      btn.style.left = '18px';
    } else {
      container.style.width = '380px';
      container.style.height = '520px';
      container.style.maxHeight = 'calc(100vh - 120px)';
      container.style.left = '20px';
      container.style.right = 'auto';
      container.style.bottom = '90px';
      container.style.top = 'auto';
      container.style.borderRadius = '16px';
      btn.style.width = '60px';
      btn.style.height = '60px';
      btn.style.bottom = '20px';
      btn.style.left = '20px';
    }
  }

  applyResponsive();
  window.addEventListener('resize', applyResponsive);
  }

  // Wait for DOM to be ready before initializing
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
