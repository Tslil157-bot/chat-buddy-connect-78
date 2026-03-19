(function() {
  var script = document.currentScript || (function() {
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

  // Default colors (fallback)
  var colors = {
    primary: '#7c3aed',
    secondary: '#ec4899',
    bg: '#ffffff',
    text: '#1f2937'
  };

  var chatSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>';
  var closeSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>';

  function makeGradient(c1, c2) {
    return 'linear-gradient(135deg,' + c1 + ',' + c2 + ')';
  }

  function shadowColor(hex, alpha) {
    // Convert hex to rgba
    var r = parseInt(hex.slice(1,3),16), g = parseInt(hex.slice(3,5),16), b = parseInt(hex.slice(5,7),16);
    return 'rgba(' + r + ',' + g + ',' + b + ',' + alpha + ')';
  }

  function applyColors() {
    var grad = makeGradient(colors.primary, colors.secondary);
    var shadow = shadowColor(colors.primary, 0.4);
    btn.style.background = grad;
    btn.style.boxShadow = '0 8px 25px ' + shadow;
    ctaBtn.style.background = grad;
    ctaBtn.style.boxShadow = '0 4px 15px ' + shadow;
    ctaBtn.onmouseenter = function() { ctaBtn.style.transform = 'scale(1.03)'; ctaBtn.style.boxShadow = '0 6px 20px ' + shadowColor(colors.primary, 0.5); };
    ctaBtn.onmouseleave = function() { ctaBtn.style.transform = 'scale(1)'; ctaBtn.style.boxShadow = '0 4px 15px ' + shadow; };
  }

  // ── Toggle button ──
  var btn = document.createElement('div');
  btn.id = 'chatflow-toggle';
  btn.innerHTML = chatSvg;
  btn.style.cssText = 'position:fixed;bottom:20px;left:20px;width:60px;height:60px;border-radius:50%;background:linear-gradient(135deg,#7c3aed,#ec4899);display:flex;align-items:center;justify-content:center;cursor:pointer;z-index:99998;box-shadow:0 8px 25px rgba(124,58,237,0.4);transition:transform 0.2s;';
  btn.onmouseenter = function() { btn.style.transform = 'scale(1.1)'; };
  btn.onmouseleave = function() { btn.style.transform = 'scale(1)'; };

  // ── Chat iframe container ──
  var container = document.createElement('div');
  container.id = 'chatflow-container';
  container.style.cssText = 'position:fixed;bottom:90px;left:20px;width:380px;height:520px;max-height:calc(100vh - 120px);border:none;z-index:99999;border-radius:16px;box-shadow:0 25px 60px rgba(0,0,0,0.3);overflow:hidden;display:none;transition:opacity 0.3s,transform 0.3s;opacity:0;transform:translateY(20px);';

  var iframe = document.createElement('iframe');
  iframe.src = baseUrl + '/embed/' + businessId;
  iframe.style.cssText = 'width:100%;height:100%;border:none;';
  iframe.allow = 'clipboard-write';
  container.appendChild(iframe);

  // ── Exit Intent Overlay ──
  var overlay = document.createElement('div');
  overlay.id = 'chatflow-exit-overlay';
  overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.6);backdrop-filter:blur(8px);z-index:100000;display:none;align-items:center;justify-content:center;opacity:0;transition:opacity 0.3s;';

  var popup = document.createElement('div');
  popup.style.cssText = 'background:white;border-radius:20px;padding:32px 28px;max-width:360px;width:90%;text-align:center;position:relative;box-shadow:0 25px 60px rgba(0,0,0,0.3);transform:translateY(30px);transition:transform 0.4s cubic-bezier(0.34,1.56,0.64,1);direction:rtl;';

  var closeBtn = document.createElement('button');
  closeBtn.innerHTML = '✕';
  closeBtn.style.cssText = 'position:absolute;top:12px;left:12px;background:none;border:none;font-size:18px;color:#999;cursor:pointer;width:32px;height:32px;display:flex;align-items:center;justify-content:center;border-radius:50%;transition:background 0.2s;';
  closeBtn.onmouseenter = function() { closeBtn.style.background = '#f3f4f6'; };
  closeBtn.onmouseleave = function() { closeBtn.style.background = 'none'; };

  popup.innerHTML = '<div style="font-size:48px;margin-bottom:12px;">🎁</div>' +
    '<h3 style="font-size:20px;font-weight:700;color:#1f2937;margin:0 0 8px;">רגע לפני שעוזבים!</h3>' +
    '<p style="font-size:14px;color:#6b7280;margin:0 0 20px;line-height:1.6;">יש לנו הצעה מיוחדת בשבילך.<br>רוצה לשמוע עליה?</p>';

  var ctaBtn = document.createElement('button');
  ctaBtn.textContent = 'כן, אני רוצה! 🎉';
  ctaBtn.style.cssText = 'background:linear-gradient(135deg,#7c3aed,#ec4899);color:white;border:none;padding:12px 32px;border-radius:12px;font-size:15px;font-weight:600;cursor:pointer;width:100%;transition:transform 0.2s,box-shadow 0.2s;box-shadow:0 4px 15px rgba(124,58,237,0.3);';

  var noBtn = document.createElement('button');
  noBtn.textContent = 'לא תודה';
  noBtn.style.cssText = 'background:none;border:none;color:#9ca3af;font-size:13px;cursor:pointer;margin-top:12px;padding:8px;';

  popup.appendChild(closeBtn);
  popup.appendChild(ctaBtn);
  popup.appendChild(noBtn);
  overlay.appendChild(popup);

  document.body.appendChild(container);
  document.body.appendChild(btn);
  document.body.appendChild(overlay);

  // ── Fetch business colors from API ──
  fetch(SUPABASE_URL + '/rest/v1/businesses?id=eq.' + businessId + '&select=primary_color,secondary_color,background_color,text_color,exit_intent_message&is_active=eq.true', {
    headers: {
      'apikey': SUPABASE_KEY,
      'Authorization': 'Bearer ' + SUPABASE_KEY
    }
  })
  .then(function(res) { return res.json(); })
  .then(function(data) {
    if (data && data.length > 0) {
      var biz = data[0];
      colors.primary = biz.primary_color || colors.primary;
      colors.secondary = biz.secondary_color || colors.secondary;
      colors.bg = biz.background_color || colors.bg;
      colors.text = biz.text_color || colors.text;

      // Update exit intent message if available
      if (biz.exit_intent_message) {
        var h3 = popup.querySelector('h3');
        if (h3) h3.textContent = biz.exit_intent_message;
      }

      applyColors();
    }
  })
  .catch(function() { /* use defaults */ });

  // ── State ──
  var chatOpen = false;
  var exitShown = false;

  function openChat() {
    chatOpen = true;
    container.style.display = 'block';
    setTimeout(function() {
      container.style.opacity = '1';
      container.style.transform = 'translateY(0)';
    }, 10);
    btn.innerHTML = closeSvg;
  }

  function closeChat() {
    chatOpen = false;
    container.style.opacity = '0';
    container.style.transform = 'translateY(20px)';
    setTimeout(function() { container.style.display = 'none'; }, 300);
    btn.innerHTML = chatSvg;
  }

  function showExitOverlay() {
    if (exitShown || chatOpen) return;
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
    setTimeout(function() { overlay.style.display = 'none'; }, 300);
  }

  // ── Toggle click ──
  btn.addEventListener('click', function() {
    if (chatOpen) closeChat(); else openChat();
  });

  // ── Exit overlay actions ──
  ctaBtn.addEventListener('click', function() {
    hideExitOverlay();
    setTimeout(openChat, 200);
  });
  closeBtn.addEventListener('click', hideExitOverlay);
  noBtn.addEventListener('click', hideExitOverlay);
  overlay.addEventListener('click', function(e) {
    if (e.target === overlay) hideExitOverlay();
  });

  // ── Exit Intent Detection ──
  document.addEventListener('mouseout', function(e) {
    if (e.clientY <= 0) showExitOverlay();
  });

  var pushed = false;
  setTimeout(function() {
    if (!pushed) {
      history.pushState({ chatflow: true }, '');
      pushed = true;
    }
  }, 3000);
  window.addEventListener('popstate', function(e) {
    if (e.state && e.state.chatflow) return;
    showExitOverlay();
    history.pushState({ chatflow: true }, '');
  });

  document.addEventListener('visibilitychange', function() {
    if (document.hidden) return;
    setTimeout(function() { showExitOverlay(); }, 500);
  });

  // ── Responsive layout ──
  function applyResponsive() {
    var w = window.innerWidth;
    if (w <= 480) {
      // Mobile: full width
      container.style.width = 'calc(100vw - 16px)';
      container.style.height = 'calc(100vh - 100px)';
      container.style.maxHeight = 'calc(100vh - 100px)';
      container.style.left = '8px';
      container.style.right = '8px';
      container.style.bottom = '80px';
      container.style.borderRadius = '12px';
      btn.style.width = '52px';
      btn.style.height = '52px';
      btn.style.bottom = '16px';
      btn.style.left = '16px';
    } else if (w <= 768) {
      // Tablet: slightly smaller
      container.style.width = '340px';
      container.style.height = '480px';
      container.style.maxHeight = 'calc(100vh - 110px)';
      container.style.left = '16px';
      container.style.right = 'auto';
      container.style.bottom = '85px';
      container.style.borderRadius = '16px';
      btn.style.width = '56px';
      btn.style.height = '56px';
      btn.style.bottom = '18px';
      btn.style.left = '18px';
    } else {
      // Desktop
      container.style.width = '380px';
      container.style.height = '520px';
      container.style.maxHeight = 'calc(100vh - 120px)';
      container.style.left = '20px';
      container.style.right = 'auto';
      container.style.bottom = '90px';
      container.style.borderRadius = '16px';
      btn.style.width = '60px';
      btn.style.height = '60px';
      btn.style.bottom = '20px';
      btn.style.left = '20px';
    }
  }

  applyResponsive();
  window.addEventListener('resize', applyResponsive);
})();
