if (!window._csProInitialized) {
  window._csProInitialized = true;
  
  let inspecting = false;

  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "start_inspect") {
      inspecting = true;
      document.body.style.cursor = 'crosshair';
      document.addEventListener('mouseover', handleMouseOver, true);
      document.addEventListener('mouseout', handleMouseOut, true);
      document.addEventListener('click', handleClick, true);
    }
  });

  function handleMouseOver(e) {
    if (!inspecting) return;
    e.stopPropagation();
    e.target.classList.add('cs-pro-hovered');
  }

  function handleMouseOut(e) {
    if (!inspecting) return;
    e.stopPropagation();
    e.target.classList.remove('cs-pro-hovered');
  }

  function handleClick(e) {
    if (!inspecting) return;
    e.preventDefault();
    e.stopPropagation();
    
    inspecting = false;
    e.target.classList.remove('cs-pro-hovered');
    document.body.style.cursor = 'default';
    
    document.removeEventListener('mouseover', handleMouseOver, true);
    document.removeEventListener('mouseout', handleMouseOut, true);
    document.removeEventListener('click', handleClick, true);

    processElement(e.target);
  }

  function processElement(el) {
    const css = generateSelector(el);
    const xpath = generateXPath(el);
    
    const data = { css, xpath };
    
    // Save to storage
    chrome.storage.local.set({ lastSelection: data }, () => {
      showToast('抽出完了！', '抽出データを拡張機能アイコンから確認できます。');
    });
  }

  // CSS Selector Generator
  function generateSelector(element) {
    let path = [];
    while (element.nodeType === Node.ELEMENT_NODE) {
      let selector = element.nodeName.toLowerCase();
      if (element.id) {
        try {
          if (document.querySelector('#' + CSS.escape(element.id))) {
            selector += '#' + CSS.escape(element.id);
            path.unshift(selector);
            break;
          }
        } catch(e) {}
      } else {
        let sibling = element, nth = 1;
        while (sibling = sibling.previousElementSibling) {
          if (sibling.nodeName.toLowerCase() == selector) nth++;
        }
        if (nth != 1) selector += ":nth-of-type("+nth+")";
      }
      path.unshift(selector);
      element = element.parentNode;
    }
    return path.join(' > ');
  }

  // XPath Generator
  function generateXPath(element) {
    if (!element || element.nodeType !== 1) return '';
    if (element.id !== '') {
      return `//*[@id="${element.id}"]`;
    }
    if (element === document.body) {
      return '/html/body';
    }
    let ix = 0;
    const siblings = element.parentNode ? element.parentNode.childNodes : [];
    for (let i = 0; i < siblings.length; i++) {
        const sibling = siblings[i];
        if (sibling === element) {
            return generateXPath(element.parentNode) + '/' + element.tagName.toLowerCase() + '[' + (ix + 1) + ']';
        }
        if (sibling.nodeType === 1 && sibling.tagName === element.tagName) {
            ix++;
        }
    }
  }

  function showToast(title, subtitle) {
    const existing = document.getElementById('cs-pro-toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.id = 'cs-pro-toast';
    toast.innerHTML = `
      <p class="cs-pro-toast-title">${title}</p>
      <p class="cs-pro-toast-subtitle">${subtitle}</p>
    `;
    document.body.appendChild(toast);
    
    setTimeout(() => {
      if (toast.parentNode) {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.3s ease';
        setTimeout(() => toast.remove(), 300);
      }
    }, 4000);
  }
}
