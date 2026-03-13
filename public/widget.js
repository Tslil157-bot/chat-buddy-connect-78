(function() {
  var script = document.currentScript || (function() {
    var scripts = document.getElementsByTagName('script');
    for (var i = scripts.length - 1; i >= 0; i--) {
      if (scripts[i].getAttribute('data-business-id')) return scripts[i];
    }
  })();

  var businessId = script && script.getAttribute('data-business-id');
  if (!businessId) { console.error('ChatFlow: missing data-business-id'); return; }

  var baseUrl = script.src.replace('/widget.js', '');

  // Create toggle button
  var btn = document.createElement('div');
  btn.id = 'chatflow-toggle';
  btn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>';
  btn.style.cssText = 'position:fixed;bottom:20px;left:20px;width:60px;height:60px;border-radius:50%;background:linear-gradient(135deg,#7c3aed,#ec4899);display:flex;align-items:center;justify-content:center;cursor:pointer;z-index:99998;box-shadow:0 8px 25px rgba(124,58,237,0.4);transition:transform 0.2s;';
  btn.onmouseenter = function() { btn.style.transform = 'scale(1.1)'; };
  btn.onmouseleave = function() { btn.style.transform = 'scale(1)'; };

  // Create iframe container
  var container = document.createElement('div');
  container.id = 'chatflow-container';
  container.style.cssText = 'position:fixed;bottom:90px;left:20px;width:380px;height:520px;border:none;z-index:99999;border-radius:16px;box-shadow:0 25px 60px rgba(0,0,0,0.3);overflow:hidden;display:none;transition:opacity 0.3s,transform 0.3s;opacity:0;transform:translateY(20px);';

  var iframe = document.createElement('iframe');
  iframe.src = baseUrl + '/embed/' + businessId;
  iframe.style.cssText = 'width:100%;height:100%;border:none;';
  iframe.allow = 'clipboard-write';
  container.appendChild(iframe);

  document.body.appendChild(container);
  document.body.appendChild(btn);

  var open = false;
  btn.addEventListener('click', function() {
    open = !open;
    if (open) {
      container.style.display = 'block';
      setTimeout(function() {
        container.style.opacity = '1';
        container.style.transform = 'translateY(0)';
      }, 10);
      btn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>';
    } else {
      container.style.opacity = '0';
      container.style.transform = 'translateY(20px)';
      setTimeout(function() { container.style.display = 'none'; }, 300);
      btn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>';
    }
  });

  // Mobile responsive
  if (window.innerWidth <= 500) {
    container.style.width = 'calc(100vw - 20px)';
    container.style.height = 'calc(100vh - 100px)';
    container.style.left = '10px';
    container.style.bottom = '80px';
  }
})();
